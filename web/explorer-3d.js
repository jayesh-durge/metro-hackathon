import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'https://esm.sh/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';

function makeMetal(color = 0xd2d8de, roughness = 0.24, metalness = 0.88) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function makeRubber(color = 0x1e2226, roughness = 0.78) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.08 });
}

function tagPart(group, key) {
  group.userData.partKey = key;
  group.traverse(obj => {
    if (obj.isMesh) {
      obj.userData.partKey = key;
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return group;
}

function buildBearing(opts) {
  const { isRubberSeal, outerR, innerR, width, ballCount } = opts;
  const root = new THREE.Group();
  const steel = makeMetal(0xd8dee4, 0.2, 0.9);
  const darkSteel = makeMetal(0x98a2ab, 0.34, 0.82);

  // Outer race (full + cutaway half)
  const midOuter = (outerR + innerR) * 0.54;
  const outerProfile = [
    new THREE.Vector2(midOuter, -width / 2),
    new THREE.Vector2(outerR - 0.03, -width / 2),
    new THREE.Vector2(outerR, -width / 2 + 0.03),
    new THREE.Vector2(outerR, width / 2 - 0.03),
    new THREE.Vector2(outerR - 0.03, width / 2),
    new THREE.Vector2(midOuter, width / 2),
    new THREE.Vector2(midOuter, width * 0.26),
    new THREE.Vector2(midOuter + 0.07, 0),
    new THREE.Vector2(midOuter, -width * 0.26),
    new THREE.Vector2(midOuter, -width / 2)
  ];
  const outerFull = new THREE.Mesh(new THREE.LatheGeometry(outerProfile, 56), steel.clone());
  outerFull.rotation.x = Math.PI / 2;
  const outerCut = new THREE.Mesh(new THREE.LatheGeometry(outerProfile, 40, Math.PI * 0.35, Math.PI * 1.3), steel.clone());
  outerCut.rotation.x = Math.PI / 2;
  outerCut.visible = false;
  const outerGroup = tagPart(new THREE.Group(), 'outerRace');
  outerGroup.add(outerFull, outerCut);
  outerGroup.userData.explodeVec = new THREE.Vector3(0, 0, -0.55);
  outerGroup.userData.cutSwap = [outerFull, outerCut];

  // Inner race
  const midInner = (outerR + innerR) * 0.43;
  const innerProfile = [
    new THREE.Vector2(innerR, -width / 2 + 0.02),
    new THREE.Vector2(innerR + 0.02, -width / 2),
    new THREE.Vector2(midInner, -width / 2),
    new THREE.Vector2(midInner, -width * 0.26),
    new THREE.Vector2(midInner - 0.07, 0),
    new THREE.Vector2(midInner, width * 0.26),
    new THREE.Vector2(midInner, width / 2),
    new THREE.Vector2(innerR + 0.02, width / 2),
    new THREE.Vector2(innerR, width / 2 - 0.02),
    new THREE.Vector2(innerR, -width / 2 + 0.02)
  ];
  const innerGroup = tagPart(new THREE.Group(), 'innerRace');
  const innerMesh = new THREE.Mesh(new THREE.LatheGeometry(innerProfile, 52), steel.clone());
  innerMesh.rotation.x = Math.PI / 2;
  innerGroup.add(innerMesh);
  innerGroup.userData.explodeVec = new THREE.Vector3(0, 0, 0.45);

  // Rolling elements + cage
  const ballsGroup = tagPart(new THREE.Group(), 'balls');
  const pitchR = (midOuter + midInner) * 0.5;
  const ballR = (midOuter - midInner) * 0.62;
  const ballGeo = new THREE.SphereGeometry(ballR, 24, 24);
  for (let i = 0; i < ballCount; i++) {
    const a = (i / ballCount) * Math.PI * 2;
    const b = new THREE.Mesh(ballGeo, makeMetal(0xe8edf2, 0.1, 0.96));
    b.position.set(Math.cos(a) * pitchR, Math.sin(a) * pitchR, 0);
    ballsGroup.add(b);
  }
  const cage = new THREE.Mesh(new THREE.TorusGeometry(pitchR, ballR * 0.34, 12, 48), darkSteel.clone());
  ballsGroup.add(cage);

  // Seals or shields
  const sealKey = isRubberSeal ? 'seals' : 'shields';
  const sealsGroup = tagPart(new THREE.Group(), sealKey);
  const sealMat = isRubberSeal ? makeRubber(0x1d2125, 0.8) : makeMetal(0xb5bec7, 0.28, 0.84);
  const sealRingGeo = new THREE.RingGeometry(midInner + 0.015, midOuter - 0.01, 48);
  const frontSeal = new THREE.Mesh(sealRingGeo, sealMat.clone());
  frontSeal.position.z = width * 0.42;
  const backSeal = new THREE.Mesh(sealRingGeo, sealMat.clone());
  backSeal.position.z = -width * 0.42;
  backSeal.rotation.y = Math.PI;
  sealsGroup.add(frontSeal, backSeal);
  sealsGroup.userData.explodeVec = new THREE.Vector3(0, 0, 0.95);
  sealsGroup.userData.hideOnCutaway = true;

  root.add(outerGroup, innerGroup, ballsGroup, sealsGroup);
  root.rotation.x = -0.35;
  root.rotation.y = 0.4;

  return {
    root,
    parts: [outerGroup, innerGroup, ballsGroup, sealsGroup],
    tick(dt, activeDemo) {
      if (activeDemo) {
        innerGroup.rotation.z += dt * 2.2;
        ballsGroup.rotation.z += dt * 1.1;
      }
    }
  };
}

function buildBeltLoop(curve, topW, botW, height, mat) {
  const segs = 80;
  const frames = curve.computeFrenetFrames(segs, true);
  const positions = [];
  const indices = [];
  const ringPts = 4;

  for (let i = 0; i <= segs; i++) {
    const u = (i % segs) / segs;
    const p = curve.getPointAt(u);
    const N = frames.normals[i % segs];
    const B = frames.binormals[i % segs];

    // Trapezoidal cross-section: outer wide (topW), inner narrow (botW)
    const corners = [
      [-botW / 2, -height / 2],
      [botW / 2, -height / 2],
      [topW / 2, height / 2],
      [-topW / 2, height / 2]
    ];
    for (const [bx, nx] of corners) {
      const v = p.clone().addScaledVector(B, bx).addScaledVector(N, nx);
      positions.push(v.x, v.y, v.z);
    }
  }

  for (let i = 0; i < segs; i++) {
    const a = i * ringPts;
    const b = (i + 1) * ringPts;
    for (let j = 0; j < ringPts; j++) {
      const jNext = (j + 1) % ringPts;
      indices.push(a + j, b + j, b + jNext, a + j, b + jNext, a + jNext);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function buildBelt(opts) {
  const { isNarrow } = opts;
  const root = new THREE.Group();
  const rubber = makeRubber(0x1e2225, 0.84);
  const sidewallMat = makeRubber(0x2d3338, 0.72);
  const topMat = makeRubber(0x171a1d, 0.9);

  const rx = isNarrow ? 1.15 : 1.18;
  const rz = isNarrow ? 0.62 : 0.68;
  const pts = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * rx, 0, Math.sin(a) * rz));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);

  const topW = isNarrow ? 0.14 : 0.21;
  const botW = isNarrow ? 0.075 : 0.11;
  const h = isNarrow ? 0.13 : 0.15;

  const loopGroup = tagPart(new THREE.Group(), 'loop');
  const beltMesh = buildBeltLoop(curve, topW, botW, h, rubber);
  loopGroup.add(beltMesh);

  // Highlightable sidewall & top cover overlays
  const sidewallsGroup = tagPart(new THREE.Group(), 'sidewalls');
  const sideMesh = buildBeltLoop(curve, topW * 1.01, botW * 1.01, h * 0.96, sidewallMat);
  sidewallsGroup.add(sideMesh);

  const topGroup = tagPart(new THREE.Group(), 'topCover');
  const topStrip = buildBeltLoop(curve, topW * 0.98, topW * 0.96, 0.025, topMat);
  topStrip.position.y = h * 0.45;
  topGroup.add(topStrip);

  // Cross-section block for cutaway/inspection
  const crossGroup = tagPart(new THREE.Group(), isNarrow ? 'pulley' : 'crossSection');
  if (isNarrow) {
    // Compatible grooved pulley sheave (hidden until demo/cutaway or shown lightly)
    const steel = makeMetal(0xbac3cb, 0.28, 0.85);
    const pulleyProfile = [
      new THREE.Vector2(0.14, -0.14),
      new THREE.Vector2(0.46, -0.14),
      new THREE.Vector2(0.46, -0.09),
      new THREE.Vector2(0.30, 0),
      new THREE.Vector2(0.46, 0.09),
      new THREE.Vector2(0.46, 0.14),
      new THREE.Vector2(0.14, 0.14),
      new THREE.Vector2(0.14, -0.14)
    ];
    const sheave = new THREE.Mesh(new THREE.LatheGeometry(pulleyProfile, 40), steel);
    sheave.rotation.z = Math.PI / 2;
    sheave.position.set(0, -0.02, -0.58);
    crossGroup.add(sheave);
    crossGroup.visible = false;
  } else {
    const shape = new THREE.Shape();
    shape.moveTo(-botW / 2, -h / 2);
    shape.lineTo(botW / 2, -h / 2);
    shape.lineTo(topW / 2, h / 2);
    shape.lineTo(-topW / 2, h / 2);
    shape.closePath();
    const block = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false }),
      new THREE.MeshStandardMaterial({ color: 0xc1f776, roughness: 0.4, metalness: 0.1 })
    );
    block.position.set(-0.09, 0, 0.62);
    block.rotation.y = Math.PI / 2;
    crossGroup.add(block);
    crossGroup.visible = false;
  }

  root.add(loopGroup, sidewallsGroup, topGroup, crossGroup);
  root.rotation.x = 0.55;
  root.rotation.z = -0.18;

  return {
    root,
    parts: [loopGroup, sidewallsGroup, topGroup, crossGroup],
    onModeChange(mode, activeDemo) {
      crossGroup.visible = activeDemo || mode === 'cutaway';
    },
    tick(dt, activeDemo) {
      if (activeDemo) {
        if (isNarrow) {
          crossGroup.rotation.x += dt * 3.0;
        }
        root.rotation.y += dt * 0.45;
      }
    }
  };
}

