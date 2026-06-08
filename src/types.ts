export const PRODUCER  = 0;
export const HERBIVORE = 1;
export const PREDATOR  = 2;

export const NUM_SPECIES = 3;

export interface Genes {
  force: [number, number, number]; // attraction to Producer, Herbivore, Predator
  reproChance: number;
  reproCost: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  energy: number;
  species: number;
  genes: Genes;
  dead: boolean;
  age: number;
  deadTicks: number;
}
