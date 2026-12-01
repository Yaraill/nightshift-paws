"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../src/physics.js");
const scenes = require("../src/scenes-prototype.js");
const layout = require("../src/warm-window-layout.js");
const cat = require("../src/warm-window-cat.js");

const scene = layout.createScene(scenes.getSceneById("b7-eve-donus"));
const route = P.compileRoute(scene.segments);
const cfg = P.getConfig(scene);
const project = layout.createProjection(scene, route);
const liveGap = route.gaps[2];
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
const railAndStops = [...railPoints, ...stopCorners];
const tick = 1 / 120;

test("B7 starts on the arc with all four shadow bridges closed", () => {
  const state = P.makeState(scene);
  assert.equal(state.lampU, .38);
  assert.equal(scene.rail.type, "arc");
  assert.deepEqual(route.gaps.map(gap => P.isGapOpen(state.shadows, gap, cfg.pawRadius)),
    [false, false, false, false]);
});

test("B7 opens all four shadow bridges in clear playable arc intervals", () => {
  const gaps = P.scanGapIntervals(scene, 1000);
  assert.equal(gaps.length, 4);
  const [awning, sheet, narrow, terracotta] = gaps;
  for (const [gap, minWidth] of [[awning, .35], [sheet, .12], [narrow, .14], [terracotta, .25]]) {
    assert.equal(gap.intervals.length, 1, `Gap ${gap.gapIndex} interval count`);
    assert.ok(gap.maxU - gap.minU >= minWidth, `Gap ${gap.gapIndex} interval width`);
  }
  assert.ok(terracotta.maxU < scene.startU);
  assert.ok(scene.startU < awning.minU);
  assert.ok(awning.maxU < sheet.minU);
  assert.ok(terracotta.maxU < narrow.minU && narrow.maxU < sheet.minU);
});

test("B7 earns three stars across all four bridges with zero or one stop", () => {
  assert.equal(scene.parStops, 1);
  const targets = P.scanGapIntervals(scene, 1000)
    .map(({ minU, maxU }) => (minU + maxU) / 2);
  const lampStep = cfg.lampSpeed * tick / P.railLength(scene.rail);

  for (const stops of [0, 1]) {
    const state = P.makeState(scene);
    state.phase = "walking";
    const crossingPositions = [];

    for (let frame = 0; frame < 2400 && state.phase === "walking"; frame++) {
      if (state.stopsUsed < stops && state.catDist >= route.gaps[0].endDist) {
        assert.ok(P.stopCat(scene, state));
      }
      const nextGap = route.gaps.findIndex(gap => state.catDist < gap.endDist);
      let direction = 0;
      if (nextGap >= 0) {
        const delta = targets[nextGap] - state.lampU;
        if (Math.abs(delta) > lampStep / 2) direction = Math.sign(delta);
      }

      P.advance(scene, state, tick, direction);
      assert.equal(state.unsupportedFor, 0, `Warning at distance ${state.catDist}, u=${state.lampU}, with ${stops} stops`);
      const activeGap = state.activeGapIndex;
      if (activeGap >= 0) {
        crossingPositions[activeGap] ??= state.lampU;
        assert.equal(state.lampU, crossingPositions[activeGap]);
        assert.ok(P.isGapOpen(state.shadows, route.gaps[activeGap], cfg.pawRadius));
      }
    }

    assert.equal(state.phase, "home");
    assert.equal(state.stopsUsed, stops);
    for (const [gapIndex, target] of targets.entries()) {
      assert.ok(Math.abs(crossingPositions[gapIndex] - target) <= lampStep,
        `Gap ${gapIndex} midpoint with ${stops} stops`);
    }
    assert.equal(P.getCompletionRating(scene, state).stars, 3);
  }
});

test("B7's arc, tangent stops, and four cloths fit on their roofs", () => {
  assert.equal(scene.rail.type, "arc");
  assert.deepEqual(scene.cloths.map(cloth => cloth.id), ["awning", "sheet", "narrow", "terracotta"]);
  const pointsByRoof = scene.cloths.map(({ a, b }) => [a, b]);
  pointsByRoof[0].push(...railAndStops);

  for (const [i, points] of pointsByRoof.entries()) {
    const roof = scene.roofs[i];
    for (const point of points) {
      assert.ok(point.x > roof.x && point.x < roof.x + roof.w && point.y > roof.y && point.y < roof.y + roof.h,
        `Point outside roof ${i}: ${JSON.stringify(point)}`);
    }
  }
});

test("the whole cat silhouette clears every sampled lamp position throughout B7", () => {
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

test("B7's ten calibrated cuts keep the rail on clean stone and the route on canvas", () => {
  const cuts = [70, 385, 465, 555, 645, 740, 860, 950, 1045, 1220];
  const edges = [
    [[210, 376], [-8, 656]], [[412, 376], [374, 656]],
    [[472, 356], [462, 676]], [[524, 356], [556, 676]],
    [[584, 356], [642, 676]], [[638, 356], [734, 676]],
    [[696, 344], [869, 684]], [[748, 344], [956, 684]],
    [[768, 314], [970, 540]], [[1034, 294], [1280, 504]],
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
  for (const point of railAndStops) {
    const { x, y } = project(point);
    assert.ok(x > 140 && x < 375 && y > 376 && y < 600, `Rail point outside clean stone at (${x}, ${y})`);
  }
  for (let step = 0; step <= Math.ceil(route.totalLength); step++) {
    const { x, y } = project(P.evaluateRoute(route, Math.min(step, route.totalLength)));
    assert.ok(x > 0 && x < 1280 && y > 0 && y < 720, `Route point outside canvas at (${x}, ${y})`);
  }
});
