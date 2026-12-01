"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../src/physics.js");
const scenes = require("../src/scenes-prototype.js");
const layout = require("../src/warm-window-layout.js");
const cat = require("../src/warm-window-cat.js");

const scene = layout.createScene(scenes.getSceneById("b2-iki-cati-arasi"));
const route = P.compileRoute(scene.segments);
const cfg = P.getConfig(scene);
const project = layout.createProjection(scene, route);

test("B2 starts with both shadow bridges closed", () => {
  const state = P.makeState(scene);
  assert.equal(state.lampU, .44);
  assert.deepEqual(route.gaps.map(g => P.isGapOpen(state.shadows, g, cfg.pawRadius)), [false, false]);
});

test("the sheet aligns on the right and the towel on the left in disjoint intervals", () => {
  const [sheet, towel] = P.scanGapIntervals(scene, 1000);
  assert.equal(sheet.intervals.length, 1);
  assert.equal(towel.intervals.length, 1);
  assert.ok(sheet.minU > .45 && sheet.maxU - sheet.minU >= .15);
  assert.ok(towel.maxU < .40 && sheet.minU - towel.maxU >= .15);
  for (const window of [sheet, towel]) {
    const lamp = P.evaluateRail(scene.rail, (window.minU + window.maxU) / 2);
    const shadows = P.castAllShadows(scene, lamp);
    const i = window.gapIndex;
    assert.ok(P.isGapOpen([shadows[i]], route.gaps[i], cfg.pawRadius));
  }
});

test("crossing both gaps earns three stars with one middle-roof stop or none", () => {
  assert.equal(scene.parStops, 1);
  for (const stops of [1, 0]) {
    const state = P.makeState(scene);
    state.phase = "walking";
    for (let tick = 0; tick < 2400 && state.phase === "walking"; tick++) {
      const crossedFirst = state.catDist >= route.gaps[0].endDist;
      if (crossedFirst && state.stopsUsed < stops) assert.ok(P.stopCat(scene, state));
      const direction = crossedFirst ? -Number(state.lampU > .20) : Number(state.lampU < .62);
      P.advance(scene, state, 1 / 120, direction);
      assert.equal(state.unsupportedFor, 0);
    }
    assert.equal(state.phase, "home");
    assert.equal(state.stopsUsed, stops);
    assert.equal(P.getCompletionRating(scene, state).stars, 3);
  }
});

test("the rail clears its stops and each cloth stands on its own roof behind the cat", () => {
  const [a, b] = scene.rail.points;
  const left = scene.roofs[0];
  assert.equal(a.y, b.y);
  assert.ok(a.y - left.y > 20 && a.y - left.y < 45);
  assert.ok(a.x - 25 > left.x && b.x + 25 < left.x + left.w);
  assert.deepEqual(scene.cloths.map(c => c.kind), ["sheet", "towel"]);
  scene.cloths.forEach((cloth, i) => {
    const roof = scene.roofs[i];
    for (const post of [cloth.a, cloth.b]) {
      assert.ok(post.x > roof.x && post.x < roof.x + roof.w);
      assert.ok(post.y > roof.y && post.y < roof.y + roof.h);
      assert.ok(post.x > b.x + 25 && post.y < 285);
    }
  });
});

test("the whole cat silhouette clears every lamp position throughout B2", () => {
  const poseAt = cat.createGait(route, scene.roofs[0], project);
  const lamps = P.sampleRail(scene.rail, 150).map(p => layout.lampFrame(p, project, 173 / 300));
  for (let distance = 0; distance < route.totalLength + 2; distance += 2) {
    const pose = poseAt(distance);
    const c = Math.cos(pose.pitch), s = Math.sin(pose.pitch);
    // Use the same padded sprite bounds as the terrace clearance test.
    const bounds = [[-32, -10], [206, -10], [-32, 143], [206, 143]].map(([x, y]) => ({
      x: pose.x + ((x - 98) * c - (y - 126) * s) * pose.scale,
      y: pose.y + ((x - 98) * s + (y - 126) * c) * pose.scale,
    }));
    const left = Math.min(...bounds.map(p => p.x)), right = Math.max(...bounds.map(p => p.x));
    const top = Math.min(...bounds.map(p => p.y)), bottom = Math.max(...bounds.map(p => p.y));
    for (const lamp of lamps) {
      const dx = Math.max(left - lamp.x - lamp.width, lamp.x - right, 0);
      const dy = Math.max(top - lamp.y - lamp.height, lamp.y - bottom, 0);
      assert.ok(Math.hypot(dx, dy) > 12);
    }
  }
});

test("all five projection bands follow the painted edges and stay ordered on canvas", () => {
  const cuts = [70, 460, 610, 760, 890, 1200];
  assert.deepEqual(layout.projectionCuts(scene, route), cuts);
  for (const [i, x] of cuts.entries()) {
    assert.deepEqual(project({ x, y: 95 }), { x: [208, 498, 565, 701, 825, 1040][i], y: 314 });
    assert.deepEqual(project({ x, y: 560 }), { x: [12, 448, 589, 835, 992, 1280][i], y: 646 });
  }
  for (const y of [95, 112, 285, 345, 560]) {
    let previous = -Infinity;
    for (let x = cuts[0]; x <= cuts.at(-1); x += 2) {
      const point = project({ x, y });
      assert.ok(point.x > previous && point.x >= 0 && point.x <= 1280);
      assert.ok(point.y >= 0 && point.y <= 720);
      previous = point.x;
    }
  }
});
