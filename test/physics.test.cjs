"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const Physics = require("../src/physics.js");
const Scenes = require("../src/scenes-prototype.js");
const I18n = require("../src/i18n.js");

const TICK = 1 / 120;

function runSimulation(scene, controller, maxSeconds = 25) {
  const state = Physics.makeState(scene);
  state.phase = "walking";
  const maxSteps = Math.round(maxSeconds / TICK);
  for (let step = 0; step < maxSteps; step += 1) {
    const dir = controller(state, step * TICK) || 0;
    Physics.advance(scene, state, TICK, dir);
    if (state.phase === "home" || state.phase === "fell") break;
  }
  return state;
}

function moveToU(state, targetU, tolerance = 0.008) {
  const diff = targetU - state.lampU;
  if (Math.abs(diff) <= tolerance) return 0;
  return diff > 0 ? 1 : -1;
}

test("i18n TR and EN dictionaries have exact key parity", () => {
  const trKeys = Object.keys(I18n.DICTIONARIES.tr).sort();
  const enKeys = Object.keys(I18n.DICTIONARIES.en).sort();
  assert.deepEqual(trKeys, enKeys);
  assert.equal(I18n.t("controls.stop", {}, "tr"), "Durdur");
  assert.equal(I18n.t("controls.stop", {}, "en"), "Stop");
  assert.match(I18n.t("rating.summary", { stars: 3, remaining: 2, max: 3, par: 1 }, "tr"), /3\/3/);
  assert.match(I18n.t("rating.summary", { stars: 3, remaining: 2, max: 3, par: 1 }, "en"), /3\/3/);
});

test("the lab has seven ordered scenes with Turkish and English labels", () => {
  const scenes = Scenes.PROTOTYPE_SCENES;
  assert.deepEqual(scenes.map((scene) => scene.id.slice(0, 2)), ["b1", "b2", "b3", "b4", "b5", "b6", "b7"]);
  for (const scene of scenes) {
    for (const dictionary of Object.values(I18n.DICTIONARIES)) {
      assert.ok(dictionary[scene.titleKey], `${scene.id} needs a translated title`);
      assert.ok(dictionary[scene.subtitleKey], `${scene.id} needs a translated subtitle`);
    }
  }
});

test("polyline, L-corner, and arc rails maintain uniform arc-length speed", () => {
  const straight = Scenes.getSceneById("b1-sicak-pencere");
  const corner = Scenes.getSceneById("b4-kose-donusu");
  const arc = Scenes.getSceneById("b6-uc-ada");

  for (const scene of [straight, corner, arc]) {
    const state = Physics.makeState(scene);
    const len = Physics.railLength(scene.rail);
    assert.ok(len > 200, `${scene.id} rail length should be > 200`);
    const prev = { ...state.lamp };
    const stepPx = 10;
    Physics.moveLamp(scene, state, stepPx);
    const chord = Math.hypot(state.lamp.x - prev.x, state.lamp.y - prev.y);
    // Arc chord for small step is within 1% of arc length.
    assert.ok(Math.abs(chord - stepPx) < 0.25, `${scene.id} moved ${chord} vs ${stepPx}`);
  }

  // L-corner second leg moves strictly along -x
  const cornerState = Physics.makeState(corner);
  cornerState.lampU = 0.7;
  cornerState.lamp = Physics.evaluateRail(corner.rail, 0.7);
  const beforeX = cornerState.lamp.x;
  const beforeY = cornerState.lamp.y;
  Physics.moveLamp(corner, cornerState, 20);
  assert.ok(cornerState.lamp.x < beforeX);
  assert.ok(Math.abs(cornerState.lamp.y - beforeY) < 1e-6);
});

test("2D multi-segment route compiles and evaluates diagonal headings", () => {
  const b3 = Scenes.getSceneById("b3-ince-golge");
  const route = Physics.compileRoute(b3.segments);
  assert.equal(route.gaps.length, 2);
  assert.ok(route.totalLength > 700);
  const onGap2 = Physics.evaluateRoute(route, route.gaps[1].startDist + 20);
  assert.equal(onGap2.gapIndex, 1);
  assert.ok(onGap2.heading < 0, "B3 gap 2 goes diagonally up-right (-y)");
});

