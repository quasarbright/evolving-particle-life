export const CFG = {
  // World
  WIDTH:  1200,
  HEIGHT: 800,

  // Physics
  MIN_RANGE:  15,   // universal repulsion below this
  MAX_RANGE:  80,   // no force beyond this
  FRICTION:   0.85, // velocity damping per tick
  REPULSION:  1.2,  // strength of universal close-range repulsion

  // Energy
  SUNLIGHT_PER_CELL:  0.08, // energy distributed per tick per sunlight cell
  SUNLIGHT_CELL_SIZE: 80,   // spatial resolution of sunlight grid
  METABOLISM_BASE:    0.002,// energy lost per tick per unit of total |force|
  MOVE_COST:          0.001,// energy lost per unit of |acceleration| applied
  EAT_RANGE:          14,   // must be within MIN_RANGE to eat

  // Reproduction defaults (genes can vary around these)
  REPRO_COST_DEFAULT: 8,
  REPRO_CHANCE_DEFAULT: 0.002,
  MUTATION_SIGMA: 0.05,

  // Population
  MAX_POPULATION: 600,
  INITIAL_COUNTS: { 0: 80, 1: 60, 2: 30, 3: 30 }, // per species

  // Rendering
  BASE_RADIUS: 10,

  // Gene ranges (clamped after mutation)
  FORCE_MIN: -3,
  FORCE_MAX:  3,
  REPRO_CHANCE_MIN: 0.0001,
  REPRO_CHANCE_MAX: 0.02,
  REPRO_COST_MIN:   3,
  REPRO_COST_MAX:   20,
} as const;

// Who can eat whom: PREY[predator] = set of prey species
export const PREY: Record<number, number[]> = {
  0: [],           // Producer eats nothing
  1: [0],          // Herbivore eats Producer
  2: [1],          // Predator eats Herbivore
  3: [],           // Decomposer eats only corpses (handled separately)
};
