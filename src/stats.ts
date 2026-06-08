import { Particle, NUM_SPECIES } from './types.js';
import { CFG } from './config.js';

export interface TickSnapshot {
  tick: number;
  counts: [number, number, number]; // alive per species
}

export interface SpeciesStats {
  count: number;
  avgEnergy: number;
  avgForce: [number, number, number];
  avgReproChance: number;
  avgReproCost: number;
}

const HISTORY_TICKS = 1000;

export class Stats {
  history: TickSnapshot[] = [];

  record(tick: number, particles: Particle[]) {
    const counts: [number, number, number] = [0, 0, 0];
    for (const p of particles) {
      if (!p.dead) counts[p.species]++;
    }
    this.history.push({ tick, counts });
    // Drop oldest entries so window covers at most HISTORY_TICKS ticks
    while (this.history.length > 1 && tick - this.history[0].tick > HISTORY_TICKS) {
      this.history.shift();
    }
  }

  computeSpeciesStats(particles: Particle[]): (SpeciesStats | null)[] {
    const buckets: Particle[][] = Array.from({ length: NUM_SPECIES }, () => []);
    for (const p of particles) {
      if (!p.dead) buckets[p.species].push(p);
    }
    return buckets.map(group => {
      if (group.length === 0) return null;
      const n = group.length;
      const avgForce: [number, number, number] = [0, 0, 0];
      let avgEnergy = 0, avgReproChance = 0, avgReproCost = 0;
      for (const p of group) {
        avgEnergy      += p.energy;
        avgReproChance += p.genes.reproChance;
        avgReproCost   += p.genes.reproCost;
        for (let i = 0; i < NUM_SPECIES; i++) avgForce[i] += p.genes.force[i];
      }
      return {
        count: n,
        avgEnergy:      avgEnergy / n,
        avgForce:       avgForce.map(f => f / n) as [number, number, number],
        avgReproChance: avgReproChance / n,
        avgReproCost:   avgReproCost / n,
      };
    });
  }
}

// ── Modal rendering ──────────────────────────────────────────────────────────

const SPECIES_COLORS = ['#50c850', '#a06432', '#dc3c3c'];
const SPECIES_NAMES  = ['Producer', 'Herbivore', 'Predator'];
const FORCE_LABELS   = ['→ Prod', '→ Herb', '→ Pred'];

export function drawPopulationGraph(canvas: HTMLCanvasElement, history: TickSnapshot[], dpr = 1) {
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = canvas.width / dpr, H = canvas.height / dpr;
  const LEGEND_H = 20;
  const PAD = { top: 10, right: 16, bottom: 28, left: 44 };
  const gW = W - PAD.left - PAD.right;
  const gH = H - PAD.top - PAD.bottom - LEGEND_H;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, W, H);

  if (history.length < 2) {
    ctx.fillStyle = '#555';
    ctx.font = '12px monospace';
    ctx.fillText('Collecting data…', PAD.left + gW / 2 - 60, PAD.top + gH / 2);
    return;
  }

  // Auto-scale Y to max across all species
  let maxCount = 1;
  for (const s of history) for (const c of s.counts) if (c > maxCount) maxCount = c;
  // Round up to a nice number
  const yTicks = 4;
  const rawStep = maxCount / yTicks;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const niceStep = Math.ceil(rawStep / mag) * mag;
  const yMax = niceStep * yTicks;

  const tickMin = history[0].tick;
  const tickMax = history[history.length - 1].tick;
  const tickRange = Math.max(tickMax - tickMin, 1);

  const toX = (t: number) => PAD.left + ((t - tickMin) / tickRange) * gW;
  const toY = (c: number) => PAD.top + gH - (c / yMax) * gH;

  // Horizontal grid lines + Y labels
  ctx.font = '10px monospace';
  for (let i = 0; i <= yTicks; i++) {
    const val = i * niceStep;
    const y = toY(val);
    ctx.strokeStyle = i === 0 ? '#333' : '#1e1e1e';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(PAD.left, y); ctx.lineTo(PAD.left + gW, y); ctx.stroke();
    ctx.fillStyle = '#555';
    ctx.textAlign = 'right';
    ctx.fillText(String(val), PAD.left - 6, y + 3);
  }

  // X axis tick labels
  ctx.fillStyle = '#444';
  ctx.textAlign = 'left';
  ctx.fillText(`${tickMin}`, PAD.left, PAD.top + gH + 18);
  ctx.textAlign = 'right';
  ctx.fillText(`${tickMax}`, PAD.left + gW, PAD.top + gH + 18);
  ctx.textAlign = 'center';
  ctx.fillText('ticks', PAD.left + gW / 2, PAD.top + gH + 18);
  ctx.textAlign = 'left';

  // Lines
  const last = history[history.length - 1];
  for (let s = 0; s < NUM_SPECIES; s++) {
    if (last.counts[s] === 0 && history.every(h => h.counts[s] === 0)) continue;
    ctx.beginPath();
    ctx.strokeStyle = SPECIES_COLORS[s];
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    for (let i = 0; i < history.length; i++) {
      const x = toX(history[i].tick);
      const y = toY(history[i].counts[s]);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Legend below graph — only show species with any data
  let lx = PAD.left;
  const ly = PAD.top + gH + PAD.bottom + 2;
  for (let s = 0; s < NUM_SPECIES; s++) {
    if (history.every(h => h.counts[s] === 0)) continue;
    ctx.fillStyle = SPECIES_COLORS[s];
    ctx.fillRect(lx, ly - 9, 10, 10);
    ctx.fillStyle = '#888';
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${SPECIES_NAMES[s]}: ${last.counts[s]}`, lx + 14, ly);
    lx += 160;
  }
}

export function renderStatsModal(
  container: HTMLElement,
  history: TickSnapshot[],
  speciesStats: (SpeciesStats | null)[],
  tick: number,
  dpr = 1,
) {
  const graphCanvas = container.querySelector('#stats-graph') as HTMLCanvasElement;
  drawPopulationGraph(graphCanvas, history, dpr);

  // Gene tables
  const tableArea = container.querySelector('#stats-genes') as HTMLElement;
  let html = '';
  for (let s = 0; s < NUM_SPECIES; s++) {
    const st = speciesStats[s];
    if (!st) continue;
    html += `<div class="gene-block">
      <div class="gene-species" style="color:${SPECIES_COLORS[s]}">${SPECIES_NAMES[s]} (n=${st.count})</div>
      <div class="gene-row"><span class="gene-label">Energy</span><span>${st.avgEnergy.toFixed(1)}</span></div>
      <div class="gene-row"><span class="gene-label">ReproCost</span><span>${st.avgReproCost.toFixed(2)}</span></div>
      <div class="gene-row"><span class="gene-label">ReproChance</span><span>${(st.avgReproChance * 1000).toFixed(2)}‰</span></div>
      ${st.avgForce.map((f, i) => `<div class="gene-row"><span class="gene-label">Force ${FORCE_LABELS[i]}</span><span class="${f > 0 ? 'pos' : f < 0 ? 'neg' : ''}">${f > 0 ? '+' : ''}${f.toFixed(2)}</span></div>`).join('')}
    </div>`;
  }

  // Total system energy
  // (passed in via speciesStats — compute separately)
  tableArea.innerHTML = html;
}
