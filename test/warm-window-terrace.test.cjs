"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const physics = require("../src/physics.js");
const scenes = require("../src/scenes-prototype.js");
const layout = require("../src/warm-window-layout.js");
const light = require("../src/warm-window-light.js");
const cat = require("../src/warm-window-cat.js");

const scene = layout.createScene(scenes.getSceneById("b1-sicak-pencere"));
const route = physics.compileRoute(scene.segments);
const project = layout.createProjection(scene, route);
const poseAt = cat.createGait(route, scene.roofs[0], project);

test("only the fully occluded region supports the cat as the lamp moves", () => {
  let partial = 0, dark = 0;
  for (const u of [0, .22, .42, .5, .67, .8, 1]) {
    const lamp = physics.evaluateRail(scene.rail, u);
    const samples = physics.shadowLights(lamp, scene.shadowSourceRadius)
      .map(source => physics.castClothShadow(source, scene.cloths[0], scene.bounds));
    const [umbra] = physics.castAllShadows(scene, lamp);
    for (let x = 460.3; x < 1100; x += 9) {
      for (let y = 175.7; y < 500; y += 7) {
        const coverage = samples.filter(poly => physics.contains(poly, x, y)).length;
        assert.equal(physics.contains(umbra, x, y), coverage === samples.length);
        if (coverage === samples.length) dark++;
        else if (coverage > 0) partial++;
      }
    }
  }
  assert.ok(partial > 100 && dark > 100);
});

test("withdrawing the lit bridge during a crossing makes the cat fall after its warning", () => {
  const s = physics.makeState(scene);
  s.phase = "walking";
  let pulledAway = false, warned = false;
  for (let i = 0; i < 2300 && s.phase === "walking"; i++) {
    if (s.catDist > route.gaps[0].startDist + 20) pulledAway = true;
    physics.advance(scene, s, 1 / 120, pulledAway ? 1 : Number(s.lampU < .49));
    if (s.unsupportedFor > 0) warned = true;
  }
  assert.ok(pulledAway && warned);
  assert.equal(s.phase, "falling");
});

test("the rail runs along the back wall with room for its stops and the laundry posts", () => {
  const [a, b] = scene.rail.points;
  const roof = scene.roofs[0];
  assert.equal(a.y, b.y);
  assert.ok(a.y - roof.y > 20 && a.y - roof.y < 45);
  assert.ok(a.x - 25 > roof.x && b.x + 25 < roof.x + roof.w);
  assert.ok(scene.cloths.every(c => [c.a, c.b].every(p => p.x > b.x + 25 && p.y > b.y + 20)));
});

test("the floor lamp clears the entire cat silhouette throughout both paths", () => {
  const lamps = Array.from({ length: 151 }, (_, i) =>
    layout.lampFrame(physics.evaluateRail(scene.rail, i / 150), project, 173 / 300));
  for (let d = 0; d < route.totalLength + 1; d += 2) {
    const pose = poseAt(d);
    const c = Math.cos(pose.pitch), s = Math.sin(pose.pitch);
    // Include additional room around the painted tile for the swinging tail and toes.
    const bounds = [[-32, -10], [206, -10], [-32, 143], [206, 143]].map(([x, y]) => ({
      x: pose.x + ((x - 98) * c - (y - 126) * s) * pose.scale,
      y: pose.y + ((x - 98) * s + (y - 126) * c) * pose.scale,
    }));
    const left = Math.min(...bounds.map(p => p.x)), right = Math.max(...bounds.map(p => p.x));
    const top = Math.min(...bounds.map(p => p.y)), bottom = Math.max(...bounds.map(p => p.y));
    for (const f of lamps) {
      const dx = Math.max(left - f.x - f.width, f.x - right, 0);
      const dy = Math.max(top - f.y - f.height, f.y - bottom, 0);
      assert.ok(Math.hypot(dx, dy) > 12);
    }
  }
});

test("paw swings have a continuous hand-off and a bounded peak speed on the approach", () => {
  let fastest = 0;
  for (let d = 124; d < 186; d += .125) {
    const a = poseAt(d), b = poseAt(d + .125);
    a.feet.forEach((pad, i) => {
      const next = b.feet[i];
      fastest = Math.max(fastest, Math.hypot(next.x - pad.x, next.y - pad.y) / .125);
      if (pad.planted && next.planted) assert.deepEqual(next, pad);
    });
  }
  assert.ok(fastest > 2 && fastest < 3.7);
});

test("stone and cloth receive light from the moving filament, with a base on the roof plane", () => {
  const near = physics.evaluateRail(scene.rail, 0), far = physics.evaluateRail(scene.rail, 1);
  const frame = layout.lampFrame(near, project, 173 / 300);
  assert.ok(Math.abs(frame.y + frame.height * .975 - project(near).y) < 1e-9);
  assert.ok(Math.abs(frame.y + frame.height * .51 - project(near, near.z).y) < 1e-9);
  for (const [here, away] of [[near, far], [far, near]]) {
    assert.ok(light.floorLight(here, here.x, here.y) > 10 * light.floorLight(away, here.x, here.y));
  }
  const cloth = scene.cloths[0];
  const dx = cloth.b.x - cloth.a.x, dy = cloth.b.y - cloth.a.y, len = Math.hypot(dx, dy);
  const onCloth = lamp => light.incident(lamp, cloth.a.x, cloth.a.y, cloth.top, -dy / len, dx / len, 0);
  assert.ok(onCloth(far) > 3 * onCloth(near));
});

test("the terrace rail opens the full shadow bridge for the crossing and a three-star finish", () => {
  const [window] = physics.scanGapIntervals(scene, 300);
  assert.ok(window.minU > .25 && window.minU < .33 && window.maxU > .65 && window.maxU < .73);
  const state = physics.makeState(scene);
  state.phase = "walking";
  for (let i = 0; i < 2400 && state.phase === "walking"; i++) {
    physics.advance(scene, state, 1 / 120, state.lampU < .495 ? 1 : 0);
  }
  assert.equal(state.phase, "home");
  assert.equal(physics.getCompletionRating(scene, state).stars, 3);
});
