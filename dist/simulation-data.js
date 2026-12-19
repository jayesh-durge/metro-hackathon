window.SIM_SCENES = [
  {
    id: 'ecosystem',
    num: '01',
    tag: 'SCENE 01 · THE METRO ECOSYSTEM',
    title: 'Inside the Engineering Behind Every Metro Journey.',
    text: 'Explore the industrial components and auxiliary systems—ventilation, drives, automation fixtures, and service pipelines—that help keep metro station and depot infrastructure operating reliably.',
    camPos: [13.5, 6.8, 14.5],
    target: [0.5, 1.4, -0.8],
    components: []
  },
  {
    id: 'bearings',
    num: '02',
    tag: 'SCENE 02 · ROTATING MACHINERY',
    title: 'Auxiliary Motors & Ventilation Bearings',
    text: 'Inside station and depot ventilation motors, deep-groove ball bearings support rotating shafts inside machined pillow-block housings. Compare 6205-2RS rubber contact seals with 6304-ZZ metallic shields.',
    camPos: [-6.5, 2.8, 5.2],
    target: [-6.55, 1.35, 2.0],
    components: ['stock-bearing-6205-2rs', 'stock-bearing-6304-zz']
  },
  {
    id: 'belts',
    num: '03',
    tag: 'SCENE 03 · POWER TRANSMISSION',
    title: 'Belt-Driven Ventilation & Depot Drives',
    text: 'Motor rotates → Driving pulley rotates → V-belt transfers motion → Driven pulley rotates → Fan rotates. Compare narrow SPA-1120 and classical B-68 trapezoidal profiles.',
    camPos: [-1.8, 2.7, 5.6],
    target: [-1.9, 1.4, 2.3],
    components: ['stock-belt-spa-1120', 'stock-belt-b-68']
  },
  {
    id: 'sensors',
    num: '04',
    tag: 'SCENE 04 · INDUSTRIAL AUTOMATION',
    title: 'Non-Contact Position & Target Detection',
    text: 'In depot maintenance fixtures, bracket-mounted cylindrical inductive proximity sensors detect approaching metallic targets without physical contact and signal the PLC cabinet.',
    camPos: [3.2, 2.6, 5.5],
    target: [3.2, 1.35, 2.3],
    components: ['stock-sensor-m12-pnp', 'stock-sensor-pr18-8dn']
  },
  {
    id: 'valves',
    num: '05',
    tag: 'SCENE 05 · FLUID & PNEUMATIC SYSTEMS',
    title: 'Automated Solenoid & Manual Isolation Valves',
    text: 'Service pipelines combine 24V electrically actuated solenoid valves for automated air/fluid control with quarter-turn stainless-steel ball valves for safe manual isolation during servicing.',
    camPos: [8.0, 2.6, 5.3],
    target: [8.0, 1.35, 1.9],
    components: ['stock-valve-solenoid-24v', 'stock-valve-dn25']
  },
  {
    id: 'summary',
    num: '06',
    tag: 'SCENE 06 · COMPLETE METRO ECOSYSTEM',
    title: 'Every Component Has a Purpose. Every Connection Matters.',
    text: 'From rotating ventilation assemblies to automated depot fixtures and service manifolds, reliable maintenance depends on matching the right part to each subsystem.',
    camPos: [0.5, 9.2, 17.5],
    target: [0.5, 1.2, -0.5],
    components: [
      'stock-bearing-6205-2rs', 'stock-bearing-6304-zz',
      'stock-belt-spa-1120', 'stock-belt-b-68',
      'stock-sensor-m12-pnp', 'stock-sensor-pr18-8dn',
      'stock-valve-solenoid-24v', 'stock-valve-dn25'
    ],
    isFinal: true
  }
];