test("B1, B2, B4, B6 are closed at u=0 and open in expected disjoint intervals", () => {
  const checks = [
    { id: "b1-sicak-pencere", ranges: [[0.25, 0.72]] },
    { id: "b2-iki-cati-arasi", ranges: [[0.60, 0.90], [0.08, 0.44]] },
    { id: "b4-kose-donusu", ranges: [[0.06, 0.42], [0.57, 1.0]] },
    { id: "b6-uc-ada", ranges: [[0.05, 0.29], [0.56, 0.84], [0.29, 0.55]] },
  ];

  for (const check of checks) {
    const scene = Scenes.getSceneById(check.id);
    const initial = Physics.makeState(scene);
    const route = Physics.compileRoute(scene.segments);
    for (const gap of route.gaps) {
      assert.equal(
        Physics.isGapOpen(initial.shadows, gap),
        false,
        `${check.id} gap ${gap.gapIndex + 1} must be closed at u=0`,
      );
    }

    const scanned = Physics.scanGapIntervals(scene, 200);
    assert.equal(scanned.length, check.ranges.length);
    scanned.forEach((entry, idx) => {
      assert.ok(entry.intervals.length >= 1, `${check.id} gap ${idx + 1} never opens`);
      const [minExpected, maxExpected] = check.ranges[idx];
      assert.ok(
        entry.minU >= minExpected && entry.maxU <= maxExpected,
        `${check.id} gap ${idx + 1} got [${entry.minU}, ${entry.maxU}], expected inside [${minExpected}, ${maxExpected}]`,
      );
    });
  }

  // B6 advances past the middle of the arc and reverses for the third gap.
  const b6 = Scenes.getSceneById("b6-uc-ada");
  const b6Gaps = Physics.scanGapIntervals(b6, 200);
  assert.ok(b6Gaps[0].maxU < b6Gaps[2].minU);
  assert.ok(b6Gaps[2].maxU < b6Gaps[1].minU);
});

test("every scene starts walking immediately and crosses an unsupported edge without pausing", () => {
  for (const scene of Scenes.PROTOTYPE_SCENES) {
    const state = Physics.makeState(scene);
    const route = Physics.compileRoute(scene.segments);
    const first = route.gaps[0];
    const { catSpeed, lampSpeed } = Physics.getConfig(scene);
    const approachSeconds = first.startDist / catSpeed;
    const opening = Physics.scanGapIntervals(scene, 250)[0];
    const center = (opening.minU + opening.maxU) / 2;
    const aimingSeconds = Math.abs(center - state.lampU) * Physics.railLength(scene.rail) / lampSpeed;
    assert.ok(approachSeconds > aimingSeconds + 0.75, scene.id);
    state.phase = "walking";
    for (let time = 0; time < approachSeconds + 3 && state.phase === "walking"; time += TICK) {
      const before = state.catDist;
      Physics.advance(scene, state, TICK, 0);
      if (state.phase === "walking") assert.ok(state.catDist > before, scene.id);
    }
    assert.equal(state.phase, "falling", scene.id);
    assert.equal(state.activeGapIndex, 0, scene.id);
    assert.ok(state.catDist > first.startDist + catSpeed * 0.20, scene.id);
  }
});

test("B1 completes with 0 stops and 3 stars", () => {
  const b1 = Scenes.getSceneById("b1-sicak-pencere");

  const solved = runSimulation(b1, (state) => moveToU(state, 0.50));
  assert.equal(solved.phase, "home");
  const rating = Physics.getCompletionRating(b1, solved);
  assert.equal(rating.stopsUsed, 0);
  assert.equal(rating.stars, 3);
});

test("B2 needs a second alignment and can be solved with one manual stop", () => {
  const b2 = Scenes.getSceneById("b2-iki-cati-arasi");
  const [first] = Physics.compileRoute(b2.segments).gaps;
  const reactionDist = first.endDist + 56;

  const noStopState = runSimulation(b2, (state) => moveToU(state, 0.74));
  assert.equal(noStopState.phase, "fell");
  assert.equal(noStopState.activeGapIndex, 1);

  for (const [firstAim, secondAim] of [[0.69, 0.22], [0.80, 0.33]]) {
    const solved = runSimulation(b2, (state) => {
      if (state.catDist < reactionDist) return moveToU(state, firstAim);
      if (state.stopsUsed === 0) Physics.stopCat(b2, state);
      return moveToU(state, secondAim);
    });
    assert.equal(solved.phase, "home");
    const rating = Physics.getCompletionRating(b2, solved);
    assert.equal(rating.stopsUsed, 1);
    assert.equal(rating.stars, 3);
  }
});

