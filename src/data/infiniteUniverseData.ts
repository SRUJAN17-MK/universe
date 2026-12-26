export interface CosmicScaleInfo {
  index: number;
  id: string;
  name: string;
  subtitle: string;
  scaleSpan: string;
  logMeters: string;
  classification: string;
  description: string;
  metrics: Array<{ label: string; value: string }>;
  features: string[];
  scientificNote: string;
}

export interface SolarPlanetData {
  id: string;
  name: string;
  classification: string;
  diameterKm: string;
  distanceAU: string;
  distanceFromSunAU: number;
  orbitalRadiusScene: number;
  radiusScene: number;
  orbitalPeriod: string;
  rotationPeriod: string;
  orbitalSpeed: number;
  initialAngle: number;
  tiltDeg: number;
  colorHex: string;
  secondaryHex: string;
  hasRings?: boolean;
  description: string;
}

export interface SearchableObject {
  id: string;
  name: string;
  category: 'Planet' | 'Star' | 'Moon' | 'Galaxy' | 'Cluster' | 'Structure';
  scaleIndex: number;
  planetId?: string;
  distance: string;
  summary: string;
}

export const COSMIC_SCALES: CosmicScaleInfo[] = [
  {
    index: 0,
    id: 'earth',
    name: 'Earth',
    subtitle: 'Low-Earth Orbital Horizon',
    scaleSpan: '12,742 km Ø',
    logMeters: '10⁷ m',
    classification: 'Terrestrial Ocean World',
    description:
      'Viewing Earth from low orbit reveals the thin blue Rayleigh-scattered atmosphere, dynamic tropospheric cloud systems, continental shelves, and the sharp day-night solar terminator.',
    metrics: [
      { label: 'Mean Diameter', value: '12,742 km' },
      { label: 'Distance from Sun', value: '1.00 AU (149.6M km)' },
      { label: 'Rotation Period', value: '23h 56m 04s' },
      { label: 'Orbital Period', value: '365.256 days' },
    ],
    features: [
      'Nitrogen-oxygen atmosphere (78% N₂, 21% O₂)',
      'Liquid water hydrosphere covering 71% of surface',
      'Active magnetosphere shielding against solar wind',
    ],
    scientificNote:
      'Natural Earth surface, clouds, night lights, and Moon textures sourced from NASA/Three.js public-domain planetary maps with procedural fallback.',
  },
  {
    index: 1,
    id: 'earth-orbit',
    name: 'Earth–Moon System',
    subtitle: 'Cislunar Space',
    scaleSpan: '768,800 km span',
    logMeters: '10⁸·⁶ m',
    classification: 'Planetary-Satellite Binary',
    description:
      'Pulling back beyond geosynchronous altitude reveals Earth suspended in deep space alongside the Moon, orbiting their shared barycenter every 27.3 days.',
    metrics: [
      { label: 'Lunar Semi-Major Axis', value: '384,400 km' },
      { label: 'Moon Diameter', value: '3,474.8 km' },
      { label: 'Sidereal Month', value: '27.32 days' },
      { label: 'Escape Velocity', value: '11.186 km/s' },
    ],
    features: [
      'Tidally locked lunar rotation',
      'Stabilized 23.44° terrestrial axial obliquity',
      'Lagrangian L1–L5 gravitational equilibria',
    ],
    scientificNote:
      'Orbital distance between Earth and the Moon is compressed relative to planetary radii so both bodies remain visible in frame.',
  },
  {
    index: 2,
    id: 'solar-system',
    name: 'Solar System',
    subtitle: 'Heliocentric Planetary Plane',
    scaleSpan: '~60 AU (9 Billion km)',
    logMeters: '10¹²·⁹ m',
    classification: 'G2V Stellar System',
    description:
      'Eight major planets orbit the Sun along a nearly flat ecliptic plane: four compact rocky terrestrial worlds inside the frost line, and four giant gas and ice worlds beyond.',
    metrics: [
      { label: 'Host Star', value: 'Sol (G2V Main Sequence)' },
      { label: 'Solar Mass', value: '1.989 × 10³⁰ kg' },
      { label: 'Heliopause Radius', value: '~120 AU' },
      { label: 'System Age', value: '4.603 Billion yr' },
    ],
    features: [
      'Inner rocky planets: Mercury, Venus, Earth, Mars',
      'Outer giants: Jupiter, Saturn, Uranus, Neptune',
      'Select any planet in the 3D scene to inspect its data',
    ],
    scientificNote:
      'Planetary radii and orbital spacing use logarithmic compression so all eight orbits can be explored simultaneously.',
  },
  {
    index: 3,
    id: 'milky-way',
    name: 'Milky Way Galaxy',
    subtitle: 'Orion–Cygnus Spur',
    scaleSpan: '105,700 Light-Years Ø',
    logMeters: '10²¹ m',
    classification: 'Barred Spiral Galaxy (SBbc)',
    description:
      'Our Solar System resides roughly 26,600 light-years from the Galactic Center, completing one galactic orbit every 225–250 million years amidst 100 to 400 billion stars.',
    metrics: [
      { label: 'Disk Diameter', value: '105,700 ly' },
      { label: 'Estimated Stars', value: '100–400 Billion' },
      { label: 'Solar Galactocentric Dist', value: '26,670 ly' },
      { label: 'Galactic Year', value: '~230 Million yr' },
    ],
    features: [
      'Central stellar bar and Sagittarius A* supermassive black hole',
      'Perseus, Scutum–Centaurus, and Orion spiral arms',
      'Dark matter halo extending beyond 200,000 ly',
    ],
    scientificNote:
      'Illustrative N-body style spiral particle distribution modeled after SBbc barred-spiral morphology.',
  },
  {
    index: 4,
    id: 'galaxy-groups',
    name: 'Local Group',
    subtitle: 'Intergalactic Neighborhood',
    scaleSpan: '10 Million Light-Years Ø',
    logMeters: '10²³ m',
    classification: 'Gravitationally Bound Galaxy Group',
    description:
      'The Milky Way and the Andromeda Galaxy (M31) dominate a dumbbell-shaped group of more than 80 galaxies, including Triangulum (M33) and the Magellanic Clouds.',
    metrics: [
      { label: 'Group Diameter', value: '~10 Million ly' },
      { label: 'Member Galaxies', value: '80+ (mostly dwarfs)' },
      { label: 'Andromeda Distance', value: '2.537 Million ly' },
      { label: 'Approach Velocity', value: '~110 km/s' },
    ],
    features: [
      'Milky Way & Andromeda (M31) binary mass anchors',
      'Triangulum Galaxy (M33) third-largest member',
      'Large & Small Magellanic Cloud satellites',
    ],
    scientificNote:
      'Relative 3D positions of major Local Group members are shown with scaled galactic disks for legibility.',
  },
  {
    index: 5,
    id: 'galaxy-clusters',
    name: 'Virgo & Laniakea Basin',
    subtitle: 'Supercluster Architecture',
    scaleSpan: '520 Million Light-Years',
    logMeters: '10²⁴·⁷ m',
    classification: 'Supercluster / Gravitational Basin',
    description:
      'Galaxies congregate into rich clusters like Virgo and Fornax, flowing along gravitational streams toward the Great Attractor inside the Laniakea Supercluster.',
    metrics: [
      { label: 'Laniakea Span', value: '~520 Million ly' },
      { label: 'Virgo Cluster Dist', value: '53.8 Million ly' },
      { label: 'Estimated Galaxies', value: '~100,000' },
      { label: 'Total Mass', value: '~10¹⁷ M☉' },
    ],
    features: [
      'Virgo Cluster core containing M87 giant elliptical',
      'Peculiar velocity streams converging on Great Attractor',
      'Intercluster hot X-ray emitting plasma',
    ],
    scientificNote:
      'Illustrative cluster-node visualization representing gravitational basins and galaxy-cluster concentrations.',
  },
  {
    index: 6,
    id: 'cosmic-web',
    name: 'The Cosmic Web',
    subtitle: 'Observable Universe Horizon',
    scaleSpan: '93 Billion Light-Years Ø',
    logMeters: '10²⁶·⁹ m',
    classification: 'Large-Scale Filamentary Structure',
    description:
      'On the grandest scales, gravity has sculpted dark matter and baryonic gas into an interconnected web of luminous filaments, dense supercluster nodes, and vast cosmic voids.',
    metrics: [
      { label: 'Observable Diameter', value: '93 Billion ly' },
      { label: 'Age of Universe', value: '13.79 Billion yr' },
      { label: 'Filament Lengths', value: '150–300 Million ly' },
      { label: 'Hubble Constant', value: '~67.4–73 km/s/Mpc' },
    ],
    features: [
      'Dark-matter gravitational scaffolding',
      'Supercluster nodes at filament intersections',
      'Low-density cosmic voids spanning hundreds of Mly',
    ],
    scientificNote:
      'Illustrative large-scale structure visualization inspired by ΛCDM cosmological simulations and galaxy redshift surveys.',
  },
];

