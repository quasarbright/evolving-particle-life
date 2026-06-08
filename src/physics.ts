import { World } from './world.js';
import { CFG } from './config.js';

export function stepPhysics(world: World, dt = 1) {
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
    a.energy -= accelMag * CFG.MOVE_COST * dt;

    // Wall repulsion
    const wm = CFG.WALL_MARGIN, ws = CFG.WALL_STRENGTH;
    if (a.x < wm)                ax += ws * (1 - a.x / wm);
    if (a.x > world.width - wm)  ax -= ws * (1 - (world.width  - a.x) / wm);
    if (a.y < wm)                ay += ws * (1 - a.y / wm);
    if (a.y > world.height - wm) ay -= ws * (1 - (world.height - a.y) / wm);

    a.vx = (a.vx + ax * dt) * CFG.FRICTION;
    a.vy = (a.vy + ay * dt) * CFG.FRICTION;

    // Speed cap
    const speed = Math.sqrt(a.vx * a.vx + a.vy * a.vy);
    if (speed > CFG.MAX_SPEED) {
      a.vx = a.vx / speed * CFG.MAX_SPEED;
      a.vy = a.vy / speed * CFG.MAX_SPEED;
    }

    a.x += a.vx * dt;
    a.y += a.vy * dt;
    // Hard clamp as fallback
    a.x = Math.max(0, Math.min(world.width,  a.x));
    a.y = Math.max(0, Math.min(world.height, a.y));

    // Metabolic cost: flat base + force-dependent ("muscles")
    const totalForce = a.genes.force.reduce((s, f) => s + Math.abs(f), 0);
    a.energy -= (CFG.METABOLISM_FLAT + totalForce * CFG.METABOLISM_BASE) * dt;
  }
}
