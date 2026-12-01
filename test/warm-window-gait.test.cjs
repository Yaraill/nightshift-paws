"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const physics = require("../src/physics.js");
const scenes = require("../src/scenes-prototype.js");
const cat = require("../src/warm-window-cat.js");

const scene = scenes.getSceneById("b1-sicak-pencere");
const route = physics.compileRoute(scene.segments);
const project = ({ x, y }) => ({ x: x * (.6 + y / 950), y: y * .77 - x * .07 });
const poseAt = cat.createGait(route, scene.roofs[0], project);

test("all four paws stay fixed from touchdown through release along the entire B1 route", () => {
  const supported = [0, 0, 0, 0];
  const lifted = [0, 0, 0, 0];
  let previous = poseAt(0);
  for (let step = 1; step <= Math.ceil(route.totalLength * 120 / scene.catSpeed); step++) {
    const pose = poseAt(Math.min(route.totalLength, step * scene.catSpeed / 120));
    assert.ok(pose.feet.filter((paw) => paw.planted).length >= 2);
    pose.feet.forEach((paw, i) => {
      if (!paw.planted) lifted[i]++;
      if (paw.planted && previous.feet[i].planted) {
        assert.equal(paw.x, previous.feet[i].x);
        assert.equal(paw.y, previous.feet[i].y);
        supported[i]++;
      }
    });
    previous = pose;
  }
  assert.ok(supported.every((count) => count > 900));
  assert.ok(lifted.every((count) => count > 400));
});

test("pads arrive continuously and the four-beat gait triggers one sound per landing", () => {
  let impacts = 0;
  let sounds = 0;
  for (let d = 124; d < 248; d += .25) {
    const a = poseAt(d), b = poseAt(d + .25);
    for (let i = 0; i < a.feet.length; i++) {
      const p = a.feet[i], q = b.feet[i];
      assert.ok(Math.hypot(q.x - p.x, q.y - p.y) < 2);
      if (!p.planted && q.planted) impacts++;
    }
    if (cat.landedBetween(d, d + .25)) sounds++;
  }
  assert.equal(impacts, 8);
  assert.equal(sounds, impacts);
});

test("the cat plants all paws at both ends and freezes its pose on a manual stop", () => {
  const state = physics.makeState(scene);
  assert.ok(poseAt(state.catDist).feet.every((paw) => paw.planted));
  assert.ok(poseAt(route.totalLength).feet.every((paw) => paw.planted));
  state.phase = "walking";
  physics.advance(scene, state, .81, 0);
  const frozen = poseAt(state.catDist);
  assert.ok(physics.stopCat(scene, state));
  for (let i = 0; i < 100; i++) {
    physics.advance(scene, state, 1 / 120, 0);
    assert.deepEqual(poseAt(state.catDist), frozen);
  }
});

test("steep diagonal routes foreshorten scaleX smoothly while keeping planted paws locked", () => {
  const layout = require("../src/warm-window-layout.js");
  const terrace = layout.createScene(scene);
  const terraceRoute = physics.compileRoute(terrace.segments);
  const terraceProject = layout.createProjection(terrace, terraceRoute);
  const terracePoseAt = cat.createGait(terraceRoute, terrace.roofs[0], terraceProject);
  assert.equal(terracePoseAt(terraceRoute.totalLength - 20).scaleX, 1);
  assert.equal(terracePoseAt(terraceRoute.totalLength).scaleX, 1);

  const courtyard = layout.createScene(scenes.getSceneById("b5-avlu-donemeci"));
  const courtyardRoute = physics.compileRoute(courtyard.segments);
  const courtyardProject = layout.createProjection(courtyard, courtyardRoute);
  const courtyardPoseAt = cat.createGait(courtyardRoute, courtyard.roofs[0], courtyardProject);
  const [, diagonal, gap] = courtyardRoute.segments;
  const start = (diagonal.startDist + diagonal.endDist) / 2 - 31;
  const end = (gap.startDist + gap.endDist) / 2;
  const lockedOnSlope = [0, 0, 0, 0];
  const steepScales = [];
  let previous = courtyardPoseAt(start);

  for (let distance = start + .5; distance <= end; distance += .5) {
    const before = courtyardProject(physics.evaluateRoute(courtyardRoute, distance - 16));
    const after = courtyardProject(physics.evaluateRoute(courtyardRoute, distance + 16));
    const slope = Math.atan2(after.y - before.y, Math.max(8, after.x - before.x));
    const pose = courtyardPoseAt(distance);
    const steep = Math.abs(slope) > Math.PI / 4;
    assert.ok(Number.isFinite(pose.scaleX));
    assert.ok(Math.abs(pose.scaleX - previous.scaleX) < .02);
    if (steep) {
      assert.ok(pose.scaleX > .91 && pose.scaleX < .98);
      steepScales.push(pose.scale * Math.sqrt(pose.scaleX));
    }
    for (const [i, paw] of pose.feet.entries()) {
      if (!paw.planted || !previous.feet[i].planted) continue;
      assert.equal(paw.x, previous.feet[i].x);
      assert.equal(paw.y, previous.feet[i].y);
      if (steep) lockedOnSlope[i]++;
    }
    previous = pose;
  }
  assert.ok(lockedOnSlope.every((count) => count > 0));
  const flat = courtyardPoseAt(end);
  assert.equal(flat.scaleX, 1);
  const flatEffectiveScale = flat.scale * Math.sqrt(flat.scaleX);
  const minEffectiveScale = Math.min(...steepScales);
  assert.ok(minEffectiveScale / flatEffectiveScale > .90);
});

