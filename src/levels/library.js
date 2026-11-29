function makeLibrary() {
  return {
    first: null, question: null, correct: 0, wrong: 0,
    hearts: libraryMaxHearts, operations: []
  };
}

function nextLibraryOperation(state) {
  if (!state.operations.length) state.operations = shuffleItems(["plus", "minus", "plus", "minus"]);
  return state.operations.pop();
}

function announceLibraryDigit(fruit) {
  if (fruit.spokenLanguage === language || progress.muted || !progress.effectsOn) return;
  if (Sound.sayLibraryDigit(fruit.digit)) fruit.spokenLanguage = language;
}

function libraryQuestion(first, second, operation) {
  let a = first, b = second;
  if (operation === "minus" && b > a) [a, b] = [b, a];
  const total = operation === "plus" ? a + b : a - b;
  const offsets = shuffleItems([-1, 1, -2, 2, -3, 3]);
  const options = new Set([total]);
  for (const delta of offsets) {
    const value = total + delta;
    if (value >= 0 && value <= 18) options.add(value);
    if (options.size === 4) break;
  }
  return { a, b, operation, total, options: shuffleItems([...options]), selected: null, fact: null };
}

function drawLibraryFact() {
  const seen = new Set(progress.librarySeen);
  let available = libraryFacts.filter(fact => !seen.has(fact.id));
  if (!available.length) {
    const previous = progress.librarySeen[progress.librarySeen.length - 1];
    available = libraryFacts.filter(fact => fact.id !== previous);
    progress.librarySeen = [];
  }
  const fact = available[Math.floor(Math.random() * available.length)];
  progress.librarySeen.push(fact.id);
  return fact;
}

function catchLibraryDigit(fruit, rim) {
  const state = run.library;
  run.misses = 0;
  run.emotion = 1;
  run.react = 1;
  player.lift = 0.28;
  burst(fruit.x, rim, "catch");
  Sound.fx("catch", 1, fruit.x / W - 0.5);
  if (state.first === null) {
    state.first = fruit.digit;
    run.spawnIn = 0.52;
    refreshHUD();
    return;
  }
  state.question = libraryQuestion(state.first, fruit.digit, nextLibraryOperation(state));
  state.first = null;
  mode = "libraryQuiz";
  player.target = null;
  player.speed = 0;
  held.clear();
  stopFrames();
  drawScene();
  showLibraryPage();
}

function missLibraryDigit(fruit, y) {
  const state = run.library;
  if (mode !== "playing" || state.hearts === 0) return;
  state.hearts--;
  run.misses++;
  run.streak = 0;
  run.emotion = -1;
  run.react = 1;
  run.spawnIn = 0.65;
  burst(fruit.x, y, "miss");
  Sound.fx("miss", 0, (fruit.x / W - 0.5) * 1.25);
  refreshHUD();
  $("hearts").children[state.hearts]?.classList.add("heart-lost");
  $("live").textContent = $("hearts").getAttribute("aria-label");
  if (state.hearts === 0) finishRound(t("library.outOfHearts"), "emptyheart");
}

function libraryExpression(q) {
  return q.a + (q.operation === "plus" ? " + " : " − ") + q.b;
}

function readLibraryPage() {
  const q = run.library.question;
  Sound.interrupt();
  if (mode === "libraryQuiz") {
    Sound.libraryLine("questions/" + q.operation + "-" + q.a + "-" + q.b);
  } else if (mode === "libraryFeedback") {
    Sound.libraryLine(q.fact ? "facts/" + q.fact.id : "wrong");
  }
}

function libraryControls() {
  return '<div class="library-tools"><button class="btn quiet" type="button" data-library-read>' +
    Art.markup("sound") + t("library.listen") + '</button><button class="btn quiet" type="button" data-library-pause>' +
    Art.markup("pause") + t("library.pause") + "</button></div>";
}

