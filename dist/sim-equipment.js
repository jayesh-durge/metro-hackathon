import * as THREE from 'https://esm.sh/three@0.170.0';

function makeSkidFrame(w, d, mats) {
  const g = new THREE.Group();
  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), mats.castIron);
  topPlate.position.y = 0.72;
  topPlate.castShadow = true;
  topPlate.receiveShadow = true;
  g.add(topPlate);

  // Welded steel I-legs & cross braces
  const lx = w / 2 - 0.14;
  const lz = d / 2 - 0.14;
  [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.68, 0.1), mats.darkSteel);
    leg.position.set(x, 0.34, z);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.18), mats.machinedSteel);
    pad.position.set(x, 0.02, z);
    g.add(leg, pad);
  });
  return g;
}

function makeTrapezoidalBelt(curve, topW, botW, h, mat) {
  const segs = 64;
  const frames = curve.computeFrenetFrames(segs, true);
  const pos = [];
  const idx = [];
  for (let i = 0; i <= segs; i++) {
    const p = curve.getPointAt((i % segs) / segs);
    const N = frames.normals[i % segs];
    const B = frames.binormals[i % segs];
    const corners = [[-botW / 2, -h / 2], [botW / 2, -h / 2], [topW / 2, h / 2], [-topW / 2, h / 2]];
    for (const [bx, nx] of corners) {
      const v = p.clone().addScaledVector(B, bx).addScaledVector(N, nx);
      pos.push(v.x, v.y, v.z);
    }
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 4;
    const b = (i + 1) * 4;
    for (let j = 0; j < 4; j++) {
      const jn = (j + 1) % 4;
      idx.push(a + j, b + j, b + jn, a + j, b + jn, a + jn);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

export function buildHostedEquipment(mats) {
  const root = new THREE.Group();
  const housingCaps = [];

  // =========================================================
  // 1. ROTATING MACHINERY BAY (6205-2RS & 6304-ZZ in motor/fan)
  // =========================================================
  const bearingBay = new THREE.Group();
  bearingBay.position.set(-6.55, 0, 2.0);
  bearingBay.add(makeSkidFrame(3.1, 1.35, mats));

  // Finned electric motor housing
  const motorGroup = new THREE.Group();
  motorGroup.position.set(-1.05, 1.38, 0);
  const motorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.85, 24), mats.emeraldPaint);
  motorCore.rotation.z = Math.PI / 2;
  motorGroup.add(motorCore);
  for (let i = 0; i < 10; i++) {
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.025, 20), mats.emeraldPaint);
    fin.rotation.z = Math.PI / 2;
    fin.position.x = -0.36 + i * 0.08;
    motorGroup.add(fin);
  }
  const jBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), mats.darkSteel);
  jBox.position.set(0, 0.42, 0);
  const mBase = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 0.68), mats.castIron);
  mBase.position.y = -0.48;
  motorGroup.add(jBox, mBase);
  bearingBay.add(motorGroup);

  // Stepped steel shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.55, 24), mats.machinedSteel);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.set(0.18, 1.38, 0);
  bearingBay.add(shaft);

  function makeInstalledBearing(xPos, isRubberSeal, ballCount) {
    const g = new THREE.Group();
    g.position.set(xPos, 1.38, 0);

    // Split pillow-block housing base + removable/translucent top cap
    const pedBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.62, 0.72), mats.castIron);
    pedBase.position.y = -0.31;
    const capMat = mats.castIron.clone();
    housingCaps.push(capMat);
    const pedCap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20, 1, false, 0, Math.PI), capMat);
    pedCap.rotation.z = Math.PI / 2;
    pedCap.rotation.x = -Math.PI / 2;
    g.add(pedBase, pedCap);

    // Precision LatheGeometry outer & inner races
    const outerProf = [
      new THREE.Vector2(0.26, -0.10), new THREE.Vector2(0.34, -0.10),
      new THREE.Vector2(0.35, -0.08), new THREE.Vector2(0.35, 0.08),
      new THREE.Vector2(0.34, 0.10), new THREE.Vector2(0.26, 0.10),
      new THREE.Vector2(0.26, 0.05), new THREE.Vector2(0.285, 0),
      new THREE.Vector2(0.26, -0.05), new THREE.Vector2(0.26, -0.10)
    ];
    const outerRace = new THREE.Mesh(new THREE.LatheGeometry(outerProf, 36), mats.machinedSteel);
    outerRace.rotation.z = Math.PI / 2;

    const innerProf = [
      new THREE.Vector2(0.115, -0.10), new THREE.Vector2(0.19, -0.10),
      new THREE.Vector2(0.19, -0.05), new THREE.Vector2(0.165, 0),
      new THREE.Vector2(0.19, 0.05), new THREE.Vector2(0.19, 0.10),
      new THREE.Vector2(0.115, 0.10), new THREE.Vector2(0.115, -0.10)
    ];
    const innerRace = new THREE.Mesh(new THREE.LatheGeometry(innerProf, 32), mats.machinedSteel);
    innerRace.rotation.z = Math.PI / 2;

    const balls = new THREE.Group();
    const bGeo = new THREE.SphereGeometry(0.048, 16, 16);
    for (let i = 0; i < ballCount; i++) {
      const a = (i / ballCount) * Math.PI * 2;
      const b = new THREE.Mesh(bGeo, mats.chrome);
      b.position.set(0, Math.cos(a) * 0.225, Math.sin(a) * 0.225);
      balls.add(b);
    }

    const sealMat = isRubberSeal ? mats.rubber : mats.chrome;
    const sealF = new THREE.Mesh(new THREE.RingGeometry(0.175, 0.27, 28), sealMat);
    sealF.rotation.y = Math.PI / 2;
    sealF.position.x = 0.088;
    const sealB = sealF.clone();
    sealB.position.x = -0.088;
    sealB.rotation.y = -Math.PI / 2;

    g.add(outerRace, innerRace, balls, sealF, sealB);
    return { g, pedCap, innerRace, balls, sealF, sealB };
  }

  const b6205 = makeInstalledBearing(-0.60, true, 8);
  const b6304 = makeInstalledBearing(0.60, false, 7);
  bearingBay.add(b6205.g, b6304.g);

  // Ducted axial ventilation fan
  const fanGroup = new THREE.Group();
  fanGroup.position.set(1.22, 1.38, 0);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.16, 20), mats.darkSteel);
  hub.rotation.z = Math.PI / 2;
  fanGroup.add(hub);
  for (let i = 0; i < 6; i++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.13), mats.limeGlow);
    const a = (i / 6) * Math.PI * 2;
    bl.position.set(0, Math.cos(a) * 0.30, Math.sin(a) * 0.30);
    bl.rotation.x = a;
    bl.rotation.y = 0.35;
    fanGroup.add(bl);
  }
  const ductMat = mats.darkSteel.clone();
  housingCaps.push(ductMat);
  const fanShroud = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.34, 32, 1, true), ductMat);
  fanShroud.rotation.z = Math.PI / 2;
  fanShroud.position.set(1.22, 1.38, 0);
  bearingBay.add(fanGroup, fanShroud);
  root.add(bearingBay);

  // =========================================================
  // 2. BELT-DRIVEN HVAC & WORKSHOP SKID (SPA-1120 & B-68)
  // =========================================================
  const beltBay = new THREE.Group();
  beltBay.position.set(-1.9, 0, 2.3);
  beltBay.add(makeSkidFrame(3.1, 1.35, mats));

  function makeVSheave(r, width) {
    const prof = [
      new THREE.Vector2(0.05, -width / 2),
      new THREE.Vector2(r, -width / 2),
      new THREE.Vector2(r, -width * 0.32),
      new THREE.Vector2(r - 0.06, 0),
      new THREE.Vector2(r, width * 0.32),
      new THREE.Vector2(r, width / 2),
      new THREE.Vector2(0.05, width / 2)
    ];
    const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), mats.machinedSteel);
    m.rotation.x = Math.PI / 2;
    return m;
  }

  function makeBeltMachine(xOff, isNarrow) {
    const mGroup = new THREE.Group();
    mGroup.position.set(xOff, 0.76, 0);

    // Motor on bottom
    const mBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.55, 20), mats.emeraldPaint);
    mBody.rotation.x = Math.PI / 2;
    mBody.position.set(0, 0.28, -0.25);
    const pDrive = makeVSheave(0.18, isNarrow ? 0.09 : 0.14);
    pDrive.position.set(0, 0.28, 0.12);

    // Driven upper shaft + pedestal + fan/flywheel
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 0.22), mats.castIron);
    post.position.set(0, 0.52, -0.15);
    const pDriven = makeVSheave(0.32, isNarrow ? 0.09 : 0.14);
    pDriven.position.set(0, 1.02, 0.12);

    const drivenRotor = new THREE.Group();
    drivenRotor.position.set(0, 1.02, 0.24);
    for (let i = 0; i < 5; i++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.025), isNarrow ? mats.limeGlow : mats.machinedSteel);
      bl.rotation.z = (i / 5) * Math.PI * 2;
      drivenRotor.add(bl);
    }

    // Belt seated inside grooves
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.15, 0.28, 0.12),
      new THREE.Vector3(0, 0.11, 0.12),
      new THREE.Vector3(0.15, 0.28, 0.12),
      new THREE.Vector3(0.29, 1.02, 0.12),
      new THREE.Vector3(0, 1.32, 0.12),
      new THREE.Vector3(-0.29, 1.02, 0.12)
    ], true);
    const beltMesh = makeTrapezoidalBelt(
      curve,
      isNarrow ? 0.065 : 0.105,
      isNarrow ? 0.036 : 0.058,
      isNarrow ? 0.055 : 0.07,
      mats.rubber
    );

    mGroup.add(mBody, pDrive, post, pDriven, drivenRotor, beltMesh);
    return { pDrive, pDriven, drivenRotor };
  }

  const rigSPA = makeBeltMachine(-0.75, true);
  const rigB68 = makeBeltMachine(0.75, false);
  beltBay.add(rigSPA.pDrive.parent, rigB68.pDrive.parent);
  root.add(beltBay);

  // =========================================================
  // 3. AUTOMATED DEPOT INDEXING FIXTURE (M12 & PR18-8DN)
  // =========================================================
  const sensorBay = new THREE.Group();
  sensorBay.position.set(3.2, 0, 2.3);
  sensorBay.add(makeSkidFrame(3.1, 1.35, mats));

  // Linear guide rails & base plate
  [-0.14, 0.14].forEach(zr => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 12), mats.chrome);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 0.86, zr + 0.16);
    sensorBay.add(rail);
  });

  // PLC control cabinet with beacon
  const plc = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.05, 0.42), mats.emeraldPaint);
  plc.position.set(0, 1.28, -0.38);
  const plcDoor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.92, 0.03), mats.darkSteel);
  plcDoor.position.set(0, 1.28, -0.16);
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0xc1f776, emissive: 0x65a30d, emissiveIntensity: 0.9 });
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.18, 16), beaconMat);
  beacon.position.set(0.22, 1.9, -0.38);
  sensorBay.add(plc, plcDoor, beacon);

  function makeBracketSensor(xPos, r, tipMat, hasCableTail) {
    const g = new THREE.Group();
    g.position.set(xPos, 1.42, 0.16);

    // L-shaped steel mounting bracket bolted to bedplate
    const vArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.06), mats.castIron);
    vArm.position.set(0, -0.31, -0.22);
    const hArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.34), mats.castIron);
    hArm.position.set(0, 0, -0.06);
    g.add(vArm, hArm);

    // Threaded barrel + locknuts clamping bracket + sensing face
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.56, 24), mats.machinedSteel);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r * 0.94, 0.1, 24), tipMat);
    tip.position.y = -0.32;
    const nutGeo = new THREE.CylinderGeometry(r * 1.5, r * 1.5, 0.06, 6);
    const nutTop = new THREE.Mesh(nutGeo, mats.machinedSteel);
    nutTop.position.y = 0.06;
    const nutBot = new THREE.Mesh(nutGeo, mats.machinedSteel);
    nutBot.position.y = -0.06;
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.68, 0.16, 16), mats.rubber);
    boot.position.y = 0.36;

    // Cable routed to PLC cabinet
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.44, 0),
      new THREE.Vector3(0, 0.58, -0.18),
      new THREE.Vector3(-xPos * 0.5, 0.12, -0.45)
    ]);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 16, hasCableTail ? 0.025 : 0.02, 8, false), mats.rubber);

    const zone = new THREE.Mesh(
      new THREE.RingGeometry(0.06, r * 2.2, 24),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    zone.rotation.x = Math.PI / 2;
    zone.position.y = -0.42;

    g.add(barrel, tip, nutTop, nutBot, boot, cable, zone);
    return { g, zone };
  }

  const sensM12 = makeBracketSensor(-0.75, 0.085, mats.cyanTip, false);
  const sensPR18 = makeBracketSensor(0.75, 0.115, mats.blueTip, true);
  sensorBay.add(sensM12.g, sensPR18.g);

  // Reciprocating metallic target carriage
  const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.36), mats.chrome);
  carriage.position.set(0, 0.94, 0.16);
  sensorBay.add(carriage);
  root.add(sensorBay);

  // =========================================================
  // 4. SERVICE PIPELINE MANIFOLD (24V Solenoid & DN25 Ball Valve)
  // =========================================================
  const valveBay = new THREE.Group();
  valveBay.position.set(8.0, 0, 1.9);
  valveBay.add(makeSkidFrame(3.1, 1.35, mats));

  // Pipe supports + flanged manifold
  [-1.25, 0, 1.25].forEach(xp => {
    const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.62, 12), mats.darkSteel);
    stanchion.position.set(xp, 1.07, 0);
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16), mats.machinedSteel);
    flange.rotation.z = Math.PI / 2;
    flange.position.set(xp, 1.38, 0);
    valveBay.add(stanchion, flange);
  });

  const mainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.7, 20), mats.machinedSteel);
  mainPipe.rotation.z = Math.PI / 2;
  mainPipe.position.y = 1.38;
  valveBay.add(mainPipe);

  // Analog pressure gauge
  const gaugeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 10), mats.brass);
  gaugeStem.position.set(0, 1.54, 0);
  const gaugeDial = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 20), mats.chrome);
  gaugeDial.rotation.x = Math.PI / 2;
  gaugeDial.position.set(0, 1.72, 0);
  valveBay.add(gaugeStem, gaugeDial);

  // Inline 24V Solenoid Valve
  const solGroup = new THREE.Group();
  solGroup.position.set(-0.75, 1.38, 0);
  const solBodyMat = mats.brass.clone();
  housingCaps.push(solBodyMat);
  const solBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.30), solBodyMat);
  const solCoil = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), mats.rubber);
  solCoil.position.y = 0.34;
  const solDin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.18), mats.darkSteel);
  solDin.position.set(0.24, 0.34, 0);
  const solPlunger = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.26, 14), mats.chrome);
  solPlunger.position.y = 0.04;
  solGroup.add(solBody, solCoil, solDin, solPlunger);
  valveBay.add(solGroup);

  // Inline DN25 Stainless Ball Valve
  const bvGroup = new THREE.Group();
  bvGroup.position.set(0.75, 1.38, 0);
  const bvBodyMat = mats.machinedSteel.clone();
  housingCaps.push(bvBodyMat);
  const bvBody = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 20), bvBodyMat);
  const bvBall = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), mats.chrome);
  const bvBore = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.3, 14), mats.darkSteel);
  bvBore.rotation.z = Math.PI / 2;
  bvBall.add(bvBore);

  const bvHandle = new THREE.Group();
  bvHandle.position.y = 0.23;
  const bvStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 12), mats.machinedSteel);
  const bvLever = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.045, 0.09), mats.emeraldPaint);
  bvLever.position.set(0.2, 0.05, 0);
  bvHandle.add(bvStem, bvLever);
  bvGroup.add(bvBody, bvBall, bvHandle);
  valveBay.add(bvGroup);

  const flowStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 2.65, 14),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
  );
  flowStream.rotation.z = Math.PI / 2;
  flowStream.position.y = 1.38;
  valveBay.add(flowStream);
  root.add(valveBay);

  return {
    root,
    setXRay(enabled) {
      housingCaps.forEach(m => {
        m.transparent = enabled;
        m.opacity = enabled ? 0.28 : 1.0;
        m.depthWrite = !enabled;
      });
    },
    tick(dt, simTime, { paused, exploded, failMode }) {
      // Bearings + fan
      const bSpeed = failMode ? 1.0 : 3.4;
      b6205.innerRace.rotation.x += dt * bSpeed;
      b6205.balls.rotation.x += dt * bSpeed * 0.5;
      b6304.innerRace.rotation.x += dt * bSpeed;
      b6304.balls.rotation.x += dt * bSpeed * 0.5;
      fanGroup.rotation.x += dt * bSpeed;
      bearingBay.position.y = failMode && !paused ? Math.sin(simTime * 45) * 0.028 : 0;

      const ex = exploded ? 0.18 : 0;
      b6205.sealF.position.x = 0.088 + ex;
      b6205.sealB.position.x = -0.088 - ex;
      b6304.sealF.position.x = 0.088 + ex;
      b6304.sealB.position.x = -0.088 - ex;

      // Belts
      const beltSpeed = failMode ? 0.45 : 3.0;
      rigSPA.pDrive.rotation.z += dt * 3.8;
      rigSPA.pDriven.rotation.z += dt * beltSpeed;
      rigSPA.drivenRotor.rotation.z += dt * beltSpeed;
      rigB68.pDrive.rotation.z += dt * 3.4;
      rigB68.pDriven.rotation.z += dt * beltSpeed * 0.85;
      rigB68.drivenRotor.rotation.z += dt * beltSpeed * 0.85;

      // Sensors
      carriage.position.x = Math.sin(simTime * 1.4) * 0.95;
      carriage.position.z = failMode ? 0.45 : 0.16;
      const hitM12 = !failMode && Math.abs(carriage.position.x + 0.75) < 0.25;
      const hitPR18 = !failMode && Math.abs(carriage.position.x - 0.75) < 0.25;
      beaconMat.color.setHex(failMode ? 0xef4444 : (hitM12 || hitPR18 ? 0xc1f776 : 0x334155));
      beaconMat.emissive.setHex(failMode ? 0xb91c1c : (hitM12 || hitPR18 ? 0x65a30d : 0x000000));
      sensM12.zone.material.opacity = hitM12 ? 0.85 : 0.25;
      sensPR18.zone.material.opacity = hitPR18 ? 0.85 : 0.25;

      // Valves
      const open = !failMode && Math.sin(simTime * 0.85) > -0.25;
      bvHandle.rotation.y += ((open ? 0 : Math.PI / 2) - bvHandle.rotation.y) * Math.min(1, dt * 6 || 0.1);
      bvBall.rotation.y = bvHandle.rotation.y;
      solCoil.position.y = 0.34 + (exploded ? 0.28 : 0);
      solPlunger.position.y = open ? 0.12 : 0.02;
      flowStream.visible = open;
      if (open) flowStream.material.opacity = 0.32 + 0.24 * Math.sin(simTime * 6);
    }
  };
}
