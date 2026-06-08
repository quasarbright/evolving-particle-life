# Evolving Particle Life

An artificial life simulation where creatures evolve through natural selection. Each creature has a genome that determines how it moves, eats, and reproduces. Nothing is scripted — all behavior emerges from simple rules.

**[Live demo](https://quasarbright.github.io/evolving-particle-life/)**

## Species

Three species form a food chain:

- **Producers** (green) — absorb sunlight. Energy is split among all producers in a cell, so overcrowding is naturally penalised.
- **Herbivores** (brown) — eat producers (alive or as corpses).
- **Predators** (red) — eat herbivores (alive or as corpses).

## Genes

Every creature carries six genes, inherited with small random mutations on reproduction:

| Gene | Effect |
|---|---|
| `force[0..2]` | Attraction (+) or repulsion (−) toward each species — drives all movement |
| `reproChance` | Probability of reproducing each tick |
| `reproCost` | Energy transferred to offspring on birth |

Stronger forces allow faster pursuit of food and better evasion of predators, but cost more energy every tick — the same trade-off real muscles face.

## Energy

Energy is conserved. Each tick a creature loses:

```
ΔE = c_base + c_muscle × Σ|fᵢ| + c_move × |a|
```

Creatures die of starvation when energy hits zero, leaving a corpse that decays after a short time. Opacity indicates energy level — dimmer means hungrier.

Reproduction transfers `reproCost` energy from parent to child, so total system energy is conserved.

## Controls

| Button | Action |
|---|---|
| ⏪ / ⏩ | Slow down / speed up |
| ⏸ / ▶ | Pause / resume |
| Stats | Live population graph and average gene values per species |
| About | In-sim explanation |

## Background mode

Add `?background` to the URL to hide all UI — useful as an iframe background or screensaver.

## Development

```bash
npm install
npm run build   # compile TypeScript → dist/
npx serve .     # serve locally
```

Deployed automatically to GitHub Pages on push to `master`.
