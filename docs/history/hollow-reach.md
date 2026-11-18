# Hollow Reach · 2026-11-18

The first submission in this session was Afterimage, a planar Asteroids game. The owner identified the builder as Astra 6.2 and rejected the flat arena. This second submission asks whether free flight in three dimensions can make the asteroid itself worth exploring. Both source files remain available for comparison. [Afterimage trial](afterimage.md) · [Hollow Reach source](../../experiments/games/space-combat/asteroids/astra-6-2/index.html)

## Starting point and authorship

The checkout started at `a6c4535` with the local Afterimage addition. A read-only review of Astra Meridian traced its flight, collision, camera, and test architecture. Hollow Reach was written in a new HTML file using the collection’s pinned Three.js r174. Its flight simulation, geode construction, campaign, ship, shaders, audio, and instruments were authored for this entry. The earlier corpus review and the owner’s criticism were inputs to this run. [Astra Meridian dossier](../experiments/asteroids/astra-meridian.md) · [Evaluation method](../methodology/model-evaluation.md)

## The flight

The pilot opens a mineral seal with cutting guns, enters a rotating geode, collects a crystal, and clears the far mouth before the shell ruptures. Each recovery opens the next leg of a continuous sortie. Vesper Hollow introduces the approach. The Dogleg offsets the core laterally from the entrance. Ember Cathedral has the longest passage, the largest bend, and the fastest roll. Loose asteroids split when shot, and collecting a core starts rockfalls across the exit.

The outer crust, inner bore, and lips share one triangulated mesh. Moving the pilot along all three world axes, rolling the airframe, and keeping lateral velocity through a bend affect clearance. The gun and camera query that mesh. The hull samples nose, center, wing, and tail contact. A sounding measures distance to points on the actual rotating wall rings and draws their return through the rock. In the cockpit, the velocity ring shows the current drift direction and gives time to a wall on that course.

## Evidence

- Eight Node regressions exercise the production module with real Three.js r174. They compare oblique wall queries with independent Three.js raycasts, measure hull clearance along the bends, check pitch and banked strafe, test the seal and asteroid splits, and exercise collapse, reset, and sounding recharge. The end-to-end pilot clears all three geodes through normal pitch, yaw, throttle, brake, fire, and sounding inputs. [Focused suite](../../tests/experiments/asteroids/asteroids-hollow-reach.test.mjs)
- A nonbrowser scene smoke check used real Three.js scene objects and DOM, canvas, and renderer adapters. It exercised launch, guns, breach, sounding, camera switching, manual, resume, and blur pause. Six custom shader pairs compiled and linked in a separate software OpenGL ES 3 context.
- The previous forty published game payloads are byte-identical to migration baseline `681092a`. The prior planar Afterimage implementation is retained as the first session outcome.
- The new build awaits manual playtesting. First-pass approach readability, cockpit comfort through the Dogleg, touch steering, visual material quality, sound balance, and GPU frame pacing remain open.
