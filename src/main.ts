import { World, makeParticle, randomGenes } from './world.js';
import { stepPhysics } from './physics.js';
import { stepEating, stepReproduction, stepDeath } from './evolution.js';
import { renderWorld, renderHUD } from './renderer.js';
import { Stats, renderStatsModal } from './stats.js';
import { CFG } from './config.js';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const ctx    = canvas.getContext('2d')!;
const IS_BACKGROUND = new URLSearchParams(window.location.search).has('background');
canvas.width  = CFG.WIDTH;
canvas.height = CFG.HEIGHT;

const world = new World(CFG.WIDTH, CFG.HEIGHT);

for (const [speciesStr, count] of Object.entries(CFG.INITIAL_COUNTS)) {
  const species = Number(speciesStr);
  for (let i = 0; i < count; i++) {
    world.addParticle(makeParticle(
      Math.random() * CFG.WIDTH,
      Math.random() * CFG.HEIGHT,
      species,
      randomGenes(),
      CFG.REPRO_COST_DEFAULT * 2,
    ));
  }
}

let tick    = 0;
let running = true;
const stats = new Stats();

const SPEEDS = [0.1, 0.25, 0.5, 1, 2, 4, 8, 16];
let speedIdx = 3; // default 1x

function step(dt: number) {
  world.distributeSunlight(dt);
  stepPhysics(world, dt);
  stepEating(world);
  stepDeath(world, dt);
  stepReproduction(world, dt);
  tick++;
  stats.record(tick, world.particles);
}

function loop() {
  if (running) {
    const speed = SPEEDS[speedIdx] * 0.5;
    if (speed >= 1) {
      // Fast-forward: multiple full steps per frame — stable and accurate
      for (let i = 0; i < Math.round(speed); i++) step(1);
    } else {
      // Slow-mo: one step per frame with scaled timeScale
      step(speed);
    }
  }
  renderWorld(ctx, world.particles, CFG.WIDTH, CFG.HEIGHT);
  if (!IS_BACKGROUND) renderHUD(ctx, world.particles, tick);

  if (statsModal.classList.contains('open')) {
    sizeGraph();
    statsTitle.textContent = `Stats — tick ${tick}`;
    renderStatsModal(statsInner, stats.history, stats.computeSpeciesStats(world.particles), tick, DPR);
  }

  requestAnimationFrame(loop);
}

const btnPause  = document.getElementById('btn-pause')!;
const btnFaster = document.getElementById('btn-faster')!;
const btnSlower = document.getElementById('btn-slower')!;
const speedDisplay = document.getElementById('speed-display')!;

function updateControls() {
  const speed = SPEEDS[speedIdx];
  btnPause.textContent = running ? '⏸' : '▶';
  speedDisplay.textContent = speed < 1 ? `${speed}x` : `${Math.round(speed)}x`;
  btnSlower.toggleAttribute('disabled', speedIdx === 0);
  btnFaster.toggleAttribute('disabled', speedIdx === SPEEDS.length - 1);
}

btnPause.addEventListener('click',  () => { running = !running; updateControls(); });
btnFaster.addEventListener('click', () => { speedIdx = Math.min(speedIdx + 1, SPEEDS.length - 1); updateControls(); });
btnSlower.addEventListener('click', () => { speedIdx = Math.max(speedIdx - 1, 0); updateControls(); });

updateControls();

if (IS_BACKGROUND) {
  document.getElementById('controls')!.style.display = 'none';
  document.getElementById('stats-modal')!.style.display = 'none';
  document.getElementById('about-modal')!.style.display = 'none';
}

// Stats modal
const statsModal = document.getElementById('stats-modal')!;
const statsInner = document.getElementById('stats-inner')!;
const statsGraph = document.getElementById('stats-graph') as HTMLCanvasElement;
const statsTitle = document.getElementById('stats-title')!;
const DPR = window.devicePixelRatio || 1;

function sizeGraph() {
  const cssW = statsInner.clientWidth - 40;
  const cssH = 240;
  statsGraph.width  = cssW * DPR;
  statsGraph.height = cssH * DPR;
  statsGraph.style.width  = `${cssW}px`;
  statsGraph.style.height = `${cssH}px`;
}

function openStats() {
  sizeGraph();
  statsTitle.textContent = `Stats — tick ${tick}`;
  renderStatsModal(statsInner, stats.history, stats.computeSpeciesStats(world.particles), tick, DPR);
  statsModal.classList.add('open');
}

document.getElementById('btn-stats')!.addEventListener('click', openStats);

// About modal
const aboutModal = document.getElementById('about-modal')!;
document.getElementById('btn-about')!.addEventListener('click', () => {
  aboutModal.classList.add('open');
  (window as any).MathJax?.typesetPromise?.([aboutModal]);
});
document.getElementById('about-close')!.addEventListener('click', () => aboutModal.classList.remove('open'));
aboutModal.addEventListener('click', e => { if (e.target === aboutModal) aboutModal.classList.remove('open'); });
document.getElementById('stats-close')!.addEventListener('click', () => statsModal.classList.remove('open'));
statsModal.addEventListener('click', e => { if (e.target === statsModal) statsModal.classList.remove('open'); });

loop();
