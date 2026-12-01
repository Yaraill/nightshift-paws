(() => {
  "use strict";

  const STORAGE_KEY = "golge-mesaisi.lang";

  const DICTIONARIES = Object.freeze({
    tr: Object.freeze({
      "game.title": "Nightshift Paws",
      "game.subtitle": "Üstten Fizik Laboratuvarı",
      "rail.polyline.straight": "Düz Ray",
      "rail.polyline.corner": "L-Köşeli Ray",
      "rail.arc": "Yay Ray",
      "scene.b1-sicak-pencere.title": "B1 · Sıcak Pencere",
      "scene.b1-sicak-pencere.subtitle": "Sözsüz öğretici: kaydır, hizala, geçir",
      "scene.b2-iki-cati-arasi.title": "B2 · İki Çatı Arası",
      "scene.b2-iki-cati-arasi.subtitle": "Aynı lambayla iki gölge ve ilk Çift Shift duruşu",
      "scene.b3-ince-golge.title": "B3 · İnce Gölge",
      "scene.b3-ince-golge.subtitle": "İkinci geçişte lambayı sola kaydır, gölge kediyi izlesin",
      "scene.b4-kose-donusu.title": "B4 · Köşe Dönüşü",
      "scene.b4-kose-donusu.subtitle": "1. kolda açı, L-köşesinden sonra gölge uzatma",
      "scene.b5-avlu-donemeci.title": "B5 · Avlu Dönemeci",
      "scene.b5-avlu-donemeci.subtitle": "Tente gölgesiyle terastan in, avluda uzun ve çapraz köprüleri kur",
      "scene.b6-uc-ada.title": "B6 · Üç Ada",
      "scene.b6-uc-ada.subtitle": "Yayda ilerle, üçüncü geçiş için geri dön",
      "scene.b7-eve-donus.title": "B7 · Eve Dönüş",
      "scene.b7-eve-donus.subtitle": "Terastan çatılara in, üçüncü geçişte kediyi izle ve son köprüde ışığı sabit tut",
      "controls.left": "Sola",
      "controls.right": "Sağa",
      "controls.stop": "Durdur",
      "controls.leftKey": "Sol Shift",
      "controls.rightKey": "Sağ Shift",
      "controls.stopKey": "Çift Shift / Boşluk",
      "controls.start": "Başla",
      "controls.nextScene": "Sonraki bölüme başla",
      "controls.restart": "Yeniden başlat",
      "controls.playAgain": "Bir daha oyna",
      "hud.stops": "Duruş",
      "hud.stopsAria": "{count} duruş hakkı",
      "hud.langLabel": "TR / EN",
      "status.ready": "Başlayınca kedi yürür. İlk boşluğa varmadan gölgeyi plakaya hizala.",
      "status.bridgeOpen": "Köprü açık.",
      "status.liveTrack": "Bu geçişte gölgeyi kedinin altında tut.",
      "status.stopped": "Kedi bekliyor. Lambayı oynatabilirsin.",
      "status.unsupported": "Destek kayboldu! Gölgeyi kedinin altına geri getir.",
      "status.walking": "Lambayı sağa ya da sola kaydırmak için basılı tut.",
      "status.falling": "Gölge kaydı. Kedi yeniden deniyor.",
      "status.home": "Kedi pencereye ulaştı.",
      "rating.summary": "{stars}/3 yıldız · Kalan duruş: {remaining}/{max} (Hedef ≤ {par} duruş)",
      "lab.railMap": "Ray u haritası (0 → 1)",
      "lab.gapLabel": "Boşluk {index}",
      "lab.liveTrackHint": "Canlı takip",
      "lab.legend.lamp": "Lamba",
      "lab.legend.cloth": "Kumaş",
      "lab.legend.shadow": "Gölge",
      "lab.legend.plate": "Geçiş plakası",
      "lab.legend.cat": "Kedi",
      "lab.telemetry": "u={u} · kedi={dist}px · duruş={stops}",
    }),
    en: Object.freeze({
      "game.title": "Nightshift Paws",
      "game.subtitle": "Top-Down Physics Lab",
      "rail.polyline.straight": "Straight Rail",
      "rail.polyline.corner": "L-Corner Rail",
      "rail.arc": "Arc Rail",
      "scene.b1-sicak-pencere.title": "S1 · Warm Window",
      "scene.b1-sicak-pencere.subtitle": "Wordless tutorial: slide, align, cross",
      "scene.b2-iki-cati-arasi.title": "S2 · Between Roofs",
      "scene.b2-iki-cati-arasi.subtitle": "Two shadows on one lamp & first Both-Shift stop",
      "scene.b3-ince-golge.title": "S3 · Narrow Shade",
      "scene.b3-ince-golge.subtitle": "Move the lamp left to follow the cat across the second gap",
      "scene.b4-kose-donusu.title": "S4 · Around the Corner",
      "scene.b4-kose-donusu.subtitle": "Angle on leg 1, pull back after the L-corner to stretch",
      "scene.b5-avlu-donemeci.title": "S5 · Courtyard Turn",
      "scene.b5-avlu-donemeci.subtitle": "Follow the awning shadow off the terrace, then build the long and diagonal crossings",
      "scene.b6-uc-ada.title": "S6 · Three Islands",
      "scene.b6-uc-ada.subtitle": "Advance along the arc, then reverse for the third crossing",
      "scene.b7-eve-donus.title": "S7 · Homeward",
      "scene.b7-eve-donus.subtitle": "Leave the terrace, follow the cat across the third gap, then hold the last bridge steady",
      "controls.left": "Left",
      "controls.right": "Right",
      "controls.stop": "Stop",
      "controls.leftKey": "Left Shift",
      "controls.rightKey": "Right Shift",
      "controls.stopKey": "Both Shifts / Space",
      "controls.start": "Start",
      "controls.nextScene": "Start next level",
      "controls.restart": "Restart",
      "controls.playAgain": "Play again",
      "hud.stops": "Stops",
      "hud.stopsAria": "{count} stop charges",
      "hud.langLabel": "EN / TR",
      "status.ready": "The cat walks as soon as you start. Align the shadow before it reaches the gap.",
      "status.bridgeOpen": "Bridge is open.",
      "status.liveTrack": "Keep the shadow under the cat through this crossing.",
      "status.stopped": "Cat paused. You can reposition the lamp.",
      "status.unsupported": "Support lost! Bring the shadow back under the paws.",
      "status.walking": "Hold Left or Right Shift to slide the lamp along the rail.",
      "status.falling": "Shadow slipped. Resetting the cat.",
      "status.home": "The cat reached the warm window.",
      "rating.summary": "{stars}/3 stars · Stops left: {remaining}/{max} (Par ≤ {par} stops)",
      "lab.railMap": "Rail u map (0 → 1)",
      "lab.gapLabel": "Gap {index}",
      "lab.liveTrackHint": "Live track",
      "lab.legend.lamp": "Lamp",
      "lab.legend.cloth": "Fabric",
      "lab.legend.shadow": "Shadow",
      "lab.legend.plate": "Brass plate",
      "lab.legend.cat": "Cat",
      "lab.telemetry": "u={u} · cat={dist}px · stops={stops}",
    }),
  });

  let currentLang = null;

  function normalizeLang(lang) {
    if (!lang || typeof lang !== "string") return null;
    const short = lang.trim().toLowerCase().slice(0, 2);
    return short === "tr" || short === "en" ? short : null;
  }

  function detectLanguage() {
    try {
      const saved = globalThis.localStorage?.getItem(STORAGE_KEY);
      const normSaved = normalizeLang(saved);
      if (normSaved) return normSaved;
    } catch (_) {
      // Ignore storage errors in sandboxed/private contexts.
    }
    const navLang = normalizeLang(globalThis.navigator?.language);
    return navLang || "en";
  }

  function getLanguage() {
    if (!currentLang) currentLang = detectLanguage();
    return currentLang;
  }

  function setLanguage(lang) {
    const normalized = normalizeLang(lang) || "en";
    currentLang = normalized;
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, normalized);
    } catch (_) {
      // Ignore storage errors.
    }
    return currentLang;
  }

  function t(key, params = {}, langOverride = null) {
    const lang = normalizeLang(langOverride) || getLanguage();
    const dict = DICTIONARIES[lang] || DICTIONARIES.en;
    const fallback = DICTIONARIES.en[key];
    let template = dict[key] ?? fallback ?? key;
    if (params && typeof template === "string") {
      for (const [paramKey, paramValue] of Object.entries(params)) {
        template = template.replaceAll(`{${paramKey}}`, String(paramValue));
      }
    }
    return template;
  }

  const api = Object.freeze({
    DICTIONARIES,
    detectLanguage,
    getLanguage,
    setLanguage,
    t,
  });

  globalThis.RoofI18n = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
