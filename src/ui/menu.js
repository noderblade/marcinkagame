function renderMenu() {
  $("collection").textContent =
    t("menu.completed", { count: progress.done.filter(Boolean).length, total: chapters.length });
  const cards = chapters.map((s, i) => {
    const picked = chosen === i;
    let detail = s.goalText || t("menu.fruitGoal", { count: s.goal });
    if (progress.done[i] || (i === 13 && progress.best[i] > 0))
      detail = s.duration
        ? t("menu.timedRecord", { count: mushroomCount(progress.best[i]) })
        : t("menu.record", { count: progress.best[i] });
    const label =
      '<span class="seasonicon">' +
      Art.markup(s.icon) +
      '</span><span class="cardtext"><strong>' +
      s.name +
      "</strong><small>" +
      detail +
      "</small></span>";
    return (
      '<button type="button" class="card" data-index="' +
      i +
      '" aria-pressed="' +
      picked +
      '" aria-label="' +
      s.name +
      ", " +
      detail +
      '"><img class="cardscene" src="' +
      Art.url("preview" + i) +
      '" alt="" width="720" height="282"><span class="cardfoot">' +
      label +
      '</span><i class="pickmark" aria-hidden="true"></i></button>'
    );
  });
  $("boardgrid").innerHTML = cards.join("");
  $("start").setAttribute("aria-label", t("menu.playBoard", { name: chapters[chosen].name }));
  $("playChoice").textContent = t("menu.playBoard", { name: chapters[chosen].name });
}
function soundLabel() {
  const effect = !progress.muted && progress.effectsOn;
  const melody = !progress.muted && progress.musicOn && Sound.hasStarted();
  function label(id, on, title, icon) {
    $(id).title = title;
    $(id).setAttribute("aria-label", title);
    $(id).setAttribute("aria-pressed", String(on));
    $(id).classList.toggle("audio-off", !on);
    Art.assign($(id + "icon"), icon);
  }
  label(
    "sound",
    effect,
    effect ? t("audio.effectsOff") : t("audio.effectsOn"),
    effect ? "sound" : "mute"
  );
  label(
    "music",
    melody,
    melody ? t("audio.musicOff") : t("audio.musicOn"),
    melody || (!Sound.hasStarted() && progress.musicOn && !progress.muted) ? "music" : "musicOff"
  );
  $("musicword").textContent = melody ? t("audio.music") : t("audio.enableMusic");
}
function primeAudio() {
  const first = !Sound.hasStarted();
  Sound.unlock();
  if (first) soundLabel();
}
function audioPercent(channel) {
  return !progress.muted && progress[channel + "On"] ? progress[channel + "Volume"] : 0;
}
function applyLevels() {
  Sound.configure(audioPercent("music") / 100, audioPercent("effects") / 100);
  if (dialogName === "volume") {
    for (const channel of ["music", "effects"]) {
      const value = audioPercent(channel),
        slider = $(channel + "Range");
      slider.value = value;
      slider.setAttribute("aria-valuetext", value + "%");
      $(channel + "Percent").textContent = value + "%";
    }
  }
}
function changeAudio(group) {
  if (group === "all") {
    if (progress.muted || (!progress.musicOn && !progress.effectsOn)) {
      progress.muted = false;
      if (!progress.musicOn && !progress.effectsOn) {
        progress.musicOn = true;
        progress.effectsOn = true;
      }
    } else progress.muted = true;
  } else if (progress.muted) {
    progress.muted = false;
    progress.musicOn = group === "musicOn";
    progress.effectsOn = group === "effectsOn";
  } else if (group === "musicOn" && !Sound.hasStarted()) {
    progress.musicOn = true;
  } else progress[group] = !progress[group];
  applyLevels();
  primeAudio();
  soundLabel();
  saveProgress();
  if (group === "effectsOn" && progress.effectsOn) Sound.fx("tap");
}
function closeVolume() {
  if (mode === "paused") {
    Sound.quiet();
    pauseDialog();
    return;
  }
  hideDialog();
  $("mixer").focus({ preventScroll: true });
}
function openVolume() {
  pauseGame();
  primeAudio();
  dialogName = "volume";
  if (mode === "paused") Sound.play(run.level);
  const rows = [
    ["music", t("audio.music")],
    ["effects", t("audio.effectsVoices")]
  ]
    .map(
      ([channel, label]) =>
        '<div class="volume-row"><label for="' +
        channel +
        'Range">' +
        label +
        '</label><output id="' +
        channel +
        'Percent" for="' +
        channel +
        'Range"></output>' +
        '<input type="range" id="' +
        channel +
        'Range" data-channel="' +
        channel +
        '" min="0" max="100" step="1"></div>'
    )
    .join("");
  dialog(
    t("audio.volume"),
    "mixer",
    '<div class="volume-rows">' + rows + "</div>",
    [[mode === "paused" ? t("button.backPause") : t("button.done"), "primary", closeVolume]],
    true,
    closeVolume
  );
  applyLevels();
  $("musicRange").focus({ preventScroll: true });
}
function changeVolume(e) {
  const slider = e.target,
    channel = slider.dataset.channel;
  if (dialogName !== "volume" || (channel !== "music" && channel !== "effects")) return;
  const value = Number(slider.value);
  if (value > 0) {
    if (progress.muted) {
      progress.muted = false;
      progress.musicOn = false;
      progress.effectsOn = false;
    }
    progress[channel + "Volume"] = value;
  }
  progress[channel + "On"] = value > 0;
  applyLevels();
  primeAudio();
  soundLabel();
  saveProgress();
}
function showToast(message, icon, duration) {
  $("toast").innerHTML = Art.markup(icon) + "<span>" + message + "</span>";
  $("toast").hidden = false;
  toastEnds = run.t + duration;
  $("live").textContent = message;
}
function refreshHUD() {
  if (!run) return;
  const c = chapters[run.level],
    timed = !!c.duration;
  if (timed) {
    const seconds = remainingSeconds(),
      time = clockText(seconds);
    if ($("points").textContent !== time) $("points").textContent = time;
    $("points").classList.toggle("lastseconds", seconds <= 10);
  }
  const key = [run.level, run.caught, run.score, run.mood, run.library?.hearts, run.garden?.phase].join("|");
  if (key !== uiStamp) {
    $("collected").textContent = run.goal == null ? run.caught : run.caught + " / " + run.goal;
    if (!timed) $("points").textContent = run.score;
    if (run.garden) {
      const level = gardenWaterLabel();
      $("hearts").textContent = level;
      $("hearts").setAttribute("aria-label", t("hud.canState", { state: level }));
    } else {
      const count = run.library ? run.library.hearts * 2 : Math.round(run.mood * 10);
      $("hearts").innerHTML = Array.from({ length: run.library ? libraryMaxHearts : 5 }, (_, i) =>
        Art.markup(count >= i * 2 + 2 ? "heart" : count === i * 2 + 1 ? "halfheart" : "emptyheart")
      ).join("");
      const label = run.library ? t("library.heartsLeft", { count: run.library.hearts, max: libraryMaxHearts }) :
        t("hud.moodScore", { count });
      $("hearts").setAttribute("aria-label", label);
    }
    uiStamp = key;
  }
  const seconds = Math.ceil(run.magic),
    ice = Math.max(0, Math.ceil(run.frozenUntil - run.clock));
  if (run.level === 5) {
    const candyText =
      run.sick > run.t
        ? t("hud.noSweets")
        : t("hud.sweets", { count: run.candyTimes.length, max: candyLimit });
    if ($("sweets").textContent !== candyText) $("sweets").textContent = candyText;
  }
  if (run.storm) {
    const count = run.storm.leaves.length,
      clogged = count === leafCapacity;
    const status = (clogged ? t("hud.full") : t("object.leaves")) + " " + count + "/" + leafCapacity;
    if ($("leafstatus").textContent !== status) {
      $("leafstatus").textContent = status;
      Array.from($("leafmeter").children).forEach((leaf, i) =>
        leaf.classList.toggle("filled", i < count)
      );
      $("jumptools").classList.toggle("clogged", clogged);
    }
  }
  const hint = ice
    ? t("hud.thaw", { seconds: ice })
    : seconds
      ? t("hud.magic", { seconds })
      : run.garden
        ? gardenHint()
        : run.digits
          ? labHint()
          : run.library && run.library.first !== null
            ? t("library.second", { digit: run.library.first })
            : c.hint;
  if (hintStamp !== hint) {
    const showKey = run.level === 3 && !ice && !seconds;
    $("trail").hidden = showKey;
    $("winterkey").hidden = !showKey;
    $("seasonhint").textContent = hint;
    Art.assign($("seasonhinticon"), ice ? "icicle" : seconds ? "spark" : c.icon);
    hintStamp = hint;
  }
}
