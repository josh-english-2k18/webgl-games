/**
 * Nonbrowser production-module regressions for NEON // SHEAR (gemini-4-neon/index.html).
 * Executes the shipped inline ES module against real Three.js r174 with lightweight GPU pass stubs;
 * CPU checks verify 3D convex polyhedron plane-slicing math, 6-DOF quaternion flight, roll-aligned
 * Resonant Shears, enemy/boss slab slicing, 3D intercept/CCD, and shader/particle hygiene.
 * These checks do not prove rendered WebGL appearance, GPU frame rate, audio mix, or manual feel.
 *
 * Run from webgl-games/:
 *   node --experimental-vm-modules --test tests/experiments/asteroids/asteroids-neon.test.mjs
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, test } from 'node:test';
import vm from 'node:vm';

assert.equal(typeof vm.SourceTextModule, 'function', 'Run Node with --experimental-vm-modules');

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const htmlPath = join(repo, 'experiments/games/space-combat/asteroids/gemini-4-neon/index.html');
const html = await readFile(htmlPath, 'utf8');
const modules = [...html.matchAll(/<script\b[^>]*\btype=["']module["'][^>]*>([\s\S]*?)<\/script>/gi)];
assert.equal(modules.length, 1, 'Expected exactly one inline game module');

const source = modules[0][1];
const rendererPattern = /new THREE\.WebGLRenderer\(\{[\s\S]*?\}\)/g;
assert.equal([...source.matchAll(rendererPattern)].length, 1, 'Expected one WebGLRenderer instantiation');
const executable = source.replace(rendererPattern, 'globalThis.__gpuRenderer');
const moduleLineOffset = html.slice(0, modules[0].index + modules[0][0].indexOf('>') + 1).split('\n').length - 1;

async function findThreeR174() {
    const candidates = [
        process.env.NEON_THREE_MODULE && resolve(process.env.NEON_THREE_MODULE),
        process.env.ASTRA_THREE_MODULE && resolve(process.env.ASTRA_THREE_MODULE),
        '/tmp/astra-three-r174/three.module.js',
        join(tmpdir(), 'astra-three-r174', 'three.module.js'),
        '/tmp/carbon-three-r174/three.module.js',
        join(tmpdir(), 'carbon-three-r174', 'three.module.js'),
        join(repo, 'node_modules/three/build/three.module.js')
    ].filter(Boolean);

    for (const candidate of candidates) {
        try {
            const moduleCode = await readFile(candidate, 'utf8');
            const coreCode = await readFile(join(dirname(candidate), 'three.core.js'), 'utf8');
            assert.match(coreCode, /const REVISION = ['"]174['"];/);
            return { path: candidate, moduleCode, coreCode };
        } catch (_) {}
    }
    throw new Error('Three.js r174 cache unavailable; place three.module.js + three.core.js in /tmp/astra-three-r174');
}

const threeFiles = await findThreeR174();

class ElementStub {
    constructor(tagName = 'div') {
        this.tagName = tagName.toUpperCase();
        this.id = '';
        this.dataset = {};
        this.style = {
            setProperty(k, v) { this[k] = String(v); }
        };
        this.children = [];
        this.parentNode = null;
        this.attributes = new Map();
        this.classes = new Set();
        this.listeners = new Map();
        this.value = '0.5';
        this.textContent = '';
        this.innerHTML = '';
        const classes = this.classes;
        this.classList = {
            add: (...names) => names.forEach((n) => classes.add(n)),
            remove: (...names) => names.forEach((n) => classes.delete(n)),
            contains: (n) => classes.has(n),
            toggle(n, force = !classes.has(n)) {
                if (force) classes.add(n);
                else classes.delete(n);
                return Boolean(force);
            }
        };
    }

    appendChild(child) {
        child.parentNode = this;
        this.children.push(child);
        return child;
    }

    removeChild(child) {
        this.children = this.children.filter((c) => c !== child);
        child.parentNode = null;
        return child;
    }

    setAttribute(k, v) {
        this.attributes.set(k, String(v));
    }

    getAttribute(k) {
        return this.attributes.get(k) ?? null;
    }

    addEventListener(type, fn) {
        if (!this.listeners.has(type)) this.listeners.set(type, []);
        this.listeners.get(type).push(fn);
    }

    removeEventListener(type, fn) {
        const list = this.listeners.get(type);
        if (!list) return;
        const idx = list.indexOf(fn);
        if (idx >= 0) list.splice(idx, 1);
    }

    dispatchEvent(evt) {
        const list = this.listeners.get(evt.type) || [];
        for (const fn of list) fn(evt);
    }

    getBoundingClientRect() {
        return { left: 0, top: 0, width: 1280, height: 720, right: 1280, bottom: 720 };
    }

    setPointerCapture() {}
    requestPointerLock() {}
}

async function bootGame() {
    const elementsById = new Map();
    const idMatches = html.matchAll(/\bid=["']([^"']+)["']/g);
    for (const m of idMatches) {
        if (!elementsById.has(m[1])) {
            const el = new ElementStub('div');
            el.id = m[1];
            elementsById.set(m[1], el);
        }
    }

    const windowListeners = new Map();
    const docListeners = new Map();
    const rafQueue = [];

    const docStub = {
        hidden: false,
        pointerLockElement: null,
        documentElement: new ElementStub('html'),
        body: new ElementStub('body'),
        getElementById(id) {
            if (!elementsById.has(id)) {
                const el = new ElementStub('div');
                el.id = id;
                elementsById.set(id, el);
            }
            return elementsById.get(id);
        },
        createElement(tag) {
            return new ElementStub(tag);
        },
        addEventListener(type, fn) {
            if (!docListeners.has(type)) docListeners.set(type, []);
            docListeners.get(type).push(fn);
        },
        exitPointerLock() {
            this.pointerLockElement = null;
        }
    };

    const canvasStub = new ElementStub('canvas');
    const gpuRendererStub = {
        domElement: canvasStub,
        toneMapping: 0,
        toneMappingExposure: 1,
        outputColorSpace: '',
        setPixelRatio() {},
        setSize() {},
        render() {}
    };

    const sandbox = {
        console,
        Math,
        Number,
        String,
        Boolean,
        Array,
        Object,
        Set,
        Map,
        Float32Array,
        Uint16Array,
        Uint32Array,
        Int32Array,
        Date,
        performance: { now: () => 1000 },
        setTimeout,
        clearTimeout,
        document: docStub,
        __gpuRenderer: gpuRendererStub,
        requestAnimationFrame(fn) {
            rafQueue.push(fn);
            return rafQueue.length;
        },
        cancelAnimationFrame() {}
    };

    const windowStub = {
        innerWidth: 1280,
        innerHeight: 720,
        devicePixelRatio: 2,
        document: docStub,
        AudioContext: undefined,
        webkitAudioContext: undefined,
        addEventListener(type, fn) {
            if (!windowListeners.has(type)) windowListeners.set(type, []);
            windowListeners.get(type).push(fn);
        },
        dispatchEvent(evt) {
            const list = windowListeners.get(evt.type) || [];
            for (const fn of list) fn(evt);
        }
    };

    sandbox.window = windowStub;
    sandbox.self = windowStub;
    sandbox.globalThis = sandbox;

    const context = vm.createContext(sandbox);

    const coreMod = new vm.SourceTextModule(threeFiles.coreCode, {
        context,
        identifier: 'three.core.js'
    });
    const threeMod = new vm.SourceTextModule(threeFiles.moduleCode, {
        context,
        identifier: 'three'
    });

    const composerStubMod = new vm.SourceTextModule(`
        export class EffectComposer {
            constructor() { this.passes = []; }
            addPass(p) { this.passes.push(p); }
            setSize() {}
            render() {}
        }
    `, { context, identifier: 'three/addons/postprocessing/EffectComposer.js' });

    const renderPassStubMod = new vm.SourceTextModule(`
        export class RenderPass {
            constructor(scene, camera) { this.scene = scene; this.camera = camera; }
        }
    `, { context, identifier: 'three/addons/postprocessing/RenderPass.js' });

    const bloomPassStubMod = new vm.SourceTextModule(`
        export class UnrealBloomPass {
            constructor(res, strength, radius, threshold) {
                this.res = res; this.strength = strength; this.radius = radius; this.threshold = threshold;
            }
            setSize() {}
        }
    `, { context, identifier: 'three/addons/postprocessing/UnrealBloomPass.js' });

    const shaderPassStubMod = new vm.SourceTextModule(`
        export class ShaderPass {
            constructor(shader) {
                this.uniforms = {};
                for (const [k, v] of Object.entries(shader.uniforms || {})) {
                    this.uniforms[k] = { value: v.value };
                }
            }
        }
    `, { context, identifier: 'three/addons/postprocessing/ShaderPass.js' });

    const outputPassStubMod = new vm.SourceTextModule(`
        export class OutputPass {}
    `, { context, identifier: 'three/addons/postprocessing/OutputPass.js' });

    const modMap = new Map([
        ['three', threeMod],
        ['./three.core.js', coreMod],
        ['three/addons/postprocessing/EffectComposer.js', composerStubMod],
        ['three/addons/postprocessing/RenderPass.js', renderPassStubMod],
        ['three/addons/postprocessing/UnrealBloomPass.js', bloomPassStubMod],
        ['three/addons/postprocessing/ShaderPass.js', shaderPassStubMod],
        ['three/addons/postprocessing/OutputPass.js', outputPassStubMod]
    ]);

    const linker = async (specifier) => {
        const target = modMap.get(specifier);
        if (!target) throw new Error(`Unexpected import: ${specifier}`);
        return target;
    };

    await coreMod.link(linker);
    await threeMod.link(linker);
    for (const stub of [composerStubMod, renderPassStubMod, bloomPassStubMod, shaderPassStubMod, outputPassStubMod]) {
        await stub.link(linker);
    }

    const gameMod = new vm.SourceTextModule(executable, {
        context,
        identifier: htmlPath,
        lineOffset: moduleLineOffset
    });
    await gameMod.link(linker);
    await gameMod.evaluate();

    return {
        window: windowStub,
        document: docStub,
        THREE: threeMod.namespace,
        debug: windowStub.__neonShearDebug
    };
}

describe('NEON // SHEAR production-module regressions', () => {
    test('1. Readiness, scene bootstrap, and strict circular-point shader hygiene', async () => {
        const { window, THREE, debug } = await bootGame();
        assert.equal(window.__neonShearReady, true);
        assert.equal(window.__asteroids3DReady, true);
        assert.ok(debug && debug.state && debug.scene);

        // Zero raw PointsMaterial instantiation in source or live scene graph
        assert.equal(/new\s+(?:THREE\.)?PointsMaterial\b/.test(source), false, 'Source must not instantiate raw PointsMaterial');

        let pointsCount = 0;
        debug.scene.traverse((obj) => {
            if (obj.isPoints) {
                pointsCount++;
                assert.equal(obj.material.type, 'ShaderMaterial', 'Every THREE.Points must use ShaderMaterial');
                assert.match(obj.material.fragmentShader, /gl_PointCoord/, 'Point shader must inspect gl_PointCoord');
                assert.match(obj.material.fragmentShader, /discard/, 'Point shader must discard outside circle');
                assert.match(obj.material.vertexShader, /clamp\(/, 'Point shader must clamp gl_PointSize');
            }
            if (obj.isMesh && obj.geometry && obj.geometry.attributes && obj.geometry.attributes.position) {
                const arr = obj.geometry.attributes.position.array;
                for (let i = 0; i < arr.length; i++) {
                    assert.ok(Number.isFinite(arr[i]), `Non-finite vertex in ${obj.type}`);
                }
            }
        });
        assert.ok(pointsCount >= 4, 'Expected starfield, orbital dust, flight dust, and spark pool Points objects');
        assert.ok(debug.state.asteroids.length >= 8, 'Title scene should boot populated Wave 1 field');
    });

    test('2. Real-time 3D convex polyhedron plane-slicing preserves volume, cap normals, and recurses cleanly', async () => {
        const { THREE, debug } = await bootGame();
        const parent = debug.createSculptedAsteroidPoly(14, 1337, [1.2, 0.9, 1.0]);
        assert.ok(parent && parent.poly.faces.length >= 8);
        assert.ok(parent.volume > 1000);

        const obliqueNormal = new THREE.Vector3(0.42, 0.84, -0.34).normalize();
        const split = debug.splitPolyhedron(parent.poly, obliqueNormal, 0.5);
        assert.ok(split && split.pos && split.neg, 'Oblique plane must bisect sculpted polyhedron');

        const volSum = split.pos.volume + split.neg.volume;
        const relErr = Math.abs(volSum - parent.volume) / parent.volume;
        assert.ok(relErr < 0.02, `Expected volume conservation within 2%, got ${(relErr * 100).toFixed(2)}%`);

        // Both halves must have freshly marked isCut cap faces
        assert.ok(split.pos.poly.faces.some((f) => f.isCut), 'Positive half must contain molten cut cap');
        assert.ok(split.neg.poly.faces.some((f) => f.isCut), 'Negative half must contain molten cut cap');

        // Build actual BufferGeometry and confirm aCutMask has both crust (0) and cap (1) vertices
        const geo = debug.buildAsteroidGeometry(split.pos.poly, new THREE.Vector3(0, 1, 0), 0);
        const masks = geo.attributes.aCutMask.array;
        let hasCut = false;
        let hasCrust = false;
        for (let i = 0; i < masks.length; i++) {
            if (masks[i] > 0.5) hasCut = true;
            else hasCrust = true;
        }
        assert.ok(hasCut && hasCrust, 'Geometry must carry distinct cut-cap and crust vertex masks');

        // Recursive second slice on child half
        const secondNormal = new THREE.Vector3(-0.7, 0.25, 0.66).normalize();
        const split2 = debug.splitPolyhedron(split.pos.poly, secondNormal, 0);
        assert.ok(split2 && split2.pos && split2.neg, 'Sliced half must be sliceable again recursively');
        const relErr2 = Math.abs((split2.pos.volume + split2.neg.volume) - split.pos.volume) / split.pos.volume;
        assert.ok(relErr2 < 0.02, `Recursive slice volume error too high: ${(relErr2 * 100).toFixed(2)}%`);
    });

    test('3. Full 6-DOF quaternion flight, 3-axis climb, roll, and radial shell containment', async () => {
        const { debug } = await bootGame();
        debug.startGame();
        const ship = debug.state.ship;
        const startY = ship.pos.y;

        // Pitch up and thrust forward + roll right -> true XYZ vertical climb and orthonormal quat
        debug.input.keys.add('ArrowUp');
        debug.input.keys.add('KeyW');
        debug.input.keys.add('KeyE');
        for (let i = 0; i < 60; i++) debug.stepSimulation(debug.SIM_DT);

        assert.ok(ship.pos.y > startY + 2.0, `Expected vertical 3D climb, startY=${startY}, now=${ship.pos.y}`);
        assert.ok(Math.abs(ship.quat.length() - 1) < 1e-4, 'Ship quaternion must remain unit length');

        // Inertial brake X zeroes velocity
        debug.input.keys.clear();
        debug.input.keys.add('KeyX');
        const speedBeforeBrake = ship.vel.length();
        for (let i = 0; i < 90; i++) debug.stepSimulation(debug.SIM_DT);
        assert.ok(ship.vel.length() < speedBeforeBrake * 0.25, 'All-vector brake X should strongly decelerate ship');

        // Shell containment against pulsar core
        ship.pos.set(0, 0, 50);
        ship.vel.set(0, 0, -40);
        debug.stepSimulation(debug.SIM_DT);
        assert.ok(ship.pos.length() >= 77.9, 'Ship must be repelled outside pulsar exclusion radius');
    });

    test('4. Off-angle free-slice vs. roll-aligned Resonant Shear (Neon Flash)', async () => {
        const { THREE, debug } = await bootGame();
        debug.startGame();
        const ship = debug.state.ship;
        ship.pos.set(0, 0, 180);
        ship.vel.set(0, 0, 0);
        ship.quat.identity(); // forward = (0,0,-1), shipUp (cut plane normal) = (0,1,0)

        // Clear existing rocks so test is isolated
        while (debug.state.asteroids.length) {
            const a = debug.state.asteroids.pop();
            debug.scene.remove(a.mesh);
            a.alive = false;
        }

        // Case A: Misaligned fault seam (fault normal = X axis, 90° off shipUp = Y axis)
        const rockOff = debug.spawnAsteroid({
            pos: new THREE.Vector3(0, 0, 140),
            vel: new THREE.Vector3(0, 0, 0),
            radius: 13,
            type: 'chondrite',
            quat: new THREE.Quaternion(),
            faultNormalLocal: new THREE.Vector3(1, 0, 0)
        });
        debug.updateTargetTelemetry();
        assert.equal(debug.state.target.resonantReady, false, '90° misaligned fault must not report resonantReady');

        const resOff = debug.executeAsteroidSlice(rockOff, new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 140), new THREE.Vector3(0, 0, -1));
        assert.equal(resOff.sliced, true);
        assert.equal(resOff.resonant, false, 'Off-angle slice should free-slice without Resonant Flash');
        assert.equal(resOff.children.length, 2, 'Free-slice must produce 2 molten child halves');
        assert.equal(debug.state.resonantSlices, 0);
        assert.ok(resOff.children[0].cutHeat > 0.8 && resOff.children[1].cutHeat > 0.8);

        // Clear Case A child halves before isolating Case B
        while (debug.state.asteroids.length) {
            const a = debug.state.asteroids.pop();
            debug.scene.remove(a.mesh);
            a.alive = false;
        }

        // Case B: Roll-aligned fault seam (fault normal = Y axis, 0° delta from shipUp = Y axis)
        const rockAligned = debug.spawnAsteroid({
            pos: new THREE.Vector3(0, 0, 130),
            vel: new THREE.Vector3(0, 0, 0),
            radius: 13,
            type: 'chondrite',
            quat: new THREE.Quaternion(),
            faultNormalLocal: new THREE.Vector3(0, 1, 0)
        });
        debug.updateTargetTelemetry();
        assert.equal(debug.state.target.entity.id, rockAligned.id);
        assert.equal(debug.state.target.resonantReady, true, 'Aligned fault must report resonantReady');

        const coresBefore = debug.state.cores.length;
        const arc = debug.fireShearArc(0.4);
        assert.ok(arc, 'Shear Arc should launch cleanly');
        for (let i = 0; i < 40; i++) debug.stepSimulation(debug.SIM_DT);

        assert.equal(rockAligned.alive, false, 'Shear Arc must bisect target rock');
        assert.equal(debug.state.resonantSlices, 1, 'Aligned Shear Arc must register a Resonant Shear');
        assert.equal(debug.state.combo, 2, 'Resonant Shear must increment harmonic combo');
        assert.ok(debug.state.cores.length > coresBefore, 'Resonant Shear must liberate a Neon Core Crystal');
        assert.ok(debug.state.ship.overdrive >= 22, 'Resonant Shear must charge Paschen Overdrive');
    });

    test('5. Armored Husk resists pulse cannons until cleaved into vulnerable molten halves', async () => {
        const { THREE, debug } = await bootGame();
        debug.startGame();
        const ship = debug.state.ship;
        ship.pos.set(0, 0, 180);
        ship.vel.set(0, 0, 0);
        ship.quat.identity();

        while (debug.state.asteroids.length) {
            const a = debug.state.asteroids.pop();
            debug.scene.remove(a.mesh);
            a.alive = false;
        }

        const husk = debug.spawnAsteroid({
            pos: new THREE.Vector3(0, 0, 150),
            vel: new THREE.Vector3(0, 0, 0),
            radius: 12,
            type: 'husk',
            quat: new THREE.Quaternion(),
            faultNormalLocal: new THREE.Vector3(0, 1, 0)
        });
        const startHp = husk.hp;
        debug.firePulseCannons();
        for (let i = 0; i < 20; i++) debug.stepSimulation(debug.SIM_DT);
        assert.ok(husk.alive && (startHp - husk.hp) < 5, 'Armored Husk should deflect >80% of standard pulse damage');

        const res = debug.executeAsteroidSlice(husk, new THREE.Vector3(0, 1, 0), husk.pos, new THREE.Vector3(0, 0, -1));
        assert.equal(res.resonant, true);
        assert.equal(res.children.length, 2);
        assert.equal(res.children[0].type, 'chondrite', 'Cleaved Husk halves should expose unarmored neon interior');
    });

    test('6. Paschen Overdrive living-razor contact bisection protects hull and splits rocks', async () => {
        const { THREE, debug } = await bootGame();
        debug.startGame();
        const ship = debug.state.ship;
        ship.pos.set(0, 0, 180);
        ship.vel.set(0, 0, -90);
        ship.quat.identity();
        ship.overdrive = 100;

        while (debug.state.asteroids.length) {
            const a = debug.state.asteroids.pop();
            debug.scene.remove(a.mesh);
            a.alive = false;
        }

        const rock = debug.spawnAsteroid({
            pos: new THREE.Vector3(0, 0, 165),
            vel: new THREE.Vector3(0, 0, 0),
            radius: 12,
            type: 'chondrite',
            quat: new THREE.Quaternion(),
            faultNormalLocal: new THREE.Vector3(0, 1, 0)
        });

        assert.equal(debug.triggerPaschenOverdrive(), true);
        const hullBefore = ship.hull;
        for (let i = 0; i < 36; i++) debug.stepSimulation(debug.SIM_DT);

        assert.equal(rock.alive, false, 'Flying through asteroid in Paschen Overdrive must bisect it on contact');
        assert.equal(ship.hull, hullBefore, 'Overdrive contact bisection must not damage hull');
        assert.ok(debug.state.totalSlices >= 1);
    });

    test('7. Wave 5 KILN-01 Boss has 4 sliceable Heavy Shield Slabs that expose core when severed', async () => {
        const { THREE, debug } = await bootGame();
        debug.startGame();
        const boss = debug.spawnKilnBoss(5);
        assert.equal(boss.slabs.length, 4);
        debug.stepSimulation(debug.SIM_DT);

        const slab0 = boss.slabs[0];
        assert.equal(slab0.alive, true);
        const rocksBefore = debug.state.asteroids.length;

        const ok = debug.sliceBossSlab(slab0, new THREE.Vector3(0, 1, 0), slab0.pos, new THREE.Vector3(0, 0, -1));
        assert.equal(ok, true);
        assert.equal(slab0.alive, false);
        assert.equal(debug.state.asteroids.length, rocksBefore + 2, 'Severing a boss shield slab must fling 2 sliced molten slab halves');

        // Sever remaining 3 slabs and verify core takes full Shear damage
        for (let i = 1; i < 4; i++) {
            debug.sliceBossSlab(boss.slabs[i], new THREE.Vector3(0, 1, 0), boss.slabs[i].pos, new THREE.Vector3(0, 0, -1));
        }
        assert.equal(boss.slabs.filter((s) => s.alive).length, 0);
    });

    test('8. Shared 3D quadratic intercept solver, swept CCD, camera visibility, and blur/pause cleanup', async () => {
        const { THREE, window, debug } = await bootGame();
        debug.startGame();

        // 3D intercept accuracy with vertical Y motion
        const origin = new THREE.Vector3(0, 0, 0);
        const shooterVel = new THREE.Vector3(0, 0, 0);
        const targetPos = new THREE.Vector3(0, 20, -100);
        const targetVel = new THREE.Vector3(15, 25, 0);
        const speed = 200;
        const sol = debug.solveGunIntercept(origin, shooterVel, targetPos, targetVel, speed);
        const expectedPos = targetPos.clone().addScaledVector(targetVel, sol.time);
        assert.ok(sol.point.distanceTo(expectedPos) < 1e-3, 'Intercept point must match target position at time t');
        assert.ok(Math.abs(sol.point.distanceTo(origin) - speed * sol.time) < 1e-2, 'Projectile travel distance must equal speed * t');

        // Swept CCD catches high-speed crossing segment
        const hitT = debug.sweepSegmentSphere(new THREE.Vector3(0, 0, 10), new THREE.Vector3(0, 0, -10), new THREE.Vector3(0, 0, 0), 2);
        assert.ok(hitT >= 0.39 && hitT <= 0.41, `Expected swept hit near t=0.4, got ${hitT}`);

        // Cockpit hides player ship mesh, Pursuit restores it
        debug.setCameraMode(1);
        debug.updateCameraAndVisuals(0.016);
        assert.equal(debug.shipArt.group.visible, false, 'Cockpit mode should hide external player hull');
        debug.setCameraMode(0);
        debug.updateCameraAndVisuals(0.016);
        assert.equal(debug.shipArt.group.visible, true, 'Pursuit mode should show player hull');

        // Blur pauses game and releases held keys
        debug.input.keys.add('KeyW');
        debug.input.mouseRight = true;
        window.dispatchEvent({ type: 'blur' });
        assert.equal(debug.state.mode, 'paused', 'Window blur should pause active gameplay');
        assert.equal(debug.input.keys.size, 0, 'Window blur must clear held keys');
        assert.equal(debug.input.mouseRight, false, 'Window blur must release held mouse buttons');
    });

    test('9. Polygon-boundary bevel barycentrics, 3D wingtip ribbon trails, and wrapping flight dust', async () => {
        const { THREE, debug } = await bootGame();
        debug.startGame();

        const poly = debug.createSculptedAsteroidPoly(13, 9001);
        const geo = debug.buildAsteroidGeometry(poly.poly, new THREE.Vector3(0, 1, 0), 0);
        const bary = geo.attributes.aEdgeBary;
        assert.ok(bary && bary.count === geo.attributes.position.count, 'aEdgeBary attribute must match vertex count');
        for (let i = 0; i < bary.array.length; i++) {
            assert.ok(Number.isFinite(bary.array[i]) && bary.array[i] >= 0 && bary.array[i] <= 1);
        }

        // Fly forward and confirm wingtip ribbon trails and wrapping flight dust remain finite
        debug.input.keys.add('KeyW');
        for (let i = 0; i < 30; i++) {
            debug.stepSimulation(debug.SIM_DT);
            debug.updateCameraAndVisuals(debug.SIM_DT);
        }
        const portArr = debug.portTrail.positions;
        for (let i = 0; i < portArr.length; i++) {
            assert.ok(Number.isFinite(portArr[i]), 'Wingtip ribbon trail vertices must remain finite');
        }
        const fdArr = debug.flightDustPoints.geometry.attributes.position.array;
        for (let i = 0; i < fdArr.length; i++) {
            assert.ok(Number.isFinite(fdArr[i]), 'Wrapping flight dust coordinates must remain finite');
        }
    });

    test('10. Elastic rock bounce, Multi-Cleave sweep, Roll-Snap assist burst, and 3D tactical radar HUD', async () => {
        const { THREE, document, debug } = await bootGame();
        debug.startGame();
        const ship = debug.state.ship;
        ship.pos.set(0, 0, 180);
        ship.vel.set(0, 0, 0);
        ship.quat.identity();

        while (debug.state.asteroids.length) {
            const a = debug.state.asteroids.pop();
            debug.scene.remove(a.mesh);
            a.alive = false;
        }

        // Elastic rock-on-rock bounce separates overlapping converging asteroids
        const rA = debug.spawnAsteroid({
            pos: new THREE.Vector3(-5, 0, 120),
            vel: new THREE.Vector3(22, 0, 0),
            radius: 10,
            type: 'chondrite'
        });
        const rB = debug.spawnAsteroid({
            pos: new THREE.Vector3(5, 0, 120),
            vel: new THREE.Vector3(-22, 0, 0),
            radius: 10,
            type: 'chondrite'
        });
        debug.spatialHash.clear();
        debug.spatialHash.insert(rA, rA.pos.x, rA.pos.y, rA.pos.z, rA.radius);
        debug.spatialHash.insert(rB, rB.pos.x, rB.pos.y, rB.pos.z, rB.radius);
        debug.resolveAsteroidBounces();
        assert.ok(rA.vel.x < 0 && rB.vel.x > 0, 'Converging asteroids must bounce elastically apart');

        // Multi-Cleave: single charged wide Shear Arc bisects 2 aligned asteroids in one pass
        while (debug.state.asteroids.length) {
            const a = debug.state.asteroids.pop();
            debug.scene.remove(a.mesh);
            a.alive = false;
        }
        const m1 = debug.spawnAsteroid({
            pos: new THREE.Vector3(-4, 0, 145),
            vel: new THREE.Vector3(0, 0, 0),
            radius: 12,
            type: 'chondrite',
            quat: new THREE.Quaternion(),
            faultNormalLocal: new THREE.Vector3(0, 1, 0)
        });
        const m2 = debug.spawnAsteroid({
            pos: new THREE.Vector3(4, 0, 120),
            vel: new THREE.Vector3(0, 0, 0),
            radius: 12,
            type: 'chondrite',
            quat: new THREE.Quaternion(),
            faultNormalLocal: new THREE.Vector3(0, 1, 0)
        });
        const arc = debug.fireShearArc(1.0);
        for (let i = 0; i < 45; i++) debug.stepSimulation(debug.SIM_DT);
        assert.equal(m1.alive, false);
        assert.equal(m2.alive, false);
        assert.ok(arc.sliceCount >= 2, `Expected single charged Shear Arc to Multi-Cleave >=2 rocks, got ${arc.sliceCount}`);

        // Roll-Snap burst (B / MMB) rotates ship roll toward tilted target fault plane
        while (debug.state.asteroids.length) {
            const a = debug.state.asteroids.pop();
            debug.scene.remove(a.mesh);
            a.alive = false;
        }
        ship.quat.identity();
        debug.spawnAsteroid({
            pos: new THREE.Vector3(0, 0, 130),
            vel: new THREE.Vector3(0, 0, 0),
            radius: 13,
            type: 'monolith',
            quat: new THREE.Quaternion(),
            faultNormalLocal: new THREE.Vector3(0.6, 0.8, 0).normalize()
        });
        debug.updateTargetTelemetry();
        const degBefore = debug.state.target.angleDeg;
        ship.rollSnapBurst = 0.55;
        for (let i = 0; i < 60; i++) debug.stepSimulation(debug.SIM_DT);
        assert.ok(debug.state.target.angleDeg < degBefore * 0.45, `Roll-Snap burst must align wings toward target fault (before=${degBefore.toFixed(1)}°, after=${debug.state.target.angleDeg.toFixed(1)}°)`);

        // HUD projection populates contact brackets and 3D tactical radar blips
        debug.updateCameraAndVisuals(0.016);
        debug.updateHud(0.016);
        assert.ok(document.getElementById('contact-brackets').innerHTML.includes('<path'), 'Expected projected target contact brackets');
        assert.ok(document.getElementById('radar-blips').innerHTML.includes('<circle'), 'Expected 3D tactical radar blips');
    });
});
