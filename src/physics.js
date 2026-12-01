(() => {
  "use strict";

  const DEFAULTS = Object.freeze({
    pawRadius: 9,
    catSpeed: 113,
    lampSpeed: 133,
    stopDuration: 1.05,
    warningDuration: 0.28,
    gravity: 820,
    fallDepth: 142,
    maxStops: 3,
    bounds: Object.freeze({ minX: 0, maxX: 1450, minY: 20, maxY: 600 }),
  });

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function getConfig(scene) {
    return {
      pawRadius: scene.pawRadius ?? DEFAULTS.pawRadius,
      catSpeed: scene.catSpeed ?? DEFAULTS.catSpeed,
      lampSpeed: scene.lampSpeed ?? DEFAULTS.lampSpeed,
      stopDuration: scene.stopDuration ?? DEFAULTS.stopDuration,
      warningDuration: scene.warningDuration ?? DEFAULTS.warningDuration,
      gravity: scene.gravity ?? DEFAULTS.gravity,
      fallDepth: scene.fallDepth ?? DEFAULTS.fallDepth,
      maxStops: scene.maxStops ?? DEFAULTS.maxStops,
      bounds: scene.bounds ?? DEFAULTS.bounds,
    };
  }

  function railSegments(rail) {
    const pts = rail.points || [];
    const segs = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      segs.push({ a, b, length: len, start: total, end: total + len, index: i });
      total += len;
    }
    return { segs, total };
  }

  function railLength(rail) {
    if (!rail) return 0;
    if (rail.type === "arc") {
      return Math.abs(rail.endAngle - rail.startAngle) * rail.radius;
    }
    return railSegments(rail).total;
  }

  function evaluateRail(rail, uRaw) {
    const u = clamp(uRaw, 0, 1);
    const z = rail.height ?? 168;
    if (rail.type === "arc") {
      const angle = rail.startAngle + (rail.endAngle - rail.startAngle) * u;
      return {
        x: rail.cx + rail.radius * Math.cos(angle),
        y: rail.cy + rail.radius * Math.sin(angle),
        z,
        segmentIndex: 0,
      };
    }
    const { segs, total } = railSegments(rail);
    if (!segs.length) {
      const p0 = (rail.points && rail.points[0]) || { x: 0, y: 0 };
      return { x: p0.x, y: p0.y, z, segmentIndex: 0 };
    }
    const targetDist = u * total;
    for (const seg of segs) {
      if (targetDist <= seg.end + 1e-9 || seg.index === segs.length - 1) {
        const t = seg.length > 0 ? clamp((targetDist - seg.start) / seg.length, 0, 1) : 0;
        return {
          x: seg.a.x + (seg.b.x - seg.a.x) * t,
          y: seg.a.y + (seg.b.y - seg.a.y) * t,
          z,
          segmentIndex: seg.index,
        };
      }
    }
    const last = segs[segs.length - 1];
    return { x: last.b.x, y: last.b.y, z, segmentIndex: last.index };
  }

  function sampleRail(rail, steps = 40) {
    const out = [];
    for (let i = 0; i <= steps; i += 1) {
      out.push(evaluateRail(rail, i / steps));
    }
    return out;
  }

  function compileRoute(segments) {
    const compiled = [];
    const gaps = [];
    let totalLength = 0;
    let gapCount = 0;

    for (let i = 0; i < segments.length; i += 1) {
      const seg = segments[i];
      const dx = seg.to.x - seg.from.x;
      const dy = seg.to.y - seg.from.y;
      const length = Math.hypot(dx, dy);
      const heading = Math.atan2(dy, dx);
      const gapIndex = seg.kind === "gap" ? gapCount++ : -1;
      const entry = {
        index: i,
        kind: seg.kind,
        from: { x: seg.from.x, y: seg.from.y },
        to: { x: seg.to.x, y: seg.to.y },
        length,
        heading,
        startDist: totalLength,
        endDist: totalLength + length,
        gapIndex,
      };
      compiled.push(entry);
      if (gapIndex >= 0) gaps.push(entry);
      totalLength += length;
    }

    return Object.freeze({ segments: compiled, gaps, totalLength });
  }

  function evaluateRoute(compiledRoute, distRaw) {
    const dist = clamp(distRaw, 0, compiledRoute.totalLength);
    const { segments } = compiledRoute;
    if (!segments.length) {
      return { x: 0, y: 0, heading: 0, kind: "roof", segmentIndex: 0, gapIndex: -1 };
    }
    for (const seg of segments) {
      if (dist <= seg.endDist + 1e-9 || seg.index === segments.length - 1) {
        const t = seg.length > 0 ? clamp((dist - seg.startDist) / seg.length, 0, 1) : 0;
        return {
          x: seg.from.x + (seg.to.x - seg.from.x) * t,
          y: seg.from.y + (seg.to.y - seg.from.y) * t,
          heading: seg.heading,
          kind: seg.kind,
          segmentIndex: seg.index,
          gapIndex: seg.gapIndex,
        };
      }
    }
    const last = segments[segments.length - 1];
    return {
      x: last.to.x,
      y: last.to.y,
      heading: last.heading,
      kind: last.kind,
      segmentIndex: last.index,
      gapIndex: last.gapIndex,
    };
  }

  function shadowPoint(lamp, corner, z) {
    const stretch = lamp.z / (lamp.z - z);
    return {
      x: lamp.x + (corner.x - lamp.x) * stretch,
      y: lamp.y + (corner.y - lamp.y) * stretch,
    };
  }

  function clipByDistance(polygon, signedDistance) {
    if (!polygon.length) return [];
    const result = [];
    let previous = polygon[polygon.length - 1];
    let previousDistance = signedDistance(previous);
    for (const point of polygon) {
      const distance = signedDistance(point);
      const fromInside = previousDistance >= 0;
      const toInside = distance >= 0;
      if (fromInside !== toInside) {
        const t = previousDistance / (previousDistance - distance);
        result.push({
          x: previous.x + (point.x - previous.x) * t,
          y: previous.y + (point.y - previous.y) * t,
        });
      }
      if (toInside) result.push(point);
      previous = point;
      previousDistance = distance;
    }
    return result;
  }

  function clipHalfPlane(polygon, axis, boundary, insideDirection) {
    return clipByDistance(polygon, point => insideDirection * (point[axis] - boundary));
  }

  function signedArea(poly) {
    return poly.reduce((sum, a, i) => {
      const b = poly[(i + 1) % poly.length];
      return sum + a.x * b.y - b.x * a.y;
    }, 0) / 2;
  }

  function shadowLights(lamp, radius) {
    if (!(radius > 0)) return [lamp];
    const lights = [lamp];
    for (let i = 0; i < 8; i++) {
      const angle = Math.PI * i / 4;
      lights.push({ x: lamp.x + radius * Math.cos(angle), y: lamp.y + radius * Math.sin(angle), z: lamp.z });
    }
    return lights;
  }

  function castClothShadow(lamp, cloth, bounds = DEFAULTS.bounds) {
    if (lamp.z <= cloth.top) return [];
    const hem = cloth.hem ?? 5;
    let poly = [
      shadowPoint(lamp, cloth.a, hem),
      shadowPoint(lamp, cloth.a, cloth.top),
      shadowPoint(lamp, cloth.b, cloth.top),
      shadowPoint(lamp, cloth.b, hem),
    ];
    poly = clipHalfPlane(poly, "y", bounds.minY, 1);
    poly = clipHalfPlane(poly, "y", bounds.maxY, -1);
    poly = clipHalfPlane(poly, "x", bounds.minX, 1);
    poly = clipHalfPlane(poly, "x", bounds.maxX, -1);
    return poly;
  }

  function castAllShadows(scene, lamp) {
    const bounds = scene.bounds ?? DEFAULTS.bounds;
    const lights = shadowLights(lamp, scene.shadowSourceRadius);
    return scene.cloths.map(cloth => {
      let core = castClothShadow(lamp, cloth, bounds);
      if (lights.length === 1) return core;
      // Support comes from the umbra: every sampled part of the bulb is hidden.
      for (const source of lights.slice(1)) {
        const shadow = castClothShadow(source, cloth, bounds);
        const area = signedArea(shadow);
        if (Math.abs(area) < 1e-7) return [];
        const sign = Math.sign(area);
        for (let i = 0; i < shadow.length && core.length >= 3; i++) {
          const a = shadow[i], b = shadow[(i + 1) % shadow.length];
          core = clipByDistance(core, p => sign * ((b.x-a.x)*(p.y-a.y) - (b.y-a.y)*(p.x-a.x)));
        }
        if (core.length < 3) return [];
      }
      return Math.abs(signedArea(core)) > 1e-7 ? core : [];
    });
  }

  function contains(poly, x, y) {
    if (!poly || poly.length < 3) return false;
    let positive = false;
    let negative = false;
    for (let i = 0; i < poly.length; i += 1) {
      const start = poly[i];
      const end = poly[(i + 1) % poly.length];
      const side = (end.x - start.x) * (y - start.y) - (end.y - start.y) * (x - start.x);
      if (side > 0.0001) positive = true;
      else if (side < -0.0001) negative = true;
      if (positive && negative) return false;
    }
    return true;
  }

  function coversPaws(shadows, x, y, pawRadius = DEFAULTS.pawRadius) {
    const samplePoints = [
      { x, y: y - pawRadius },
      { x, y: y + pawRadius },
      { x: x - pawRadius, y },
      { x: x + pawRadius, y },
    ];
    return samplePoints.every((pt) => shadows.some((shadow) => contains(shadow, pt.x, pt.y)));
  }

  function isGapOpen(shadows, gap, pawRadius = DEFAULTS.pawRadius, samples = 16) {
    for (let i = 0; i <= samples; i += 1) {
      const t = i / samples;
      const x = gap.from.x + (gap.to.x - gap.from.x) * t;
      const y = gap.from.y + (gap.to.y - gap.from.y) * t;
      if (!coversPaws(shadows, x, y, pawRadius)) return false;
    }
    return true;
  }

  function scanGapIntervals(scene, steps = 200) {
    const compiled = ensureCompiled(scene);
    const cfg = getConfig(scene);
    const perGap = compiled.gaps.map(() => []);

    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const lamp = evaluateRail(scene.rail, u);
      const shadows = castAllShadows(scene, lamp);
      for (let g = 0; g < compiled.gaps.length; g += 1) {
        if (isGapOpen(shadows, compiled.gaps[g], cfg.pawRadius)) {
          perGap[g].push(u);
        }
      }
    }

    return perGap.map((us, gapIndex) => {
      if (!us.length) return { gapIndex, intervals: [], minU: null, maxU: null };
      const intervals = [];
      const stepSize = 1 / steps;
      let start = us[0];
      let prev = us[0];
      for (let i = 1; i < us.length; i += 1) {
        if (us[i] - prev > stepSize * 1.5) {
          intervals.push([start, prev]);
          start = us[i];
        }
        prev = us[i];
      }
      intervals.push([start, prev]);
      return {
        gapIndex,
        intervals,
        minU: us[0],
        maxU: us[us.length - 1],
      };
    });
  }

  const compiledRouteCache = new WeakMap();

  function ensureCompiled(scene) {
    if (scene._compiledRoute) return scene._compiledRoute;
    let compiled = compiledRouteCache.get(scene);
    if (!compiled) {
      compiled = compileRoute(scene.segments);
      compiledRouteCache.set(scene, compiled);
    }
    return compiled;
  }

  function makeState(scene) {
    const compiled = ensureCompiled(scene);
    const cfg = getConfig(scene);
    const startU = clamp(scene.startU ?? 0, 0, 1);
    const lamp = evaluateRail(scene.rail, startU);
    const catPos = evaluateRoute(compiled, 0);
    return {
      phase: "ready",
      catDist: 0,
      catX: catPos.x,
      catY: catPos.y,
      catHeading: catPos.heading,
      catKind: catPos.kind,
      activeGapIndex: catPos.gapIndex,
      lampU: startU,
      lamp,
      shadows: castAllShadows(scene, lamp),
      stops: cfg.maxStops,
      stopsUsed: 0,
      stoppedFor: 0,
      unsupportedFor: 0,
      walkDistance: 0,
      height: 0,
      verticalSpeed: 0,
    };
  }

  function moveLamp(scene, state, distancePx) {
    const len = railLength(scene.rail);
    if (len <= 0 || distancePx === 0) return false;
    const nextU = clamp(state.lampU + distancePx / len, 0, 1);
    if (nextU === state.lampU) return false;
    state.lampU = nextU;
    state.lamp = evaluateRail(scene.rail, nextU);
    state.shadows = castAllShadows(scene, state.lamp);
    return true;
  }

  function stopCat(scene, state) {
    const cfg = getConfig(scene);
    if (state.phase !== "walking" || state.stops <= 0 || state.stoppedFor > 0) return false;
    state.stops -= 1;
    state.stopsUsed += 1;
    state.stoppedFor = cfg.stopDuration;
    return true;
  }

  function updateFall(cfg, state, seconds) {
    state.height += state.verticalSpeed * seconds - 0.5 * cfg.gravity * (seconds ** 2);
    state.verticalSpeed -= cfg.gravity * seconds;
    if (state.height <= -cfg.fallDepth) state.phase = "fell";
  }

  function advance(scene, state, seconds, direction) {
    const compiled = ensureCompiled(scene);
    const cfg = getConfig(scene);

    if (state.phase === "falling") {
      updateFall(cfg, state, seconds);
      return;
    }
    if (state.phase !== "walking") return;

    moveLamp(scene, state, direction * cfg.lampSpeed * seconds);

    const walkingSeconds = Math.max(0, seconds - state.stoppedFor);
    state.stoppedFor = Math.max(0, state.stoppedFor - seconds);
    if (walkingSeconds === 0) return;

    const currentPos = evaluateRoute(compiled, state.catDist);
    state.catX = currentPos.x;
    state.catY = currentPos.y;
    state.catHeading = currentPos.heading;
    state.catKind = currentPos.kind;
    state.activeGapIndex = currentPos.gapIndex;

    // Rule B: check support strictly inside any gap (excluding exact boundary endpoints).
    const activeGap = currentPos.gapIndex >= 0 ? compiled.gaps[currentPos.gapIndex] : null;
    const strictlyInsideGap = activeGap &&
      state.catDist > activeGap.startDist + 1e-6 &&
      state.catDist < activeGap.endDist - 1e-6;

    if (strictlyInsideGap && !coversPaws(state.shadows, currentPos.x, currentPos.y, cfg.pawRadius)) {
      state.unsupportedFor += walkingSeconds;
      if (state.unsupportedFor >= cfg.warningDuration) {
        state.phase = "falling";
        return;
      }
    } else {
      state.unsupportedFor = 0;
    }

    const nextDist = Math.min(compiled.totalLength, state.catDist + cfg.catSpeed * walkingSeconds);
    state.walkDistance += nextDist - state.catDist;
    state.catDist = nextDist;

    const nextPos = evaluateRoute(compiled, nextDist);
    state.catX = nextPos.x;
    state.catY = nextPos.y;
    state.catHeading = nextPos.heading;
    state.catKind = nextPos.kind;
    state.activeGapIndex = nextPos.gapIndex;

    if (state.catDist >= compiled.totalLength - 1e-6) {
      state.catDist = compiled.totalLength;
      state.phase = "home";
    }
  }

  function getCompletionRating(scene, state) {
    const cfg = getConfig(scene);
    const parStops = scene.parStops ?? 0;
    const stopsUsed = state.stopsUsed ?? (cfg.maxStops - state.stops);
    const stopsRemaining = state.stops;
    let stars = 0;
    if (state.phase === "home") {
      if (stopsUsed <= parStops) stars = 3;
      else if (stopsUsed <= parStops + 1) stars = 2;
      else stars = 1;
    }
    return {
      stopsUsed,
      stopsRemaining,
      maxStops: cfg.maxStops,
      parStops,
      stars,
    };
  }

  const api = Object.freeze({
    DEFAULTS,
    getConfig,
    railLength,
    evaluateRail,
    sampleRail,
    compileRoute,
    evaluateRoute,
    castClothShadow,
    shadowLights,
    castAllShadows,
    contains,
    coversPaws,
    isGapOpen,
    scanGapIntervals,
    makeState,
    moveLamp,
    stopCat,
    advance,
    getCompletionRating,
  });

  globalThis.RoofPhysics = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
