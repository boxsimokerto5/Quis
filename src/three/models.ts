import * as THREE from 'three';
import { ArenaTextures } from './proceduralTextures';

export interface PedestalRig {
  index: number;
  letter: string;
  root: THREE.Group;
  carriage: THREE.Group;
  statusRingMat: THREE.MeshStandardMaterial;
  topCapMat: THREE.MeshStandardMaterial;
  hitProxy: THREE.Mesh;
  basePosition: THREE.Vector3;
}

export interface VaultCoreRig {
  root: THREE.Group;
  heroCoin: THREE.Group;
  outerRing: THREE.Mesh;
  innerRing: THREE.Mesh;
  coreCrystal: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  ringMat: THREE.MeshStandardMaterial;
  shockwaveRing: THREE.Mesh;
  shockwaveMat: THREE.MeshBasicMaterial;
}

export function createCoinGeometry(): THREE.BufferGeometry {
  // Lathe profile for a realistic beveled coin with raised rim (centered at origin, lying flat on XZ)
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.042),
    new THREE.Vector2(0.24, 0.042),
    new THREE.Vector2(0.26, 0.056),
    new THREE.Vector2(0.305, 0.056),
    new THREE.Vector2(0.32, 0.036),
    new THREE.Vector2(0.32, -0.036),
    new THREE.Vector2(0.305, -0.056),
    new THREE.Vector2(0.26, -0.056),
    new THREE.Vector2(0.24, -0.042),
    new THREE.Vector2(0.0, -0.042),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.computeVertexNormals();
  return geo;
}

export function buildArenaStage(textures: ArenaTextures): THREE.Group {
  const stage = new THREE.Group();

  // 1. Extended dark horizon ground plane (prevents void edges)
  const outerGroundGeo = new THREE.CircleGeometry(68, 64);
  const outerGroundMat = new THREE.MeshStandardMaterial({
    color: 0x0b0e17,
    roughness: 0.92,
    metalness: 0.08,
  });
  const outerGround = new THREE.Mesh(outerGroundGeo, outerGroundMat);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.22;
  outerGround.receiveShadow = true;
  stage.add(outerGround);

  // 2. Main Elevated Arena Disc (y = 0 top surface)
  const mainDiscGeo = new THREE.CylinderGeometry(8.2, 8.65, 0.22, 64);
  const mainDiscMat = new THREE.MeshStandardMaterial({
    map: textures.floorColor,
    roughnessMap: textures.floorRoughness,
    roughness: 0.52,
    metalness: 0.22,
  });
  const mainDisc = new THREE.Mesh(mainDiscGeo, mainDiscMat);
  mainDisc.position.y = -0.11;
  mainDisc.receiveShadow = true;
  stage.add(mainDisc);

  // 3. Outer Brushed Brass Perimeter Rim
  const brassRimGeo = new THREE.TorusGeometry(8.26, 0.14, 16, 72);
  const brassRimMat = new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    roughnessMap: textures.metalRoughness,
    roughness: 0.24,
    metalness: 0.92,
  });
  const brassRim = new THREE.Mesh(brassRimGeo, brassRimMat);
  brassRim.rotation.x = Math.PI / 2;
  brassRim.position.y = -0.02;
  brassRim.castShadow = true;
  brassRim.receiveShadow = true;
  stage.add(brassRim);

  // 4. Recessed Glowing Accent Ring (polygonOffset safe)
  const glowRingGeo = new THREE.RingGeometry(4.55, 4.72, 64);
  const glowRingMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const glowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.015;
  stage.add(glowRing);

  // 5. Six Architectural Perimeter Vault Pylons (composite 4-part columns around arena edge)
  const pylonBaseGeo = new THREE.CylinderGeometry(0.46, 0.62, 0.45, 8);
  const pylonShaftGeo = new THREE.CylinderGeometry(0.24, 0.34, 4.6, 8);
  const pylonCrownGeo = new THREE.CylinderGeometry(0.38, 0.26, 0.36, 8);
  const pylonLightGeo = new THREE.BoxGeometry(0.08, 3.2, 0.12);

  const slateMat = new THREE.MeshStandardMaterial({
    color: 0x181e2e,
    roughness: 0.72,
    metalness: 0.18,
  });
  const pylonLightMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.1,
  });

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const radius = 11.4;
    const pylon = new THREE.Group();
    pylon.position.set(Math.cos(angle) * radius, -0.22, Math.sin(angle) * radius);
    pylon.lookAt(0, -0.22, 0);

    const pBase = new THREE.Mesh(pylonBaseGeo, slateMat);
    pBase.position.y = 0.225;
    pBase.castShadow = true;
    pBase.receiveShadow = true;
    pylon.add(pBase);

    const pShaft = new THREE.Mesh(pylonShaftGeo, slateMat);
    pShaft.position.y = 2.75;
    pShaft.castShadow = true;
    pylon.add(pShaft);

    const pCrown = new THREE.Mesh(pylonCrownGeo, brassRimMat);
    pCrown.position.y = 5.2;
    pylon.add(pCrown);

    const pLight = new THREE.Mesh(pylonLightGeo, pylonLightMat);
    pLight.position.set(0, 2.8, 0.28);
    pylon.add(pLight);

    stage.add(pylon);
  }

  return stage;
}

