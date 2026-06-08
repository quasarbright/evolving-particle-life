import { World, makeParticle, defaultGenes } from './world.js';
import { stepPhysics } from './physics.js';
import { stepEating, stepReproduction, stepDeath } from './evolution.js';
import { renderWorld, renderHUD } from './renderer.js';
import { CFG } from './config.js';
import { Species } from './types.js';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const ctx    = canvas.getContext('2d')!;
canvas.width  = CFG.WIDTH;
canvas.height = CFG.HEIGHT;

const world = new World(CFG.WIDTH, CFG.HEIGHT);

// Seed initial population
for (const [speciesStr, count] of Object.entries(CFG.INITIAL_COUNTS)) {
  const species = Number(speciesStr) as Species;
  for (let i = 0; i < count; i++) {
    world.addParticle(makeParticle(
      Math.random() * CFG.WIDTH,
      Math.random() * CFG.HEIGHT,
      species,
      defaultGenes(species),
      CFG.REPRO_COST_DEFAULT * 2,
    ));
  }
}

let tick = 0;
let running = true;

function step() {
  world.distributeSunlight();
  stepPhysics(world);
  stepEating(world);
  stepDeath(world);
  stepReproduction(world);
  tick++;
}

function loop() {
  if (running) step();
  renderWorld(ctx, world.particles, CFG.WIDTH, CFG.HEIGHT);
  renderHUD(ctx, world.particles, tick);
  requestAnimationFrame(loop);
}

// Pause/resume on spacebar
document.addEventListener('keydown', e => {
  if (e.code === 'Space') { running = !running; e.preventDefault(); }
});

loop();