function showLibraryPage() {
  const q = run.library.question;
  const questionPage = mode === "libraryQuiz";
  dialogName = mode;
  let body, title, actions = [];
  if (questionPage) {
    title = t("library.ask");
    const choices = q.options.map((value, index) =>
      '<button class="library-choice" type="button" data-choice="' + index + '" aria-keyshortcuts="' +
      (index + 1) + '"><span>' + value + '</span><kbd aria-hidden="true">' + (index + 1) + "</kbd></button>"
    ).join("");
    body = '<div class="library-equation">' + libraryExpression(q) + ' = <span>?</span></div>' +
      '<div class="library-choices">' + choices + "</div>";
  } else {
    const won = !!q.fact;
    title = won ? t("library.topic." + q.fact.topic) : t("library.tryAgain");
    const mark = won ? "libraryTopic-" + q.fact.topic : "librarySad";
    body = '<div class="library-discovery"><img alt="" class="library-plate" src="' + Art.url(mark) +
      '"><div><strong class="library-solution">' + libraryExpression(q) + " = " + q.total +
      '</strong><p class="library-fact-text"></p></div></div>';
    actions = [[t("library.next"), "primary", continueLibrary, "play"]];
  }
  dialog(title, questionPage || q.fact ? "libraryJoy" : "librarySad", body + libraryControls(), actions, false);
  const box = $("dialog");
  if (questionPage) {
    box.querySelectorAll("[data-choice]").forEach((button, index) =>
      button.addEventListener("click", () => answerLibrary(index)));
    box.querySelector("[data-choice]").focus({preventScroll: true});
  } else {
    box.querySelector(".library-fact-text").textContent = q.fact ? q.fact[language] : t("library.wrong");
  }
  box.querySelector("[data-library-read]").addEventListener("click", () => { primeAudio(); readLibraryPage(); });
  box.querySelector("[data-library-pause]").addEventListener("click", pauseGame);
  readLibraryPage();
}

function answerLibrary(index) {
  if (mode !== "libraryQuiz") return;
  const state = run.library, q = state.question;
  if (q.selected !== null || !Number.isInteger(index) || index < 0 || index >= q.options.length) return;
  q.selected = q.options[index];
  const correct = q.selected === q.total;
  if (correct) {
    state.correct++;
    run.score += 10;
    progress.best[run.level] = Math.max(progress.best[run.level], run.score);
    run.streak++;
    run.longest = Math.max(run.longest, run.streak);
    q.fact = drawLibraryFact();
    saveProgress();
  } else {
    state.wrong++;
    run.streak = 0;
  }
  run.caught++;
  run.emotion = correct ? 1 : -1;
  run.react = 1;
  mode = "libraryFeedback";
  refreshHUD();
  drawScene();
  showLibraryPage();
}

function continueLibrary() {
  if (mode !== "libraryFeedback") return;
  Sound.interrupt();
  hideDialog();
  run.library.question = null;
  run.spawnIn = 0.48;
  mode = "playing";
  refreshHUD();
  canvas.focus({preventScroll: true});
  startFrames();
}

function libraryDialogKey(e) {
  if (e.key === "Escape" || e.code === "KeyP" || e.code === "KeyR") {
    e.preventDefault();
    if (!e.repeat) {
      if (e.code === "KeyR") readLibraryPage();
      else pauseGame();
    }
    return true;
  }
  if (mode !== "libraryQuiz") return false;
  const key = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
  if (key) {
    e.preventDefault();
    if (!e.repeat) answerLibrary(Number(key[1]) - 1);
    return true;
  }
  const step = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
  if (!step) return false;
  e.preventDefault();
  const choices = Array.from($("dialog").querySelectorAll("[data-choice]"));
  const at = choices.indexOf(document.activeElement);
  choices[at < 0 ? 0 : (at + step + choices.length) % choices.length].focus({preventScroll:true});
  return true;
}

function libraryResults(firstAll) {
  const score = (label, count) => "<div><span>" + label + "</span><strong>" + count + "</strong></div>";
  const results = '<div class="summaryscore">' + score(t("summary.correct"), run.library.correct) +
    score(t("summary.wrong"), run.library.wrong) + "</div>";
  const completion = firstAll ? "<p>" + t("outro.allCheer") + "</p>" : "";
  dialog(t("library.finished"), "librarySad", completion + "<p>" + t("library.outOfHearts") + "</p>" + results, [
    [t("button.menu"), "primary", backHome],
    [t("button.replay"), "secondary", () => startGame(run.level), "play"]
  ], false);
}