test("B3 needs a live shadow and a sustained left input works across the diagonal", () => {
  const b3 = Scenes.getSceneById("b3-ince-golge");
  const scanned = Physics.scanGapIntervals(b3, 200);
  assert.ok(scanned[0].intervals.length >= 1, "B3 gap 1 must open statically");
  assert.equal(scanned[1].intervals.length, 0, "B3 gap 2 must NOT open at a single static u");

  const [first, second] = Physics.compileRoute(b3.segments).gaps;
  function cross(sweep, aim, offset) {
    return runSimulation(b3, (state) => {
      if (state.catDist < first.endDist + 35) return moveToU(state, 0.72, 0.005);
      if (state.catDist < second.startDist + offset) return moveToU(state, aim, 0.005);
      return sweep && state.catDist < second.endDist ? -1 : 0;
    });
  }

  const fixedLight = cross(false, 0.62, 0);
  assert.equal(fixedLight.phase, "fell");
  assert.equal(fixedLight.activeGapIndex, 1);

  for (const [aim, offset] of [[0.59, -15], [0.64, 10]]) {
    const solved = cross(true, aim, offset);
    assert.equal(solved.phase, "home");
    assert.ok(solved.lampU > 0.02, "The cat can cross before the lamp reaches the end of the rail");
    assert.equal(Physics.getCompletionRating(b3, solved).stopsUsed, 0);
  }
});

for (const { id, legs, targets } of [
  { id: "b4-kose-donusu", legs: [0, 1], targets: [[0.15, 0.68], [0.33, 0.80]] },
  { id: "b5-avlu-donemeci", legs: [1, 0], targets: [[0.65, 0.24], [0.81, 0.37]] },
]) {
  test(`${id} leaves room to aim and turn the corner with or without a stop`, () => {
    const scene = Scenes.getSceneById(id);
    const gaps = Physics.compileRoute(scene.segments).gaps;
    const [first, second] = gaps.slice(-2);
    const terrace = gaps.length === 3 ? gaps[0] : null;
    const onTerrace = (state) => terrace && state.catDist < terrace.endDist + 5;
    const windows = Physics.scanGapIntervals(scene, 500).slice(-2);
    assert.notEqual(second.from.y, second.to.y);

    windows.forEach((window, index) => {
      assert.equal(window.intervals.length, 1);
      assert.ok(window.maxU - window.minU > 0.25);
      assert.equal(Physics.evaluateRail(scene.rail, window.minU).segmentIndex, legs[index]);
      assert.equal(Physics.evaluateRail(scene.rail, window.maxU).segmentIndex, legs[index]);
    });

    const missedTurn = runSimulation(scene, (state) => moveToU(state, onTerrace(state) ? 0.28 : targets[0][0]));
    assert.equal(missedTurn.phase, "fell");
    assert.equal(missedTurn.activeGapIndex, second.gapIndex);

    for (const [firstAim, secondAim] of targets) {
      for (const useStop of [false, true]) {
        const solved = runSimulation(scene, (state) => {
          if (onTerrace(state)) return moveToU(state, 0.28);
          if (state.catDist < first.endDist + 50) return moveToU(state, firstAim);
          if (useStop && state.stopsUsed === 0) Physics.stopCat(scene, state);
          return moveToU(state, secondAim);
        });
        assert.equal(solved.phase, "home", `${firstAim} -> ${secondAim}, use stop: ${useStop}`);
        const rating = Physics.getCompletionRating(scene, solved);
        assert.equal(rating.stopsUsed, Number(useStop));
        assert.equal(rating.stars, 3);
      }
    }
  });
}

test("B6 gives each gap its own cloth and time to reposition on the roofs", () => {
  const b6 = Scenes.getSceneById("b6-uc-ada");
  const gaps = Physics.compileRoute(b6.segments).gaps;
  const [first, second] = gaps;
  const windows = Physics.scanGapIntervals(b6, 200);
  gaps.forEach((gap, index) => {
    const { minU, maxU } = windows[index];
    const lamp = Physics.evaluateRail(b6.rail, (minU + maxU) / 2);
    const shadows = Physics.castAllShadows(b6, lamp);
    assert.ok(Physics.isGapOpen([shadows[index]], gap));
    assert.equal(Physics.isGapOpen(shadows.filter((_, clothIndex) => clothIndex !== index), gap), false);
  });

  for (const { targets, plannedStops } of [
    { targets: [0.13, 0.76, 0.36], plannedStops: 1 },
    { targets: [0.23, 0.66, 0.50], plannedStops: 2 },
  ]) {
    const solved = runSimulation(b6, (state) => {
      if (state.catDist < first.endDist + 54) return moveToU(state, targets[0]);
      if (state.catDist < second.endDist + 54) {
        if (state.stopsUsed === 0) Physics.stopCat(b6, state);
        return moveToU(state, targets[1]);
      }
      if (state.stopsUsed < plannedStops) Physics.stopCat(b6, state);
      return moveToU(state, targets[2]);
    });

    assert.equal(solved.phase, "home", `B6 with ${plannedStops} stops ended as ${solved.phase}`);
    const rating = Physics.getCompletionRating(b6, solved);
    assert.equal(rating.stopsUsed, plannedStops);
    assert.equal(rating.stars, 3);
  }
});

