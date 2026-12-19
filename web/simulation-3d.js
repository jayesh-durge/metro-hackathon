import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'https://esm.sh/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'https://esm.sh/three@0.170.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://esm.sh/three@0.170.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://esm.sh/three@0.170.0/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'https://esm.sh/three@0.170.0/examples/jsm/postprocessing/OutputPass.js';
import { createSimulationMaterials } from '/sim-materials.js';
import { buildRailwayAndStation, buildMetroTrain, buildMaintenanceDepot } from '/sim-metro.js';
import { buildHostedEquipment } from '/sim-equipment.js';

export function mountMetroSimulation({ canvas, hotspotLayer, scenes, components, onSelectComponent, onLoadProgress }) {
  onLoadProgress?.(20);
  const isMobile = window.innerWidth < 800;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04150e);
  scene.fog = new THREE.FogExp2(0x04150e, 0.018);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.9;

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 140);
  camera.position.set(...scenes[0].camPos);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minDistance = 1.8;
  controls.maxDistance = 36;
  controls.target.set(...scenes[0].target);

  // Studio + architectural lighting
  scene.add(new THREE.HemisphereLight(0xe4f7ec, 0x061911, 0.75));
  const sun = new THREE.DirectionalLight(0xffffff, 1.85);
  sun.position.set(14, 20, 12);
  sun.castShadow = !isMobile;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 55;
  sun.shadow.camera.left = -18;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 14;
  sun.shadow.camera.bottom = -14;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0xc1f776, 0.7);
  rim.position.set(-12, 8, -10);
  scene.add(rim);

  onLoadProgress?.(45);

  const { mats, dispose: disposeMats } = createSimulationMaterials();
  const stationGroup = buildRailwayAndStation(mats);
  const { train, setXRay: setTrainXRay } = buildMetroTrain(mats, isMobile);
  const depotGroup = buildMaintenanceDepot(mats);
  const equipment = buildHostedEquipment(mats);

  scene.add(stationGroup, train, depotGroup, equipment.root);
  onLoadProgress?.(85);

  // Subtle selective bloom on desktop
  let composer = null;
  if (!isMobile) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.22, 0.55, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  // Refined technical hotspot markers with hover name
  hotspotLayer.innerHTML = '';
  const pins = Object.entries(components).map(([id, comp]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sim-pin';
    btn.dataset.id = id;
    btn.setAttribute('aria-label', comp.name);
    btn.innerHTML = `<span class="pin-dot"></span><span class="pin-label">${comp.name}</span>`;
    btn.onclick = () => onSelectComponent(id);
    hotspotLayer.appendChild(btn);
    return { id, vec: new THREE.Vector3(...comp.pos), btn };
  });

  let paused = false;
  let slowMo = false;
  let exploded = false;
  let failMode = false;
  let autoRotate = false;
  let activeId = null;

  let desiredCam = new THREE.Vector3(...scenes[0].camPos);
  let desiredTarget = new THREE.Vector3(...scenes[0].target);
  let transitioning = false;

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    if (composer) composer.setSize(r.width, r.height);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);
  resize();

  onLoadProgress?.(100);

  let rafId = 0;
  let last = performance.now();
  let simTime = 0;

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const rawDt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const dt = paused ? 0 : rawDt * (slowMo ? 0.35 : 1);
    simTime += dt;

    if (transitioning) {
      const k = Math.min(1, rawDt * 4.2);
      camera.position.lerp(desiredCam, k);
      controls.target.lerp(desiredTarget, k);
      if (camera.position.distanceTo(desiredCam) < 0.04) transitioning = false;
    }
    controls.autoRotate = autoRotate;
    controls.update();

    train.position.x = Math.sin(simTime * 0.22) * 3.8;
    equipment.tick(dt, simTime, { paused, exploded, failMode });

    if (composer) composer.render();
    else renderer.render(scene, camera);

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    for (const p of pins) {
      const proj = p.vec.clone().project(camera);
      if (proj.z > 1) {
        p.btn.style.opacity = '0';
        p.btn.style.pointerEvents = 'none';
      } else {
        p.btn.style.opacity = '1';
        p.btn.style.pointerEvents = 'auto';
        p.btn.style.left = ((proj.x * 0.5 + 0.5) * w) + 'px';
        p.btn.style.top = ((-proj.y * 0.5 + 0.5) * h) + 'px';
        p.btn.classList.toggle('active', p.id === activeId);
      }
    }
  }
  rafId = requestAnimationFrame(animate);

  return {
    focusScene(sceneObj) {
      desiredCam.set(...sceneObj.camPos);
      desiredTarget.set(...sceneObj.target);
      transitioning = true;
    },
    setActiveComponent(id) {
      activeId = id;
      if (id && components[id]) {
        const p = components[id].pos;
        desiredTarget.set(p[0], p[1], p[2]);
        desiredCam.set(p[0] + 0.55, p[1] + 0.95, p[2] + 2.65);
        transitioning = true;
      }
    },
    setPaused(v) { paused = v; },
    setSlowMo(v) { slowMo = v; },
    setExploded(v) {
      exploded = v;
      setTrainXRay(v);
      equipment.setXRay(v);
    },
    setFailMode(v) { failMode = v; },
    setAutoRotate(v) { autoRotate = v; },
    resetCamera(sceneObj) {
      desiredCam.set(...sceneObj.camPos);
      desiredTarget.set(...sceneObj.target);
      transitioning = true;
    },
    dispose() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      composer?.dispose();
      envTex.dispose();
      pmrem.dispose();
      disposeMats();
      scene.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
      });
      renderer.dispose();
    }
  };
}
