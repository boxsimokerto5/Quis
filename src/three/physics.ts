import * as THREE from 'three';
import { soundEngine } from '../audio/soundEngine';
import { createCoinGeometry, PedestalRig, VaultCoreRig } from './models';
import { ArenaTextures } from './proceduralTextures';

const COIN_POOL_SIZE = 120;
const SPARK_POOL_SIZE = 96;
const GRAVITY = -23.0;
const FLOOR_Y = 0.06;

type CoinBehavior = 'inactive' | 'orbit' | 'burst' | 'magnet' | 'spill';

interface CoinParticle {
  behavior: CoinBehavior;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  angVel: THREE.Vector3;
  scale: number;
  age: number;
  maxAge: number;
  orbitAngle: number;
  orbitRadius: number;
  orbitSpeed: number;
  orbitHeight: number;
  bounces: number;
}

interface SparkParticle {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
  scale: number;
}

interface PedestalState {
  press: number;
  pressVel: number;
  targetPress: number;
  flashMode: 'idle' | 'hover' | 'correct' | 'wrong';
}

// Pre-allocated scratch math objects (Zero GC inside render loop)
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scaleVec = new THREE.Vector3();
const _vec3A = new THREE.Vector3();
const _color = new THREE.Color();

export class ArenaPhysicsSystem {
  public readonly coinMesh: THREE.InstancedMesh;
  public readonly sparkMesh: THREE.InstancedMesh;

  private coins: CoinParticle[] = [];
  private sparks: SparkParticle[] = [];
  private pedestalStates: PedestalState[] = [];
  private vaultCore: VaultCoreRig;
  private pedestals: PedestalRig[];

  private shockwaveTimer = 0;
  private shockwaveActive = false;
  private hitstopTimer = 0;
  private cameraTrauma = 0;
  private streakLevel = 0;
  private vaultFlashTimer = 0;
  private vaultFlashColor = new THREE.Color(0xf59e0b);

