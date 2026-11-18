import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";

const url = new URL("../../../experiments/games/space-combat/asteroids/astra-6-2/index.html", import.meta.url);
const html = readFileSync(url, "utf8");
const source = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
const library = process.env.ASTRA_THREE_MODULE || join(tmpdir(), "astra-three-r174", "three.module.js");
let THREE;
try {
    THREE = await import(pathToFileURL(library));
} catch (error) {
    if (process.env.ASTRA_THREE_MODULE) throw error;
    THREE = await import(pathToFileURL("/tmp/astra-three-r174/three.module.js"));
}
assert.equal(THREE.REVISION, "174");
const context = vm.createContext({});
const imported = new vm.SyntheticModule(Object.keys(THREE), function () {
    for (const key of Object.keys(THREE)) this.setExport(key, THREE[key]);
}, { context });
const names = "STEP,strata,carveGeode,axisAt,orientGeode,toLocal,toWorld,route,traceShell,hullContact,sealTime,barrierTime,newRun,steerShip,stepFlight,rock,fireGun,updateShots,sphereTime,makeShip,createGeodeArt,buildRockShapes";
const production = new vm.SourceTextModule(source + "\nexport {" + names + "};", { context, identifier: url.href });
await production.link(specifier => {
    assert.equal(specifier, "three");
    return imported;
});
await production.evaluate();
const api = production.namespace;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const bodies = () => Array.from(api.strata, api.carveGeode);
const near = (a, b, eps = 1e-5) => assert.ok(Math.abs(a - b) < eps, a + " vs " + b);

test("every bent passage is open along the actual drawn centerline and solid across its walls", () => {
    for (const body of bodies()) {
        api.orientGeode(body, 19);
        const rendered = body.geometry.attributes.position;
        assert.equal(body.bins.reduce((sum, bin) => sum + bin.length, 0) * 3, rendered.count);
        for (let i = 0; i < 40; i++) {
            const a = api.route(body, i / 40), b = api.route(body, (i + 1) / 40);
            assert.equal(api.traceShell(body, a, b), Infinity);
            assert.equal(api.hullContact(body, a, b, 1.18), null);
        }
        const local = api.axisAt(body.spec, .39), radial = local.clone().add(v(30, 8, 0));
        const a = api.toWorld(body, local), b = api.toWorld(body, radial);
        assert.ok(api.traceShell(body, a, b) < 1);
        const contact = api.hullContact(body, a, b, 1.18);
        assert.ok(contact);
        assert.ok(contact.normal.dot(b.clone().sub(a)) < 0);
    }
});

