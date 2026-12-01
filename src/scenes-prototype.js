(() => {
  "use strict";

  const BOUNDS = Object.freeze({ minX: 0, maxX: 1450, minY: 20, maxY: 600 });
  const CORNER_RAIL = Object.freeze({
    type: "polyline",
    height: 168,
    points: Object.freeze([
      Object.freeze({ x: 300, y: 470 }),
      Object.freeze({ x: 300, y: 250 }),
      Object.freeze({ x: 95, y: 250 }),
    ]),
  });
  const ARC_RAIL = Object.freeze({
    type: "arc",
    height: 168,
    cx: 370,
    cy: 310,
    radius: 240,
    startAngle: (115 * Math.PI) / 180,
    endAngle: (245 * Math.PI) / 180,
  });
  const ARC_ENTRY_SHEET = Object.freeze({
    id: "sheet",
    kind: "sheet",
    a: Object.freeze({ x: 344, y: 346 }),
    b: Object.freeze({ x: 376, y: 434 }),
    hem: 5,
    top: 99,
  });

  const PROTOTYPE_SCENES = Object.freeze([
    Object.freeze({
      id: "b1-sicak-pencere",
      catSpeed: 76,
      railKindKey: "rail.polyline.straight",
      titleKey: "scene.b1-sicak-pencere.title",
      subtitleKey: "scene.b1-sicak-pencere.subtitle",
      parStops: 0,
      startU: 0,
      bounds: BOUNDS,
      rail: Object.freeze({
        type: "polyline",
        height: 168,
        points: Object.freeze([
          Object.freeze({ x: 154, y: 445 }),
          Object.freeze({ x: 154, y: 175 }),
        ]),
      }),
      segments: Object.freeze([
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 120, y: 417 }), to: Object.freeze({ x: 375, y: 399 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 375, y: 399 }), to: Object.freeze({ x: 560, y: 310 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 560, y: 310 }), to: Object.freeze({ x: 860, y: 310 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 860, y: 310 }), to: Object.freeze({ x: 1228, y: 310 }) }),
      ]),
      cloths: Object.freeze([
        Object.freeze({
          id: "sheet",
          kind: "sheet",
          a: Object.freeze({ x: 377, y: 269 }),
          b: Object.freeze({ x: 426, y: 351 }),
          hem: 5,
          top: 119,
        }),
      ]),
      roofs: Object.freeze([
        Object.freeze({ x: 85, y: 120, w: 475, h: 380 }),
        Object.freeze({ x: 860, y: 120, w: 390, h: 380 }),
      ]),
    }),

    Object.freeze({
      id: "b2-iki-cati-arasi",
      catSpeed: 80,
      railKindKey: "rail.polyline.straight",
      titleKey: "scene.b2-iki-cati-arasi.title",
      subtitleKey: "scene.b2-iki-cati-arasi.subtitle",
      parStops: 1,
      startU: 0,
      bounds: BOUNDS,
      rail: Object.freeze({
        type: "polyline",
        height: 168,
        points: Object.freeze([
          Object.freeze({ x: 140, y: 540 }),
          Object.freeze({ x: 140, y: 120 }),
        ]),
      }),
      segments: Object.freeze([
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 105, y: 171 }), to: Object.freeze({ x: 304, y: 177 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 304, y: 177 }), to: Object.freeze({ x: 460, y: 315 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 460, y: 315 }), to: Object.freeze({ x: 630, y: 315 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 630, y: 315 }), to: Object.freeze({ x: 740, y: 315 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 740, y: 315 }), to: Object.freeze({ x: 925, y: 315 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 925, y: 315 }), to: Object.freeze({ x: 1160, y: 315 }) }),
      ]),
      cloths: Object.freeze([
        Object.freeze({
          id: "sheet",
          kind: "sheet",
          a: Object.freeze({ x: 339, y: 229 }),
          b: Object.freeze({ x: 351, y: 309 }),
          hem: 5,
          top: 106,
        }),
        Object.freeze({
          id: "towel",
          kind: "towel",
          a: Object.freeze({ x: 679, y: 312 }),
          b: Object.freeze({ x: 701, y: 374 }),
          hem: 5,
          top: 85,
        }),
      ]),
      roofs: Object.freeze([
        Object.freeze({ x: 70, y: 95, w: 390, h: 465 }),
        Object.freeze({ x: 630, y: 225, w: 110, h: 195 }),
        Object.freeze({ x: 925, y: 125, w: 285, h: 375 }),
      ]),
    }),

    Object.freeze({
      id: "b3-ince-golge",
      catSpeed: 84,
      railKindKey: "rail.polyline.straight",
      titleKey: "scene.b3-ince-golge.title",
      subtitleKey: "scene.b3-ince-golge.subtitle",
      parStops: 1,
      lampSpeed: 67,
      liveTrackGaps: Object.freeze([1]),
      startU: 0.18,
      bounds: BOUNDS,
      rail: Object.freeze({
        type: "polyline",
        height: 168,
        points: Object.freeze([
          Object.freeze({ x: 140, y: 490 }),
          Object.freeze({ x: 140, y: 120 }),
        ]),
      }),
      segments: Object.freeze([
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 100, y: 419 }), to: Object.freeze({ x: 279, y: 400 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 279, y: 400 }), to: Object.freeze({ x: 450, y: 310 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 450, y: 310 }), to: Object.freeze({ x: 610, y: 310 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 610, y: 310 }), to: Object.freeze({ x: 638, y: 233 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 638, y: 233 }), to: Object.freeze({ x: 712, y: 245 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 712, y: 245 }), to: Object.freeze({ x: 750, y: 310 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 750, y: 310 }), to: Object.freeze({ x: 980, y: 215 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 980, y: 215 }), to: Object.freeze({ x: 1150, y: 215 }) }),
      ]),
      cloths: Object.freeze([
        Object.freeze({
          id: "sheet",
          kind: "sheet",
          a: Object.freeze({ x: 325, y: 235 }),
          b: Object.freeze({ x: 355, y: 298 }),
          hem: 5,
          top: 120,
        }),
        Object.freeze({
          id: "narrow",
          kind: "towel",
          a: Object.freeze({ x: 685, y: 275 }),
          b: Object.freeze({ x: 695, y: 320 }),
          hem: 5,
          top: 96,
        }),
      ]),
      roofs: Object.freeze([
        Object.freeze({ x: 70, y: 95, w: 380, h: 425 }),
        Object.freeze({ x: 610, y: 220, w: 140, h: 180 }),
        Object.freeze({ x: 980, y: 110, w: 220, h: 250 }),
      ]),
    }),

    Object.freeze({
      id: "b4-kose-donusu",
      catSpeed: 82,
      railKindKey: "rail.polyline.corner",
      titleKey: "scene.b4-kose-donusu.title",
      subtitleKey: "scene.b4-kose-donusu.subtitle",
      parStops: 1,
      startU: 0,
      bounds: BOUNDS,
      rail: CORNER_RAIL,
      segments: Object.freeze([
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 101, y: 202 }), to: Object.freeze({ x: 322, y: 208 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 322, y: 208 }), to: Object.freeze({ x: 490, y: 325 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 490, y: 325 }), to: Object.freeze({ x: 625, y: 325 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 625, y: 325 }), to: Object.freeze({ x: 654, y: 246 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 654, y: 246 }), to: Object.freeze({ x: 684, y: 294 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 684, y: 294 }), to: Object.freeze({ x: 707, y: 395 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 707, y: 395 }), to: Object.freeze({ x: 828, y: 421 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 828, y: 421 }), to: Object.freeze({ x: 1110, y: 421 }) }),
      ]),
      cloths: Object.freeze([
        Object.freeze({
          id: "sheet",
          kind: "sheet",
          a: Object.freeze({ x: 415, y: 295 }),
          b: Object.freeze({ x: 440, y: 365 }),
          hem: 5,
          top: 102,
        }),
        Object.freeze({
          id: "longCloth",
          kind: "terracotta",
          a: Object.freeze({ x: 463, y: 306 }),
          b: Object.freeze({ x: 465, y: 386 }),
          hem: 5,
          top: 115,
        }),
      ]),
      roofs: Object.freeze([
        Object.freeze({ x: 55, y: 170, w: 435, h: 335 }),
        Object.freeze({ x: 625, y: 220, w: 82, h: 205 }),
        Object.freeze({ x: 828, y: 200, w: 328, h: 265 }),
      ]),
    }),

    Object.freeze({
      id: "b5-avlu-donemeci",
      catSpeed: 82,
      railKindKey: "rail.polyline.corner",
      titleKey: "scene.b5-avlu-donemeci.title",
      subtitleKey: "scene.b5-avlu-donemeci.subtitle",
      parStops: 1,
      lampSpeed: 145,
      startU: 0,
      bounds: BOUNDS,
      rail: CORNER_RAIL,
      segments: Object.freeze([
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 970, y: 86 }), to: Object.freeze({ x: 721, y: 90 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 721, y: 90 }), to: Object.freeze({ x: 560, y: 152 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 560, y: 152 }), to: Object.freeze({ x: 495, y: 235 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 495, y: 235 }), to: Object.freeze({ x: 367, y: 244 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 367, y: 244 }), to: Object.freeze({ x: 495, y: 330 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 495, y: 330 }), to: Object.freeze({ x: 660, y: 330 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 660, y: 330 }), to: Object.freeze({ x: 748, y: 320 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 748, y: 320 }), to: Object.freeze({ x: 921, y: 276 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 921, y: 276 }), to: Object.freeze({ x: 1115, y: 276 }) }),
      ]),
      cloths: Object.freeze([
        Object.freeze({
          id: "awning",
          kind: "awning",
          a: Object.freeze({ x: 420, y: 228 }),
          b: Object.freeze({ x: 434, y: 289 }),
          hem: 5,
          top: 94,
        }),
        Object.freeze({
          id: "sheet",
          kind: "sheet",
          a: Object.freeze({ x: 460, y: 268 }),
          b: Object.freeze({ x: 470, y: 333 }),
          hem: 5,
          top: 89,
        }),
        Object.freeze({
          id: "towel",
          kind: "towel",
          a: Object.freeze({ x: 675, y: 273 }),
          b: Object.freeze({ x: 707, y: 337 }),
          hem: 5,
          top: 91,
        }),
      ]),
      roofs: Object.freeze([
        Object.freeze({ x: 560, y: 48, w: 450, h: 104 }),
        Object.freeze({ x: 55, y: 165, w: 440, h: 335 }),
        Object.freeze({ x: 660, y: 220, w: 88, h: 234 }),
        Object.freeze({ x: 921, y: 245, w: 239, h: 255 }),
      ]),
    }),

    Object.freeze({
      id: "b6-uc-ada",
      catSpeed: 82,
      railKindKey: "rail.arc",
      titleKey: "scene.b6-uc-ada.title",
      subtitleKey: "scene.b6-uc-ada.subtitle",
      parStops: 2,
      lampSpeed: 155,
      startU: 0,
      bounds: BOUNDS,
      rail: ARC_RAIL,
      segments: Object.freeze([
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 108, y: 480 }), to: Object.freeze({ x: 324, y: 445 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 324, y: 445 }), to: Object.freeze({ x: 435, y: 315 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 435, y: 315 }), to: Object.freeze({ x: 560, y: 315 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 560, y: 315 }), to: Object.freeze({ x: 605, y: 219 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 605, y: 219 }), to: Object.freeze({ x: 653, y: 225 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 653, y: 225 }), to: Object.freeze({ x: 675, y: 315 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 675, y: 315 }), to: Object.freeze({ x: 815, y: 315 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 815, y: 315 }), to: Object.freeze({ x: 841, y: 397 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 841, y: 397 }), to: Object.freeze({ x: 891, y: 376 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 891, y: 376 }), to: Object.freeze({ x: 930, y: 252 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 930, y: 252 }), to: Object.freeze({ x: 1075, y: 198 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 1075, y: 198 }), to: Object.freeze({ x: 1220, y: 198 }) }),
      ]),
      cloths: Object.freeze([
        ARC_ENTRY_SHEET,
        Object.freeze({
          id: "towel",
          kind: "towel",
          a: Object.freeze({ x: 623, y: 228 }),
          b: Object.freeze({ x: 646, y: 321 }),
          hem: 5,
          top: 51,
        }),
        Object.freeze({
          id: "terracotta",
          kind: "terracotta",
          a: Object.freeze({ x: 844, y: 278 }),
          b: Object.freeze({ x: 851, y: 212 }),
          hem: 5,
          top: 77,
        }),
      ]),
      roofs: Object.freeze([
        Object.freeze({ x: 80, y: 65, w: 355, h: 495 }),
        Object.freeze({ x: 560, y: 200, w: 115, h: 200 }),
        Object.freeze({ x: 815, y: 185, w: 115, h: 235 }),
        Object.freeze({ x: 1075, y: 110, w: 175, h: 210 }),
      ]),
    }),

    Object.freeze({
      id: "b7-eve-donus",
      catSpeed: 84,
      railKindKey: "rail.arc",
      titleKey: "scene.b7-eve-donus.title",
      subtitleKey: "scene.b7-eve-donus.subtitle",
      parStops: 1,
      lampSpeed: 108,
      liveTrackGaps: Object.freeze([2]),
      startU: 0.78,
      bounds: BOUNDS,
      rail: ARC_RAIL,
      segments: Object.freeze([
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 1030, y: 74 }), to: Object.freeze({ x: 750, y: 90 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 750, y: 90 }), to: Object.freeze({ x: 516, y: 149 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 516, y: 149 }), to: Object.freeze({ x: 435, y: 217 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 435, y: 217 }), to: Object.freeze({ x: 305, y: 238 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 305, y: 238 }), to: Object.freeze({ x: 435, y: 315 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 435, y: 315 }), to: Object.freeze({ x: 560, y: 315 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 560, y: 315 }), to: Object.freeze({ x: 675, y: 315 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 675, y: 315 }), to: Object.freeze({ x: 832, y: 392 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 832, y: 392 }), to: Object.freeze({ x: 936, y: 384 }) }),
        Object.freeze({ kind: "gap", from: Object.freeze({ x: 936, y: 384 }), to: Object.freeze({ x: 1116, y: 401 }) }),
        Object.freeze({ kind: "roof", from: Object.freeze({ x: 1116, y: 401 }), to: Object.freeze({ x: 1255, y: 401 }) }),
      ]),
      cloths: Object.freeze([
        Object.freeze({
          id: "awning",
          kind: "awning",
          a: Object.freeze({ x: 374, y: 207 }),
          b: Object.freeze({ x: 393, y: 256 }),
          hem: 5,
          top: 77,
        }),
        ARC_ENTRY_SHEET,
        Object.freeze({
          id: "narrow",
          kind: "towel",
          a: Object.freeze({ x: 624, y: 305 }),
          b: Object.freeze({ x: 614, y: 353 }),
          hem: 5,
          top: 81,
        }),
        Object.freeze({
          id: "terracotta",
          kind: "terracotta",
          a: Object.freeze({ x: 843, y: 298 }),
          b: Object.freeze({ x: 869, y: 376 }),
          hem: 5,
          top: 91,
        }),
      ]),
      roofs: Object.freeze([
        Object.freeze({ x: 516, y: 38, w: 552, h: 111 }),
        Object.freeze({ x: 80, y: 65, w: 355, h: 495 }),
        Object.freeze({ x: 560, y: 205, w: 115, h: 178 }),
        Object.freeze({ x: 832, y: 260, w: 104, h: 184 }),
        Object.freeze({ x: 1116, y: 260, w: 175, h: 235 }),
      ]),
    }),
  ]);

  function getSceneById(id) {
    return PROTOTYPE_SCENES.find((scene) => scene.id === id) || PROTOTYPE_SCENES[0];
  }

  const api = Object.freeze({
    PROTOTYPE_SCENES,
    getSceneById,
  });

  globalThis.RoofScenes = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
