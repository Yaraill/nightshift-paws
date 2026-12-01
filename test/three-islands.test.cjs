"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../src/physics.js");
const scenes = require("../src/scenes-prototype.js");
const layout = require("../src/warm-window-layout.js");
const cat = require("../src/warm-window-cat.js");

const scene = layout.createScene(scenes.getSceneById("b6-uc-ada"));
const route = P.compileRoute(scene.segments);
const cfg = P.getConfig(scene);
const project = layout.createProjection(scene, route);
const railPoints = P.sampleRail(scene.rail, 150);
const stopCorners = [
  { u: 0, angle: scene.rail.startAngle, sign: -1 },
  { u: 1, angle: scene.rail.endAngle, sign: 1 },
].flatMap(({ u, angle, sign }) => {
  const point = P.evaluateRail(scene.rail, u);
  const tx = -Math.sin(angle), ty = Math.cos(angle);
  return [22.2, 27.8].flatMap(along => [-7.4, 7.4].map(across => ({
    x: point.x + sign * along * tx - across * ty,
    y: point.y + sign * along * ty + across * tx,
  })));
});
const tick = 1 / 120;

test("B6 starts on the arc with all three shadow bridges closed", () => {
  const state = P.makeState(scene);
  assert.equal(state.lampU, .36);
  assert.equal(scene.rail.type, "arc");
  assert.deepEqual(route.gaps.map(gap => P.isGapOpen(state.shadows, gap, cfg.pawRadius)), [false, false, false]);
});

test("B6 opens three strictly disjoint intervals along the arc rail", () => {
  const gaps = P.scanGapIntervals(scene, 1000);
  assert.equal(gaps.length, 3);
  for (const [i, minWidth] of [.30, .12, .20].entries()) {
    const { intervals, minU, maxU } = gaps[i];
    assert.equal(intervals.length, 1, `Gap ${i + 1} interval count`);
    assert.ok(maxU - minU >= minWidth, `Gap ${i + 1} interval width`);
  }

  const [first, second, third] = gaps;
  assert.ok(third.maxU < scene.startU);
  assert.ok(scene.startU < first.minU);
  assert.ok(first.maxU < second.minU);
});

test("B6 earns three stars with zero, one, or two stops", () => {
  assert.equal(scene.parStops, 2);
  const targets = P.scanGapIntervals(scene, 1000).map(({ minU, maxU }) => (minU + maxU) / 2);
  const lampStep = cfg.lampSpeed * tick / P.railLength(scene.rail);

  for (const stops of [0, 1, 2]) {
    const state = P.makeState(scene);
    state.phase = "walking";
    const crossingPositions = [];
    const stopDistances = route.gaps.slice(2 - stops, 2).map(gap => gap.endDist);
    for (let frame = 0; frame < 2400 && state.phase === "walking"; frame++) {
      if (state.stopsUsed < stops && state.catDist >= stopDistances[state.stopsUsed]) {
        assert.ok(P.stopCat(scene, state));
      }
      const nextGap = route.gaps.findIndex(gap => state.catDist < gap.endDist);
      const delta = nextGap < 0 ? 0 : targets[nextGap] - state.lampU;
      const direction = Math.abs(delta) > lampStep / 2 ? Math.sign(delta) : 0;
      P.advance(scene, state, tick, direction);
      assert.equal(state.unsupportedFor, 0, `Warning at distance ${state.catDist} with ${stops} stops`);

      const activeGap = state.activeGapIndex;
      if (activeGap >= 0) {
        crossingPositions[activeGap] ??= state.lampU;
        assert.equal(state.lampU, crossingPositions[activeGap]);
        assert.ok(P.isGapOpen(state.shadows, route.gaps[activeGap], cfg.pawRadius));
      }
    }
    assert.equal(state.phase, "home");
    assert.equal(state.stopsUsed, stops);
    for (const [i, target] of targets.entries()) {
      assert.ok(Math.abs(crossingPositions[i] - target) <= lampStep, `Gap ${i + 1} midpoint with ${stops} stops`);
    }
    assert.equal(P.getCompletionRating(scene, state).stars, 3);
  }
});

test("B6's arc, tangent stops, and three cloths fit on their roofs", () => {
  assert.equal(scene.rail.type, "arc");
  assert.deepEqual(scene.cloths.map(cloth => cloth.id), ["sheet", "towel", "terracotta"]);
  const [sheet, towel, terracotta] = scene.cloths;

  const pointsByRoof = [
    [scene.roofs[0], [...railPoints, ...stopCorners, sheet.a, sheet.b]],
    [scene.roofs[1], [towel.a, towel.b]],
    [scene.roofs[2], [terracotta.a, terracotta.b]],
  ];
  for (const [roof, points] of pointsByRoof) {
    for (const point of points) {
      assert.ok(point.x > roof.x && point.x < roof.x + roof.w && point.y > roof.y && point.y < roof.y + roof.h,
        `Point outside its roof: ${JSON.stringify(point)}`);
    }
  }
});

test("the whole cat silhouette clears every lamp position throughout B6", () => {
  const poseAt = cat.createGait(route, scene.roofs[0], project);
  const lamps = railPoints.map(lamp => layout.lampFrame(lamp, project, 173 / 300));

  for (let distance = 0; distance < route.totalLength + 2; distance += 2) {
    const pose = poseAt(Math.min(distance, route.totalLength));
    const c = Math.cos(pose.pitch), s = Math.sin(pose.pitch);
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

test("B6's eight projection cuts keep the rail on clean stone and the route on canvas", () => {
  const cuts = [70, 430, 535, 645, 755, 865, 975, 1200];
  const edges = [
    [[216, 376], [-4, 656]], [[456, 376], [414, 656]],
    [[532, 344], [519, 666]], [[600, 344], [650, 666]],
    [[708, 362], [764, 678]], [[786, 362], [886, 678]],
    [[894, 356], [984, 560]], [[1048, 344], [1280, 520]],
  ];
  assert.deepEqual(layout.projectionCuts(scene, route), cuts);
  for (const [i, x] of cuts.entries()) {
    const [[backX, backY], [frontX, frontY]] = edges[i];
    assert.deepEqual(project({ x, y: 95 }), { x: backX, y: backY });
    assert.deepEqual(project({ x, y: 560 }), { x: frontX, y: frontY });
  }
  for (let y = 95; y <= 560; y++) {
    const projectedCuts = cuts.map(x => project({ x, y }).x);
    assert.ok(projectedCuts.every((x, i) => i === 0 || x > projectedCuts[i - 1]), `Cut ordering at y=${y}`);
  }

  for (const point of [...railPoints, ...stopCorners]) {
    const { x, y } = project(point);
    assert.ok(x > 160 && x < 410 && y > 376 && y < 600, `Rail point outside clean stone at (${x}, ${y})`);
  }
  for (let step = 0; step <= Math.ceil(route.totalLength); step++) {
    const { x, y } = project(P.evaluateRoute(route, Math.min(step, route.totalLength)));
    assert.ok(x > 0 && x < 1280 && y > 0 && y < 720, `Route point outside canvas at (${x}, ${y})`);
  }
});
