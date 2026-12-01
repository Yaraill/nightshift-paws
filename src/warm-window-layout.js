(() => {
  "use strict";

  // Back and front roof edges on the painted 1280 by 720 scene.
  const terraceEdges = [
    [[219, 355], [180, 649]],
    [[595, 324], [769, 596]],
    [[756, 315], [971, 556]],
    [[1090, 300], [1280, 548]],
  ];
  const twoRoofEdges = [
    [[208, 314], [12, 646]], [[498, 314], [448, 646]],
    [[565, 314], [589, 646]], [[701, 314], [835, 646]],
    [[825, 314], [992, 646]], [[1040, 314], [1280, 646]],
  ];
  const narrowShadeEdges = [
    [[216, 362], [8, 640]], [[462, 362], [436, 640]],
    [[540, 328], [603, 622]], [[648, 328], [837, 622]],
    [[764, 314], [964, 540]], [[1036, 294], [1280, 504]],
  ];
  const cornerTurnEdges = [
    [[220, 354], [4, 634]], [[574, 354], [534, 634]],
    [[662, 314], [740, 569]], [[724, 314], [897, 569]],
    [[840, 396], [960, 554]], [[1084, 378], [1280, 520]],
  ];
  const courtyardTurnEdges = [
    [[216, 384], [-7, 664]], [[434, 384], [396, 664]],
    [[514, 354], [508, 678]], [[584, 354], [635, 678]],
    [[684, 354], [771, 678]], [[766, 354], [894, 678]],
    [[840, 352], [974, 564]], [[1040, 344], [1280, 524]],
  ];
  const threeIslandsEdges = [
    [[216, 376], [-4, 656]], [[456, 376], [414, 656]],
    [[532, 344], [519, 666]], [[600, 344], [650, 666]],
    [[708, 362], [764, 678]], [[786, 362], [886, 678]],
    [[894, 356], [984, 560]], [[1048, 344], [1280, 520]],
  ];
  const homewardEdges = [
    [[210, 376], [-8, 656]], [[412, 376], [374, 656]],
    [[472, 356], [462, 676]], [[524, 356], [556, 676]],
    [[584, 356], [642, 676]], [[638, 356], [734, 676]],
    [[696, 344], [869, 684]], [[748, 344], [956, 684]],
    [[768, 314], [970, 540]], [[1034, 294], [1280, 504]],
  ];
  const LEVELS = Object.freeze([
    Object.freeze({ id: "b1-sicak-pencere", code: "B1", backdrop: "assets/warm-window/catilar-v2.jpg",
      ambientPool: true, windowGlow: Object.freeze({ x: 1180, y: 365 }) }),
    Object.freeze({ id: "b2-iki-cati-arasi", code: "B2", backdrop: "assets/two-roofs/catilar-b2.jpg",
      ambientPool: false, windowGlow: Object.freeze({ x: 1185, y: 390 }) }),
    Object.freeze({ id: "b3-ince-golge", code: "B3", backdrop: "assets/narrow-shade/catilar-b3.jpg",
      ambientPool: false, windowGlow: Object.freeze({ x: 1185, y: 335 }) }),
    Object.freeze({ id: "b4-kose-donusu", code: "B4", backdrop: "assets/corner-turn/catilar-b4.jpg",
      ambientPool: false, windowGlow: Object.freeze({ x: 1140, y: 310 }) }),
    Object.freeze({ id: "b5-avlu-donemeci", code: "B5", backdrop: "assets/courtyard-turn/catilar-b5.jpg",
      ambientPool: false, windowGlow: Object.freeze({ x: 1185, y: 335 }) }),
    Object.freeze({ id: "b6-uc-ada", code: "B6", backdrop: "assets/three-islands/catilar-b6.jpg",
      ambientPool: false, windowGlow: Object.freeze({ x: 1185, y: 335 }) }),
    Object.freeze({ id: "b7-eve-donus", code: "B7", backdrop: "assets/homeward/catilar-b7.jpg",
      ambientPool: false, windowGlow: Object.freeze({ x: 1175, y: 325 }) }),
  ]);
  const mix = (a, b, t) => a + (b - a) * t;

  function createScene(base) {
    if (base.id === "b2-iki-cati-arasi") {
      return {
        ...base,
        roofs: [
          { x: 70, y: 95, w: 390, h: 465 }, { x: 610, y: 112, w: 150, h: 233 },
          { x: 890, y: 95, w: 310, h: 465 },
        ],
        rail: { type: "polyline", height: 118, points: [{ x: 98, y: 126 }, { x: 352, y: 126 }] },
        startU: .44, shadowSourceRadius: 3.2, lampSpeed: 120,
        segments: [
          { kind: "roof", from: { x: 112, y: 405 }, to: { x: 455, y: 458 } },
          { kind: "roof", from: { x: 455, y: 458 }, to: { x: 460, y: 256 } },
          { kind: "gap", from: { x: 460, y: 256 }, to: { x: 610, y: 331 } },
          { kind: "roof", from: { x: 610, y: 331 }, to: { x: 719, y: 332 } },
          { kind: "roof", from: { x: 719, y: 332 }, to: { x: 760, y: 246 } },
          { kind: "gap", from: { x: 760, y: 246 }, to: { x: 890, y: 271 } },
          { kind: "roof", from: { x: 890, y: 271 }, to: { x: 1120, y: 285 } },
        ],
        cloths: [
          { id: "sheet", kind: "sheet", a: { x: 378, y: 181 }, b: { x: 378, y: 216 }, hem: 5, top: 85 },
          { id: "towel", kind: "towel", a: { x: 662, y: 218 }, b: { x: 688, y: 242 }, hem: 5, top: 76 },
        ],
      };
    }
    if (base.id === "b3-ince-golge") {
      return {
        ...base,
        roofs: [
          { x: 70, y: 95, w: 390, h: 465 }, { x: 610, y: 95, w: 150, h: 310 },
          { x: 940, y: 95, w: 260, h: 465 },
        ],
        rail: { type: "polyline", height: 96, points: [{ x: 94, y: 318 }, { x: 94, y: 132 }] },
        startU: .10, shadowSourceRadius: 3.2, catSpeed: 84, lampSpeed: 64, liveTrackGaps: [1],
        segments: [
          { kind: "roof", from: { x: 292, y: 457 }, to: { x: 424, y: 473 } },
          { kind: "roof", from: { x: 424, y: 473 }, to: { x: 460, y: 333 } },
          { kind: "gap", from: { x: 460, y: 333 }, to: { x: 610, y: 386 } },
          { kind: "roof", from: { x: 610, y: 386 }, to: { x: 760, y: 260 } },
          { kind: "gap", from: { x: 760, y: 260 }, to: { x: 940, y: 201 } },
          { kind: "roof", from: { x: 940, y: 201 }, to: { x: 1140, y: 170 } },
        ],
        cloths: [
          { id: "sheet", kind: "sheet", a: { x: 344, y: 213 }, b: { x: 359, y: 306 }, hem: 5, top: 54 },
          { id: "narrow", kind: "towel", a: { x: 629, y: 197 }, b: { x: 619, y: 246 }, hem: 5, top: 62 },
        ],
      };
    }
    if (base.id === "b4-kose-donusu") {
      return {
        ...base,
        roofs: [
          { x: 70, y: 95, w: 390, h: 465 }, { x: 610, y: 95, w: 150, h: 215 },
          { x: 890, y: 95, w: 310, h: 465 },
        ],
        rail: {
          type: "polyline",
          height: 98,
          points: [{ x: 204, y: 326 }, { x: 204, y: 146 }, { x: 108, y: 146 }],
        },
        startU: 0, shadowSourceRadius: 3.2, lampSpeed: 108,
        segments: [
          { kind: "roof", from: { x: 350, y: 455 }, to: { x: 446, y: 385 } },
          { kind: "roof", from: { x: 446, y: 385 }, to: { x: 460, y: 244 } },
          { kind: "gap", from: { x: 460, y: 244 }, to: { x: 610, y: 222 } },
          { kind: "roof", from: { x: 610, y: 222 }, to: { x: 760, y: 295 } },
          { kind: "gap", from: { x: 760, y: 295 }, to: { x: 890, y: 326 } },
          { kind: "roof", from: { x: 890, y: 326 }, to: { x: 1110, y: 305 } },
        ],
        cloths: [
          { id: "sheet", kind: "sheet", a: { x: 373, y: 181 }, b: { x: 385, y: 264 }, hem: 5, top: 58 },
          { id: "longCloth", kind: "terracotta", a: { x: 382, y: 195 }, b: { x: 389, y: 237 }, hem: 5, top: 69 },
        ],
      };
    }
    if (base.id === "b5-avlu-donemeci") {
      return {
        ...base,
        roofs: [
          { x: 70, y: 95, w: 340, h: 465 }, { x: 520, y: 95, w: 115, h: 290 },
          { x: 755, y: 95, w: 120, h: 290 }, { x: 995, y: 95, w: 215, h: 465 },
        ],
        rail: {
          type: "polyline",
          height: 98,
          points: [{ x: 174, y: 332 }, { x: 174, y: 156 }, { x: 104, y: 156 }],
        },
        startU: .36, shadowSourceRadius: 3.2, catSpeed: 74, lampSpeed: 136,
        segments: [
          { kind: "roof", from: { x: 342, y: 505 }, to: { x: 406, y: 435 } },
          { kind: "roof", from: { x: 406, y: 435 }, to: { x: 410, y: 206 } },
          { kind: "gap", from: { x: 410, y: 206 }, to: { x: 520, y: 214 } },
          { kind: "roof", from: { x: 520, y: 214 }, to: { x: 635, y: 353 } },
          { kind: "gap", from: { x: 635, y: 353 }, to: { x: 755, y: 372 } },
          { kind: "roof", from: { x: 755, y: 372 }, to: { x: 875, y: 146 } },
          { kind: "gap", from: { x: 875, y: 146 }, to: { x: 995, y: 115 } },
          { kind: "roof", from: { x: 995, y: 115 }, to: { x: 1135, y: 215 } },
        ],
        cloths: [
          { id: "awning", kind: "awning", a: { x: 317, y: 185 }, b: { x: 324, y: 232 }, hem: 5, top: 59 },
          { id: "sheet", kind: "sheet", a: { x: 296, y: 236 }, b: { x: 323, y: 213 }, hem: 5, top: 72 },
          { id: "towel", kind: "towel", a: { x: 762, y: 184 }, b: { x: 771, y: 150 }, hem: 5, top: 58 },
        ],
      };
    }
    if (base.id === "b6-uc-ada") {
      return {
        ...base,
        roofs: [
          { x: 70, y: 95, w: 360, h: 465 }, { x: 535, y: 95, w: 110, h: 310 },
          { x: 755, y: 95, w: 110, h: 315 }, { x: 975, y: 95, w: 225, h: 465 },
        ],
        rail: {
          type: "arc", height: 102, cx: 280, cy: 262, radius: 146,
          startAngle: (124 * Math.PI) / 180, endAngle: (236 * Math.PI) / 180,
        },
        startU: .36, shadowSourceRadius: 3.2, catSpeed: 74, lampSpeed: 155,
        segments: [
          { kind: "roof", from: { x: 342, y: 505 }, to: { x: 388, y: 405 } },
          { kind: "roof", from: { x: 388, y: 405 }, to: { x: 430, y: 330 } },
          { kind: "gap", from: { x: 430, y: 330 }, to: { x: 535, y: 392 } },
          { kind: "roof", from: { x: 535, y: 392 }, to: { x: 638, y: 382 } },
          { kind: "roof", from: { x: 638, y: 382 }, to: { x: 645, y: 286 } },
          { kind: "gap", from: { x: 645, y: 286 }, to: { x: 755, y: 325 } },
          { kind: "roof", from: { x: 755, y: 325 }, to: { x: 849, y: 379 } },
          { kind: "roof", from: { x: 849, y: 379 }, to: { x: 865, y: 179 } },
          { kind: "gap", from: { x: 865, y: 179 }, to: { x: 975, y: 146 } },
          { kind: "roof", from: { x: 975, y: 146 }, to: { x: 1125, y: 205 } },
        ],
        cloths: [
          { id: "sheet", kind: "sheet", a: { x: 267, y: 239 }, b: { x: 292, y: 329 }, hem: 5, top: 73 },
          { id: "towel", kind: "towel", a: { x: 565, y: 282 }, b: { x: 583, y: 251 }, hem: 5, top: 62 },
          { id: "terracotta", kind: "terracotta", a: { x: 800, y: 175 }, b: { x: 793, y: 210 }, hem: 5, top: 60 },
        ],
      };
    }
    if (base.id === "b7-eve-donus") {
      return {
        ...base,
        roofs: [
          { x: 70, y: 95, w: 315, h: 465 }, { x: 465, y: 95, w: 90, h: 290 },
          { x: 645, y: 95, w: 95, h: 315 }, { x: 860, y: 95, w: 90, h: 290 },
          { x: 1045, y: 95, w: 175, h: 465 },
        ],
        rail: {
          type: "arc", height: 102, cx: 242, cy: 256, radius: 124,
          startAngle: (124 * Math.PI) / 180, endAngle: (236 * Math.PI) / 180,
        },
        startU: .38, shadowSourceRadius: 3.2, catSpeed: 76, lampSpeed: 112,
        segments: [
          { kind: "roof", from: { x: 324, y: 477 }, to: { x: 356, y: 417 } },
          { kind: "roof", from: { x: 356, y: 417 }, to: { x: 385, y: 299 } },
          { kind: "gap", from: { x: 385, y: 299 }, to: { x: 465, y: 309 } },
          { kind: "roof", from: { x: 465, y: 309 }, to: { x: 545, y: 358 } },
          { kind: "roof", from: { x: 545, y: 358 }, to: { x: 555, y: 218 } },
          { kind: "gap", from: { x: 555, y: 218 }, to: { x: 645, y: 187 } },
          { kind: "roof", from: { x: 645, y: 187 }, to: { x: 733, y: 220 } },
          { kind: "roof", from: { x: 733, y: 220 }, to: { x: 740, y: 388 } },
          { kind: "gap", from: { x: 740, y: 388 }, to: { x: 860, y: 365 } },
          { kind: "roof", from: { x: 860, y: 365 }, to: { x: 945, y: 373 } },
          { kind: "roof", from: { x: 945, y: 373 }, to: { x: 950, y: 259 } },
          { kind: "gap", from: { x: 950, y: 259 }, to: { x: 1045, y: 237 } },
          { kind: "roof", from: { x: 1045, y: 237 }, to: { x: 1185, y: 240 } },
        ],
        cloths: [
          { id: "awning", kind: "awning", a: { x: 266, y: 227 }, b: { x: 283, y: 296 }, hem: 5, top: 64 },
          { id: "sheet", kind: "sheet", a: { x: 479, y: 162 }, b: { x: 476, y: 218 }, hem: 5, top: 62 },
          { id: "narrow", kind: "towel", a: { x: 660, y: 312 }, b: { x: 650, y: 374 }, hem: 5, top: 64 },
          { id: "terracotta", kind: "terracotta", a: { x: 888, y: 238 }, b: { x: 867, y: 278 }, hem: 5, top: 62 },
        ],
      };
    }
    const backWall = base.roofs[0].y;
    const railY = backWall + 32;
    const rail = { type: "polyline", height: 103, points: [{ x: 140, y: railY }, { x: 418, y: railY }] };
    return {
      ...base, rail,
      shadowSourceRadius: 3.2,
      lampSpeed: RoofPhysics.getConfig(base).lampSpeed * RoofPhysics.railLength(rail) / RoofPhysics.railLength(base.rail),
      cloths: [{ ...base.cloths[0], a: { x: 453, y: backWall + 63 },
        b: { x: 453, y: backWall + 146 }, top: 80, hem: 5 }],
    };
  }

  function projectionCuts(scene, route) {
    const last = scene.roofs.at(-1);
    return [scene.roofs[0].x, ...route.gaps.flatMap(g => [g.from.x, g.to.x]), last.x + last.w];
  }

  function createProjection(scene, route) {
    const first = scene.roofs[0];
    const cuts = projectionCuts(scene, route);
    let edges = terraceEdges;
    if (scene.id === "b2-iki-cati-arasi") edges = twoRoofEdges;
    if (scene.id === "b3-ince-golge") edges = narrowShadeEdges;
    if (scene.id === "b4-kose-donusu") edges = cornerTurnEdges;
    if (scene.id === "b5-avlu-donemeci") edges = courtyardTurnEdges;
    if (scene.id === "b6-uc-ada") edges = threeIslandsEdges;
    if (scene.id === "b7-eve-donus") edges = homewardEdges;
    return function project(point, height = 0) {
      let i = 0;
      while (i < cuts.length - 2 && point.x >= cuts[i + 1]) i++;
      const depth = (point.y - first.y) / first.h;
      const along = (point.x - cuts[i]) / (cuts[i + 1] - cuts[i]);
      const [a, b] = edges[i], [c, d] = edges[i + 1];
      return {
        x: mix(mix(a[0], b[0], depth), mix(c[0], d[0], depth), along),
        y: mix(mix(a[1], b[1], depth), mix(c[1], d[1], depth), along) - height * (.362 + .065 * depth),
      };
    };
  }

  // Coordinates on the transparent sprite: filament at 51%, cast-iron sole at 97.5%.
  function lampFrame(lamp, project, aspect) {
    const base = project(lamp), bulb = project(lamp, lamp.z);
    const height = (base.y - bulb.y) / (.975 - .51);
    const width = height * aspect;
    return { base, bulb, x: bulb.x - width * .5, y: bulb.y - height * .51, width, height };
  }

  globalThis.WarmWindowLayout = Object.freeze({ LEVELS, createScene, projectionCuts, createProjection, lampFrame });
  if (typeof module !== "undefined" && module.exports) module.exports = WarmWindowLayout;
})();
