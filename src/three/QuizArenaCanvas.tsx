import { useEffect, useImperativeHandle, useRef, forwardRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../audio/soundEngine';
import { GamePhase } from '../types/game';
import { buildAnswerPedestal, buildArenaStage, buildVaultCore, PedestalRig } from './models';
import { ArenaPhysicsSystem } from './physics';
import { createArenaTextures } from './proceduralTextures';

export interface QuizArenaHandle {
  triggerCorrect: (pedestalIndex: number, streak: number) => void;
  triggerWrong: (pedestalIndex: number) => void;
  resetPedestals: () => void;
  setExternalHover: (index: number | null) => void;
  resetCamera: () => void;
}

interface QuizArenaCanvasProps {
  phase: GamePhase;
  canAnswer: boolean;
  onSelectPedestal: (index: number) => void;
  onHoverPedestal: (index: number | null) => void;
}

const _shakeOffset = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _rayPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _planeHit = new THREE.Vector3();

export const QuizArenaCanvas = forwardRef<QuizArenaHandle, QuizArenaCanvasProps>(
  function QuizArenaCanvas({ phase, canAnswer, onSelectPedestal, onHoverPedestal }, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [contextLost, setContextLost] = useState(false);

    // Keep latest props/callbacks in refs so Three.js loop never restarts
    const phaseRef = useRef<GamePhase>(phase);
    const canAnswerRef = useRef<boolean>(canAnswer);
    const onSelectRef = useRef(onSelectPedestal);
    const onHoverRef = useRef(onHoverPedestal);

    phaseRef.current = phase;
    canAnswerRef.current = canAnswer;
    onSelectRef.current = onSelectPedestal;
    onHoverRef.current = onHoverPedestal;

    const physicsRef = useRef<ArenaPhysicsSystem | null>(null);
    const manualCameraRef = useRef<boolean>(false);
    const lastPhaseRef = useRef<GamePhase>(phase);

    useEffect(() => {
      if (lastPhaseRef.current !== phase) {
        manualCameraRef.current = false;
        lastPhaseRef.current = phase;
      }
    }, [phase]);

    useImperativeHandle(ref, () => ({
      triggerCorrect: (pedestalIndex, streak) => {
        physicsRef.current?.triggerCorrectBurst(pedestalIndex, streak);
      },
      triggerWrong: (pedestalIndex) => {
        physicsRef.current?.triggerWrongSpill(pedestalIndex);
      },
      resetPedestals: () => {
        physicsRef.current?.resetPedestals();
      },
      setExternalHover: (index) => {
        physicsRef.current?.setHoveredPedestal(index);
      },
      resetCamera: () => {
        manualCameraRef.current = false;
      },
    }));

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      // Software WebGL probe
      const isSoftwareGl = (() => {
        try {
          const probe = document.createElement('canvas').getContext('webgl2');
          if (!probe) return true;
          const ext = probe.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
          const gpu = String(probe.getParameter(param));
          probe.getExtension('WEBGL_lose_context')?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          return true;
        }
      })();

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const handleContextRestored = () => {
        setContextLost(false);
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      const scene = new THREE.Scene();
      const skyColor = new THREE.Color(0x0b0e17);
      scene.background = skyColor;
      scene.fog = new THREE.FogExp2(0x0b0e17, 0.036);

      // Mandatory Studio Environment Reflections (RoomEnvironment)
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120);
      camera.position.set(-2.2, 4.6, 9.6);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.minDistance = 6.2;
      controls.maxDistance = 15.0;
      controls.minPolarAngle = 0.32;
      controls.maxPolarAngle = Math.PI / 2 - 0.12;
      controls.target.set(-1.35, 1.35, -0.35);

      const onControlStart = () => {
        manualCameraRef.current = true;
      };
      controls.addEventListener('start', onControlStart);

      // 3-Point Warm/Cool Studio Lighting Rig
      const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e1b2e, 0.82);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff0d6, 2.35);
      keyLight.position.set(6.5, 11.5, 7.5);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 32;
      const d = 9.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.15);
      rimLight.position.set(-7.5, 6.0, -8.0);
      scene.add(rimLight);

      const vaultGlow = new THREE.PointLight(0xf59e0b, 3.2, 11, 1.8);
      vaultGlow.position.set(0, 2.2, -0.9);
      scene.add(vaultGlow);

      // Procedural Textures & Composite Models
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const textures = createArenaTextures(maxAniso);

      const stage = buildArenaStage(textures);
      scene.add(stage);

      const vaultCore = buildVaultCore(textures);
      scene.add(vaultCore.root);

      // 4 Answer Pedestals arranged in a crisp ergonomic forward arc
      const letters = ['A', 'B', 'C', 'D'];
      const pedestalPositions = [
        new THREE.Vector3(-4.05, 0, 1.25),
        new THREE.Vector3(-1.45, 0, 2.35),
        new THREE.Vector3(1.45, 0, 2.35),
        new THREE.Vector3(4.05, 0, 1.25),
      ];
      const pedestals: PedestalRig[] = letters.map((letter, idx) => {
        const p = buildAnswerPedestal(letter, idx, pedestalPositions[idx], textures);
        scene.add(p.root);
        return p;
      });

      const physics = new ArenaPhysicsSystem(scene, textures, vaultCore, pedestals);
      physicsRef.current = physics;

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Raycasting (Layer 1 for pedestal proxies)
      const raycaster = new THREE.Raycaster();
      raycaster.layers.set(1);
      const pointerNDC = new THREE.Vector2();
      const floorRaycaster = new THREE.Raycaster();
      const hitTargets = pedestals.map((p) => p.hitProxy);

      let lastHoverIdx: number | null = null;
      let lastRaycastMs = 0;
      let pointerDownPos = { x: 0, y: 0 };

      const updatePointer = (clientX: number, clientY: number) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerMove = (e: PointerEvent) => {
        const now = performance.now();
        if (now - lastRaycastMs < 32) return;
        lastRaycastMs = now;

        updatePointer(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);
        const hovered =
          hits.length > 0 && canAnswerRef.current && phaseRef.current === 'playing'
            ? (hits[0].object.userData.pedestalIndex as number)
            : null;

        if (hovered !== lastHoverIdx) {
          lastHoverIdx = hovered;
          physics.setHoveredPedestal(hovered);
          onHoverRef.current(hovered);
          renderer.domElement.style.cursor = hovered !== null ? 'pointer' : 'grab';
          if (hovered !== null) {
            soundEngine.playHover();
          }
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };
      };

      const onPointerUp = (e: PointerEvent) => {
        const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        if (dist > 8) return; // Was an OrbitControls camera drag

        updatePointer(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);

        if (hits.length > 0 && canAnswerRef.current && phaseRef.current === 'playing') {
          const idx = hits[0].object.userData.pedestalIndex as number;
          onSelectRef.current(idx);
          return;
        }

        // Interactive physics toy: clicking the arena floor spawns bouncing coins!
        floorRaycaster.setFromCamera(pointerNDC, camera);
        if (floorRaycaster.ray.intersectPlane(_rayPlane, _planeHit)) {
          if (_planeHit.length() < 8.0) {
            physics.triggerFloorImpulse(_planeHit);
            soundEngine.playHover();
          }
        }
      };

      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      const handleResize = () => {
        if (!container) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      // Render Loop with Software WebGL afterDraw pacing
      let frameId = 0;
      let disposed = false;
      const clock = new THREE.Clock();

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      const tick = () => {
        if (disposed) return;

        const rawDt = clock.getDelta();
        const dt = Math.min(rawDt, 0.05);
        const elapsed = clock.elapsedTime;

        physics.update(dt, elapsed);

        // Smooth Exponential Camera Choreography when not manually dragging
        if (!manualCameraRef.current) {
          const isMobile = (container.clientWidth || window.innerWidth) < 768;
          if (phaseRef.current === 'title') {
            const orbitSway = Math.sin(elapsed * 0.32) * 0.9;
            _desiredCamPos.set(
              (isMobile ? 0 : -2.1) + orbitSway,
              isMobile ? 5.1 : 4.5,
              isMobile ? 10.6 : 9.6
            );
            _desiredTarget.set(isMobile ? 0 : -1.65, isMobile ? -0.75 : 1.25, -0.45);
          } else {
            _desiredCamPos.set(0, isMobile ? 6.4 : 5.15, isMobile ? 12.2 : 9.2);
            _desiredTarget.set(0, isMobile ? -0.35 : 0.95, 0.45);
          }
          const dampFactor = 1 - Math.exp(-3.8 * dt);
          camera.position.lerp(_desiredCamPos, dampFactor);
          controls.target.lerp(_desiredTarget, dampFactor);
        }

        controls.update();

        // Apply decaying camera trauma shake cleanly around rendered view
        physics.getShakeOffset(_shakeOffset);
        camera.position.add(_shakeOffset);
        renderer.render(scene, camera);
        camera.position.sub(_shakeOffset);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('resize', handleResize);
        controls.removeEventListener('start', onControlStart);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

        controls.dispose();
        envRT.dispose();

        // Dispose geometries, materials, textures
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
            obj.geometry?.dispose();
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose());
            } else {
              obj.material?.dispose();
            }
          }
        });
        Object.values(textures).forEach((tex) => {
          if (Array.isArray(tex)) tex.forEach((t) => t.dispose());
          else tex.dispose();
        });

        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    return (
      <div className="fixed inset-0 w-full h-full overflow-hidden bg-[#0b0e17]">
        <div ref={mountRef} className="w-full h-full" />
        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0b0e17] text-center p-6">
            <div className="max-w-sm rounded-2xl border border-amber-500/30 bg-[#141927] p-6">
              <p className="font-display text-lg font-bold text-amber-300">
                Konteks Grafis 3D Terjeda
              </p>
              <p className="mt-2 text-sm text-slate-300">
                Browser sedang memulihkan tampilan WebGL. Silakan tunggu sejenak atau muat ulang halaman.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }
);
