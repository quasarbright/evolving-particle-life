const WIDTH  = window.innerWidth;
const HEIGHT = window.innerHeight;

const AREA     = WIDTH * HEIGHT;
const REF_AREA = 1600 * 1050; // baseline everything was tuned against

export const CFG = {
  WIDTH,
  HEIGHT,

  // Physics
  MIN_RANGE:   15,
  MAX_RANGE:   80,
  FRICTION:    0.85,
  REPULSION:   1.2,
  MAX_SPEED:   4.0,
  WALL_MARGIN: 40,
  WALL_STRENGTH: 3.0,

  // Energy
  SUNLIGHT_PER_CELL:  0.08,
  SUNLIGHT_CELL_SIZE: 80,
  METABOLISM_FLAT:    0.02,
  METABOLISM_BASE:    0.001,
  MOVE_COST:          0.001,
  EAT_RANGE:          14,

  // Reproduction
  REPRO_COST_DEFAULT:   8,
  REPRO_CHANCE_DEFAULT: 0.002,
  MUTATION_SIGMA:       0.05,

  // Population — scale linearly with area
  MAX_POPULATION: Math.round(1000 * AREA / REF_AREA),
  INITIAL_COUNTS: {
    0: Math.round(180 * AREA / REF_AREA),
    1: Math.round(180 * AREA / REF_AREA),
    2: Math.round( 18 * AREA / REF_AREA),
    3: 0,
  },
  CORPSE_DECAY_TICKS: 100,

  // Rendering — scale with sqrt(area) so creatures stay proportional
  BASE_RADIUS: Math.round(7 * Math.sqrt(AREA / REF_AREA)),

  // Gene ranges
  FORCE_MIN: -3,
  FORCE_MAX:  3,
  REPRO_CHANCE_MIN: 0.0001,
  REPRO_CHANCE_MAX: 0.02,
  REPRO_COST_MIN:   3,
  REPRO_COST_MAX:   20,
};

// Who can eat whom: PREY[species] = list of prey species
export const PREY: Record<number, number[]> = {
  0: [],
  1: [0],
  2: [1],
  3: [],
};
