(() => {
  "use strict";

  function createAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    let context;
    let master;
    let toneBus;
    let windLow;
    let windBreeze;
    let windFilter;
    let padGain;
    let slideGain;
    let noiseBuffer;
    let enabled = false;
    let nextCricketAt = 0;
    let nextOwlAt = 0;
    let stepIndex = 0;

    function createPinkBuffer(ctx, seconds = 3) {
      const length = Math.floor(ctx.sampleRate * seconds);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const out = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = .99886 * b0 + white * .0555179;
        b1 = .99332 * b1 + white * .0750759;
        b2 = .96900 * b2 + white * .1538520;
        b3 = .86650 * b3 + white * .3104856;
        b4 = .55000 * b4 + white * .5329522;
        b5 = -.7616 * b5 - white * .0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * .5362) * .11;
        b6 = white * .115926;
      }
      return buffer;
    }

    function initialize() {
      context = new Audio();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);

      // Gentle master warmth filter + soft echo bus for musical cues.
      toneBus = context.createBiquadFilter();
      toneBus.type = "lowpass";
      toneBus.frequency.value = 3400;
      toneBus.connect(master);

      const echo = context.createDelay(.6);
      echo.delayTime.value = .24;
      const echoFilter = context.createBiquadFilter();
      echoFilter.type = "lowpass";
      echoFilter.frequency.value = 1650;
      const echoFeedback = context.createGain();
      echoFeedback.gain.value = .24;
      const echoWet = context.createGain();
      echoWet.gain.value = .22;
      toneBus.connect(echo);
      echo.connect(echoFilter);
      echoFilter.connect(echoFeedback).connect(echo);
      echoFilter.connect(echoWet).connect(master);

      noiseBuffer = createPinkBuffer(context, 4);

      // Layer 1: Deep nocturnal rooftop air (warm low rumble).
      const lowNoise = context.createBufferSource();
      lowNoise.buffer = noiseBuffer;
      lowNoise.loop = true;
      const lowFilter = context.createBiquadFilter();
      lowFilter.type = "lowpass";
      lowFilter.frequency.value = 210;
      windLow = context.createGain();
      windLow.gain.value = 0;
      lowNoise.connect(lowFilter).connect(windLow).connect(master);
      lowNoise.start();

      // Layer 2: Soft breathing night breeze across roof tiles.
      const breezeNoise = context.createBufferSource();
      breezeNoise.buffer = noiseBuffer;
      breezeNoise.loop = true;
      windFilter = context.createBiquadFilter();
      windFilter.type = "bandpass";
      windFilter.frequency.value = 540;
      windFilter.Q.value = 1.6;
      windBreeze = context.createGain();
      windBreeze.gain.value = 0;
      breezeNoise.connect(windFilter).connect(windBreeze).connect(master);
      breezeNoise.start();

      // Layer 3: Continuous tactile brass-on-stone lamp rail glide.
      const slideNoise = context.createBufferSource();
      slideNoise.buffer = noiseBuffer;
      slideNoise.loop = true;
      const slideFilter = context.createBiquadFilter();
      slideFilter.type = "bandpass";
      slideFilter.frequency.value = 310;
      slideFilter.Q.value = 2.4;
      slideGain = context.createGain();
      slideGain.gain.value = 0;
      slideNoise.connect(slideFilter).connect(slideGain).connect(master);
      slideNoise.start();

      // Layer 4: Whisper-soft D-major nocturnal rooftop pad (D3, A3, F#4).
      const padFilter = context.createBiquadFilter();
      padFilter.type = "lowpass";
      padFilter.frequency.value = 460;
      padGain = context.createGain();
      padGain.gain.value = 0;
      padFilter.connect(padGain).connect(master);
      for (const [freq, detune] of [[146.83, -3], [220.0, 2], [369.99, 4]]) {
        const osc = context.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = freq;
        osc.detune.value = detune;
        osc.connect(padFilter);
        osc.start();
      }
      nextCricketAt = 2.4;
      nextOwlAt = 9.5;
    }

    async function setEnabled(value) {
      if (!Audio) return false;
      enabled = value;
      if (!context && value) initialize();
      if (!context) return false;
      if (value) await context.resume();
      master.gain.setTargetAtTime(enabled ? .72 : 0, context.currentTime, .05);
      return enabled;
    }

    function ready() {
      return enabled && context?.state === "running";
    }

    function triggerCricket(now) {
      // Soft distant Istanbul summer-night cricket (3 delicate micro-pulses).
      const baseFreq = 3950 + Math.random() * 240;
      for (let i = 0; i < 3; i++) {
        const start = now + i * .065;
        const osc = context.createOscillator();
        const filter = context.createBiquadFilter();
        const gain = context.createGain();
        osc.type = "sine";
        osc.frequency.value = baseFreq;
        filter.type = "bandpass";
        filter.frequency.value = baseFreq;
        filter.Q.value = 6;
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(.0085, start + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, start + .048);
        osc.connect(filter).connect(gain).connect(master);
        osc.start(start);
        osc.stop(start + .055);
      }
    }

    function triggerOwl(now) {
      // Soft distant nocturnal owl coo ("hoo-hooo") floating over the hillside.
      const calls = [[0, .24, 392, 372, .016], [.34, .48, 370, 336, .019]];
      for (const [delay, dur, f0, f1, vol] of calls) {
        const start = now + delay;
        const osc = context.createOscillator();
        const gain = context.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f0, start);
        osc.frequency.exponentialRampToValueAtTime(f1, start + dur);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(vol, start + .05);
        gain.gain.exponentialRampToValueAtTime(.0001, start + dur);
        osc.connect(gain).connect(toneBus);
        osc.start(start);
        osc.stop(start + dur + .02);
      }
    }

    function meow(mood = "start") {
      // Dual-formant vocal-tract cat meow ("mrrp?", "mrrw", "mew!", "miyaaav~").
      if (!ready()) return;
      const now = context.currentTime;
      const jitter = .96 + Math.random() * .08;
      const presets = {
        start: { dur: .26, f0: 540, fPeak: 760, fEnd: 690, f1: [620, 1080, 840], f2: [1650, 2350, 1950], vol: .052, peakAt: .55 },
        stop:  { dur: .22, f0: 610, fPeak: 680, fEnd: 510, f1: [650, 960, 640],  f2: [1600, 2100, 1550], vol: .048, peakAt: .35 },
        warn:  { dur: .24, f0: 680, fPeak: 920, fEnd: 640, f1: [760, 1220, 780], f2: [1850, 2550, 1800], vol: .056, peakAt: .38 },
        home:  { dur: .42, f0: 520, fPeak: 790, fEnd: 560, f1: [600, 1140, 700], f2: [1580, 2380, 1620], vol: .058, peakAt: .44 },
      };
      const p = presets[mood] ?? presets.start;
      const tPeak = now + p.dur * p.peakAt;
      const tEnd = now + p.dur;

      const glottis = context.createOscillator();
      glottis.type = "sawtooth";
      glottis.frequency.setValueAtTime(p.f0 * jitter, now);
      glottis.frequency.exponentialRampToValueAtTime(p.fPeak * jitter, tPeak);
      glottis.frequency.exponentialRampToValueAtTime(p.fEnd * jitter, tEnd);

      const vibrato = context.createOscillator();
      const vibGain = context.createGain();
      vibrato.frequency.value = mood === "home" ? 18 : 11;
      vibGain.gain.value = mood === "home" ? 16 : 9;
      vibrato.connect(vibGain).connect(glottis.frequency);

      const env = context.createGain();
      env.gain.setValueAtTime(.0001, now);
      env.gain.exponentialRampToValueAtTime(p.vol, now + .045);
      env.gain.exponentialRampToValueAtTime(p.vol * .72, tPeak);
      env.gain.exponentialRampToValueAtTime(.0001, tEnd);

      for (const [band, q, gainScale] of [[p.f1, 4.2, 1.0], [p.f2, 5.0, .62]]) {
        const filter = context.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.value = q;
        filter.frequency.setValueAtTime(band[0] * jitter, now);
        filter.frequency.exponentialRampToValueAtTime(band[1] * jitter, tPeak);
        filter.frequency.exponentialRampToValueAtTime(band[2] * jitter, tEnd);
        const branch = context.createGain();
        branch.gain.value = gainScale;
        glottis.connect(filter).connect(branch).connect(env);
      }

      env.connect(toneBus);
      glottis.start(now);
      vibrato.start(now);
      glottis.stop(tEnd + .02);
      vibrato.stop(tEnd + .02);
    }

    function ambience(time, moving) {
      if (!ready()) return;
      const now = context.currentTime;
      const swell = .5 + .5 * Math.sin(time * .42) * .7 + .3 * Math.sin(time * 1.13);
      windLow.gain.setTargetAtTime(.095 + .035 * swell, now, .18);
      windBreeze.gain.setTargetAtTime(.026 + .022 * swell, now, .18);
      windFilter.frequency.setTargetAtTime(430 + 210 * swell, now, .22);
      padGain.gain.setTargetAtTime(.014 + .007 * Math.sin(time * .31), now, .25);
      slideGain.gain.setTargetAtTime(moving ? .052 : 0, now, .055);
      if (time >= nextCricketAt) {
        triggerCricket(now);
        nextCricketAt = time + 3.2 + Math.random() * 4.5;
      }
      if (time >= nextOwlAt) {
        triggerOwl(now);
        nextOwlAt = time + 13.5 + Math.random() * 8.5;
      }
    }

    function voice({
      freq, endFreq = freq, length, volume, type = "sine",
      attack = .012, delay = 0, harmonic = 0, bus = toneBus,
    }) {
      if (!ready()) return;
      const start = context.currentTime + delay;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + length);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + attack);
      gain.gain.exponentialRampToValueAtTime(.0001, start + length);
      osc.connect(gain).connect(bus);
      osc.start(start);
      osc.stop(start + length + .02);
      if (harmonic > 0) {
        const over = context.createOscillator();
        const overGain = context.createGain();
        over.type = "sine";
        over.frequency.setValueAtTime(freq * 2, start);
        if (endFreq !== freq) over.frequency.exponentialRampToValueAtTime(endFreq * 2, start + length * .65);
        overGain.gain.setValueAtTime(.0001, start);
        overGain.gain.exponentialRampToValueAtTime(volume * harmonic, start + attack * .8);
        overGain.gain.exponentialRampToValueAtTime(.0001, start + length * .6);
        over.connect(overGain).connect(bus);
        over.start(start);
        over.stop(start + length * .65 + .02);
      }
    }

    function noiseBurst({ freq, q = 2.2, length = .05, volume = .03, delay = 0 }) {
      if (!ready() || !noiseBuffer) return;
      const start = context.currentTime + delay;
      const src = context.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = context.createGain();
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + .006);
      gain.gain.exponentialRampToValueAtTime(.0001, start + length);
      src.connect(filter).connect(gain).connect(master);
      src.start(start, Math.random() * 2.5, length + .01);
    }

    const shadowNotes = [587.33, 659.25, 739.99, 880.0];

    return {
      available: Boolean(Audio),
      setEnabled,
      ambience,
      meow,
      rail: () => {
        const jitter = .96 + Math.random() * .08;
        voice({ freq: 185 * jitter, endFreq: 148 * jitter, length: .065, volume: .022, type: "triangle", attack: .006, bus: master });
        noiseBurst({ freq: 920 * jitter, q: 3.2, length: .035, volume: .018 });
      },
      step: (onShadow) => {
        const jitter = .94 + Math.random() * .12;
        stepIndex = (stepIndex + 1) % shadowNotes.length;
        if (onShadow) {
          // Dreamy hushed shimmer tap on shadow bridges.
          noiseBurst({ freq: 1150 * jitter, q: 1.8, length: .042, volume: .014 });
          voice({ freq: shadowNotes[stepIndex] * jitter, length: .16, volume: .018, type: "sine", attack: .008, harmonic: .25 });
        } else {
          // Warm acoustic paw tap on night stone tiles.
          noiseBurst({ freq: 620 * jitter, q: 2.0, length: .034, volume: .028 });
          voice({ freq: 158 * jitter, endFreq: 96 * jitter, length: .058, volume: .026, type: "sine", attack: .004, bus: master });
        }
      },
      pause: () => {
        // Gentle marimba/kalimba two-note "stay" cue.
        voice({ freq: 587.33, length: .22, volume: .042, type: "triangle", attack: .007, harmonic: .3 });
        voice({ freq: 440.0, length: .34, volume: .038, type: "sine", attack: .009, delay: .075, harmonic: .22 });
      },
      aligned: () => {
        // Warm acoustic-harp / music-box lock-in chord (D5 - F#5 - A5 - D6).
        const chord = [587.33, 739.99, 880.0, 1174.66];
        chord.forEach((freq, i) => {
          voice({ freq, length: .46 + i * .08, volume: .036 - i * .004, type: "triangle", attack: .01, delay: i * .042, harmonic: .32 });
        });
      },
      warn: () => {
        // Soft alert double wooden pulse when paws step off support.
        voice({ freq: 392.0, endFreq: 370.0, length: .14, volume: .034, type: "triangle", attack: .006 });
        voice({ freq: 349.23, endFreq: 330.0, length: .16, volume: .026, type: "sine", attack: .008, delay: .08 });
      },
      fall: () => {
        // Expressive gentle descending sigh + soft air whoosh.
        voice({ freq: 329.63, endFreq: 196.0, length: .34, volume: .046, type: "triangle", attack: .01, harmonic: .2 });
        voice({ freq: 246.94, endFreq: 146.83, length: .42, volume: .034, type: "sine", attack: .015, delay: .09 });
        noiseBurst({ freq: 380, q: 1.2, length: .22, volume: .024, delay: .03 });
      },
      home: () => {
        // Lush warm homecoming music-box cadence (D major 9th) with soft bass root.
        voice({ freq: 146.83, length: 1.35, volume: .036, type: "sine", attack: .03 });
        voice({ freq: 220.0, length: 1.25, volume: .026, type: "sine", attack: .04, delay: .06 });
        const melody = [
          [587.33, .65, .044, .00],
          [739.99, .70, .040, .10],
          [880.00, .78, .042, .20],
          [1108.73, .82, .034, .31],
          [1174.66, 1.20, .044, .43],
        ];
        for (const [freq, length, volume, delay] of melody) {
          voice({ freq, length, volume, type: "triangle", attack: .012, delay, harmonic: .35 });
        }
      },
    };
  }

  globalThis.WarmWindowAudio = Object.freeze({ createAudio });
})();
