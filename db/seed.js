const businesses = [
  {
    id: 'factory-1',
    name: 'Hingna Engineering Works',
    type: 'factory',
    verified: true,
    fictional: true,
    sampleLabel: 'FICTIONAL DEMO BUSINESS',
    contactLabel: 'Fictional demo contact; no live contact details',
    contactChannels: ['Offline simulator only'],
    responseProfile: { responseDelayMinutes: 0, priceMultiplier: 1, etaAdjustmentMinutes: 0 },
    location: { lat: 21.108, lng: 79.001 }
  },
  {
    id: 'supplier-1',
    name: 'Nagpur Bearing House',
    type: 'dealer',
    verified: true,
    fictional: true,
    sampleLabel: 'FICTIONAL DEMO BUSINESS',
    contactLabel: 'Fictional demo contact; no live contact details',
    contactChannels: ['Offline simulator only'],
    responseProfile: { responseDelayMinutes: 3, priceMultiplier: 1, etaAdjustmentMinutes: 0 },
    location: { lat: 21.119, lng: 79.034 }
  },
  {
    id: 'supplier-2',
    name: 'MIDC Industrial Spares',
    type: 'dealer',
    verified: true,
    fictional: true,
    sampleLabel: 'FICTIONAL DEMO BUSINESS',
    contactLabel: 'Fictional demo contact; no live contact details',
    contactChannels: ['Offline simulator only'],
    responseProfile: { responseDelayMinutes: 1, priceMultiplier: 1.04, etaAdjustmentMinutes: 5 },
    location: { lat: 21.095, lng: 78.987 }
  },
  {
    id: 'supplier-3',
    name: 'Butibori Repair & Parts',
    type: 'repair_shop',
    verified: false,
    fictional: true,
    sampleLabel: 'FICTIONAL DEMO BUSINESS',
    contactLabel: 'Fictional demo contact; no live contact details',
    contactChannels: ['Offline simulator only'],
    responseProfile: { responseDelayMinutes: 6, priceMultiplier: 1.08, etaAdjustmentMinutes: 10 },
    location: { lat: 20.941, lng: 79.003 }
  },
  {
    id: 'supplier-4',
    name: 'Hingna Belt & Drive Demo',
    type: 'dealer',
    verified: true,
    fictional: true,
    sampleLabel: 'FICTIONAL DEMO BUSINESS',
    contactLabel: 'Fictional demo contact; no live contact details',
    contactChannels: ['Offline simulator only'],
    responseProfile: { responseDelayMinutes: 2, priceMultiplier: 1.02, etaAdjustmentMinutes: 0 },
    location: { lat: 21.126, lng: 78.987 }
  },
  {
    id: 'supplier-5',
    name: 'Wadi Instrumentation Works',
    type: 'dealer',
    verified: false,
    fictional: true,
    sampleLabel: 'FICTIONAL DEMO BUSINESS',
    contactLabel: 'Fictional demo contact; no live contact details',
    contactChannels: ['Offline simulator only'],
    responseProfile: { responseDelayMinutes: 4, priceMultiplier: 1.05, etaAdjustmentMinutes: 5 },
    location: { lat: 21.171, lng: 79.009 }
  },
  {
    id: 'supplier-6',
    name: 'Kamptee Valve & Pump Repair',
    type: 'repair_shop',
    verified: true,
    fictional: true,
    sampleLabel: 'FICTIONAL DEMO BUSINESS',
    contactLabel: 'Fictional demo contact; no live contact details',
    contactChannels: ['Offline simulator only'],
    responseProfile: { responseDelayMinutes: 5, priceMultiplier: 1, etaAdjustmentMinutes: 5 },
    location: { lat: 21.206, lng: 79.196 }
  },
  {
    id: 'supplier-7',
    name: 'MIHAN Controls & Spares',
    type: 'dealer',
    verified: false,
    fictional: true,
    sampleLabel: 'FICTIONAL DEMO BUSINESS',
    contactLabel: 'Fictional demo contact; no live contact details',
    contactChannels: ['Offline simulator only'],
    responseProfile: { responseDelayMinutes: 8, priceMultiplier: 1.1, etaAdjustmentMinutes: 15 },
    location: { lat: 21.058, lng: 79.058 }
  },
  {
    id: 'supplier-8',
    name: 'Sadar Mechanical Service Demo',
    type: 'repair_shop',
    verified: true,
    fictional: true,
    sampleLabel: 'FICTIONAL DEMO BUSINESS',
    contactLabel: 'Fictional demo contact; no live contact details',
    contactChannels: ['Offline simulator only'],
    responseProfile: { responseDelayMinutes: 7, priceMultiplier: 1.03, etaAdjustmentMinutes: 10 },
    location: { lat: 21.157, lng: 79.083 }
  }
];

module.exports = { businesses };
