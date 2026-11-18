# Diamond Anvil — Gemini 4 Carbon Asteroids Trial

- **Baseline revision:** `a6c4535` on `main`
- **Artifact:** `experiments/games/space-combat/asteroids/gemini-4-carbon/index.html` (`diamond-anvil`)
- **Builder attribution:** Gemini 4 Carbon (`model.status: "recorded"`, active model setting during authoring)
- **Focused regression suite:** `tests/experiments/asteroids/asteroids-carbon.test.mjs`

## Corpus Study & Chosen Axis

Before authoring `diamond-anvil`, all fourteen cataloged Asteroids entries present at `a6c4535` (`asteroids-gpt5`, `asteroids-grok4`, `vesper-belt`, `vesper-composer`, `glassquall`, `sunseed`, `coilwake`, `gyrewake`, `tempest-meridian`, `tempest-3d`, `astra-meridian`, `argon-armillary`, `aethertwin`, and `aethertwin-singularity`) were inspected across source and dossiers.

To avoid rehashing or hybridizing occupied mechanic axes (time/hitstop, spherical star-feeding light economy, magnetic tether slinging, lock-painting seeker guidance, ion-wake lasso constellations, or twin-skiff blade duality), `diamond-anvil` centers every system on **allotropic shock compression (`sp²` Graphite → `sp³` Diamond) and refractive tetrahedral cleavage**:

1. **Arena & Landmark (`BPM-37093` Crystallized Dwarf Shell):** Full 6-DOF quaternion flight (`120 Hz` fixed step, `SIM_DT = 1 / 120`) inside a spherical orbital shell (`WORLD_R_MIN = 90` to `COMBAT_R_MAX = 286`) surrounding a crystallized carbon-oxygen white dwarf (`DWARF_R = 72`) with an interior octahedral lattice, `ZZ Ceti` non-radial `g`-mode photosphere ripples, and an inclined kimberlite/carbon accretion torus.
2. **Phase Compression (`sp² → sp³`):** Four carbon mineral families (`graphite`, `anthracite`, `kimberlite`, `lonsdaleite`) carry continuous compression state. Players shock-compress dark carbon across the diamond phase boundary via the **Anvil Shock Press** (`Right-Click` / `V`, tap or brief hold to build GPa) or by grazing rocks inside the ship's supersonic **Prandtl-Meyer Mach Shock Cone** (`Shift` boost above `MACH_THRESHOLD_SPEED`).
3. **Brillouin Optical Cascade (`UV Cleave`):** Striking a crystallized diamond with the **UV Cleave** beam (`R`) refracts dispersive spectral rays along rotated `109.5°` `sp³` tetrahedral bond axes across neighboring diamonds up to five hops (`(1 + hopDepth)²` score scaling, cooldown refund, and ascending modal bell partials in procedural WebAudio).
4. **Dedicated Counter-Ecology & Boss:** **Pyro-Clast Annealers** hunt crystallized diamonds in 3D space and project thermal induction beams that graphitize diamonds back into unstable slag. Every fifth wave spawns a **Fullerene `C-60` Geodesic Core** guarded by six pentagonal facets that resist primary fire until shock-compressed into brittle diamond windows.

## Rendering & Simulation Contracts

- **Particle sprite hygiene:** Zero `THREE.PointsMaterial` instances exist in the scene; both the deep-space starfield and dynamic spark pool use `createCircularPointMaterial` (`ShaderMaterial`) with hard-capped `gl_PointSize` and circular `gl_PointCoord` `discard`.
- **Shader & HDR hygiene:** Asteroid allotrope facet sharpening computes `dFdx`/`dFdy` unconditionally at the top of `main()`, rim lighting clamps `dot(N, V)` to `[0.0, 1.0]` before `pow()`, camera-facing beam ribbons render with `THREE.DoubleSide`, and `carbonOpticalGradeShader` preserves unbounded HDR values into `OutputPass` (`ACESFilmicToneMapping`).
- **3D honesty:** Pitch, yaw, roll, retro, inertial vector brake (`X`), flight-assist toggle (`C`), swept 3D segment-sphere CCD (`sweepSegmentSphere`), numeric 3D `SpatialHash3D`, and shared quadratic intercept lead (`solveGunIntercept`) operate in full XYZ space with no planar `Y` clamp.

## Verification & Remaining Limits

- **Executed checks:**
  - `node --experimental-vm-modules --test --test-reporter=spec tests/experiments/asteroids/asteroids-carbon.test.mjs` — 9/9 passing against Three.js `0.174.0` (`three.module.js` + `three.core.js`), covering Wave 1 readiness and self-diagnostics, orthonormal 6-DOF flight and vertical climb, `30 Hz` vs `120 Hz` fixed-step trajectory parity, Anvil shock and supersonic Mach-wake crystallization, multi-hop 3D Brillouin refractive cascades, converged 3D fire-control and `Y`-altitude misses, Annealer thermal graphitization and `C-60` fullerene boss facet crystallization, camera hull visibility, input-release hygiene, finite geometry attributes, shader hygiene, live Brillouin constellation links, thruster/muzzle/Anvil-charge VFX, `Target Track` HUD telemetry, `BeamBatcher` ring rotation, Annealer/boss radial shell containment, and `C-60` aimed slag volleys.
  - `python3 scripts/repo.py check`
  - `python3 -m unittest discover -s tests/tooling -p 'test_*.py'`
  - `git diff --check`
- **Evidence limits (manual WebGL playtesting required):** CPU module tests with GPU pass stubs do not prove live browser WebGL2 shader appearance, bloom/ACES exposure balance, pointer-lock mouse feel, WebAudio mix levels, or sustained GPU frame pacing. Manual playtesting in a hardware-accelerated browser should inspect:
  1. Visual transition of matte graphite into flat-faceted dispersive `sp³` diamond under Anvil shockwaves and Mach flybys.
  2. Readability of multi-hop Brillouin cascade beams against the `BPM-37093` white dwarf and accretion torus across `Pursuit`, `Cockpit`, `Orbital`, and `Drift` cameras.
  3. Stereo balance and gain of the procedural thruster, Mach-cone whistle, and ascending Brillouin crystal bell chord.
