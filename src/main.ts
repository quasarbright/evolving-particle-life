import { World, makeParticle, randomGenes } from './world.js';
import { stepPhysics } from './physics.js';
import { stepEating, stepReproduction, stepDeath } from './evolution.js';
import { renderWorld, renderHUD } from './renderer.js';
import { CFG } from './config.js';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const ctx    = canvas.getContext('2d')!;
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

const SPEEDS = [0.1, 0.25, 0.5, 1, 2, 4, 8, 16];
let speedIdx = 3; // default 1x

function step(dt: number) {
  world.distributeSunlight(dt);
  stepPhysics(world, dt);
  stepEating(world);
  stepDeath(world, dt);
  stepReproduction(world, dt);
  tick++;
}

function loop() {
  if (running) {
    const speed = SPEEDS[speedIdx];
    if (speed >= 1) {
      // Fast-forward: multiple full steps per frame — stable and accurate
      for (let i = 0; i < Math.round(speed); i++) step(1);
    } else {
      // Slow-mo: one step per frame with scaled timeScale
      step(speed);
    }
  }
  renderWorld(ctx, world.particles, CFG.WIDTH, CFG.HEIGHT);
  renderHUD(ctx, world.particles, tick);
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

loop();
