import { World, makeParticle, mutate } from './world.js';
import { CFG, PREY } from './config.js';
import { DECOMPOSER } from './types.js';

export function stepEating(world: World) {
  world.rebuildGrid();
  const ps = world.particles;
  const eaten = new Set<number>();

  for (let i = 0; i < ps.length; i++) {
    const a = ps[i];
    if (a.dead || eaten.has(i)) continue;

    const preySpecies = PREY[a.species];
    const neighbors = world.getNeighbors(a.x, a.y);

    for (const j of neighbors) {
      if (i === j || eaten.has(j)) continue;
      const b = ps[j];

      const dx = b.x - a.x, dy = b.y - a.y;
      const dist2 = dx * dx + dy * dy;
      if (dist2 > CFG.EAT_RANGE * CFG.EAT_RANGE) continue;

      // Living prey — consumed entirely, no corpse
      if (!b.dead && preySpecies.includes(b.species)) {
        a.energy += b.energy;
        eaten.add(j);
        break;
      }

      // Starvation corpse of prey species, or any corpse for decomposers
      if (b.dead && (preySpecies.includes(b.species) || a.species === DECOMPOSER)) {
        a.energy += b.energy;
        eaten.add(j);
        break;
      }
    }
  }

  // Only remove fully consumed corpses
  world.particles = ps.filter((_, i) => !eaten.has(i));
}

export function stepReproduction(world: World, dt = 1) {
  if (world.particles.length >= CFG.MAX_POPULATION) return;

  const toAdd = [];
  for (const p of world.particles) {
    if (p.dead) continue;
    if (p.energy <= p.genes.reproCost) continue;
    if (Math.random() > p.genes.reproChance * dt) continue;
    if (world.particles.length + toAdd.length >= CFG.MAX_POPULATION) break;

    p.energy -= p.genes.reproCost;

    const offsetAngle = Math.random() * Math.PI * 2;
    const child = makeParticle(
      p.x + Math.cos(offsetAngle) * CFG.MIN_RANGE,
      p.y + Math.sin(offsetAngle) * CFG.MIN_RANGE,
      p.species,
      mutate(p.genes),
      p.genes.reproCost,
    );
    toAdd.push(child);
  }

  for (const c of toAdd) world.addParticle(c);
}

export function stepDeath(world: World, dt = 1) {
  for (const p of world.particles) {
    if (p.dead) {
      p.deadTicks += dt;
    } else {
      p.age++;
      if (p.energy <= 0) {
        p.dead = true;
        p.energy = 0;
      }
    }
  }
  world.particles = world.particles.filter(p => !p.dead || p.deadTicks <= CFG.CORPSE_DECAY_TICKS);
}
