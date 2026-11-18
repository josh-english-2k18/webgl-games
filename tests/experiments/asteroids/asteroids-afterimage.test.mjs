import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const html = readFileSync(new URL("../../../experiments/games/space-combat/asteroids/codex/gpt-6/index.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)];
const context = vm.createContext({});
for (const [ , id, source] of scripts) {
    const script = new vm.Script(source, { filename: id + ".js" });
    if (id !== "flight-deck") script.runInContext(context);
}
const {
    createFlight, stepFlight, rewindFlight, beginSector, frameAt, makeRock, emitShot, contactTime,
    buildSkiff, buildStone, TAPE_LENGTH, STEP, SECTORS,
} = vm.runInContext("({createFlight, stepFlight, rewindFlight, beginSector, frameAt, makeRock, emitShot, contactTime, buildSkiff, buildStone, TAPE_LENGTH, STEP, SECTORS})", context);

function practice() {
    const game = createFlight(1200, 700);
    // Keep the sector open while isolating the recorder from unrelated hazards.
    makeRock(game, 0, 60, 65, 0, 0);
    game.sector = 1;
    return game;
}
function ticks(game, count, input = {}) {
    for (let i = 0; i < count; i++) stepFlight(game, input);
}

test("records exactly three seconds of poses and reproduces every shot after a seam crossing", () => {
    const game = practice();
    Object.assign(game.pilot, { x: 1130, y: 360, vx: 180, angle: 0 });
    ticks(game, TAPE_LENGTH - 1, { fire: true, thrust: 1 });
    assert.equal(rewindFlight(game), false);
    stepFlight(game, { fire: true, thrust: 1 });
    const first = frameAt(game, 0).pose;
    const last = frameAt(game, TAPE_LENGTH - 1).pose;
    assert.ok(first.x > last.x, "the recorded flight crosses the right seam");
    const frames = Array.from({ length: TAPE_LENGTH }, (_, i) => frameAt(game, i));
    const expectedShots = frames.filter(frame => frame.shot).map(frame => frame.shot);
    const total = game.score;
    game.events.length = 0;
    assert.ok(rewindFlight(game));
    assert.equal(game.pilot.x, first.x);
    assert.equal(game.pilot.vx, first.vx);
    assert.equal(game.score, total);
    assert.equal(rewindFlight(game), false);
    for (let i = 1; i < TAPE_LENGTH; i++) {
        stepFlight(game, { turn: 1 });
        assert.equal(game.echo.pose, frames[i].pose);
    }
    const played = game.events.filter(e => e.type === "shot" && e.echo);
    assert.equal(played.length, expectedShots.length);
    played.forEach((shot, i) => {
        assert.equal(shot.x, expectedShots[i].x);
        assert.equal(shot.y, expectedShots[i].y);
    });
    stepFlight(game, {});
    assert.equal(game.echo, null);
});

test("a recorded round crosscuts the old impact after its rock drifts away", () => {
    const game = practice();
    Object.assign(game.pilot, { x: 200, y: 340, angle: 0 });
    const rock = makeRock(game, 2, 395, 328, 0, 54);
    ticks(game, 12);
    stepFlight(game, { fire: true });
    ticks(game, 348);
    assert.equal(game.frameCount, TAPE_LENGTH);
    assert.equal(rock.hp, 3);
    assert.ok(rock.y - rock.liveMark.y > rock.radius * 2);
    assert.ok(rewindFlight(game));
    ticks(game, 95);
    assert.equal(game.crosscuts, 1);
    assert.equal(game.score, 540);
    assert.deepEqual(Array.from(game.rocks, r => r.tier), [0]);
});

test("same-timeline shots split rocks and expired imprints cannot crosscut", () => {
    const game = practice();
    game.pilot.guard = 10;
    const rock = makeRock(game, 1, 300, 120, 0, 0);
    const bolt = { x: rock.x, y: rock.y, vx: 500, vy: 0 };
    emitShot(game, bolt, false);
    stepFlight(game, {});
    assert.equal(rock.hp, 1);
    ticks(game, 4 / STEP + 1);
    emitShot(game, bolt, true);
    stepFlight(game, {});
    assert.equal(game.crosscuts, 0);
    assert.equal(game.score, 95);
    assert.equal(game.rocks.length, 3);
    assert.ok(game.rocks.every(r => r.tier === 0));
});

test("moving targets and ship hulls share continuous contact at a wrap boundary", () => {
    const game = createFlight(1200, 700);
    const rock = makeRock(game, 0, 3, 350, -120, 0);
    assert.equal(contactTime(game, 1190, 350, 18, 0, rock, 4), 9 / 19);
    assert.equal(contactTime(game, 1190, 370, 18, 0, rock, 4), Infinity);
    Object.assign(game.pilot, { x: 1197, y: 350, guard: 0 });
    stepFlight(game, {});
    assert.equal(game.hull, 2);
    ticks(game, 30);
    assert.equal(game.hull, 2, "recovery covers successive contacts");
});

test("bolts hit the first target along their sweep regardless of rock array order", () => {
    const game = practice();
    const far = makeRock(game, 0, 114, 130, 0, 0);
    const close = makeRock(game, 0, 110, 130, 0, 0);
    far.radius = close.radius = 2;
    emitShot(game, { x: 105, y: 130, vx: 1380, vy: 0 }, false);
    stepFlight(game, {});
    assert.ok(game.rocks.includes(far));
    assert.ok(!game.rocks.includes(close));
});

test("cleared sectors repair one hull and the fourth clearance ends the run", () => {
    const game = createFlight(1000, 700);
    beginSector(game);
    for (let sector = 1; sector <= SECTORS.length; sector++) {
        assert.equal(game.sector, sector);
        assert.equal(game.rocks.length, 4 + sector);
        game.rocks.length = 0;
        game.hull = 1;
        ticks(game, 205);
        if (sector < SECTORS.length) assert.equal(game.hull, 2);
    }
    assert.equal(game.status, "won");
    const time = game.time;
    stepFlight(game, { fire: true, rewind: true });
    assert.equal(game.time, time);
});

test("terminal collision freezes the run and a fresh flight clears the tape and score", () => {
    const game = practice();
    Object.assign(game.pilot, { x: 60, y: 65, guard: 0 });
    game.hull = 1;
    stepFlight(game, {});
    assert.equal(game.status, "lost");
    assert.equal(rewindFlight(game), false);
    const fresh = createFlight(1000, 700);
    assert.equal(fresh.hull, 3);
    assert.equal(fresh.frameCount, 0);
    assert.equal(fresh.score, 0);
    assert.equal(fresh.echo, null);
});

test("both render paths receive finite, nonempty interleaved triangle geometry", () => {
    for (const mesh of [buildSkiff(), ...Array.from({length:10}, (_,i) => buildStone(197+i*619))]) {
        assert.ok(mesh.length > 500);
        assert.equal(mesh.length % 30, 0);
        assert.ok(mesh.every(Number.isFinite));
        for (let i = 0; i < mesh.length; i += 10) {
            assert.ok(Math.abs(Math.hypot(mesh[i+3],mesh[i+4],mesh[i+5])-1) < .00001);
        }
    }
});

test("the final relay survives one timeline and yields to a recorded crosscut", () => {
    const game = practice();
    game.sector = 3;
    beginSector(game);
    const core = game.rocks.find(r => r.core);
    assert.ok(core);
    Object.assign(core, { x: 395, y: 328, vx: 0, vy: 54 });
    game.rocks = [core];
    Object.assign(game.pilot, { x: 200, y: 340, angle: 0 });
    stepFlight(game, { fire: true });
    ticks(game, 360);
    assert.ok(core.liveMark);
    assert.equal(core.hp, 1);
    assert.ok(game.rocks.includes(core));
    assert.ok(rewindFlight(game));
    ticks(game, 310);
    assert.equal(game.status, "won");
    assert.equal(game.crosscuts, 1);
    assert.equal(game.score, 1200);
});