function buildSensor(opts) {
  const { isPR18 } = opts;
  const root = new THREE.Group();
  const bodyMetal = makeMetal(isPR18 ? 0xc8c3b8 : 0xd3d8dd, 0.25, 0.88);
  const nutMetal = makeMetal(0xc4cbd2, 0.28, 0.85);
  const faceMat = new THREE.MeshStandardMaterial({
    color: isPR18 ? 0x1e64d8 : 0x06b6d4,
    roughness: 0.32,
    metalness: 0.12
  });
  const radius = isPR18 ? 0.28 : 0.20;
  const length = isPR18 ? 1.55 : 1.50;

  // Sensing face
  const faceGroup = tagPart(new THREE.Group(), 'sensingFace');
  const faceMesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.94, radius * 0.94, 0.24, 36), faceMat);
  faceMesh.rotation.z = Math.PI / 2;
  faceMesh.position.x = -length / 2 - 0.11;
  faceGroup.add(faceMesh);
  faceGroup.userData.explodeVec = new THREE.Vector3(-0.55, 0, 0);

  // Threaded barrel
  const bodyGroup = tagPart(new THREE.Group(), 'body');
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 36), bodyMetal);
  barrel.rotation.z = Math.PI / 2;
  bodyGroup.add(barrel);
  const ringCount = 26;
  const threadGeo = new THREE.TorusGeometry(radius * 1.015, 0.014, 8, 28);
  for (let i = 0; i < ringCount; i++) {
    const t = new THREE.Mesh(threadGeo, bodyMetal);
    t.rotation.y = Math.PI / 2;
    t.position.x = -length / 2 + 0.08 + (i / (ringCount - 1)) * (length - 0.16);
    bodyGroup.add(t);
  }

  // Dual hex nuts
  const nutsGroup = tagPart(new THREE.Group(), 'nuts');
  const nutGeo = new THREE.CylinderGeometry(radius * 1.48, radius * 1.48, 0.14, 6);
  const nut1 = new THREE.Mesh(nutGeo, nutMetal);
  nut1.rotation.z = Math.PI / 2;
  nut1.position.x = -0.34;
  const nut2 = new THREE.Mesh(nutGeo, nutMetal);
  nut2.rotation.z = Math.PI / 2;
  nut2.position.x = 0.06;
  nutsGroup.add(nut1, nut2);
  nutsGroup.userData.explodeVec = new THREE.Vector3(-0.22, -0.35, 0);

  // Rear connector / cable gland
  const connGroup = tagPart(new THREE.Group(), 'connector');
  const boot = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.85, radius * 0.72, 0.42, 28), makeRubber(0x1b1e22, 0.7));
  boot.rotation.z = Math.PI / 2;
  boot.position.x = length / 2 + 0.21;
  connGroup.add(boot);

  if (isPR18) {
    const ledRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.82, 0.025, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.4 })
    );
    ledRing.rotation.y = Math.PI / 2;
    ledRing.position.x = length / 2 + 0.03;
    connGroup.add(ledRing);

    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(length / 2 + 0.4, 0, 0),
      new THREE.Vector3(length / 2 + 0.75, -0.08, 0.12),
      new THREE.Vector3(length / 2 + 1.05, -0.32, 0.25)
    ]);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 20, 0.08, 14, false), makeRubber(0x17191c, 0.78));
    connGroup.add(cable);
  }
  connGroup.userData.explodeVec = new THREE.Vector3(0.55, 0, 0);

  // Inductive sensing field demo rings
  const fieldGroup = new THREE.Group();
  const fieldMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide
  });
  const fieldRings = [0.22, 0.34, 0.46].map((r, idx) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.02, r, 32), fieldMat.clone());
    ring.rotation.y = Math.PI / 2;
    ring.position.x = -length / 2 - 0.28 - idx * 0.16;
    fieldGroup.add(ring);
    return ring;
  });
  fieldGroup.visible = false;

  root.add(faceGroup, bodyGroup, nutsGroup, connGroup, fieldGroup);
  root.rotation.y = 0.45;
  root.rotation.z = -0.15;

  let pulseT = 0;
  return {
    root,
    parts: [faceGroup, bodyGroup, nutsGroup, connGroup],
    onModeChange(_mode, activeDemo) {
      fieldGroup.visible = activeDemo;
    },
    tick(dt, activeDemo) {
      if (activeDemo) {
        pulseT += dt * 3.2;
        fieldRings.forEach((ring, i) => {
          const s = 0.85 + 0.25 * Math.sin(pulseT - i * 0.9);
          ring.scale.setScalar(s);
          ring.material.opacity = 0.2 + 0.45 * (0.5 + 0.5 * Math.sin(pulseT - i * 0.9));
        });
      }
    }
  };
}