test("B7 crosses the terrace, sweeps gap 3 live and holds the lamp across gap 4", () => {
  const b7 = Scenes.getSceneById("b7-eve-donus");
  const route = Physics.compileRoute(b7.segments);
  const [terrace, first, middle, final] = route.gaps;
  const [terraceWindow, firstWindow, middleWindow, finalWindow] = Physics.scanGapIntervals(b7, 1000);
  assert.equal(terraceWindow.intervals.length, 1);
  assert.equal(firstWindow.intervals.length, 1);
  assert.equal(middleWindow.intervals.length, 0);
  assert.equal(finalWindow.intervals.length, 1);
  assert.ok(firstWindow.maxU < terraceWindow.minU);
  assert.ok(terraceWindow.maxU < finalWindow.minU && terraceWindow.maxU < b7.startU);
  assert.ok(final.length > middle.length);

  function cross(trackMiddle, useStop, targets, sweepOffset) {
    let finalLampU;
    return runSimulation(b7, (state) => {
      if (state.catDist < terrace.endDist + 4) return moveToU(state, 0.40);
      if (state.catDist < first.endDist + 50) return moveToU(state, targets[0], 0.005);
      if (state.catDist < middle.startDist + sweepOffset) {
        if (useStop && state.stopsUsed === 0) Physics.stopCat(b7, state);
        return moveToU(state, targets[1], 0.005);
      }
      if (state.catDist < middle.endDist + 4) return trackMiddle ? 1 : 0;
      if (state.catDist < final.startDist - 4) return moveToU(state, targets[2], 0.005);

      finalLampU ??= state.lampU;
      assert.equal(state.lampU, finalLampU);
      assert.ok(finalLampU >= finalWindow.minU && finalLampU <= finalWindow.maxU);
      return 0;
    });
  }

  const heldTooSoon = cross(false, true, [0.18, 0.36, 0.78], 0);
  assert.equal(heldTooSoon.phase, "fell");
  assert.equal(heldTooSoon.activeGapIndex, middle.gapIndex);

  for (const { targets, sweepOffset, useStop } of [
    { targets: [0.13, 0.32, 0.70], sweepOffset: -12, useStop: false },
    { targets: [0.22, 0.41, 0.84], sweepOffset: 16, useStop: true },
  ]) {
    const solved = cross(true, useStop, targets, sweepOffset);
    assert.equal(solved.phase, "home");
    assert.equal(solved.catDist, route.totalLength);
    const rating = Physics.getCompletionRating(b7, solved);
    assert.equal(rating.stopsUsed, Number(useStop));
    assert.equal(rating.stars, 3);
  }
});

test("Rule B fall after warningDuration & max 3 stops limit", () => {
  const b1 = Scenes.getSceneById("b1-sicak-pencere");
  const state = Physics.makeState(b1);
  state.phase = "walking";

  // Move lamp to open gap and walk cat onto the middle of the gap
  state.lampU = 0.50;
  state.lamp = Physics.evaluateRail(b1.rail, state.lampU);
  state.shadows = Physics.castAllShadows(b1, state.lamp);
  const gap = Physics.compileRoute(b1.segments).gaps[0];
  const stepsToMiddle = Math.ceil((gap.startDist + gap.length / 2) / Physics.getConfig(b1).catSpeed / TICK);
  for (let i = 0; i < stepsToMiddle; i += 1) {
    Physics.advance(b1, state, TICK, 0);
  }
  assert.equal(state.activeGapIndex, 0);

  // Pull lamp completely away so shadow disappears from under paws
  state.lampU = 0;
  state.lamp = Physics.evaluateRail(b1.rail, 0);
  state.shadows = Physics.castAllShadows(b1, state.lamp);

  // Advance just under warningDuration (0.28s): still walking
  for (let i = 0; i < 24; i += 1) {
    Physics.advance(b1, state, TICK, 0);
  }
  assert.equal(state.phase, "walking");
  assert.ok(state.unsupportedFor > 0);

  // Advance past warningDuration: transitions to falling
  for (let i = 0; i < 20; i += 1) {
    Physics.advance(b1, state, TICK, 0);
  }
  assert.equal(state.phase, "falling");

  // Verify max 3 stops enforcement
  const stopState = Physics.makeState(b1);
  stopState.phase = "walking";
  for (let s = 0; s < 3; s += 1) {
    assert.equal(Physics.stopCat(b1, stopState), true);
    stopState.stoppedFor = 0;
  }
  assert.equal(Physics.stopCat(b1, stopState), false);
  assert.equal(stopState.stops, 0);
});