test("cat route clears every cloth segment across all seven levels", () => {
  const layout = require("../src/warm-window-layout.js");
  const spriteCorners = [[16, 14], [178, 14], [16, 132], [178, 132]];

  function screenBounds(points, padX = 0, padY = 0) {
    return {
      left: Math.min(...points.map(p => p.x)) - padX,
      right: Math.max(...points.map(p => p.x)) + padX,
      top: Math.min(...points.map(p => p.y)) - padY,
      bottom: Math.max(...points.map(p => p.y)) + padY,
    };
  }

  function segmentDistance(p, a, b) {
    const abx = b.x - a.x, aby = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * abx + (p.y - a.y) * aby) / (abx * abx + aby * aby)));
    return Math.hypot(p.x - (a.x + t * abx), p.y - (a.y + t * aby));
  }

  for (const level of layout.LEVELS) {
    const built = layout.createScene(scenes.getSceneById(level.id));
    const builtRoute = physics.compileRoute(built.segments);
    const project = layout.createProjection(built, builtRoute);
    const poseAt = level.code === "B1" ? null : cat.createGait(builtRoute, built.roofs[0], project);
    const cloths = built.cloths.map(cloth => {
      const postHeight = cloth.top + (cloth.kind === "towel" ? 11 : 17);
      const bounds = screenBounds([
        project(cloth.a), project(cloth.b), project(cloth.a, postHeight), project(cloth.b, postHeight),
      ], 3, 2);
      return { cloth, bounds, worldClearance: Infinity, screenClearance: Infinity };
    });

    for (let step = 0; step < builtRoute.totalLength + 2; step += 2) {
      const distance = Math.min(step, builtRoute.totalLength);
      const point = physics.evaluateRoute(builtRoute, distance);
      let catBounds;
      if (poseAt) {
        const pose = poseAt(distance);
        const c = Math.cos(pose.pitch), s = Math.sin(pose.pitch);
        const sx = pose.scale * (pose.scaleX ?? 1), sy = pose.scale;
        catBounds = screenBounds(spriteCorners.map(([x, y]) => ({
          x: pose.x + (x - 98) * sx * c - (y - 126) * sy * s,
          y: pose.y + (x - 98) * sx * s + (y - 126) * sy * c,
        })));
      }

      for (const entry of cloths) {
        const { cloth, bounds } = entry;
        entry.worldClearance = Math.min(entry.worldClearance, segmentDistance(point, cloth.a, cloth.b));
        if (catBounds) {
          const dx = Math.max(catBounds.left - bounds.right, bounds.left - catBounds.right, 0);
          const dy = Math.max(catBounds.top - bounds.bottom, bounds.top - catBounds.bottom, 0);
          entry.screenClearance = Math.min(entry.screenClearance, Math.hypot(dx, dy));
        }
      }
    }

    for (const { cloth, worldClearance, screenClearance } of cloths) {
      assert.ok(worldClearance >= 20, `${level.id} ${cloth.id} world clearance ${worldClearance.toFixed(1)} < 20`);
      if (poseAt) {
        assert.ok(screenClearance >= 2, `${level.id} ${cloth.id} screen clearance ${screenClearance.toFixed(1)}px < 2px`);
      }
    }
  }
});