function buildSolenoidValve() {
  const root = new THREE.Group();
  const brass = makeMetal(0xc69e52, 0.28, 0.84);
  const steel = makeMetal(0xcbd2d8, 0.25, 0.86);
  const coilMat = makeRubber(0x1f2428, 0.55);

  // Lower valve body
  const bodyGroup = tagPart(new THREE.Group(), 'body');
  const bodyFull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.58), brass);
  bodyFull.position.y = -0.25;
  const bodyCut = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.28), brass);
  bodyCut.position.set(0, -0.25, -0.15);
  bodyCut.visible = false;
  const stemTube = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.46, 24), steel);
  stemTube.position.y = 0.18;
  bodyGroup.add(bodyFull, bodyCut, stemTube);
  bodyGroup.userData.cutSwap = [bodyFull, bodyCut];

  // Hex ports
  const portsGroup = tagPart(new THREE.Group(), 'ports');
  const hexGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.28, 6);
  const leftPort = new THREE.Mesh(hexGeo, brass);
  leftPort.rotation.z = Math.PI / 2;
  leftPort.position.set(-0.62, -0.25, 0);
  const rightPort = new THREE.Mesh(hexGeo, brass);
  rightPort.rotation.z = Math.PI / 2;
  rightPort.position.set(0.62, -0.25, 0);
  portsGroup.add(leftPort, rightPort);
  portsGroup.userData.explodeVec = new THREE.Vector3(0, -0.35, 0);

  // Solenoid coil
  const coilGroup = tagPart(new THREE.Group(), 'coil');
  const coilBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.62, 0.64), coilMat);
  coilBox.position.y = 0.55;
  const topNut = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 6), steel);
  topNut.position.y = 0.91;
  const led = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.06, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x334155, emissive: 0x000000 })
  );
  led.position.set(0, 0.72, 0.33);
  coilGroup.add(coilBox, topNut, led);
  coilGroup.userData.explodeVec = new THREE.Vector3(0, 0.65, 0);

  // Electrical connector
  const connGroup = tagPart(new THREE.Group(), 'connector');
  const plug = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.34), makeRubber(0x111417, 0.65));
  plug.position.set(0.5, 0.55, 0);
  connGroup.add(plug);
  connGroup.userData.explodeVec = new THREE.Vector3(0.55, 0.35, 0);

  // Conceptual plunger + flow indicator
  const plunger = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.42, 18), steel);
  plunger.position.y = -0.02;
  const flowBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 1.65, 16),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
  );
  flowBeam.rotation.z = Math.PI / 2;
  flowBeam.position.y = -0.25;
  flowBeam.visible = false;

  root.add(bodyGroup, portsGroup, coilGroup, connGroup, plunger, flowBeam);
  root.rotation.y = -0.45;
  root.rotation.x = 0.18;

  let energized = false;
  let targetY = -0.08;
  return {
    root,
    parts: [bodyGroup, portsGroup, coilGroup, connGroup],
    onModeChange(_mode, activeDemo) {
      energized = activeDemo;
      targetY = energized ? 0.12 : -0.08;
      led.material.color.setHex(energized ? 0xc1f776 : 0x334155);
      led.material.emissive.setHex(energized ? 0x65a30d : 0x000000);
      flowBeam.visible = energized;
    },
    tick(dt) {
      plunger.position.y += (targetY - plunger.position.y) * Math.min(1, dt * 8);
      if (energized) {
        flowBeam.material.opacity = 0.35 + 0.25 * Math.sin(performance.now() * 0.008);
      }
    }
  };
}

