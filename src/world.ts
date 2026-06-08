import { Particle, Genes, Species, NUM_SPECIES } from './types.js';
import { CFG } from './config.js';

export class World {
  particles: Particle[] = [];
  width: number;
  height: number;

  // Spatial grid: cell size = MAX_RANGE
  private gridCols: number;
  private gridRows: number;
  private grid: number[][] = []; // indices into particles array

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.gridCols = Math.ceil(width  / CFG.MAX_RANGE);
    this.gridRows = Math.ceil(height / CFG.MAX_RANGE);
  }

  addParticle(p: Particle) {
    this.particles.push(p);
  }

  rebuildGrid() {
    const n = this.gridCols * this.gridRows;
    this.grid = Array.from({ length: n }, () => []);
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const cell = this.cellIndex(p.x, p.y);
      if (cell >= 0) this.grid[cell].push(i);
    }
  }

  // Returns indices of particles within MAX_RANGE of (x, y)
  getNeighbors(x: number, y: number): number[] {
    const col = Math.floor(x / CFG.MAX_RANGE);
    const row = Math.floor(y / CFG.MAX_RANGE);
    const result: number[] = [];
    for (let dc = -1; dc <= 1; dc++) {
      for (let dr = -1; dr <= 1; dr++) {
        const c = col + dc, r = row + dr;
        if (c < 0 || c >= this.gridCols || r < 0 || r >= this.gridRows) continue;
        const cell = this.grid[c + r * this.gridCols];
        for (const idx of cell) result.push(idx);
      }
    }
    return result;
  }

  private cellIndex(x: number, y: number): number {
    const col = Math.floor(x / CFG.MAX_RANGE);
    const row = Math.floor(y / CFG.MAX_RANGE);
    if (col < 0 || col >= this.gridCols || row < 0 || row >= this.gridRows) return -1;
    return col + row * this.gridCols;
  }

  // Sunlight: energy distributed evenly among producers in each cell
  distributeSunlight() {
    const cs = CFG.SUNLIGHT_CELL_SIZE;
    const cols = Math.ceil(this.width  / cs);
    const rows = Math.ceil(this.height / cs);
    const counts: number[] = new Array(cols * rows).fill(0);

    for (const p of this.particles) {
      if (p.species === Species.Producer && !p.dead) {
        const cell = Math.floor(p.x / cs) + Math.floor(p.y / cs) * cols;
        if (cell >= 0 && cell < counts.length) counts[cell]++;
      }
    }

    for (const p of this.particles) {
      if (p.species === Species.Producer && !p.dead) {
        const cell = Math.floor(p.x / cs) + Math.floor(p.y / cs) * cols;
        if (cell >= 0 && cell < counts.length && counts[cell] > 0) {
          p.energy += CFG.SUNLIGHT_PER_CELL / counts[cell];
        }
      }
    }
  }
}

export function makeParticle(
  x: number, y: number,
  species: Species,
  genes: Genes,
  energy: number,
): Particle {
  return { x, y, vx: 0, vy: 0, energy, species, genes, dead: false };
}

export function defaultGenes(species: Species): Genes {
  // Sensible starting genes: attracted to food, repelled from predators
  const force: [number, number, number, number] = [0, 0, 0, 0];
  if (species === Species.Herbivore) { force[0] = 1; force[2] = -1; }
  if (species === Species.Predator)  { force[1] = 1; }
  if (species === Species.Decomposer){ force[0] = 0.5; force[1] = 0.5; }
  return {
    force,
    reproChance: CFG.REPRO_CHANCE_DEFAULT,
    reproCost: CFG.REPRO_COST_DEFAULT,
  };
}

export function mutate(genes: Genes): Genes {
  const gauss = () => {
    // Box-Muller
    const u = 1 - Math.random(), v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * CFG.MUTATION_SIGMA;
  };
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

  return {
    force: genes.force.map(f =>
      clamp(f + gauss() * 20, CFG.FORCE_MIN, CFG.FORCE_MAX)
    ) as [number, number, number, number],
    reproChance: clamp(genes.reproChance + gauss() * 0.1, CFG.REPRO_CHANCE_MIN, CFG.REPRO_CHANCE_MAX),
    reproCost:   clamp(genes.reproCost   + gauss() * 50,  CFG.REPRO_COST_MIN,   CFG.REPRO_COST_MAX),
  };
}
