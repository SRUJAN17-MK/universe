export interface AtmosphereGas {
  gas: string;
  formula: string;
  percentage: number;
  color: string;
}

export interface FictionalPlanet {
  id: string;
  name: string;
  designation: string;
  classification: string;
  diameterKm: number;
  orbitalPeriodDays: number;
  surfaceTempK: number;
  distanceAU: number;
  orbitalRadiusNormalized: number; // 0.14 to 0.92 of solar system half-extent
  orbitalSpeedRadPerSec: number;
  initialAngleRad: number;
  eccentricity: number;
  radiusPx: number;
  rotationSpeed: number;
  primaryColor: string;
  secondaryColor: string;
  atmosphereColor: string;
  hasRings: boolean;
  ringColor?: string;
  atmosphere: AtmosphereGas[];
  explorationStatus: 'Surveyed' | 'Orbital Probe Active' | 'Deep-Scan Pending' | 'Signal Anomaly';
  description: string;
  coordinates: string;
  moonsCount: number;
  surfaceGravityG: number;
}

export type DiscoveryCategory =
  | 'Planets'
  | 'Moons'
  | 'Stars'
  | 'Nebulae'
  | 'Galaxies'
  | 'Asteroids';

export interface CompositionSlice {
  label: string;
  percentage: number;
  color: string;
}

export interface CelestialDiscoveryItem {
  id: string;
  name: string;
  designation: string;
  category: DiscoveryCategory;
  distanceLabel: string;
  distanceNumericLY: number;
  massOrScale: string;
  discoveryEpoch: string;
  sector: string;
  description: string;
  overview?: string;
  formationDynamics?: string;
  observationNotes?: string;
  composition?: CompositionSlice[];
  accentColor: string;
  telemetry: Array<{ label: string; value: string }>;
  linkedPlanetId?: string;
}

export const CENTRAL_STAR = {
  name: 'Aurelia-9',
  designation: 'AUR-9 / F8V-K',
  classification: 'Sub-Luminous Ice-Blue Main Sequence',
  diameterKm: 1_580_000,
  surfaceTempK: 6_420,
  luminositySolar: 1.48,
  coordinates: 'RA 14h 29m 42s · DEC -62° 40′ 46″',
  description:
    'A fictional stellar anchor engineered for the COSMOS instrument. Aurelia-9 radiates a crisp ice-blue spectrum with restrained coronal activity, sustaining seven distinct orbital bodies.',
};

