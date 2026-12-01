(() => {
  "use strict";

  const P = RoofPhysics;
  const I18n = RoofI18n;
  const levels = WarmWindowLayout.LEVELS;
  let levelIndex, scene, route, cfg;
  const audio = WarmWindowAudio.createAudio();
  const local = {
    tr: {
      levelGroup: "Bölüm seçimi",
      completed: "Tamamlandı",
      gameComplete: "Oyun Tamamlandı",
      next: "Sonraki bölüm",
      ready: "Başla’ya dokununca kedi yürür. Sağa basılı tutup gölgeyi karşı plakaya uzat.",
      walking: "Lambayı kaydır. Karşı plaka parladığında tuşu bırak.",
      bridge: "Gölge karşıya ulaştı. Lambayı burada bırak.",
      crossed: "Kedi karşı çatıda. Pencereye doğru yürüyor.",
      loading: "Sahne yükleniyor.",
      imageError: "Sahne görselleri yüklenemedi. Dosyayı yeniden aç.",
      soundOn: "Ses açık",
      soundOff: "Ses kapalı",
      canvas: "Gece çatılarında kedi, arka terasta kayan zemin lambası ve gölge köprüsü",
    },
    en: {
      levelGroup: "Choose a level",
      completed: "Completed",
      gameComplete: "Game Complete",
      next: "Next level",
      ready: "The cat walks as soon as you start. Hold Right to cast the shadow across the gap.",
      walking: "Slide the lamp. Release when the far plate lights up.",
      bridge: "The bridge is ready. Leave the lamp here.",
      crossed: "The cat is safely across and heading for the window.",
      loading: "Loading the scene.",
      imageError: "The artwork could not load. Reopen the file to try again.",
      soundOn: "Sound on",
      soundOff: "Sound off",
      canvas: "A cat, a sliding floor lamp at the back of the terrace and a rooftop shadow bridge",
    },
  };
  const levelCues = {
    "b2-iki-cati-arasi": {
      tr: {
        ready: "İlk köprü için lambayı sağa kaydır. Kedi orta çatıya varınca sola çek.",
        walking: "Krem çarşafın gölgesi karşı plakaya ulaşana kadar sağa kaydır.",
        bridge: "Köprü hazır. Tuşu bırak, kedi geçene kadar lamba burada kalsın.",
        middleRoof: "Mavi havlu için lambayı sola çek. Gerekirse iki Shift’e birden ya da Boşluk’a basıp kediyi durdur.",
        crossed: "Kedi son çatıda. Işıklı pencereye yürüyor.",
        canvas: "Üç çatı, iki geçit ve kayan bir lamba. Krem çarşafla mavi havlunun gölgeleri kediye köprü oluyor.",
      },
      en: {
        ready: "Slide right for the first bridge. Pull left once the cat reaches the middle roof.",
        walking: "Slide right until the cream sheet’s shadow reaches the far plate.",
        bridge: "The bridge is ready. Release the control and let the cat cross.",
        middleRoof: "Pull left for the blue towel. Press both Shift keys or Space to pause the cat if needed.",
        crossed: "The cat is on the last roof, heading for the lit window.",
        canvas: "Three roofs, two gaps and a sliding lamp. A cream sheet and a blue towel cast bridges for the cat.",
      },
    },
    "b3-ince-golge": {
      tr: {
        ready: "İlk geçidi çarşafla aç. İkinci çapraz geçitte lambayı sola kaydırarak ince gölgeyi kedinin altında tut.",
        walking: "Krem çarşafın gölgesi karşı plakaya ulaşana kadar sağa kaydır.",
        bridge: "İlk köprü açık. Kedi orta çatıya geçsin.",
        middleRoof: "Çapraz geçit dar: kedi yürürken lambayı sola kaydırıp gölgeyi patilerinin altında tut.",
        crossed: "Kedi son çatıda. Sıcak pencereye ulaşıyor.",
        canvas: "Üç çatı, sol duvarda kayan lamba ve ikinci çapraz geçitte kediyi izleyen ince gölge.",
      },
      en: {
        ready: "Open the first gap with the sheet. On the diagonal second gap, slide left to keep the narrow shadow under the cat.",
        walking: "Slide right until the cream sheet’s shadow reaches the far plate.",
        bridge: "First bridge is open. Let the cat reach the middle roof.",
        middleRoof: "Narrow diagonal crossing: hold Left as the cat walks to keep the shadow under its paws.",
        crossed: "The cat is on the last roof, heading for the warm window.",
        canvas: "Three roofs, a lamp sliding along the left wall, and a narrow shadow tracking the cat across the diagonal gap.",
      },
    },
    "b4-kose-donusu": {
      tr: {
        ready: "İlk geçit için sağa kaydır. Kedi orta çatıya geçince sağa devam edip köşeyi dön: kiremit örtünün gölgesi ikinci geçide uzanacak.",
        walking: "Krem çarşafın gölgesi karşı plakaya ulaşana kadar sağa kaydır.",
        bridge: "Köprü açık. Lambayı bırak, kedi geçsin.",
        middleRoof: "Sağa basılı tutup L köşesini dön; lamba geri çekildikçe kiremit örtünün gölgesi uzar.",
        crossed: "Kedi son çatıda. Cumbalı sıcak pencereye yürüyor.",
        canvas: "Üç çatı, L biçimli köşe rayı ve iki örtü. Köşeyi dönen lamba kiremit örtünün gölgesini ikinci geçide uzatır.",
      },
      en: {
        ready: "Slide right for the first bridge. Once the cat reaches the middle roof, keep sliding right around the corner to stretch the terracotta shadow.",
        walking: "Slide right until the cream sheet’s shadow reaches the far plate.",
        bridge: "The bridge is ready. Release the control and let the cat cross.",
        middleRoof: "Hold Right around the L-corner; pulling the lamp back stretches the terracotta cloth’s shadow.",
        crossed: "The cat is on the last roof, heading for the warm bay window.",
        canvas: "Three roofs, an L-corner lamp rail and two hanging cloths. Rounding the corner stretches the terracotta shadow across the second gap.",
      },
    },
    "b5-avlu-donemeci": {
      tr: {
        ready: "İlk geçit için sağa kaydırıp çizgili tenteyi hizala. İkinci geçitte L köşesini dön, üçüncüde mavi havlu için geri çek.",
        walking: "Çizgili tentenin gölgesi karşı plakaya ulaşana kadar sağa kaydır.",
        bridge: "Köprü hazır. Lambayı bırak, kedi geçsin.",
        middleRoof: "Sağa devam edip L köşesini dön; krem çarşafın gölgesi ikinci geçide uzanacak.",
        thirdGap: "Son geçitte mavi havlu için lambayı sola çek. Gerekirse kediyi durdur.",
        crossed: "Kedi son çatıda. Kemerli sıcak pencereye yürüyor.",
        canvas: "Dört çatı, üç geçit ve L biçimli köşe rayı. Tente, krem çarşaf ve mavi havlu sırayla kediye köprü olur.",
      },
      en: {
        ready: "Slide right to align the striped awning for the first gap. Round the L-corner for the second, then pull back left for the blue towel.",
        walking: "Slide right until the striped awning’s shadow reaches the far plate.",
        bridge: "The bridge is ready. Release the control and let the cat cross.",
        middleRoof: "Keep holding Right around the L-corner so the cream sheet stretches across the second gap.",
        thirdGap: "Pull left for the blue towel on the final gap. Pause the cat if you need extra time.",
        crossed: "The cat is on the last roof, heading for the warm arched window.",
        canvas: "Four roofs, three gaps and an L-corner lamp rail. An awning, cream sheet and blue towel cast bridges in turn.",
      },
    },
    "b6-uc-ada": {
      tr: {
        ready: "Yay rayında sağa kaydırıp krem çarşafı aç. İkinci geçit için yayın üst ucuna git, üçüncüde kiremit örtü için aşağı süpür.",
        walking: "Krem çarşafın gölgesi ilk adaya ulaşana kadar sağa kaydır.",
        bridge: "Köprü hazır. Lambayı bırak, kedi geçsin.",
        middleRoof: "Yayın arka ucuna kadar sağa kaydır; ilk adadaki mavi havlu ikinci geçidi açacak.",
        thirdGap: "Son geçit için lambayı yayın ön ucuna doğru sola süpür; kiremit örtü köprüyü kuracak.",
        crossed: "Kedi son çatıda. Kale ışıkları altında sıcak pencereye yürüyor.",
        canvas: "Dört çatı, üç geçit ve yay biçimli ray. Her adadaki örtü yayın farklı bir noktasında kediye köprü kurar.",
      },
      en: {
        ready: "Slide right along the arc rail for the cream sheet. Go to the far end of the arc for the blue towel, then sweep back left for the terracotta cloth.",
        walking: "Slide right until the cream sheet’s shadow reaches the first island.",
        bridge: "The bridge is ready. Release the control and let the cat cross.",
        middleRoof: "Slide to the upper end of the arc so the blue towel opens the second gap.",
        thirdGap: "Sweep left down the arc to align the terracotta cloth across the final gap.",
        crossed: "The cat is on the last roof, heading for the warm window beneath the hilltop fortress.",
        canvas: "Four roofs, three gaps and a curved arc rail. Each island’s hanging cloth casts a bridge from a distinct section of the arc.",
      },
    },
    "b7-eve-donus": {
      tr: {
        ready: "Tente ve çarşafla ilk iki geçidi aç. Üçüncü geçit için ortaya geri çek, son geçitte kiremit örtüyle eve ulaş.",
        walking: "Çizgili tentenin gölgesi ilk adaya ulaşana kadar sağa kaydır.",
        bridge: "Köprü hazır. Lambayı bırak, kedi geçsin.",
        middleRoof: "Yayın arka ucuna kaydırıp krem çarşafla ikinci geçidi aç.",
        thirdGap: "Üçüncü geçit için lambayı ortaya doğru sola çek; mavi havlunun gölgesi karşı plakaya ulaşacak.",
        fourthGap: "Son geçit: yayın ön ucuna kadar sola çekip kiremit örtüyle açık pencereye köprü kur.",
        crossed: "Kedi eve döndü. Açık sıcak pencereye ve su kabına yürüyor.",
        canvas: "Beş çatı, dört geçit, yay rayı ve tüm örtüler. Sonunda açık sıcak pencere ve kedi kapları.",
      },
      en: {
        ready: "Open the first two gaps with the awning and sheet. Pull back to the middle of the arc for the blue towel, then down to the front for the terracotta bridge home.",
        walking: "Slide right until the striped awning’s shadow reaches the first island.",
        bridge: "The bridge is ready. Release the control and let the cat cross.",
        middleRoof: "Slide to the upper end of the arc so the cream sheet opens the second gap.",
        thirdGap: "Pull left toward the middle of the arc so the blue towel’s shadow reaches the far plate.",
        fourthGap: "Final gap: slide down to the front end of the arc so the terracotta cloth bridges the way home.",
        crossed: "The cat is home, walking toward the wide-open warm window and water bowl.",
        canvas: "Five roofs, four gaps, a curved arc rail and all four cloths leading to an open glowing window.",
      },
    },
  };

  const ids = [
    "rooftops", "brand", "title", "sound", "language", "charges", "charge-label", "pause-clock",
    "status", "action", "restart", "rating", "left", "brake", "right",
    "left-label", "left-key", "right-label", "right-key", "stop-label", "stop-key",
    "levels", "completion", "completion-title", "filled-stars", "empty-stars", "primary", "replay",
  ];
  const ui = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));
  const chargeDots = [...ui.charges.querySelectorAll(":scope > i")];
  const heldKeys = new Set();
  const touches = { left: new Set(), right: new Set() };
  const tick = 1 / 120;
  const retryDelay = .72;
  const completed = new Set();

  let state;
  let art;
  let loadFailed = false;
  let sound = false;
  let userMuted = false;
  let soundPending = false;
  let uiDirty = true;
  let direction = 0;
  let leftHeld = false;
  let rightHeld = false;
  let openGaps;
  let upcomingGap;
  let lastTime;
  let accumulator = 0;
  let returnIn = 0;
  let lampTravel = 0;
  let previousCatDist = 0;

  function label(key) {
    const lang = I18n.getLanguage();
    return levelCues[scene.id]?.[lang]?.[key] ?? local[lang][key];
  }

  function gapStates() {
    return route.gaps.map(g => P.isGapOpen(state.shadows, g, cfg.pawRadius));
  }

  function nextGap() {
    return route.gaps.findIndex(g => state.catDist < g.endDist);
  }

  function updateLabels() {
    uiDirty = true;
    const lang = I18n.getLanguage();
    document.documentElement.lang = lang;
    const title = I18n.t(scene.titleKey).split(" · ")[1];
    document.title = `${I18n.t("game.title")} · ${title}`;
    ui.brand.textContent = I18n.t("game.title");
    ui.title.textContent = title;
    ui["completion-title"].textContent = levels[levelIndex + 1]
      ? title
      : `${label("gameComplete")} · ${title}`;
    ui.levels.setAttribute("aria-label", label("levelGroup"));
    levelButtons.forEach((button, i) => {
      const done = completed.has(levels[i].id);
      button.classList.toggle("completed", done);
      button.setAttribute("aria-pressed", String(i === levelIndex));
      button.setAttribute("aria-label", I18n.t(`scene.${levels[i].id}.title`) + (done ? " · " + label("completed") : ""));
    });
    const next = levels[levelIndex + 1];
    ui.replay.textContent = I18n.t("controls.playAgain");
    ui.replay.hidden = !next;
    ui.primary.textContent = next
      ? `${label("next")} · ${I18n.t(`scene.${next.id}.title`).split(" · ")[0]}`
      : ui.replay.textContent;
    ui.rooftops.setAttribute("aria-label", label("canvas"));
    ui.language.textContent = lang === "tr" ? "EN" : "TR";
    ui.language.setAttribute("lang", lang === "tr" ? "en" : "tr");
    ui.language.setAttribute("aria-label", lang === "tr" ? "Switch to English" : "Türkçeye geç");
    ui.sound.hidden = !audio.available;
    ui.sound.textContent = label(sound ? "soundOn" : "soundOff");
    ui.sound.setAttribute("aria-pressed", String(sound));
    ui["charge-label"].textContent = I18n.t("hud.stops");
    ui["left-label"].textContent = `‹ ${I18n.t("controls.left")}`;
    ui["right-label"].textContent = `${I18n.t("controls.right")} ›`;
    ui["stop-label"].textContent = I18n.t("controls.stop");
    for (const [id, key] of [["left-key", "leftKey"], ["right-key", "rightKey"], ["stop-key", "stopKey"]]) {
      const arrow = id === "left-key" ? "← / " : id === "right-key" ? "→ / " : "";
      ui[id].textContent = arrow + I18n.t(`controls.${key}`);
    }
    ui.restart.textContent = I18n.t("controls.restart");
  }

  function statusText() {
    if (loadFailed) return label("imageError");
    if (!art) return label("loading");
    if (state.phase === "ready") return label("ready");
    if (state.phase === "home") return I18n.t("status.home");
    if (state.phase === "falling" || state.phase === "fell") return I18n.t("status.falling");
    if (state.stoppedFor > 0) return I18n.t("status.stopped");
    if (state.unsupportedFor > 0) return I18n.t("status.unsupported");
    if (upcomingGap < 0) return label("crossed");
    if (scene.liveTrackGaps?.includes(upcomingGap)) {
      const approachKey = upcomingGap >= 2 ? "thirdGap" : "middleRoof";
      return state.activeGapIndex === upcomingGap ? I18n.t("status.liveTrack") : (label(approachKey) ?? label("middleRoof"));
    }
    if (openGaps[upcomingGap]) return label("bridge");
    if (upcomingGap >= 3) return label("fourthGap") ?? label("thirdGap") ?? label("middleRoof");
    if (upcomingGap >= 2) return label("thirdGap") ?? label("middleRoof");
    return label(upcomingGap > 0 ? "middleRoof" : "walking");
  }

  function updateUi() {
    const walking = state.phase === "walking";
    const stopped = walking && state.stoppedFor > 0;
    const home = state.phase === "home";
    ui.action.hidden = state.phase !== "ready";
    ui.action.disabled = !art;
    ui.action.textContent = I18n.t("controls.start");
    ui.restart.hidden = state.phase === "ready" || home;
    ui.left.disabled = ui.right.disabled = !walking;
    ui.brake.disabled = !walking || stopped || state.stops === 0;
    ui.left.classList.toggle("active", walking && leftHeld);
    ui.right.classList.toggle("active", walking && rightHeld);
    ui.brake.classList.toggle("active", stopped);
    ui.charges.setAttribute("aria-label", I18n.t("hud.stopsAria", { count: state.stops }));
    chargeDots.forEach((dot, index) => dot.classList.toggle("on", index < state.stops));
    ui["pause-clock"].hidden = !stopped;
    if (stopped) {
      ui["pause-clock"].firstElementChild.style.transform = `scaleX(${state.stoppedFor / cfg.stopDuration})`;
    }
    ui.status.dataset.warning = String(state.unsupportedFor > 0);
    const status = statusText();
    if (ui.status.textContent !== status) ui.status.textContent = status;
    const firstHomeFrame = home && ui.completion.hidden;
    ui.completion.hidden = !home;
    ui.charges.hidden = home;
    if (home) {
      const rating = P.getCompletionRating(scene, state);
      const summary = I18n.t("rating.summary", {
        stars: rating.stars, remaining: rating.stopsRemaining, max: rating.maxStops, par: rating.parStops,
      });
      if (ui.rating.textContent !== summary) ui.rating.textContent = summary;
      ui["filled-stars"].textContent = "★".repeat(rating.stars);
      ui["empty-stars"].textContent = "☆".repeat(3 - rating.stars);
      if (firstHomeFrame && document.activeElement === ui.rooftops) ui.primary.focus({ preventScroll: true });
    }
  }

  function clearInputs() {
    heldKeys.clear();
    touches.left.clear();
    touches.right.clear();
    leftHeld = rightHeld = false;
    direction = 0;
    uiDirty = true;
  }

  function readDirection() {
    leftHeld = heldKeys.has("ShiftLeft") || heldKeys.has("ArrowLeft") || touches.left.size > 0;
    rightHeld = heldKeys.has("ShiftRight") || heldKeys.has("ArrowRight") || touches.right.size > 0;
    direction = Number(rightHeld) - Number(leftHeld);
  }

  function begin({ preserveInputs = false } = {}) {
    if (!art) return;
    if (preserveInputs) readDirection();
    else clearInputs();
    state = P.makeState(scene);
    previousCatDist = state.catDist;
    state.phase = "walking";
    openGaps = gapStates();
    upcomingGap = nextGap();
    lampTravel = 0;
    uiDirty = true;
  }

  function startFromButton() {
    ensureSoundOn();
    lastTime = performance.now();
    accumulator = 0;
    begin();
    audio.meow?.("start");
    if (state.phase === "walking") ui.rooftops.focus({ preventScroll: true });
  }

  function primaryAction() {
    if (levelIndex + 1 < levels.length) {
      ensureSoundOn();
      selectLevel(levelIndex + 1);
      ui.rooftops.focus({ preventScroll: true });
    } else startFromButton();
  }

  function tryStop() {
    advanceTo(performance.now());
    if (!P.stopCat(scene, state)) return;
    audio.pause();
    audio.meow?.("stop");
    uiDirty = true;
  }

  function updateInput() {
    // Consume the old direction up to the input event, even if no animation
    // frame happened between pressing the control and releasing it.
    advanceTo(performance.now());
    const wasBoth = leftHeld && rightHeld;
    readDirection();
    if (state.phase === "walking" && leftHeld && rightHeld && !wasBoth) tryStop();
    uiDirty = true;
  }

  function bindDirection(side) {
    const button = ui[side];
    button.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || state.phase !== "walking") return;
      event.preventDefault();
      ensureSoundOn();
      button.setPointerCapture(event.pointerId);
      touches[side].add(event.pointerId);
      updateInput();
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(type, (event) => {
        if (touches[side].delete(event.pointerId)) updateInput();
      });
    }
  }

  function cleanShift(event) {
    if (event.shiftKey) return false;
    const left = heldKeys.delete("ShiftLeft");
    const right = heldKeys.delete("ShiftRight");
    return left || right;
  }

  bindDirection("left");
  bindDirection("right");
  window.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName)) return;
    const cleaned = cleanShift(event);
    const isDirectionKey = ["ShiftLeft", "ShiftRight", "ArrowLeft", "ArrowRight"].includes(event.code);
    const isShiftKey = event.code === "ShiftLeft" || event.code === "ShiftRight";
    if (art && state.phase === "ready" && !event.repeat && isDirectionKey &&
        !(isShiftKey && target?.tagName === "BUTTON")) {
      event.preventDefault();
      startFromButton();
      heldKeys.add(event.code);
      readDirection();
      return;
    }
    if (art && (state.phase === "ready" || state.phase === "home") && !event.repeat &&
        (event.code === "Enter" || event.code === "Space") && target?.tagName !== "BUTTON") {
      event.preventDefault();
      if (state.phase === "home") primaryAction();
      else startFromButton();
      return;
    }
    if (isDirectionKey) {
      if (event.code === "ArrowLeft" || event.code === "ArrowRight") event.preventDefault();
      ensureSoundOn();
      if (state.phase !== "walking" && state.phase !== "falling" && state.phase !== "fell") return;
      event.preventDefault();
      if (!heldKeys.has(event.code) || cleaned) {
        heldKeys.add(event.code);
        updateInput();
      }
      return;
    }
    if (cleaned) updateInput();
    if (!event.repeat && event.code === "KeyR" && art && state.phase !== "ready") {
      event.preventDefault();
      startFromButton();
      return;
    }
    if (!event.repeat && event.code === "KeyM" && audio.available) {
      event.preventDefault();
      toggleSound();
      return;
    }
    if (event.code === "Space" && target?.tagName !== "BUTTON") {
      event.preventDefault();
      if (state.phase === "walking" && !event.repeat) {
        ensureSoundOn();
        tryStop();
      }
    }
  });
  window.addEventListener("keyup", (event) => {
    const released = heldKeys.delete(event.code);
    const cleaned = cleanShift(event);
    if (released || cleaned) updateInput();
  });
  window.addEventListener("pointerdown", (event) => {
    if (cleanShift(event)) updateInput();
  });
  window.addEventListener("blur", clearInputs);
  document.addEventListener("visibilitychange", () => {
    clearInputs();
    previousCatDist = state.catDist;
    lastTime = undefined;
    accumulator = 0;
  });

  ui.action.addEventListener("click", startFromButton);
  ui.primary.addEventListener("click", primaryAction);
  ui.replay.addEventListener("click", startFromButton);
  ui.restart.addEventListener("click", startFromButton);
  ui.brake.addEventListener("click", () => {
    ensureSoundOn();
    tryStop();
  });
  ui.language.addEventListener("click", () => {
    I18n.setLanguage(I18n.getLanguage() === "tr" ? "en" : "tr");
    updateLabels();
    if (!art) updateUi();
  });

  function ensureSoundOn() {
    if (audio.available && !sound && !userMuted && !soundPending) setSound(true);
  }

  function toggleSound() {
    if (soundPending) return;
    userMuted = sound;
    setSound(!sound);
  }

  async function setSound(enabled) {
    soundPending = true;
    ui.sound.disabled = true;
    try {
      sound = await audio.setEnabled(enabled);
    } catch {
      sound = await audio.setEnabled(false);
    } finally {
      soundPending = false;
      ui.sound.disabled = false;
      updateLabels();
    }
  }
  ui.sound.addEventListener("click", toggleSound);

  function step() {
    const previousPhase = state.phase;
    const previousLamp = state.lampU;
    const previousWalk = state.walkDistance;
    const previousStops = state.stops;
    const previousActiveGap = state.activeGapIndex;
    const wasStopped = state.stoppedFor > 0;
    const wasUnsupported = state.unsupportedFor > 0;
    previousCatDist = state.catDist;
    P.advance(scene, state, tick, direction);

    if (state.lampU !== previousLamp) {
      const nextOpen = gapStates();
      if (nextOpen.some((open, i) => open !== openGaps[i])) uiDirty = true;
      if (state.phase === "walking" && nextOpen.some((open, i) => open && !openGaps[i])) audio.aligned();
      openGaps = nextOpen;
      lampTravel += Math.abs(state.lampU - previousLamp);
      if (lampTravel >= .065) {
        audio.rail();
        lampTravel = 0;
      }
    }
    if (WarmWindowCat.landedBetween(previousWalk, state.walkDistance)) {
      audio.step(state.catKind === "gap");
    }

    if (state.phase === "walking" && state.unsupportedFor > 0 && !wasUnsupported) {
      audio.warn?.();
    }
    const gap = nextGap();
    const enteredLiveGap = state.activeGapIndex !== previousActiveGap && scene.liveTrackGaps?.includes(gap);
    if (previousStops !== state.stops || wasStopped !== (state.stoppedFor > 0) ||
        wasUnsupported !== (state.unsupportedFor > 0) || gap !== upcomingGap || enteredLiveGap) {
      uiDirty = true;
    }
    upcomingGap = gap;
    if (state.phase !== previousPhase) {
      uiDirty = true;
      if (state.phase === "falling") {
        audio.fall();
        audio.meow?.("warn");
      } else if (state.phase === "fell") {
        returnIn = retryDelay;
      } else if (state.phase === "home") {
        clearInputs();
        completed.add(scene.id);
        updateLabels();
        audio.home();
        audio.meow?.("home");
      }
    }
    if (state.phase === "fell") {
      returnIn -= tick;
      if (returnIn <= 0) begin({ preserveInputs: false });
    }
  }

  function advanceTo(timestamp) {
    if (document.hidden) return;
    if (lastTime === undefined) lastTime = timestamp;
    if (timestamp <= lastTime) return;
    accumulator += Math.min(1.25, (timestamp - lastTime) / 1000);
    lastTime = timestamp;
    while (accumulator >= tick) {
      step();
      accumulator -= tick;
    }
  }

  function frame(timestamp) {
    advanceTo(timestamp);
    audio.ambience(timestamp / 1000, state.phase === "walking" && direction !== 0);
    if (uiDirty) {
      updateUi();
      uiDirty = false;
    } else if (state.phase === "walking" && state.stoppedFor > 0) {
      ui["pause-clock"].firstElementChild.style.transform = `scaleX(${state.stoppedFor / cfg.stopDuration})`;
    }
    const renderDistance = state.phase === "walking" && state.stoppedFor === 0
      ? previousCatDist + (state.catDist - previousCatDist) * (accumulator / tick)
      : state.catDist;
    art?.(state, timestamp / 1000, openGaps, renderDistance);
    requestAnimationFrame(frame);
  }

  async function loadImage(source) {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = source;
    });
    return image;
  }

  const assets = globalThis.WarmWindowAssets ?? {
    cat: "assets/warm-window/kedi-v4.png",
    lamp: "assets/warm-window/zemin-lambasi-v5.png",
  };
  const images = new Map();
  function cachedImage(source) {
    if (!images.has(source)) {
      images.set(source, loadImage(source).catch(error => {
        images.delete(source);
        throw error;
      }));
    }
    return images.get(source);
  }
  const backdropFor = level => level === levels[0] && assets.backdrop ? assets.backdrop : level.backdrop;
  let selection = 0;
  async function selectLevel(index) {
    const request = ++selection;
    levelIndex = index;
    const level = levels[index];
    scene = WarmWindowLayout.createScene(RoofScenes.getSceneById(level.id));
    route = P.compileRoute(scene.segments);
    cfg = P.getConfig(scene);
    state = P.makeState(scene);
    previousCatDist = state.catDist;
    openGaps = gapStates();
    upcomingGap = nextGap();
    art = null;
    loadFailed = false;
    clearInputs();
    lastTime = undefined;
    accumulator = returnIn = lampTravel = 0;
    ui.rooftops.style.opacity = "0";
    updateLabels();
    updateUi();
    try {
      const [backdrop, cat, lamp] = await Promise.all(
        [backdropFor(level), assets.cat, assets.lamp].map(cachedImage));
      if (request !== selection) return;
      art = WarmWindowArt.createRenderer(ui.rooftops, scene, route, backdrop, cat, lamp);
      ui.rooftops.style.opacity = "";
      uiDirty = true;
      for (const other of levels) {
        if (other !== level) cachedImage(backdropFor(other)).catch(() => {});
      }
    } catch (error) {
      if (request !== selection) return;
      console.error("Unable to initialize level", level.id, error);
      loadFailed = true;
      uiDirty = true;
      updateUi();
    }
  }

  const levelButtons = levels.map((level, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = level.code;
    button.addEventListener("click", () => {
      ensureSoundOn();
      if (levelIndex !== i || loadFailed) selectLevel(i);
    });
    ui.levels.append(button);
    return button;
  });
  selectLevel(0);
  requestAnimationFrame(frame);
})();