function buildBallValve() {
  const root = new THREE.Group();
  const stainless = makeMetal(0xd2d8de, 0.22, 0.88);
  const darkChrome = makeMetal(0x9aa4ae, 0.28, 0.85);
  const greenGrip = new THREE.MeshStandardMaterial({ color: 0x0e5838, roughness: 0.45, metalness: 0.1 });

  // Center stainless body
  const bodyGroup = tagPart(new THREE.Group(), 'body');
  const centerFull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), stainless);
  centerFull.scale.set(1.15, 0.96, 0.96);
  const centerCut = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 20, Math.PI * 0.1, Math.PI * 1.15), stainless);
  centerCut.scale.set(1.15, 0.96, 0.96);
  centerCut.visible = false;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.3, 24), stainless);
  neck.position.y = 0.4;
  bodyGroup.add(centerFull, centerCut, neck);
  bodyGroup.userData.cutSwap = [centerFull, centerCut];

  // Hex end ports
  const portsGroup = tagPart(new THREE.Group(), 'ports');
  const endGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.34, 6);
  const leftEnd = new THREE.Mesh(endGeo, stainless);
  leftEnd.rotation.z = Math.PI / 2;
  leftEnd.position.x = -0.62;
  const rightEnd = new THREE.Mesh(endGeo, stainless);
  rightEnd.rotation.z = Math.PI / 2;
  rightEnd.position.x = 0.62;
  portsGroup.add(leftEnd, rightEnd);
  portsGroup.userData.explodeVec = new THREE.Vector3(0, -0.35, 0);

  // Internal ball (for cutaway)
  const ballGroup = tagPart(new THREE.Group(), 'ball');
  const ballSphere = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), darkChrome);
  const bore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.58, 20),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 })
  );
  bore.rotation.z = Math.PI / 2;
  ballGroup.add(ballSphere, bore);

  // Lever handle
  const handleGroup = tagPart(new THREE.Group(), 'handle');
  const stemNut = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 6), stainless);
  stemNut.position.y = 0.58;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.14), stainless);
  arm.position.set(0.14, 0.65, 0);
  const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.16), greenGrip);
  sleeve.position.set(0.68, 0.68, 0);
  handleGroup.add(stemNut, arm, sleeve);
  handleGroup.userData.explodeVec = new THREE.Vector3(0, 0.55, 0);

  // Illustrative flow stream
  const flowBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 1.85, 16),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
  );
  flowBeam.rotation.z = Math.PI / 2;
  flowBeam.visible = true;

  root.add(bodyGroup, portsGroup, ballGroup, handleGroup, flowBeam);
  root.rotation.y = -0.35;
  root.rotation.x = 0.2;

  let isClosed = false;
  let targetRotY = 0;
  return {
    root,
    parts: [bodyGroup, portsGroup, ballGroup, handleGroup],
    onModeChange(_mode, activeDemo) {
      isClosed = activeDemo;
      targetRotY = isClosed ? Math.PI / 2 : 0;
      flowBeam.visible = !isClosed;
    },
    tick(dt) {
      handleGroup.rotation.y += (targetRotY - handleGroup.rotation.y) * Math.min(1, dt * 8);
      ballGroup.rotation.y = handleGroup.rotation.y;
      if (!isClosed) {
        flowBeam.material.opacity = 0.25 + 0.2 * Math.sin(performance.now() * 0.006);
      }
    }
  };
}