  constructor(
    scene: THREE.Scene,
    textures: ArenaTextures,
    vaultCore: VaultCoreRig,
    pedestals: PedestalRig[]
  ) {
    this.vaultCore = vaultCore;
    this.pedestals = pedestals;

    // Instanced Coins
    const coinGeo = createCoinGeometry();
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd15c,
      map: textures.coinColor,
      roughnessMap: textures.metalRoughness,
      roughness: 0.22,
      metalness: 0.92,
    });
    this.coinMesh = new THREE.InstancedMesh(coinGeo, coinMat, COIN_POOL_SIZE);
    this.coinMesh.castShadow = true;
    this.coinMesh.frustumCulled = false;
    scene.add(this.coinMesh);

    // Instanced Sparks
    const sparkGeo = new THREE.OctahedronGeometry(0.08, 0);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
    });
    this.sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, SPARK_POOL_SIZE);
    this.sparkMesh.frustumCulled = false;
    scene.add(this.sparkMesh);

    for (let i = 0; i < COIN_POOL_SIZE; i++) {
      const isOrbit = i < 14;
      const angle = (i / 14) * Math.PI * 2;
      this.coins.push({
        behavior: isOrbit ? 'orbit' : 'inactive',
        pos: new THREE.Vector3(0, -20, 0),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0),
        angVel: new THREE.Vector3(2, 4, 1.5),
        scale: isOrbit ? 0.65 : 0,
        age: 0,
        maxAge: 4,
        orbitAngle: angle,
        orbitRadius: 2.3 + (i % 3) * 0.55,
        orbitSpeed: 0.45 + (i % 4) * 0.12,
        orbitHeight: 1.35 + (i % 3) * 0.45,
        bounces: 0,
      });
    }

    for (let i = 0; i < SPARK_POOL_SIZE; i++) {
      this.sparks.push({
        active: false,
        pos: new THREE.Vector3(0, -20, 0),
        vel: new THREE.Vector3(),
        age: 0,
        maxAge: 0.8,
        scale: 0,
      });
    }

    for (let i = 0; i < pedestals.length; i++) {
      this.pedestalStates.push({
        press: 0,
        pressVel: 0,
        targetPress: 0,
        flashMode: 'idle',
      });
    }
  }

  public setHoveredPedestal(index: number | null): void {
    this.pedestalStates.forEach((st, i) => {
      if (st.flashMode === 'correct' || st.flashMode === 'wrong') return;
      if (i === index) {
        st.flashMode = 'hover';
        st.targetPress = 0.16;
      } else {
        st.flashMode = 'idle';
        st.targetPress = 0;
      }
    });
  }

  public resetPedestals(): void {
    this.pedestalStates.forEach((st) => {
      st.flashMode = 'idle';
      st.targetPress = 0;
    });
  }

  public triggerCorrectBurst(pedestalIndex: number, streak: number): void {
    this.streakLevel = streak;
    this.hitstopTimer = 0.042;
    this.cameraTrauma = 0.34;
    this.vaultFlashTimer = 0.9;
    this.vaultFlashColor.setHex(0x10b981);

    if (pedestalIndex >= 0 && pedestalIndex < this.pedestalStates.length) {
      const st = this.pedestalStates[pedestalIndex];
      st.flashMode = 'correct';
      st.targetPress = -0.28;
      st.pressVel = -4.2;
    }

    this.triggerShockwave(0x10b981);

    const origin =
      pedestalIndex >= 0 && pedestalIndex < this.pedestals.length
        ? this.pedestals[pedestalIndex].basePosition
        : this.vaultCore.root.position;

    const count = Math.min(46, 28 + streak * 4);
    let spawned = 0;
    for (let i = 14; i < COIN_POOL_SIZE && spawned < count; i++) {
      const c = this.coins[i];
      if (c.behavior === 'inactive') {
        c.behavior = 'burst';
        c.age = 0;
        c.maxAge = 2.4 + Math.random() * 0.45;
        c.bounces = 0;
        c.scale = 0.85 + Math.random() * 0.25;
        c.pos.set(
          origin.x + (Math.random() - 0.5) * 0.6,
          1.25 + Math.random() * 0.5,
          origin.z + (Math.random() - 0.5) * 0.6
        );
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.6 + Math.random() * 4.2;
        c.vel.set(Math.cos(angle) * speed, 7.5 + Math.random() * 5.8, Math.sin(angle) * speed);
        c.angVel.set(
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 18
        );
        this.coinMesh.setColorAt(i, _color.setHex(0xffd75e));
        spawned++;
      }
    }
    if (this.coinMesh.instanceColor) this.coinMesh.instanceColor.needsUpdate = true;

    this.spawnSparks(origin.x, 1.3, origin.z, 0x34d399, 36);
    this.spawnSparks(this.vaultCore.root.position.x, 2.05, this.vaultCore.root.position.z, 0xfbbf24, 28);
  }

  public triggerWrongSpill(pedestalIndex: number): void {
    this.streakLevel = 0;
    this.hitstopTimer = 0.055;
    this.cameraTrauma = 0.58;
    this.vaultFlashTimer = 0.9;
    this.vaultFlashColor.setHex(0xef4444);

    if (pedestalIndex >= 0 && pedestalIndex < this.pedestalStates.length) {
      const st = this.pedestalStates[pedestalIndex];
      st.flashMode = 'wrong';
      st.targetPress = -0.34;
      st.pressVel = -5.5;
    }

    this.triggerShockwave(0xef4444);

    const origin = this.vaultCore.root.position;
    let spawned = 0;
    for (let i = 14; i < COIN_POOL_SIZE && spawned < 24; i++) {
      const c = this.coins[i];
      if (c.behavior === 'inactive') {
        c.behavior = 'spill';
        c.age = 0;
        c.maxAge = 1.9 + Math.random() * 0.4;
        c.bounces = 0;
        c.scale = 0.8 + Math.random() * 0.2;
        c.pos.set(origin.x, 2.0, origin.z);
        const angle = Math.random() * Math.PI * 2;
        const speed = 4.2 + Math.random() * 5.2;
        c.vel.set(Math.cos(angle) * speed, 4.0 + Math.random() * 3.5, Math.sin(angle) * speed);
        c.angVel.set(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14
        );
        this.coinMesh.setColorAt(i, _color.setHex(0xf87171));
        spawned++;
      }
    }
    if (this.coinMesh.instanceColor) this.coinMesh.instanceColor.needsUpdate = true;

    const sparkOrigin =
      pedestalIndex >= 0 && pedestalIndex < this.pedestals.length
        ? this.pedestals[pedestalIndex].basePosition
        : origin;
    this.spawnSparks(sparkOrigin.x, 1.2, sparkOrigin.z, 0xef4444, 34);
  }

  public triggerFloorImpulse(point: THREE.Vector3): void {
    this.triggerShockwave(0xf59e0b);
    let spawned = 0;
    for (let i = 14; i < COIN_POOL_SIZE && spawned < 12; i++) {
      const c = this.coins[i];
      if (c.behavior === 'inactive') {
        c.behavior = 'burst';
        c.age = 0;
        c.maxAge = 2.0;
        c.bounces = 0;
        c.scale = 0.78;
        c.pos.set(point.x + (Math.random() - 0.5) * 0.5, 0.25, point.z + (Math.random() - 0.5) * 0.5);
        const a = Math.random() * Math.PI * 2;
        c.vel.set(Math.cos(a) * 2.4, 6.2 + Math.random() * 3.5, Math.sin(a) * 2.4);
        c.angVel.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
        this.coinMesh.setColorAt(i, _color.setHex(0xffd75e));
        spawned++;
      }
    }
    if (this.coinMesh.instanceColor) this.coinMesh.instanceColor.needsUpdate = true;
    this.spawnSparks(point.x, 0.25, point.z, 0xfbbf24, 16);
  }

  private triggerShockwave(hex: number): void {
    this.shockwaveActive = true;
    this.shockwaveTimer = 0;
    this.vaultCore.shockwaveMat.color.setHex(hex);
    this.vaultCore.shockwaveMat.opacity = 0.85;
    this.vaultCore.shockwaveRing.scale.setScalar(1);
  }

  private spawnSparks(x: number, y: number, z: number, hex: number, count: number): void {
    let spawned = 0;
    for (let i = 0; i < SPARK_POOL_SIZE && spawned < count; i++) {
      const s = this.sparks[i];
      if (!s.active) {
        s.active = true;
        s.age = 0;
        s.maxAge = 0.55 + Math.random() * 0.45;
        s.scale = 0.7 + Math.random() * 0.8;
        s.pos.set(x, y, z);
        const theta = Math.random() * Math.PI * 2;
        const speed = 3.2 + Math.random() * 6.0;
        s.vel.set(Math.cos(theta) * speed, 3.0 + Math.random() * 6.5, Math.sin(theta) * speed);
        this.sparkMesh.setColorAt(i, _color.setHex(hex));
        spawned++;
      }
    }
    if (this.sparkMesh.instanceColor) this.sparkMesh.instanceColor.needsUpdate = true;
  }

  public getShakeOffset(out: THREE.Vector3): THREE.Vector3 {
    if (this.cameraTrauma <= 0.001) {
      return out.set(0, 0, 0);
    }
    const shake = this.cameraTrauma * this.cameraTrauma;
    return out.set(
      (Math.random() - 0.5) * 0.45 * shake,
      (Math.random() - 0.5) * 0.35 * shake,
      (Math.random() - 0.5) * 0.25 * shake
    );
  }

  public update(rawDt: number, elapsed: number): void {
    const dt = Math.min(rawDt, 0.05);
    this.cameraTrauma = Math.max(0, this.cameraTrauma - dt * 1.4);

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    // 1. Animate Vault Core
    const speedBoost = 1 + Math.min(this.streakLevel, 6) * 0.25;
    this.vaultCore.heroCoin.rotation.y = elapsed * 1.15 * speedBoost;
    this.vaultCore.heroCoin.position.y = 2.05 + Math.sin(elapsed * 2.2) * 0.14;
    this.vaultCore.outerRing.rotation.x = Math.sin(elapsed * 0.9) * 0.55 + 0.4;
    this.vaultCore.outerRing.rotation.y = elapsed * 0.85 * speedBoost;
    this.vaultCore.innerRing.rotation.z = elapsed * 1.25 * speedBoost;
    this.vaultCore.innerRing.rotation.x = Math.cos(elapsed * 1.1) * 0.7;
    this.vaultCore.coreCrystal.rotation.y = -elapsed * 1.8;

    if (this.vaultFlashTimer > 0) {
      this.vaultFlashTimer = Math.max(0, this.vaultFlashTimer - dt);
      const t = this.vaultFlashTimer / 0.9;
      this.vaultCore.coreMat.emissive.lerpColors(
        _color.setHex(0xf59e0b),
        this.vaultFlashColor,
        t
      );
      this.vaultCore.coreMat.emissiveIntensity = 1.6 + t * 2.4;
    } else {
      this.vaultCore.coreMat.emissive.setHex(0xf59e0b);
      this.vaultCore.coreMat.emissiveIntensity = 1.6 + Math.sin(elapsed * 3) * 0.25;
    }

    // Shockwave Ring
    if (this.shockwaveActive) {
      this.shockwaveTimer += dt;
      const p = Math.min(1, this.shockwaveTimer / 0.65);
      const scale = 1 + p * 7.8;
      this.vaultCore.shockwaveRing.scale.setScalar(scale);
      this.vaultCore.shockwaveMat.opacity = (1 - p) * 0.85;
      if (p >= 1) {
        this.shockwaveActive = false;
        this.vaultCore.shockwaveMat.opacity = 0;
      }
    }

    // 2. Pedestal Second-Order Spring Physics
    const stiffness = 210;
    const damping = 18;
    for (let i = 0; i < this.pedestals.length; i++) {
      const rig = this.pedestals[i];
      const st = this.pedestalStates[i];
      const force = -stiffness * (st.press - st.targetPress);
      const dampForce = -damping * st.pressVel;
      st.pressVel += (force + dampForce) * dt;
      st.press += st.pressVel * dt;
      rig.carriage.position.y = 0.62 + st.press;

      // Color state
      if (st.flashMode === 'correct') {
        rig.statusRingMat.color.setHex(0x10b981);
        rig.statusRingMat.emissive.setHex(0x10b981);
        rig.statusRingMat.emissiveIntensity = 2.4;
      } else if (st.flashMode === 'wrong') {
        rig.statusRingMat.color.setHex(0xef4444);
        rig.statusRingMat.emissive.setHex(0xef4444);
        rig.statusRingMat.emissiveIntensity = 2.4;
      } else if (st.flashMode === 'hover') {
        rig.statusRingMat.color.setHex(0xfbbf24);
        rig.statusRingMat.emissive.setHex(0xfbbf24);
        rig.statusRingMat.emissiveIntensity = 1.8;
      } else {
        rig.statusRingMat.color.setHex(0xd97706);
        rig.statusRingMat.emissive.setHex(0xd97706);
        rig.statusRingMat.emissiveIntensity = 0.65;
      }
    }

    // 3. Rigid-Body Coin Physics Pool
    const vaultPos = this.vaultCore.root.position;
    for (let i = 0; i < COIN_POOL_SIZE; i++) {
      const c = this.coins[i];
      if (c.behavior === 'inactive') {
        _scaleVec.setScalar(0);
        _mat4.compose(c.pos, _quat.identity(), _scaleVec);
        this.coinMesh.setMatrixAt(i, _mat4);
        continue;
      }

      if (c.behavior === 'orbit') {
        c.orbitAngle += c.orbitSpeed * dt * speedBoost;
        c.pos.set(
          vaultPos.x + Math.cos(c.orbitAngle) * c.orbitRadius,
          c.orbitHeight + Math.sin(elapsed * 2 + i) * 0.22,
          vaultPos.z + Math.sin(c.orbitAngle) * c.orbitRadius
        );
        c.rot.x += dt * 1.4;
        c.rot.y += dt * 2.2;
        _quat.setFromEuler(c.rot);
        _scaleVec.setScalar(c.scale);
        _mat4.compose(c.pos, _quat, _scaleVec);
        this.coinMesh.setMatrixAt(i, _mat4);
        continue;
      }

      c.age += dt;
      if (c.age >= c.maxAge) {
        c.behavior = 'inactive';
        _scaleVec.setScalar(0);
        _mat4.compose(c.pos, _quat.identity(), _scaleVec);
        this.coinMesh.setMatrixAt(i, _mat4);
        continue;
      }

      // Transition burst coins into magnetic vortex toward Vault Core after 1.05s
      if (c.behavior === 'burst' && c.age > 1.05) {
        c.behavior = 'magnet';
      }

      if (c.behavior === 'magnet') {
        _vec3A.set(vaultPos.x, 2.05, vaultPos.z).sub(c.pos);
        const dist = _vec3A.length();
        if (dist < 0.45) {
          c.behavior = 'inactive';
          _scaleVec.setScalar(0);
          _mat4.compose(c.pos, _quat.identity(), _scaleVec);
          this.coinMesh.setMatrixAt(i, _mat4);
          continue;
        }
        _vec3A.normalize().multiplyScalar(22.0);
        c.vel.lerp(_vec3A, 1 - Math.exp(-8 * dt));
        c.pos.addScaledVector(c.vel, dt);
        c.scale = Math.max(0.25, c.scale * (1 - dt * 0.65));
      } else {
        // Gravity & integration
        c.vel.y += GRAVITY * dt;
        c.pos.addScaledVector(c.vel, dt);

        // Floor bounce collision
        if (c.pos.y <= FLOOR_Y && c.vel.y < 0) {
          const impact = Math.abs(c.vel.y);
          c.pos.y = FLOOR_Y;
          const restitution = c.behavior === 'spill' ? 0.36 : 0.54;
          c.vel.y = impact * restitution;
          c.vel.x *= 0.84;
          c.vel.z *= 0.84;
          c.angVel.multiplyScalar(0.82);
          c.bounces++;
          if (impact > 1.8 && c.bounces <= 3) {
            soundEngine.playCoinBounce(impact);
          }
        }

        // Pedestal column collision bounce
        for (let p = 0; p < this.pedestals.length; p++) {
          const bp = this.pedestals[p].basePosition;
          const dx = c.pos.x - bp.x;
          const dz = c.pos.z - bp.z;
          const dSq = dx * dx + dz * dz;
          const minR = 1.05;
          if (c.pos.y < 1.1 && dSq < minR * minR && dSq > 0.0001) {
            const d = Math.sqrt(dSq);
            const nx = dx / d;
            const nz = dz / d;
            c.pos.x = bp.x + nx * minR;
            c.pos.z = bp.z + nz * minR;
            const dot = c.vel.x * nx + c.vel.z * nz;
            if (dot < 0) {
              c.vel.x -= 1.6 * dot * nx;
              c.vel.z -= 1.6 * dot * nz;
            }
          }
        }
      }

      c.rot.x += c.angVel.x * dt;
      c.rot.y += c.angVel.y * dt;
      c.rot.z += c.angVel.z * dt;

      const fadeScale =
        c.behavior === 'spill' && c.age > c.maxAge - 0.45
          ? c.scale * ((c.maxAge - c.age) / 0.45)
          : c.scale;

      _quat.setFromEuler(c.rot);
      _scaleVec.setScalar(Math.max(0, fadeScale));
      _mat4.compose(c.pos, _quat, _scaleVec);
      this.coinMesh.setMatrixAt(i, _mat4);
    }
    this.coinMesh.instanceMatrix.needsUpdate = true;

    // 4. Spark Particles
    for (let i = 0; i < SPARK_POOL_SIZE; i++) {
      const s = this.sparks[i];
      if (!s.active) {
        _scaleVec.setScalar(0);
        _mat4.compose(s.pos, _quat.identity(), _scaleVec);
        this.sparkMesh.setMatrixAt(i, _mat4);
        continue;
      }

      s.age += dt;
      if (s.age >= s.maxAge) {
        s.active = false;
        _scaleVec.setScalar(0);
        _mat4.compose(s.pos, _quat.identity(), _scaleVec);
        this.sparkMesh.setMatrixAt(i, _mat4);
        continue;
      }

      s.vel.y += GRAVITY * 0.45 * dt;
      s.pos.addScaledVector(s.vel, dt);
      const t = 1 - s.age / s.maxAge;
      _quat.setFromAxisAngle(_vec3A.set(0, 1, 0), s.age * 8);
      _scaleVec.setScalar(s.scale * t);
      _mat4.compose(s.pos, _quat, _scaleVec);
      this.sparkMesh.setMatrixAt(i, _mat4);
    }
    this.sparkMesh.instanceMatrix.needsUpdate = true;
  }
}