test("the rock query and the rendered Three.js mesh agree for angled and rolled rays", () => {
    for (const body of bodies()) {
        api.orientGeode(body, 41);
        const mesh = new THREE.Mesh(body.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
        mesh.position.copy(body.center); mesh.quaternion.copy(body.orientation); mesh.updateMatrixWorld();
        let wallHits = 0;
        for (let i = 1; i < 20; i++) {
            const a = api.route(body, i / 20), b = a.clone().add(v(Math.sin(i) * 53, Math.cos(i) * 59, 13));
            const ray = new THREE.Raycaster(a, b.clone().sub(a).normalize(), 0, a.distanceTo(b));
            const hit = ray.intersectObject(mesh)[0];
            const time = api.traceShell(body, a, b);
            if (hit) { near(time, hit.distance / a.distanceTo(b)); wallHits++; }
            else assert.equal(time, Infinity, "a ray leaving through a mouth must stay clear");
        }
        assert.ok(wallHits >= 16);
        mesh.material.dispose();
    }
});

test("pitch changes the direction of thrust in world Y and roll rotates the strafe plane", () => {
    const g = api.newRun(bodies());
    g.pose.identity(); g.velocity.set(0, 0, 0);
    for (let i = 0; i < 90; i++) api.steerShip(g, { pitch: 1, thrust: 1 }, api.STEP);
    assert.ok(g.velocity.y > 5 && g.velocity.z < -4);
    g.pose.setFromAxisAngle(v(0,0,1), Math.PI / 2); g.velocity.set(0, 0, 0);
    for (let i = 0; i < 30; i++) api.steerShip(g, { strafe: 1 }, api.STEP);
    assert.ok(g.velocity.y > 3 && Math.abs(g.velocity.x) < .001);
    near(g.pose.length(), 1);
});

test("barrier blocks a shot at the entrance but an open bore carries the shot onward", () => {
    const g = api.newRun(bodies()), b = g.bodies[0];
    const a = api.toWorld(b, v(0, 0, b.spec.half + 2)), z = api.route(b, .1);
    assert.ok(api.sealTime(b, a, z) < 1);
    assert.equal(api.traceShell(b, a, z), Infinity);
    g.rocks.length = 0; g.shots.length = 0;
    const behind = api.rock(g, z.clone(), v(0,0,0), 0);
    const shoot = () => {
        g.shots.push({ p: a.clone(), old: a.clone(), v: z.clone().sub(a).multiplyScalar(120), life: 1 });
        api.updateShots(g, b, api.STEP);
    };
    for (let i = 0; i < 4; i++) shoot();
    assert.equal(g.phase, "ingress");
    assert.ok(g.rocks.includes(behind));
    shoot();
    assert.ok(!g.rocks.includes(behind));
});

test("asteroids fragment in 3D and the sounding obeys its recharge timer", () => {
    const g = api.newRun(bodies()), b = g.bodies[0];
    g.rocks.length = 0;
    const p = g.position.clone().add(v(12, 0, 0)), parent = api.rock(g, p, v(0,0,0), 2);
    for (let i = 0; i < 4; i++) {
        g.shots.push({ p: p.clone(), old: p.clone(), v: v(0,0,-100), life: 1 });
        api.updateShots(g, b, api.STEP);
    }
    assert.ok(!g.rocks.includes(parent));
    assert.equal(g.rocks.length, 2); assert.ok(g.rocks.every(r => r.tier === 1));
    api.stepFlight(g, { scan: true });
    assert.equal(g.scanTime, 0);
    api.stepFlight(g, { scan: true });
    assert.equal(g.scanTime, api.STEP);
    assert.ok(g.scanOrigin.distanceTo(g.position) < .001);
});

test("a collapse timeout ends the run and a fresh sortie restores hull and seals", () => {
    const g = api.newRun(bodies());
    g.phase = "escape"; g.clock = api.STEP / 2;
    api.stepFlight(g, {});
    assert.equal(g.phase, "lost");
    const stopped = g.time; api.stepFlight(g, { thrust: 1 }); assert.equal(g.time, stopped);
    const fresh = api.newRun(bodies());
    assert.equal(fresh.phase, "breach"); assert.equal(fresh.hull, 100); assert.equal(fresh.seal, 4);
});

test("the flight and sounding scene builds from finite production geometry", () => {
    const sprite = new THREE.Texture(), fleet = [api.makeShip(sprite).root];
    for (const [i, body] of bodies().entries()) {
        const art = api.createGeodeArt(body, sprite, i);
        assert.equal(art.sounding.material.depthTest, false);
        assert.ok(art.sounding.geometry.attributes.position.count > 1000);
        fleet.push(art.root);
    }
    for (const root of fleet) root.traverse(object => {
        const data = object.geometry?.attributes.position;
        if (data) assert.ok(data.array.every(Number.isFinite));
    });
});

test("a pilot can breach, collect, and physically fly out of all three rotating geodes", () => {
    const g = api.newRun(bodies()), dt = api.STEP, log = [];
    let stage = -1, checkpoint = false;
    for (let i = 0; i < 120 * 240 && g.phase !== "won" && g.phase !== "lost"; i++) {
        const b = g.bodies[g.sector];
        if (stage !== g.sector) { stage = g.sector; checkpoint = false; }
        const local = api.toLocal(b, g.position), t = (b.spec.half - local.z) / (2 * b.spec.half);
        let goal, cruise;
        if (g.phase === "breach") {
            const nearEntrance = api.toWorld(b, v(0, 0, b.spec.half + 31));
            if (g.position.distanceTo(nearEntrance) < 7) checkpoint = true;
            goal = checkpoint ? api.route(b, .025) : nearEntrance;
            cruise = checkpoint ? 0 : Math.min(23, g.position.distanceTo(goal) * .65);
        } else {
            const progress = Math.max(0, t);
            const target = g.phase === "ingress" ? Math.min(.53, progress + .077) : Math.min(1, progress + .082);
            goal = api.route(b, target); cruise = g.phase === "ingress" ? 11 : 14;
            if (g.phase === "escape" && t > .92) goal = api.toWorld(b, v(0, 0, -b.spec.half - 12));
        }
        const aim = goal.clone().sub(g.position).applyQuaternion(g.pose.clone().invert()).normalize();
        const yaw = Math.atan2(aim.x, -aim.z), pitch = Math.asin(Math.max(-1, Math.min(1, aim.y)));
        const speed = g.velocity.length(), aligned = Math.abs(yaw) < .42 && Math.abs(pitch) < .42;
        const input = {
            yaw: Math.max(-1,Math.min(1,yaw*2.6)), pitch: Math.max(-1,Math.min(1,pitch*2.9)),
            thrust: aligned && speed < cruise ? 1 : 0, brake: !aligned || speed > cruise + 1,
            fire: aligned && (g.phase !== "breach" || checkpoint), scan: i % 400 === 0,
        };
        api.stepFlight(g, input);
        for (const e of g.events) if (["breach","capture","collapse"].includes(e.type)) log.push(e.type);
        g.events.length = 0;
    }
    assert.equal(g.phase, "won", JSON.stringify({phase:g.phase,sector:g.sector,clock:g.clock,hull:g.hull,log}));
    assert.equal(g.recovered, 3);
    assert.deepEqual(log, Array(3).fill(["breach","capture","collapse"]).flat());
});