export const SOLAR_PLANETS: SolarPlanetData[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    classification: 'Terrestrial Planet',
    diameterKm: '4,879 km',
    distanceAU: '0.39 AU',
    distanceFromSunAU: 0.39,
    orbitalRadiusScene: 7.5,
    radiusScene: 0.42,
    orbitalPeriod: '87.97 days',
    rotationPeriod: '58.65 days',
    orbitalSpeed: 0.42,
    initialAngle: 0.8,
    tiltDeg: 0.03,
    colorHex: '#9E9B95',
    secondaryHex: '#5C5852',
    description:
      'The smallest and innermost planet of the Solar System, marked by ancient impact basins and extreme diurnal temperature swings.',
  },
  {
    id: 'venus',
    name: 'Venus',
    classification: 'Terrestrial Planet',
    diameterKm: '12,104 km',
    distanceAU: '0.72 AU',
    distanceFromSunAU: 0.72,
    orbitalRadiusScene: 10.5,
    radiusScene: 0.72,
    orbitalPeriod: '224.70 days',
    rotationPeriod: '243.02 days (Retrograde)',
    orbitalSpeed: 0.28,
    initialAngle: 2.1,
    tiltDeg: 177.4,
    colorHex: '#D8C39A',
    secondaryHex: '#9A7D4F',
    description:
      'Shrouded in dense sulfuric acid clouds and a runaway carbon-dioxide greenhouse atmosphere, Venus is the hottest planet in the Solar System.',
  },
  {
    id: 'earth-solar',
    name: 'Earth',
    classification: 'Terrestrial Ocean World',
    diameterKm: '12,742 km',
    distanceAU: '1.00 AU',
    distanceFromSunAU: 1.0,
    orbitalRadiusScene: 14.0,
    radiusScene: 0.76,
    orbitalPeriod: '365.26 days',
    rotationPeriod: '23h 56m',
    orbitalSpeed: 0.21,
    initialAngle: 3.6,
    tiltDeg: 23.44,
    colorHex: '#3B7BB8',
    secondaryHex: '#2E5E4E',
    description:
      'Our home world — the only known astronomical body harboring liquid surface oceans, plate tectonics, and a biosphere.',
  },
  {
    id: 'mars',
    name: 'Mars',
    classification: 'Terrestrial Planet',
    diameterKm: '6,779 km',
    distanceAU: '1.52 AU',
    distanceFromSunAU: 1.52,
    orbitalRadiusScene: 18.0,
    radiusScene: 0.54,
    orbitalPeriod: '686.98 days',
    rotationPeriod: '24h 37m',
    orbitalSpeed: 0.16,
    initialAngle: 5.1,
    tiltDeg: 25.19,
    colorHex: '#C26A4A',
    secondaryHex: '#6E3524',
    description:
      'A cold desert world colored by iron-oxide dust, hosting the largest volcano (Olympus Mons) and canyon system (Valles Marineris) in the Solar System.',
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    classification: 'Gas Giant',
    diameterKm: '139,820 km',
    distanceAU: '5.20 AU',
    distanceFromSunAU: 5.2,
    orbitalRadiusScene: 24.5,
    radiusScene: 1.85,
    orbitalPeriod: '11.86 years',
    rotationPeriod: '9h 55m',
    orbitalSpeed: 0.09,
    initialAngle: 1.2,
    tiltDeg: 3.13,
    colorHex: '#C8A985',
    secondaryHex: '#8E6B4B',
    description:
      'More massive than all other planets combined, Jupiter exhibits turbulent ammonia cloud bands, anticyclonic storms, and 95+ moons.',
  },
  {
    id: 'saturn',
    name: 'Saturn',
    classification: 'Gas Giant',
    diameterKm: '116,460 km',
    distanceAU: '9.58 AU',
    distanceFromSunAU: 9.58,
    orbitalRadiusScene: 32.0,
    radiusScene: 1.55,
    orbitalPeriod: '29.45 years',
    rotationPeriod: '10h 33m',
    orbitalSpeed: 0.06,
    initialAngle: 4.3,
    tiltDeg: 26.73,
    colorHex: '#D8C59B',
    secondaryHex: '#9D8B66',
    hasRings: true,
    description:
      'Distinguished by its vast, luminous system of water-ice and rocky rings spanning 282,000 kilometers across its equatorial plane.',
  },
  {
    id: 'uranus',
    name: 'Uranus',
    classification: 'Ice Giant',
    diameterKm: '50,724 km',
    distanceAU: '19.22 AU',
    distanceFromSunAU: 19.22,
    orbitalRadiusScene: 39.0,
    radiusScene: 1.05,
    orbitalPeriod: '84.02 years',
    rotationPeriod: '17h 14m (Retrograde)',
    orbitalSpeed: 0.04,
    initialAngle: 2.8,
    tiltDeg: 97.77,
    colorHex: '#9AD2DC',
    secondaryHex: '#568E9B',
    description:
      'An ice giant composed of water, ammonia, and methane ices, rotating almost completely on its side with an axial tilt of 97.77°.',
  },
  {
    id: 'neptune',
    name: 'Neptune',
    classification: 'Ice Giant',
    diameterKm: '49,244 km',
    distanceAU: '30.05 AU',
    distanceFromSunAU: 30.05,
    orbitalRadiusScene: 45.5,
    radiusScene: 1.02,
    orbitalPeriod: '164.8 years',
    rotationPeriod: '16h 06m',
    orbitalSpeed: 0.028,
    initialAngle: 0.35,
    tiltDeg: 28.32,
    colorHex: '#466FC2',
    secondaryHex: '#243C75',
    description:
      'The outermost major planet, swept by supersonic methane winds exceeding 2,000 km/h in the frigid outer Solar System.',
  },
];

