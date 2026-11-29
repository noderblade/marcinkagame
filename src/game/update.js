function updatePlayer(dt) {
  if (run.knock) {
    const k = run.knock;
    k.fraction = Math.min(1, k.fraction + dt / 0.67);
    player.x = k.from + (k.to - k.from) * (1 - (1 - k.fraction) ** 2);
    player.speed = 0;
    if (k.fraction >= 1) run.knock = null;
    return;
  }
  const left = held.has("ArrowLeft") || held.has("KeyA"),
    right = held.has("ArrowRight") || held.has("KeyD");
  const was = player.x,
    dir = Number(right) - Number(left);
  if (left || right) {
    player.target = null;
    player.x += dir * 530 * dt;
  } else if (player.target !== null) {
    const delta = player.target - player.x;
    player.x += Math.sign(delta) * Math.min(Math.abs(delta), 650 * dt);
  }
  player.x = clamp(player.x, 31, W - 31);
  const dx = player.x - was;
  player.speed = Math.abs(dx) / dt;
  if (Math.abs(dx) > 0.08) {
    player.dir = dx > 0 ? 1 : -1;
    player.phase = (player.phase + Math.abs(dx) / 18) % 4;
  }
  player.lift = Math.max(0, player.lift - dt);
  if (run.level === 5 || run.storm) updateJump(dt);
}
function update(dt) {
  const timed = run.transylvania && mode === "playing";
  const remaining = timed ? Math.max(0, chapters[run.level].duration - run.clock) : Infinity;
  const midnight = timed && dt + 1e-8 >= remaining;
  if (midnight) {
    dt = Math.min(dt, remaining);
    if (dt <= 0) {
      endMidnight();
      return;
    }
  }
  run.t += dt;
  if (!run.transylvania || mode === "playing") run.clock += dt;
  if (run.garden) run.garden.growth += (run.caught - run.garden.growth) * (1 - Math.exp(-4.2 * dt));
  if (run.digits && run.digits.last && run.digits.first === null && Sound.isSpeaking()) {
    // Follow the real recording, including a slow audio start or a replay after pause.
    run.digits.showUntil = Math.max(run.digits.showUntil, run.t + 0.45);
  }
  run.shownMood += (run.mood - run.shownMood) * (1 - Math.exp(-6.5 * dt));
  updateFestival(dt);
  if (run.storm) updateStorm(dt);
  const rocket = run.fireworks[run.fireworks.length - 1];
  const watched = (run.library && fruits[0]) || (run.fright <= run.t && rocket);
  const gardenShow = run.garden?.phase === "awake";
  const following = gardenShow
    ? gardenSkyFlowers.find((f) => f.at + 0.48 >= run.t - run.garden.awakeAt)
    : null;
  const lookAtX = following ? following.x * W : watched ? watched.x : player.x;
  const targetLook = clamp((lookAtX - treeX()) / Math.max(90, W * 0.34), -1, 1);
  run.look += (targetLook - run.look) * (1 - Math.exp(-8 * dt));
  const targetY = following
    ? -0.85
    : watched
      ? clamp((watched.y - treeY()) / (run.library ? 185 : 130), -1, 1)
      : run.digits
        ? clamp((poseGeometry().top - treeY()) / 190, 0, 1)
        : 0.24;
  run.lookY += (targetY - run.lookY) * (1 - Math.exp(-8 * dt));
  run.react = Math.max(0, run.react - dt * (run.library ? 0.66 : 1.55));
  for (const p of particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 125 * dt;
  }
  particles = particles.filter((p) => p.life > 0);
  for (const w of words) {
    w.life -= dt;
    w.y -= 33 * dt;
  }
  words = words.filter((w) => w.life > 0);
  if (toastEnds && run.t >= toastEnds) {
    $("toast").hidden = true;
    toastEnds = 0;
  }
  if (mode === "celebrate") {
    run.endIn -= dt;
    if (run.endIn <= 0 && (!run.digits || run.t >= run.digits.showUntil)) {
      mode = "result";
      resultDialog();
    }
    return;
  }
  if (mode !== "playing") return;
  if (run.garden) {
    updateGarden(dt);
    return;
  }
  if (run.frozenUntil && run.clock + 1e-8 >= run.frozenUntil) {
    run.frozenUntil = 0;
    burst(player.x, FLOOR - 52, "frost");
    Sound.fx("thaw");
    showToast(t("event.thaw"), "winter", 1.35);
    refreshHUD();
  }
  if (run.frozenUntil) refreshHUD();
  else updatePlayer(dt);
  const wasMagic = run.magic > 0;
  run.magic = Math.max(0, run.magic - dt);
  if (wasMagic) refreshHUD();
  run.spawnIn -= dt;
  if (run.transylvania) {
    updateTransylvania();
    refreshHUD();
  } else if (run.library) {
    if (!fruits.length && run.spawnIn <= 0) spawnFruit();
  } else if (run.digits) {
    if (!fruits.length && run.spawnIn <= 0 && run.t >= run.digits.showUntil && !Sound.isSpeaking())
      spawnFruit();
  } else if (run.spawnIn <= 0 && fruits.filter((f) => f.type !== "candy").length < 3) {
    spawnFruit();
    run.spawnIn = chapters[run.level].interval + between(-0.1, 0.13);
  }
  for (let i = fruits.length - 1; i >= 0; i--) {
    const f = fruits[i];
    f.age += dt;
    if (f.age < 0) {
      f.x = f.origin + Math.sin(f.age * 21) * 2.1;
      continue;
    }
    if (run.library) announceLibraryDigit(f);
    const previousY = f.y;
    if (f.type === "candy") {
      f.x = candyX(f, f.age);
    } else f.x = fruitX(f, f.age);
    f.y = f.originY + f.vel * f.age + 0.5 * f.acc * f.age * f.age;
    const rim = poseGeometry().rim;
    const range = (run.magic > 0 ? 53 : 25) + f.size * 0.22;
    if (
      !run.frozenUntil &&
      !run.knock &&
      f.vel + f.acc * f.age > 0 &&
      f.y + f.size * 0.3 >= rim - 3 &&
      previousY - f.size * 0.24 <= rim + 10 &&
      Math.abs(f.x - player.x) <= range
    ) {
      fruits.splice(i, 1);
      catchFruit(f, rim);
      if (mode === "celebrate") {
        fruits = [];
        break;
      }
    } else if (f.y >= FLOOR - 3) {
      fruits.splice(i, 1);
      missFruit(f);
    }
  }
  if (midnight) endMidnight();
}
