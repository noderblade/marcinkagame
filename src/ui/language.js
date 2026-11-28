function syncLanguagePickers() {
  for (const picker of document.querySelectorAll(".language-picker")) {
    picker.querySelector(".language-select").value = languagePreference;
    picker.querySelector(".language-code").textContent = language.toUpperCase();
  }
}

function refreshLanguage() {
  const next = resolveLanguage(languagePreference);
  if (language === next) {
    syncLanguagePickers();
    return;
  }
  const wasSpeaking = Sound.isSpeaking();
  Sound.interrupt();
  language = next;
  chapters = createChapters();
  syncLanguageHead();
  translateMarkup();
  syncLanguagePickers();
  if (!uiReady) return;
  renderMenu();
  soundLabel();
  syncFullButton();
  if (run && mode !== "menu") {
    const activeRound = mode === "playing" || (mode === "paused" && run.resumeMode === "playing");
    if (activeRound && run.letters) switchAlphabet();
    if (activeRound && run.digits && wasSpeaking) run.digits.resumeSpeech = true;
    $("toast").hidden = true;
    $("live").textContent = "";
    words = words.filter((word) => !/\p{L}/u.test(word.value));
    uiStamp = hintStamp = "";
    setRoundLabels(run.level);
    refreshHUD();
    Sound.warmSceneAudio();
    if (mode === "playing" && run.digits) resumeLabSpeech();
    drawScene();
  }
  if (dialogName === "libraryQuiz" || dialogName === "libraryFeedback") showLibraryPage();
  else if (dialogName === "gardenQuiz") showGardenQuestion();
  else if (dialogName === "pause") pauseDialog();
  else if (dialogName === "help") openHelp(helpOrigin);
  else if (dialogName === "volume") openVolume();
  else if (dialogName === "result") resultDialog();
  else if (dialogName === "install") orchardApp.showInstallHelp();
}

document.addEventListener("change", (event) => {
  if (!event.target.matches(".language-select")) return;
  const choice = event.target.value;
  if (!["auto", "pl", "en"].includes(choice)) return;
  languagePreference = choice;
  try {
    if (choice === "auto") localStorage.removeItem(localeStorageKey);
    else localStorage.setItem(localeStorageKey, choice);
  } catch {}
  refreshLanguage();
  if (dialogName === "pause")
    $("dialog").querySelector(".language-select")?.focus({ preventScroll: true });
});
window.addEventListener("languagechange", () => {
  if (languagePreference === "auto") refreshLanguage();
});
window.addEventListener("storage", (event) => {
  if (event.key === localeStorageKey || event.key === null) {
    languagePreference = savedLanguage();
    refreshLanguage();
  }
});
