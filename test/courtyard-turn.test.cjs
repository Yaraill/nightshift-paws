"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../src/physics.js");
const scenes = require("../src/scenes-prototype.js");
const layout = require("../src/warm-window-layout.js");
const cat = require("../src/warm-window-cat.js");

const scene = layout.createScene(scenes.getSceneById("b5-avlu-donemeci"));
const route = P.compileRoute(scene.segments);
const cfg = P.getConfig(scene);
const project = layout.createProjection(scene, route);
const [start, corner, end] = scene.rail.points;
const cornerU = (332 - 156) / ((332 - 156) + (174 - 104));
const stopCorners = [
  ...[-2.8, 2.8].flatMap(along => [-7.4, 7.4].map(across => ({
    x: start.x + across, y: start.y + 25 + along,
  }))),
  ...[-2.8, 2.8].flatMap(along => [-5, 5].map(across => ({
    x: end.x - 25 + along, y: end.y + across,
  }))),
];
const tick = 1 / 120;

test("B5 starts with all three shadow bridges closed", () => {
  const state = P.makeState(scene);
  assert.equal(state.lampU, .36);
  assert.deepEqual(route.gaps.map(gap => P.isGapOpen(state.shadows, gap, cfg.pawRadius)), [false, false, false]);
});

test("B5 opens three disjoint intervals along the L-corner rail", () => {
  const [awning, sheet, towel] = P.scanGapIntervals(scene, 1000);

  assert.equal(awning.intervals.length, 1);
  assert.ok(awning.maxU - awning.minU >= .14);
  assert.equal(sheet.intervals.length, 1);
  assert.ok(sheet.maxU - sheet.minU >= .15);
  assert.equal(towel.intervals.length, 1);
  assert.ok(towel.maxU - towel.minU >= .22);

  assert.ok(towel.maxU < scene.startU);
  assert.ok(scene.startU < awning.minU);
  assert.ok(awning.maxU < cornerU);
  assert.ok(sheet.minU > cornerU + .08);
});

test("B5 earns three stars with zero or one stop", () => {
  assert.equal(scene.parStops, 1);
  const targets = P.scanGapIntervals(scene, 1000).map(({ minU, maxU }) => (minU + maxU) / 2);
  const lampStep = cfg.lampSpeed * tick / P.railLength(scene.rail);
  const secondGap = route.gaps[1];

  for (const stops of [0, 1]) {
    const state = P.makeState(scene);
    state.phase = "walking";
    const crossingPositions = [];
    for (let frame = 0; frame < 2400 && state.phase === "walking"; frame++) {
      if (state.catDist >= secondGap.endDist && state.stopsUsed < stops) {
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

test("B5's rail stops and three cloths fit on their roofs", () => {
  assert.equal(scene.rail.points.length, 3);
  assert.equal(start.x, corner.x);
  assert.equal(corner.y, end.y);
  assert.equal(P.railLength(scene.rail), 246);
  assert.deepEqual(scene.cloths.map(cloth => cloth.id), ["awning", "sheet", "towel"]);
  const [awning, sheet, towel] = scene.cloths;

  const pointsByRoof = [
    [scene.roofs[0], [...scene.rail.points, ...stopCorners, awning.a, awning.b, sheet.a, sheet.b]],
    [scene.roofs[2], [towel.a, towel.b]],
  ];
  for (const [roof, points] of pointsByRoof) {
    for (const point of points) {
      assert.ok(point.x > roof.x && point.x < roof.x + roof.w && point.y > roof.y && point.y < roof.y + roof.h,
        `Point outside its roof: ${JSON.stringify(point)}`);
    }
  }
});

test("the whole cat silhouette clears every lamp position throughout B5", () => {
  const poseAt = cat.createGait(route, scene.roofs[0], project);
  const lamps = [...P.sampleRail(scene.rail, 150), P.evaluateRail(scene.rail, cornerU)]
    .map(lamp => layout.lampFrame(lamp, project, 173 / 300));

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

test("B5's eight projection cuts keep the rail on clean stone and the route on canvas", () => {
  const cuts = [70, 410, 520, 635, 755, 875, 995, 1210];
  const edges = [
    [[216, 384], [-7, 664]], [[434, 384], [396, 664]],
    [[514, 354], [508, 678]], [[584, 354], [635, 678]],
    [[684, 354], [771, 678]], [[766, 354], [894, 678]],
    [[840, 352], [974, 564]], [[1040, 344], [1280, 524]],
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

  for (const point of [...P.sampleRail(scene.rail, 40), corner, ...stopCorners]) {
    const { x, y } = project(point);
    assert.ok(x > 140 && x < 400 && y > 384 && y < 600, `Rail point outside clean stone at (${x}, ${y})`);
  }
  for (let step = 0; step <= Math.ceil(route.totalLength); step++) {
    const { x, y } = project(P.evaluateRoute(route, Math.min(step, route.totalLength)));
    assert.ok(x > 0 && x < 1280 && y > 0 && y < 720, `Route point outside canvas at (${x}, ${y})`);
  }
});
