window.CATALOG_3D_DATA = {
  'stock-bearing-6205-2rs': {
    modelType: 'bearing-6205-2rs',
    summary: 'Deep-groove ball bearing with dual black rubber contact seals (2RS) to retain grease and block shop-floor dust.',
    workingPrinciple: 'Balls roll between the hardened inner and outer raceways to carry radial and moderate axial loads with low friction. Dual rubber contact seals ride against the inner ring shoulder to keep lubricant in and contamination out.',
    actionLabel: 'Spin inner race',
    supportsCutaway: true,
    supportsExploded: true,
    specs: [
      ['Part ID', 'stock-bearing-6205-2rs'],
      ['Designation', '6205-2RS'],
      ['Category', 'Bearing'],
      ['Seal / Shield', 'Dual rubber contact seals (2RS)'],
      ['Bore / OD / Width', 'Not specified in inventory'],
      ['Material grade', 'Not specified in inventory']
    ],
    hotspots: [
      { key: 'outerRace', label: 'Outer race', pos: [0, 0.92, 0.42], role: 'Stationary outer ring that seats into the machine housing and forms the outer ball track.', spec: '6205 series outer ring (exact dimensions not specified)' },
      { key: 'innerRace', label: 'Inner race', pos: [0, 0.46, 0.25], role: 'Rotating inner ring that mounts onto the shaft and drives the rolling elements.', spec: '6205 series inner ring (bore not specified)' },
      { key: 'balls', label: 'Rolling elements', pos: [0.58, 0.24, 0.22], role: 'Precision steel balls that separate the inner and outer races and carry load with rolling friction.', spec: 'Deep-groove ball complement' },
      { key: 'seals', label: '2RS rubber seals', pos: [-0.52, -0.35, 0.24], role: 'Black elastomer contact seals on both sides that retain factory grease and exclude dust or moisture.', spec: '2RS dual-sided contact seal' }
    ]
  },
  'stock-bearing-6304-zz': {
    modelType: 'bearing-6304-zz',
    summary: 'Deep-groove ball bearing fitted with non-contact stamped metallic shields (ZZ) on both sides for higher-speed rotation.',
    workingPrinciple: 'Rolling steel balls transfer load between the inner and outer raceways. Because ZZ shields do not rub against the inner ring, they protect against coarse debris while keeping drag and heat low.',
    actionLabel: 'Spin inner race',
    supportsCutaway: true,
    supportsExploded: true,
    specs: [
      ['Part ID', 'stock-bearing-6304-zz'],
      ['Designation', '6304-ZZ'],
      ['Category', 'Bearing'],
      ['Seal / Shield', 'Dual metallic shields (ZZ)'],
      ['Bore / OD / Width', 'Not specified in inventory'],
      ['Material grade', 'Not specified in inventory']
    ],
    hotspots: [
      { key: 'shields', label: 'ZZ metallic shields', pos: [-0.48, 0.36, 0.25], role: 'Stamped metal shields on both sides that block large particles without rubbing the inner ring.', spec: 'ZZ dual non-contact metal shields' },
      { key: 'outerRace', label: 'Outer race', pos: [0.82, 0.45, 0.15], role: 'Outer ring providing the stationary raceway groove inside the bearing housing.', spec: '6304 series outer ring' },
      { key: 'innerRace', label: 'Inner race', pos: [0, -0.44, 0.22], role: 'Inner ring pressed onto the rotating shaft.', spec: '6304 series inner ring' },
      { key: 'balls', label: 'Rolling elements', pos: [0.52, -0.25, 0.2], role: 'Steel balls spaced by a retainer cage to maintain even load distribution.', spec: 'Deep-groove ball complement' }
    ]
  },
  'stock-belt-spa-1120': {
    modelType: 'belt-spa-1120',
    summary: 'Narrow-section trapezoidal V-belt (SPA-1120) designed for compact, higher-torque industrial pulley drives.',
    workingPrinciple: 'As the belt bends into a V-grooved pulley, its tapered sidewalls wedge against the groove flanks, multiplying friction so power transmits without slipping.',
    actionLabel: 'Pulley groove demo',
    supportsCutaway: true,
    supportsExploded: false,
    specs: [
      ['Part ID', 'stock-belt-spa-1120'],
      ['Designation', 'SPA-1120'],
      ['Category', 'Belt (Narrow V-belt)'],
      ['Cross-section', 'Trapezoidal (narrow SPA profile)'],
      ['Pitch length / Width', 'Not specified beyond SPA-1120 code'],
      ['Compound / Cord', 'Not specified in inventory']
    ],
    hotspots: [
      { key: 'loop', label: 'Continuous loop', pos: [0.95, 0.25, 0], role: 'Endless closed-loop belt body that wraps around driving and driven sheaves.', spec: 'SPA-1120 designation' },
      { key: 'sidewalls', label: 'Trapezoidal flanks', pos: [0, 0.62, 0.18], role: 'Angled sidewalls that wedge into the pulley groove to transmit torque via flank friction.', spec: 'Narrow V-belt trapezoidal wedge profile' },
      { key: 'topCover', label: 'Outer jacket', pos: [-0.88, -0.2, 0.12], role: 'Abrasion-resistant outer fabric/rubber wrap protecting the internal tension cords.', spec: 'Not specified' },
      { key: 'pulley', label: 'Pulley groove (demo)', pos: [0, -0.68, 0.15], role: 'Illustrative sheave groove showing how the tapered belt seats inside a matching V-pulley.', spec: 'Illustrative reference only' }
    ]
  },
  'stock-belt-b-68': {
    modelType: 'belt-b-68',
    summary: 'Classical-section V-belt (B-68) with a wider trapezoidal profile for general-purpose motors, fans, and conveyors.',
    workingPrinciple: 'Tension pulls the classical trapezoidal belt into the pulley groove; sidewall wedging converts motor rotation into smooth, cushioned power transfer.',
    actionLabel: 'Animate belt drive',
    supportsCutaway: true,
    supportsExploded: false,
    specs: [
      ['Part ID', 'stock-belt-b-68'],
      ['Designation', 'B-68'],
      ['Category', 'Belt (Classical V-belt)'],
      ['Cross-section', 'Trapezoidal (classical B profile)'],
      ['Exact dimensions', 'Not specified beyond B-68 code'],
      ['Compound / Cord', 'Not specified in inventory']
    ],
    hotspots: [
      { key: 'loop', label: 'Endless belt loop', pos: [0.92, 0.18, 0], role: 'Continuous classical V-belt loop connecting drive and driven pulleys.', spec: 'B-68 designation' },
      { key: 'sidewalls', label: 'Wedge sidewalls', pos: [0, 0.56, 0.22], role: 'Broad tapered flanks that grip the pulley groove walls under tension.', spec: 'Classical B-profile trapezoidal section' },
      { key: 'crossSection', label: 'Trapezoidal core', pos: [0, -0.52, 0.24], role: 'Wider classical cross-section providing high lateral stiffness and shock absorption.', spec: 'Illustrative cross-section' },
      { key: 'topCover', label: 'Protective wrap', pos: [-0.85, -0.1, 0.15], role: 'Textured outer cover resisting oil, heat, and pulley wear.', spec: 'Not specified' }
    ]
  },
  'stock-sensor-m12-pnp': {
    modelType: 'sensor-m12-pnp',
    summary: 'Cylindrical M12 threaded inductive proximity sensor with PNP output for non-contact metal target detection.',
    workingPrinciple: 'An internal oscillator projects an electromagnetic field from the blue sensing face. When a metallic target enters the field, eddy currents damp the oscillation and trigger the solid-state PNP switching output.',
    actionLabel: 'Sensing field demo',
    supportsCutaway: false,
    supportsExploded: true,
    specs: [
      ['Part ID', 'stock-sensor-m12-pnp'],
      ['Form factor', 'M12 cylindrical threaded barrel'],
      ['Output type', 'PNP'],
      ['Detection principle', 'Inductive (non-contact)'],
      ['Sensing range / Voltage', 'Not specified in inventory'],
      ['IP rating', 'Not specified in inventory']
    ],
    hotspots: [
      { key: 'sensingFace', label: 'Sensing face', pos: [-1.15, 0, 0.18], role: 'Front polymer cap where the inductive electromagnetic field projects toward metal targets.', spec: 'Inductive sensing face' },
      { key: 'body', label: 'Threaded barrel', pos: [-0.15, 0.22, 0.18], role: 'Threaded cylindrical metal housing allowing fine axial depth adjustment in a bracket.', spec: 'M12 threaded barrel' },
      { key: 'nuts', label: 'Mounting locknuts', pos: [-0.45, -0.28, 0.22], role: 'Dual hex nuts that clamp the sensor securely to a machine mounting plate.', spec: '2 × hex mounting nuts' },
      { key: 'connector', label: 'Rear connector', pos: [1.08, 0.08, 0.12], role: 'Rear electrical termination boot for power and PNP signal output.', spec: 'PNP output (pinout not specified)' }
    ]
  },
  'stock-sensor-pr18-8dn': {
    modelType: 'sensor-pr18-8dn',
    summary: 'Cylindrical PR18-8DN industrial proximity sensor with heavier barrel housing, dual locknuts, and rear cable gland.',
    workingPrinciple: 'Detects nearby objects without physical contact from its front sensing face and switches the output circuit through the rear cable connection.',
    actionLabel: 'Sensing field demo',
    supportsCutaway: false,
    supportsExploded: true,
    specs: [
      ['Part ID', 'stock-sensor-pr18-8dn'],
      ['Designation', 'PR18-8DN'],
      ['Category', 'Sensor'],
      ['Body style', 'Cylindrical threaded housing'],
      ['Sensing range / Voltage', 'Not specified in inventory'],
      ['Output / IP rating', 'Not specified in inventory']
    ],
    hotspots: [
      { key: 'sensingFace', label: 'Sensing face', pos: [-1.18, 0, 0.22], role: 'Active front face that emits the detection field toward passing machine targets.', spec: 'PR18-8DN front face' },
      { key: 'body', label: 'Sensor housing', pos: [-0.1, 0.26, 0.22], role: 'Heavy-duty threaded cylindrical barrel shielding the internal electronics.', spec: 'PR18-8DN housing' },
      { key: 'nuts', label: 'Mounting hardware', pos: [-0.55, -0.32, 0.25], role: 'Hex locknuts for rigid bracket mounting on conveyors or presses.', spec: 'Dual hex locknuts' },
      { key: 'connector', label: 'Cable & gland', pos: [1.1, 0.05, 0.15], role: 'Rear strain-relief boot and LED status ring for power and signal wiring.', spec: 'Not specified' }
    ]
  },
  'stock-valve-solenoid-24v': {
    modelType: 'valve-solenoid-24v',
    summary: '1/2-inch 24V electrically actuated solenoid valve for automated fluid or air shutoff.',
    workingPrinciple: 'Illustrative principle: energizing the 24V coil creates a magnetic field that lifts a spring-loaded internal plunger, opening the flow path between inlet and outlet ports. De-energizing lets the spring close the valve.',
    actionLabel: 'Energize 24V coil',
    supportsCutaway: true,
    supportsExploded: true,
    specs: [
      ['Part ID', 'stock-valve-solenoid-24v'],
      ['Port size', '1/2-inch'],
      ['Coil voltage', '24V'],
      ['Category', 'Valve (Solenoid)'],
      ['Pressure / Seal material', 'Not specified in inventory'],
      ['Normally open / closed', 'Not specified in inventory']
    ],
    hotspots: [
      { key: 'coil', label: 'Solenoid coil', pos: [0, 0.72, 0.22], role: 'Encapsulated electromagnetic coil (24V) that generates magnetic force when energized.', spec: '24V solenoid coil' },
      { key: 'connector', label: 'Electrical connector', pos: [0.58, 0.72, 0.15], role: 'Terminal block housing where the 24V control cable connects to the coil.', spec: '24V control input' },
      { key: 'body', label: 'Valve body', pos: [0, -0.25, 0.25], role: 'Machined metal body housing the internal seat and fluid passage.', spec: '1/2-inch valve body' },
      { key: 'ports', label: 'Inlet / outlet ports', pos: [-0.88, -0.25, 0.18], role: 'Hex-flanged threaded ports for inline pipe connection.', spec: '1/2-inch ports' }
    ]
  },
  'stock-valve-dn25': {
    modelType: 'valve-dn25',
    summary: 'DN25 stainless-steel quarter-turn ball valve with green-sleeved lever handle for manual flow isolation.',
    workingPrinciple: 'Rotating the lever handle 90° turns an internal bored ball. Parallel to the pipe = full open flow; perpendicular = positive shutoff.',
    actionLabel: 'Open / close handle',
    supportsCutaway: true,
    supportsExploded: true,
    specs: [
      ['Part ID', 'stock-valve-dn25'],
      ['Nominal size', 'DN25'],
      ['Body material', 'Stainless steel'],
      ['Actuation', 'Quarter-turn lever handle'],
      ['Pressure / Temp rating', 'Not specified in inventory'],
      ['End connection type', 'Not specified in inventory']
    ],
    hotspots: [
      { key: 'handle', label: 'Operating handle', pos: [0.45, 0.72, 0.15], role: 'Quarter-turn lever with insulated green grip; aligns with pipe when open and crosses it when closed.', spec: '90° quarter-turn lever' },
      { key: 'body', label: 'Stainless body', pos: [0, 0.05, 0.35], role: 'Corrosion-resistant stainless-steel center body enclosing the ball and seat.', spec: 'DN25 stainless steel' },
      { key: 'ports', label: 'Inlet / outlet ends', pos: [-0.95, 0, 0.18], role: 'Hexagonal end connectors for wrench tightening onto piping.', spec: 'DN25 nominal bore' },
      { key: 'ball', label: 'Internal ball (cutaway)', pos: [0, 0, 0.05], role: 'Illustrative bored sphere that rotates with the handle to allow or block flow.', spec: 'Illustrative internal view' }
    ]
  }
};