export function buildVaultCore(textures: ArenaTextures): VaultCoreRig {
  const root = new THREE.Group();
  root.position.set(0, 0, -0.9);

  // Contact shadow
  const shadowGeo = new THREE.PlaneGeometry(4.2, 4.2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.65,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  root.add(shadowPlane);

  const slateMat = new THREE.MeshStandardMaterial({
    color: 0x171c2b,
    roughness: 0.72,
    metalness: 0.18,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe6a832,
    roughnessMap: textures.metalRoughness,
    roughness: 0.22,
    metalness: 0.94,
  });

  // 1. Stepped lower octagonal plinth (bottom at y = 0)
  const plinth1 = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.75, 0.26, 8), slateMat);
  plinth1.position.y = 0.13;
  plinth1.castShadow = true;
  plinth1.receiveShadow = true;
  root.add(plinth1);

  // 2. Brass bevel ring
  const plinthBrass = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.38, 0.18, 8), brassMat);
  plinthBrass.position.y = 0.35;
  plinthBrass.castShadow = true;
  root.add(plinthBrass);

  // 3. Upper emitter dish
  const emitterDish = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.12, 0.2, 16), slateMat);
  emitterDish.position.y = 0.54;
  emitterDish.castShadow = true;
  root.add(emitterDish);

  // 4. Four angled brass cradle struts
  const strutGeo = new THREE.BoxGeometry(0.11, 0.72, 0.16);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const strut = new THREE.Mesh(strutGeo, brassMat);
    strut.position.set(Math.cos(a) * 1.12, 0.72, Math.sin(a) * 1.12);
    strut.rotation.y = -a;
    strut.rotation.z = 0.42;
    strut.castShadow = true;
    root.add(strut);
  }

  // 5. Luminous core crystal inside vault emitter
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.6,
    roughness: 0.15,
    metalness: 0.2,
  });
  const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), coreMat);
  coreCrystal.position.y = 0.88;
  root.add(coreCrystal);

  // 6 & 7. Dual Gyroscopic Gimbal Rings
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xf5b82e,
    emissive: 0x92400e,
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.92,
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.055, 12, 48), ringMat);
  outerRing.position.y = 2.05;
  outerRing.castShadow = true;
  root.add(outerRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.042, 12, 42), ringMat);
  innerRing.position.y = 2.05;
  innerRing.castShadow = true;
  root.add(innerRing);

  // 8. Hero Floating Coin Medallion (composite 3-part centerpiece)
  const heroCoin = new THREE.Group();
  heroCoin.position.y = 2.05;

  const coinBodyGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.14, 36);
  const coinBodyMat = new THREE.MeshStandardMaterial({
    color: 0xf7be38,
    roughnessMap: textures.metalRoughness,
    roughness: 0.2,
    metalness: 0.95,
  });
  const coinBody = new THREE.Mesh(coinBodyGeo, coinBodyMat);
  coinBody.rotation.x = Math.PI / 2;
  coinBody.castShadow = true;
  heroCoin.add(coinBody);

  const faceGeo = new THREE.CircleGeometry(0.7, 36);
  const faceMat = new THREE.MeshStandardMaterial({
    map: textures.coinColor,
    roughness: 0.28,
    metalness: 0.85,
  });
  const frontFace = new THREE.Mesh(faceGeo, faceMat);
  frontFace.position.z = 0.072;
  heroCoin.add(frontFace);

  const backFace = new THREE.Mesh(faceGeo, faceMat);
  backFace.rotation.y = Math.PI;
  backFace.position.z = -0.072;
  heroCoin.add(backFace);

  root.add(heroCoin);

  // 9. Floor Shockwave Ring (animated on answer impacts)
  const shockwaveGeo = new THREE.RingGeometry(0.8, 1.15, 48);
  const shockwaveMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const shockwaveRing = new THREE.Mesh(shockwaveGeo, shockwaveMat);
  shockwaveRing.rotation.x = -Math.PI / 2;
  shockwaveRing.position.y = 0.03;
  root.add(shockwaveRing);

  return {
    root,
    heroCoin,
    outerRing,
    innerRing,
    coreCrystal,
    coreMat,
    ringMat,
    shockwaveRing,
    shockwaveMat,
  };
}

