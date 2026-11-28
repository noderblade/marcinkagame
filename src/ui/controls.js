async function toggleFull() {
  try {
    if (gameDisplay.element()) await gameDisplay.leave();
    else if (!gameDisplay.full() && gameDisplay.available()) await gameDisplay.enter();
  } catch (e) {
    $("live").textContent = t("screen.kept");
  }
}
function syncFullButton() {
  const button = $("full"),
    on = Boolean(gameDisplay.element());
  button.hidden = !gameDisplay.available() || (gameDisplay.full() && !on);
  button.setAttribute("aria-label", on ? t("screen.exit") : t("screen.full"));
  button.title = on ? t("screen.exitKey") : t("screen.fullKey");
  Art.assign(button.querySelector("img"), on ? "shrink" : "full");
}
function handleDialogKey(e) {
  if ((dialogName === "libraryQuiz" || dialogName === "libraryFeedback") && libraryDialogKey(e)) return;
  if (dialogName === "gardenQuiz" && gardenDialogKey(e)) return;
  if (e.key === "Tab") {
    const buttons = Array.from(
      $("dialog").querySelectorAll("button:not([disabled]),input:not([disabled]),select:not([disabled]),summary,a[href]")
    );
    if (!buttons.length) return;
    if (e.shiftKey && document.activeElement === buttons[0]) {
      e.preventDefault();
      buttons[buttons.length - 1].focus();
    }
    if (!e.shiftKey && document.activeElement === buttons[buttons.length - 1]) {
      e.preventDefault();
      buttons[0].focus();
    }
  }
  if (e.key === "Escape") {
    e.preventDefault();
    if (dialogName === "help") closeHelp();
    else if (dialogName === "volume") closeVolume();
    else if (dialogName === "pause") resume();
    else if (dialogName === "install") {
      hideDialog();
      $("installapp").focus();
    } else if (dialogName === "result" || dialogName === "error") backHome();
  } else if (dialogName === "pause" && e.code === "KeyP" && !e.repeat) {
    e.preventDefault();
    resume();
  }
}
$("boards").addEventListener("click", (e) => {
  const card = e.target.closest("button[data-index]");
  if (!card) return;
  chosen = Number(card.dataset.index);
  progress.chosen = chosen;
  saveProgress();
  renderMenu();
  $("boards")
    .querySelector('[data-index="' + chosen + '"]')
    .focus({ preventScroll: true });
  $("live").textContent = t("menu.selected", { name: chapters[chosen].name });
  primeAudio();
  Sound.play(chosen);
  Sound.fx("tap");
});
$("start").addEventListener("click", () => startGame(chosen));
$("startChoice").addEventListener("click", () => startGame(chosen));
$("jump").addEventListener("click", () => {
  startJump();
  canvas.focus({ preventScroll: true });
});
$("help").addEventListener("click", () => openHelp("menu"));
$("pause").addEventListener("click", pauseGame);
$("sound").addEventListener("click", () => changeAudio("effectsOn"));
$("music").addEventListener("click", () => changeAudio("musicOn"));
$("full").addEventListener("click", toggleFull);
$("mixer").addEventListener("click", openVolume);
$("dialog").addEventListener("input", changeVolume);
$("dialog").addEventListener("change", (e) => {
  if (dialogName === "volume" && e.target.dataset.channel === "effects" && audioPercent("effects"))
    Sound.fx("tap");
});
document.addEventListener(
  "click",
  (e) => {
    if (uiReady && !e.target.closest("#music,#sound") && !Sound.hasStarted()) primeAudio();
  },
  true
);
document.addEventListener("fullscreenchange", syncFullButton);
document.addEventListener("webkitfullscreenchange", syncFullButton);
gameDisplay.fullMode.addEventListener?.("change", syncFullButton);
window.addEventListener("keydown", (e) => {
  if (e.target.closest?.(".language-select")) return;
  if (!uiReady || e.altKey || e.metaKey || e.ctrlKey) return;
  if ((e.code === "KeyM" || e.code === "KeyN") && !e.repeat) {
    e.preventDefault();
    changeAudio(e.code === "KeyM" ? "all" : "musicOn");
    return;
  }
  if (!Sound.hasStarted() && e.code !== "Tab" && !e.repeat && !e.target.closest?.("#music,#sound"))
    primeAudio();
  if (dialogName) {
    handleDialogKey(e);
    return;
  }
  if (e.code === "KeyF" && !e.repeat) {
    e.preventDefault();
    toggleFull();
    return;
  }
  if (
    (e.key === "Escape" || e.code === "KeyP") &&
    !e.repeat &&
    (mode === "playing" || (mode === "celebrate" && (run.digits || run.garden)))
  ) {
    e.preventDefault();
    pauseGame();
    return;
  }
  if (mode !== "playing") return;
  if (["ArrowLeft", "ArrowRight", "KeyA", "KeyD"].includes(e.code)) {
    e.preventDefault();
    if (!run.frozenUntil && !run.knock) {
      held.add(e.code);
      player.target = null;
      run.pinataJump = false;
    }
  } else if (run.letters && e.code === "KeyR" && !e.repeat) {
    e.preventDefault();
    repeatLastLetter();
  } else if ((run.level === 5 || run.storm) && ["Space", "ArrowUp", "KeyW"].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat) startJump();
  }
});
window.addEventListener("keyup", (e) => held.delete(e.code));
let touchPointer = null;
function pointerAim(e) {
  if (mode !== "playing" || run.frozenUntil || run.knock || !e.isPrimary) return;
  const box = canvas.getBoundingClientRect();
  if (!box.width) return;
  let x = phoneView.rotated
    ? ((e.clientY - box.top) * W) / box.height
    : ((e.clientX - box.left) * W) / box.width;
  const y = phoneView.rotated
    ? ((box.right - e.clientX) * H) / box.width
    : ((e.clientY - box.top) * H) / box.height;
  if (paintedQuake) x = (x - W / 2 - paintedQuake.dx) / paintedQuake.zoom + W / 2;
  if (run.garden) {
    if (e.type === "pointermove" && e.pointerType === "mouse" && !e.buttons) return;
    aimAt(x <= W * 0.35 ? gardenTreeStand() : x >= W * 0.67 ? gardenLakeStand() : x);
    return;
  }
  if (
    run.letters &&
    e.type === "pointerdown" &&
    run.letters.last !== null &&
    Math.abs(x - treeX()) < 86 &&
    Math.abs(y - treeY()) < 78
  ) {
    repeatLastLetter();
    return;
  }
  if (run.level === 5) {
    const pin = pinataSpot();
    if (e.type === "pointerdown" && Math.abs(x - pin.x) < 54 && Math.abs(y - pin.y) < 55) {
      approachPinata();
      return;
    }
    if (run.pinataJump && Math.abs(x - pin.anchor) < 65) return;
    run.pinataJump = false;
  }
  aimAt(x);
}
canvas.addEventListener("pointerdown", (e) => {
  if (mode !== "playing" || !e.isPrimary) return;
  e.preventDefault();
  canvas.focus({ preventScroll: true });
  Sound.unlock();
  if (e.pointerType !== "mouse") {
    touchPointer = e.pointerId;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (err) {}
  }
  pointerAim(e);
});
canvas.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse" || e.pointerId === touchPointer) pointerAim(e);
});
function stopPointer(e) {
  if (e.pointerId === touchPointer) touchPointer = null;
}
canvas.addEventListener("pointerup", stopPointer);
canvas.addEventListener("pointercancel", stopPointer);
window.addEventListener("blur", () => {
  held.clear();
  touchPointer = null;
  pauseGame();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseGame();
  Sound.setHidden(document.hidden);
});
window.addEventListener("resize", () => {
  fitWorld();
  if (run && mode !== "menu") drawScene();
});
if (window.ResizeObserver)
  new ResizeObserver(() => {
    if (run && !$("game").hidden) {
      fitWorld();
      drawScene();
    }
  }).observe($("world"));
$("scrim").addEventListener("click", (e) => {
  if (e.target !== $("scrim")) return;
  if (dialogName === "help") closeHelp();
  else if (dialogName === "volume") closeVolume();
  else if (dialogName === "pause") resume();
});