function buildModel(modelType) {
  switch (modelType) {
    case 'bearing-6205-2rs':
      return buildBearing({ isRubberSeal: true, outerR: 0.96, innerR: 0.44, width: 0.42, ballCount: 8 });
    case 'bearing-6304-zz':
      return buildBearing({ isRubberSeal: false, outerR: 0.92, innerR: 0.40, width: 0.40, ballCount: 7 });
    case 'belt-spa-1120':
      return buildBelt({ isNarrow: true });
    case 'belt-b-68':
      return buildBelt({ isNarrow: false });
    case 'sensor-m12-pnp':
      return buildSensor({ isPR18: false });
    case 'sensor-pr18-8dn':
      return buildSensor({ isPR18: true });
    case 'valve-solenoid-24v':
      return buildSolenoidValve();
    case 'valve-dn25':
      return buildBallValve();
    default:
      return buildBearing({ isRubberSeal: true, outerR: 0.96, innerR: 0.44, width: 0.42, ballCount: 8 });
  }
}

export function mountExplorer3D({ canvas, hotspotLayer, item, meta, onSelectHotspot }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  const defaultCamPos = new THREE.Vector3(0.4, 1.35, 3.65);
  camera.position.copy(defaultCamPos);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.6;
  controls.maxDistance = 7.5;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 1.6;

  // Studio 3-point lighting
  scene.add(new THREE.HemisphereLight(0xf6faf7, 0x263830, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3.5, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xd9f2e6, 0.9);
  fill.position.set(-4, 2, -2);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xc1f776, 0.65);
  rim.position.set(0, -3, -4);
  scene.add(rim);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 48),
    new THREE.ShadowMaterial({ opacity: 0.14 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.25;
  ground.receiveShadow = true;
  scene.add(ground);

  const built = buildModel(meta.modelType);
  scene.add(built.root);

  // Store original positions & material states
  built.parts.forEach(part => {
    part.userData.basePos = part.position.clone();
    part.traverse(obj => {
      if (obj.isMesh && obj.material) {
        obj.userData.baseOpacity = obj.material.opacity ?? 1;
        obj.userData.baseTransparent = !!obj.material.transparent;
        obj.userData.baseEmissive = obj.material.emissive ? obj.material.emissive.getHex() : 0;
      }
    });
  });

  // Create hotspot pins
  hotspotLayer.innerHTML = '';
  const pins = meta.hotspots.map((hs, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot-pin';
    btn.dataset.key = hs.key;
    btn.setAttribute('aria-label', hs.label);
    btn.innerHTML = `<span>${idx + 1}</span>`;
    btn.onclick = () => onSelectHotspot(hs.key);
    hotspotLayer.appendChild(btn);
    return { hs, btn, vec: new THREE.Vector3(...hs.pos) };
  });

  let currentMode = 'normal';
  let activeDemo = false;
  let activeHotspot = null;
  let explodeTarget = 0;
  let explodeValue = 0;

  function applyHighlightAndCutaway() {
    const isCutaway = currentMode === 'cutaway';
    built.parts.forEach(part => {
      if (part.userData.cutSwap) {
        part.userData.cutSwap[0].visible = !isCutaway;
        part.userData.cutSwap[1].visible = isCutaway;
      }
      if (part.userData.hideOnCutaway) {
        part.visible = !isCutaway;
      }

      const key = part.userData.partKey;
      const isSelected = activeHotspot && activeHotspot === key;
      const dimOthers = !!activeHotspot;

      part.traverse(obj => {
        if (!obj.isMesh || !obj.material) return;
        if (isSelected) {
          obj.material.transparent = false;
          obj.material.opacity = 1;
          if (obj.material.emissive) obj.material.emissive.setHex(0x166534);
        } else if (dimOthers) {
          obj.material.transparent = true;
          obj.material.opacity = 0.28;
          if (obj.material.emissive) obj.material.emissive.setHex(obj.userData.baseEmissive);
        } else {
          obj.material.transparent = obj.userData.baseTransparent;
          obj.material.opacity = obj.userData.baseOpacity;
          if (obj.material.emissive) obj.material.emissive.setHex(obj.userData.baseEmissive);
        }
      });
    });

    pins.forEach(({ hs, btn }) => {
      btn.classList.toggle('active', hs.key === activeHotspot);
    });
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);
  resize();

  let rafId = 0;
  let last = performance.now();
  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    explodeValue += (explodeTarget - explodeValue) * Math.min(1, dt * 7);
    built.parts.forEach(part => {
      if (part.userData.explodeVec) {
        part.position.copy(part.userData.basePos).addScaledVector(part.userData.explodeVec, explodeValue);
      }
    });

    built.tick?.(dt, activeDemo);
    controls.update();
    renderer.render(scene, camera);

    // Project 3D hotspots to 2D overlay
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    for (const { vec, btn } of pins) {
      const worldPos = vec.clone().applyMatrix4(built.root.matrixWorld);
      const proj = worldPos.project(camera);
      if (proj.z > 1) {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
      } else {
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
        btn.style.left = ((proj.x * 0.5 + 0.5) * w) + 'px';
        btn.style.top = ((-proj.y * 0.5 + 0.5) * h) + 'px';
      }
    }
  }
  rafId = requestAnimationFrame(animate);

  return {
    setMode(mode) {
      currentMode = mode;
      explodeTarget = mode === 'exploded' ? 1 : 0;
      built.onModeChange?.(mode, activeDemo);
      applyHighlightAndCutaway();
    },
    setDemo(flag) {
      activeDemo = flag;
      built.onModeChange?.(currentMode, activeDemo);
    },
    setAutoRotate(flag) {
      controls.autoRotate = flag;
    },
    selectHotspot(key) {
      activeHotspot = activeHotspot === key ? null : key;
      applyHighlightAndCutaway();
      return activeHotspot;
    },
    resetView() {
      camera.position.copy(defaultCamPos);
      controls.target.set(0, 0, 0);
      controls.update();
      activeHotspot = null;
      currentMode = 'normal';
      explodeTarget = 0;
      activeDemo = false;
      built.onModeChange?.('normal', false);
      applyHighlightAndCutaway();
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
