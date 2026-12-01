"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../src/physics.js");
const scenes = require("../src/scenes-prototype.js");
const layout = require("../src/warm-window-layout.js");
const cat = require("../src/warm-window-cat.js");

const scene = layout.createScene(scenes.getSceneById("b3-ince-golge"));
const route = P.compileRoute(scene.segments);
const cfg = P.getConfig(scene);
const project = layout.createProjection(scene, route);
const [firstGap, liveGap] = route.gaps;
const tick = 1 / 120;

test("B3 starts with both shadow bridges closed", () => {
  const state = P.makeState(scene);
  assert.equal(state.lampU, .10);
  assert.deepEqual(scene.liveTrackGaps, [1]);
  assert.deepEqual(route.gaps.map(gap => P.isGapOpen(state.shadows, gap, cfg.pawRadius)), [false, false]);
});

test("the sheet opens a wide static interval, while a fixed lamp cannot carry the cat across the diagonal", () => {
  const [sheet, narrow] = P.scanGapIntervals(scene, 1000);
  assert.equal(sheet.intervals.length, 1);
  assert.ok(sheet.minU > .12);
  assert.ok(sheet.maxU - sheet.minU >= .25);
  assert.deepEqual(narrow.intervals, []);

  for (let step = 0; step <= 40; step++) {
    const u = step / 40;
    const state = P.makeState({ ...scene, startU: u });
    state.phase = "walking";
    state.catDist = liveGap.startDist;
    while (state.phase === "walking" && state.catDist < liveGap.endDist) {
      P.advance(scene, state, tick, 0);
    }
    assert.equal(state.lampU, u);
    assert.equal(state.phase, "falling", `Fixed lamp at u=${u} carried the cat across`);
    assert.ok(state.catDist < liveGap.endDist);
  }
});

test("a static first bridge and a left sweep earn three stars with zero or one stop", () => {
  assert.equal(scene.parStops, 1);
  for (const stops of [0, 1]) {
    const state = P.makeState(scene);
    state.phase = "walking";
    let firstGapU;
    let liveGapStartU;
    let liveGapEndU;
    for (let frame = 0; frame < 2400 && state.phase === "walking"; frame++) {
      if (state.catDist >= firstGap.endDist && state.stopsUsed < stops) {
        assert.ok(P.stopCat(scene, state));
      }
      let direction = 0;
      if (state.catDist < firstGap.startDist && state.lampU < .88) direction = 1;
      if (state.catDist >= liveGap.startDist && state.catDist < liveGap.endDist) direction = -1;
      if (state.activeGapIndex === 0) {
        firstGapU ??= state.lampU;
        assert.equal(state.lampU, firstGapU);
        assert.ok(P.isGapOpen(state.shadows, firstGap, cfg.pawRadius));
      }
      P.advance(scene, state, tick, direction);
      assert.equal(state.unsupportedFor, 0, `Warning at distance ${state.catDist} with ${stops} stops`);
      if (state.activeGapIndex === 1) {
        liveGapStartU ??= state.lampU;
        liveGapEndU = state.lampU;
      }
    }
    assert.equal(state.phase, "home");
    assert.equal(state.stopsUsed, stops);
    assert.ok(firstGapU > scene.startU);
    assert.ok(liveGapEndU < liveGapStartU);
    assert.equal(P.getCompletionRating(scene, state).stars, 3);
  }
});

test("the vertical rail clears its stops and the cloth posts fit on their roofs", () => {
  const [front, back] = scene.rail.points;
  const [entrance, middle] = scene.roofs;
  const [sheet, narrow] = scene.cloths;
  assert.equal(front.x, back.x);
  assert.equal(P.railLength(scene.rail), 186);
  const inside = (point, roof) => point.x > roof.x && point.x < roof.x + roof.w &&
    point.y > roof.y && point.y < roof.y + roof.h;
  for (const x of [front.x - 5, front.x + 5]) {
    assert.ok(inside({ x, y: front.y + 25 + 2.8 }, entrance));
    assert.ok(inside({ x, y: back.y - 25 - 2.8 }, entrance));
  }
  for (const post of [sheet.a, sheet.b]) assert.ok(inside(post, entrance));
  for (const post of [narrow.a, narrow.b]) {
    assert.ok(inside(post, middle));
    assert.ok(post.y < liveGap.from.y);
  }
});

test("the whole cat silhouette clears every lamp position throughout B3", () => {
  const poseAt = cat.createGait(route, scene.roofs[0], project);
  const lamps = P.sampleRail(scene.rail, 150).map(p => layout.lampFrame(p, project, 173 / 300));
  for (let distance = 0; distance < route.totalLength + 2; distance += 2) {
    const pose = poseAt(Math.min(distance, route.totalLength));
    const c = Math.cos(pose.pitch), s = Math.sin(pose.pitch);
    // Use the padded sprite bounds from the B1 and B2 clearance tests.
    const bounds = [[-32, -10], [206, -10], [-32, 143], [206, 143]].map(([x, y]) => ({
      x: pose.x + ((x - 98) * c - (y - 126) * s) * pose.scale,
      y: pose.y + ((x - 98) * s + (y - 126) * c) * pose.scale,
    }));
    const left = Math.min(...bounds.map(p => p.x)), right = Math.max(...bounds.map(p => p.x));
    const top = Math.min(...bounds.map(p => p.y)), bottom = Math.max(...bounds.map(p => p.y));
    for (const lamp of lamps) {
      const dx = Math.max(left - lamp.x - lamp.width, lamp.x - right, 0);
      const dy = Math.max(top - lamp.y - lamp.height, lamp.y - bottom, 0);
      assert.ok(Math.hypot(dx, dy) > 12, `Lamp clearance at distance ${distance}`);
    }
  }
});

test("the calibrated projection keeps all three roofs strictly on canvas and ordered left to right", () => {
  const cuts = [70, 460, 610, 760, 940, 1200];
  const back = [[216, 362], [462, 362], [540, 328], [648, 328], [764, 314], [1036, 294]];
  const front = [[8, 640], [436, 640], [603, 622], [837, 622], [964, 540], [1280, 504]];
  assert.deepEqual(layout.projectionCuts(scene, route), cuts);
  for (const [i, x] of cuts.entries()) {
    assert.deepEqual(project({ x, y: 95 }), { x: back[i][0], y: back[i][1] });
    assert.deepEqual(project({ x, y: 560 }), { x: front[i][0], y: front[i][1] });
  }
  for (let y = 95; y <= 560; y++) {
    const projectedCuts = cuts.map(x => project({ x, y }).x);
    assert.ok(projectedCuts.every((x, i) => i === 0 || x > projectedCuts[i - 1]));
  }
  for (const roof of scene.roofs) {
    for (let y = roof.y; y <= roof.y + roof.h; y++) {
      let previous = -Infinity;
      for (let x = roof.x; x <= roof.x + roof.w; x += 2) {
        const point = project({ x, y });
        assert.ok(point.x > previous && point.x > 0 && point.x <= 1280);
        assert.ok(point.y > 0 && point.y < 720);
        previous = point.x;
      }
    }
  }
  // The rail and its stops stay inside the clean stone floor.
  for (const pt of [
    ...P.sampleRail(scene.rail, 40),
    { x: scene.rail.points[0].x, y: scene.rail.points[0].y + 25 },
    { x: scene.rail.points[1].x, y: scene.rail.points[1].y - 25 },
  ]) {
    const p = project(pt);
    assert.ok(p.x > 100 && p.x < 440 && p.y > 362 && p.y < 540, `Rail point out of clean stone bounds: ${JSON.stringify(p)}`);
  }
});
