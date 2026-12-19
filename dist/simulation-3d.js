import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'https://esm.sh/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';

export function mountMetroSimulation({ canvas, hotspotLayer, scenes, components, onSelectComponent, onLoadProgress }) {
  onLoadProgress?.(25);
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
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x03140d);
  scene.fog = new THREE.FogExp2(0x03140d, 0.022);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  camera.position.set(10.5, 6.2, 13.5);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minDistance = 2.2;
  controls.maxDistance = 32;
  controls.target.set(0, 1.1, 0);

  // Studio + architectural lighting
  scene.add(new THREE.HemisphereLight(0xd9f5e6, 0x051810, 0.85));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.position.set(12, 18, 10);
  sun.castShadow = !isMobile;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);

  const accentLight = new THREE.DirectionalLight(0xc1f776, 0.8);
  accentLight.position.set(-10, 6, -8);
  scene.add(accentLight);

  // Materials
  const steel = new THREE.MeshPhysicalMaterial({ color: 0xd8dfe6, metalness: 0.9, roughness: 0.22, clearcoat: 0.12 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.1 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1c2521, metalness: 0.72, roughness: 0.38 });
  const brass = new THREE.MeshPhysicalMaterial({ color: 0xc89f52, metalness: 0.85, roughness: 0.26 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x1b1f23, metalness: 0.08, roughness: 0.82 });
  const limeMat = new THREE.MeshStandardMaterial({ color: 0xc1f776, emissive: 0x4d7c0f, emissiveIntensity: 0.35, roughness: 0.35 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x116245, roughness: 0.42, metalness: 0.2 });
  const concrete = new THREE.MeshStandardMaterial({ color: 0x11241c, roughness: 0.88, metalness: 0.08 });
  const cyanMat = new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, roughness: 0.28, metalness: 0.12 });

  // Ground + technical grid
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 50), concrete);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(60, 48, 0x1e4d38, 0x0c291d);
  grid.position.y = 0.01;
  scene.add(grid);

  onLoadProgress?.(50);

  // =========================================================
  // 1. METRO STATION & 3-CAR TRAIN (Background z = -3.4)
  // =========================================================
  const station = new THREE.Group();
  station.position.set(0, 0, -3.4);
  scene.add(station);

  // Platform deck + tactile lime edge
  const platform = new THREE.Mesh(new THREE.BoxGeometry(24, 0.55, 3.2), new THREE.MeshStandardMaterial({ color: 0x193127, roughness: 0.82 }));
  platform.position.set(0, 0.275, -1.7);
  platform.receiveShadow = true;
  station.add(platform);

  const tactile = new THREE.Mesh(new THREE.BoxGeometry(24, 0.04, 0.18), limeMat);
  tactile.position.set(0, 0.56, -0.22);
  station.add(tactile);

  // Canopy columns + roof
  for (let x = -9; x <= 9; x += 4.5) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.6, 12), darkMetal);
    col.position.set(x, 2.35, -2.5);
    station.add(col);
  }
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(22, 0.16, 3.8), new THREE.MeshStandardMaterial({ color: 0x0f271e, roughness: 0.6, metalness: 0.4 }));
  canopy.position.set(0, 4.15, -1.6);
  station.add(canopy);

  // Track rails & sleepers (instanced)
  const railGeo = new THREE.BoxGeometry(36, 0.1, 0.08);
  const rail1 = new THREE.Mesh(railGeo, steel);
  rail1.position.set(0, 0.08, 0.45);
  const rail2 = new THREE.Mesh(railGeo, steel);
  rail2.position.set(0, 0.08, 1.35);
  station.add(rail1, rail2);

  const sleeperGeo = new THREE.BoxGeometry(0.24, 0.07, 1.4);
  const sleeperCount = 44;
  const sleepers = new THREE.InstancedMesh(sleeperGeo, darkMetal, sleeperCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i++) {
    dummy.position.set(-17 + i * 0.8, 0.035, 0.9);
    dummy.updateMatrix();
    sleepers.setMatrixAt(i, dummy.matrix);
  }
  station.add(sleepers);

  // 3-Car Sleek Metro Train
  const train = new THREE.Group();
  train.position.set(0, 0.12, 0.9);
  station.add(train);

  const carBodyMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.55, roughness: 0.25, clearcoat: 0.35 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.22, roughness: 0.15 });
  [-5.6, 0, 5.6].forEach((cx, idx) => {
    const car = new THREE.Group();
    car.position.x = cx;
    const shell = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.45, 1.35), carBodyMat);
    shell.position.y = 1.05;
    shell.castShadow = !isMobile;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.22, 0.16, 1.37), greenMat);
    stripe.position.y = 0.72;
    const limeLine = new THREE.Mesh(new THREE.BoxGeometry(5.23, 0.05, 1.38), limeMat);
    limeLine.position.y = 0.83;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.16, 1.1), darkMetal);
    roof.position.y = 1.84;
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 0.8), steel);
    hvac.position.y = 1.98;
    car.add(shell, stripe, limeLine, roof, hvac);

    // Windows
    for (let wx = -1.8; wx <= 1.8; wx += 0.9) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 1.38), winMat);
      w.position.set(wx, 1.25, 0);
      car.add(w);
    }
    // Nose cone on end cars
    if (idx === 0 || idx === 2) {
      const dir = idx === 0 ? -1 : 1;
      const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.68, 0.8, 16), carBodyMat);
      nose.rotation.z = Math.PI / 2;
      nose.position.set(dir * 2.8, 0.95, 0);
      const headLight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.8), limeMat);
      headLight.position.set(dir * 3.18, 0.75, 0);
      car.add(nose, headLight);
    }
    train.add(car);
  });

  // =========================================================
  // 2. ZONE A — ROTATING MACHINERY (Bearings 6205-2RS & 6304-ZZ)
  // =========================================================
  const bearingBay = new THREE.Group();
  bearingBay.position.set(-6.4, 0, 1.4);
  scene.add(bearingBay);

  const bPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 1.6), darkMetal);
  bPlinth.position.y = 0.45;
  bearingBay.add(bPlinth);

  const motorBody = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.1, 24), greenMat);
  motorBody.rotation.z = Math.PI / 2;
  motorBody.position.set(-1.15, 1.55, 0);
  bearingBay.add(motorBody);

  const driveShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.8, 24), steel);
  driveShaft.rotation.z = Math.PI / 2;
  driveShaft.position.set(0.1, 1.55, 0);
  bearingBay.add(driveShaft);

  function makeSimBearing(xPos, isRubber) {
    const g = new THREE.Group();
    g.position.set(xPos, 1.55, 0);
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.08, 16, 36), steel);
    outer.rotation.y = Math.PI / 2;
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.06, 16, 32), steel);
    inner.rotation.y = Math.PI / 2;
    const balls = new THREE.Group();
    const bGeo = new THREE.SphereGeometry(0.065, 16, 16);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const b = new THREE.Mesh(bGeo, chrome);
      b.position.set(0, Math.cos(a) * 0.29, Math.sin(a) * 0.29);
      balls.add(b);
    }
    const sealMat = isRubber ? rubber : chrome;
    const seal = new THREE.Mesh(new THREE.RingGeometry(0.21, 0.36, 32), sealMat);
    seal.rotation.y = Math.PI / 2;
    seal.position.x = 0.075;
    const sealBack = seal.clone();
    sealBack.position.x = -0.075;
    sealBack.rotation.y = -Math.PI / 2;
    g.add(outer, inner, balls, seal, sealBack);
    return { g, inner, balls, seal, sealBack };
  }

  const b6205 = makeSimBearing(-0.45, true);
  const b6304 = makeSimBearing(0.7, false);
  bearingBay.add(b6205.g, b6304.g);

  // Fan impeller on right end of shaft
  const fanGroup = new THREE.Group();
  fanGroup.position.set(1.38, 1.55, 0);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.15, 20), darkMetal);
  fanHub.rotation.z = Math.PI / 2;
  fanGroup.add(fanHub);
  for (let i = 0; i < 6; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.48, 0.14), limeMat);
    const a = (i / 6) * Math.PI * 2;
    blade.position.set(0, Math.cos(a) * 0.32, Math.sin(a) * 0.32);
    blade.rotation.x = a;
    blade.rotation.y = 0.35;
    fanGroup.add(blade);
  }
  bearingBay.add(fanGroup);

  // =========================================================
  // 3. ZONE B — POWER TRANSMISSION (Belts SPA-1120 & B-68)
  // =========================================================
  const beltBay = new THREE.Group();
  beltBay.position.set(-1.7, 0, 2.2);
  scene.add(beltBay);

  const beltPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.75, 1.4), darkMetal);
  beltPlinth.position.y = 0.375;
  beltBay.add(beltPlinth);

  function makeBeltRig(xOffset, beltWidth, isNarrow) {
    const rig = new THREE.Group();
    rig.position.set(xOffset, 0.75, 0);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, beltWidth + 0.04, 24), steel);
    p1.rotation.x = Math.PI / 2;
    p1.position.set(0, 0.35, 0);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, beltWidth + 0.04, 28), steel);
    p2.rotation.x = Math.PI / 2;
    p2.position.set(0, 1.25, 0);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.26, 0.35, 0),
      new THREE.Vector3(0, 0.08, 0),
      new THREE.Vector3(0.26, 0.35, 0),
      new THREE.Vector3(0.40, 1.25, 0),
      new THREE.Vector3(0, 1.66, 0),
      new THREE.Vector3(-0.40, 1.25, 0)
    ], true);
    const beltMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 56, isNarrow ? 0.045 : 0.068, 6, true),
      rubber
    );
    // Fan blades on driven pulley
    const drivenFan = new THREE.Group();
    drivenFan.position.set(0, 1.25, 0.18);
    for (let i = 0; i < 4; i++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.03), isNarrow ? limeMat : steel);
      bl.rotation.z = (i / 4) * Math.PI * 2;
      drivenFan.add(bl);
    }
    rig.add(p1, p2, beltMesh, drivenFan);
    return { rig, p1, p2, drivenFan };
  }

  const rigSPA = makeBeltRig(-0.62, 0.1, true);
  const rigB68 = makeBeltRig(0.62, 0.16, false);
  beltBay.add(rigSPA.rig, rigB68.rig);

  // =========================================================
  // 4. ZONE C — INDUSTRIAL AUTOMATION (Sensors M12 & PR18-8DN)
  // =========================================================
  const sensorBay = new THREE.Group();
  sensorBay.position.set(3.45, 0, 2.2);
  scene.add(sensorBay);

  const sPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.85, 1.5), darkMetal);
  sPlinth.position.y = 0.425;
  sensorBay.add(sPlinth);

  const railTrack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.36), steel);
  railTrack.position.set(0, 0.91, 0.25);
  sensorBay.add(railTrack);

  // Control indicator beacon
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0xc1f776, emissive: 0x65a30d, emissiveIntensity: 0.8 });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), beaconMat);
  beacon.position.set(0, 2.15, -0.35);
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.1, 0.45), greenMat);
  cabinet.position.set(0, 1.45, -0.35);
  sensorBay.add(cabinet, beacon);

  function makeSimSensor(xPos, radius, tipColor) {
    const g = new THREE.Group();
    g.position.set(xPos, 1.55, 0.25);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.72, 24), steel);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.95, radius * 0.95, 0.12, 24), new THREE.MeshStandardMaterial({ color: tipColor, roughness: 0.3 }));
    tip.position.y = -0.40;
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.45, radius * 1.45, 0.08, 6), steel);
    nut.position.y = -0.15;
    const zone = new THREE.Mesh(
      new THREE.RingGeometry(0.08, radius * 2.1, 24),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.4, side: THREE.DoubleSide })
    );
    zone.rotation.x = Math.PI / 2;
    zone.position.y = -0.52;
    g.add(body, tip, nut, zone);
    return { g, zone };
  }

  const sensM12 = makeSimSensor(-0.65, 0.11, 0x06b6d4);
  const sensPR18 = makeSimSensor(0.65, 0.15, 0x1d4ed8);
  sensorBay.add(sensM12.g, sensPR18.g);

  const targetBlock = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.28), chrome);
  targetBlock.position.set(0, 1.05, 0.25);
  sensorBay.add(targetBlock);

  // =========================================================
  // 5. ZONE D — FLUID & PNEUMATIC SYSTEMS (Solenoid & Ball Valve)
  // =========================================================
  const valveBay = new THREE.Group();
  valveBay.position.set(7.85, 0, 1.5);
  scene.add(valveBay);

  const vPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 1.4), darkMetal);
  vPlinth.position.y = 0.425;
  valveBay.add(vPlinth);

  const pipeLine = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.8, 20), steel);
  pipeLine.rotation.z = Math.PI / 2;
  pipeLine.position.y = 1.45;
  valveBay.add(pipeLine);

  // 24V Solenoid Valve
  const solGroup = new THREE.Group();
  solGroup.position.set(-0.65, 1.45, 0);
  const solBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.36), brass);
  const solCoil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), rubber);
  solCoil.position.y = 0.38;
  const solLed = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.04), limeMat);
  solLed.position.set(0, 0.48, 0.22);
  solGroup.add(solBody, solCoil, solLed);
  valveBay.add(solGroup);

  // DN25 Ball Valve
  const ballVGroup = new THREE.Group();
  ballVGroup.position.set(0.65, 1.45, 0);
  const bvBody = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), steel);
  const bvHandle = new THREE.Group();
  bvHandle.position.y = 0.26;
  const bvLever = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.1), greenMat);
  bvLever.position.x = 0.22;
  bvHandle.add(bvLever);
  ballVGroup.add(bvBody, bvHandle);
  valveBay.add(ballVGroup);

  // Flow stream
  const flowStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 2.75, 12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 })
  );
  flowStream.rotation.z = Math.PI / 2;
  flowStream.position.y = 1.45;
  valveBay.add(flowStream);

  onLoadProgress?.(85);

  // =========================================================
  // HOTSPOT PINS & STATE
  // =========================================================
  hotspotLayer.innerHTML = '';
  const pins = Object.entries(components).map(([id, comp]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sim-pin';
    btn.dataset.id = id;
    btn.setAttribute('aria-label', comp.name);
    btn.innerHTML = `<span>${comp.category[0]}</span>`;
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

    // Smooth camera scene transition
    if (transitioning) {
      const k = Math.min(1, rawDt * 4.2);
      camera.position.lerp(desiredCam, k);
      controls.target.lerp(desiredTarget, k);
      if (camera.position.distanceTo(desiredCam) < 0.04) transitioning = false;
    }
    controls.autoRotate = autoRotate;
    controls.update();

    // 1. Train glide
    train.position.x = Math.sin(simTime * 0.25) * 4.5;

    // 2. Bearings + shaft + fan (Failure: vibration jitter)
    const bearingSpeed = failMode ? 1.0 : 3.2;
    b6205.inner.rotation.x += dt * bearingSpeed;
    b6205.balls.rotation.x += dt * bearingSpeed * 0.5;
    b6304.inner.rotation.x += dt * bearingSpeed;
    b6304.balls.rotation.x += dt * bearingSpeed * 0.5;
    fanGroup.rotation.x += dt * bearingSpeed;
    bearingBay.position.y = failMode && !paused ? Math.sin(simTime * 45) * 0.035 : 0;

    const ex = exploded ? 0.26 : 0;
    b6205.seal.position.x = 0.075 + ex;
    b6205.sealBack.position.x = -0.075 - ex;
    b6304.seal.position.x = 0.075 + ex;
    b6304.sealBack.position.x = -0.075 - ex;

    // 3. Belts (Failure: driven fan slips)
    const beltSpeed = failMode ? 0.45 : 2.8;
    rigSPA.p1.rotation.z += dt * 3.5;
    rigSPA.p2.rotation.z += dt * beltSpeed;
    rigSPA.drivenFan.rotation.z += dt * beltSpeed;
    rigB68.p1.rotation.z += dt * 3.2;
    rigB68.p2.rotation.z += dt * beltSpeed * 0.85;
    rigB68.drivenFan.rotation.z += dt * beltSpeed * 0.85;

    // 4. Sensors + reciprocating target (Failure: target offset / missed)
    targetBlock.position.x = Math.sin(simTime * 1.4) * 0.9;
    targetBlock.position.z = failMode ? 0.55 : 0.25;
    const hitM12 = !failMode && Math.abs(targetBlock.position.x + 0.65) < 0.28;
    const hitPR18 = !failMode && Math.abs(targetBlock.position.x - 0.65) < 0.28;
    beaconMat.color.setHex(failMode ? 0xef4444 : (hitM12 || hitPR18 ? 0xc1f776 : 0x334155));
    beaconMat.emissive.setHex(failMode ? 0xb91c1c : (hitM12 || hitPR18 ? 0x65a30d : 0x000000));
    sensM12.zone.material.opacity = hitM12 ? 0.85 : 0.25;
    sensPR18.zone.material.opacity = hitPR18 ? 0.85 : 0.25;

    // 5. Valves (Solenoid + Ball Valve)
    const valveOpen = !failMode && Math.sin(simTime * 0.9) > -0.2;
    bvHandle.rotation.y += ((valveOpen ? 0 : Math.PI / 2) - bvHandle.rotation.y) * Math.min(1, rawDt * 6);
    solCoil.position.y = 0.38 + (exploded ? 0.35 : 0);
    flowStream.visible = valveOpen;
    if (valveOpen) {
      flowStream.material.opacity = 0.3 + 0.25 * Math.sin(simTime * 6);
    }

    renderer.render(scene, camera);

    // Project hotspot pins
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
        desiredCam.set(p[0] + 0.6, p[1] + 1.1, p[2] + 3.2);
        transitioning = true;
      }
    },
    setPaused(v) { paused = v; },
    setSlowMo(v) { slowMo = v; },
    setExploded(v) { exploded = v; },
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
      envTex.dispose();
      pmrem.dispose();
      scene.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach(m => m.dispose());
        }
      });
      renderer.dispose();
    }
  };
}
