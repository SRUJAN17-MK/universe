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

export interface LocalGroupGalaxyData {
  id: string;
  name: string;
  designation: string;
  classification: string;
  diameterLy: string;
  distanceFromEarth: string;
  estimatedStars: string;
  totalMass: string;
  description: string;
}

export interface SearchableObject {
  id: string;
  name: string;
  category: 'Planet' | 'Star' | 'Moon' | 'Galaxy' | 'Cluster' | 'Structure';
  scaleIndex: number;
  planetId?: string;
  galaxyId?: string;
  distance: string;
  summary: string;
}

export const COSMIC_SCALES: CosmicScaleInfo[] = [
  {
    index: 0,
    id: 'earth',
    name: 'Earth',
    subtitle: 'Planetary & Cislunar Horizon',
    scaleSpan: '12,742 km Ø',
    logMeters: '10⁷ m',
    classification: 'Terrestrial Ocean World',
    description:
      'Starting at Earth reveals the thin Rayleigh-scattered atmosphere, tropospheric cloud systems, continental shelves, and the Moon orbiting at 384,400 km.',
    metrics: [
      { label: 'Mean Diameter', value: '12,742 km' },
      { label: 'Distance from Sun', value: '1.00 AU (149.6M km)' },
      { label: 'Rotation Period', value: '23h 56m 04s' },
      { label: 'Lunar Distance', value: '384,400 km' },
    ],
    features: [
      'Nitrogen-oxygen atmosphere (78% N₂, 21% O₂)',
      'Liquid water hydrosphere covering 71% of surface',
      'Tidally locked Moon stabilizing axial tilt',
    ],
    scientificNote:
      'Natural Earth surface, clouds, night lights, and Moon textures sourced from NASA/Three.js public-domain planetary maps with procedural fallback.',
  },
  {
    index: 1,
    id: 'solar-system',
    name: 'Solar System',
    subtitle: 'Heliocentric Planetary Plane',
    scaleSpan: '~60 AU (9 Billion km)',
    logMeters: '10¹²·⁹ m',
    classification: 'G2V Stellar System',
    description:
      'Eight major planets orbit the Sun along the ecliptic plane: four rocky terrestrial worlds inside the frost line, and four gas and ice giants beyond.',
    metrics: [
      { label: 'Host Star', value: 'Sol (G2V Main Sequence)' },
      { label: 'Solar Mass', value: '1.989 × 10³⁰ kg' },
      { label: 'Heliopause Radius', value: '~120 AU' },
      { label: 'System Age', value: '4.603 Billion yr' },
    ],
    features: [
      'Inner rocky worlds: Mercury, Venus, Earth, Mars',
      'Outer giants: Jupiter, Saturn, Uranus, Neptune',
      'Click any planet in 3D or below to inspect its telemetry',
    ],
    scientificNote:
      'Planetary radii and orbital spacing use logarithmic compression so all eight orbits remain visible simultaneously.',
  },
  {
    index: 2,
    id: 'oort-cloud',
    name: 'Oort Cloud',
    subtitle: 'Outer Cometary Reservoir',
    scaleSpan: '~2 Light-Years Ø (100,000 AU)',
    logMeters: '10¹⁶ m',
    classification: 'Spherical Icy Planetesimal Shell',
    description:
      'A vast theoretical spherical shell of trillions of icy planetesimals surrounding the Solar System at the outer edge of the Sun’s gravitational Hill sphere.',
    metrics: [
      { label: 'Inner Boundary', value: '~2,000 AU' },
      { label: 'Outer Boundary', value: '~100,000 AU (~1.58 ly)' },
      { label: 'Composition', value: 'Water, Ammonia & Methane Ice' },
      { label: 'Estimated Bodies', value: 'Trillions (>1 km)' },
    ],
    features: [
      'Source of long-period comets perturbed by galactic tides',
      'Marks the gravitational boundary of the Solar System',
      'Inner Hills cloud disk transitioning to outer spherical shell',
    ],
    scientificNote:
      'Illustrative spherical distribution representing the theoretical Oort Cloud cometary reservoir.',
  },
  {
    index: 3,
    id: 'local-interstellar-cloud',
    name: 'Local Interstellar Cloud',
    subtitle: 'The Local Fluff',
    scaleSpan: '~30 Light-Years Ø',
    logMeters: '10¹⁷·⁵ m',
    classification: 'Warm Ionized Interstellar Cloud',
    description:
      'Our Solar System is currently passing through a 30-light-year-wide wispy cloud of partially ionized hydrogen and helium alongside Alpha Centauri and Sirius.',
    metrics: [
      { label: 'Cloud Diameter', value: '~30 Light-Years' },
      { label: 'Gas Temperature', value: '~7,000 K (low density)' },
      { label: 'Atom Density', value: '~0.3 atoms / cm³' },
      { label: 'Nearest Star', value: 'Proxima Centauri (4.24 ly)' },
    ],
    features: [
      'Heliosphere shields planets from interstellar plasma',
      'Contains Sol, Alpha Centauri, Epsilon Eridani, Vega',
      'Solar System will exit the cloud in ~10,000–20,000 years',
    ],
    scientificNote:
      'Illustrative interstellar gas cloud and nearby stellar neighborhood around Sol.',
  },
  {
    index: 4,
    id: 'local-bubble',
    name: 'Local Bubble',
    subtitle: 'Supernova-Carved Cavity',
    scaleSpan: '~300 Light-Years Ø',
    logMeters: '10¹⁸·⁵ m',
    classification: 'Hot Low-Density ISM Cavity',
    description:
      'A 300-light-year-wide peanut-shaped cavity in the interstellar medium carved out by ~15–20 supernovae over the past 10–20 million years.',
    metrics: [
      { label: 'Cavity Span', value: '~300–1,000 ly' },
      { label: 'Interior Plasma Temp', value: '~1 Million K' },
      { label: 'Interior Density', value: '~0.005 atoms / cm³' },
      { label: 'Origin', value: '14–20 Core-Collapse Supernovae' },
    ],
    features: [
      'Surrounded by dense, cold star-forming molecular shells',
      'Hosts Sco-Cen, Taurus, and Chamaeleon star-forming regions',
      'Emits soft diffuse X-rays from hot ionized gas',
    ],
    scientificNote:
      'Illustrative 3D cavity showing the rarefied Local Bubble surrounded by dense molecular cloud walls.',
  },
  {
    index: 5,
    id: 'orion-arm',
    name: 'Orion Arm',
    subtitle: 'Orion–Cygnus Spiral Spur',
    scaleSpan: '~10,000 Light-Years',
    logMeters: '10²⁰ m',
    classification: 'Minor Galactic Spiral Spur',
    description:
      'A 3,500-light-year-wide spiral arm segment nestled between the Sagittarius and Perseus arms, home to the Orion Nebula, Betelgeuse, and our Solar System.',
    metrics: [
      { label: 'Arm Width', value: '~3,500 ly' },
      { label: 'Arm Length', value: '~10,000+ ly' },
      { label: 'Inner Neighbor', value: 'Carina–Sagittarius Arm' },
      { label: 'Outer Neighbor', value: 'Perseus Arm' },
    ],
    features: [
      'Rich in young OB star associations and H-II nebulae',
      'Contains the Orion Molecular Cloud Complex (M42)',
      'Sol orbits near the inner edge of the Orion Spur',
    ],
    scientificNote:
      'Illustrative spiral-spur segment highlighting stellar nurseries and dust lanes around Sol.',
  },
  {
    index: 6,
    id: 'milky-way',
    name: 'Milky Way Galaxy',
    subtitle: 'Galactic Disk & Barred Core',
    scaleSpan: '105,700 Light-Years Ø',
    logMeters: '10²¹ m',
    classification: 'Barred Spiral Galaxy (SBbc)',
    description:
      'Our Solar System resides 26,670 light-years from the Galactic Center, completing one orbit every ~230 million years amidst 100 to 400 billion stars.',
    metrics: [
      { label: 'Disk Diameter', value: '105,700 ly' },
      { label: 'Estimated Stars', value: '100–400 Billion' },
      { label: 'Galactocentric Dist', value: '26,670 ly' },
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
    index: 7,
    id: 'local-group',
    name: 'Local Group',
    subtitle: 'Intergalactic Neighborhood',
    scaleSpan: '10 Million Light-Years Ø',
    logMeters: '10²³ m',
    classification: 'Gravitationally Bound Galaxy Group',
    description:
      'The Milky Way and Andromeda (M31) anchor a dumbbell-shaped group of 80+ galaxies including Triangulum (M33) and the Magellanic Clouds.',
    metrics: [
      { label: 'Group Diameter', value: '~10 Million ly' },
      { label: 'Member Galaxies', value: '80+ (mostly dwarfs)' },
      { label: 'Andromeda Distance', value: '2.537 Million ly' },
      { label: 'Approach Velocity', value: '~110 km/s' },
    ],
    features: [
      'Milky Way & Andromeda (M31) binary mass anchors',
      'Triangulum Galaxy (M33) third-largest member',
      'Click any galaxy in 3D or below for detailed telemetry',
    ],
    scientificNote:
      'Relative 3D positions of major Local Group members with scaled galactic disks for clarity.',
  },
  {
    index: 8,
    id: 'virgo-supercluster',
    name: 'Virgo Supercluster',
    subtitle: 'Local Supercluster Complex',
    scaleSpan: '110 Million Light-Years Ø',
    logMeters: '10²⁴ m',
    classification: 'Flattened Supercluster',
    description:
      'A vast flattened assembly of at least 100 galaxy groups and clusters centered on the massive Virgo Cluster (M87), with the Local Group residing on its outer periphery.',
    metrics: [
      { label: 'Diameter', value: '~110 Million ly' },
      { label: 'Virgo Cluster Dist', value: '53.8 Million ly' },
      { label: 'Galaxy Groups', value: '~100+ Clusters & Groups' },
      { label: 'Total Mass', value: '~1.48 × 10¹⁵ M☉' },
    ],
    features: [
      'Dominated by the Virgo Cluster containing ~2,000 galaxies',
      'Includes M87 giant elliptical and its supermassive black hole',
      'Connected to surrounding clusters by galaxy bridges',
    ],
    scientificNote:
      'Illustrative supercluster distribution centered on the Virgo Cluster core.',
  },
  {
    index: 9,
    id: 'laniakea-supercluster',
    name: 'Laniakea Supercluster',
    subtitle: 'Immeasurable Heaven Watershed',
    scaleSpan: '520 Million Light-Years Ø',
    logMeters: '10²⁴·⁷ m',
    classification: 'Gravitational Supercluster Basin',
    description:
      'Defined by cosmic velocity flows, Laniakea encompasses 100,000 galaxies—including the Virgo Supercluster—all streaming inward toward the Great Attractor.',
    metrics: [
      { label: 'Basin Span', value: '~520 Million ly' },
      { label: 'Estimated Galaxies', value: '~100,000' },
      { label: 'Gravitational Core', value: 'Great Attractor (Norma)' },
      { label: 'Total Mass', value: '~10¹⁷ M☉' },
    ],
    features: [
      'Curved peculiar-velocity streamlines converging on Great Attractor',
      'Encompasses Virgo, Hydra–Centaurus, and Pavo–Indus lobes',
      'Bordered by neighboring Shapley and Perseus–Pisces basins',
    ],
    scientificNote:
      'Illustrative gravitational watershed inspired by Tully et al. (2014) cosmic flow mapping.',
  },
  {
    index: 10,
    id: 'observable-universe',
    name: 'Observable Universe',
    subtitle: 'Cosmic Web & Particle Horizon',
    scaleSpan: '93 Billion Light-Years Ø',
    logMeters: '10²⁶·⁹ m',
    classification: 'Large-Scale Filamentary Cosmic Web',
    description:
      'The spherical region of space from which light has had time to reach Earth since the Big Bang 13.79 billion years ago, revealing a vast web of dark-matter filaments and voids.',
    metrics: [
      { label: 'Comoving Diameter', value: '93 Billion ly' },
      { label: 'Age of Universe', value: '13.79 Billion yr' },
      { label: 'Estimated Galaxies', value: '~2 Trillion' },
      { label: 'Horizon Boundary', value: 'CMB Last Scattering' },
    ],
    features: [
      'Interconnected galaxy filaments spanning 150–300 Mly',
      'Supercluster nodes separated by vast cosmic voids',
      'Bounded by the Cosmic Microwave Background horizon',
    ],
    scientificNote:
      'Illustrative ΛCDM-inspired cosmic web enclosed within our observable particle horizon.',
  },
  {
    index: 11,
    id: 'universe',
    name: 'The Universe',
    subtitle: 'Beyond the Particle Horizon',
    scaleSpan: 'Unknown / Potentially Infinite',
    logMeters: '> 10²⁷ m',
    classification: 'Spacetime Continuum',
    description:
      'Our 93-billion-light-year Observable Universe is a finite bubble of light within a vastly larger—and potentially infinite—cosmos whose full extent lies beyond our causal horizon.',
    metrics: [
      { label: 'Spatial Curvature', value: 'Flat (Ωₖ ≈ 0.000 ± 0.005)' },
      { label: 'Minimum Extent', value: '> 250× Observable Volume' },
      { label: 'Energy Density', value: '68.5% Dark Energy · 26.5% DM' },
      { label: 'Baryonic Matter', value: '~4.9%' },
    ],
    features: [
      'Cosmic inflation implies space extends far beyond the horizon',
      'Accelerating expansion driven by dark energy (Λ)',
      'Observable Hubble sphere shown embedded in the greater cosmos',
    ],
    scientificNote:
      'Conceptual visualization of our finite Observable Horizon suspended within the greater Universe beyond.',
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

export const LOCAL_GROUP_GALAXIES: LocalGroupGalaxyData[] = [
  {
    id: 'milky-way',
    name: 'Milky Way',
    designation: 'Local Group Primary',
    classification: 'Barred Spiral (SBbc)',
    diameterLy: '105,700 ly',
    distanceFromEarth: '26,670 ly (to Core)',
    estimatedStars: '100–400 Billion',
    totalMass: '~1.5 × 10¹² M☉',
    description:
      'Our home galaxy and the second-largest member of the Local Group. A central stellar bar feeds four major spiral arms, surrounded by a vast dark-matter halo and over 150 globular clusters.',
  },
  {
    id: 'andromeda',
    name: 'Andromeda',
    designation: 'M31 / NGC 224',
    classification: 'Spiral Galaxy (SA(s)b)',
    diameterLy: '152,000 ly',
    distanceFromEarth: '2.537 Million ly',
    estimatedStars: '~1 Trillion',
    totalMass: '~1.5 × 10¹² M☉',
    description:
      'The largest galaxy in the Local Group, containing roughly twice as many stars as the Milky Way. Approaching us at ~110 km/s, it will merge with the Milky Way in ~4.5 billion years.',
  },
  {
    id: 'triangulum',
    name: 'Triangulum',
    designation: 'M33 / NGC 598',
    classification: 'Unbarred Spiral (SA(s)cd)',
    diameterLy: '61,100 ly',
    distanceFromEarth: '2.73 Million ly',
    estimatedStars: '~40 Billion',
    totalMass: '~5 × 10¹⁰ M☉',
    description:
      'The third-largest member of the Local Group and likely a gravitationally bound companion to Andromeda. It exhibits rapid star formation in prominent H-II nebulae like NGC 604.',
  },
  {
    id: 'lmc',
    name: 'Large Magellanic Cloud',
    designation: 'LMC / PGC 17223',
    classification: 'Magellanic Spiral (SB(s)m)',
    diameterLy: '32,200 ly',
    distanceFromEarth: '163,000 ly',
    estimatedStars: '~30 Billion',
    totalMass: '~1.38 × 10¹¹ M☉',
    description:
      'The brightest satellite galaxy of the Milky Way, home to the Tarantula Nebula—the most active starburst region in the entire Local Group.',
  },
  {
    id: 'smc',
    name: 'Small Magellanic Cloud',
    designation: 'SMC / NGC 292',
    classification: 'Dwarf Irregular (dIrr)',
    diameterLy: '18,900 ly',
    distanceFromEarth: '200,000 ly',
    estimatedStars: '~3 Billion',
    totalMass: '~6.5 × 10⁹ M☉',
    description:
      'A metal-poor dwarf irregular galaxy gravitationally paired with the LMC. Tidal interactions with the Milky Way have drawn a long Magellanic Stream of hydrogen gas.',
  },
  {
    id: 'ngc-6822',
    name: "Barnard's Galaxy",
    designation: 'NGC 6822 / IC 4895',
    classification: 'Barred Dwarf Irregular (IB(s)m)',
    diameterLy: '7,000 ly',
    distanceFromEarth: '1.63 Million ly',
    estimatedStars: '~10 Million',
    totalMass: '~1 × 10⁹ M☉',
    description:
      'An isolated dwarf irregular galaxy not bound to either the Milky Way or Andromeda, rich in young blue stars and emission nebulae.',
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
    scaleIndex: 0,
    distance: '384,400 km',
    summary: 'Earth’s natural satellite, 3,474.8 km diameter, tidally locked in cislunar orbit.',
  },
  {
    id: 'obj-sun',
    name: 'The Sun (Sol)',
    category: 'Star',
    scaleIndex: 1,
    distance: '1.00 AU',
    summary: 'G2V yellow-white main sequence star containing 99.86% of Solar System mass.',
  },
  ...SOLAR_PLANETS.filter((p) => p.id !== 'earth-solar').map((p) => ({
    id: `obj-${p.id}`,
    name: p.name,
    category: 'Planet' as const,
    scaleIndex: 1,
    planetId: p.id,
    distance: p.distanceAU,
    summary: `${p.classification} — ${p.diameterKm} diameter, ${p.orbitalPeriod} orbit.`,
  })),
  {
    id: 'obj-oort-cloud',
    name: 'Oort Cloud',
    category: 'Structure',
    scaleIndex: 2,
    distance: '2,000–100,000 AU',
    summary: 'Spherical shell of icy planetesimals and long-period comets.',
  },
  {
    id: 'obj-local-cloud',
    name: 'Local Interstellar Cloud',
    category: 'Structure',
    scaleIndex: 3,
    distance: '~30 ly Ø',
    summary: 'Warm ionized hydrogen-helium cloud currently enveloping the Solar System.',
  },
  {
    id: 'obj-local-bubble',
    name: 'Local Bubble',
    category: 'Structure',
    scaleIndex: 4,
    distance: '~300 ly Ø',
    summary: 'Supernova-carved hot low-density cavity in the Milky Way ISM.',
  },
  {
    id: 'obj-orion-arm',
    name: 'Orion Arm',
    category: 'Structure',
    scaleIndex: 5,
    distance: '~3,500 ly wide',
    summary: 'Minor spiral spur hosting Sol, Orion Nebula (M42), and Betelgeuse.',
  },
  {
    id: 'obj-milky-way',
    name: 'Milky Way Galaxy',
    category: 'Galaxy',
    scaleIndex: 6,
    distance: '26,670 ly to core',
    summary: 'SBbc barred spiral galaxy, 105,700 ly across, 100–400 billion stars.',
  },
  {
    id: 'obj-andromeda',
    name: 'Andromeda Galaxy (M31)',
    category: 'Galaxy',
    scaleIndex: 7,
    galaxyId: 'andromeda',
    distance: '2.537 Million ly',
    summary: 'Largest spiral galaxy in the Local Group, ~152,000 ly across.',
  },
  {
    id: 'obj-triangulum',
    name: 'Triangulum Galaxy (M33)',
    category: 'Galaxy',
    scaleIndex: 7,
    galaxyId: 'triangulum',
    distance: '2.73 Million ly',
    summary: 'Third-largest member of the Local Group, unbarred SA(s)cd spiral.',
  },
  {
    id: 'obj-lmc',
    name: 'Large Magellanic Cloud (LMC)',
    category: 'Galaxy',
    scaleIndex: 7,
    galaxyId: 'lmc',
    distance: '163,000 ly',
    summary: 'Brightest Milky Way satellite galaxy, home to the Tarantula Nebula.',
  },
  {
    id: 'obj-smc',
    name: 'Small Magellanic Cloud (SMC)',
    category: 'Galaxy',
    scaleIndex: 7,
    galaxyId: 'smc',
    distance: '200,000 ly',
    summary: 'Dwarf irregular satellite galaxy tidally linked to the LMC.',
  },
  {
    id: 'obj-virgo',
    name: 'Virgo Supercluster',
    category: 'Cluster',
    scaleIndex: 8,
    distance: '53.8 Million ly',
    summary: 'Flattened supercluster of 100+ galaxy groups anchored by the Virgo Cluster.',
  },
  {
    id: 'obj-laniakea',
    name: 'Laniakea Supercluster',
    category: 'Cluster',
    scaleIndex: 9,
    distance: '~520 Million ly Ø',
    summary: 'Gravitational watershed of ~100,000 galaxies flowing toward the Great Attractor.',
  },
  {
    id: 'obj-observable',
    name: 'Observable Universe',
    category: 'Structure',
    scaleIndex: 10,
    distance: '93 Billion ly Ø',
    summary: 'Large-scale cosmic web of filaments and voids bounded by the CMB horizon.',
  },
  {
    id: 'obj-universe',
    name: 'The Universe',
    category: 'Structure',
    scaleIndex: 11,
    distance: 'Beyond Horizon',
    summary: 'The greater spacetime continuum extending beyond our observable horizon.',
  },
];
