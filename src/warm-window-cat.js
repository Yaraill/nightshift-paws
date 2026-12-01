(() => {
  "use strict";

  // Distances are measured along the level route. A cat's hind paw lands
  // just before the forepaw on the same side in this four-beat walk.
  const stride = 62;
  const stance = .55;
  const legs = [
    { kind: "hind", far: true,  beat: .50, atX: 52, groundY: -2.6 },
    { kind: "fore", far: true,  beat: .71, atX: 134, groundY: -2.6 },
    { kind: "hind", far: false, beat: .00, atX: 45, groundY: 1.0 },
    { kind: "fore", far: false, beat: .21, atX: 127, groundY: 1.0 },
  ];
  const tile = 192;
  const origin = { x: 98, y: 126 };
  const tau = 2 * Math.PI;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (value, lower, upper) => Math.max(lower, Math.min(upper, value));

  // Integrate a short raised-cosine acceleration ramp at each end. This
  // gives the paw time to travel without a burst of speed halfway through.
  function swingTravel(t) {
    const ramp = .23;
    const edge = Math.min(t, 1 - t);
    if (edge >= ramp) return (t - ramp / 2) / (1 - ramp);
    const travel = (edge - ramp / Math.PI * Math.sin(Math.PI * edge / ramp)) / (2 * (1 - ramp));
    return t < .5 ? travel : 1 - travel;
  }

  function landedBetween(from, to) {
    return to > from && legs.some(({ beat }) =>
      Math.floor(to / stride - beat) > Math.floor(from / stride - beat));
  }

  function createGait(route, roof, project) {
    const end = route.totalLength;
    const track = (distance) => RoofPhysics.evaluateRoute(route, distance);
    const contacts = legs.map(() => new Map());
    let previousDistance, previousPose;

    function surfaceAt(distance) {
      const point = track(distance);
      const before = project(track(distance - 16));
      const after = project(track(distance + 16));
      const depth = (point.y - roof.y) / roof.h;
      const slope = Math.atan2(after.y - before.y, Math.max(8, after.x - before.x));
      const depthRatio = clamp((Math.abs(slope) - .26) / .95, 0, 1);
      const depthEase = depthRatio * depthRatio * (3 - 2 * depthRatio);
      const scaleX = mix(1, .93, depthEase);
      const climbLift = mix(1, 1.035, depthEase);
      return {
        floor: project(point),
        scale: (88 + depth * 9) * climbLift / tile,
        scaleX,
        pitch: clamp(slope * .26, -.14, .14),
      };
    }

    function contact(leg, index, step) {
      const cache = contacts[index];
      if (cache.has(step)) return cache.get(step);
      const center = clamp((step + leg.beat + stance / 2) * stride, 0, end);
      const { floor, scale, scaleX, pitch } = surfaceAt(center);
      const offset = (leg.atX - origin.x) * scale * scaleX;
      const pad = {
        x: floor.x + offset * Math.cos(pitch),
        y: floor.y + offset * Math.sin(pitch) + leg.groundY * scale * 2,
      };
      cache.set(step, pad);
      return pad;
    }

    function poseAt(distance) {
      const d = clamp(distance, 0, end);
      if (d === previousDistance) return previousPose;
      previousDistance = d;
      const { floor, scale, scaleX, pitch } = surfaceAt(d);
      const cycle = d / stride;
      const feet = legs.map((leg, index) => {
        const step = Math.floor(cycle - leg.beat);
        const start = (step + leg.beat) * stride;
        const pad = contact(leg, index, step);
        if (d <= start + stance * stride) return { ...pad, lift: 0, planted: true };

        const takeoff = Math.max(0, start + stance * stride);
        const landing = Math.min(end, start + stride);
        if (landing === end && end - takeoff < stride * (1 - stance) * .48) {
          return { ...pad, lift: 0, planted: true };
        }
        const t = clamp((d - takeoff) / Math.max(.0001, landing - takeoff), 0, 1);
        const ease = swingTravel(t);
        const lift = Math.sin(Math.PI * t + .11 * Math.sin(Math.PI * t)) ** 3;
        const next = contact(leg, index, step + 1);
        return {
          x: mix(pad.x, next.x, ease),
          y: mix(pad.y, next.y, ease) - lift * scale * (leg.kind === "hind" ? 14.5 : 12),
          lift, planted: t === 0 || t === 1,
        };
      });
      const edge = clamp(Math.min(d, end - d) / 22, 0, 1);
      const moving = edge * edge * (3 - 2 * edge);
      previousPose = {
        floor, scale, scaleX, feet,
        x: floor.x,
        y: floor.y + moving * scale * (1.55 * Math.cos(2 * tau * cycle - .8) - .55),
        pitch: pitch + moving * .013 * Math.sin(2 * tau * cycle + .2),
        tail: moving * (.078 * Math.sin(tau * cycle - 1.22) + .018 * Math.sin(2 * tau * cycle - .2)),
      };
      return previousPose;
    }

    return poseAt;
  }

  // Source centers along the isolated painted limbs, from hip/shoulder to sole.
  const hind = [{ x: 49, y: 55, half: 31 }, { x: 50, y: 78, half: 30 }, { x: 23, y: 94, half: 24 },
    { x: 13, y: 117, half: 13 }, { x: 15, y: 127, half: 12 }];
  const fore = [{ x: 128, y: 55, half: 34 }, { x: 112, y: 87, half: 23 }, { x: 103, y: 114, half: 14 },
    { x: 103, y: 119, half: 14 }, { x: 106, y: 127, half: 12 }];

  function joint(root, ankle, upper, lower, side) {
    const dx = ankle.x - root.x;
    const dy = ankle.y - root.y;
    const span = Math.max(.001, Math.hypot(dx, dy));
    const limit = upper + lower - 9;
    const reach = span > limit ? limit + 9 * (1 - Math.exp((limit - span) / 9)) : span;
    const alongSoft = clamp((reach * reach + upper * upper - lower * lower) / (2 * reach), 0, reach);
    const along = alongSoft * span / reach;
    const bend = Math.sqrt(Math.max(0, upper * upper - alongSoft * alongSoft));
    return {
      x: root.x + (dx * along + side * dy * bend) / span,
      y: clamp(root.y + (dy * along - side * dx * bend) / span, root.y + 6, ankle.y - 5),
    };
  }

  function legBones(leg, pad, lift) {
    const rear = leg.kind === "hind";
    const root = { x: (rear ? 49 : 128) + (leg.far ? 5 : 0), y: leg.far ? 53 : 55 };
    const heel = { x: pad.x - 3.8 - 3 * lift, y: pad.y - 7.5 };
    const ankle = rear
      ? { x: pad.x - 13 - 6 * lift, y: pad.y - 25 }
      : { x: pad.x - 4 - 4 * lift, y: pad.y - 13 };
    const knee = rear ? joint(root, ankle, 29, 34, 1) : joint(root, ankle, 32, 36, -1);
    return [root, knee, ankle, heel, pad];
  }

  function makeCanvas(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function createPainter(atlas) {
    const cast = makeCanvas(atlas.naturalWidth, atlas.naturalHeight);
    const shade = cast.getContext("2d");
    shade.drawImage(atlas, 0, 0);
    shade.globalCompositeOperation = "source-atop";
    shade.fillStyle = "rgba(36, 30, 45, .37)";
    shade.fillRect(0, 0, cast.width, cast.height);

    const margin = 32;
    const layer = makeCanvas(tile + margin * 2, atlas.naturalHeight + margin * 2);
    const ink = layer.getContext("2d");

    function paintTriangle(sheet, column, a, b, c, u, v, w) {
      // a and b share a row in the source texture. The first two columns
      // give the turned width of the limb and the direction along its length.
      const xx = (v.x - u.x) / (b.x - a.x), yx = (v.y - u.y) / (b.x - a.x);
      const xy = (w.x - u.x - xx * (c.x - a.x)) / (c.y - a.y);
      const yy = (w.y - u.y - yx * (c.x - a.x)) / (c.y - a.y);
      const cx = (u.x + v.x + w.x) / 3, cy = (u.y + v.y + w.y) / 3;
      ink.save();
      ink.beginPath();
      for (const [i, p] of [u, v, w].entries()) {
        const excess = .95 / Math.max(1, Math.hypot(p.x - cx, p.y - cy));
        const x = p.x + (p.x - cx) * excess, y = p.y + (p.y - cy) * excess;
        if (i === 0) ink.moveTo(x, y); else ink.lineTo(x, y);
      }
      ink.closePath();
      ink.clip();
      ink.transform(xx, yx, xy, yy, u.x - xx * a.x - xy * a.y, u.y - yx * a.x - yy * a.y);
      const left = Math.max(0, Math.min(a.x, b.x, c.x) - 1), top = Math.min(a.y, c.y) - 1;
      const width = Math.max(a.x, b.x, c.x) + 1 - left, height = Math.abs(c.y - a.y) + 2;
      ink.drawImage(sheet, column * tile + left, top, width, height, left, top, width, height);
      ink.restore();
    }

    function paintLeg(leg, pad, lift, pitch) {
      const rear = leg.kind === "hind";
      const column = rear ? 2 : 3;
      const source = rear ? hind : fore;
      const dest = legBones(leg, pad, lift);
      const sheet = leg.far ? cast : atlas;
      const last = source.length - 1;
      const rows = source.map((p, i) => {
        const l = Math.max(0, i - 1), r = Math.min(last, i + 1);
        const bindAngle = Math.atan2(source[r].y - source[l].y, source[r].x - source[l].x);
        const angle = Math.atan2(dest[r].y - dest[l].y, dest[r].x - dest[l].x);
        const turn = i === 0 ? 0 : i === last ? -pitch : clamp(angle - bindAngle, -.94, .94);
        const dx = p.half * Math.cos(turn), dy = p.half * Math.sin(turn);
        return {
          a: { x: p.x - p.half, y: p.y }, b: { x: p.x + p.half, y: p.y },
          u: { x: dest[i].x - dx, y: dest[i].y - dy }, v: { x: dest[i].x + dx, y: dest[i].y + dy },
        };
      });
      for (let i = last - 1; i >= 0; i--) {
        const high = rows[i], low = rows[i + 1];
        paintTriangle(sheet, column, high.a, high.b, low.b, high.u, high.v, low.v);
        paintTriangle(sheet, column, low.a, low.b, high.a, low.u, low.v, high.u);
      }
    }

    let renderedPose;
    function prepare(pose) {
      if (pose === renderedPose) return;
      renderedPose = pose;
      ink.setTransform(1, 0, 0, 1, 0, 0);
      ink.clearRect(0, 0, layer.width, layer.height);
      ink.translate(margin, margin);
      const c = Math.cos(pose.pitch), s = Math.sin(pose.pitch);
      const sx = pose.scaleX ?? 1;
      const pads = pose.feet.map((foot, index) => {
        const dx = (foot.x - pose.x) / (pose.scale * sx);
        const dy = (foot.y - pose.y) / pose.scale;
        const localX = origin.x + dx * c + dy * s;
        const rawY = origin.y - dx * s + dy * c;
        const restY = origin.y + legs[index].groundY * 2;
        const liftRoom = foot.lift * (legs[index].kind === "hind" ? 14.5 : 12);
        return { x: localX, y: clamp(rawY, restY - 14 - liftRoom, restY + 13) };
      });
      for (let i = 0; i < legs.length; i++) paintLeg(legs[i], pads[i], pose.feet[i].lift, pose.pitch);
      ink.save();
      ink.translate(38, 51);
      ink.rotate(pose.tail);
      ink.drawImage(atlas, tile, 0, tile, atlas.naturalHeight, -38, -51, tile, atlas.naturalHeight);
      ink.restore();
      ink.drawImage(atlas, 0, 0, tile, atlas.naturalHeight, 0, 0, tile, atlas.naturalHeight);
    }

    const shadow = makeCanvas(layer.width, layer.height);
    const shadowInk = shadow.getContext("2d");
    let shadowPose;
    const fur = makeCanvas(layer.width, layer.height);
    const furInk = fur.getContext("2d");
    let furPose, previousStrength, previousOffset;
    function paint(ctx, pose, inLight, lightOffset = 0) {
      prepare(pose);
      if (pose !== furPose || inLight !== previousStrength || lightOffset !== previousOffset) {
        furPose = pose;
        previousStrength = inLight;
        previousOffset = lightOffset;
        furInk.clearRect(0, 0, fur.width, fur.height);
        furInk.drawImage(layer, 0, 0);
        const strength = Math.sqrt(inLight);
        furInk.globalCompositeOperation = "source-atop";
        furInk.fillStyle = `rgba(19,26,46,${.22 * (1 - strength)})`;
        furInk.fillRect(0, 0, fur.width, fur.height);
        if (inLight > .02) {
          furInk.fillStyle = `rgba(255,222,176,${.12 * strength})`;
          furInk.fillRect(0, 0, fur.width, fur.height);
          const reach = Math.hypot(lightOffset, 110);
          const dx = lightOffset * 85 / reach, dy = -110 * 57 / reach;
          const cx = origin.x + margin, cy = 69 + margin;
          const rim = furInk.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
          rim.addColorStop(0, "#f0a46a00");
          rim.addColorStop(.44, "#f0a46a00");
          rim.addColorStop(1, `rgba(255,192,121,${.42 * strength})`);
          furInk.fillStyle = rim;
          furInk.fillRect(0, 0, fur.width, fur.height);
        }
        furInk.globalCompositeOperation = "source-over";
      }
      ctx.save();
      ctx.translate(pose.x, pose.y);
      ctx.rotate(pose.pitch);
      ctx.scale(pose.scale * (pose.scaleX ?? 1), pose.scale);
      ctx.drawImage(fur, -origin.x - margin, -origin.y - margin);
      ctx.restore();
    }
    paint.drawShadow = function drawShadow(ctx, pose, dx, dy, strength) {
      prepare(pose);
      if (pose !== shadowPose) {
        shadowPose = pose;
        shadowInk.clearRect(0, 0, shadow.width, shadow.height);
        shadowInk.drawImage(layer, 0, 0);
        shadowInk.globalCompositeOperation = "source-in";
        shadowInk.fillStyle = "#241c32";
        shadowInk.fillRect(0, 0, shadow.width, shadow.height);
        shadowInk.globalCompositeOperation = "source-over";
      }
      ctx.save();
      const alpha = Math.min(.42, strength * 1.05);
      ctx.transform(pose.scale * (pose.scaleX ?? 1), Math.sin(pose.pitch) * pose.scale,
        -dx / 87, -dy / 87, pose.floor.x, pose.floor.y);
      ctx.globalAlpha = alpha * .26;
      ctx.drawImage(shadow, -origin.x - margin - 3, -origin.y - margin - 2, shadow.width + 7, shadow.height + 3);
      ctx.globalAlpha = alpha * .8;
      ctx.drawImage(shadow, -origin.x - margin, -origin.y - margin);
      ctx.restore();
    };
    return paint;
  }

  globalThis.WarmWindowCat = Object.freeze({ createGait, createPainter, landedBetween });
  if (typeof module !== "undefined" && module.exports) module.exports = WarmWindowCat;
})();