window.SIM_COMPONENTS = {
  'stock-bearing-6205-2rs': {
    name: 'Deep-groove bearing 6205-2RS',
    category: 'Bearing',
    sceneId: 'bearings',
    pos: [-7.15, 1.38, 2.0],
    functionSummary: 'Supports a rotating auxiliary motor or fan shaft while keeping radial and axial friction low.',
    howItWorks: 'Hardened steel balls roll inside deep-groove inner and outer raceways, separated by a cage. Dual black rubber contact seals (2RS) retain grease and block shop-floor dust.',
    metroApplication: 'Illustrative application: station or depot auxiliary ventilation fan motor shaft support (not depicted as a train wheelset or traction axle bearing).',
    whyItMatters: 'Smooth rolling support reduces heat buildup, energy draw, and shaft wear during continuous air-handling operation.',
    failureNote: 'Failure awareness: degraded lubrication or seal damage increases vibration, noise, and shaft drag. Toggle "Simulate failure" to see excessive shaft vibration.',
    specs: [
      ['Part ID', 'stock-bearing-6205-2rs'],
      ['Designation', '6205-2RS'],
      ['Sealing', 'Dual rubber contact seals (2RS)'],
      ['Dimensions / Load rating', 'Not specified in inventory']
    ]
  },
  'stock-bearing-6304-zz': {
    name: 'Deep-groove bearing 6304-ZZ',
    category: 'Bearing',
    sceneId: 'bearings',
    pos: [-5.95, 1.38, 2.0],
    functionSummary: 'Supports rotating auxiliary shafts using non-contact stamped metallic shields on both sides.',
    howItWorks: 'Rolling steel balls transfer load between inner and outer rings. Stamped ZZ metal shields block coarse debris without rubbing the inner ring, unlike 2RS contact seals. Note: 6205-2RS and 6304-ZZ have different designations and are not interchangeable without checking shaft/housing dimensions.',
    metroApplication: 'Illustrative application: auxiliary workshop motor or blower shaft assembly.',
    whyItMatters: 'Non-contact metallic shields help protect raceways from debris while keeping seal drag low.',
    failureNote: 'Failure awareness: contamination or misalignment causes rough running and premature raceway wear.',
    specs: [
      ['Part ID', 'stock-bearing-6304-zz'],
      ['Designation', '6304-ZZ'],
      ['Shielding', 'Dual non-contact metal shields (ZZ)'],
      ['Dimensions / Speed limit', 'Not specified in inventory']
    ]
  },
  'stock-belt-spa-1120': {
    name: 'Narrow V-belt SPA-1120',
    category: 'Belt',
    sceneId: 'belts',
    pos: [-2.65, 1.45, 2.3],
    functionSummary: 'Transfers mechanical rotational power from a motor pulley to a driven ventilation fan pulley.',
    howItWorks: 'The narrow trapezoidal wedge profile seats into matching V-grooved sheaves: Motor rotates → Driving pulley rotates → Belt transfers motion → Driven pulley rotates → Fan rotates.',
    metroApplication: 'Illustrative application: station or depot HVAC and ventilation fan drive (not used for metro train traction).',
    whyItMatters: 'Provides quiet, cushioned power transmission and absorbs start-up shock between motor and fan.',
    failureNote: 'Failure awareness: belt wear or improper tension causes slippage, slowing the driven fan. Toggle "Simulate failure" to see belt slip.',
    specs: [
      ['Part ID', 'stock-belt-spa-1120'],
      ['Designation', 'SPA-1120'],
      ['Profile', 'Narrow V-belt (SPA trapezoidal section)'],
      ['Pitch length / Tension', 'Not specified beyond code']
    ]
  },
  'stock-belt-b-68': {
    name: 'Classical V-belt B-68',
    category: 'Belt',
    sceneId: 'belts',
    pos: [-1.15, 1.35, 2.3],
    functionSummary: 'Transmits rotary power in general-purpose depot workshop machinery and auxiliary drives.',
    howItWorks: 'Wider classical trapezoidal sidewalls wedge into compatible B-section pulley grooves. SPA narrow belts and B-68 classical belts have different profiles and are not interchangeable without matching pulleys.',
    metroApplication: 'Illustrative application: depot workshop compressor or auxiliary blower drive.',
    whyItMatters: 'Durable classical profile handles shock loads and misalignment in rugged workshop equipment.',
    failureNote: 'Failure awareness: glazed or cracked sidewalls reduce groove friction and cause power loss.',
    specs: [
      ['Part ID', 'stock-belt-b-68'],
      ['Designation', 'B-68'],
      ['Profile', 'Classical V-belt (B trapezoidal section)'],
      ['Exact dimensions', 'Not specified beyond code']
    ]
  },
  'stock-sensor-m12-pnp': {
    name: 'M12 inductive proximity sensor, PNP',
    category: 'Sensor',
    sceneId: 'sensors',
    pos: [2.45, 1.42, 2.3],
    functionSummary: 'Detects nearby metallic targets without physical contact and sends a PNP switching signal.',
    howItWorks: 'An electromagnetic field projects from the sensing face. When a metal target enters the detection zone, eddy currents damp the oscillator and switch the PNP output to the control indicator.',
    metroApplication: 'Illustrative application: automated depot maintenance fixture or tool-indexing stop detection (not a safety-rated train door or passenger obstacle sensor).',
    whyItMatters: 'Non-contact sensing eliminates mechanical switch wear and enables repeatable machine positioning.',
    failureNote: 'Failure awareness: target misalignment or sensing-face damage prevents activation. Toggle "Simulate failure" to see a missed detection.',
    specs: [
      ['Part ID', 'stock-sensor-m12-pnp'],
      ['Form factor', 'M12 cylindrical threaded barrel'],
      ['Output logic', 'PNP'],
      ['Range / Voltage', 'Not specified in inventory']
    ]
  },
  'stock-sensor-pr18-8dn': {
    name: 'PR18-8DN proximity sensor',
    category: 'Sensor',
    sceneId: 'sensors',
    pos: [3.95, 1.42, 2.3],
    functionSummary: 'Detects metallic part presence in automated depot fixtures and equipment positioning rigs.',
    howItWorks: 'Projects a conceptual detection zone from its front face; when a metallic fixture block enters range, the sensor status indicator activates and signals the control panel. Electrical output logic is not assumed beyond available data.',
    metroApplication: 'Illustrative application: depot maintenance jig metal-component presence verification.',
    whyItMatters: 'Automates repetitive positioning checks without physical contact or wear.',
    failureNote: 'Failure awareness: loose mounting locknuts can shift sensing distance out of range.',
    specs: [
      ['Part ID', 'stock-sensor-pr18-8dn'],
      ['Designation', 'PR18-8DN'],
      ['Body style', 'Cylindrical threaded housing'],
      ['Output logic / Range', 'Not specified in inventory']
    ]
  },
  'stock-valve-solenoid-24v': {
    name: '1/2-inch 24V solenoid valve',
    category: 'Valve',
    sceneId: 'valves',
    pos: [7.25, 1.42, 1.9],
    functionSummary: 'Controls auxiliary pneumatic or fluid flow using a 24V electrical command.',
    howItWorks: 'Illustrative principle: Electrical command → 24V solenoid coil energizes → Magnetic actuation lifts internal plunger → Flow opens between 1/2-inch inlet and outlet ports. (Internal configuration varies by OEM datasheet; not depicted as a train braking valve.)',
    metroApplication: 'Illustrative application: depot workshop compressed-air or auxiliary wash-water manifold.',
    whyItMatters: 'Enables remote, automated on/off control of station and depot utility lines.',
    failureNote: 'Failure awareness: coil failure or stuck plunger prevents flow state change. Toggle "Simulate failure" to see a blocked actuation.',
    specs: [
      ['Part ID', 'stock-valve-solenoid-24v'],
      ['Port size', '1/2-inch'],
      ['Coil voltage', '24V'],
      ['Config / Pressure', 'Not specified in inventory']
    ]
  },
  'stock-valve-dn25': {
    name: 'DN25 stainless-steel ball valve',
    category: 'Valve',
    sceneId: 'valves',
    pos: [8.75, 1.38, 1.9],
    functionSummary: 'Manually isolates auxiliary water or service pipelines during equipment maintenance.',
    howItWorks: 'Turning the quarter-turn lever handle 90° rotates an internal bored ball. Parallel = open flow; perpendicular = positive shutoff. (Not depicted as a certified fire-protection valve.)',
    metroApplication: 'Illustrative application: station utility or depot maintenance pipeline isolation.',
    whyItMatters: 'Allows technicians to safely isolate a branch line before servicing downstream pumps or valves.',
    failureNote: 'Failure awareness: leaving an isolation valve closed after maintenance starves downstream equipment of flow.',
    specs: [
      ['Part ID', 'stock-valve-dn25'],
      ['Nominal size', 'DN25'],
      ['Body material', 'Stainless steel'],
      ['Pressure / Temp rating', 'Not specified in inventory']
    ]
  }
};
