import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const html = readFileSync(new URL("../../../experiments/games/space-combat/asteroids/codex/gpt-6-sunskip/index.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)];
const context = vm.createContext({});
for (const [,id,source] of scripts) {
    const script = new vm.Script(source, {filename:id+".js"});
    if (id !== "race-control") script.runInContext(context);
}
const {
    ghostAt, DT, F, X, Y, O, spin, rotate, local, sub, len, dot, add, unit, clamp,
    tick, newHeat, sweep, aim, waypoint, rock, updateShots, passage, shardPosition,
    openRing, cameraPose, buildKestrel, buildRock, titlePose, toScreen, GATE, BOLT
} = vm.runInContext(`({ghostAt, DT, F, X, Y, O, spin, rotate, local, sub, len, dot, add, unit, clamp,
    tick, newHeat, sweep, aim, waypoint, rock, updateShots, passage, shardPosition,
    openRing, cameraPose, buildKestrel, buildRock, titlePose, toScreen, GATE, BOLT})`,context);

function empty() {
    const g = newHeat();
    g.rocks.length = 0;
    return g;
}
function fly(g,n,input={}) {
    for (let i=0;i<n;i++) tick(g,input);
}
const near=(a,b,epsilon=1e-8)=>assert.ok(Math.abs(a-b)<epsilon, a+" expected "+b);

test("standalone scripts and deterministic, finite mesh buffers",()=>{
    assert.equal(scripts.length,7);
    assert.doesNotMatch(html, /<script[^>]+src=|<link\b|\bfetch\(|https?:\/\//);
    for (const buffer of [buildKestrel(), ...[2,3,4].map(k=>buildRock(7,k))]) {
        assert.equal(buffer.length%30,0);
        assert.ok(buffer.length>100);
        assert.ok(buffer.every(Number.isFinite));
        for (let i=0;i<buffer.length;i+=10) near(len(buffer.slice(i+3,i+6)),1);
    }
    assert.deepEqual(buildRock(0,3),buildRock(0,3));
});

test("local pitch, yaw, banked strafe, reverse, brake and norm survive sustained turns",()=>{
    const g=empty();
    tick(g,{yaw:.2,pitch:.15});
    const f=rotate(g.q,F);
    assert.ok(f[0]>0 && f[1]>0);
    g.q=spin([0,0,1],Math.PI/2);
    fly(g,30,{strafe:1});
    assert.ok(g.p[1]>1);
    fly(g,40,{thrust:-1});
    assert.ok(g.p[2]>1);
    const speed=len(g.v);
    fly(g,60,{brake:true});
    assert.ok(len(g.v)<speed*.02);
    fly(g,900,{yaw:.08,pitch:-.05,roll:1});
    near(Math.hypot(...g.q),1);
    near(dot(rotate(g.q,X),rotate(g.q,Y)),0);
});

test("continuous 3D contact rejects altitude misses and chooses the first body on a fast sweep",()=>{
    near(sweep([-8,0,0],[8,0,0],[0,-8,0],[0,8,0],Math.SQRT2),7/16);
    assert.equal(sweep([-8,0,2],[8,0,2],[0,-8,0],[0,8,0],1),Infinity);
    const g=empty();
    const far=rock(g,[0,0,-8],O,1), close=rock(g,[0,0,-4],O,1);
    g.shots.push({p:O,v:[0,0,-1800],life:1});
    updateShots(g);
    assert.equal(close.hp,1);
    assert.equal(far.hp,2);
});

test("lead pip and real muzzle agree for a moving target, large rocks split",()=>{
    const g=empty(), b=rock(g,[0,0,-120],[22,14,0],9,"stone",1);
    const solution=aim(g);
    assert.equal(solution.target,b);
    const time=len(sub(solution.point,solution.origin))/BOLT;
    near(len(sub(solution.point,add(b.p,b.v,time))),0);
    tick(g,{fire:true});
    assert.ok(dot(unit(g.shots[0].v),unit(sub(solution.point,solution.origin)))>.999999);
    fly(g,48);
    assert.equal(g.rocks.length,2);
    assert.ok(g.rocks.every(r=>r.r<5));
});

test("a missed ring survives for the return leg, crossing works from either direction",()=>{
    const g=empty();
    openRing(g,{p:O,index:0},F);
    const r=g.rings[0];
    near(passage(r,[0,2,4],[0,2,-4]),2);
    near(passage(r,[0,2,-4],[0,2,4]),2);
    assert.equal(passage(r,[0,0,4],[0,0,2]),Infinity);
    g.p=[GATE+2,0,.2]; g.v=[0,0,-70];
    tick(g,{});
    assert.equal(g.cleared,0);
    assert.equal(g.rings.length,1);
    g.p=[0,0,-.1]; g.v=[0,0,65]; g.hull=3;
    tick(g,{});
    assert.equal(g.cleared,1);
    assert.equal(g.perfect,1);
    assert.equal(g.hull,4);
    near(g.clock,59-2*DT);
    assert.equal(g.rings.length,0);
    assert.equal(g.shots.length,12);
    g.shots.forEach((s,i)=>near(len(sub(shardPosition(r,i),s.p)),0));
    fly(g,12);
    assert.equal(g.cleared,1);
});

test("volley originates on the aperture and physically opens another sunstone",()=>{
    const g=empty();
    const sun=rock(g,[0,0,-160],O,16,"sun",6);
    openRing(g,{p:O,index:0},F);
    g.p=[0,0,.1]; g.v=[0,0,-55];
    tick(g,{});
    assert.equal(sun.hp,6);
    fly(g,120);
    assert.equal(sun.hp,0);
    assert.equal(g.frags,1);
    assert.equal(g.rings.length,1);
    assert.equal(g.rings[0].p,sun.p);
});

test("flanking passes chain, expiration clears multiplier, hull and timeout terminate",()=>{
    const g=empty();
    for (let i=0;i<2;i++) {
        openRing(g,{p:[7,0,-5-i*12],index:i},F);
    }
    fly(g,60,{boost:true,assist:false});
    assert.equal(g.perfect,0);
    assert.equal(g.mult,2);
    assert.equal(g.score,2700);
    fly(g,850);
    assert.equal(g.mult,1);
    g.clock=.001;
    tick(g,{});
    assert.equal(g.status,"lost");
    const before=JSON.stringify(g);
    fly(g,60,{fire:true});
    assert.equal(JSON.stringify(g),before);
    const fatal=empty();
    fatal.hull=1;
    rock(fatal,[0,0,-4],O,4);
    tick(fatal,{});
    assert.equal(fatal.status,"lost");
});

test("rough asteroid between boom and ship retracts the camera, cockpit uses the real nose",()=>{
    const g=empty();
    const boom=cameraPose(g,"chase",1.6);
    rock(g,[0,2.5,9],O,2);
    const safe=cameraPose(g,"chase",1.6);
    assert.ok(len(safe.eye)<len(boom.eye)-5);
    const cockpit=cameraPose(g,"grid",1.6);
    assert.equal(cockpit.eye,g.p);
    assert.equal(cockpit.q,g.q);
});

test("title airframe projects inside wide and portrait viewports",()=>{
    const mesh=buildKestrel();
    for (const aspect of [.45,.63,.91,1,1.38,1.78,2.3]) for (const t of [0,7,19,27,32]) {
        const {p,q,cam}=titlePose(aspect,t);
        for (let j=0;j<mesh.length;j+=30) {
            const u=toScreen(cam,add(p,rotate(q,mesh.slice(j,j+3))),aspect,1);
            assert.ok(u.x>=0 && u.x<=aspect && u.y>=0 && u.y<=1,"aspect "+aspect);
        }
    }
});

function pilot(g) {
    const mark=waypoint(g), v=local(g.q,sub(mark.p,g.p)), d=len(v);
    const angle=Math.atan2(Math.hypot(v[0],v[1]),-v[2]);
    const turn=x=>clamp(x*.078,-DT*1.87,DT*1.87);
    const yaw=turn(Math.atan2(v[0],-v[2]));
    const pitch=turn(Math.atan2(v[1],Math.hypot(v[0],v[2])));
    const boost=angle<.48 && (mark.kind==="ring" || d>113);
    return {yaw,pitch,boost,thrust:!boost && angle<.46 && d>75?1:0,
        brake:angle>.54 || (!boost && d<=75),fire:angle<.2};
}

test("complete all heats using turn, throttle, brake and fire only", t=>{
    let bank=0, count=0, flares=0;
    for (let i=0;i<3;i++) {
        const g=newHeat(i,bank);
        while (g.status==="race" && g.t<120) {
            tick(g,pilot(g));
            flares+=g.events.filter(e=>e.type==="flare").length;
            g.events.length=0;
        }
        assert.equal(g.status,"clear");
        assert.equal(g.cleared,5+2*i);
        assert.equal(g.rings.length,0);
        assert.ok(g.score>bank && g.frags>0);
        bank=g.score;
        count+=g.cleared;
        t.diagnostic("Heat "+(i+1)+" in "+g.t.toFixed(2)+" s, "+g.frags+" shard kills, total "+bank);
    }
    assert.equal(count,21);
    assert.ok(flares>0);
});

test("personal ghost samples flight ticks and interpolates without changing the race",()=>{
    const g=empty();
    fly(g,120,{boost:true,yaw:.01});
    assert.equal(g.trace.length,21);
    const run=JSON.parse(JSON.stringify({time:g.t, trace:g.trace}));
    const end=ghostAt(run,g.t);
    near(len(sub(end.p,g.p)),0,.009);
    near(Math.hypot(...end.q),1);
    const half=ghostAt(run,.475);
    near(len(sub(half.p,add(ghostAt(run,.45).p,sub(ghostAt(run,.5).p,ghostAt(run,.45).p),.5))),0);
    assert.equal(ghostAt(run,-.02),null);
    assert.equal(ghostAt(run,1.1),null);
    assert.equal(g.rocks.length,0);
});
