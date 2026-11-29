// Decode the selected recording on demand. Every track is embedded for offline play.
const Sound = (() => {
  const names = [
      "spring",
      "summer",
      "autumn",
      "winter",
      "newyear",
      "birthday",
      "halloween",
      "christmas",
      "rain",
      "transylvania",
      "letters",
      "digits",
      "garden",
      "library"
    ],
    keys = [67, 65, 60, 69, 62, 67, 58, 65, 62, 62, 70, 62, 67, 64];
  const titles = [
    "music.spring",
    "music.summer",
    "music.autumn",
    "music.winter",
    "music.newyear",
    "music.birthday",
    "music.halloween",
    "music.christmas",
    "music.rain",
    "music.castle",
    "music.letters",
    "music.lab",
    "music.garden",
    "music.library"
  ];
  let ac, master, music, effects, strings, bell, noise, thunderBuffer;
  const clips = new Map(),
    activeSamples = new Set(),
    voiceQueue = [];
  let speaking = false;
  let musicLevel = 1,
    effectsLevel = 1,
    primed = false,
    soft = false,
    hidden = document.hidden;
  let selected = "menu",
    season = 0,
    current = null,
    pending = "",
    fallback = null,
    fallbackKey = "";
  const buffers = new Map(),
    decodeFailed = new Set();
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
  function gate(bus, v, delay = 0.023) {
    if (!ac || !bus) return;
    const t = ac.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(v, t, delay);
  }
  function volume() {
    return hidden ? 0 : musicLevel * (soft ? 0.35 : 0.84) * (speaking ? 0.24 : 1);
  }
  function effectVolume() {
    return hidden ? 0 : effectsLevel * 0.8;
  }
  function context() {
    if (ac || (!musicLevel && !effectsLevel)) return;
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ac = new C();
      master = ac.createGain();
      master.gain.value = 0.91;
      const limiter = ac.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.knee.value = 8;
      limiter.ratio.value = 3;
      master.connect(limiter);
      limiter.connect(ac.destination);
      music = ac.createGain();
      effects = ac.createGain();
      music.gain.value = volume();
      effects.gain.value = effectVolume();
      music.connect(master);
      effects.connect(master);
      const wave = (harmonics) =>
        ac.createPeriodicWave(new Float32Array(harmonics.length), Float32Array.from(harmonics));
      strings = wave([0, 1, 0.26, 0.15, 0.07, 0.035, 0.02]);
      bell = wave([0, 1, 0.02, 0.3, 0.02, 0.08, 0.015, 0.025]);
      noise = ac.createBuffer(1, Math.ceil(ac.sampleRate * 0.42), ac.sampleRate);
      let seed = 19231;
      const channel = noise.getChannelData(0);
      for (let i = 0; i < channel.length; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        channel[i] = seed / 2147483648 - 1;
      }
    } catch (e) {
      ac = null;
    }
  }
  function fadeOut() {
    if (!current) return;
    const previous = current;
    current = null;
    gate(previous.level, 0.0001, 0.055);
    try {
      previous.source.stop(ac.currentTime + 0.35);
    } catch (e) {}
  }
  function victoryOffset() {
    return Math.max(0, run.t - run.garden.awakeAt);
  }
  function elementMusic() {
    if (!primed || !musicLevel || hidden) return;
    if (!fallback) fallback = new Audio();
    if (fallbackKey !== selected) {
      fallbackKey = selected;
      fallback.loop = selected !== "gardenWin";
      fallback.src = assetURL("music/" + selected);
    }
    fallback.volume = volume();
    if (!fallback.paused) return;
    if (selected === "gardenWin") {
      const offset = victoryOffset();
      if (Number.isFinite(fallback.duration) && offset >= fallback.duration - 0.015) return;
      fallback.currentTime = offset;
    }
    fallback.play().catch(() => {});
  }
  function load(key) {
    if (buffers.has(key)) return buffers.get(key);
    const promise = blobBytes(mediaFiles.get("music/" + key)).then((bytes) => ac.decodeAudioData(bytes));
    buffers.set(key, promise);
    if (buffers.size > 2) buffers.delete(buffers.keys().next().value);
    return promise;
  }
  function syncMusic() {
    if (!primed || !musicLevel || hidden) {
      if (fallback) fallback.pause();
      return;
    }
    if (!ac || decodeFailed.has(selected)) {
      fadeOut();
      elementMusic();
      return;
    }
    if (fallback && !fallback.paused) fallback.pause();
    if (current?.key === selected || pending === selected) return;
    const key = selected;
    pending = key;
    load(key)
      .then((buffer) => {
        if (pending === key) pending = "";
        if (key !== selected || !musicLevel || hidden || current?.key === key) return;
        fadeOut();
        const victory = key === "gardenWin",
          offset = victory ? victoryOffset() : 0;
        if (offset >= buffer.duration) return;
        const source = ac.createBufferSource(),
          level = ac.createGain();
        level.gain.value = victory ? 1 : 0.002;
        source.buffer = buffer;
        source.loop = !victory;
        source.connect(level);
        level.connect(music);
        source.start(0, offset);
        current = { key, source, level };
        if (!victory) gate(level, 1, 0.065);
        source.onended = () => {
          source.disconnect();
          level.disconnect();
        };
      })
      .catch(() => {
        if (pending === key) pending = "";
        buffers.delete(key);
        decodeFailed.add(key);
        if (key === selected) {
          fadeOut();
          elementMusic();
        }
      });
  }
  function apply() {
    gate(music, volume());
    gate(effects, effectVolume());
    if (fallback) fallback.volume = volume();
    if (!effectVolume()) interrupt();
    for (const clip of clips.values()) if (clip.element) clip.element.volume = effectVolume();
    syncMusic();
    warmSceneAudio();
  }
  function unlock() {
    primed = true;
    context();
    if (ac && ac.state !== "running" && (musicLevel || effectsLevel) && !hidden) {
      try {
        ac.resume()
          .then(syncMusic)
          .catch(() => {});
      } catch (e) {}
    }
    syncMusic();
    warmSceneAudio();
  }
  function scene(key, duck = false) {
    if (key !== selected) {
      interrupt();
      if (key === "gardenWin" || selected === "gardenWin") {
        fadeOut();
        if (fallback) fallback.pause();
      }
    }
    selected = key;
    soft = duck;
    apply();
    if (key === "garden" && ac && primed && musicLevel && !hidden && !decodeFailed.has("gardenWin")) {
      load("gardenWin").catch(() => {
        decodeFailed.add("gardenWin");
      });
    }
  }
  function note(midi, when, duration, gain, wave, pan = 0, attack = 0.012, glide = 0) {
    if (!ac || !effectsLevel || hidden || !wave) return;
    const osc = ac.createOscillator(),
      env = ac.createGain();
    osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(hz(midi), when);
    if (glide) osc.frequency.exponentialRampToValueAtTime(hz(midi + glide), when + duration * 0.75);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(gain, when + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    let out = env,
      sp = null;
    if (ac.createStereoPanner && pan) {
      sp = ac.createStereoPanner();
      sp.pan.value = pan;
      env.connect(sp);
      out = sp;
    }
    osc.connect(env);
    out.connect(effects);
    osc.start(when);
    osc.stop(when + duration + 0.025);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
      if (sp) sp.disconnect();
    };
  }
  function rustle(pan) {
    const t = ac.currentTime,
      src = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      env = ac.createGain();
    f.type = "bandpass";
    f.frequency.setValueAtTime(1150, t);
    f.frequency.exponentialRampToValueAtTime(460, t + 0.21);
    f.Q.value = 0.7;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.17, t + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.27);
    src.buffer = noise;
    src.connect(f);
    f.connect(env);
    env.connect(effects);
    src.start();
    src.onended = () => {
      src.disconnect();
      f.disconnect();
      env.disconnect();
    };
    note(45, t, 0.18, 0.11, strings, pan, 0.01, -3);
  }
  function thunder(pan) {
    if (!thunderBuffer) {
      const sr = ac.sampleRate;
      thunderBuffer = ac.createBuffer(1, Math.round(sr * 2.65), sr);
      const samples = thunderBuffer.getChannelData(0);
      let grain = 0,
        slow = 0;
      for (let i = 0; i < samples.length; i++) {
        const u = i / sr;
        grain += 0.045 * (Math.random() * 2 - 1 - grain);
        slow += 0.013 * (grain - slow);
        const envelope =
          (1 - Math.exp(-u * 14)) * Math.exp(-u * 1.75) * (0.62 + 0.38 * Math.sin(12 * u + 0.7) ** 2);
        samples[i] =
          Math.tanh(
            (slow * 6.5 +
              grain * 1.65 +
              0.11 * Math.sin(2 * Math.PI * (52 * u + 1.7 * (1 - Math.exp(-3 * u))))) *
              1.37
          ) * envelope;
      }
    }
    const src = ac.createBufferSource(),
      gain = ac.createGain();
    src.buffer = thunderBuffer;
    gain.gain.value = 0.56;
    src.connect(gain);
    let sp;
    if (ac.createStereoPanner) {
      sp = ac.createStereoPanner();
      sp.pan.value = pan;
      gain.connect(sp);
      sp.connect(effects);
    } else gain.connect(effects);
    src.onended = () => {
      src.disconnect();
      gain.disconnect();
      if (sp) sp.disconnect();
    };
    src.start();
  }
  function effectElement(clip) {
    if (!clip.element) {
      clip.element = new Audio(assetURL(clip.name));
      clip.element.preload = "auto";
    }
    return clip.element;
  }
  function warmClip(name) {
    if (!clips.has(name)) clips.set(name, { name, buffer: null, loading: null, element: null });
    const clip = clips.get(name);
    if (ac && !clip.loading) {
      clip.loading = blobBytes(mediaFiles.get(name))
        .then((bytes) => ac.decodeAudioData(bytes))
        .then((buffer) => {
          clip.buffer = buffer;
        })
        .catch(() => {
          effectElement(clip);
        });
    } else if (!ac) effectElement(clip);
    return clip;
  }
  const speechKey = (key) => language === "en" ? "en/" + key : key;
  function voiceKey(letter) {
    return language === "en" ? "voice/" + letter.toLowerCase() :
      "voice/" + String(alphabets.pl.indexOf(letter)).padStart(2, "0");
  }
  function warmSceneAudio() {
    if (!primed || !effectsLevel || hidden) return;
    if (selected === "transylvania") {
      warmClip("effects/castleQuake");
      warmClip("effects/castleThunder");
    } else if (selected === "letters") {
      for (const letter of alphabets[language]) warmClip(speechKey(voiceKey(letter)));
    } else if (selected === "digits") {
      for (let n = 0; n <= 9; n++) warmClip(speechKey("lab/number/" + n));
    } else if (selected === "library") {
      for (let n = 0; n <= 9; n++) warmClip(speechKey("library/digits/" + n));
    } else if (selected === "garden") {
      for (const name of [
        speechKey("garden/more"),
        speechKey("garden/less"),
        "effects/gardenFill",
        "effects/gardenPour",
        "effects/gardenSpill"
      ])
        warmClip(name);
    }
  }
  function prepareAddition(second, total) {
    if (!primed || hidden || !effectsLevel || selected !== "digits") return;
    warmClip(speechKey("lab/addend/" + second));
    warmClip(speechKey("lab/result/" + total));
  }
  function playSample(name, pan, onEnd, offset = 0) {
    const clip = warmClip(name);
    let source = null,
      panner = null,
      element = null,
      finished = false;
    function finish(notify = true) {
      if (finished) return;
      finished = true;
      activeSamples.delete(stop);
      if (source) {
        source.onended = null;
        source.disconnect();
        panner?.disconnect();
      }
      if (element) {
        element.onended = element.onerror = null;
      }
      if (notify && onEnd) onEnd();
    }
    function stop() {
      finish(false);
      if (source) {
        try {
          source.stop();
        } catch (e) {}
      }
      if (element) element.pause();
    }
    function playBuffer() {
      source = ac.createBufferSource();
      source.buffer = clip.buffer;
      if (pan && ac.createStereoPanner) {
        panner = ac.createStereoPanner();
        panner.pan.value = pan;
        source.connect(panner);
        panner.connect(effects);
      } else source.connect(effects);
      source.onended = () => finish();
      source.start(0, offset);
    }
    activeSamples.add(stop);
    if (clip.buffer && ac?.state === "running") {
      playBuffer();
      return;
    }
    element = effectElement(clip);
    element.muted = false;
    element.volume = effectVolume();
    function seek() {
      if (!finished && element)
        try {
          element.currentTime = offset;
        } catch (e) {}
    }
    if (offset && element.readyState === 0)
      element.addEventListener("loadedmetadata", seek, { once: true });
    else seek();
    element.onended = () => finish();
    element.onerror = () => finish();
    element.play().catch(async () => {
      if (finished) return;
      if (ac) {
        try {
          await Promise.all([clip.loading, ac.resume()]);
        } catch (e) {}
      }
      if (finished) return;
      if (clip.buffer && ac?.state === "running") {
        element.onended = element.onerror = null;
        element = null;
        playBuffer();
      } else finish();
    });
  }
  function setSpeaking(state) {
    speaking = state;
    document.getElementById("dialog")?.classList.toggle("narrating", state);
    gate(music, volume(), state ? 0.022 : 0.085);
    if (fallback) fallback.volume = volume();
  }
  function nextSpeech() {
    if (!voiceQueue.length) {
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const take = voiceQueue.shift();
    take.onStart?.();
    playSample(take.name, 0, nextSpeech);
  }
  function sayClip(stage, name, replay, onStart) {
    if (!primed || hidden || !effectsLevel || selected !== stage) return false;
    if (replay && speaking) return true;
    voiceQueue.push({ name: speechKey(name), onStart });
    if (!speaking) nextSpeech();
    return true;
  }
  function sayLetter(i, replay = false, onStart) {
    return sayClip("letters", voiceKey(i), replay, onStart);
  }
  function sayNumber(value) {
    return sayClip("digits", "lab/number/" + value, false);
  }
  function sayLibraryDigit(value) {
    return sayClip("library", "library/digits/" + value, false);
  }
  function sayAddend(second) {
    return sayClip("digits", "lab/addend/" + second, false);
  }
  function sayResult(total, onStart) {
    return sayClip("digits", "lab/result/" + total, false, onStart);
  }
  const recentLibraryClips = [];
  function libraryLine(line) {
    const name = "library/" + line;
    const key = speechKey(name);
    const index = recentLibraryClips.indexOf(key);
    if (index >= 0) recentLibraryClips.splice(index, 1);
    recentLibraryClips.push(key);
    if (recentLibraryClips.length > 6) clips.delete(recentLibraryClips.shift());
    return sayClip("library", name, false);
  }
  function gardenQuestion(kind, replay = false) {
    return sayClip("garden", "garden/" + kind, replay);
  }
  function interrupt() {
    voiceQueue.length = 0;
    for (const stop of activeSamples) stop();
    if (speaking) setSpeaking(false);
  }
  function fx(type, value = 0, pan = 0) {
    if (type === "gardenFill" || type === "gardenPour" || type === "gardenSpill") {
      if (primed && !hidden && effectsLevel) playSample("effects/" + type, pan, null);
      return;
    }
    if (type === "castleThunder" || type === "quake") {
      if (primed && !hidden && effectsLevel)
        playSample(
          type === "quake" ? "effects/castleQuake" : "effects/castleThunder",
          pan,
          null,
          type === "quake" ? value : 0
        );
      return;
    }
    if (!ac || !effectsLevel || hidden || ac.state !== "running") return;
    const t = ac.currentTime + 0.008,
      k = keys[season];
    if (type === "thunder") {
      thunder(pan);
      return;
    }
    if (type === "cap") {
      const pitch = k + 12 + [0, 3, 7, 11, 7, 3][(value - 1) % 6];
      note(pitch, t, 0.21, 0.12, bell, pan);
      note(pitch + 12, t + 0.045, 0.14, 0.042, bell, pan);
      return;
    }
    if (type === "leaf") {
      rustle(pan);
      return;
    }
    if (type === "empty") {
      rustle(pan);
      note(k + 12, t + 0.055, 0.21, 0.1, bell, pan, 0.012, 3);
      return;
    }
    if (type === "miss") {
      rustle(pan);
      return;
    }
    if (type === "catch") {
      const n = k + 12 + [0, 2, 4, 7, 9][Math.max(0, value - 1) % 5];
      note(n, t, 0.28, 0.2, bell, pan);
      note(n + 7, t + 0.065, 0.27, 0.095, strings, pan);
      return;
    }
    if (type === "freeze") {
      note(k + 24, t, 0.6, 0.19, bell, pan, 0.006, -10);
      note(k + 19, t + 0.06, 0.57, 0.1, bell, pan, 0.01, -7);
      return;
    }
    if (type === "mushroom") {
      [0, 4, 7, 9, 7].forEach((v, i) =>
        note(k + 7 + v, t + i * 0.105, 0.23, 0.12, strings, pan, 0.013, i % 2 ? -3 : 3)
      );
      return;
    }
    if (type === "launch") {
      note(k + 2, t, 0.52, 0.105, strings, pan, 0.032, 20);
      note(k + 14, t + 0.24, 0.29, 0.06, bell, pan, 0.022, 9);
      return;
    }
    if (type === "pop") {
      rustle(pan);
      note(54, t, 0.46, 0.25, strings, pan, 0.014, -18);
      note(69, t + 0.05, 0.19, 0.08, bell, pan, 0.012, -7);
      return;
    }
    if (type === "sparkle") {
      rustle(pan);
      [14, 19, 23, 26].forEach((d, i) => note(k + d, t + i * 0.057, 0.28, 0.072, bell, pan));
      return;
    }
    if (type === "jump") {
      note(k - 4, t, 0.21, 0.105, strings, pan, 0.013, 10);
      return;
    }
    if (type === "queasy") {
      [0, -3, -7].forEach((d, i) => note(k + d, t + i * 0.16, 0.32, 0.095, strings, pan, 0.022, -5));
      return;
    }
    const tunes = {
      gold: [12, 16, 19, 24],
      magic: [7, 12, 16, 21],
      win: [0, 4, 7, 12, 9, 12, 16],
      start: [0, 7, 12],
      tap: [9, 12],
      thaw: [7, 12, 19],
      pinata: [7, 16, 12, 19],
      candy: [16, 21],
      spider: [7, 10],
      star: [12, 16, 19, 24, 28],
      tear: [12, 9, 5]
    };
    if (tunes[type])
      tunes[type].forEach((n, i) =>
        note(
          k + n,
          t + i * (type === "win" ? 0.115 : 0.075),
          type === "win" ? 0.64 : 0.34,
          i === 0 ? 0.13 : 0.12,
          bell,
          pan
        )
      );
  }
  return {
    unlock,
    fx,
    sayLetter,
    sayNumber,
    sayLibraryDigit,
    sayAddend,
    sayResult,
    prepareAddition,
    warmSceneAudio,
    gardenQuestion,
    libraryLine,
    isSpeaking: () => speaking,
    interrupt,
    title(i) {
      return t(titles[i]);
    },
    play(i) {
      season = i;
      scene(names[i]);
    },
    home() {
      scene("menu");
    },
    quiet() {
      soft = true;
      apply();
    },
    gardenVictory() {
      scene("gardenWin");
    },
    gardenRest() {
      scene("garden", true);
    },
    configure(m, e) {
      const unmuted = e > 0 && !effectsLevel;
      musicLevel = m;
      effectsLevel = e;
      apply();
      if (unmuted) resumeQuakeSound();
    },
    hasStarted() {
      return primed;
    },
    setHidden(v) {
      hidden = v;
      apply();
    }
  };
})();