export const FICTIONAL_PLANETS: FictionalPlanet[] = [
  {
    id: 'vespera',
    name: 'Vespera',
    designation: 'AUR-9 b',
    classification: 'Tidally Locked Silicate World',
    diameterKm: 9_420,
    orbitalPeriodDays: 42,
    surfaceTempK: 1_140,
    distanceAU: 0.28,
    orbitalRadiusNormalized: 0.17,
    orbitalSpeedRadPerSec: 0.28,
    initialAngleRad: 0.6,
    eccentricity: 0.04,
    radiusPx: 11,
    rotationSpeed: 0.08,
    primaryColor: '#D98E5F',
    secondaryColor: '#5B2D1E',
    atmosphereColor: 'rgba(232, 169, 115, 0.45)',
    hasRings: false,
    atmosphere: [
      { gas: 'Sodium Vapor', formula: 'Na', percentage: 44, color: '#E8C99B' },
      { gas: 'Sulfur Dioxide', formula: 'SO2', percentage: 36, color: '#D98E5F' },
      { gas: 'Carbon Monoxide', formula: 'CO', percentage: 20, color: '#8998AA' },
    ],
    explorationStatus: 'Orbital Probe Active',
    description:
      'Orbiting closest to Aurelia-9, Vespera presents a permanent magma-lit hemisphere toward its star while its nightside harbors crystalline basalt plateaus.',
    coordinates: 'AZ 034.2° · EL +01.1°',
    moonsCount: 0,
    surfaceGravityG: 0.88,
  },
  {
    id: 'kaelos',
    name: 'Kaelos',
    designation: 'AUR-9 c',
    classification: 'Cryo-Oceanic Super-Earth',
    diameterKm: 16_840,
    orbitalPeriodDays: 138,
    surfaceTempK: 268,
    distanceAU: 0.68,
    orbitalRadiusNormalized: 0.27,
    orbitalSpeedRadPerSec: 0.19,
    initialAngleRad: 2.3,
    eccentricity: 0.02,
    radiusPx: 16,
    rotationSpeed: 0.22,
    primaryColor: '#70DDF2',
    secondaryColor: '#1B4965',
    atmosphereColor: 'rgba(112, 221, 242, 0.5)',
    hasRings: false,
    atmosphere: [
      { gas: 'Nitrogen', formula: 'N2', percentage: 68, color: '#70DDF2' },
      { gas: 'Oxygen', formula: 'O2', percentage: 21, color: '#DCEBFA' },
      { gas: 'Argon', formula: 'Ar', percentage: 11, color: '#3989D6' },
    ],
    explorationStatus: 'Surveyed',
    description:
      'A high-albedo oceanic world wrapped in fractured polar ice shelves and deep bioluminescent trenches beneath a dense nitrogen-oxygen envelope.',
    coordinates: 'AZ 131.8° · EL -00.4°',
    moonsCount: 2,
    surfaceGravityG: 1.42,
  },
  {
    id: 'aethelgard',
    name: 'Aethelgard',
    designation: 'AUR-9 d',
    classification: 'Temperate Biospheric Terrestrial',
    diameterKm: 13_120,
    orbitalPeriodDays: 312,
    surfaceTempK: 289,
    distanceAU: 1.14,
    orbitalRadiusNormalized: 0.39,
    orbitalSpeedRadPerSec: 0.13,
    initialAngleRad: 4.1,
    eccentricity: 0.015,
    radiusPx: 15,
    rotationSpeed: 0.28,
    primaryColor: '#56B4D3',
    secondaryColor: '#254E58',
    atmosphereColor: 'rgba(120, 210, 235, 0.45)',
    hasRings: false,
    atmosphere: [
      { gas: 'Nitrogen', formula: 'N2', percentage: 74, color: '#70DDF2' },
      { gas: 'Oxygen', formula: 'O2', percentage: 24, color: '#DCEBFA' },
      { gas: 'Carbon Dioxide', formula: 'CO2', percentage: 2, color: '#8998AA' },
    ],
    explorationStatus: 'Surveyed',
    description:
      'Positioned within the temperate corridor of Aurelia-9, Aethelgard features vast archipelagos, high-altitude cloud bands, and stable magnetospheric shielding.',
    coordinates: 'AZ 234.9° · EL +00.2°',
    moonsCount: 1,
    surfaceGravityG: 1.04,
  },
  {
    id: 'cinderis',
    name: 'Cinderis',
    designation: 'AUR-9 e',
    classification: 'Iron-Core Arid World',
    diameterKm: 8_190,
    orbitalPeriodDays: 584,
    surfaceTempK: 214,
    distanceAU: 1.72,
    orbitalRadiusNormalized: 0.51,
    orbitalSpeedRadPerSec: 0.092,
    initialAngleRad: 5.5,
    eccentricity: 0.06,
    radiusPx: 10,
    rotationSpeed: 0.18,
    primaryColor: '#C4A484',
    secondaryColor: '#4A3C31',
    atmosphereColor: 'rgba(217, 160, 91, 0.35)',
    hasRings: true,
    ringColor: 'rgba(217, 160, 91, 0.35)',
    atmosphere: [
      { gas: 'Carbon Dioxide', formula: 'CO2', percentage: 86, color: '#D9A05B' },
      { gas: 'Nitrogen', formula: 'N2', percentage: 10, color: '#8998AA' },
      { gas: 'Argon', formula: 'Ar', percentage: 4, color: '#526174' },
    ],
    explorationStatus: 'Orbital Probe Active',
    description:
      'An iron-rich desert world encircled by a razor-thin debris ring formed from a shattered ancient moon. Deep canyon rifts scar its equatorial belt.',
    coordinates: 'AZ 315.1° · EL -01.8°',
    moonsCount: 1,
    surfaceGravityG: 0.62,
  },
  {
    id: 'thalassa',
    name: 'Thalassa Prime',
    designation: 'AUR-9 f',
    classification: 'Deep Methane Gas Giant',
    diameterKm: 118_400,
    orbitalPeriodDays: 2_140,
    surfaceTempK: 132,
    distanceAU: 3.85,
    orbitalRadiusNormalized: 0.66,
    orbitalSpeedRadPerSec: 0.055,
    initialAngleRad: 1.4,
    eccentricity: 0.03,
    radiusPx: 26,
    rotationSpeed: 0.45,
    primaryColor: '#3989D6',
    secondaryColor: '#12263F',
    atmosphereColor: 'rgba(57, 137, 214, 0.55)',
    hasRings: true,
    ringColor: 'rgba(150, 210, 240, 0.42)',
    atmosphere: [
      { gas: 'Hydrogen', formula: 'H2', percentage: 82, color: '#3989D6' },
      { gas: 'Helium', formula: 'He', percentage: 15, color: '#70DDF2' },
      { gas: 'Methane', formula: 'CH4', percentage: 3, color: '#DCEBFA' },
    ],
    explorationStatus: 'Surveyed',
    description:
      'The gravitational anchor of the outer Aurelia-9 system. Its sapphire storm bands and crystalline ring plane shepherd fourteen minor moons.',
    coordinates: 'AZ 080.2° · EL +00.7°',
    moonsCount: 14,
    surfaceGravityG: 2.34,
  },
  {
    id: 'nyxara',
    name: 'Nyxara',
    designation: 'AUR-9 g',
    classification: 'Sub-Surface Ice Giant',
    diameterKm: 52_600,
    orbitalPeriodDays: 5_820,
    surfaceTempK: 76,
    distanceAU: 7.4,
    orbitalRadiusNormalized: 0.8,
    orbitalSpeedRadPerSec: 0.032,
    initialAngleRad: 3.4,
    eccentricity: 0.025,
    radiusPx: 20,
    rotationSpeed: 0.34,
    primaryColor: '#8FB8DE',
    secondaryColor: '#1B2A42',
    atmosphereColor: 'rgba(143, 184, 222, 0.42)',
    hasRings: false,
    atmosphere: [
      { gas: 'Hydrogen', formula: 'H2', percentage: 71, color: '#8FB8DE' },
      { gas: 'Helium', formula: 'He', percentage: 21, color: '#DCEBFA' },
      { gas: 'Ammonia Ice', formula: 'NH3', percentage: 8, color: '#70DDF2' },
    ],
    explorationStatus: 'Deep-Scan Pending',
    description:
      'A pale, high-pressure ice giant drifting through the outer twilight of Aurelia-9, exhibiting faint auroral arcs at its tilted magnetic poles.',
    coordinates: 'AZ 194.8° · EL -02.3°',
    moonsCount: 6,
    surfaceGravityG: 1.18,
  },
  {
    id: 'ophion',
    name: 'Ophion',
    designation: 'AUR-9 h',
    classification: 'Eccentric Outer Dwarf',
    diameterKm: 3_480,
    orbitalPeriodDays: 11_400,
    surfaceTempK: 41,
    distanceAU: 12.6,
    orbitalRadiusNormalized: 0.92,
    orbitalSpeedRadPerSec: 0.018,
    initialAngleRad: 0.15,
    eccentricity: 0.11,
    radiusPx: 8,
    rotationSpeed: 0.12,
    primaryColor: '#DCEBFA',
    secondaryColor: '#435366',
    atmosphereColor: 'rgba(220, 235, 250, 0.25)',
    hasRings: false,
    atmosphere: [
      { gas: 'Nitrogen Frost', formula: 'N2', percentage: 91, color: '#DCEBFA' },
      { gas: 'Methane Trace', formula: 'CH4', percentage: 9, color: '#8998AA' },
    ],
    explorationStatus: 'Signal Anomaly',
    description:
      'A captured trans-system dwarf body following an inclined, eccentric trajectory. Periodic sub-surface radio echoes remain under passive observation.',
    coordinates: 'AZ 008.6° · EL +05.4°',
    moonsCount: 0,
    surfaceGravityG: 0.14,
  },
];

