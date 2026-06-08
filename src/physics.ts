import { World } from './world.js';
import { CFG } from './config.js';
import { Species } from './types.js';

export function stepPhysics(world: World) {
  world.rebuildGrid();
  const ps = world.particles;

  for (let i = 0; i < ps.length; i++) {
    const a = ps[i];
    if (a.dead) continue;

    let ax = 0, ay = 0;
    const neighbors = world.getNeighbors(a.x, a.y);

    for (const j of neighbors) {
      if (i === j) continue;
      const b = ps[j];

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 0.001 || dist > CFG.MAX_RANGE) continue;

      const nx = dx / dist, ny = dy / dist;

      if (dist < CFG.MIN_RANGE) {
        // Universal repulsion — same for all, dead or alive
        const strength = CFG.REPULSION * (1 - dist / CFG.MIN_RANGE);
        ax -= nx * strength;
        ay -= ny * strength;
      } else if (!b.dead) {
        // Gene-driven attraction/repulsion to living particles only
        const t = (dist - CFG.MIN_RANGE) / (CFG.MAX_RANGE - CFG.MIN_RANGE);
        // Force profile: ramps up from 0 at MIN_RANGE, peaks at 0.3, fades to 0
        const falloff = t < 0.3
          ? t / 0.3
          : 1 - (t - 0.3) / 0.7;
        const strength = a.genes.force[b.species as number] * falloff;
        ax += nx * strength;
        ay += ny * strength;
      }
    }

    // Apply acceleration, cost energy proportional to |accel|
    const accelMag = Math.sqrt(ax * ax + ay * ay);
    a.energy -= accelMag * CFG.MOVE_COST;

    a.vx = (a.vx + ax) * CFG.FRICTION;
    a.vy = (a.vy + ay) * CFG.FRICTION;

    // Bounce off walls
    a.x += a.vx;
    a.y += a.vy;
    if (a.x < 0)            { a.x = 0;            a.vx *= -0.5; }
    if (a.x > world.width)  { a.x = world.width;  a.vx *= -0.5; }
    if (a.y < 0)            { a.y = 0;             a.vy *= -0.5; }
    if (a.y > world.height) { a.y = world.height;  a.vy *= -0.5; }

    // Metabolic cost: sum of |force| values ("muscles")
    const totalForce = a.genes.force.reduce((s, f) => s + Math.abs(f), 0);
    a.energy -= totalForce * CFG.METABOLISM_BASE;
  }
}
