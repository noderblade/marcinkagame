function hideDialog() {
  $("scrim").hidden = true;
  $("app").inert = false;
  dialogName = "";
}
function dialog(title, icon, content, actions, closable, onClose) {
  const box = $("dialog");
  box.classList.toggle("garden-question", dialogName === "gardenQuiz");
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
    x.setAttribute("aria-label", "Zamknij");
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
    12: [
      [
        "waterCan",
        "Nabierz wody",
        "Kliknij lub dotknij jeziora po prawej albo dobiegnij do niego strzałką →. Z pełną konewką wróć do drzewka po lewej."
      ],
      [
        "apple",
        "Porównaj dwie skrzynki",
        "Posłuchaj pytania. Kliknij lub dotknij skrzynki. Na klawiaturze wybierz ją strzałką ← lub → i naciśnij Enter. Klawisz R powtarza pytanie."
      ],
      [
        "gardenSapling",
        "Podlej drzewko 20 razy",
        "Dobra odpowiedź podlewa korzenie. Po pomyłce woda wylewa się obok i trzeba wrócić nad jezioro. Po dwudziestym podlaniu Drzewiec się obudzi!"
      ]
    ],
    3: [
      [
        "ice",
        "Zbierz 14 lodowych jabłek",
        "Każde daje 15 punktów. Po trzech trafieniach z rzędu koszyk na chwilę urośnie."
      ],
      [
        "icicle",
        "Omiń sopel",
        "Sopel zamraża Marcinkę na 10 sekund. Jabłka dalej spadają, a każde zgubione zasmuca Drzewca."
      ],
      [
        "bluecap",
        "Rozwesel Drzewca",
        "Niebieski grzybek daje 5 punktów i wprawia Drzewca w wesoły zawrót głowy."
      ]
    ],
    4: [
      [
        "rocket",
        "Rozświetl niebo",
        "Złap razem 10 rakiet i bomb konfetti. Z każdego trafienia wystrzeli fajerwerk. Spójrz, dokąd patrzą oczy Drzewca!"
      ],
      [
        "bomb",
        "Pilnuj bomb",
        "Gdy fioletowa bomba upadnie, wybuch konfetti odrzuci Marcinkę na skraj polany i przestraszy Drzewca."
      ]
    ],
    5: [
      ["gift", "Zbierz 10 upominków", "Łap paczki i pluszowe misie. Każdy miś daje aż 15 punktów."],
      [
        "pinata",
        "Podskocz do piniaty",
        "Stań pod kolorowym osiołkiem i naciśnij spację, ↑ lub przycisk Skok. Możesz też kliknąć albo dotknąć piniaty. Ze środka wysypią się cukierki."
      ],
      [
        "candy",
        "Ile słodyczy?",
        "Złapany cukierek Marcinka zjada. Po czterech w ciągu 12 sekund Drzewcowi zrobi się niedobrze. Możesz pozwolić cukierkom spaść."
      ]
    ],
    6: [
      ["pumpkin", "Zbierz 12 dyń", "Szukaj pomarańczowych dyń między płomykami świec."],
      [
        "spider",
        "Przywitaj pająki",
        "Złapany pająk daje 5 punktów. Gdy spadnie, pobiega po ziemi. Można przez niego przebiec."
      ]
    ],
    7: [
      ["bauble", "Zbierz 12 bombek i paczek", "Łap czerwone bombki i kolorowe prezenty z choinki."],
      [
        "wishstar",
        "Wypatruj złotej gwiazdki",
        "Przylatuje z nieba. Gdy ją złapiesz, dostaniesz 25 punktów, a choince rozbłysną oczy. Za zgubioną gwiazdką choinka zapłacze."
      ]
    ],
    8: [
      [
        "walnut",
        "Zbierz 12 orzechów włoskich",
        "Podczas ulewy orzechy spadają szybciej niż mokre liście."
      ],
      [
        "leafAmber",
        "Pilnuj trzech listków",
        "Z jednym lub dwoma liśćmi nadal złapiesz orzech. Trzeci liść zatyka koszyk i kolejne orzechy się odbijają."
      ],
      [
        "basket",
        "Podskocz i wysyp liście",
        "Naciśnij spację, ↑ lub przycisk Skok. Przy wybiciu wszystkie liście wylatują z koszyka. Zdobyte orzechy zostają."
      ]
    ],
    11: [
      [
        "digit7",
        "Łap po dwie cyfry",
        "Do koszyka spadają cyfry od 0 do 9. Pierwsza czeka w koszyku, nawet jeśli kolejna spadnie na ziemię."
      ],
      [
        "basket",
        "Dodaj je z Marcinką",
        "Złap 8, a usłyszysz „osiem”. Złap potem 5, a usłyszysz „plus pięć” i po chwili „równa się trzynaście”. W dymku zobaczysz 8 + 5 = 13. Ułóż 10 par."
      ],
      [
        "sound",
        "Głos lektorki",
        'Liczby i „równa się” czyta Magdalena Rostkowska (GCompris). Słowo „plus” pochodzi z polskiego nagrania drugiej lektorki ze zbioru FLEURS. <a href="' +
          assetURL("lab/source") +
          '" download="Laboratorium_nagrania_i_licencje.zip">Pobierz nagrania i ich licencje</a>.'
      ]
    ],
    10: [
      [
        "lit00",
        "Zbierz cały alfabet",
        "Z gałęzi spadają lukrowane literki. Złap wszystkie 32. Jeśli którąś przegapisz, spadnie ponownie."
      ],
      [
        "sound",
        "Posłuchaj Drzewca",
        "Po każdym trafieniu Drzewiec czyta literkę i pokazuje jej dużą i małą postać. Ó brzmi tak samo jak U. Dotknij jego twarzy lub naciśnij R, aby posłuchać jeszcze raz."
      ]
    ],
    9: [
      [
        "capViolet",
        "Minuta do północy",
        "Łap grzyby wszystkich sześciu kolorów. Każdy daje jeden do wyniku. Po 60 sekundach zobaczysz zbiory i swój rekord."
      ],
      [
        "capAmber",
        "Biegnij za falą",
        "Kiedy piorun uderzy w ziemię lub zatrzęsie się polana, z kilku sąsiednich gałęzi posypią się grzyby. Przesuwaj koszyk razem z falą."
      ],
      [
        "basket",
        "Trzy razy z rzędu",
        "Złap trzy grzyby pod rząd, a koszyk na chwilę urośnie. Nietoperze możesz swobodnie mijać."
      ]
    ]
  };
  const regular = [
    ["basket", "Podstaw koszyk", "Owoc kołysze się na gałęzi. Znak na ziemi pokazuje, gdzie spadnie."],
    [
      "heart",
      "Patrz na Drzewca",
      "Trafienie go cieszy. Gdy owoc upadnie, Drzewiec się smuci. Kolejny złapany owoc poprawi mu humor."
    ],
    [
      "gold",
      "Zaczaruj koszyk",
      "Złap trzy owoce z rzędu, a koszyk na chwilę urośnie. Złote jabłko daje 25 punktów."
    ]
  ];
  const rows =
    helpRow(
      "arrows",
      "Poprowadź Marcinkę",
      "Użyj strzałek ← → lub A i D. Możesz też przesuwać mysz albo dotknąć miejsca na ścieżce."
    ) + (guides[level] || regular).map((row) => helpRow(...row)).join("");
  const letterCredits =
    level === 10
      ? '<details class="tunecredit"><summary>Nagrania samogłosek</summary><p>Polskie <a href="https://commons.wikimedia.org/wiki/File:Pl-o.ogg" target="_blank" rel="noopener">O</a> oraz <a href="https://commons.wikimedia.org/wiki/File:Pl-u.ogg" target="_blank" rel="noopener">U i Ó</a> czyta Equadus (2010). Skrócono ciszę, zwolniono tempo i wyrównano głośność. <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>.</p></details>'
      : "";
  dialog(
    "Jak grać?",
    "book",
    rows + letterCredits,
    [["Rozumiem", "primary", closeHelp]],
    true,
    closeHelp
  );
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
      "Brak ilustracji",
      "acorn",
      "<p>Otwórz pełny, pobrany plik HTML ponownie w przeglądarce.</p>",
      [["Wróć", "primary", backHome]],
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
  $("goalLabel").textContent = chapters[index].label || "Koszyk";
  $("jumptools").hidden = index !== 5 && index !== 8;
  $("game").classList.toggle("garden-stage", !!run.garden);
  $("moodLabel").textContent = run.garden ? "Konewka" : "Nastrój Drzewca";
  Art.assign($("goalIcon"), run.garden ? "waterCan" : "basket");
  canvas.setAttribute(
    "aria-label",
    run.garden
      ? "Ogród Drzewca. Idź w prawo do jeziora i w lewo do drzewka. Użyj strzałek, myszy lub dotyku."
      : "Polana. Poruszaj koszykiem Marcinki strzałkami, klawiszami A i D, myszą lub dotykiem."
  );
  $("pointsLabel").textContent = chapters[index].duration ? "Czas" : "Punkty";
  $("points").classList.remove("lastseconds");
  $("game").classList.toggle("jumpstage", index === 5 || index === 8);
  $("sweets").hidden = index !== 5;
  $("rainmeter").hidden = index !== 8;
  $("jumptools").classList.toggle("rain", index === 8);
  if (index !== 8) $("jumptools").classList.remove("clogged");
  fitWorld();
  $("levelname").textContent = "Plansza " + (index + 1) + " / " + chapters.length;
  $("seasonname").textContent = chapters[index].name;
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
    ? mushroomCount(run.caught) + " · Pozostało " + clockText(remainingSeconds())
    : (chapters[run.level].label || "Koszyk") + " " + run.caught + " / " + run.goal;
  dialog(
    "Chwila przerwy",
    "pause",
    "<p>" +
      chapters[run.level].name +
      " · " +
      stats +
      '</p><p class="tunecredit">♫ ' +
      Sound.title(run.level) +
      "</p>",
    [
      ["Graj dalej", "primary", resume, "play"],
      ["Głośność", "secondary", openVolume, "mixer"],
      ["Jak grać?", "secondary", () => openHelp("pause"), "book"],
      ["Wybór planszy", "quiet", backHome]
    ],
    true,
    resume
  );
}
function pauseGame() {
  if (
    mode !== "playing" &&
    mode !== "gardenQuiz" &&
    !(mode === "celebrate" && (run.digits || run.garden))
  )
    return;
  run.resumeMode = mode;
  if (run.digits) run.digits.resumeSpeech = Sound.isSpeaking();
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
  if (mode === "gardenQuiz") {
    showGardenQuestion();
    return;
  }
  if (run.digits) {
    if (mode === "celebrate") Sound.quiet();
    resumeLabSpeech();
  }
  canvas.focus({ preventScroll: true });
  startFrames();
}
function resultDialog() {
  stopFrames();
  dialogName = "result";
  const c = chapters[run.level],
    all = progress.done.every(Boolean);
  const firstAll = all && !run.alreadyAll;
  if (run.garden) {
    Sound.gardenRest();
    const completion = firstAll ? "<p>Marcinka i Drzewiec ukończyli wszystkie plansze!</p>" : "";
    const score = (label, count) =>
      "<div><span>" + label + "</span><strong>" + count + "</strong></div>";
    const counts =
      '<div class="summaryscore">' +
      score("Poprawne odpowiedzi", run.caught) +
      score("Błędne odpowiedzi", run.garden.mistakes) +
      "</div>";
    dialog(
      "Drzewiec się obudził!",
      "wreath",
      completion + counts + '<p class="garden-return">Chcesz wrócić do menu?</p>',
      [
        ["Wróć do menu", "primary", backHome],
        ["Zagraj ponownie", "secondary", () => startGame(run.level), "play"]
      ],
      false
    );
    return;
  }
  const titles = [
    "Pełny koszyk!",
    "Pełny koszyk!",
    "Pełny koszyk!",
    "Pełny koszyk!",
    "Ale pokaz!",
    "Sto lat!",
    "Dyniowy wieczór!",
    "Wesołych Świąt!"
  ];
  const endings = [
    "Marcinka zebrała 8 owoców. Drzewiec budzi się do wiosny.",
    "W koszyku jest już 10 letnich owoców.",
    "Marcinka zebrała 12 owoców mimo jesiennego wiatru.",
    "Marcinka zebrała 14 lodowych jabłek.",
    "Marcinka rozświetliła polanę dziesięcioma fajerwerkami.",
    "Marcinka zebrała 10 urodzinowych upominków.",
    "W świetle świec Marcinka zebrała 12 dyń.",
    "Pod choinkę trafiło 12 bombek i paczek."
  ];
  const title = firstAll
    ? "Wszystkie plansze ukończone!"
    : run.digits
      ? "Dziesięć działań!"
      : run.letters
        ? "Cały alfabet!"
        : run.transylvania
          ? "Północ w zamku!"
          : run.level === 8
            ? "Po burzy!"
            : titles[run.level];
  let lead = firstAll
    ? "Marcinka i Drzewiec ukończyli wszystkie plansze."
    : run.digits
      ? "Marcinka złapała 20 cyfr i dodała wszystkie 10 par."
      : run.letters
        ? "W koszyku są wszystkie 32 litery polskiego alfabetu."
        : run.level === 8
          ? "Marcinka zebrała 12 orzechów włoskich w samym środku ulewy."
          : endings[run.level];
  if (run.transylvania)
    lead =
      (firstAll ? lead + " " : "") +
      "Minęło 60 sekund. " +
      (run.caught > run.prevBest ? "Nowy rekord!" : "Zamkowy zegar wybił północ.");
  const left = run.transylvania ? "Zebrane grzyby" : "Punkty",
    right = run.transylvania ? "Twój rekord" : "Najlepsza seria";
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
          ["Dalej · " + chapters[next].name, "primary", () => startGame(next), "play"],
          ["Zagraj ponownie", "secondary", () => startGame(run.level)],
          ["Wybór planszy", "quiet", backHome]
        ]
      : [
          ["Wróć na polanę", "primary", backHome],
          ["Zagraj ponownie", "secondary", () => startGame(run.level)]
        ];
  dialog(title, firstAll ? "wreath" : c.icon, content, actions, false);
}
