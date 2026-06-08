import { Particle } from './types.js';
import { CFG } from './config.js';

const SPECIES_COLORS: [number, number, number][] = [
  [80,  200, 80],  // Producer  — green
  [160, 100, 50],  // Herbivore — brown
  [220, 60,  60],  // Predator  — red
];

const MAX_ENERGY_DISPLAY = 30; // energy value that maps to full opacity

function shapeRadius(
  theta: number, n: number,
  altGene: number, twist: number, sharpness: number, bumpAmp: number,
): number {
  const INNER = 0.22;
  const c  = Math.cos(n * theta / 2);
  const c2 = c * c;
  const mainLobe  = Math.pow(c2, sharpness / 2);
  const altMod    = mainLobe * (1 + altGene * 0.6 * c);
  const twistBulge = twist * Math.sin(n * theta / 2);
  const bump      = bumpAmp * Math.cos(18 * theta);
  return Math.max(0.05, INNER + (1 - INNER) * altMod + twistBulge + bump);
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  width: number,
  height: number,
) {
  ctx.clearRect(0, 0, width, height);

  for (const p of particles) {
    const [r, g, b] = SPECIES_COLORS[p.species];

    // Opacity: living particles scale with energy; corpses fixed at 0.4
    const opacity = p.dead
      ? 0.4
      : Math.min(1, Math.max(0.1, p.energy / MAX_ENERGY_DISPLAY));

    const n         = 2 + Math.round(p.genes.reproChance / CFG.REPRO_CHANCE_MAX * 5);
    const altGene   = p.genes.force[0] / CFG.FORCE_MAX;
    const twist     = (p.genes.force[1] / CFG.FORCE_MAX) * 0.45;
    const sharpGene = p.genes.force[2] / CFG.FORCE_MAX;
    const sharpness = 1 + ((sharpGene + 1) / 2) * 5;
    // reproCost mapped to bumpiness (higher cost = more textured)
    const bumpAmp   = ((p.genes.reproCost - CFG.REPRO_COST_MIN) / (CFG.REPRO_COST_MAX - CFG.REPRO_COST_MIN)) * 0.18;

    const N = 60; // fewer segments for perf
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const theta = (i / N) * Math.PI * 2;
      const radius = CFG.BASE_RADIUS * shapeRadius(theta, n, altGene, twist, sharpness, bumpAmp);
      const px = p.x + radius * Math.cos(theta);
      const py = p.y + radius * Math.sin(theta);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();

    if (p.dead) {
      ctx.strokeStyle = `rgba(${r},${g},${b},0.5)`;
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      ctx.fillStyle   = `rgba(${r},${g},${b},${opacity.toFixed(2)})`;
      ctx.strokeStyle = `rgba(${Math.min(255,r+50)},${Math.min(255,g+50)},${Math.min(255,b+50)},${(opacity*0.6).toFixed(2)})`;
      ctx.lineWidth = 0.8;
      ctx.fill();
      ctx.stroke();
    }
  }
}

export function renderHUD(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  tick: number,
) {
  const alive  = [0, 0, 0];
  const dead   = [0, 0, 0];
  for (const p of particles) {
    if (p.dead) dead[p.species]++;
    else        alive[p.species]++;
  }

  const labels = ['Producer', 'Herbivore', 'Predator'];
  const colors = ['#50c850', '#a06432', '#dc3c3c'];

  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(8, 8, 210, 76);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#999';
  ctx.fillText(`tick ${tick}   ${particles.length} particles`, 14, 24);
  labels.forEach((label, i) => {
    ctx.fillStyle = colors[i];
    ctx.fillText(`${label}: ${alive[i]} + ${dead[i]}`, 14, 40 + i * 14);
  });
}
