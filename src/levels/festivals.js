// Short-lived stage objects use the same paused simulation clock as the harvest.

const candyLimit = 4,
  candyWindow = 12;
const fireworksColors = [
  ["#ff947f", "#ffd586", "#fff1b2"],
  ["#74eadb", "#b5fcff", "#fff4b2"],
  ["#ed92dc", "#acbcff", "#ffea90"],
  ["#ffbf62", "#ff876a", "#fff4c3"]
];
function resizeFestival(scale) {
  for (const r of run.fireworks) {
    r.startX *= scale;
    r.endX *= scale;
    r.x *= scale;
  }
  for (const s of run.spiders) s.x *= scale;
  for (const p of run.sickDrops) {
    p.x *= scale;
    p.vx *= scale;
  }
  for (const f of fruits) if (f.type === "candy") f.vx *= scale;
  if (run.knock) {
    run.knock.from *= scale;
    run.knock.to = run.knock.to < W * 0.5 ? 31 : W * scale - 31;
  }
}
function pinataSpot() {
  const anchor = (W - 1000) * 0.5 + 727,
    hit = run.t - run.pinataHit;
  const swing = reduced
    ? 0
    : 0.028 * Math.sin(run.t * 1.6) + 0.23 * Math.exp(-3.4 * hit) * Math.sin(hit * 13);
  return {
    anchor,
    top: 143,
    x: anchor + Math.sin(swing) * 96,
    y: 143 + Math.cos(swing) * 96,
    angle: -swing
  };
}
function startJump() {
  if (mode !== "playing" || !(run.level === 5 || run.storm) || player.jumpZ > 0 || player.jumpV > 0)
    return;
  run.pinataJump = false;
  player.jumpV = run.storm ? 425 : 523;
  player.canBump = run.level === 5;
  if (run.storm) shakeOutLeaves();
  Sound.fx("jump", 0, (player.x / W - 0.5) * 0.8);
}
function approachPinata() {
  const pin = pinataSpot();
  aimAt(pin.anchor);
  run.pinataJump = true;
  if (Math.abs(player.x - pin.anchor) < 35) startJump();
}
function candyX(f, t) {
  return clamp(f.origin + f.vx * t, 24, W - 24);
}
function shakePinata() {
  run.pinataHit = run.t;
  const p = pinataSpot();
  for (let i = 0; i < 5; i++) {
    const vx = (i - 2) * 53 + between(-8, 8),
      vel = between(-175, -105),
      acc = 402,
      oy = p.y + 17;
    const flight = (-vel + Math.sqrt(vel * vel + 2 * acc * (FLOOR - 52 - oy))) / acc;
    const f = {
      type: "candy",
      origin: p.x,
      originY: oy,
      x: p.x,
      y: oy,
      age: 0,
      vel,
      acc,
      vx,
      flight,
      drift: 0,
      sway: 0,
      phase: between(0, TAU),
      size: 29,
      tint: i % 3
    };
    f.dest = candyX(f, flight);
    fruits.push(f);
  }
  burst(p.x, p.y, "magic");
  Sound.fx("pinata", 0, p.x / W - 0.5);
  showToast("Deszcz cukierków!", "candy", 1.15);
}
function updateJump(dt) {
  if (run.pinataJump && Math.abs(player.x - pinataSpot().anchor) < 30) startJump();
  if (player.jumpV === 0 && player.jumpZ === 0) return;
  player.jumpV -= 955 * dt;
  player.jumpZ += player.jumpV * dt;
  if (player.canBump && player.jumpV > 0 && run.t - run.pinataHit > 0.9) {
    const p = pinataSpot();
    if (Math.abs(player.x - p.x) < 54 && poseGeometry().top <= p.y + 36) {
      player.canBump = false;
      shakePinata();
    }
  }
  if (player.jumpZ <= 0) {
    player.jumpZ = 0;
    player.jumpV = 0;
    player.canBump = false;
  }
}
function fireworkBurst(x, y, colors, ground = false) {
  const count = reduced ? 12 : ground ? 34 : 52;
  for (let i = 0; i < count; i++) {
    const a = ground ? -Math.PI + (Math.PI * (i + 0.25)) / count : (TAU * i) / count;
    const speed = ground ? between(70, 255) : i % 3 === 0 ? between(43, 66) : between(103, 151);
    const ttl = ground ? between(0.43, 0.86) : between(0.67, 1.08);
    particles.push({
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      life: ttl,
      ttl,
      color: colors[i % colors.length],
      size: between(2.5, 4.7),
      star: i % 5 === 0,
      streak: !ground
    });
  }
}
function launchFirework(x, y) {
  const direction = x < W * 0.4 ? 1 : x > W * 0.6 ? -1 : Math.random() < 0.5 ? -1 : 1;
  const endX = clamp(
    (W - 1000) / 2 + (direction < 0 ? between(176, 282) : between(732, 811)),
    62,
    W - 62
  );
  run.fireworks.push({
    x,
    y,
    startX: x,
    startY: y,
    endX,
    endY: between(151, 181),
    elapsed: 0,
    flight: 0.87,
    color: fireworksColors[(run.serial + run.caught) % fireworksColors.length],
    burst: false
  });
  Sound.fx("launch", 0, x / W - 0.5);
}
function bonus(f, rim, amount, color, kind) {
  run.score += amount;
  burst(f.x, rim, kind);
  floatWord(f.x, rim - 22, "+" + amount, color);
  refreshHUD();
}
function festivalCatch(f, rim) {
  const pan = (f.x / W - 0.5) * 1.25;
  switch (f.type) {
    case "rocket":
    case "bomb":
      launchFirework(f.x, rim);
      return false;
    case "candy":
      bonus(f, rim, 2, "#ffd9db", "catch");
      Sound.fx("candy", 0, pan);
      if (run.sick <= run.t) {
        run.candyTimes.push(run.t);
        if (run.candyTimes.length >= candyLimit) {
          run.candyTimes = [];
          run.sick = run.t + 2.85;
          run.spatAt = run.t + 0.28;
          run.mood = clamp(run.mood - 0.19, 0, 1);
          run.react = 1;
          run.emotion = -1;
          Sound.fx("queasy", 0, pan);
          showToast("Ojej, za dużo słodyczy!", "candy", 2.15);
        }
      }
      refreshHUD();
      return true;
    case "spider":
      bonus(f, rim, 5, "#e6d5ff", "bluecap");
      Sound.fx("spider", 0, pan);
      return true;
    case "wishstar":
      run.starEyes = run.t + 3.3;
      run.tears = 0;
      run.mood = clamp(run.mood + 0.27, 0, 1);
      run.emotion = 1;
      run.react = 1;
      bonus(f, rim, 25, "#ffe975", "gold");
      Sound.fx("star", 0, pan);
      showToast("Gwiazdki w oczach!", "wishstar", 1.8);
      return true;
  }
  return false;
}
function festivalMiss(f) {
  switch (f.type) {
    case "candy":
      return true;
    case "spider":
      run.spiders.push({
        x: f.x,
        dir: f.x <= W * 0.5 ? 1 : -1,
        speed: between(42, 80),
        phase: between(0, TAU),
        age: 0,
        lane: between(-1, 11),
        scale: between(0.83, 1.12),
        turn: between(1.7, 4.3),
        life: between(18, 26)
      });
      if (run.spiders.length > 16) run.spiders.shift();
      return true;
    case "bomb": {
      const to = player.x < f.x ? 31 : player.x > f.x ? W - 31 : player.x < W * 0.5 ? 31 : W - 31;
      run.knock = { from: player.x, to, fraction: 0 };
      player.dir = to < player.x ? -1 : 1;
      player.target = null;
      player.lift = 0;
      held.clear();
      run.fright = run.t + 2.55;
      run.misses++;
      run.streak = 0;
      run.magic = 0;
      run.mood = clamp(run.mood - 0.23, 0, 1);
      run.react = 1;
      run.emotion = -1;
      fireworkBurst(f.x, FLOOR - 4, ["#fff1a1", "#ffa36c", "#ff7caa", "#a4d5f7"], true);
      Sound.fx("pop", 0, (f.x / W - 0.5) * 1.4);
      showToast("Bum! Bomba konfetti!", "bomb", 1.6);
      refreshHUD();
      return true;
    }
    case "wishstar":
      run.tears = run.t + 3.1;
      run.starEyes = 0;
      run.mood = clamp(run.mood - 0.22, 0, 1);
      run.emotion = -1;
      run.react = 1;
      run.streak = 0;
      burst(f.x, FLOOR - 2, "gold");
      Sound.fx("tear", 0, f.x / W - 0.5);
      showToast("Gwiazdka zgasła…", "wishstar", 1.6);
      refreshHUD();
      return true;
  }
  return false;
}
function updateFestival(dt) {
  if (run.level === 4) {
    for (const r of run.fireworks) {
      r.elapsed += dt;
      const u = Math.min(1, r.elapsed / r.flight);
      r.x = r.startX + (r.endX - r.startX) * u;
      r.y = r.startY + (r.endY - r.startY) * (1 - (1 - u) ** 1.6);
      if (u >= 1 && !r.burst) {
        r.burst = true;
        fireworkBurst(r.x, r.y, r.color);
        Sound.fx("sparkle", 0, (r.x / W - 0.5) * 1.4);
      }
    }
    run.fireworks = run.fireworks.filter((r) => r.elapsed < r.flight + 1.04);
  } else if (run.level === 5) {
    if (run.sick && run.t >= run.sick) {
      run.sick = 0;
      refreshHUD();
    }
    if (run.candyTimes.length && run.t - run.candyTimes[0] > candyWindow) {
      run.candyTimes = run.candyTimes.filter((t) => run.t - t <= candyWindow);
      refreshHUD();
    }
    if (run.sick > run.t + 0.38 && run.t >= run.spatAt) {
      run.spatAt = run.t + (reduced ? 0.108 : 0.045);
      const ttl = between(0.55, 0.73);
      run.sickDrops.push({
        x: treeX() + between(-4, 4),
        y: treeY() + 31,
        vx: between(20, 93),
        vy: between(-10, 54),
        age: 0,
        ttl,
        r: between(2.7, 7.3),
        color: ["#a9c85e", "#c1d76c", "#80ac59"][Math.floor(between(0, 3))]
      });
    }
    for (const p of run.sickDrops) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 555 * dt;
    }
    run.sickDrops = run.sickDrops.filter((p) => p.age < p.ttl && p.y < FLOOR + 5);
  } else if (run.level === 6) {
    for (const s of run.spiders) {
      s.age += dt;
      s.turn -= dt;
      s.phase += dt * s.speed * 0.2;
      s.x += s.speed * s.dir * dt;
      if (s.x < 17 || s.x > W - 17) {
        s.x = clamp(s.x, 17, W - 17);
        s.dir = s.x < 18 ? 1 : -1;
        s.turn = between(1.3, 3.4);
      } else if (s.turn < 0) {
        s.dir *= -1;
        s.turn = between(1.8, 4.8);
      }
    }
    run.spiders = run.spiders.filter((s) => s.age < s.life);
  }
}
