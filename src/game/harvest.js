function fruitX(f, t) {
  const n = clamp(t / f.flight, 0, 1);
  return clamp(
    f.origin + f.drift * n + f.sway * Math.sin(n * Math.PI) * Math.sin(n * 5 + f.phase),
    24,
    W - 24
  );
}
function spawnFruit() {
  if (run.transylvania) {
    spawnLoneMushroom();
    return;
  }
  if (run.letters && !run.letters.deck.length) return;
  const c = chapters[run.level],
    n = ++run.serial;
  const winter = run.level === 3;
  let type =
    run.level >= 3
      ? c.types[(n - 1) % c.types.length]
      : c.types[n <= c.types.length ? n - 1 : Math.floor(between(0, c.types.length))];
  const twinCherries =
    run.level === 1 && n % 6 === 3 && n % 7 !== 5 && fruits.length <= 1 && run.goal - run.caught >= 2;
  if (twinCherries) type = "cherry";
  if (run.level < 3 && n % 7 === 5) type = "gold";
  let x;
  if (n === 1) x = player.x;
  else if (!run.frozenUntil && run.misses >= 2 && type !== "icicle")
    x = clamp(player.x + between(-58, 58), 50, W - 50);
  else {
    const reach = Math.min(W * 0.63, 490);
    x = between(Math.max(46, run.lastDrop - reach), Math.min(W - 46, run.lastDrop + reach));
    if (Math.abs(x - run.lastDrop) < 65 && W > 500)
      x = clamp(x + (x < W / 2 ? 1 : -1) * between(63, 135), 46, W - 46);
  }
  let originY = clamp(38 + Math.abs(x - W * 0.52) * 0.1 + between(-9, 14), 30, 100);
  if (type === "wishstar") originY = -32;
  else if (run.level === 7) {
    x = clamp(x, (W - 1000) / 2 + 242, (W - 1000) / 2 + 759);
    originY = 90 + Math.abs(x - treeX()) * 0.62 + between(-6, 10);
  }
  const slow = isRainLeaf(type)
    ? 0.8
    : type === "ice"
      ? 0.75
      : type === "icicle"
        ? 1.15
        : type === "bluecap"
          ? 0.88
          : 1;
  const vel = c.base * slow,
    acc = c.acc * slow;
  const flight = (-vel + Math.sqrt(vel * vel + 2 * acc * (FLOOR - 52 - originY))) / acc;
  let drift =
    run.level === 2
      ? between(58, 113) * (Math.random() < 0.5 ? -1 : 1)
      : type === "wishstar"
        ? between(-98, 98)
        : run.level === 7
          ? between(-51, 51)
          : winter && type !== "icicle"
            ? between(-28, 28)
            : 0;
  if (run.storm) {
    drift = isRainLeaf(type) ? between(-102, -53) : between(-34, -8);
  }
  if (run.misses >= 2 || n === 1) drift *= 0.22;
  if (x + drift > W - 40 || x + drift < 40) drift = -drift;
  const f = {
    type,
    origin: x,
    originY,
    x,
    y: originY,
    age: type === "wishstar" ? 0 : -0.73,
    vel,
    acc,
    flight,
    drift,
    sway: type === "icicle" ? 0 : run.level === 2 ? 14 : winter ? 9 : 3,
    phase: between(0, TAU),
    size: type === "icicle" ? 44 : type === "cherry" || type === "bluecap" ? 41 : 38,
    dest: x
  };
  if (run.level >= 4) f.size = type === "wishstar" ? 41 : type === "spider" ? 42 : 45;
  if (run.storm) {
    f.size = type === "walnut" ? 39 : 44;
    f.sway = isRainLeaf(type) ? 23 : 3;
  }
  if (run.letters) {
    f.letter = run.letters.deck.shift();
    f.size = 61;
    f.sway = 7;
  }
  if (run.library) {
    f.digit = Math.floor(Math.random() * 10);
    f.size = 49;
    f.age = -0.42;
    f.sway = 4;
  }
  if (run.digits) {
    f.digit = nextLabDigit();
    f.size = 47;
    f.age = -0.42;
    f.sway = 4;
    if (run.digits.first !== null) Sound.prepareAddition(f.digit, run.digits.first + f.digit);
  }
  f.dest = fruitX(f, flight);
  fruits.push(f);
  run.lastDrop = f.dest;
  if (twinCherries) {
    const adjacent = clamp(x + (x < W * 0.5 ? 1 : -1) * 65, 43, W - 43);
    const twin = { ...f, origin: adjacent, x: adjacent, age: -1.5, phase: f.phase + 1.2 };
    twin.dest = fruitX(twin, flight);
    fruits.push(twin);
    run.lastDrop = twin.dest;
  }
}
function burst(x, y, kind) {
  const colors =
    kind === "frost"
      ? ["#eefcff", "#9de1ee", "#9ebfdc", "#d5f8ff"]
      : kind === "bluecap"
        ? ["#a2beff", "#e9d7ff", "#8ce6ff", "#bdadfa"]
        : kind === "miss"
          ? ["#bda66e", "#9c834d", "#dbbd78"]
          : kind === "gold" || kind === "magic"
            ? ["#ffce6a", "#fff4b0", "#f1ac55", "#bade9a"]
            : ["#fff1ba", "#e7cd71", "#bade9a", "#f2ab75"];
  const count = reduced ? 4 : kind === "magic" ? 21 : kind === "miss" ? 9 : 12;
  for (let i = 0; i < count; i++) {
    const life = between(0.36, 0.78);
    particles.push({
      x,
      y,
      vx: between(-65, 65),
      vy: between(-99, -22),
      life,
      ttl: life,
      color: colors[i % colors.length],
      size: between(2, 4.6),
      star: kind !== "miss" && i % 4 === 0
    });
  }
}
function floatWord(x, y, value, color) {
  words.push({ x: clamp(x, 47, W - 47), y, value, color, life: 0.88 });
}
function catchFruit(f, rim) {
  if (mode !== "playing") return;
  if (run.library) {
    catchLibraryDigit(f, rim);
    return;
  }
  if (run.digits) {
    catchLabDigit(f, rim);
    return;
  }
  if (run.transylvania) {
    catchMushroom(f, rim);
    return;
  }
  if (run.storm && stormCatch(f, rim)) return;
  if (f.type === "icicle") {
    run.frozenUntil = run.clock + FREEZE_SECONDS;
    run.streak = 0;
    run.magic = 0;
    player.speed = 0;
    player.target = null;
    player.lift = 0;
    held.clear();
    burst(player.x, rim, "frost");
    Sound.fx("freeze");
    showToast(t("event.frozen"), "icicle", 2.1);
    refreshHUD();
    return;
  }
  if (f.type === "bluecap") {
    run.dizzyUntil = run.t + DIZZY_SECONDS;
    run.mood = clamp(run.mood + 0.34, 0, 1);
    run.score += 5;
    run.react = 1;
    run.emotion = 1;
    player.lift = 0.3;
    burst(f.x, rim, "bluecap");
    floatWord(f.x, rim - 15, "+5", "#c5e8ff");
    Sound.fx("mushroom", 0, (f.x / W - 0.5) * 1.25);
    showToast(t("event.dizzy"), "bluecap", 2.2);
    refreshHUD();
    return;
  }
  if (festivalCatch(f, rim)) return;
  const points =
    f.type === "gold" ? 25 : f.type === "ice" || f.type === "teddy" || f.type === "bomb" ? 15 : 10;
  run.caught++;
  run.score += points;
  run.streak++;
  run.longest = Math.max(run.longest, run.streak);
  run.misses = 0;
  run.mood = clamp(run.mood + (f.type === "gold" ? 0.25 : 0.16), 0, 1);
  run.react = 1;
  run.emotion = 1;
  player.lift = 0.3;
  burst(f.x, rim, f.type === "gold" ? "gold" : "catch");
  floatWord(f.x, rim - 15, "+" + points, f.type === "gold" ? "#ffd264" : "#fff0b2");
  if (run.letters) nameCaughtLetter(f);
  else if (f.type !== "rocket" && f.type !== "bomb")
    Sound.fx(f.type === "gold" ? "gold" : "catch", run.streak, (f.x / W - 0.5) * 1.25);
  if (run.caught >= run.goal) {
    finishRound(run.letters ? t("result.alphabet") : t("result.full"), run.letters ? "lit00" : "basket");
    for (let i = 0; i < 5; i++) burst(player.x + between(-60, 60), rim - between(5, 68), "magic");
  } else if (run.streak % 3 === 0) {
    run.magic = 5.8;
    burst(player.x, rim, "magic");
    if (!run.letters) Sound.fx("magic");
    showToast(t("event.magic"), "spark", 2.0);
  }
  refreshHUD();
}
function finishRound(message, icon) {
  if (mode !== "playing") return;
  mode = "celebrate";
  run.endIn = run.garden
    ? gardenCelebrationTime
    : run.digits
      ? 3.6
      : run.letters
        ? 2.0
        : run.library
          ? 1.8
          : run.level === 4 ? 2.1 : 1.35;
  held.clear();
  player.target = null;
  player.speed = 0;
  player.jumpZ = 0;
  run.magic = 0;
  if (!run.library || run.library.correct > 0) progress.done[run.level] = true;
  progress.best[run.level] = Math.max(progress.best[run.level], run.score);
  saveProgress();
  if (run.garden) {
    run.starEyes = run.t + 1.35;
    Sound.gardenVictory();
  } else {
    Sound.quiet();
    if (!run.letters && !run.digits && !run.library) Sound.fx("win");
  }
  if (!run.digits) showToast(message, icon, 1.1);
}
function missFruit(f, y = FLOOR - 2) {
  if (run.library) {
    missLibraryDigit(f, y);
    return;
  }
  if (run.transylvania) {
    missMushroom(f, y);
    return;
  }
  if (run.letters) run.letters.deck.push(f.letter);
  if (run.storm && isRainLeaf(f.type)) return;
  if (f.type === "icicle" || f.type === "bluecap") {
    burst(f.x, FLOOR - 2, f.type === "icicle" ? "frost" : "bluecap");
    return;
  }
  if (festivalMiss(f)) return;
  run.misses++;
  run.streak = 0;
  run.mood = clamp(run.mood - 0.2, 0, 1);
  run.react = 1;
  run.emotion = -1;
  burst(f.x, y, "miss");
  Sound.fx("miss", 0, (f.x / W - 0.5) * 1.25);
  refreshHUD();
}
