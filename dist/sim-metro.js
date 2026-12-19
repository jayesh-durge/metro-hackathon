import * as THREE from 'https://esm.sh/three@0.170.0';

export function buildRailwayAndStation(mats) {
  const group = new THREE.Group();
  group.position.set(0, 0, -3.8);

  // Ballast track bed
  const ballastBed = new THREE.Mesh(new THREE.BoxGeometry(44, 0.14, 3.2), mats.ballast);
  ballastBed.position.set(0, 0.05, 0.8);
  ballastBed.receiveShadow = true;
  group.add(ballastBed);

  // Extruded Vignoles I-section steel rail profile (foot, web, head)
  const railShape = new THREE.Shape();
  railShape.moveTo(-0.055, 0);
  railShape.lineTo(0.055, 0);
  railShape.lineTo(0.055, 0.02);
  railShape.lineTo(0.015, 0.035);
  railShape.lineTo(0.015, 0.10);
  railShape.lineTo(0.032, 0.115);
  railShape.lineTo(0.032, 0.145);
  railShape.lineTo(-0.032, 0.145);
  railShape.lineTo(-0.032, 0.115);
  railShape.lineTo(-0.015, 0.10);
  railShape.lineTo(-0.015, 0.035);
  railShape.lineTo(-0.055, 0.02);
  railShape.closePath();

  const railGeo = new THREE.ExtrudeGeometry(railShape, { depth: 44, bevelEnabled: false });
  railGeo.rotateY(Math.PI / 2);
  railGeo.translate(-22, 0.12, 0);

  const rail1 = new THREE.Mesh(railGeo, mats.railSteel);
  rail1.position.z = 0.25;
  const rail2 = new THREE.Mesh(railGeo, mats.railSteel);
  rail2.position.z = 1.35;
  group.add(rail1, rail2);

  // Instanced concrete sleepers & Pandrol rail fasteners
  const sleeperCount = 58;
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.1, 1.75), mats.castIron, sleeperCount);
  const clipGeo = new THREE.BoxGeometry(0.14, 0.04, 0.14);
  const clips = new THREE.InstancedMesh(clipGeo, mats.machinedSteel, sleeperCount * 2);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < sleeperCount; i++) {
    const x = -21.5 + i * 0.75;
    dummy.position.set(x, 0.08, 0.8);
    dummy.updateMatrix();
    sleepers.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 0.135, 0.25);
    dummy.updateMatrix();
    clips.setMatrixAt(i * 2, dummy.matrix);

    dummy.position.set(x, 0.135, 1.35);
    dummy.updateMatrix();
    clips.setMatrixAt(i * 2 + 1, dummy.matrix);
  }
  sleepers.receiveShadow = true;
  group.add(sleepers, clips);

  // Station platform (tiled deck + tactile safety strip + drainage grate)
  const platDeck = new THREE.Mesh(new THREE.BoxGeometry(30, 0.65, 3.6), mats.platformTile);
  platDeck.position.set(0, 0.325, -2.0);
  platDeck.receiveShadow = true;
  group.add(platDeck);

  const coping = new THREE.Mesh(new THREE.BoxGeometry(30, 0.08, 0.32), mats.machinedSteel);
  coping.position.set(0, 0.66, -0.34);
  const tactile = new THREE.Mesh(new THREE.BoxGeometry(30, 0.03, 0.18), mats.hazard);
  tactile.position.set(0, 0.68, -0.56);
  group.add(coping, tactile);

  // Station structural H-columns & arched steel roof trusses
  const archShape = new THREE.Shape();
  archShape.moveTo(-2.1, 0);
  archShape.quadraticCurveTo(0, 1.05, 2.2, 0.25);
  archShape.lineTo(2.2, 0.42);
  archShape.quadraticCurveTo(0, 1.24, -2.1, 0.18);
  archShape.closePath();
  const archGeo = new THREE.ExtrudeGeometry(archShape, { depth: 0.14, bevelEnabled: false });
  archGeo.rotateY(Math.PI / 2);

  for (let x = -12; x <= 12; x += 6) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.8, 0.24), mats.darkSteel);
    col.position.set(x, 2.55, -2.85);
    col.castShadow = true;
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.45), mats.castIron);
    basePlate.position.set(x, 0.69, -2.85);

    const truss = new THREE.Mesh(archGeo, mats.emeraldPaint);
    truss.position.set(x - 0.07, 4.35, -1.75);
    group.add(col, basePlate, truss);
  }

  // Longitudinal roof purlins & glazed skylight canopy
  [-3.2, -1.7, -0.2].forEach(pz => {
    const purlin = new THREE.Mesh(new THREE.BoxGeometry(27, 0.1, 0.1), mats.machinedSteel);
    purlin.position.set(0, pz === -1.7 ? 5.3 : 4.68, pz);
    group.add(purlin);
  });

  const skylight = new THREE.Mesh(new THREE.BoxGeometry(27, 0.05, 4.3), mats.canopyGlass);
  skylight.position.set(0, 5.05, -1.75);
  skylight.rotation.x = 0.08;
  group.add(skylight);

  // Overhead station LED light bars & signage
  for (let x = -9; x <= 9; x += 6) {
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 0.18), mats.warmLed);
    lightBar.position.set(x, 4.42, -1.8);
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.08), mats.darkSteel);
    signBoard.position.set(x, 3.35, -1.4);
    const signFace = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.32, 0.09), mats.emeraldPaint);
    signFace.position.set(x, 3.35, -1.4);
    group.add(lightBar, signBoard, signFace);
  }

  return group;
}