export const SEARCHABLE_OBJECTS: SearchableObject[] = [
  {
    id: 'obj-earth',
    name: 'Earth',
    category: 'Planet',
    scaleIndex: 0,
    distance: '0 km (Origin)',
    summary: 'Home world — 12,742 km diameter, nitrogen-oxygen atmosphere, liquid oceans.',
  },
  {
    id: 'obj-moon',
    name: 'The Moon (Luna)',
    category: 'Moon',
    scaleIndex: 1,
    distance: '384,400 km',
    summary: 'Earth’s natural satellite, 3,474.8 km diameter, tidally locked in cislunar orbit.',
  },
  {
    id: 'obj-sun',
    name: 'The Sun (Sol)',
    category: 'Star',
    scaleIndex: 2,
    distance: '1.00 AU',
    summary: 'G2V yellow-white main sequence star containing 99.86% of Solar System mass.',
  },
  ...SOLAR_PLANETS.filter((p) => p.id !== 'earth-solar').map((p) => ({
    id: `obj-${p.id}`,
    name: p.name,
    category: 'Planet' as const,
    scaleIndex: 2,
    planetId: p.id,
    distance: p.distanceAU,
    summary: `${p.classification} — ${p.diameterKm} diameter, ${p.orbitalPeriod} orbit.`,
  })),
  {
    id: 'obj-milky-way',
    name: 'Milky Way Galaxy',
    category: 'Galaxy',
    scaleIndex: 3,
    distance: '26,670 ly to core',
    summary: 'SBbc barred spiral galaxy, 105,700 ly across, 100–400 billion stars.',
  },
  {
    id: 'obj-andromeda',
    name: 'Andromeda Galaxy (M31)',
    category: 'Galaxy',
    scaleIndex: 4,
    distance: '2.537 Million ly',
    summary: 'Largest spiral galaxy in the Local Group, ~152,000 ly across.',
  },
  {
    id: 'obj-triangulum',
    name: 'Triangulum Galaxy (M33)',
    category: 'Galaxy',
    scaleIndex: 4,
    distance: '2.73 Million ly',
    summary: 'Third-largest member of the Local Group, unbarred SA(s)cd spiral.',
  },
  {
    id: 'obj-virgo',
    name: 'Virgo Cluster & Laniakea',
    category: 'Cluster',
    scaleIndex: 5,
    distance: '53.8 Million ly',
    summary: 'Rich cluster of ~2,000 galaxies anchoring the Virgo/Laniakea Supercluster.',
  },
  {
    id: 'obj-cosmic-web',
    name: 'The Cosmic Web',
    category: 'Structure',
    scaleIndex: 6,
    distance: '93 Billion ly Ø',
    summary: 'Large-scale filamentary dark-matter & galaxy network of the observable universe.',
  },
];
