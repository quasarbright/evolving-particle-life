# Evolving Particle Life — Design Doc

## Species
| ID | Name        | Color | Eats          | Eaten by   |
|----|-------------|-------|---------------|------------|
| 0  | Producer    | Green | nothing       | Brown      |
| 1  | Herbivore   | Brown | Green         | Red        |
| 2  | Predator    | Red   | Brown         | nothing    |
| 3  | Decomposer  | Blue  | dead matter   | Brown      |

## Genes (per individual)
| Gene         | Type  | Description                                      |
|--------------|-------|--------------------------------------------------|
| force[0..3]  | float | Signed attraction/repulsion toward each species  |
| reproChance  | float | Probability of reproducing per tick when able    |
| reproCost    | float | Energy deducted from parent; baby starts with this energy |

Total: 6 genes

## Physics
- All particles share the same `MIN_RANGE` and `MAX_RANGE` constants
- Below `MIN_RANGE`: universal repulsion (not a gene, same for all)
- Between `MIN_RANGE` and `MAX_RANGE`: force = `force[their_species]` * falloff(distance)
- Beyond `MAX_RANGE`: no force
- Forces → acceleration → velocity → position (Euler integration)

## Energy Model
- **Producers**: world is divided into a sunlight grid; each tick, each cell distributes a fixed `SUNLIGHT_PER_CELL` evenly among all producers inside it (overcrowding penalty is emergent)
- **Metabolism**: each tick, every particle loses `METABOLISM_RATE * Σ|force[i]|` energy ("muscles cost energy")
- **Movement**: each tick, every particle loses `MOVE_COST * |acceleration|` energy
- **Eating**: when an edible particle is within `MIN_RANGE`, eater gains its full current energy; eaten particle dies
- **Reproduction**: parent loses `reproCost`; offspring spawns with `reproCost` energy (conservation)
- **Death**: energy ≤ 0 → particle becomes a corpse; corpse persists until eaten by a decomposer
- **Opacity**: mapped to energy level; corpses render at ~0.5 opacity

## Reproduction
- Each tick: if `energy > reproCost`, roll `reproChance`
- On success: spawn offspring near parent with mutated genes, deduct `reproCost` from parent
- Mutation: each gene gets small Gaussian noise (σ tunable)
- Cap total population to prevent runaway growth

## Spatial Indexing
- Grid-based spatial hash for O(n) neighbor lookup per tick
- Cell size = `MAX_RANGE`

## Rendering
- HTML5 Canvas, TypeScript, no dependencies
- Each creature rendered as a closed radial shape (Fourier harmonics):
  ```
  r(θ) = BASE_RADIUS
       + force[0] * cos(θ)
       + force[1] * cos(2θ)
       + force[2] * cos(3θ)
       + force[3] * sin(θ)
       + reproChance * sin(2θ)
  ```
- Species color (green/brown/red/blue) as fill, with opacity = f(energy)
- Shape deforms as genes evolve — visually encodes creature's strategy

## Constants (tunable)
- `MIN_RANGE`, `MAX_RANGE`
- `SUNLIGHT_PER_CELL`
- `METABOLISM_RATE`, `MOVE_COST`
- `REPRO_COST_DEFAULT`, `MUTATION_SIGMA`
- `MAX_POPULATION`
- `BASE_RADIUS` (rendering)