export function buildMetroTrain(mats, isMobile) {
  const train = new THREE.Group();
  train.position.set(0, 0.26, -3.0);

  // Flanged railway wheel LatheGeometry
  const wheelProf = [
    new THREE.Vector2(0.08, -0.05),
    new THREE.Vector2(0.24, -0.05),
    new THREE.Vector2(0.24, 0.03),
    new THREE.Vector2(0.275, 0.045), // flange
    new THREE.Vector2(0.275, 0.065),
    new THREE.Vector2(0.08, 0.065)
  ];
  const wheelGeo = new THREE.LatheGeometry(wheelProf, 24);
  wheelGeo.rotateX(Math.PI / 2);

  function makeBogie(xPos) {
    const bogie = new THREE.Group();
    bogie.position.set(xPos, 0.24, 0);

    // Side frames + bolster
    [-0.58, 0.58].forEach(zf => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.16, 0.12), mats.castIron);
      frame.position.set(0, 0.05, zf);
      bogie.add(frame);
      // Primary coil springs
      [-0.52, 0.52].forEach(xs => {
        const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.18, 12), mats.darkSteel);
        spring.position.set(xs, 0.14, zf);
        bogie.add(spring);
      });
    });

    const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 1.3), mats.darkSteel);
    bolster.position.y = 0.12;
    bogie.add(bolster);

    // 2 Axles + 4 Flanged Wheels + Brake Discs
    [-0.52, 0.52].forEach(xa => {
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.24, 14), mats.machinedSteel);
      axle.rotation.x = Math.PI / 2;
      axle.position.x = xa;
      const wL = new THREE.Mesh(wheelGeo, mats.railSteel);
      wL.position.set(xa, 0, -0.55);
      const wR = new THREE.Mesh(wheelGeo, mats.railSteel);
      wR.position.set(xa, 0, 0.55);
      wR.rotation.y = Math.PI;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 18), mats.machinedSteel);
      disc.rotation.x = Math.PI / 2;
      disc.position.set(xa, 0, 0);
      bogie.add(axle, wL, wR, disc);
    });
    return bogie;
  }

  const shellMeshes = [];
  const carLength = 5.6;
  const gap = 0.22;

  [-1, 0, 1].forEach((carIdx) => {
    const car = new THREE.Group();
    car.position.x = carIdx * (carLength + gap);

    // Bogies
    car.add(makeBogie(-1.85), makeBogie(1.85));

    // Underframe chassis + equipment enclosures
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(carLength, 0.16, 1.56), mats.darkSteel);
    chassis.position.y = 0.52;
    const eqBox = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.26, 1.1), mats.castIron);
    eqBox.position.set(0, 0.34, 0);
    const airTank = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 14), mats.machinedSteel);
    airTank.rotation.z = Math.PI / 2;
    airTank.position.set(1.1, 0.32, 0.45);
    car.add(chassis, eqBox, airTank);

    // Interior (visible in X-Ray / Cutaway mode!)
    const interior = new THREE.Group();
    interior.position.y = 0.61;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(carLength - 0.2, 0.04, 1.44), mats.castIron);
    interior.add(floor);

    [-0.56, 0.56].forEach(zs => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(carLength - 0.9, 0.26, 0.28), mats.seatFabric);
      bench.position.set(0, 0.22, zs);
      interior.add(bench);
    });
    for (let hx = -1.8; hx <= 1.8; hx += 1.2) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.35, 8), mats.chrome);
      pole.position.set(hx, 0.72, 0);
      interior.add(pole);
    }
    const ceilLight = new THREE.Mesh(new THREE.BoxGeometry(carLength - 0.8, 0.04, 0.24), mats.warmLed);
    ceilLight.position.set(0, 1.42, 0);
    interior.add(ceilLight);
    car.add(interior);

    // Exterior shell (cloning trainBody so we can toggle opacity on X-Ray)
    const bodyMat = mats.trainBody.clone();
    shellMeshes.push(bodyMat);

    const lowerWallL = new THREE.Mesh(new THREE.BoxGeometry(carLength, 0.58, 0.06), bodyMat);
    lowerWallL.position.set(0, 0.88, 0.76);
    const lowerWallR = lowerWallL.clone();
    lowerWallR.position.z = -0.76;

    const headerL = new THREE.Mesh(new THREE.BoxGeometry(carLength, 0.34, 0.06), bodyMat);
    headerL.position.set(0, 1.92, 0.76);
    const headerR = headerL.clone();
    headerR.position.z = -0.76;

    // Emerald & lime livery bands
    const stripeL = new THREE.Mesh(new THREE.BoxGeometry(carLength + 0.01, 0.14, 0.07), mats.emeraldPaint);
    stripeL.position.set(0, 0.74, 0.765);
    const stripeR = stripeL.clone();
    stripeR.position.z = -0.765;
    const limeL = new THREE.Mesh(new THREE.BoxGeometry(carLength + 0.01, 0.04, 0.075), mats.limeGlow);
    limeL.position.set(0, 0.83, 0.768);
    const limeR = limeL.clone();
    limeR.position.z = -0.768;

    // Roof + curved cantrail + HVAC pods
    const roof = new THREE.Mesh(new THREE.BoxGeometry(carLength, 0.14, 1.48), bodyMat);
    roof.position.y = 2.12;
    roof.castShadow = !isMobile;
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.2, 0.96), mats.machinedSteel);
    hvac.position.set(0, 2.28, 0);

    car.add(lowerWallL, lowerWallR, headerL, headerR, stripeL, stripeR, limeL, limeR, roof, hvac);

    // Tinted windows & flush sliding doors
    for (let px = -2.0; px <= 2.0; px += 1.0) {
      const isDoor = Math.abs(px) === 1.0;
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(isDoor ? 0.76 : 0.78, 0.58, 1.54),
        mats.tintedGlass
      );
      win.position.set(px, 1.46, 0);
      car.add(win);

      if (isDoor) {
        [-0.77, 0.77].forEach(zd => {
          const seam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.25, 0.02), mats.rubber);
          seam.position.set(px, 1.22, zd);
          const doorLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.03), mats.limeGlow);
          doorLed.position.set(px, 1.9, zd);
          car.add(seam, doorLed);
        });
      }
    }

    // Aerodynamic nose on lead/tail cars
    if (carIdx === -1 || carIdx === 1) {
      const dir = carIdx;
      const noseShape = new THREE.Shape();
      noseShape.moveTo(0, 0.52);
      noseShape.lineTo(0.95, 0.56);
      noseShape.quadraticCurveTo(1.18, 0.85, 0.72, 1.68);
      noseShape.quadraticCurveTo(0.45, 2.08, 0, 2.15);
      noseShape.closePath();

      const noseGeo = new THREE.ExtrudeGeometry(noseShape, { depth: 1.52, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3 });
      noseGeo.translate(0, 0, -0.76);
      if (dir === -1) noseGeo.rotateY(Math.PI);

      const nose = new THREE.Mesh(noseGeo, mats.trainNose);
      nose.position.x = dir * (carLength / 2 - 0.02);
      nose.castShadow = !isMobile;

      const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 1.28), mats.tintedGlass);
      windshield.position.set(dir * (carLength / 2 + 0.52), 1.48, 0);
      windshield.rotation.z = dir * 0.48;

      const destBoard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.75), mats.limeGlow);
      destBoard.position.set(dir * (carLength / 2 + 0.34), 1.88, 0);

      [-0.45, 0.45].forEach(zl => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.22), dir === 1 ? mats.headlight : mats.taillight);
        hl.position.set(dir * (carLength / 2 + 0.96), 0.78, zl);
        car.add(hl);
      });
      car.add(nose, windshield, destBoard);
    }

    // Pantograph on middle car
    if (carIdx === 0) {
      const panto = new THREE.Group();
      panto.position.set(0, 2.2, 0);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.7), mats.castIron);
      const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.06), mats.machinedSteel);
      arm1.position.set(0.2, 0.28, 0);
      arm1.rotation.z = 0.55;
      const collector = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 1.15), mats.machinedSteel);
      collector.position.set(0.45, 0.5, 0);
      panto.add(base, arm1, collector);
      car.add(panto);
    }

    // Inter-car gangway bellows
    if (carIdx < 1) {
      const bellows = new THREE.Mesh(new THREE.BoxGeometry(gap + 0.06, 1.45, 1.24), mats.rubber);
      bellows.position.set(carLength / 2 + gap / 2, 1.32, 0);
      car.add(bellows);
    }

    train.add(car);
  });

  return {
    train,
    setXRay(enabled) {
      shellMeshes.forEach(m => {
        m.transparent = enabled;
        m.opacity = enabled ? 0.24 : 1.0;
        m.depthWrite = !enabled;
      });
    }
  };
}

