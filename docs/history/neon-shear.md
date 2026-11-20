# NEON // SHEAR — Gemini 4 Neon Asteroids Trial

- **Baseline revision:** `fe63481` on `main`
- **Artifact:** `experiments/games/space-combat/asteroids/gemini-4-neon/index.html` (`neon-shear`)
- **Builder attribution:** Gemini 4 Neon (`model.status: "recorded"`, active model setting during authoring)
- **Focused regression suite:** `tests/experiments/asteroids/asteroids-neon.test.mjs`

## Corpus Study & Chosen Axis

Before authoring `neon-shear`, the catalog, design philosophy, history logs, and recent 3D/planar Asteroids trials (`vesper-belt`, `glassquall`, `sunseed`, `coilwake`, `gyrewake`, `astra-meridian`, `argon-armillary`, `aethertwin`, `aethertwin-singularity`, `afterimage`, `hollow-reach`, and `diamond-anvil`) were inspected to respect repository contracts and avoid repeating occupied design axes.

To select an unoccupied, unmistakably three-dimensional mechanic that elevates the often-neglected roll axis of 6-DOF space combat, `neon-shear` centers every system on **roll-aligned real-time 3D convex polyhedron plane-slicing and resonant fault-seam detonation**:

1. **Arena & Landmark (`PSR-Ne20` Neon Nova Remnant):** Full 6-DOF quaternion flight (`120 Hz` fixed step, `SIM_DT = 1 / 120`) inside a spherical remnant shell (`WORLD_R_MIN = 78` to `COMBAT_R_MAX = 290`) surrounding a magnetized `O-Ne-Mg` pulsar core (`CORE_R = 54`) with dual counter-rotating synchrotron plasma tori, tilted sweeping polar jets, procedural neon-filament skybox, and circular-discard starfield.
2. **Real-Time 3D Mesh Bisection (`splitPolyhedron`):** Every asteroid is procedurally sculpted via half-space clipping (`createSculptedAsteroidPoly`) into a watertight strictly convex polyhedron. Firing the **Neon Shear Arc** (`RMB` / `R`) sweeps a 3D plasma crescent aligned to the ship's wing plane (`shipUp` normal), mathematically clipping intersected rocks along that exact 3D plane into two watertight, re-centered child polyhedra with freshly generated glowing molten-neon cut-cap faces (`aCutMask = 1`, decaying `uCutHeat`), sliceable recursively down to shards.
3. **Roll-Aligned Resonant Shear ("Neon Flash"):** Each asteroid carries an internal glowing `640.2 nm` / `585.2 nm` / `Ne II` cyan fault seam rendered on its surface (`aFaultCoord`). Rolling (`Q` / `E` or mouse wheel) to align the ship's wing-plane bar with the target's projected fault guide (`<= 22°`, with optional gentle magnetic roll-snap assist in the Director) splits the rock straight through its pressurized core, triggering a micro-hitstop, expanding shockwave rings, liberated magnetic Neon Core Crystals, harmonic combo escalation, and Paschen Overdrive charge.
4. **Paschen Overdrive & Dedicated Counter-Ecology:** At 100% charge (`V` / `G`), incandescent plasma crescent wings erupt from the ship so boosting directly through asteroids physically bisects them on contact. Four sliceable mineral classes (`Chondrite`, `Quartz Monolith`, `Pressurized Geode`, and bullet-resistant `Armored Husk`), core-stealing **Siphon Mantas**, and the Wave 5 **`KILN-01` Octahedral Resonator** boss (protected by 4 orbiting `PolyMesh` Heavy Shield Slabs that must be bisected off in 3D) reinforce the same slicing identity.

## Rendering & Simulation Contracts

- **Particle sprite hygiene:** Zero `THREE.PointsMaterial` instances exist anywhere in the file or scene graph; all four `THREE.Points` systems (starfield, orbital synchrotron dust belt, wrapping 3D flight dust, and dynamic spark pool) use `createCircularPointMaterial` (`ShaderMaterial`) with clamped `gl_PointSize` and circular `gl_PointCoord` `discard`, and spark buffers initialize offscreen (`1e5`).
- **Shader, environment & geometry craft:** Flat facet normals and polygon-boundary-only barycentric edge coordinates (`aEdgeBary`) are baked per face in `buildAsteroidGeometry` (zero interior triangulation diagonals), Fresnel rim `dot(N, V)` is clamped before `pow()`, procedural `PMREMGenerator` environment lighting supplies metallic/canopy reflections, twin 3D wingtip ribbon trails and volumetric cut-plane flash discs/spheres render `THREE.DoubleSide`, and `UnrealBloomPass` + `neonOpticalGradeShader` feed `OutputPass` (`ACESFilmicToneMapping`) under a bounded adaptive DPR governor.
- **3D honesty & combat HUD:** Ship local forward (`-Z`), right (`+X`), and cutting-plane normal (`+Y`) align cleanly with Three.js camera space across `Pursuit`, `Cockpit`, `Orbital`, and `Drift` cameras; `solveGunIntercept`, `sweepSegmentSphere`, elastic rock-on-rock bounces (`resolveAsteroidBounces`), `B`/MMB Roll-Snap assist, persistent screen contact brackets, world-space score popups, and the 3D elevation-stalk hemisphere radar operate in full XYZ space.

## Verification & Remaining Limits

- **Executed checks:**
  - `node --experimental-vm-modules --test --test-reporter=spec tests/experiments/asteroids/asteroids-neon.test.mjs` — 10/10 passing against Three.js `0.174.0` (`three.module.js` + `three.core.js`), covering readiness and circular-point/shader hygiene across all 4 point systems, 3D convex polyhedron plane-slicing volume conservation and recursion, 6-DOF quaternion flight and shell containment, off-angle free-slice vs. roll-aligned Resonant Shear, Armored Husk deflection and cleaving, Paschen Overdrive contact bisection, Wave 5 `KILN-01` boss shield-slab slicing, shared 3D intercept/CCD, polygon-boundary bevel barycentrics, 3D wingtip ribbon trails and wrapping flight dust, elastic rock bounce, Multi-Cleave sweeps, Roll-Snap assist burst, 3D tactical radar and contact brackets, camera hull visibility, and blur/pause input cleanup.
  - `python3 scripts/repo.py check`
  - `python3 -m unittest discover -s tests/tooling -p 'test_*.py'`
  - `git diff --check`
- **Evidence limits (manual WebGL playtesting required):** Nonbrowser CPU tests with GPU pass stubs do not verify live WebGL2 shader compilation/appearance, bloom/ACES exposure balance, pointer-lock mouse feel, roll-alignment readability in motion, WebAudio mix levels, touch layout below 720px, or GPU frame pacing. Manual playtesting in a hardware-accelerated browser should inspect:
  1. First-frame visual hierarchy of the `PSR-Ne20` pulsar, synchrotron tori, and glowing fault seams on drifting faceted asteroids.
  2. Visual clarity and tactile satisfaction of freshly sliced molten cross-section halves tumbling apart after free-slices and Resonant Shears.
  3. Usability of `Q/E` and mouse-wheel roll alignment alongside the HUD fault-guide bar across `Pursuit` and `Cockpit` cameras.
