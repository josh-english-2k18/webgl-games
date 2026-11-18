/**
 * Nonbrowser production-module regressions for DIAMOND ANVIL (gemini-4-carbon/index.html).
 * Executes the shipped inline module against Three.js r174 with lightweight GPU pass stubs;
 * CPU checks verify simulation math, phase-compression state machines, sp3 cascades, and shader/buffer hygiene,
 * not rendered WebGL appearance, GPU frame rate, audio feel, or manual playtesting.
 *
 * Run from webgl-games/:
 *   node --experimental-vm-modules --test tests/experiments/asteroids/asteroids-carbon.test.mjs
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
const htmlPath = join(repo, 'experiments/games/space-combat/asteroids/gemini-4-carbon/index.html');
const html = await readFile(htmlPath, 'utf8');
const modules = [...html.matchAll(/<script\b[^>]*\btype=["']module["'][^>]*>([\s\S]*?)<\/script>/gi)];
assert.equal(modules.length, 1, 'Expected exactly one inline game module');

const source = modules[0][1];
const rendererPattern = /new THREE\.WebGLRenderer\(\{[^}]*\}\)/g;
assert.equal([...source.matchAll(rendererPattern)].length, 1, 'Expected one WebGLRenderer instantiation');
const executable = source.replace(rendererPattern, 'globalThis.__gpuRenderer');
const moduleLineOffset = html.slice(0, modules[0].index + modules[0][0].indexOf('>') + 1).split('\n').length - 1;
const SIM_DT = 1 / 120;

async function findThreeR174() {
    const candidates = [
        process.env.CARBON_THREE_MODULE && resolve(process.env.CARBON_THREE_MODULE),
        process.env.ASTRA_THREE_MODULE && resolve(process.env.ASTRA_THREE_MODULE),
        '/tmp/carbon-three-r174/three.module.js',
        join(tmpdir(), 'carbon-three-r174', 'three.module.js'),
        '/tmp/astra-three-r174/three.module.js',
        join(tmpdir(), 'astra-three-r174', 'three.module.js'),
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
    constructor(tagName = 'div', ownerDocument = null) {
        this.tagName = tagName.toUpperCase();
        this.ownerDocument = ownerDocument;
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
        this.value = '';
        this.checked = false;
        this.text = '';
        this.offsetWidth = 100;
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

    get textContent() {
        return this.text + this.children.map((c) => c.textContent).join('');
    }
    set textContent(v) {
        this.children = [];
        this.text = v == null ? '' : String(v);
    }
    get className() {
        return [...this.classes].join(' ');
    }
    set className(v) {
        this.classes.clear();
        String(v || '').split(/\s+/).filter(Boolean).forEach((c) => this.classes.add(c));
    }

    getContext(kind) {
        return kind === 'webgl2' ? {} : null;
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
        this.listeners.set(type, (this.listeners.get(type) || []).filter((cb) => cb !== fn));
    }
    dispatch(type, init = {}) {
        const evt = {
            target: this,
            preventDefault() {},
            stopPropagation() {},
            ...init
        };
        for (const cb of this.listeners.get(type) || []) cb(evt);
    }
}

function buildMockDocument() {
    const doc = new ElementStub('document');
    doc.body = new ElementStub('body', doc);
    doc.documentElement = new ElementStub('html', doc);
    doc.activeElement = doc.body;
    doc.hidden = false;
    doc.pointerLockElement = null;
    doc.exitPointerLock = () => { doc.pointerLockElement = null; };

    const byId = new Map();
    for (const m of html.matchAll(/\bid="([^"]+)"/g)) {
        const el = new ElementStub('div', doc);
        el.id = m[1];
        doc.body.appendChild(el);
        byId.set(m[1], el);
    }

    const shotBtns = ['chase', 'cockpit', 'orbital', 'drift'].map((shot) => {
        const b = new ElementStub('button', doc);
        b.dataset.shot = shot;
        return b;
    });
    const labBtns = [
        'compress-all', 'cleave-now', 'fill-quake', 'upgrade-all',
        'spawn-annealer', 'spawn-boss', 'next-wave', 'clear-field', 'toggle-invuln', 'self-check'
    ].map((lab) => {
        const b = new ElementStub('button', doc);
        b.dataset.lab = lab;
        return b;
    });

    doc.getElementById = (id) => byId.get(id) || null;
    doc.createElement = (tag) => new ElementStub(tag, doc);
    doc.querySelectorAll = (sel) => {
        if (sel === '[data-shot]') return shotBtns;
        if (sel === '[data-lab]') return labBtns;
        return [];
    };
    return doc;
}

class GpuPass {
    constructor(argA, argB) {
        if (argA && argA.uniforms) this.uniforms = structuredClone(argA.uniforms);
        if (typeof argB === 'number') this.strength = argB;
    }
}
class GpuComposer {
    constructor() {
        this.passes = [];
        this.renders = 0;
    }
    setPixelRatio() {}
    setSize() {}
    addPass(p) { this.passes.push(p); }
    render() { this.renders++; }
}

const addonExports = {
    'three/addons/postprocessing/EffectComposer.js': { EffectComposer: GpuComposer },
    'three/addons/postprocessing/RenderPass.js': { RenderPass: GpuPass },
    'three/addons/postprocessing/UnrealBloomPass.js': { UnrealBloomPass: GpuPass },
    'three/addons/postprocessing/ShaderPass.js': { ShaderPass: GpuPass },
    'three/addons/postprocessing/OutputPass.js': { OutputPass: GpuPass }
};

const exposeTail = `
globalThis.__carbon = {
    THREE, SIM_DT, WORLD_R_MIN, SHELL_R0, COMBAT_R_MAX, MACH_THRESHOLD_SPEED, DIAMOND_THRESHOLD,
    state, input, player, scene, camera, composer, gradePass, beamBatcher, constellationLinks,
    orbitalDust, shardSystem, sparkSystem, asteroids, annealers, projectiles, pickupPool, ui,
    getFullereneBoss: () => fullereneBoss,
    seedRng, stepSimulation, animate, resetRun, clearAllThreats, updateDomHud, onAnvilDown, onAnvilUp,
    createAsteroid, compressAsteroid, firePrimaryGuns, triggerAnvilShock, fireCleaveBeam,
    resolveBrillouinCascade, triggerSupercriticalNucleation, spawnAnnealer, spawnFullereneBoss,
    solveGunIntercept, isGunSolution, sweepSegmentSphere, getForward, getRight, getUp,
    setCameraShot, togglePause, setDirectorOpen, carbonOpticalGradeShader
};
`;

async function bootCarbon() {
    const document = buildMockDocument();
    const window = new ElementStub('window');
    let nowMs = 1000;
    const rafQueue = new Map();
    let rafId = 0;
    const consoleErrors = [];

    const canvas = new ElementStub('canvas', document);
    canvas.requestPointerLock = () => {
        document.pointerLockElement = canvas;
        return Promise.resolve();
    };

    Object.assign(window, {
        innerWidth: 1440,
        innerHeight: 900,
        devicePixelRatio: 1.5,
        WebGL2RenderingContext: class {},
        matchMedia: () => ({ matches: false })
    });

    const renderer = {
        domElement: canvas,
        outputColorSpace: null,
        toneMapping: null,
        toneMappingExposure: 1,
        setPixelRatio() {},
        setSize() {}
    };

    const context = vm.createContext(vm.constants.DONT_CONTEXTIFY);
    Object.assign(context, {
        window,
        document,
        performance: { now: () => nowMs },
        console: { ...console, error: (...args) => consoleErrors.push(args) },
        requestAnimationFrame: (cb) => { rafQueue.set(++rafId, cb); return rafId; },
        cancelAnimationFrame: (id) => rafQueue.delete(id),
        setTimeout: () => 1,
        clearTimeout: () => {},
        __gpuRenderer: renderer
    });

    const coreMod = new vm.SourceTextModule(threeFiles.coreCode, {
        context,
        identifier: join(dirname(threeFiles.path), 'three.core.js')
    });
    const threeMod = new vm.SourceTextModule(threeFiles.moduleCode, {
        context,
        identifier: threeFiles.path
    });
    await threeMod.link(() => coreMod);
    await threeMod.evaluate();

    const appMod = new vm.SourceTextModule(executable + exposeTail, {
        context,
        identifier: htmlPath,
        lineOffset: moduleLineOffset
    });
    await appMod.link((specifier) => {
        if (specifier === 'three') return threeMod;
        const exp = addonExports[specifier];
        assert.ok(exp, `Unexpected import specifier: ${specifier}`);
        return new vm.SyntheticModule(Object.keys(exp), function () {
            for (const [k, v] of Object.entries(exp)) this.setExport(k, v);
        }, { context, identifier: specifier });
    });
    await appMod.evaluate({ timeout: 15000 });
    assert.equal(consoleErrors.length, 0, `Startup console errors: ${JSON.stringify(consoleErrors)}`);

    const g = context.__carbon;
    return Object.assign(g, {
        window,
        document,
        step(count = 1) {
            for (let i = 0; i < count; i++) {
                g.state.visualTime += SIM_DT;
                g.stepSimulation(SIM_DT);
            }
        },
        tickFrame(dtSeconds) {
            const cbs = [...rafQueue.values()];
            rafQueue.clear();
            nowMs += dtSeconds * 1000;
            if (cbs.length > 0) cbs[cbs.length - 1](nowMs);
        }
    });
}

describe('DIAMOND ANVIL (Gemini 4 Carbon) production module', () => {
    test('boots cleanly into live Wave 1 with readiness flags and passing self-diagnostics', async () => {
        const g = await bootCarbon();
        assert.equal(g.window.__diamondAnvilReady, true);
        assert.equal(g.window.__asteroidsCarbonReady, true);
        assert.equal(g.window.__asteroids3DReady, true);

        const diag = g.window.__asteroidsCarbonDiagnostics.run();
        assert.equal(diag.ok, true, `Failed diagnostics: ${diag.failed.join(', ')}`);
        assert.ok(g.asteroids.length >= 6, 'Expected Wave 1 asteroid field on load');
        assert.ok(g.state.diamondsActive >= 1, 'Expected at least one pre-crystallized seed diamond on frame 0');
    });

    test('maintains orthonormal 6-DOF quaternion flight, pitched vertical climb, retro, brake, and shell bounds', async () => {
        const g = await bootCarbon();
        g.clearAllThreats();
        g.player.position.set(0, 0, g.SHELL_R0);
        g.player.velocity.set(0, 0, 0);
        g.player.orientation.identity();

        // Pitch nose upward and thrust -> ship must climb cleanly in +Y without planar clamping
        g.input.keys.ArrowUp = true;
        g.step(35);
        g.input.keys.ArrowUp = false;

        g.input.keys.KeyW = true;
        g.input.keys.KeyQ = true;
        g.step(80);
        g.input.keys.KeyW = false;
        g.input.keys.KeyQ = false;

        assert.ok(Math.abs(g.player.position.y) > 2.5, `Expected 3D vertical displacement, got y=${g.player.position.y}`);
        const speedAfterBurn = g.player.velocity.length();
        assert.ok(speedAfterBurn > 8, 'Expected forward velocity buildup');

        // Orthonormality check after simultaneous pitch + roll
        const f = g.getForward(g.player.orientation, new g.THREE.Vector3());
        const r = g.getRight(g.player.orientation, new g.THREE.Vector3());
        const u = g.getUp(g.player.orientation, new g.THREE.Vector3());
        assert.ok(Math.abs(f.dot(r)) < 1e-6 && Math.abs(f.dot(u)) < 1e-6 && Math.abs(r.dot(u)) < 1e-6);

        // All-vector inertial space brake (KeyX)
        g.input.keys.KeyX = true;
        g.step(90);
        g.input.keys.KeyX = false;
        assert.ok(g.player.velocity.length() < speedAfterBurn * 0.2, 'Expected space brake to bleed velocity');

        // Inner white-dwarf corona boundary repulsor
        g.player.position.set(0, 0, g.WORLD_R_MIN - 10);
        g.player.velocity.set(0, 0, -25);
        g.step(2);
        assert.ok(g.player.position.length() >= g.WORLD_R_MIN - 1e-4, 'Player breached white-dwarf minimum radius');
    });

    test('fixed 120 Hz accumulator produces frame-rate independent trajectories at 30 Hz vs 120 Hz', async () => {
        const g30 = await bootCarbon();
        const g120 = await bootCarbon();
        for (const g of [g30, g120]) {
            g.clearAllThreats();
            g.player.position.set(0, 5, g.SHELL_R0);
            g.player.velocity.set(0, 0, 0);
            g.player.orientation.identity();
            g.input.keys.KeyW = true;
            g.input.keys.KeyA = true;
        }

        // Advance exactly 0.5 seconds (15 frames at 30 Hz vs 60 frames at 120 Hz)
        for (let i = 0; i < 15; i++) g30.tickFrame(1 / 30);
        for (let i = 0; i < 60; i++) g120.tickFrame(1 / 120);

        const posDiff = g30.player.position.distanceTo(g120.player.position);
        assert.ok(posDiff < 1e-4, `Expected identical 120 Hz trajectory, drift=${posDiff}`);
    });

    test('Anvil GPa shockwave and supersonic Mach wake compress sp2 Graphite into sp3 Diamonds', async () => {
        const g = await bootCarbon();
        g.clearAllThreats();
        g.player.position.set(0, 0, g.SHELL_R0);
        g.player.velocity.set(0, 0, 0);

        const rockA = g.createAsteroid({
            mineral: 'graphite',
            size: 'large',
            position: new g.THREE.Vector3(0, 0, g.SHELL_R0 - 22),
            velocity: new g.THREE.Vector3(0, 0, 0),
            compression: 0.15
        });
        assert.equal(rockA.diamondTimer, 0);

        g.state.anvilCooldown = 0;
        const count = g.triggerAnvilShock(0.8);
        assert.equal(count, 1);
        assert.ok(rockA.diamondTimer > 8.0, 'Expected Graphite rock to lock into Diamond phase');
        assert.equal(rockA.material.uniforms.uDiamondLock.value, 1.0);

        // Supersonic Mach-cone grazing wake compression
        const rockB = g.createAsteroid({
            mineral: 'lonsdaleite',
            size: 'medium',
            position: new g.THREE.Vector3(6.5, 0, g.SHELL_R0 - 14),
            velocity: new g.THREE.Vector3(0, 0, 0),
            compression: 0.72
        });
        g.player.orientation.setFromAxisAngle(new g.THREE.Vector3(0, 1, 0), Math.PI);
        g.player.velocity.set(0, 0, -44); // Above MACH_THRESHOLD_SPEED (32)
        g.step(40);
        assert.ok(rockB.diamondTimer > 0, 'Expected supersonic Mach wake to crystallize nearby strained rock');
    });

    test('Brillouin UV Cleave refracts across multi-hop 3D Diamond constellations and scales score', async () => {
        const g = await bootCarbon();
        g.seedRng(42);
        g.clearAllThreats();
        g.player.position.set(0, 0, g.SHELL_R0);
        g.player.velocity.set(0, 0, 0);
        g.player.orientation.setFromAxisAngle(new g.THREE.Vector3(0, 1, 0), Math.PI); // Facing -Z

        // Place a 3-hop 3D constellation of crystallized Diamonds along the orbital shell (outside WORLD_R_MIN)
        const d0 = g.createAsteroid({
            mineral: 'graphite',
            size: 'small',
            position: new g.THREE.Vector3(0, 0, g.SHELL_R0 - 28),
            velocity: new g.THREE.Vector3(0, 0, 0),
            compression: 1.2
        });
        const d1 = g.createAsteroid({
            mineral: 'graphite',
            size: 'small',
            position: new g.THREE.Vector3(38, 18, g.SHELL_R0 - 44),
            velocity: new g.THREE.Vector3(0, 0, 0),
            compression: 1.2
        });
        const d2 = g.createAsteroid({
            mineral: 'lonsdaleite',
            size: 'small',
            position: new g.THREE.Vector3(78, 34, g.SHELL_R0 - 58),
            velocity: new g.THREE.Vector3(0, 0, 0),
            compression: 1.2
        });

        g.step(2);
        const beforeScore = g.state.score;
        const fired = g.fireCleaveBeam();
        assert.equal(fired, true);

        assert.equal(d0.alive, false, 'Seed diamond should cleave');
        assert.equal(d1.alive, false, 'Hop-1 3D diamond should cleave via sp3 refraction');
        assert.equal(d2.alive, false, 'Hop-2 3D diamond should cleave via sp3 refraction');
        assert.ok(g.state.peakHop >= 2, `Expected peakHop >= 2, got ${g.state.peakHop}`);
        assert.ok(g.state.score > beforeScore + 400, 'Expected compounded Brillouin cascade score');
        assert.ok(g.shardSystem.pool.some((s) => s.active), 'Expected 3D cleavage shards spawned');
    });

    test('converged Carbon-Arc guns hit moving 3D targets and respect Y-altitude separation', async () => {
        const g = await bootCarbon();
        g.clearAllThreats();
        g.player.position.set(0, 0, g.SHELL_R0);
        g.player.velocity.set(0, 0, 0);
        g.player.orientation.setFromAxisAngle(new g.THREE.Vector3(0, 1, 0), Math.PI);

        // Rock displaced high in Y above flat boresight line without tracking -> shots along Z must miss
        const highRock = g.createAsteroid({
            mineral: 'graphite',
            size: 'medium',
            position: new g.THREE.Vector3(0, 38, g.SHELL_R0 - 34),
            velocity: new g.THREE.Vector3(0, 0, 0),
            compression: 0
        });
        const startHpHigh = highRock.hp;
        // Aim far enough outside tracking cone so barrels fire straight along -Z
        highRock.group.position.set(0, 48, g.SHELL_R0 - 20);
        highRock.prevPos.copy(highRock.group.position);
        g.step(1);
        g.firePrimaryGuns();
        g.step(45);
        assert.equal(highRock.hp, startHpHigh, 'Expected 3D Y-separated rock to miss flat Z shots');

        // Moving target inside forward fire-control cone -> quadratic intercept converges and scores hits
        g.clearAllThreats();
        const movingRock = g.createAsteroid({
            mineral: 'graphite',
            size: 'large',
            position: new g.THREE.Vector3(-8, 4, g.SHELL_R0 - 46),
            velocity: new g.THREE.Vector3(14, -3, 2),
            compression: 0
        });
        const hpBefore = movingRock.hp;
        g.step(2);
        g.firePrimaryGuns();
        g.step(65);
        assert.ok(movingRock.hp < hpBefore, 'Expected solveGunIntercept converged cannons to hit moving 3D target');
    });

    test('Annealer enemy thermally graphitizes Diamonds and Fullerene C-60 boss facets crack under shock', async () => {
        const g = await bootCarbon();
        g.clearAllThreats();
        g.player.position.set(0, 0, g.SHELL_R0);

        const diamondRock = g.createAsteroid({
            mineral: 'graphite',
            size: 'large',
            position: new g.THREE.Vector3(0, 0, g.SHELL_R0 - 45),
            velocity: new g.THREE.Vector3(0, 0, 0),
            compression: 1.2
        });
        const initialTimer = diamondRock.diamondTimer;
        g.spawnAnnealer(new g.THREE.Vector3(8, 0, g.SHELL_R0 - 45));

        // 1 second of simulation: natural decay is 1.0s, Annealer thermal beam accelerates decay > 2.5s!
        g.step(120);
        assert.ok(initialTimer - diamondRock.diamondTimer > 2.2, 'Expected Annealer induction beam to accelerate graphitization');

        // Fullerene C-60 boss facet crystallization
        g.clearAllThreats();
        const boss = g.spawnFullereneBoss(new g.THREE.Vector3(0, 0, g.SHELL_R0 - 24));
        assert.equal(boss.facets.filter((f) => f.crystallized).length, 0);
        g.state.anvilCooldown = 0;
        g.triggerAnvilShock(1.0);
        assert.ok(boss.facets.some((f) => f.crystallized), 'Expected Anvil shockwave to crystallize C-60 fullerene facet');
    });

    test('camera modes, pause/director input cleanup, geometry finiteness, and shader hygiene hold', async () => {
        const g = await bootCarbon();

        g.setCameraShot('cockpit');
        assert.equal(g.player.hullGroup.visible, false, 'Cockpit view must hide exterior ship hull');
        g.setCameraShot('chase');
        assert.equal(g.player.hullGroup.visible, true, 'Chase view must restore exterior ship hull');

        // Input cleanup on pause & director open
        g.input.keys.KeyW = true;
        g.input.mouseFire = true;
        g.togglePause(true);
        assert.equal(g.input.keys.KeyW, false);
        assert.equal(g.input.mouseFire, false);
        g.togglePause(false);

        g.input.keys.KeyD = true;
        g.setDirectorOpen(true);
        assert.equal(g.input.keys.KeyD, false);
        g.setDirectorOpen(false);

        // Verify all geometries have finite floats, zero PointsMaterial, and clean GLSL shaders
        const shaders = [g.carbonOpticalGradeShader];
        g.scene.traverse((obj) => {
            if (obj.geometry && obj.geometry.attributes) {
                for (const [attrName, attr] of Object.entries(obj.geometry.attributes)) {
                    for (let i = 0; i < Math.min(attr.array.length, 600); i++) {
                        assert.ok(Number.isFinite(attr.array[i]), `Non-finite ${attrName} value at ${i}`);
                    }
                }
            }
            if (obj.isPoints) {
                assert.notEqual(obj.material.type, 'PointsMaterial', 'Raw THREE.PointsMaterial is prohibited');
            }
            if (obj.material && obj.material.isShaderMaterial) {
                shaders.push(obj.material);
            }
        });

        assert.ok(shaders.length >= 6, 'Expected custom ShaderMaterials in scene');
        for (const sh of shaders) {
            for (const code of [sh.vertexShader, sh.fragmentShader]) {
                assert.equal(typeof code, 'string');
                const opens = (code.match(/\{/g) || []).length;
                const closes = (code.match(/\}/g) || []).length;
                assert.equal(opens, closes, 'Unbalanced GLSL braces');
            }
        }
        assert.doesNotMatch(
            g.carbonOpticalGradeShader.fragmentShader,
            /clamp\s*\(\s*col\s*,\s*0\.0\s*,\s*1\.0\s*\)/,
            'Optical grade shader must not clamp HDR color to [0, 1] before ACES OutputPass'
        );
    });

    test('renders constellation links, thruster/muzzle/charge VFX, Target Track HUD, and C-60 boss shell containment + volley', async () => {
        const g = await bootCarbon();
        g.clearAllThreats();
        g.player.position.set(0, 0, g.SHELL_R0);
        g.player.velocity.set(0, 0, 0);
        g.player.orientation.setFromAxisAngle(new g.THREE.Vector3(0, 1, 0), Math.PI);

        // 1. Live Brillouin constellation links connect in-range SP3 Diamonds & populate Target Track HUD
        const dA = g.createAsteroid({
            mineral: 'lonsdaleite',
            size: 'large',
            position: new g.THREE.Vector3(0, 0, g.SHELL_R0 - 38),
            velocity: new g.THREE.Vector3(0, 0, 0),
            compression: 1.2
        });
        g.createAsteroid({
            mineral: 'lonsdaleite',
            size: 'medium',
            position: new g.THREE.Vector3(24, 0, g.SHELL_R0 - 38),
            velocity: new g.THREE.Vector3(0, 0, 0),
            compression: 1.2
        });
        g.step(2);
        g.updateDomHud();
        assert.ok(g.constellationLinks.activePairs >= 1, 'Expected live Brillouin constellation preview link between in-range diamonds');
        assert.ok(!g.ui.targetPanel.classList.contains('idle'), 'Expected Target Track HUD panel to lock active forward target');
        assert.equal(g.ui.targetPhase.textContent, 'SP3 LOCK');
        assert.match(g.ui.targetChain.textContent, /\b1 hop\b/);

        // 2. Thruster exhaust, gun muzzle flash, hit-confirm marker, and 3D Anvil charge ring
        g.input.keys.KeyW = true;
        g.step(10);
        g.input.keys.KeyW = false;
        assert.ok(g.sparkSystem.pool.some((s) => s.active), 'Expected thruster exhaust sparks emitted during burn');

        g.onAnvilDown();
        g.step(30);
        assert.ok(g.player.anvilAuraMat.opacity > 0.25, 'Expected visible 3D Anvil charge aura while charging');
        g.onAnvilUp();

        const hpBefore = dA.hp;
        g.firePrimaryGuns();
        g.step(40);
        assert.ok(dA.hp < hpBefore, 'Expected shot impact');
        assert.ok(g.state.hitMarkerTimer > 0, 'Expected reticle hitMarkerTimer armed on impact');

        // 3. BeamBatcher ring rotation when saturated never starves slot 0 only
        g.beamBatcher.clear();
        for (let i = 0; i < g.beamBatcher.maxSegments + 4; i++) {
            g.beamBatcher.spawn(
                new g.THREE.Vector3(0, 0, i),
                new g.THREE.Vector3(1, 0, i),
                0x72f2ff,
                0.3,
                0.5
            );
        }
        assert.equal(g.beamBatcher.head, 4, 'Expected saturated BeamBatcher to advance rotating ring head');

        // 4. Annealer & C-60 boss radial shell bounds + active aimed boss slag volley
        g.clearAllThreats();
        const ann = g.spawnAnnealer(new g.THREE.Vector3(0, 0, g.WORLD_R_MIN - 20));
        const boss = g.spawnFullereneBoss(new g.THREE.Vector3(0, 0, g.WORLD_R_MIN - 20));
        boss.pulseTimer = 0.05;
        g.step(10);
        assert.ok(ann.group.position.length() >= g.WORLD_R_MIN, 'Annealer must stay outside BPM-37093 minimum radius');
        assert.ok(boss.group.position.length() >= g.WORLD_R_MIN, 'Fullerene C-60 boss must stay outside BPM-37093 minimum radius');
        assert.ok(g.projectiles.some((p) => p.active && p.hostile), 'Expected C-60 boss pulse to fire hostile slag volley');
    });
});