export function buildMaintenanceDepot(mats) {
  const depot = new THREE.Group();

  // Industrial epoxy workshop floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.1, 6.2), mats.epoxyFloor);
  floor.position.set(0.5, -0.05, 2.4);
  floor.receiveShadow = true;
  depot.add(floor);

  // Recessed inspection pit with hazard curb
  const pitCurb = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.04, 0.16), mats.hazard);
  pitCurb.position.set(0.5, 0.02, 0.15);
  const pitCurb2 = pitCurb.clone();
  pitCurb2.position.z = 4.65;
  depot.add(pitCurb, pitCurb2);

  // Steel depot columns & overhead gantry rail
  for (let x = -9; x <= 11; x += 5) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.4, 0.22), mats.darkSteel);
    col.position.set(x, 2.2, 4.9);
    depot.add(col);
  }
  const gantry = new THREE.Mesh(new THREE.BoxGeometry(21, 0.24, 0.28), mats.emeraldPaint);
  gantry.position.set(1, 4.3, 4.9);
  depot.add(gantry);

  // Background storage rack
  const rack = new THREE.Group();
  rack.position.set(-9.4, 0, 3.6);
  [-0.7, 0.7].forEach(rx => {
    [-0.35, 0.35].forEach(rz => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.4, 0.06), mats.darkSteel);
      post.position.set(rx, 1.2, rz);
      rack.add(post);
    });
  });
  [0.6, 1.4, 2.2].forEach(ry => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.8), mats.machinedSteel);
    shelf.position.y = ry;
    rack.add(shelf);
  });
  depot.add(rack);

  return depot;
}
