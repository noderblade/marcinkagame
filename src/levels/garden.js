// A trip has one canful and one answer. Water is consumed on either answer.
const gardenObjects = [
  ["apple", "Jabłka"],
  ["pear", "Gruszki"],
  ["plum", "Śliwki"],
  ["apricot", "Morele"],
  ["capRuby", "Czerwone grzyby"],
  ["capTeal", "Turkusowe grzyby"],
  ["walnut", "Orzechy"],
  ["pumpkin", "Dynie"],
  ["teddy", "Misie"],
  ["gift", "Prezenty"],
  ["leafAmber", "Liście"]
];
const gardenQuestions = { more: "Gdzie jest więcej?", less: "Gdzie jest mniej?" };
const gardenTreeX = () => W * 0.21;
const gardenTreeStand = () => gardenTreeX() + 64;
const gardenLakeStand = () => W * 0.825;
const gardenRootY = () => 425;
const gardenPourTime = 1.12;
const gardenCelebrationTime = 6.2;
function makeGarden() {
  return {
    phase: "empty",
    elapsed: 0,
    growth: 0,
    mistakes: 0,
    question: null,
    patterns: [],
    awakeAt: 0,
    spillAt: -20
  };
}
function gardenWaterLabel() {
  const phase = run.garden.phase;
  return phase === "full" || phase === "question"
    ? "Pełna"
    : phase === "filling"
      ? "Napełnianie"
      : phase === "watering"
        ? "Podlewanie"
        : phase === "spill"
          ? "Wylana"
          : "Pusta";
}
function gardenHint() {
  const g = run.garden;
  switch (g.phase) {
    case "filling":
      return "Marcinka nabiera wody z jeziora.";
    case "full":
      return "← Zanieś pełną konewkę do drzewka.";
    case "question":
      return "Wybierz jedną z dwóch skrzynek.";
    case "watering":
      return "Woda trafia prosto do korzeni!";
    case "spill":
      return "Woda wylała się obok. Wróć do jeziora po wodę.";
    case "awake":
      return "Drzewiec się obudził!";
    default:
      return "Idź w prawo nad jezioro po wodę →";
  }
}
function makeGardenQuestion() {
  const state = run.garden;
  // Each bag uses both questions and both correct sides equally often.
  if (!state.patterns.length) state.patterns = shuffleItems([0, 1, 2, 3]);
  const pattern = state.patterns.pop(),
    kind = pattern < 2 ? "more" : "less",
    correct = pattern % 2;
  const max = Math.min(9, 4 + Math.floor(run.caught / 3));
  const low = 1 + Math.floor(Math.random() * (max - 1));
  const high = low + 1 + Math.floor(Math.random() * (max - low));
  const counts = (kind === "more") === (correct === 0) ? [high, low] : [low, high];
  const types = shuffleItems(gardenObjects.slice()).slice(0, 2);
  return { kind, correct, counts, types };
}
function enterGardenPhase(phase) {
  const g = run.garden;
  g.phase = phase;
  g.elapsed = 0;
  player.speed = 0;
  player.target = null;
  refreshHUD();
}
function updateGarden(dt) {
  const g = run.garden;
  g.elapsed += dt;
  if (g.phase === "empty" || g.phase === "full") {
    updatePlayer(dt);
    player.x = clamp(player.x, gardenTreeStand(), gardenLakeStand());
    if (g.phase === "empty" && player.x >= gardenLakeStand() - 0.5) {
      player.dir = 1;
      enterGardenPhase("filling");
      Sound.fx("gardenFill");
    } else if (g.phase === "full" && player.x <= gardenTreeStand() + 0.5) {
      player.dir = -1;
      enterGardenPhase("question");
      g.question = makeGardenQuestion();
      mode = "gardenQuiz";
      held.clear();
      touchPointer = null;
      stopFrames();
      $("toast").hidden = true;
      toastEnds = 0;
      drawScene();
      showGardenQuestion();
    }
  } else if (g.phase === "filling" && g.elapsed >= 0.72) {
    enterGardenPhase("full");
    showToast("Pełna konewka!", "waterCan", 1.05);
  } else if ((g.phase === "watering" || g.phase === "spill") && g.elapsed >= gardenPourTime) {
    if (g.phase === "watering") {
      run.caught++;
      run.score += 10;
      run.streak++;
      run.longest = Math.max(run.longest, run.streak);
      run.mood = clamp(0.55 + (0.45 * run.caught) / run.goal, 0, 1);
      run.react = 1;
      run.emotion = 1;
      burst(gardenTreeX(), gardenRootY() - 12, "magic");
      if (run.caught === run.goal) {
        g.awakeAt = run.t;
        enterGardenPhase("awake");
        finishRound("Drzewiec się obudził!", "gardenSapling");
        return;
      }
      Sound.fx("catch", run.streak);
      showToast("Drzewko rośnie!", "gardenSapling", 1.15);
    }
    enterGardenPhase("empty");
  }
}
function gardenChoiceMarkup(question, side) {
  const [art, label] = question.types[side],
    count = question.counts[side],
    which = side === 0 ? "Lewa" : "Prawa";
  const tiles = Array.from(
    { length: count },
    () => '<img alt="" draggable="false" src="' + Art.url(art) + '">'
  ).join("");
  return (
    '<button type="button" class="garden-box" data-garden-side="' +
    side +
    '" aria-label="' +
    which +
    " skrzynka. " +
    label +
    ": " +
    count +
    '.">' +
    '<span class="garden-items" aria-hidden="true">' +
    tiles +
    "</span></button>"
  );
}
function showGardenQuestion() {
  const q = run.garden.question;
  if (!q) return;
  dialogName = "gardenQuiz";
  const boxes =
    '<div class="garden-boxes">' +
    gardenChoiceMarkup(q, 0) +
    gardenChoiceMarkup(q, 1) +
    "</div>" +
    '<div class="garden-question-foot"><button type="button" id="gardenListen" class="tool">' +
    Art.markup("sound") +
    "Posłuchaj ponownie</button>" +
    '<span class="garden-keys"><kbd>←</kbd> <kbd>→</kbd> wybór · <kbd>Enter</kbd> odpowiedź</span></div>';
  dialog(gardenQuestions[q.kind], "gardenSapling", boxes, [], false);
  $("dialog")
    .querySelectorAll("[data-garden-side]")
    .forEach((b) => b.addEventListener("click", () => answerGarden(Number(b.dataset.gardenSide))));
  $("gardenListen").addEventListener("click", () => {
    primeAudio();
    Sound.gardenQuestion(q.kind, true);
  });
  $("dlgtitle").tabIndex = -1;
  $("dlgtitle").focus({ preventScroll: true });
  Sound.gardenQuestion(q.kind);
}
function answerGarden(side) {
  if (mode !== "gardenQuiz" || dialogName !== "gardenQuiz" || !run.garden.question) return;
  const g = run.garden,
    correct = side === g.question.correct;
  g.question = null;
  held.clear();
  touchPointer = null;
  hideDialog();
  mode = "playing";
  player.dir = correct ? -1 : 1;
  enterGardenPhase(correct ? "watering" : "spill");
  if (!correct) {
    g.mistakes++;
    run.streak = 0;
    g.spillAt = run.t;
    showToast("Woda wylała się obok drzewka", "waterCan", 2.1);
  } else {
    $("live").textContent = "Dobrze! Marcinka podlewa korzenie.";
  }
  Sound.fx(correct ? "gardenPour" : "gardenSpill");
  canvas.focus({ preventScroll: true });
  drawScene();
  startFrames();
}
function gardenDialogKey(e) {
  const choices = $("dialog").querySelectorAll("[data-garden-side]");
  const left = e.code === "ArrowLeft" || e.code === "KeyA",
    right = e.code === "ArrowRight" || e.code === "KeyD";
  if (left || right) {
    e.preventDefault();
    if (!e.repeat) choices[right ? 1 : 0].focus({ preventScroll: true });
    return true;
  }
  if (["Digit1", "Numpad1", "Digit2", "Numpad2"].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat) answerGarden(e.code.endsWith("1") ? 0 : 1);
    return true;
  }
  if (e.key === "Escape" || e.code === "KeyP") {
    e.preventDefault();
    if (!e.repeat) pauseGame();
    return true;
  }
  if (e.code === "KeyR") {
    e.preventDefault();
    if (!e.repeat) Sound.gardenQuestion(run.garden.question.kind, true);
    return true;
  }
  return false;
}
