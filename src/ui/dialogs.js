function hideDialog() {
  $("scrim").hidden = true;
  $("app").inert = false;
  dialogName = "";
  orchardApp.dialogClosed();
}
function dialog(title, icon, content, actions, closable, onClose) {
  const box = $("dialog");
  box.classList.toggle("garden-question", dialogName === "gardenQuiz");
  box.classList.toggle("library-page", dialogName === "libraryQuiz" || dialogName === "libraryFeedback");
  box.classList.toggle("garden-summary", dialogName === "result" && !!run?.garden);
  box.innerHTML =
    '<span class="dlgicon">' +
    Art.markup(icon) +
    '</span><h2 id="dlgtitle">' +
    title +
    "</h2>" +
    content +
    '<div class="dialogactions"></div>';
  if (closable) {
    const x = document.createElement("button");
    x.type = "button";
    x.className = "iconbutton";
    x.setAttribute("aria-label", t("button.close"));
    x.innerHTML = Art.markup("close");
    x.addEventListener("click", onClose);
    box.appendChild(x);
  }
  const buttons = box.querySelector(".dialogactions");
  actions.forEach(([label, kind, cb, stamp]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn " + kind;
    b.innerHTML = (stamp ? Art.markup(stamp) : "") + "<span>" + label + "</span>";
    b.addEventListener("click", cb);
    buttons.appendChild(b);
  });
  $("scrim").hidden = false;
  $("app").inert = true;
  buttons.firstElementChild?.focus({ preventScroll: true });
}
function helpRow(icon, title, text) {
  return (
    '<div class="dlgrow">' +
    Art.markup(icon) +
    "<div><strong>" +
    title +
    "</strong><p>" +
    text +
    "</p></div></div>"
  );
}
function closeHelp() {
  if (helpOrigin === "pause") {
    pauseDialog();
    return;
  }
  hideDialog();
  $("help").focus({ preventScroll: true });
}
function openHelp(origin) {
  helpOrigin = origin;
  dialogName = "help";
  primeAudio();
  const level = origin === "pause" ? run.level : chosen;
  const guides = {
    13: [
      ["basket", t("library.helpCatch"), t("library.helpCatchText", { count: libraryMaxHearts })],
      ["digit7", t("library.helpSolve"), t("library.helpSolveText")],
      ["book", t("library.helpFact"), t("library.helpFactText")]
    ],
    12: [
      [
        "waterCan",
        t("help.water.title"),
        t("help.water.body")
      ],
      [
        "apple",
        t("help.boxes.title"),
        t("help.boxes.body")
      ],
      [
        "gardenSapling",
        t("help.grow.title"),
        t("help.grow.body")
      ]
    ],
    3: [
      [
        "ice",
        t("help.ice.title"),
        t("help.ice.body")
      ],
      [
        "icicle",
        t("help.icicle.title"),
        t("help.icicle.body")
      ],
      [
        "bluecap",
        t("help.blue.title"),
        t("help.blue.body")
      ]
    ],
    4: [
      [
        "rocket",
        t("help.fireworks.title"),
        t("help.fireworks.body")
      ],
      [
        "bomb",
        t("help.bombs.title"),
        t("help.bombs.body")
      ]
    ],
    5: [
      ["gift", t("help.presents.title"), t("help.presents.body")],
      [
        "pinata",
        t("help.pinata.title"),
        t("help.pinata.body")
      ],
      [
        "candy",
        t("help.sweets.title"),
        t("help.sweets.body")
      ]
    ],
    6: [
      ["pumpkin", t("help.pumpkins.title"), t("help.pumpkins.body")],
      [
        "spider",
        t("help.spiders.title"),
        t("help.spiders.body")
      ]
    ],
    7: [
      ["bauble", t("help.baubles.title"), t("help.baubles.body")],
      [
        "wishstar",
        t("help.star.title"),
        t("help.star.body")
      ]
    ],
    8: [
      [
        "walnut",
        t("help.walnuts.title"),
        t("help.walnuts.body")
      ],
      [
        "leafAmber",
        t("help.leaves.title"),
        t("help.leaves.body")
      ],
      [
        "basket",
        t("help.jump.title"),
        t("help.jump.body")
      ]
    ],
    11: [
      [
        "digit7",
        t("help.digits.title"),
        t("help.digits.body")
      ],
      [
        "basket",
        t("help.math.title"),
        t("help.math.body")
      ],
      [
        "sound",
        t("help.narrator.title"),
        t("help.labVoice") + ' <a href="' + assetURL("lab/source") +
          '" download="Polish_number_recordings_and_licences.zip">' + t("help.polishSources") + '</a>.'
      ]
    ],
    10: [
      [
        "lit00",
        t("help.alphabet.title"),
        t("help.alphabet.body")
      ],
      [
        "sound",
        t("help.listen.title"),
        t("help.listen.body")
      ]
    ],
    9: [
      [
        "capViolet",
        t("help.castle.title"),
        t("help.castle.body")
      ],
      [
        "capAmber",
        t("help.wave.title"),
        t("help.wave.body")
      ],
      [
        "basket",
        t("help.streak.title"),
        t("help.streak.body")
      ]
    ]
  };
  const regular = [
    ["basket", t("help.basket.title"), t("help.basket.body")],
    [
      "heart",
      t("help.face.title"),
      t("help.face.body")
    ],
    [
      "gold",
      t("help.magic.title"),
      t("help.magic.body")
    ]
  ];
  const rows =
    (level === 13 ? "" : helpRow(
      "arrows",
      t("help.move.title"),
      t("help.move.body")
    )) + (guides[level] || regular).map((row) => helpRow(...row)).join("");
  const letterCredits =
    level === 10 && language === "pl"
      ? '<details class="tunecredit"><summary>Nagrania samogłosek</summary><p>Polskie <a href="https://commons.wikimedia.org/wiki/File:Pl-o.ogg" target="_blank" rel="noopener">O</a> oraz <a href="https://commons.wikimedia.org/wiki/File:Pl-u.ogg" target="_blank" rel="noopener">U i Ó</a> czyta Equadus (2010). Skrócono ciszę, zwolniono tempo i wyrównano głośność. <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>.</p></details>'
      : level === 10 ? '<p class="tunecredit">' + t("help.englishLetters") + "</p>" : "";
  const libraryCredits = level === 13
    ? '<details class="tunecredit"><summary>' + t("library.voiceTitle") + "</summary><p>" +
      t("library.voiceCredits") + ' <a href="https://www.openslr.org/83/" target="_blank" rel="noopener">OpenSLR 83</a> · ' +
      '<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</p></details>'
    : "";
  dialog(
    t("button.help"),
    level === 13 ? "libraryPortrait" : "book",
    rows + letterCredits + libraryCredits,
    [[t("button.gotIt"), "primary", closeHelp]],
    true,
    closeHelp
  );
}
function setRoundLabels(index) {
  $("goalLabel").textContent = chapters[index].label || t("hud.basket");
  $("moodLabel").textContent = run.library ? t("library.hearts") : run.garden ? t("hud.can") : t("hud.mood");
  canvas.setAttribute(
    "aria-label",
    run.garden
      ? t("canvas.garden")
      : run.library ? t("library.canvas") : t("canvas.orchard")
  );
  $("pointsLabel").textContent = chapters[index].duration ? t("hud.time") : t("hud.points");
  $("levelname").textContent = t("hud.board", { number: index + 1, total: chapters.length });
  $("seasonname").textContent = chapters[index].name;
}
async function startGame(index) {
  if (mode === "loading") return;
  phoneView.onStart();
  primeAudio();
  hideDialog();
  mode = "loading";
  $("start").disabled = true;
  await imagesReady;
  $("start").disabled = false;
  if (assetFailure) {
    mode = "menu";
    dialogName = "error";
    dialog(
      t("error.artTitle"),
      "acorn",
      "<p>" + t("error.artBody") + "</p>",
      [[t("button.back"), "primary", backHome]],
      false
    );
    return;
  }
  Sound.interrupt();
  chosen = index;
  progress.chosen = index;
  saveProgress();
  renderMenu();
  makeRound(index);
  $("home").hidden = true;
  $("game").hidden = false;
  document.body.classList.add("playing");
  $("jumptools").hidden = index !== 5 && index !== 8;
  $("game").classList.toggle("garden-stage", !!run.garden);
  Art.assign($("goalIcon"), run.library ? "book" : run.garden ? "waterCan" : "basket");
  $("points").classList.remove("lastseconds");
  $("game").classList.toggle("jumpstage", index === 5 || index === 8);
  $("sweets").hidden = index !== 5;
  $("rainmeter").hidden = index !== 8;
  $("jumptools").classList.toggle("rain", index === 8);
  if (index !== 8) $("jumptools").classList.remove("clogged");
  fitWorld();
  setRoundLabels(index);
  Art.assign($("seasonicon"), chapters[index].icon);
  refreshHUD();
  mode = "playing";
  Sound.play(index);
  Sound.fx("start");
  showToast(chapters[index].intro, index === 3 ? "ice" : chapters[index].icon, 2.05);
  window.scrollTo(0, 0);
  $("screenContent").scrollTop = 0;
  canvas.focus({ preventScroll: true });
  drawScene();
  startFrames();
}
function backHome() {
  hideDialog();
  stopFrames();
  setStagePose(null);
  Sound.home();
  held.clear();
  player.target = null;
  mode = "menu";
  $("toast").hidden = true;
  $("home").hidden = false;
  $("game").hidden = true;
  document.body.classList.remove("playing");
  renderMenu();
  window.scrollTo(0, 0);
  $("screenContent").scrollTop = 0;
  $("start").focus({ preventScroll: true });
}
function pauseDialog() {
  dialogName = "pause";
  const stats = run.transylvania
    ? mushroomCount(run.caught) + " · " + t("hud.leftTime", { time: clockText(remainingSeconds()) })
    : run.library
      ? t("library.pauseStats", { puzzles: run.caught, hearts: run.library.hearts, max: libraryMaxHearts })
      : (chapters[run.level].label || t("hud.basket")) + " " + run.caught + " / " + run.goal;
  dialog(
    t("pause.title"),
    "pause",
    "<p>" +
      chapters[run.level].name +
      " · " +
      stats +
      '</p><p class="tunecredit">♫ ' +
      Sound.title(run.level) +
      "</p>",
    [
      [t("button.resume"), "primary", resume, "play"],
      [t("audio.volume"), "secondary", openVolume, "mixer"],
      [t("button.help"), "secondary", () => openHelp("pause"), "book"],
      [t("button.boards"), "quiet", backHome]
    ],
    true,
    resume
  );
  const picker = document.querySelector(".topbar .language-picker").cloneNode(true);
  $("dialog").querySelector(".dialogactions").appendChild(picker);
  syncLanguagePickers();
}
function pauseGame() {
  if (
    mode !== "playing" &&
    mode !== "gardenQuiz" && mode !== "libraryQuiz" && mode !== "libraryFeedback" &&
    !(mode === "celebrate" && (run.digits || run.garden))
  )
    return;
  run.resumeMode = mode;
  if (run.digits) run.digits.resumeSpeech = Sound.isSpeaking();
  if (run.library && mode === "playing" && fruits[0] && Sound.isSpeaking()) {
    fruits[0].spokenLanguage = null;
  }
  mode = "paused";
  stopFrames();
  Sound.interrupt();
  held.clear();
  player.target = null;
  if (run.garden && run.resumeMode === "celebrate") Sound.gardenRest();
  else Sound.quiet();
  pauseDialog();
}
function resume() {
  if (mode !== "paused") return;
  hideDialog();
  held.clear();
  player.target = null;
  mode = run.resumeMode;
  primeAudio();
  if (mode === "celebrate" && run.garden) Sound.gardenVictory();
  else Sound.play(run.level);
  resumeQuakeSound();
  if (mode === "libraryQuiz" || mode === "libraryFeedback") {
    showLibraryPage();
    return;
  }
  if (mode === "gardenQuiz") {
    showGardenQuestion();
    return;
  }
  if (run.digits) {
    if (mode === "celebrate") Sound.quiet();
    resumeLabSpeech();
  }
  finishCompleteAlphabet();
  canvas.focus({ preventScroll: true });
  startFrames();
}
function resultDialog() {
  stopFrames();
  dialogName = "result";
  const c = chapters[run.level],
    all = progress.done.every(Boolean);
  const firstAll = all && !run.alreadyAll;
  if (run.library) {
    libraryResults(firstAll);
    return;
  }
  if (run.garden) {
    Sound.gardenRest();
    const completion = firstAll ? "<p>" + t("outro.allCheer") + "</p>" : "";
    const score = (label, count) =>
      "<div><span>" + label + "</span><strong>" + count + "</strong></div>";
    const counts =
      '<div class="summaryscore">' +
      score(t("summary.correct"), run.caught) +
      score(t("summary.wrong"), run.garden.mistakes) +
      "</div>";
    dialog(
      t("garden.awake"),
      "wreath",
      completion + counts + '<p class="garden-return">' + t("garden.return") + "</p>",
      [
        [t("button.menu"), "primary", backHome],
        [t("button.replay"), "secondary", () => startGame(run.level), "play"]
      ],
      false
    );
    return;
  }
  const titles = [
    t("result.full"),
    t("result.full"),
    t("result.full"),
    t("result.full"),
    t("result.show"),
    t("result.birthday"),
    t("result.halloween"),
    t("result.christmas")
  ];
  const endings = [
    t("outro.spring"),
    t("outro.summer"),
    t("outro.autumn"),
    t("outro.winter"),
    t("outro.newyear"),
    t("outro.birthday"),
    t("outro.halloween"),
    t("outro.christmas")
  ];
  const title = firstAll
    ? t("result.all")
    : run.digits
      ? t("result.sums")
      : run.letters
        ? t("result.alphabet")
        : run.transylvania
          ? t("result.midnight")
          : run.level === 8
            ? t("result.rain")
            : titles[run.level];
  let lead = firstAll
    ? t("outro.all")
    : run.digits
      ? t("outro.sums")
      : run.letters
        ? t("outro.alphabet")
        : run.level === 8
          ? t("outro.rain")
          : endings[run.level];
  if (run.transylvania)
    lead =
      (firstAll ? lead + " " : "") +
      t("outro.time") + " " +
      (run.caught > run.prevBest ? t("result.record") : t("outro.midnight"));
  const left = run.transylvania ? t("summary.mushrooms") : t("hud.points"),
    right = run.transylvania ? t("summary.best") : t("summary.streak");
  const best = run.transylvania ? progress.best[run.level] : run.longest;
  const content =
    "<p>" +
    lead +
    '</p><div class="summaryscore"><div><span class="micro">' +
    left +
    "</span><strong>" +
    run.score +
    '</strong></div><div><span class="micro">' +
    right +
    "</span><strong>" +
    best +
    "</strong></div></div>";
  const next = run.level + 1;
  const actions =
    next < chapters.length
      ? [
          [t("button.next", { name: chapters[next].name }), "primary", () => startGame(next), "play"],
          [t("button.replay"), "secondary", () => startGame(run.level)],
          [t("button.boards"), "quiet", backHome]
        ]
      : [
          [t("button.orchard"), "primary", backHome],
          [t("button.replay"), "secondary", () => startGame(run.level)]
        ];
  dialog(title, firstAll ? "wreath" : c.icon, content, actions, false);
}