export const DISCOVERY_CATALOG: CelestialDiscoveryItem[] = [
  ...FICTIONAL_PLANETS.map((planet) => ({
    id: `disc-${planet.id}`,
    name: planet.name,
    designation: planet.designation,
    category: 'Planets' as DiscoveryCategory,
    distanceLabel: `${planet.distanceAU.toFixed(2)} AU`,
    distanceNumericLY: planet.distanceAU * 0.0000158,
    massOrScale: `${planet.diameterKm.toLocaleString()} km Ø`,
    discoveryEpoch: 'Cycle 214.8',
    sector: 'Aurelia-9 Core',
    description: planet.description,
    accentColor: planet.primaryColor,
    linkedPlanetId: planet.id,
    telemetry: [
      { label: 'Class', value: planet.classification },
      { label: 'Orbital Period', value: `${planet.orbitalPeriodDays} d` },
      { label: 'Surface Temp', value: `${planet.surfaceTempK} K` },
      { label: 'Status', value: planet.explorationStatus },
    ],
  })),
  {
    id: 'disc-moon-lyra',
    name: 'Lyra-IV',
    designation: 'AUR-9 f-I',
    category: 'Moons',
    distanceLabel: '3.85 AU',
    distanceNumericLY: 0.00006,
    massOrScale: '4,920 km Ø',
    discoveryEpoch: 'Cycle 216.2',
    sector: 'Thalassa Envelope',
    description:
      'A tidally flexed silicate moon of Thalassa Prime harboring cryovolcanic geysers that replenish the host giant’s outer E-ring.',
    overview:
      'Lyra-IV orbits deep inside Thalassa Prime’s magnetosphere. Continuous gravitational kneading from neighboring inner satellites heats its silicate-water mantle, driving nitrogen-water plumes up to 180 kilometers above its fractured south polar terrain.',
    formationDynamics:
      'Locked in a 2:1 orbital resonance with Thalassa’s inner shepherd moons, preventing orbital circularization and sustaining internal tidal dissipation.',
    observationNotes:
      'Infrared spectrometry confirms subsurface brines rich in ammonia and dissolved salts beneath a 24 km water-ice crust.',
    composition: [
      { label: 'Water Ice Crust', percentage: 46, color: '#70DDF2' },
      { label: 'Silicate Core', percentage: 39, color: '#8998AA' },
      { label: 'Ammonia Brine', percentage: 15, color: '#DCEBFA' },
    ],
    accentColor: '#70DDF2',
    telemetry: [
      { label: 'Host', value: 'Thalassa Prime' },
      { label: 'Surface', value: 'Cryo-Basalt' },
      { label: 'Albedo', value: '0.78' },
      { label: 'Tidal Flux', value: 'High' },
      { label: 'Orbital Period', value: '3.42 d' },
      { label: 'Surface Temp', value: '112 K' },
    ],
  },
  {
    id: 'disc-moon-sable',
    name: 'Sable',
    designation: 'AUR-9 c-II',
    category: 'Moons',
    distanceLabel: '0.68 AU',
    distanceNumericLY: 0.000011,
    massOrScale: '2,180 km Ø',
    discoveryEpoch: 'Cycle 215.4',
    sector: 'Kaelos Orbit',
    description:
      'A low-albedo carbonaceous satellite orbiting Kaelos. Its retrograde trajectory suggests gravitational capture during early system formation.',
    overview:
      'Sable’s charcoal-dark regolith absorbs over 91% of incident light from Aurelia-9, making it one of the darkest mapped bodies in the inner system.',
    formationDynamics:
      'Its 162-degree retrograde inclination indicates it originated in the outer planetesimal disk before being scattered inward and captured by Kaelos.',
    observationNotes:
      'Radar altimetry reveals a 410 km impact basin along its trailing hemisphere exposing underlying hydrated phyllosilicates.',
    composition: [
      { label: 'Carbonaceous Chondrite', percentage: 64, color: '#526174' },
      { label: 'Hydrated Silicates', percentage: 26, color: '#8998AA' },
      { label: 'Water Frost', percentage: 10, color: '#DCEBFA' },
    ],
    accentColor: '#8998AA',
    telemetry: [
      { label: 'Host', value: 'Kaelos' },
      { label: 'Orbit', value: 'Retrograde' },
      { label: 'Albedo', value: '0.09' },
      { label: 'Gravity', value: '0.16 g' },
      { label: 'Orbital Period', value: '19.8 d' },
      { label: 'Inclination', value: '162.4°' },
    ],
  },
  {
    id: 'disc-moon-calyx',
    name: 'Calyx',
    designation: 'AUR-9 d-I',
    category: 'Moons',
    distanceLabel: '1.14 AU',
    distanceNumericLY: 0.000018,
    massOrScale: '3,640 km Ø',
    discoveryEpoch: 'Cycle 214.9',
    sector: 'Aethelgard Orbit',
    description:
      'A Tidally locked highland moon stabilizing Aethelgard’s axial tilt and driving pronounced oceanic tides across its archipelagos.',
    overview:
      'Calyx is unusually large relative to its host planet, forming a stabilizing binary-like gravitational pair with Aethelgard.',
    formationDynamics:
      'Likely coalesced from an oblique proto-planetary impact disk during the first 80 million years of the Aurelia-9 system.',
    observationNotes:
      'Laser ranging shows Calyx is receding from Aethelgard at 2.9 cm per orbital cycle due to tidal angular-momentum transfer.',
    composition: [
      { label: 'Anorthosite Highlands', percentage: 52, color: '#DCEBFA' },
      { label: 'Basaltic Maria', percentage: 34, color: '#526174' },
      { label: 'Iron Core', percentage: 14, color: '#D9A05B' },
    ],
    accentColor: '#DCEBFA',
    telemetry: [
      { label: 'Host', value: 'Aethelgard' },
      { label: 'Orbital Period', value: '27.6 d' },
      { label: 'Albedo', value: '0.18' },
      { label: 'Gravity', value: '0.19 g' },
      { label: 'Mean Density', value: '3.31 g/cm³' },
      { label: 'Recession', value: '2.9 cm/yr' },
    ],
  },
  {
    id: 'disc-star-aurelia',
    name: 'Aurelia-9',
    designation: 'AUR-9 Primary',
    category: 'Stars',
    distanceLabel: '0.00 AU',
    distanceNumericLY: 0,
    massOrScale: '1.58M km Ø',
    discoveryEpoch: 'Cycle 201.0',
    sector: 'System Origin',
    description: CENTRAL_STAR.description,
    overview:
      'Aurelia-9 anchors the entire seven-planet system. Its steady radiative output and low flare cadence create a stable multi-billion-year radiative baseline.',
    formationDynamics:
      'Formed within a metal-rich open cluster that dispersed 2.4 billion years ago, leaving Aurelia-9 on a nearly circular galactic orbit.',
    observationNotes:
      'Helioseismology confirms a shallow convective envelope surrounding a calm radiative core.',
    composition: [
      { label: 'Hydrogen', percentage: 73, color: '#DCEBFA' },
      { label: 'Helium', percentage: 25, color: '#70DDF2' },
      { label: 'Heavy Elements', percentage: 2, color: '#E8C99B' },
    ],
    accentColor: '#DCEBFA',
    telemetry: [
      { label: 'Spectral', value: 'F8V-K' },
      { label: 'Photosphere', value: '6,420 K' },
      { label: 'Luminosity', value: '1.48 L☉' },
      { label: 'Age', value: '3.2 Gyr' },
      { label: 'Mass', value: '1.14 M☉' },
      { label: 'Metallicity', value: '[Fe/H] +0.12' },
    ],
  },
  {
    id: 'disc-star-vesperis',
    name: 'Vesperis-B',
    designation: 'WD-4419',
    category: 'Stars',
    distanceLabel: '41.2 ly',
    distanceNumericLY: 41.2,
    massOrScale: '14,200 km Ø',
    discoveryEpoch: 'Cycle 221.9',
    sector: 'Cygnus Rift',
    description:
      'A cooling carbon-oxygen white dwarf surrounded by a faint ionized gas shell, serving as a calibrated deep-space navigational beacon.',
    overview:
      'Compressed to roughly planetary dimensions while retaining 84% of a solar mass, Vesperis-B radiates stored thermal energy across extreme ultraviolet wavelengths.',
    formationDynamics:
      'Remnant degenerate core of an intermediate-mass asymptotic giant branch star that shed its outer envelope roughly 400 million years ago.',
    observationNotes:
      'Photometric monitoring detects non-radial g-mode pulsations every 684 seconds.',
    composition: [
      { label: 'Degenerate Carbon-Oxygen', percentage: 88, color: '#70DDF2' },
      { label: 'Helium Envelope', percentage: 10, color: '#DCEBFA' },
      { label: 'Hydrogen Atmosphere', percentage: 2, color: '#3989D6' },
    ],
    accentColor: '#70DDF2',
    telemetry: [
      { label: 'Spectral', value: 'DA2' },
      { label: 'Surface Temp', value: '24,800 K' },
      { label: 'Mass', value: '0.84 M☉' },
      { label: 'Rotation', value: '11.4 min' },
      { label: 'Surface Grav', value: 'log g 8.35' },
      { label: 'Cooling Age', value: '0.41 Gyr' },
    ],
  },
  {
    id: 'disc-star-hyperion',
    name: 'Hyperion-Alpha',
    designation: 'RSG-108',
    category: 'Stars',
    distanceLabel: '620 ly',
    distanceNumericLY: 620,
    massOrScale: '1.18B km Ø',
    discoveryEpoch: 'Cycle 210.3',
    sector: 'Orion Spur',
    description:
      'An evolved red supergiant with vast convective cells and an expanding circumstellar dust shell.',
    overview:
      'If placed at the center of Aurelia-9, Hyperion-Alpha’s tenuous photosphere would engulf the orbits of Vespera, Kaelos, Aethelgard, and Cinderis.',
    formationDynamics:
      'Currently fusing helium and heavier elements in concentric shells; expected to undergo core-collapse within the next 200,000 years.',
    observationNotes:
      'Interferometry reveals giant boiling convection plumes spanning 25% of the stellar disk.',
    composition: [
      { label: 'Hydrogen Envelope', percentage: 68, color: '#D98E5F' },
      { label: 'Helium Shell', percentage: 27, color: '#E8C99B' },
      { label: 'C/O/Ne Core', percentage: 5, color: '#70DDF2' },
    ],
    accentColor: '#D98E5F',
    telemetry: [
      { label: 'Spectral', value: 'M1-2 Ia-ab' },
      { label: 'Photosphere', value: '3,480 K' },
      { label: 'Luminosity', value: '92,000 L☉' },
      { label: 'Mass', value: '16.5 M☉' },
      { label: 'Mass Loss', value: '10⁻⁵ M☉/yr' },
      { label: 'Radius', value: '850 R☉' },
    ],
  },
  {
    id: 'disc-star-pulsar',
    name: 'PSR J1904-08',
    designation: 'NS-1904',
    category: 'Stars',
    distanceLabel: '3,410 ly',
    distanceNumericLY: 3410,
    massOrScale: '22 km Ø',
    discoveryEpoch: 'Cycle 226.7',
    sector: 'Aquila Arm',
    description:
      'A millisecond radio pulsar sweeping twin relativistic beams across space 312 times per second.',
    overview:
      'Composed of ultra-dense neutronium matter, a single cubic centimeter of PSR J1904-08 would outweigh a terrestrial mountain range.',
    formationDynamics:
      'Spun up to millisecond speeds by accreting angular momentum from a now-evaporated companion star.',
    observationNotes:
      'Timing stability rivals atomic clocks, enabling detection of nanohertz gravitational-wave background ripples.',
    composition: [
      { label: 'Neutron Superfluid', percentage: 92, color: '#70DDF2' },
      { label: 'Proton-Electron Crust', percentage: 8, color: '#DCEBFA' },
    ],
    accentColor: '#70DDF2',
    telemetry: [
      { label: 'Spin Period', value: '3.20 ms' },
      { label: 'Magnetic Field', value: '4.1×10⁸ G' },
      { label: 'Mass', value: '1.92 M☉' },
      { label: 'Surface Temp', value: '6.8×10⁵ K' },
      { label: 'Beam Mode', value: 'Twin Radio' },
      { label: 'Age', value: '1.8 Gyr' },
    ],
  },
  {
    id: 'disc-nebula-veil',
    name: 'Halcyon Veil',
    designation: 'NGX-710',
    category: 'Nebulae',
    distanceLabel: '1,240 ly',
    distanceNumericLY: 1240,
    massOrScale: '18.4 ly span',
    discoveryEpoch: 'Cycle 219.1',
    sector: 'Perseus Arm',
    description:
      'An expansive filamentary emission cloud sculpted by twin O-type stellar winds, glowing predominantly in doubly ionized oxygen.',
    overview:
      'The Halcyon Veil is an active H-II stellar nursery where ultraviolet radiation carves pillars of dense molecular gas and triggers sequential star formation.',
    formationDynamics:
      'Radiation pressure from central massive stars compresses surrounding molecular ridges beyond their Jeans instability threshold.',
    observationNotes:
      'Narrowband OIII imaging exposes shock fronts advancing at 42 km/s into the ambient interstellar medium.',
    composition: [
      { label: 'Ionized Hydrogen', percentage: 71, color: '#3989D6' },
      { label: 'Helium', percentage: 26, color: '#70DDF2' },
      { label: 'Oxygen / Sulfur Traces', percentage: 3, color: '#E8C99B' },
    ],
    accentColor: '#3989D6',
    telemetry: [
      { label: 'Type', value: 'Emission / OIII' },
      { label: 'Span', value: '18.4 ly' },
      { label: 'Density', value: '10⁴ cm⁻³' },
      { label: 'Expansion', value: '42 km/s' },
      { label: 'Ionizing Stars', value: '2 × O5V' },
      { label: 'Total Mass', value: '4,200 M☉' },
    ],
  },
  {
    id: 'disc-nebula-ash',
    name: 'Cinder Veil',
    designation: 'SNR-088',
    category: 'Nebulae',
    distanceLabel: '2,890 ly',
    distanceNumericLY: 2890,
    massOrScale: '9.6 ly span',
    discoveryEpoch: 'Cycle 224.3',
    sector: 'Vela Frontier',
    description:
      'A symmetrical supernova remnant whose shockwave illuminates surrounding interstellar dust lanes in warm amber and pale cyan.',
    overview:
      'Born from a Type Ia thermonuclear disruption, Cinder Veil disperses freshly forged iron, silicon, and calcium back into the galactic disk.',
    formationDynamics:
      'Blast wave deceleration against circumstellar dust creates reverse-shock filaments glowing in X-ray and optical bands.',
    observationNotes:
      'Spectroscopy detects broad iron-group emission lines moving at over 1,400 km/s.',
    composition: [
      { label: 'Shocked ISM', percentage: 58, color: '#E8C99B' },
      { label: 'Iron / Nickel Ejecta', percentage: 28, color: '#D98E5F' },
      { label: 'Silicon / Oxygen', percentage: 14, color: '#70DDF2' },
    ],
    accentColor: '#E8C99B',
    telemetry: [
      { label: 'Type', value: 'Supernova Remnant' },
      { label: 'Span', value: '9.6 ly' },
      { label: 'Shock Vel', value: '1,420 km/s' },
      { label: 'Epoch', value: '~6,400 yr' },
      { label: 'X-Ray Lum', value: '2.4×10³⁵ erg/s' },
      { label: 'Progenitor', value: 'Type Ia' },
    ],
  },
  {
    id: 'disc-nebula-iris',
    name: 'Monolith Dark Cloud',
    designation: 'LDN-1882',
    category: 'Nebulae',
    distanceLabel: '540 ly',
    distanceNumericLY: 540,
    massOrScale: '4.2 ly span',
    discoveryEpoch: 'Cycle 220.6',
    sector: 'Taurus Void',
    description:
      'An opaque Bok globule of cold molecular gas and silicate-carbon dust blocking background starlight.',
    overview:
      'At optical wavelengths, LDN-1882 appears as a sharp silhouette against the Milky Way starfield, while sub-millimeter arrays reveal protostellar cores inside.',
    formationDynamics:
      'Internal temperatures near 9 K allow gravitational collapse to proceed undisturbed by thermal pressure.',
    observationNotes:
      'Embedded Class 0 protostars drive bipolar molecular outflows piercing the globule’s outer rim.',
    composition: [
      { label: 'Molecular Hydrogen', percentage: 74, color: '#526174' },
      { label: 'Carbon Monoxide / Dust', percentage: 26, color: '#8998AA' },
    ],
    accentColor: '#8998AA',
    telemetry: [
      { label: 'Type', value: 'Bok Globule' },
      { label: 'Span', value: '4.2 ly' },
      { label: 'Core Temp', value: '9.4 K' },
      { label: 'Extinction', value: 'Av > 35 mag' },
      { label: 'Total Mass', value: '180 M☉' },
      { label: 'Protostars', value: '3 Embedded' },
    ],
  },
  {
    id: 'disc-galaxy-kestrel',
    name: 'Kestrel Spiral',
    designation: 'UGC-9941',
    category: 'Galaxies',
    distanceLabel: '14.6 Mly',
    distanceNumericLY: 14600000,
    massOrScale: '94,000 ly Ø',
    discoveryEpoch: 'Cycle 228.0',
    sector: 'Deep Field North',
    description:
      'A grand-design barred spiral galaxy exhibiting tightly wound star-forming arms and a quiescent low-luminosity core.',
    overview:
      'Kestrel Spiral hosts over 180 billion stars arranged along two symmetric density-wave arms traced by bright blue OB associations and dark dust lanes.',
    formationDynamics:
      'Its central stellar bar funnels cold gas inward, sustaining a modest nuclear star-forming ring.',
    observationNotes:
      'HI 21-cm radio mapping reveals a flat rotation curve extending well beyond the optical disk, indicating a massive dark-matter halo.',
    composition: [
      { label: 'Dark Matter Halo', percentage: 84, color: '#3989D6' },
      { label: 'Stellar Population', percentage: 12, color: '#DCEBFA' },
      { label: 'Interstellar Gas', percentage: 4, color: '#70DDF2' },
    ],
    accentColor: '#DCEBFA',
    telemetry: [
      { label: 'Morphology', value: 'SBbc' },
      { label: 'Diameter', value: '94,000 ly' },
      { label: 'Redshift', value: 'z = 0.0034' },
      { label: 'Stellar Mass', value: '8.2×10¹⁰ M☉' },
      { label: 'Rotation Vel', value: '228 km/s' },
      { label: 'Star Form Rate', value: '2.1 M☉/yr' },
    ],
  },
  {
    id: 'disc-galaxy-sombre',
    name: 'Ochre Ring',
    designation: 'PGC-4012',
    category: 'Galaxies',
    distanceLabel: '38.2 Mly',
    distanceNumericLY: 38200000,
    massOrScale: '62,000 ly Ø',
    discoveryEpoch: 'Cycle 231.5',
    sector: 'Sculptor Deep',
    description:
      'A collisional ring galaxy formed by an off-center galactic transit, leaving a luminous outer ring of young blue supergiants.',
    overview:
      'Roughly 140 million years ago, a compact companion plunged straight through the center of this disk galaxy, triggering an outward-propagating density wave.',
    formationDynamics:
      'Gas compression along the expanding ring has ignited intense starburst knots separated from the older yellow central bulge.',
    observationNotes:
      'Faint tidal bridge filaments connect Ochre Ring to its perturber 110,000 light-years away.',
    composition: [
      { label: 'Dark Matter Halo', percentage: 81, color: '#3989D6' },
      { label: 'Old Bulge Stars', percentage: 13, color: '#E8C99B' },
      { label: 'Ring Starburst Gas', percentage: 6, color: '#70DDF2' },
    ],
    accentColor: '#70DDF2',
    telemetry: [
      { label: 'Morphology', value: 'Ring / Pec' },
      { label: 'Diameter', value: '62,000 ly' },
      { label: 'Redshift', value: 'z = 0.0089' },
      { label: 'Core', value: 'Quiescent' },
      { label: 'Ring Expansion', value: '96 km/s' },
      { label: 'Collision Age', value: '140 Myr' },
    ],
  },
  {
    id: 'disc-galaxy-quasar',
    name: 'Aegis Quasar',
    designation: 'QSO-B1142',
    category: 'Galaxies',
    distanceLabel: '2.4 Gly',
    distanceNumericLY: 2400000000,
    massOrScale: '140,000 ly Ø',
    discoveryEpoch: 'Cycle 233.1',
    sector: 'Boötes Deep',
    description:
      'An active galactic nucleus powered by a supermassive black hole accreting matter at relativistic speeds.',
    overview:
      'Outshining its entire host elliptical galaxy by a factor of a hundred, Aegis Quasar launches twin magnetized plasma jets spanning half a million light-years.',
    formationDynamics:
      'A recent major galaxy merger drove immense gas reserves into the nuclear accretion disk.',
    observationNotes:
      'Broad emission lines indicate orbital gas velocities exceeding 7,500 km/s near the event horizon.',
    composition: [
      { label: 'Dark Matter Halo', percentage: 85, color: '#3989D6' },
      { label: 'Host Elliptical Stars', percentage: 14, color: '#E8C99B' },
      { label: 'Relativistic Plasma', percentage: 1, color: '#70DDF2' },
    ],
    accentColor: '#70DDF2',
    telemetry: [
      { label: 'Morphology', value: 'AGN / Quasar' },
      { label: 'SMBH Mass', value: '3.8×10⁹ M☉' },
      { label: 'Redshift', value: 'z = 0.214' },
      { label: 'Jet Span', value: '520,000 ly' },
      { label: 'Bolometric Lum', value: '10⁴⁶ erg/s' },
      { label: 'Jet Angle', value: '28°' },
    ],
  },
  {
    id: 'disc-ast-kharon',
    name: '442-Kharon',
    designation: 'AST-442K',
    category: 'Asteroids',
    distanceLabel: '2.41 AU',
    distanceNumericLY: 0.000038,
    massOrScale: '142 km Ø',
    discoveryEpoch: 'Cycle 212.7',
    sector: 'Aurelia Belt',
    description:
      'A metallic M-type planetesimal within the Aurelia-9 debris belt, rich in nickel-iron alloys and targeted for autonomous spectrographic mapping.',
    overview:
      '442-Kharon is believed to be the exposed metallic core of a differentiated proto-planet shattered during the chaotic early bombardment of the Aurelia-9 system.',
    formationDynamics:
      'Orbits stably in a 3:1 mean-motion resonance corridor between Cinderis and Thalassa Prime.',
    observationNotes:
      'Radar polarization returns indicate a smooth, high-conductivity iron-nickel surface dusted with thin silicate regolith.',
    composition: [
      { label: 'Nickel-Iron Alloy', percentage: 78, color: '#D9A05B' },
      { label: 'Magnesium Silicates', percentage: 18, color: '#8998AA' },
      { label: 'Cobalt / Platinum Group', percentage: 4, color: '#DCEBFA' },
    ],
    accentColor: '#D9A05B',
    telemetry: [
      { label: 'Class', value: 'M-Type Metallic' },
      { label: 'Rotation', value: '4.8 hr' },
      { label: 'Density', value: '5.3 g/cm³' },
      { label: 'Albedo', value: '0.21' },
      { label: 'Orbital Period', value: '1,365 d' },
      { label: 'Eccentricity', value: '0.08' },
    ],
  },
  {
    id: 'disc-ast-vesper',
    name: 'Vesper-9',
    designation: 'AST-901V',
    category: 'Asteroids',
    distanceLabel: '2.68 AU',
    distanceNumericLY: 0.000042,
    massOrScale: '64 km Ø',
    discoveryEpoch: 'Cycle 218.4',
    sector: 'Aurelia Belt',
    description:
      'A bilobed contact binary asteroid tumbling slowly along the outer edge of the Cinderis-Thalassa resonance gap.',
    overview:
      'Two distinct carbonaceous lobes rest gently against each other at a narrow dusty neck, preserved by micro-gravity.',
    formationDynamics:
      'Formed by a low-velocity (< 3 m/s) gentle merger of two co-orbiting planetesimals.',
    observationNotes:
      'Thermal inertia measurements confirm a porous, rubble-pile interior with ~40% macro-porosity.',
    composition: [
      { label: 'Carbonaceous Matrix', percentage: 62, color: '#526174' },
      { label: 'Subsurface Ice', percentage: 23, color: '#70DDF2' },
      { label: 'Silicate Grains', percentage: 15, color: '#8998AA' },
    ],
    accentColor: '#8998AA',
    telemetry: [
      { label: 'Class', value: 'C-Type Binary' },
      { label: 'Rotation', value: '19.2 hr' },
      { label: 'Density', value: '1.4 g/cm³' },
      { label: 'Albedo', value: '0.05' },
      { label: 'Porosity', value: '~40%' },
      { label: 'Orbital Period', value: '1,602 d' },
    ],
  },
  {
    id: 'disc-ast-boris',
    name: '91-Erebus',
    designation: 'AST-091E',
    category: 'Asteroids',
    distanceLabel: '3.85 AU',
    distanceNumericLY: 0.00006,
    massOrScale: '96 km Ø',
    discoveryEpoch: 'Cycle 222.1',
    sector: 'Thalassa L4 Trojan',
    description:
      'A primordial Trojan asteroid leading Thalassa Prime by 60 degrees in its orbit, preserving pristine outer-system ices.',
    overview:
      'Trapped at Thalassa Prime’s L4 Lagrange point, 91-Erebus has remained thermally insulated since the birth of the Aurelia-9 disk.',
    formationDynamics:
      'Librates in a wide tadpole orbit around the L4 equilibrium point with a period of 180 Earth years.',
    observationNotes:
      'Occultation profiles reveal an irregular triaxial ellipsoid with a thin organic tholin crust.',
    composition: [
      { label: 'Water & CO2 Ice', percentage: 48, color: '#70DDF2' },
      { label: 'Silicate Dust', percentage: 37, color: '#8998AA' },
      { label: 'Organic Tholins', percentage: 15, color: '#D98E5F' },
    ],
    accentColor: '#70DDF2',
    telemetry: [
      { label: 'Class', value: 'D-Type Trojan' },
      { label: 'Rotation', value: '8.7 hr' },
      { label: 'Density', value: '1.1 g/cm³' },
      { label: 'Albedo', value: '0.04' },
      { label: 'Lagrange Pt', value: 'L4 Leading' },
      { label: 'Surface Temp', value: '124 K' },
    ],
  },
];