export function buildAnswerPedestal(
  letter: string,
  index: number,
  position: THREE.Vector3,
  textures: ArenaTextures
): PedestalRig {
  const root = new THREE.Group();
  root.position.copy(position);

  // Soft radial contact shadow
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 2.5),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.58,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  root.add(shadowPlane);

  const baseSlateMat = new THREE.MeshStandardMaterial({
    color: 0x192033,
    roughness: 0.74,
    metalness: 0.16,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    roughnessMap: textures.metalRoughness,
    roughness: 0.24,
    metalness: 0.92,
  });

  // 1. Static Grounded Plinth (y = 0 bottom)
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.02, 0.24, 8), baseSlateMat);
  plinth.position.y = 0.12;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  root.add(plinth);

  // 2. Shock-absorber Brass Piston Shaft
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.52, 16), brassMat);
  piston.position.y = 0.48;
  piston.castShadow = true;
  root.add(piston);

  // 3. Moving Spring-Loaded Carriage Group
  const carriage = new THREE.Group();
  carriage.position.y = 0.62;
  root.add(carriage);

  // 4. Luminous Status Collar Ring
  const statusRingMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.3,
  });
  const statusCollar = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.052, 12, 32), statusRingMat);
  statusCollar.rotation.x = Math.PI / 2;
  statusCollar.position.y = 0.04;
  carriage.add(statusCollar);

  // 5. Chamfered Upper Housing
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.74, 0.34, 8), baseSlateMat);
  housing.position.y = 0.22;
  housing.castShadow = true;
  housing.receiveShadow = true;
  carriage.add(housing);

  // 6. Side Accent Fins (2 parts)
  const finGeo = new THREE.BoxGeometry(0.12, 0.22, 1.66);
  const fin = new THREE.Mesh(finGeo, brassMat);
  fin.position.y = 0.2;
  fin.castShadow = true;
  carriage.add(fin);

  // 7. Crisp Procedural Emblem Top Cap (tilted slightly forward toward camera for instant legibility!)
  const topCapMat = new THREE.MeshStandardMaterial({
    map: textures.pedestalCaps[index],
    roughness: 0.32,
    metalness: 0.2,
    emissive: 0x000000,
    emissiveIntensity: 0.25,
  });
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.08, 32), topCapMat);
  topCap.position.y = 0.42;
  topCap.rotation.x = 0.18;
  topCap.castShadow = true;
  carriage.add(topCap);

  // 8. Invisible Simplified Proxy Collider on Layer 1 for crisp Raycaster picking
  const hitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 1.45, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 0.72;
  hitProxy.layers.set(1);
  hitProxy.userData.pedestalIndex = index;
  root.add(hitProxy);

  return {
    index,
    letter,
    root,
    carriage,
    statusRingMat,
    topCapMat,
    hitProxy,
    basePosition: position.clone(),
  };
}
