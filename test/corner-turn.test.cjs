"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../src/physics.js");
const scenes = require("../src/scenes-prototype.js");
const layout = require("../src/warm-window-layout.js");
const cat = require("../src/warm-window-cat.js");

const scene = layout.createScene(scenes.getSceneById("b4-kose-donusu"));
const route = P.compileRoute(scene.segments);
const cfg = P.getConfig(scene);
const project = layout.createProjection(scene, route);
const [firstGap, secondGap] = route.gaps;
const [start, corner, end] = scene.rail.points;
const stopCorners = [
  ...[-2.8, 2.8].flatMap(along => [-7.4, 7.4].map(across => ({
    x: start.x + across, y: start.y + 25 + along,
  }))),
  ...[-2.8, 2.8].flatMap(along => [-5, 5].map(across => ({
    x: end.x - 25 + along, y: end.y + across,
  }))),
];
const tick = 1 / 120;

test("B4 starts with both shadow bridges closed", () => {
  const state = P.makeState(scene);
  assert.equal(state.lampU, 0);
  assert.deepEqual(route.gaps.map(gap => P.isGapOpen(state.shadows, gap, cfg.pawRadius)), [false, false]);
});

test("each gap opens in one wide interval on its own leg of the L-corner", () => {
  const [sheet, terracotta] = P.scanGapIntervals(scene, 1000);
  const firstLeg = start.y - corner.y;
  const cornerU = firstLeg / (firstLeg + corner.x - end.x);

  assert.equal(sheet.intervals.length, 1);
  assert.ok(sheet.maxU - sheet.minU >= .30);
  assert.ok(sheet.minU > .05);
  assert.ok(sheet.maxU < cornerU - .08);

  assert.equal(terracotta.intervals.length, 1);
  assert.ok(terracotta.maxU - terracotta.minU >= .15);
  assert.ok(terracotta.minU > cornerU + .08);
});

test("two static crossings earn three stars with zero or one stop", () => {
  assert.equal(scene.parStops, 1);
  const [firstU, secondU] = P.scanGapIntervals(scene, 1000).map(({ minU, maxU }) => (minU + maxU) / 2);
  const lampStep = cfg.lampSpeed * tick / P.railLength(scene.rail);

  for (const stops of [0, 1]) {
    const state = P.makeState(scene);
    state.phase = "walking";
    let firstCrossingU;
    let secondCrossingU;
    for (let frame = 0; frame < 2400 && state.phase === "walking"; frame++) {
      if (state.catDist >= firstGap.endDist && state.stopsUsed < stops) {
        assert.ok(P.stopCat(scene, state));
      }
      const targetU = state.catDist < firstGap.endDist ? firstU : secondU;
      P.advance(scene, state, tick, state.lampU < targetU ? 1 : 0);
      assert.equal(state.unsupportedFor, 0, `Warning at distance ${state.catDist} with ${stops} stops`);

      if (state.activeGapIndex === 0) {
        firstCrossingU ??= state.lampU;
        assert.equal(state.lampU, firstCrossingU);
        assert.ok(P.isGapOpen(state.shadows, firstGap, cfg.pawRadius));
      }
      if (state.activeGapIndex === 1) {
        secondCrossingU ??= state.lampU;
        assert.equal(state.lampU, secondCrossingU);
        assert.ok(P.isGapOpen(state.shadows, secondGap, cfg.pawRadius));
      }
    }
    assert.equal(state.phase, "home");
    assert.equal(state.stopsUsed, stops);
    assert.ok(Math.abs(firstCrossingU - firstU) <= lampStep);
    assert.ok(Math.abs(secondCrossingU - secondU) <= lampStep);
    assert.equal(P.getCompletionRating(scene, state).stars, 3);
  }
});

test("the L-corner rail, its stops and both cloths fit on the entrance roof", () => {
  assert.equal(scene.rail.points.length, 3);
  assert.equal(start.x, corner.x);
  assert.equal(corner.y, end.y);
  assert.equal(P.railLength(scene.rail), 276);
  assert.deepEqual(scene.cloths.map(cloth => cloth.id), ["sheet", "longCloth"]);

  const roof = scene.roofs[0];
  for (const point of [start, corner, end, ...stopCorners, ...scene.cloths.flatMap(cloth => [cloth.a, cloth.b])]) {
    assert.ok(point.x > roof.x && point.x < roof.x + roof.w && point.y > roof.y && point.y < roof.y + roof.h,
      `Point outside the entrance roof: ${JSON.stringify(point)}`);
  }
});

test("the whole cat silhouette clears every lamp position throughout B4", () => {
  const poseAt = cat.createGait(route, scene.roofs[0], project);
  const lamps = P.sampleRail(scene.rail, 150).map(p => layout.lampFrame(p, project, 173 / 300));
  const cornerLamp = P.evaluateRail(scene.rail, (start.y - corner.y) / P.railLength(scene.rail));
  lamps.push(layout.lampFrame(cornerLamp, project, 173 / 300));
  for (let distance = 0; distance < route.totalLength + 2; distance += 2) {
    const pose = poseAt(Math.min(distance, route.totalLength));
    const c = Math.cos(pose.pitch), s = Math.sin(pose.pitch);
    // Use the same padded sprite bounds as B3.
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

test("the calibrated projection keeps the rail on clean stone and the route on canvas", () => {
  const cuts = [70, 460, 610, 760, 890, 1200];
  assert.deepEqual(layout.projectionCuts(scene, route), cuts);
  const back = [[220, 354], [574, 354], [662, 314], [724, 314], [840, 396], [1084, 378]];
  const front = [[4, 634], [534, 634], [740, 569], [897, 569], [960, 554], [1280, 520]];
  for (const [i, x] of cuts.entries()) {
    assert.deepEqual(project({ x, y: 95 }), { x: back[i][0], y: back[i][1] });
    assert.deepEqual(project({ x, y: 560 }), { x: front[i][0], y: front[i][1] });
  }
  for (let y = 95; y <= 560; y++) {
    const projectedCuts = cuts.map(x => project({ x, y }).x);
    assert.ok(projectedCuts.every((x, i) => i === 0 || x > projectedCuts[i - 1]));
  }

  for (const point of [...P.sampleRail(scene.rail, 40), corner, ...stopCorners]) {
    const { x, y } = project(point);
    assert.ok(x > 195 && x < 450 && y > 354 && y < 560, `Rail point outside clean stone at (${x}, ${y})`);
  }
  for (let step = 0; step <= Math.ceil(route.totalLength); step++) {
    const { x, y } = project(P.evaluateRoute(route, Math.min(step, route.totalLength)));
    assert.ok(x > 0 && x < 1280 && y > 0 && y < 720, `Route point outside canvas at (${x}, ${y})`);
  }
});
