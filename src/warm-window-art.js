(() => {
  "use strict";

  const chimneys = [
    { x: 588, y: 247, size: 1, rise: 76, drift: 50, period: 5.4, phase: .18 },
    { x: 722, y: 165, size: .67, rise: 49, drift: 37, period: 6.8, phase: .74 },
    { x: 431, y: 208, size: .73, rise: 59, drift: 32, period: 7.1, phase: .39 },
  ];
  const smokeByLevel = {
    "b1-sicak-pencere": chimneys,
    "b2-iki-cati-arasi": [
      { x: 1076, y: 68, size: .78, rise: 68, drift: 44, period: 6, phase: .25 },
      { x: 432, y: 220, size: .55, rise: 46, drift: 28, period: 7.4, phase: .62 },
      { x: 650, y: 196, size: .46, rise: 38, drift: 22, period: 7.8, phase: .88 },
    ],
    "b3-ince-golge": [
      { x: 1108, y: 58, size: .74, rise: 64, drift: 40, period: 6.2, phase: .35 },
      { x: 584, y: 244, size: .52, rise: 44, drift: 26, period: 7.1, phase: .14 },
    ],
    "b4-kose-donusu": [
      { x: 1110, y: 66, size: .72, rise: 62, drift: 40, period: 6.4, phase: .42 },
      { x: 582, y: 238, size: .52, rise: 44, drift: 26, period: 6.9, phase: .78 },
    ],
    "b5-avlu-donemeci": [
      { x: 1110, y: 58, size: .74, rise: 64, drift: 40, period: 6.1, phase: .28 },
      { x: 584, y: 246, size: .52, rise: 44, drift: 26, period: 7.3, phase: .53 },
      { x: 752, y: 210, size: .45, rise: 36, drift: 22, period: 8.0, phase: .12 },
    ],
    "b6-uc-ada": [
      { x: 1110, y: 58, size: .74, rise: 64, drift: 40, period: 6.3, phase: .19 },
      { x: 584, y: 246, size: .50, rise: 42, drift: 24, period: 7.5, phase: .81 },
    ],
    "b7-eve-donus": [
      { x: 1110, y: 58, size: .74, rise: 64, drift: 40, period: 6.2, phase: .31 },
      { x: 584, y: 244, size: .52, rise: 44, drift: 26, period: 7.0, phase: .44 },
    ],
  };
  const neighborhoodByLevel = {
    "b2-iki-cati-arasi": {
      clouds: [
        { x: 390, y: 52, w: 175, h: 32, drift: 36, period: 51, phase: 4.5, alpha: .17 },
        { x: 633, y: 76, w: 190, h: 36, drift: 46, period: 43, phase: .6, alpha: .20 },
        { x: 936, y: 88, w: 210, h: 38, drift: 56, period: 57, phase: 2.8, alpha: .22 },
      ],
      rooms: [
        { x: 660, y: 214, w: 26, h: 26, period: 19, on: 11, offset: 3.5 },
        { x: 490, y: 204, w: 22, h: 22, period: 23, on: 14, offset: 14.0 },
        { x: 516, y: 572, w: 26, h: 38, period: 17, on: 10, offset: 8.2 },
        { x: 788, y: 554, w: 26, h: 34, period: 21, on: 13, offset: 1.5 },
      ],
      windows: [
        { x: 110, y: 268, r: 42, period: 11, phase: 1.4 },
        { x: 1205, y: 318, r: 48, period: 14, phase: 4.1 },
      ],
      panes: [{ left: 1166, right: 1202, top: 266, bottom: 366, amp: 4.8,
        glass: "M1173 271 L1202 274 L1202 366 L1173 357 Z" }],
      leaf: true, meteor: true, swiftPasses: [0, 15],
    },
    "b3-ince-golge": {
      resident: { fromX: 110, toX: 196, baseY: 279, slopeY: -.48, scaleX: .65, scaleY: .98,
        alpha: .68, period: 16, duration: 5.2, offset: 12.5 },
      rooms: [
        { x: 456, y: 158, w: 26, h: 28, period: 18, on: 10, offset: 11.0 },
        { x: 674, y: 206, w: 40, h: 30, period: 22, on: 13, offset: 4.5 },
        { x: 496, y: 308, w: 24, h: 34, period: 15, on: 9, offset: 9.2 },
        { x: 358, y: 324, w: 24, h: 28, period: 25, on: 15, offset: 18.0 },
      ],
      stars: [
        { x: 244, y: 38, r: .8, phase: 1.2 }, { x: 309, y: 18, r: .9, phase: 3.4 },
        { x: 363, y: 61, r: .7, phase: 5.1 }, { x: 424, y: 31, r: .9, phase: 2.2 },
        { x: 482, y: 68, r: .8, phase: 4.6 }, { x: 554, y: 24, r: 1, phase: .5 },
      ],
      leaf: true, meteor: true, swiftPasses: [0, 9.5, 19],
    },
    "b4-kose-donusu": {
      clouds: [
        { x: 407, y: 45, w: 182, h: 32, drift: 42, period: 53, phase: 1.1, alpha: .19 },
        { x: 768, y: 63, w: 170, h: 30, drift: 36, period: 41, phase: 3.5, alpha: .17 },
        { x: 924, y: 98, w: 215, h: 36, drift: 50, period: 63, phase: 5.3, alpha: .21 },
      ],
      resident: {
        glass: "M1116 255 L1126 255 L1126 285 L1116 285 Z M1136 258 L1148 258 L1148 290 L1136 290 Z " +
          "M1151 263 L1163 263 L1163 294 L1151 294 Z M1186 265 L1200 265 L1200 297 L1186 297 Z " +
          "M1103 285 L1113 285 L1113 317 L1103 317 Z M1116 287 L1126 287 L1126 321 L1116 321 Z " +
          "M1135 293 L1148 293 L1148 328 L1135 328 Z M1151 296 L1163 296 L1163 333 L1151 333 Z " +
          "M1185 301 L1200 301 L1200 336 L1185 336 Z M1204 300 L1214 300 L1214 335 L1204 335 Z " +
          "M1103 323 L1113 326 L1113 350 L1103 347 Z M1115 327 L1126 330 L1126 356 L1115 352 Z " +
          "M1135 332 L1148 336 L1148 364 L1135 360 Z M1150 337 L1163 341 L1163 370 L1150 365 Z " +
          "M1185 341 L1200 341 L1200 374 L1185 374 Z M1204 340 L1214 340 L1214 372 L1204 372 Z",
        fromX: 1095, toX: 1205, baseY: 288, slopeY: .12, scaleX: .58, scaleY: .82,
        alpha: .62, period: 18, duration: 5.5, offset: 14.0,
      },
      rooms: [
        { x: 458, y: 160, w: 24, h: 26, period: 17, on: 10, offset: 6.0 },
        { x: 488, y: 130, w: 34, h: 26, period: 21, on: 12, offset: 14.5 },
        { x: 558, y: 220, w: 34, h: 18, period: 15, on: 9, offset: 2.0 },
      ],
      panes: [{ left: 1122, right: 1158, top: 274, bottom: 356, amp: 4.5,
        glass: "M1122 274 L1132 276 L1132 295 L1122 292 Z M1122 297 L1132 300 L1132 352 L1122 347 Z " +
          "M1138 274 L1158 279 L1158 303 L1138 298 Z M1138 303 L1158 308 L1158 356 L1138 356 Z" }],
      fireflies: [
        { x: 618, y: 427, r: 12, phase: .4 }, { x: 635, y: 562, r: 14, phase: 2.1 },
        { x: 608, y: 498, r: 11, phase: 5.8 }, { x: 791, y: 590, r: 13, phase: 4.6 },
        { x: 817, y: 455, r: 11, phase: 3.2 }, { x: 836, y: 530, r: 12, phase: 1.3 },
        { x: 1198, y: 585, r: 15, phase: 5.4 }, { x: 1232, y: 625, r: 13, phase: 2.7 },
      ],
      leaf: true, meteor: true,
    },
    "b5-avlu-donemeci": {
      resident: { fromX: 110, toX: 196, baseY: 279, slopeY: -.48, scaleX: .65, scaleY: .98,
        alpha: .66, period: 20, duration: 5.8, offset: 15.5 },
      rooms: [
        { x: 456, y: 158, w: 26, h: 28, period: 16, on: 9, offset: 5.5 },
        { x: 674, y: 206, w: 42, h: 30, period: 20, on: 12, offset: 13.0 },
        { x: 496, y: 298, w: 30, h: 44, period: 14, on: 8, offset: 1.5 },
      ],
      laundry: { x: 546, y: 278, endX: 622, endY: 288 },
      stars: [
        { x: 281, y: 32, r: 1.1, phase: 3.3 }, { x: 367, y: 55, r: 1, phase: 1.1 },
        { x: 463, y: 21, r: 1.3, phase: 5.2, glint: true },
        { x: 571, y: 28, r: 1, phase: .2 }, { x: 611, y: 54, r: 1.4, phase: 2.4, glint: true },
        { x: 648, y: 18, r: 1.1, phase: 3.7 }, { x: 716, y: 42, r: 1.2, phase: 1.8 },
        { x: 785, y: 22, r: 1.6, phase: 4.5, glint: true }, { x: 862, y: 49, r: 1, phase: 2.9 },
        { x: 938, y: 71, r: 1.2, phase: .8 }, { x: 1012, y: 35, r: 1.1, phase: 5.6 },
      ],
      leaf: true, swiftPasses: [0],
    },
    "b6-uc-ada": {
      clouds: [
        { x: 351, y: 52, w: 175, h: 30, drift: 39, period: 59, phase: .3, alpha: .17 },
        { x: 600, y: 70, w: 197, h: 34, drift: 50, period: 49, phase: 1.9, alpha: .21 },
        { x: 938, y: 52, w: 210, h: 36, drift: 58, period: 61, phase: 4.3, alpha: .19 },
      ],
      stars: [
        { x: 215, y: 32, r: 1, phase: 4.1 }, { x: 248, y: 53, r: 1.1, phase: 2.4 },
        { x: 288, y: 17, r: 1.2, phase: .8 },
        { x: 334, y: 23, r: 1, phase: 5.7 }, { x: 348, y: 51, r: 1.5, phase: .5, glint: true },
        { x: 416, y: 27, r: 1, phase: 3.3 }, { x: 462, y: 66, r: 1.4, phase: 4.6, glint: true },
        { x: 498, y: 24, r: 1.1, phase: 1.7 },
        { x: 531, y: 84, r: 1, phase: 2.7 }, { x: 589, y: 40, r: 1.1, phase: 4.4 },
        { x: 654, y: 19, r: 1.8, phase: 5.1, glint: true }, { x: 711, y: 56, r: 1, phase: .9 },
        { x: 757, y: 26, r: 1.2, phase: 5.5 },
        { x: 775, y: 82, r: 1.1, phase: 2.2 }, { x: 838, y: 33, r: 1.5, phase: 3.9, glint: true },
        { x: 917, y: 62, r: 1, phase: 1.4 }, { x: 965, y: 19, r: 1.4, phase: 3.6, glint: true },
        { x: 1008, y: 28, r: 1.1, phase: 5.9 },
      ],
      rooms: [
        { x: 496, y: 298, w: 30, h: 46, period: 17, on: 10, offset: 7.0 },
        { x: 900, y: 286, w: 20, h: 26, period: 14, on: 8, offset: 2.0 },
        { x: 938, y: 168, w: 22, h: 24, period: 21, on: 13, offset: 13.5 },
        { x: 856, y: 230, w: 18, h: 22, period: 19, on: 11, offset: 16.0 },
        { x: 928, y: 610, w: 26, h: 54, period: 23, on: 14, offset: 9.5 },
      ],
      panes: [{ left: 1124, right: 1160, top: 266, bottom: 366, amp: 4.8,
        glass: "M1141 270 L1160 273 L1160 361 L1141 354 Z" }],
      meteor: true, meteorPeriod: 20, swiftPasses: [0, 12],
    },
    "b7-eve-donus": {
      clouds: [
        { x: 616, y: 56, w: 215, h: 34, drift: 42, period: 66, phase: .8, alpha: .20 },
        { x: 809, y: 97, w: 180, h: 30, drift: 36, period: 78, phase: 3.4, alpha: .17 },
        { x: 965, y: 56, w: 198, h: 36, drift: 45, period: 69, phase: 5.1, alpha: .19 },
      ],
      stars: [
        { x: 246, y: 29, r: .9, phase: 4.1 }, { x: 334, y: 56, r: 1, phase: 2.2 },
        { x: 443, y: 22, r: 1.4, phase: 1.6, glint: true }, { x: 535, y: 65, r: 1, phase: 5.4 },
        { x: 649, y: 36, r: .9, phase: .3 }, { x: 742, y: 72, r: 1.1, phase: 3.8 },
        { x: 864, y: 26, r: 1.3, phase: 4.8, glint: true }, { x: 978, y: 48, r: 1, phase: 2.9 },
      ],
      panes: [
        { left: 1142, right: 1178, top: 250, bottom: 358, amp: 7.4, billowGlow: true,
          glass: "M1142 266 Q1148 250 1178 250 L1178 358 L1142 354 Z" },
        { left: 1200, right: 1226, top: 254, bottom: 364, amp: 6.4, billowGlow: true,
          glass: "M1200 254 Q1220 254 1226 273 L1226 364 L1200 355 Z" },
      ],
      interior: [{ x: 1182, y: 320, r: 88, period: 10, phase: 1.8 }],
      rooms: [
        { x: 544, y: 214, w: 38, h: 26, period: 18, on: 11, offset: 4.0 },
        { x: 774, y: 326, w: 26, h: 22, period: 22, on: 14, offset: 15.0 },
      ],
      fireflies: [
        { x: 441, y: 445, r: 12, phase: 1.4 }, { x: 437, y: 568, r: 10, phase: 4.2 },
        { x: 555, y: 525, r: 11, phase: 2.9 }, { x: 566, y: 612, r: 13, phase: .6 },
        { x: 702, y: 540, r: 10, phase: 3.6 }, { x: 1192, y: 585, r: 14, phase: 2.1 },
        { x: 1231, y: 612, r: 12, phase: 5.7 },
      ],
      fireflyPace: .72,
      leaf: true, meteor: true, swiftPasses: [0],
    },
  };
  const roofLipSpans = new Set(["b3-ince-golge", "b4-kose-donusu", "b5-avlu-donemeci", "b6-uc-ada", "b7-eve-donus"]);
  const clothPalettes = {
    sheet: {
      top: [151, 147, 146], middle: [143, 137, 135], bottom: [125, 112, 115],
      hem: "#d4ae84b0", rope: "#dec5a7",
    },
    towel: {
      top: [78, 102, 136], middle: [68, 92, 126], bottom: [54, 74, 106],
      hem: "#889eb4", rope: "#c7b6a4", trim: "#b8cadcc8", trimHeight: .12,
    },
    terracotta: {
      top: [156, 86, 68], middle: [142, 74, 58], bottom: [118, 58, 48],
      hem: "#b97d63c8", rope: "#d9b594", trim: "#e2b698b8", trimHeight: .10,
    },
    awning: {
      top: [92, 114, 88], middle: [78, 99, 76], bottom: [62, 80, 62],
      hem: "#c7ba9ec8", rope: "#d9c4a2", trim: "#e6d8b8c0", trimHeight: .14,
      stripe: [158, 146, 122],
    },
  };
  // Each patch covers one room in the painting, including its window frames.
  const rooms = [
    { x: 460, y: 163, w: 21, h: 26, period: 31, on: 17, offset: 28.7 },
    { x: 676, y: 203, w: 40, h: 31, period: 38, on: 24, offset: 12 },
    { x: 498, y: 298, w: 32, h: 32, period: 26, on: 16, offset: 9.3 },
    { x: 686, y: 383, w: 40, h: 43, period: 43, on: 26, offset: 33.5 },
    { x: 351, y: 92, w: 18, h: 17, period: 35, on: 21, offset: 15.6 },
  ];
  const laundry = [{ x: 837, y: 239, endX: 893, endY: 248 }];
  const terraceCurtain = { left: 1139, right: 1179, top: 274, bottom: 368, amp: 4.6,
    glass: "M1141 275 L1177 281 L1177 366 L1141 354 Z" };
  const meteors = [
    { at: 1.8, duration: 1.12, from: { x: 656, y: 11 }, to: { x: 798, y: 56 } },
    { at: 12.2, duration: 1.31, from: { x: 1021, y: 13 }, to: { x: 906, y: 72 } },
    { at: 24.4, duration: 1.02, from: { x: 584, y: 18 }, to: { x: 688, y: 53 } },
  ];
  const skyPeriod = 38;
  const tau = 2 * Math.PI;

  const mix = (a, b, t) => a + (b - a) * t;
  const pulse = angle => .5 + .5 * Math.sin(angle);
  const between = (a, b, t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
  function smooth(t) {
    const u = Math.max(0, Math.min(1, t));
    return u * u * (3 - 2 * u);
  }
  // A long gust and a shorter eddy, sampled with a delay downwind.
  const breezeAt = t => .56 * Math.sin(t * .83) + .29 * Math.sin(t * 1.61 + .7)
    + .15 * Math.sin(t * 2.47);

  function createRenderer(canvas, scene, route, backdrop, catImage, lampImage) {
    const ctx = canvas.getContext("2d");
    const firstRoof = scene.roofs[0];
    const cuts = WarmWindowLayout.projectionCuts(scene, route);
    const level = WarmWindowLayout.LEVELS.find(entry => entry.id === scene.id);
    const warmWindow = scene.id === "b1-sicak-pencere";
    const neighborhood = neighborhoodByLevel[scene.id];
    const smokeSources = smokeByLevel[scene.id] ?? [];
    const smokePeak = warmWindow ? .42 : .50;
    const goal = route.segments.at(-1).to;
    const cfg = RoofPhysics.getConfig(scene);
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const project = WarmWindowLayout.createProjection(scene, route);
    const gait = WarmWindowCat.createGait(route, firstRoof, project);
    const paintCat = WarmWindowCat.createPainter(catImage);
    let firstFrameTime;
    let previousState;
    const previousOpen = route.gaps.map(() => false);
    const rippleAt = route.gaps.map(() => -Infinity);

    function path(points, closed = false) {
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
      if (closed) ctx.closePath();
    }

    function fill(points, color) {
      path(points, true);
      ctx.fillStyle = color;
      ctx.fill();
    }

    function line(points, color, width) {
      path(points);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }

    function ellipse(p, width, height, color, rotation = 0) {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, width, height, rotation, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }

    function glow(p, radius, color) {
      const fill = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
      fill.addColorStop(0, color);
      fill.addColorStop(1, "transparent");
      ctx.fillStyle = fill;
      ctx.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2);
    }

    function projectEdge(point, next, maxStep = 14) {
      // Edges cross projection bands and can curve inside a band.
      const steps = Math.max(1, Math.ceil(Math.hypot(next.x - point.x, next.y - point.y) / maxStep));
      const positions = Array.from({ length: steps }, (_, step) => step / steps);
      for (const cut of cuts.slice(1, -1)) {
        const fraction = (cut - point.x) / (next.x - point.x);
        if (fraction > 0 && fraction < 1) positions.push(fraction);
      }
      return positions.sort((a, b) => a - b).map(t => project(between(point, next, t)));
    }

    function outline(points) {
      return points.flatMap((point, i) => projectEdge(point, points[(i + 1) % points.length]));
    }

    function surface(left, right, back, front) {
      return outline([
        { x: left, y: back }, { x: right, y: back },
        { x: right, y: front }, { x: left, y: front },
      ]);
    }

    const roofs = scene.roofs.map(r => surface(r.x, r.x + r.w, r.y, r.y + r.h));
    const air = new Path2D();
    const spans = route.gaps.map((gap, i) => {
      let points;
      if (roofLipSpans.has(scene.id)) {
        // Join the actual roof lips so the bridge mask ends at the recessed terrace.
        const [left, right] = scene.roofs.slice(i, i + 2);
        points = outline([
          { x: gap.from.x, y: left.y }, { x: gap.to.x, y: right.y },
          { x: gap.to.x, y: right.y + right.h }, { x: gap.from.x, y: left.y + left.h },
        ]);
      } else {
        points = surface(gap.from.x, gap.to.x, firstRoof.y, firstRoof.y + firstRoof.h);
      }
      const span = new Path2D();
      span.moveTo(points[0].x, points[0].y);
      for (const point of points.slice(1)) span.lineTo(point.x, point.y);
      span.closePath();
      air.addPath(span);
      return span;
    });
    const lighting = WarmWindowLight.createRoofLighting(backdrop, scene.roofs, roofs, project,
      { ambientPool: level.ambientPool });
    const levelRooms = warmWindow ? rooms : (neighborhood?.rooms ?? []);
    const darkRooms = levelRooms.map(({x, y, w, h}) => {
      const patch = document.createElement("canvas");
      patch.width = w;
      patch.height = h;
      const night = patch.getContext("2d");
      night.filter = "saturate(.24) brightness(.22)";
      night.drawImage(lighting.ambient, x, y, w, h, 0, 0, w, h);
      night.filter = "none";
      night.globalCompositeOperation = "screen";
      night.fillStyle = "#101725";
      night.fillRect(0, 0, w, h);
      night.globalCompositeOperation = "destination-in";
      night.filter = "blur(1.5px)";
      night.fillRect(2, 2, w - 4, h - 4);
      return patch;
    });
    // An uneven wisp with a moonlit rim. Reuse its texture as it rolls and expands.
    const vapor = document.createElement("canvas");
    vapor.width = 80;
    vapor.height = 66;
    const vaporInk = vapor.getContext("2d");
    for (const [x,y,r] of [[34,37,21],[47,29,23],[56,35,17],[28,26,16],[39,20,13]]) {
      const cloud = vaporInk.createRadialGradient(x, y - 3, 0, x, y, r);
      cloud.addColorStop(0, "rgba(183,190,209,.63)");
      cloud.addColorStop(.46, "rgba(144,153,176,.43)");
      cloud.addColorStop(1, "rgba(118,130,156,0)");
      vaporInk.fillStyle = cloud;
      vaporInk.fillRect(0, 0, 80, 66);
    }
    // Trace the painted glass. The arches, crossbars and sills stay in front.
    const nearGlass = new Path2D(
      "M136 286 Q140 268 147 261 L147 305 L136 311 Z " +
      "M154 257 Q162 253 170 262 L170 292 L154 301 Z " +
      "M136 318 L147 312 L147 365 L136 373 Z M154 308 L170 300 L170 351 L154 362 Z"
    );
    const lacePanes = (warmWindow ? [terraceCurtain] : neighborhood.panes ?? [])
      .map(pane => ({ ...pane, glass: new Path2D(pane.glass) }));
    const neighborResident = neighborhood?.resident;
    const windowResident = neighborResident && {
      ...neighborResident,
      glassPath: neighborResident.glass ? new Path2D(neighborResident.glass) : nearGlass,
    };
    const resident = document.createElement("canvas");
    resident.width = 70;
    resident.height = 100;
    const ink = resident.getContext("2d");
    ink.filter = "blur(1.25px)";
    ink.fillStyle = "#382b39";
    // Profile, collar, bent elbow and a cup held just below the chin.
    ink.fill(new Path2D("M12 100 L14 58 Q14 45 24 41 L25 35 Q18 32 18 21 " +
      "Q17 8 28 8 Q38 7 40 17 L40 21 L44 26 L40 27 Q41 33 36 35 " +
      "L35 40 Q42 43 44 51 L48 58 L55 52 L60 55 Q58 64 49 69 " +
      "Q45 71 41 66 L42 100 Z M51 47 L63 47 L62 54 Q57 58 53 54 Z"));
    let sourceShadows;

    // Add coverage in alpha, keeping the individual emitter samples separate.
    // A pole and the sheet blocking the same ray count only once.
    function maskCanvas() {
      const mask = document.createElement("canvas");
      mask.width = canvas.width / 2;
      mask.height = canvas.height / 2;
      return mask.getContext("2d");
    }
    const ray = maskCanvas(), stoneMask = maskCanvas(), clothMask = maskCanvas();
    // The two roof lips receive the shadow. Across the open span, leave the
    // distant windows and masonry visible through a lighter trace of the bridge.
    const spanFade = maskCanvas();
    spanFade.scale(.5, .5);
    spanFade.fillStyle = "rgba(0,0,0,.8)";
    spanFade.fillRect(0, 0, canvas.width, canvas.height);
    function fadeFromLip(lip, side) {
      const a = project({ x: lip.x, y: firstRoof.y });
      const b = project({ x: lip.x, y: firstRoof.y + firstRoof.h });
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      const reach = side * 34 / length;
      const fade = spanFade.createLinearGradient(a.x, a.y,
        a.x + (b.y - a.y) * reach, a.y - (b.x - a.x) * reach);
      fade.addColorStop(0, "rgba(0,0,0,.51)");
      fade.addColorStop(1, "transparent");
      spanFade.fillStyle = fade;
      spanFade.fillRect(0, 0, canvas.width, canvas.height);
    }
    route.gaps.forEach((gap, i) => {
      spanFade.save();
      // Keep the other spans' gradients from darkening this bridge.
      if (spans.length > 1) spanFade.clip(spans[i]);
      fadeFromLip(gap.from, 1);
      fadeFromLip(gap.to, -1);
      spanFade.restore();
    });
    const bridgeMask = maskCanvas();
    ray.scale(.5, .5);
    function addCaster(light, caster) {
      const polygon = RoofPhysics.castClothShadow(light, caster, scene.bounds);
      if (polygon.length < 3) return;
      const line = outline(polygon);
      ray.beginPath();
      ray.moveTo(line[0].x, line[0].y);
      for (let i = 1; i < line.length; i++) ray.lineTo(line[i].x, line[i].y);
      ray.closePath();
      ray.fill();
    }

    function rebuildMasks(lamp) {
      const sources = RoofPhysics.shadowLights(lamp, scene.shadowSourceRadius);
      for (const mask of [stoneMask, clothMask]) {
        mask.clearRect(0, 0, canvas.width, canvas.height);
        mask.globalCompositeOperation = "lighter";
        mask.globalAlpha = 1 / sources.length;
      }
      ray.fillStyle = "#16162a";
      for (const source of sources) {
        ray.clearRect(0, 0, canvas.width, canvas.height);
        for (const cloth of scene.cloths) addCaster(source, cloth);
        clothMask.drawImage(ray.canvas, 0, 0);
        for (const cloth of scene.cloths) for (const post of [cloth.a, cloth.b]) {
          const dx = source.x - post.x, dy = source.y - post.y;
          const r = 3 / Math.max(.01, Math.hypot(dx, dy));
          addCaster(source, { a: { x: post.x - dy * r, y: post.y + dx * r },
            b: { x: post.x + dy * r, y: post.y - dx * r }, hem: 0, top: postHeight(cloth) });
        }
        stoneMask.drawImage(ray.canvas, 0, 0);
      }
      bridgeMask.clearRect(0, 0, bridgeMask.canvas.width, bridgeMask.canvas.height);
      bridgeMask.save();
      // Put only the softened silhouette on the bridge mask.
      bridgeMask.shadowColor = "#16162a";
      bridgeMask.shadowBlur = 3;
      bridgeMask.shadowOffsetX = bridgeMask.canvas.width;
      bridgeMask.drawImage(clothMask.canvas, -bridgeMask.canvas.width, 0);
      bridgeMask.shadowColor = "transparent";
      bridgeMask.globalCompositeOperation = "destination-in";
      bridgeMask.drawImage(spanFade.canvas, 0, 0);
      bridgeMask.restore();
    }

    function drawShadows(state) {
      if (state.shadows !== sourceShadows) {
        sourceShadows = state.shadows;
        rebuildMasks(state.lamp);
      }
      lighting.draw(ctx, state.lamp, stoneMask.canvas);
      ctx.save();
      ctx.clip(lighting.footprint);
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = .68;
      ctx.drawImage(stoneMask.canvas, 0, 0, canvas.width, canvas.height);
      ctx.restore();
      ctx.save();
      ctx.clip(air);
      ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(bridgeMask.canvas, 0, 0, canvas.width, canvas.height);
      // Keep a deep cool night-indigo shadow bridge readable above dark alleys.
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = .62;
      ctx.drawImage(bridgeMask.canvas, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    const footprints = [];
    for (const segment of route.segments.filter(({ kind }) => kind === "roof")) {
      for (let distance = 24; distance < segment.length - 10; distance += 39) {
        const point = between(segment.from, segment.to, distance / segment.length);
        const alternating = footprints.length % 2 === 0 ? -9 : 9;
        footprints.push(project({ ...point, y: point.y + alternating }));
      }
    }

    const gapPlates = route.gaps.map(gap => [[gap.from, -11], [gap.to, 11]].map(([end, offset]) => ({
      center: project({ x: end.x + offset, y: end.y }),
      corners: [[-4, -25], [4, -25], [4, 25], [-4, 25]]
        .map(([dx, dy]) => project({ x: end.x + offset + dx, y: end.y + dy })),
    })));

    function drawMarks(state, openGaps, time) {
      for (const p of footprints) {
        ellipse(p, 3.5, 2.2, "#ffe5bc91");
        ellipse({ x: p.x + 4, y: p.y - 2.4 }, 1.5, 1.2, "#ffe5bc91");
        ellipse({ x: p.x + 5, y: p.y }, 1.5, 1.2, "#ffe5bc91");
        ellipse({ x: p.x + 4, y: p.y + 2.4 }, 1.5, 1.2, "#ffe5bc91");
      }
      route.gaps.forEach((gap, i) => {
        const atEntrance = RoofPhysics.coversPaws(state.shadows, gap.from.x, gap.from.y, cfg.pawRadius);
        const tracking = scene.liveTrackGaps?.includes(i) && state.phase === "walking" &&
          state.activeGapIndex === i && state.unsupportedFor === 0;
        const trackingAlpha = tracking ? .55 + (reducedMotion ? 0 : .14 * Math.sin(time * 4)) : 0;
        drawPlates(gapPlates[i], atEntrance, openGaps[i], time - rippleAt[i], trackingAlpha);
      });
    }

    function drawPlates(plates, atEntrance, open, age, trackingAlpha) {
      for (const [index, {center, corners}] of plates.entries()) {
        const ready = index === 1 && open;
        const contact = index === 0 && atEntrance;
        const tracking = index === 1 && trackingAlpha > 0;
        if (ready || contact || tracking) {
          ctx.save();
          ctx.clip(lighting.footprint);
          if (tracking) glow(center, 30, `rgba(255,185,88,${trackingAlpha})`);
          else glow(center, ready ? 34 : 18, ready ? "#ffcb65dd" : "#e8ad646e");
          ctx.restore();
        }
        fill(corners, ready ? "#fff0aa" : contact || tracking ? "#f0c68a" : "#ba986e");
        line([...corners, corners[0]], ready ? "#fff8dd" : "#654a3b", ready ? 2.5 : 1.5);
      }
      if (!reducedMotion && age >= 0 && age < .35) {
        const t = age / .35;
        const radius = mix(14, 48, 1 - (1 - t) ** 2);
        const { x, y } = plates[1].center;
        ctx.save();
        ctx.clip(lighting.footprint);
        ctx.globalAlpha = .85 * (1 - smooth(t));
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius * .42, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "#ffdc82";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Rail coordinates in the level describe the travel of the centre of the lamp.
    // The recessed channel extends by half a carriage at each end up to its stop.
    function createTrack(rail) {
      const points = rail.type === "arc" ? RoofPhysics.sampleRail(rail, 28) : rail.points;
      const sections = [];
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        const dx = b.x - a.x, dy = b.y - a.y;
        const length = Math.hypot(dx, dy);
        if (length > 0) sections.push({ a, b, tx: dx / length, ty: dy / length });
      }
      if (!sections.length) return null;

      function offsetPoint(point, { tx, ty }, along, across) {
        return { x: point.x + tx * along - ty * across, y: point.y + ty * along + tx * across };
      }

      const first = sections[0], last = sections.at(-1);
      const trackStart = offsetPoint(first.a, first, -25, 0);
      const trackEnd = offsetPoint(last.b, last, 25, 0);

      function trackEdge(side) {
        function offset(section) {
          const half = 3 + 2.4 * Math.abs(section.ty);
          return side * half;
        }

        const edge = [offsetPoint(trackStart, first, 0, offset(first))];
        for (let i = 1; i < sections.length; i++) {
          const before = sections[i - 1], after = sections[i];
          const { x, y } = after.a;
          const beforeOffset = offset(before), afterOffset = offset(after);
          // Join adjacent channel quads at their offset-line intersection.
          // Bevel sharp turns to keep the lip from forming a long spike.
          const scale = 1 + before.tx * after.tx + before.ty * after.ty;
          if (scale >= .5) {
            const turn = before.tx * after.ty - before.ty * after.tx;
            // Shift the equal-width intersection along the previous edge to meet the next lip.
            const shift = turn ? (beforeOffset - afterOffset) / turn : 0;
            edge.push({ x: x - (before.ty + after.ty) * beforeOffset / scale + before.tx * shift,
              y: y + (before.tx + after.tx) * beforeOffset / scale + before.ty * shift });
          } else {
            edge.push(offsetPoint(after.a, before, 0, beforeOffset), offsetPoint(after.a, after, 0, afterOffset));
          }
        }
        edge.push(offsetPoint(trackEnd, last, 0, offset(last)));
        const projected = edge.slice(0, -1).flatMap((point, i) => {
          const next = edge[i + 1];
          const axisAligned = point.x === next.x || point.y === next.y;
          return projectEdge(point, next, axisAligned ? Infinity : 14);
        });
        return [...projected, project(edge.at(-1))];
      }

      const backLip = trackEdge(-1), frontLip = trackEdge(1), centerline = trackEdge(0);
      const stops = [[trackStart, first], [trackEnd, last]].map(([point, section]) => {
        const stopHalf = 5 + 2.4 * Math.abs(section.ty);
        return [[-2.8, -stopHalf], [2.8, -stopHalf], [2.8, stopHalf], [-2.8, stopHalf]]
          .map(([along, across]) => project(offsetPoint(point, section, along, across)));
      });
      return { backLip, frontLip, centerline, channel: [...backLip, ...frontLip.slice().reverse()], stops };
    }

    const track = createTrack(scene.rail);

    function drawTrack() {
      if (!track) return;
      ctx.save();
      fill(track.channel, "#3c3434bf");
      line(track.backLip, "#57463f", 1);
      line(track.frontLip, "#ad9280b5", 1.2);
      line(track.centerline, "rgba(16, 13, 22, 0.55)", 1.2);
      for (const stop of track.stops) {
        fill(stop, "#55453d");
        line([stop[0], stop[3]], "#bf9f7ec2", 1);
      }
      ctx.restore();
    }

    function drawFloorLamp(lamp) {
      const frame = WarmWindowLayout.lampFrame(lamp, project, lampImage.naturalWidth / lampImage.naturalHeight);
      const { base, bulb, width, height } = frame;
      const seat = height * .038;
      const drawY = frame.y + seat;
      const filament = { x: bulb.x, y: bulb.y + seat };
      ctx.save();
      ctx.translate(base.x, base.y);
      ctx.scale(1, .28);
      glow({ x: 0, y: 0 }, width * .78, "#14101d9e");
      ctx.restore();
      ellipse(base, width * .46, width * .16, "#120d18d8", -.04);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      glow({ x: base.x, y: base.y + 2 }, width * .58, "#ffae5c20");
      glow(filament, width * .74, "#ffb16b34");
      ctx.restore();
      ctx.drawImage(lampImage, frame.x, drawY, width, height);
      glow(filament, width * .085, "#ffe5a699");
    }

    function postHeight(cloth) {
      return cloth.top + (cloth.kind === "towel" ? 11 : 17);
    }

    function drawCloth(cloth, time, lamp) {
      const towel = cloth.kind === "towel";
      const palette = clothPalettes[cloth.kind] ?? clothPalettes.sheet;
      for (const end of [cloth.a, cloth.b]) {
        const floor = project(end);
        const top = project(end, postHeight(cloth));
        ellipse(floor, 5, 2, "#291b25aa");
        line([floor, top], "#2e1d27", 7);
        line([{ x: floor.x - 1, y: floor.y }, { x: top.x - 1, y: top.y }], "#99664e", 3);
      }
      const top = [];
      const hem = [];
      const panels = 18;
      const heading = Math.atan2(cloth.b.y - cloth.a.y, cloth.b.x - cloth.a.x);
      for (let i = 0; i <= panels; i++) {
        const fraction = i / panels;
        const point = between(cloth.a, cloth.b, fraction);
        const bottom = project(point, cloth.hem);
        const breeze = reducedMotion ? 0 : breezeAt(time - .65 * fraction);
        bottom.x += (2 + breeze * 3.5) * Math.sin(Math.PI * fraction);
        bottom.y -= Math.sin(Math.PI * fraction) * (2.3 + breeze * 2.6);
        top.push(project(point, cloth.top));
        hem.push(bottom);
      }
      for (let i = 0; i < panels; i++) {
        const u = (i + .5) / panels;
        const at = between(cloth.a, cloth.b, u);
        const fold = Math.cos(i * 1.28);
        const normal = heading - Math.PI / 2 + fold * .34;
        const nx = Math.cos(normal), ny = Math.sin(normal);
        const thread = Math.round(7 * fold);
        const useStripe = palette.stripe && Math.floor(i / 3) % 2 === 1;
        function linen(z, base) {
          const color = useStripe ? base.map((channel, index) => mix(channel, palette.stripe[index], .65)) : base;
          const amount = WarmWindowLight.incident(lamp, at.x, at.y, z, nx, ny, 0);
          const light = 1 - Math.exp(-2.5 * amount);
          const r = Math.round(color[0] + thread + 102 * light);
          const g = Math.round(color[1] + thread + 64 * light);
          const b = Math.round(color[2] + thread + 24 * light);
          return `rgb(${r} ${g} ${b})`;
        }
        const fabric = ctx.createLinearGradient(top[i].x, top[i].y, hem[i].x, hem[i].y);
        fabric.addColorStop(0, linen(cloth.top, palette.top));
        fabric.addColorStop(.57, linen(mix(cloth.top, cloth.hem, .57), palette.middle));
        fabric.addColorStop(1, linen(cloth.hem, palette.bottom));
        fill([top[i], top[i + 1], hem[i + 1], hem[i]], fabric);
      }
      if (palette.trim) line(hem.map((p, i) => between(p, top[i], palette.trimHeight)), palette.trim, .9);
      line(hem, palette.hem, 1.2);
      line(top, palette.rope, 1.4);
      for (const i of [1, panels - 1]) {
        line([top[i], { x: top[i].x + 1, y: top[i].y + (towel ? 6 : 9) }], "#865336", 3);
      }
    }

    function drawMeteor(time, period = skyPeriod) {
      const clock = time % period;
      const cadence = period / skyPeriod;
      for (const meteor of meteors) {
        const t = (clock - meteor.at * cadence) / meteor.duration;
        if (t <= 0 || t >= 1) continue;
        const head = between(meteor.from, meteor.to, t);
        const tail = between(meteor.from, meteor.to, Math.max(0, t - .43));
        const dx = head.x - tail.x, dy = head.y - tail.y;
        const length = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / length, ny = dx / length;
        const streak = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        streak.addColorStop(0, "#a4c5ff00");
        streak.addColorStop(.57, "#c8dcff8a");
        streak.addColorStop(1, "#fff1d9");
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = Math.min(1, t / .14, (1 - t) / .26) * .93;
        fill([tail, { x: head.x + nx * 1.1, y: head.y + ny * 1.1 },
          { x: head.x - nx * 1.1, y: head.y - ny * 1.1 }], streak);
        glow(head, 5.5, "#dfeaff86");
        ellipse(head, 1.5, 1.4, "#fff5e2");
        ctx.restore();
      }
    }

    function drawClouds(time) {
      if (!neighborhood.clouds) return;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const { x, y, w, h, drift, period, phase, alpha } of neighborhood.clouds) {
        const offset = drift * Math.sin(tau * time / period + phase);
        ctx.globalAlpha = alpha;
        ctx.drawImage(vapor, x + offset - w / 2, y - h / 2, w, h);
      }
      ctx.restore();
    }

    function drawStars(time, stars) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const [i, star] of stars.entries()) {
        const { x, y, r, phase, glint } = star;
        const light = pulse(time * (.86 + .17 * (i % 4)) + phase);
        ctx.globalAlpha = .34 + .56 * light;
        ellipse(star, r, r, "#dbe7ff");
        if (!glint) continue;
        const reach = r * (2.2 + 1.1 * light);
        ctx.globalAlpha = .20 + .42 * light;
        ctx.beginPath();
        ctx.moveTo(x - reach, y);
        ctx.lineTo(x + reach, y);
        ctx.moveTo(x, y - reach);
        ctx.lineTo(x, y + reach);
        ctx.lineWidth = .85;
        ctx.strokeStyle = "#dbe7ff";
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawFireflies(time, fireflies, pace = .9) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const { x, y, r, phase } of fireflies) {
        const t = time * pace + phase;
        const point = { x: x + 9 * Math.sin(t), y: y + 6 * Math.cos(1.27 * t) };
        ctx.globalAlpha = .25 + .75 * pulse(t * 1.85) ** 2;
        glow(point, r * 1.55, "#ffae4838");
        glow(point, r, "#ffd278b8");
        ellipse(point, 1.6, 1.6, "#fff0be");
      }
      ctx.restore();
    }

    function drawWindowBreath(time, windows, minimum, maximum) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const window of windows) {
        const light = pulse(tau * (time + window.phase) / window.period);
        ctx.globalAlpha = mix(minimum, maximum, light);
        glow(window, window.r, "#f8a85b");
      }
      ctx.restore();
    }

    function drawWindowVisit(time) {
      const t = ((time + 1.1) % 19) - 4.5;
      if (t < 0 || t > 4.3) return;
      // The figure passes behind the two lit panes, disappearing at the mullion.
      ctx.save();
      ctx.beginPath();
      ctx.rect(681.7, 211.1, 8.9, 17.1);
      ctx.rect(698.4, 210.8, 8.9, 16.9);
      ctx.clip();
      const x = 675 + 9.5 * t;
      const y = 216 + .42 * Math.sin(t * 6);
      ellipse({ x, y }, 2.5, 3.1, "#402e39c7");
      ellipse({ x: x - .4, y: y + 10 }, 5.2, 8.4, "#493541cf");
      ctx.restore();
    }

    function drawNearWindow(time) {
      const cycle = Math.floor(time / 27);
      const t = time % 27 - 1;
      if (t < 0 || t > 5.6) return;
      const direction = cycle % 2 === 0 ? 1 : -1;
      const progress = t / 5.6;
      const x = mix(108, 197, direction > 0 ? progress : 1 - progress);
      const step = Math.sin(t * 5.8);
      ctx.save();
      ctx.clip(nearGlass);
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = .69;
      ctx.translate(x, 279 - .48 * (x - 151) + 1.1 * step);
      ctx.scale(direction * .65, .98);
      ctx.drawImage(resident, -29, -8);
      ctx.restore();
    }

    function drawResidentInWindow(time, { glassPath, fromX, toX, baseY, slopeY,
      scaleX, scaleY, alpha, period, duration, offset }) {
      const clock = time + offset - period;
      const t = clock % period;
      if (t < 0 || t > duration) return;
      const direction = Math.floor(clock / period) % 2 === 0 ? 1 : -1;
      const progress = t / duration;
      const x = mix(fromX, toX, direction > 0 ? progress : 1 - progress);
      const y = baseY + slopeY * (x - (fromX + toX) / 2) + 1.1 * Math.sin(t * 5.8);
      ctx.save();
      ctx.clip(glassPath);
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.scale(direction * scaleX, scaleY);
      ctx.drawImage(resident, -29, -8);
      ctx.restore();
    }

    function drawLaceCurtain(time, panes) {
      const wind = breezeAt(time - 1.3);
      // Move the lace already in the painting. Both jambs and the top of
      // the curtain stay fixed while the loose folds take more of the breeze.
      for (const { left, right, top, bottom, amp, glass, billowGlow } of panes) {
        const center = (left + right) / 2 - 2;
        ctx.save();
        ctx.clip(glass);
        if (billowGlow) ctx.beginPath();
        for (let y = top; y < bottom; y += 3) {
          const depth = (y - top) / (bottom - top);
          const fold = center + 3 * Math.cos(depth * Math.PI);
          const rawDrift = depth * (amp * wind + 1.2 * Math.sin(time * 1.4 - depth * 3));
          const drift = Math.max(left - fold + 1, Math.min(right - fold - 1, rawDrift));
          ctx.drawImage(lighting.ambient, left, y, fold - left, 3,
            left, y, fold + drift - left, 3);
          ctx.drawImage(lighting.ambient, fold, y, right - fold, 3,
            fold + drift, y, right - fold - drift, 3);
          if (billowGlow) ctx.lineTo(fold + drift, y + 1.5);
        }
        if (billowGlow) {
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.lineWidth = 6;
          ctx.strokeStyle = "rgba(255, 236, 206, .06)";
          ctx.stroke();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = "rgba(255, 236, 206, .16)";
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    function drawLooseLeaf(time) {
      const t = time % 31 - 7;
      if (t < 0 || t > 6.2) return;
      const u = t / 6.2;
      ctx.save();
      ctx.globalAlpha = Math.min(1, t * 2, (6.2 - t) * 1.6) * .85;
      ctx.translate(212 + 77 * u + 13 * Math.sin(t * 2) + 5 * breezeAt(time),
        45 + 229 * u - 5 * Math.sin(t * 2.5));
      ctx.rotate(.5 + .9 * Math.sin(t * 2.4));
      ctx.scale(1, .28 + .72 * Math.abs(Math.cos(t * 2.1)));
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.quadraticCurveTo(-1, -4, 5, 0);
      ctx.quadraticCurveTo(0, 3, -5, 0);
      ctx.fillStyle = Math.cos(t * 2.1) > 0 ? "#665842" : "#333a35";
      ctx.fill();
      ctx.restore();
    }

    function drawSwifts(time) {
      const pass = (time + 13) % 27 - 18;
      if (pass < 0 || pass > 5.9) return;
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 0; i < 2; i++) {
        const t = (pass - i * .48) / 5.4;
        if (t <= 0 || t >= 1) continue;
        const x = 853 - 263 * t;
        const y = 87 - Math.sin(t * Math.PI) * 27 + 4 * Math.sin(8 * t) - i * 6;
        const flap = Math.sin(pass * 14 + i) * Math.max(0, Math.sin(pass * 2.6 + i));
        const wing = 1 + flap * 3;
        ctx.globalAlpha = .79 * Math.min(1, t * 9, (1 - t) * 9);
        ctx.beginPath();
        ctx.moveTo(x - 6.9, y - wing);
        ctx.quadraticCurveTo(x - 3, y - 2.2, x, y + 1);
        ctx.quadraticCurveTo(x + 2.3, y - 2.4, x + 6.5, y - wing - .8);
        ctx.strokeStyle = "#161f35";
        ctx.lineWidth = 1.5 - .2 * i;
        ctx.stroke();
      }
      ctx.restore();
    }

    function roomLight(room, time) {
      const t = (time + room.offset) % room.period;
      return smooth(t / .42) * (1 - smooth((t - room.on) / .56));
    }

    function drawRooms(time, levelRooms = rooms, patches = darkRooms) {
      ctx.save();
      for (const [i, room] of levelRooms.entries()) {
        const level = roomLight(room, time);
        if (level < 1) {
          ctx.globalAlpha = 1 - level;
          ctx.drawImage(patches[i], room.x, room.y);
        }
        if (level > 0) {
          ctx.globalCompositeOperation = "screen";
          ctx.globalAlpha = .57 * level;
          glow({ x: room.x + room.w / 2, y: room.y + room.h / 2 },
            room.h * .95, "#d38c4980");
          ctx.globalCompositeOperation = "source-over";
        }
      }
      ctx.restore();
    }

    function drawSmoke(time) {
      for (const chimney of smokeSources) {
        ctx.save();
        ctx.translate(chimney.x, chimney.y);
        for (let i = 0; i < 16; i++) {
          const age = (time / chimney.period + i / 16 + chimney.phase) % 1;
          const curl = age * 7 - time * 1.1 + chimney.phase * 9;
          const drift = age * age * chimney.drift + age * (9 * Math.sin(curl) + 8 * breezeAt(time - age));
          const width = chimney.size * (9 + 40 * age);
          const height = width * (.7 + .12 * Math.sin(curl));
          ctx.globalAlpha = smokePeak * smooth(age / .09) * (1 - smooth((age - .27) / .73));
          ctx.drawImage(vapor, drift - width / 2, -age * chimney.rise - height / 2, width, height);
        }
        ctx.restore();
      }
    }

    function drawTerraceNeighborhood(elapsed) {
      drawRooms(elapsed);
      drawSmoke(elapsed);
      if (!reducedMotion) {
        drawNearWindow(elapsed);
        drawLaceCurtain(elapsed, lacePanes);
        drawLooseLeaf(elapsed);
        drawMeteor(elapsed);
        drawSwifts(elapsed);
        ctx.save();
        ctx.globalAlpha = roomLight(rooms[1], elapsed);
        drawWindowVisit(elapsed);
        ctx.restore();
      }
      for (const { x, y, endX, endY } of laundry) {
        line([{ x, y }, { x: (x + endX) / 2, y: (y + endY) / 2 + 3 }, { x: endX, y: endY }], "#9c8c916e", .8);
        for (const [i, color] of ["#af9ea4", "#716d89", "#c2a999"].entries()) {
          const px = x + 6 + 13 * i;
          const py = mix(y, endY, (px - x) / (endX - x)) + 2;
          const swing = 3.5 * breezeAt(elapsed - .85 - .16 * i);
          fill([
            { x: px, y: py }, { x: px + 10, y: py + 1 },
            { x: px + 9 + swing, y: py + 13 + i }, { x: px + 1 + swing, y: py + 12 },
          ], color);
        }
      }
    }

    function drawValleyLaundry(time, { x, y, endX, endY }) {
      const wind = breezeAt(time - .85);
      const sag = 2.5 + .6 * wind;
      ctx.save();
      ctx.globalAlpha = .88;
      line([{ x, y }, { x: (x + endX) / 2, y: (y + endY) / 2 + sag },
        { x: endX, y: endY }], "#8d7d86", .65);
      for (const [i, color] of ["#b49fa8", "#747da0", "#c9b39d", "#8fa096"].entries()) {
        const fraction = .14 + .21 * i;
        const px = mix(x, endX, fraction);
        const py = mix(y, endY, fraction) + sag * (1 - Math.abs(2 * fraction - 1));
        const swing = 3.2 * breezeAt(time - .85 - .16 * i);
        const height = 10 + i % 3;
        fill([
          { x: px, y: py }, { x: px + 7.5, y: py + .7 },
          { x: px + 7 + swing, y: py + height }, { x: px + swing, y: py + height - .5 },
        ], color);
      }
      ctx.restore();
    }

    const nightMotes = Array.from({ length: 14 }, (_, i) => ({
      x: 170 + ((i * 197 + 63) % 940),
      y: 135 + ((i * 131 + 29) % 340),
      r: 1.1 + (i % 3) * .45,
      speed: .38 + (i % 4) * .14,
      phase: i * 1.37,
    }));

    function drawNightMotes(time) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const m of nightMotes) {
        const t = time * m.speed + m.phase;
        const x = m.x + 26 * Math.sin(t * .7) + 12 * breezeAt(time - m.phase);
        const y = m.y + 16 * Math.cos(t * .93);
        const alpha = (.12 + .36 * pulse(t * 1.45) ** 2) * (y < 290 ? .72 : 1);
        ctx.globalAlpha = alpha;
        glow({ x, y }, m.r * 4.5, "#ffd48a66");
        ellipse({ x, y }, m.r, m.r, "#fff0c4");
      }
      ctx.restore();
    }

    function drawForegroundWarmth(time) {
      const { x: wx, y: wy } = level.windowGlow;
      const flicker = .5 + .5 * Math.sin(time * 2.1 + .8) * .6 + .4 * Math.sin(time * 4.7);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = .07 + .07 * flicker;
      glow({ x: wx, y: wy - 10 }, 118, "#ffa94f");
      ctx.globalAlpha = .05 + .05 * pulse(time * 1.7 + 2.2);
      glow({ x: 145, y: 315 }, 84, "#ffaa52");
      ctx.restore();
    }

    function drawNeighborhood(time) {
      const elapsed = reducedMotion ? 1.7 : time;
      if (warmWindow) {
        drawTerraceNeighborhood(elapsed);
        drawForegroundWarmth(elapsed);
        if (!reducedMotion) drawNightMotes(elapsed);
        return;
      }
      drawClouds(elapsed);
      if (neighborhood.stars) drawStars(elapsed, neighborhood.stars);
      if (levelRooms.length) drawRooms(elapsed, levelRooms, darkRooms);
      if (neighborhood.windows) drawWindowBreath(elapsed, neighborhood.windows, .08, .20);
      drawSmoke(elapsed);
      if (!reducedMotion && lacePanes.length) drawLaceCurtain(elapsed, lacePanes);
      if (neighborhood.interior) drawWindowBreath(elapsed, neighborhood.interior, .14, .30);
      if (neighborhood.laundry) drawValleyLaundry(elapsed, neighborhood.laundry);
      if (neighborhood.fireflies) drawFireflies(elapsed, neighborhood.fireflies, neighborhood.fireflyPace);
      drawForegroundWarmth(elapsed);
      if (reducedMotion) return;
      drawNightMotes(elapsed);
      if (windowResident) drawResidentInWindow(elapsed, windowResident);
      if (neighborhood.leaf) drawLooseLeaf(elapsed);
      if (neighborhood.meteor) drawMeteor(elapsed, neighborhood.meteorPeriod);
      for (const phase of neighborhood.swiftPasses ?? []) drawSwifts(elapsed + phase);
    }

    function drawMoths(lamp, time) {
      if (reducedMotion) return;
      const bulb = project(lamp, lamp.z);
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const t = time * (1.7 + i * .21) + i * 2.3;
        const x = bulb.x + (22 + i * 5) * Math.sin(t);
        const y = bulb.y + 9 * Math.cos(t * 1.51) + 5 * Math.sin(t * 2.3);
        const wing = .75 + .7 * Math.abs(Math.sin(t * 7.4));
        ctx.globalAlpha = .41 + .22 * Math.cos(t);
        ellipse({ x, y }, wing + .5, .9, "#ffe1a0");
      }
      ctx.restore();
    }

    function drawCat(state, distance) {
      if (state.phase === "fell") return;
      const pose = gait(distance);
      const floor = pose.floor;
      const lamp = project(state.lamp);
      const cat = RoofPhysics.evaluateRoute(route, distance);
      const inLight = WarmWindowLight.floorLight(state.lamp, cat.x, cat.y);
      if (state.phase !== "falling") {
        // A low lamp throws the cat's silhouette away from the filament.
        // Its distinct shadow fades into moonlight with distance.
        if (inLight > .025) {
          const stretch = 32 / (state.lamp.z - 32);
          const tip = project({ x: cat.x + (cat.x - state.lamp.x) * stretch,
            y: cat.y + (cat.y - state.lamp.y) * stretch });
          ctx.save();
          ctx.clip(lighting.footprint);
          paintCat.drawShadow(ctx, pose, tip.x - floor.x, tip.y - floor.y, inLight);
          ctx.restore();
        }
        ctx.save();
        ctx.translate(floor.x - 2, floor.y);
        ctx.scale(1.15, .21);
        glow({ x: 0, y: 0 }, pose.scale * 70, "#1a1421a3");
        ctx.restore();
        for (const foot of pose.feet) {
          if (foot.planted) ellipse({ x: foot.x, y: foot.y + .3 }, 4.1, 1.35, "#20162088");
        }
      }
      if (state.phase === "walking" && state.stoppedFor > 0) {
        const fraction = Math.min(1, state.stoppedFor / cfg.stopDuration);
        const start = -Math.PI / 2;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(floor.x, floor.y + 3, 26, 9, 0, 0, 2 * Math.PI);
        ctx.strokeStyle = "#e5b87950";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(floor.x, floor.y + 3, 26, 9, 0, start, start + 2 * Math.PI * fraction);
        ctx.strokeStyle = "#ffda91";
        ctx.globalAlpha = .48 + .48 * fraction;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.restore();
      }
      if (state.unsupportedFor > 0 && state.phase === "walking") {
        const progress = Math.min(1, state.unsupportedFor / cfg.warningDuration);
        const radius = 22 + progress * 9;
        ctx.beginPath();
        ctx.ellipse(floor.x, floor.y + 2, radius, radius * .32, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "#ffae71";
        ctx.lineWidth = 4;
        ctx.stroke();
        glow(floor, 26, "#ff733c78");
      }
      ctx.save();
      if (state.phase === "falling") {
        const dropped = project({ x: state.catX, y: state.catY }, state.height);
        ctx.translate(dropped.x - floor.x, dropped.y - floor.y);
      }
      // The painted window lights the final stretch of stone. Let that same
      // warm spill catch the cat's fur as it enters the pool of light.
      const { x: windowX, y: windowY } = level.windowGlow;
      const windowLight = .78 * Math.exp(-(((floor.x - windowX) / 150) ** 2
        + ((floor.y - windowY) / 100) ** 2));
      const totalLight = inLight + windowLight;
      const lightOffset = ((lamp.x - floor.x) * inLight + (windowX - floor.x) * windowLight)
        / Math.max(.001, totalLight);
      paintCat(ctx, pose, Math.min(1, totalLight), lightOffset);
      ctx.restore();
    }

    const clothBases = scene.cloths.map(cloth => {
      const pa = project(cloth.a), pb = project(cloth.b);
      const [left, right] = pa.x <= pb.x ? [pa, pb] : [pb, pa];
      return { cloth, left, right, midY: (pa.y + pb.y) / 2 };
    }).sort((a, b) => a.midY - b.midY);

    function clothInFront({ left, right }, floor) {
      if (!floor) return false;
      const span = right.x - left.x;
      const sampleX = floor.x > right.x ? Math.max(left.x, floor.x - 36)
        : floor.x < left.x ? Math.min(right.x, floor.x + 36) : floor.x;
      const t = Math.abs(span) < 1 ? .5 : Math.max(0, Math.min(1, (sampleX - left.x) / span));
      return floor.y < mix(left.y, right.y, t);
    }

    return function draw(state, time, openGaps, distance = state.catDist) {
      if (!Array.isArray(openGaps)) openGaps = route.gaps.map(() => Boolean(openGaps));
      for (let i = 0; i < route.gaps.length; i++) {
        if (previousState !== state || state.phase !== "walking") rippleAt[i] = -Infinity;
        if (state.phase === "walking" && openGaps[i] && (previousState !== state || !previousOpen[i])) {
          rippleAt[i] = time;
        }
        previousOpen[i] = openGaps[i];
      }
      previousState = state;
      firstFrameTime ??= time;
      const elapsed = time - firstFrameTime;
      ctx.drawImage(lighting.ambient, 0, 0);
      drawNeighborhood(elapsed);
      drawShadows(state);
      drawMarks(state, openGaps, time);
      drawTrack();
      const catFloor = state.phase === "fell" ? null : gait(distance).floor;
      const lampInFront = Boolean(catFloor) && catFloor.y < project(state.lamp).y;
      if (!lampInFront) {
        drawFloorLamp(state.lamp);
        drawMoths(state.lamp, time);
      }
      for (const entry of clothBases) {
        if (!clothInFront(entry, catFloor)) drawCloth(entry.cloth, elapsed, state.lamp);
      }
      if (state.phase === "home") {
        const at = project(goal, 60);
        glow({ x: at.x + 14, y: at.y - 20 }, 68, "#ffb85680");
      }
      drawCat(state, distance);
      for (const entry of clothBases) {
        if (clothInFront(entry, catFloor)) drawCloth(entry.cloth, elapsed, state.lamp);
      }
      if (lampInFront) {
        drawFloorLamp(state.lamp);
        drawMoths(state.lamp, time);
      }
    };
  }

  globalThis.WarmWindowArt = Object.freeze({ createRenderer });
})();
