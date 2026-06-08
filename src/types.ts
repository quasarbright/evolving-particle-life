export const enum Species {
  Producer   = 0,
  Herbivore  = 1,
  Predator   = 2,
  Decomposer = 3,
}

export const NUM_SPECIES = 4;

export interface Genes {
  force: [number, number, number, number]; // attraction to each species
  reproChance: number;                      // 0..1, also encodes lobe count visually
  reproCost: number;                        // energy spent on one reproduction
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  energy: number;
  species: Species;
  genes: Genes;
  dead: boolean; // corpse waiting to be eaten by decomposer
}
