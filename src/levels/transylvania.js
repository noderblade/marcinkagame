const castleBoughs = [
  [57, 34],
  [134, 86],
  [212, 119],
  [278, 67],
  [352, 117],
  [420, 89],
  [493, 44],
  [580, 73],
  [640, 100],
  [712, 67],
  [785, 103],
  [858, 74],
  [933, 41]
];
const capColors = {
  capRuby: "#ff9193",
  capTeal: "#99f4ef",
  capViolet: "#d8a5ff",
  capAmber: "#ffcc70",
  capJade: "#a3f28e",
  capRose: "#ffa9d6"
};
const castleContactAt = 0.14,
  castleStrikeEnd = 1.3,
  castleQuakeEnd = 3.12;

function transylvanianNight() {
  return {
    nextEvent: between(4.1, 5.9),
    eventPair: ["lightning", "quake"],
    event: "",
    started: -20,
    strike: null,
    quakeAt: -20,
    thunderAt: 0,
    lastMissSound: -2,
    first: true
  };
}
function mushroomCount(n) {
  const few = n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14);
  return t(n === 1 ? "castle.one" : few ? "castle.few" : "castle.many", { count: n });
}
function remainingSeconds() {
  return Math.max(0, Math.ceil(chapters[run.level].duration - run.clock - 1e-8));
}
function clockText(seconds) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
function endMidnight() {
  run.clock = chapters[run.level].duration;
  fruits.length = 0;
  finishRound(t("event.midnight"), "capViolet");
  refreshHUD();
}
function visibleBoughs() {
  const side = (W - 1000) / 2;
  return castleBoughs.filter(([x]) => side + x > 35 && side + x < W - 35);
}
function nearestBough(branches, x) {
  const centre = x - (W - 1000) / 2;
  return branches.reduce((best, b) => (Math.abs(b[0] - centre) < Math.abs(best[0] - centre) ? b : best));
}
function dropMushroom(bough, offset, delay, fast) {
  const kinds = chapters[run.level].types;
  const type = kinds[Math.floor(between(0, kinds.length))];
  const x = clamp((W - 1000) / 2 + bough[0] + offset, 32, W - 32);
  const y = bough[1] + Math.abs(offset) * 0.12 + between(-8, 8);
  const vel = fast ? between(96, 144) : between(71, 96),
    acc = fast ? between(94, 142) : between(66, 84);
  const flight = (Math.sqrt(vel * vel + 2 * acc * (FLOOR - 52 - y)) - vel) / acc;
  const item = {
    type,
    origin: x,
    originY: y,
    x,
    y,
    age: -delay,
    vel,
    acc,
    flight,
    drift: between(-18, 18),
    sway: fast ? 6 : 9,
    phase: between(0, TAU),
    size: fast ? 34 : 39
  };
  item.dest = fruitX(item, flight);
  fruits.push(item);
  run.lastDrop = item.dest;
  run.serial++;
}
function spawnLoneMushroom() {
  const night = run.transylvania;
  const target = night.first ? player.x : clamp(run.lastDrop + between(-0.43, 0.43) * W, 45, W - 45);
  const bough = nearestBough(visibleBoughs(), target);
  dropMushroom(
    bough,
    night.first ? player.x - ((W - 1000) / 2 + bough[0]) : between(-18, 18),
    0.48,
    false
  );
  night.first = false;
}
function makeCastleBolt(bough) {
  const branch = (bough[0] + (W - 1000) / 2) / W;
  const hit = clamp(branch + between(-0.085, 0.085), 0.16, 0.84);
  const sky = clamp(hit + (hit < 0.5 ? 1 : -1) * between(0.13, 0.27), 0.1, 0.9);
  return {
    hit,
    sky,
    facing: Math.random() < 0.5 ? -1 : 1,
    spread: between(0.93, 1.14),
    sparks: Array.from({ length: 22 }, () => ({
      angle: between(-2.99, -0.15),
      speed: between(55, 163),
      life: between(0.22, 0.72)
    }))
  };
}
function mushroomWave(kind) {
  const night = run.transylvania,
    branches = visibleBoughs();
  const near = nearestBough(branches, clamp(player.x + between(-170, 170), 62, W - 62));
  const index = branches.indexOf(near);
  const dir = index <= 1 ? 1 : index >= branches.length - 2 ? -1 : Math.random() < 0.5 ? -1 : 1;
  // Pods on three neighboring limbs let the child follow the shower across the path.
  const pods = [near, branches[index + dir], branches[index + 2 * dir]];
  const count = Math.floor(between(10, 15));
  for (let j = 0; j < count; j++) {
    const pod = Math.min(2, Math.floor((j * 3) / count));
    dropMushroom(pods[pod], between(-31, 31), between(0.03, 0.18) + pod * 0.32 + j * 0.023, true);
  }
  night.event = kind;
  night.started = run.t;
  night.strike = kind === "lightning" ? makeCastleBolt(near) : null;
  night.thunderAt = kind === "lightning" ? run.t + castleContactAt : 0;
  if (kind === "quake") {
    night.quakeAt = run.clock;
    night.quakePan = clamp((near[0] - 500) / 1200, -0.38, 0.38);
    Sound.fx("quake", 0, night.quakePan);
  }
  run.spawnIn = between(1.5, 2);
  const cue = kind === "quake" ? t("event.quake") : t("event.lightning");
  showToast(cue, "capAmber", 1.05);
}
function updateTransylvania() {
  const night = run.transylvania,
    remaining = chapters[run.level].duration - run.clock;
  if (night.thunderAt && run.t >= night.thunderAt) {
    night.thunderAt = 0;
    Sound.fx("castleThunder", 0, (night.strike.hit - 0.5) * 1.38);
  }
  if (run.clock >= night.nextEvent && remaining > castleQuakeEnd + 0.1) {
    if (!night.eventPair.length)
      night.eventPair = Math.random() < 0.5 ? ["quake", "lightning"] : ["lightning", "quake"];
    mushroomWave(night.eventPair.pop());
    night.nextEvent = run.clock + between(6.7, 9.6);
  } else if (run.spawnIn <= 0 && remaining > 2.7 && fruits.length < 19) {
    spawnLoneMushroom();
    run.spawnIn = between(1.08, 1.54);
  }
}
function catchMushroom(f, rim) {
  run.caught++;
  run.score = run.caught;
  run.streak++;
  run.longest = Math.max(run.longest, run.streak);
  run.misses = 0;
  run.mood = clamp(run.mood + 0.13, 0, 1);
  run.react = 1;
  run.emotion = 1;
  player.lift = 0.23;
  burst(f.x, rim, "bluecap");
  floatWord(f.x, rim - 13, "+1", capColors[f.type]);
  Sound.fx("cap", run.caught, (f.x / W - 0.5) * 1.25);
  if (run.streak % 3 === 0 && run.magic <= 0) {
    run.magic = 4.2;
    burst(player.x, rim, "magic");
    Sound.fx("magic");
  }
  refreshHUD();
}
function missMushroom(f, y) {
  run.misses++;
  run.streak = 0;
  run.mood = clamp(run.mood - 0.045, 0, 1);
  run.react = 0.65;
  run.emotion = -1;
  burst(f.x, y, "miss");
  if (run.t - run.transylvania.lastMissSound > 0.34) {
    Sound.fx("miss", 0, f.x / W - 0.5);
    run.transylvania.lastMissSound = run.t;
  }
  refreshHUD();
}

// Coordinates follow the stone plinths and the receding edges of the cobbled path.
const vigilCandles = [
  [34, 353, 25],
  [50, 350, 36],
  [65, 351, 21],
  [82, 352, 29],
  [14, 429, 25],
  [29, 426, 30],
  [46, 425, 18],
  [112, 419, 19],
  [124, 419, 26],
  [136, 419, 15],
  [195, 275, 16],
  [206, 274, 21],
  [216, 276, 13],
  [211, 412, 19],
  [223, 412, 14],
  [278, 422, 16],
  [290, 421, 22],
  [302, 423, 12],
  [380, 418, 14],
  [389, 418, 18],
  [630, 420, 17],
  [641, 421, 12],
  [701, 421, 19],
  [715, 419, 25],
  [727, 421, 14],
  [800, 418, 16],
  [812, 417, 22],
  [823, 417, 13],
  [915, 352, 23],
  [930, 350, 34],
  [946, 352, 25],
  [960, 351, 17],
  [928, 428, 17],
  [940, 426, 25],
  [955, 426, 30],
  [971, 427, 19]
];
const castleBats = (() => {
  let state = 795118;
  function pick() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  return Array.from({ length: 34 }, (_, i) => {
    const depth = i < 13 ? 0 : i < 25 ? 1 : 2;
    return {
      x: pick(),
      y: 65 + pick() * (depth === 2 ? 254 : 192),
      phase: pick() * TAU,
      dir: pick() < 0.5 ? -1 : 1,
      speed: [24, 36, 56][depth] + pick() * 17,
      span: [24, 42, 68][depth] + pick() * 12,
      flap: 3.8 + pick() * 2.4,
      depth
    };
  });
})();
function drawCastleBats() {
  const t = run.t,
    flightTime = reduced ? t * 0.4 : t;
  const since = t - run.transylvania.started;
  const scatter =
    since < 2.4 && !reduced ? Math.sin((Math.PI * since) / 2.4) * Math.exp(-0.65 * since) : 0;
  for (const b of castleBats) {
    const span = W + 125;
    let x = ((((b.x * span + b.dir * flightTime * b.speed) % span) + span) % span) - 62;
    const turn = flightTime * (0.55 + 0.09 * b.depth) + b.phase;
    const wing = [0, 1, 2, 1][Math.floor(flightTime * b.flap + b.phase * 3) % 4];
    const y =
      b.y +
      Math.sin(turn) * (7 + 6 * b.depth) +
      Math.sin(turn * 2.2 + b.phase) * 4 -
      scatter * (24 + 13 * b.depth);
    x += Math.sin(turn * 0.74) * 12 + b.dir * scatter * 27;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(b.dir, 1);
    ctx.rotate(Math.cos(turn) * 0.1);
    ctx.globalAlpha = [0.7, 0.9, 1][b.depth];
    ctx.drawImage(pictures["bat" + wing], -b.span * 0.5, -b.span * 0.4, b.span, b.span * 0.8);
    ctx.restore();
  }
}
function drawVigil() {
  const side = (W - 1000) / 2;
  for (let i = 0; i < vigilCandles.length; i++) {
    const [x, y, size] = vigilCandles[i],
      xx = x + side;
    if (xx < -size || xx > W + size) continue;
    ctx.drawImage(pictures.candle, xx - size / 2, y - size, size, size);
    drawFlame(xx, y - size * 0.91, size * 0.25, i * 2.17);
  }
}
function drawCastleLightning() {
  const night = run.transylvania,
    bolt = night.strike,
    age = run.t - night.started;
  if (!bolt || age <= 0 || age >= castleStrikeEnd) return;
  const ground = FLOOR + 3,
    top = -9,
    reach = ground - top;
  const startX = bolt.sky * W,
    hitX = bolt.hit * W,
    after = age - castleContactAt;
  const reveal = clamp(age / castleContactAt, 0, 1);
  const width = Math.min(W * 0.57, 392 * bolt.spread),
    height = reach / 0.982;
  const strength = after < 0 ? 0.34 + 0.44 * reveal : 1 - clamp((after - 0.26) / 0.81, 0, 1);
  ctx.save();
  if (strength > 0) {
    ctx.save();
    if (reveal < 1) {
      ctx.beginPath();
      ctx.rect(0, top, W, reach * reveal);
      ctx.clip();
    }
    ctx.globalAlpha = strength * (reduced ? 0.72 : 1);
    // The sprite's contact is at (49.6%,98.2%). The shear places it exactly on the cobbles.
    ctx.translate(startX, top);
    ctx.transform(bolt.facing, 0, (hitX - startX) / reach, 1, 0, 0);
    ctx.drawImage(pictures.castleBolt, -width * 0.496, 0, width, height);
    ctx.restore();
  }
  if (after >= 0) {
    ctx.translate(hitX, ground);
    const fade = Math.max(0, 1 - after / (castleStrikeEnd - castleContactAt));
    ctx.globalAlpha = fade * (reduced ? 0.5 : 0.95);
    ctx.save();
    ctx.scale(1, 0.21);
    glow(0, 0, 96 + after * 58, "rgba(188,166,255,.85)");
    ctx.restore();
    if (!reduced) {
      const radius = 9 + 93 * Math.min(1, after / 0.65);
      ctx.globalAlpha = 0.81 * Math.max(0, 1 - after / 0.7);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * 0.16, 0, 0, TAU);
      ctx.strokeStyle = "#d7c6ff";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      for (const s of bolt.sparks) {
        if (after >= s.life) continue;
        const vx = Math.cos(s.angle) * s.speed,
          vy = Math.sin(s.angle) * s.speed;
        const x = vx * after,
          y = vy * after + 83 * after * after;
        ctx.globalAlpha = (1 - after / s.life) * 0.97;
        strokePath(ctx, "#eee4ff", 1.7, (c) => {
          c.moveTo(x - vx * 0.025, y - vy * 0.025);
          c.lineTo(x, y);
        });
      }
    }
    ctx.globalAlpha = fade * fade * (reduced ? 0.58 : 0.97);
    fourStar(ctx, 0, -2, Math.max(2, 13 * fade), "#fff6cd");
  }
  ctx.restore();
}
let paintedQuake = null;
const stageFrame = document.querySelector(".gameframe");
function quakePose() {
  const night = run.transylvania;
  if (!night || night.event !== "quake") return null;
  const age = run.clock - night.quakeAt;
  if (age <= 0 || age >= castleQuakeEnd) return null;
  const pulse = (at) => Math.exp(-((age - at) ** 2) / 0.041);
  const strength =
    Math.min(1, age / 0.07, (castleQuakeEnd - age) / 0.47) *
    (0.37 +
      0.56 * pulse(0.18) +
      0.58 * pulse(0.74) +
      0.57 * pulse(1.35) +
      0.49 * pulse(2.03) +
      0.3 * pulse(2.63));
  const t = age * (reduced ? 0.5 : 1);
  const dx = Math.round(
    W *
      (reduced ? 0.011 : 0.047) *
      strength *
      (0.72 * Math.sin(t * 30.2) + 0.28 * Math.sin(t * 49.6 + 0.68))
  );
  const dy = Math.round(
    H *
      (reduced ? 0.009 : 0.043) *
      strength *
      (0.7 * Math.cos(t * 33.5 + 0.91) + 0.3 * Math.sin(t * 45.1))
  );
  return { age, dx, dy, zoom: 1 + strength * (reduced ? 0.025 : 0.103) };
}
function resumeQuakeSound() {
  const night = run?.transylvania;
  if (mode !== "playing" || night?.event !== "quake") return;
  const offset = run.clock - night.quakeAt;
  if (offset >= 0 && offset < castleQuakeEnd - 0.1) Sound.fx("quake", offset, night.quakePan);
}
function setStagePose(pose) {
  paintedQuake = pose;
  if (pose) {
    const dx = (pose.dx / W) * 100,
      dy = (pose.dy / H) * 76;
    stageFrame.style.transform = "translate(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px)";
  } else if (stageFrame.style.transform) stageFrame.style.removeProperty("transform");
}
const cobbleCracks = [
  [
    [0.05, 462],
    [0.1, 456],
    [0.13, 462],
    [0.17, 455],
    [0.2, 457],
    [0.24, 445],
    [0.28, 448],
    [0.31, 438]
  ],
  [
    [0.41, 487],
    [0.45, 481],
    [0.47, 474],
    [0.5, 475],
    [0.53, 462],
    [0.57, 459],
    [0.58, 451],
    [0.64, 445]
  ],
  [
    [0.7, 451],
    [0.75, 450],
    [0.78, 460],
    [0.82, 457],
    [0.85, 465],
    [0.88, 461],
    [0.9, 469],
    [0.97, 475]
  ]
];
function drawQuakeDust() {
  const pose = paintedQuake;
  if (!pose) return;
  const age = pose.age,
    fade = clamp((castleQuakeEnd - age) / 0.52, 0, 1);
  ctx.save();
  for (const [i, line] of cobbleCracks.entries()) {
    const extent = clamp((age - i * 0.1) * 2.4, 0, 1) * (line.length - 1);
    if (!extent) continue;
    const whole = Math.floor(extent),
      last = line[whole],
      next = line[Math.min(whole + 1, line.length - 1)];
    const tipX = W * (last[0] + (next[0] - last[0]) * (extent - whole)),
      tipY = last[1] + (next[1] - last[1]) * (extent - whole);
    for (const [color, width, offset] of [
      ["#d2aec7", 4, 1.8],
      ["#2b192f", 3.6, 0]
    ]) {
      ctx.globalAlpha = 0.9 * fade;
      strokePath(ctx, color, width, (c) => {
        c.moveTo(line[0][0] * W, line[0][1] + offset);
        for (let k = 1; k <= whole; k++) c.lineTo(line[k][0] * W, line[k][1] + offset);
        c.lineTo(tipX, tipY + offset);
      });
    }
  }
  for (let i = 0; i < (reduced ? 20 : 45); i++) {
    const a = motes[i],
      begin = (i % 5) * 0.52 + a.r * 0.23,
      u = age - begin;
    if (u <= 0 || u > 0.7) continue;
    const distance = (1.1 + a.y) * 58;
    const x = a.x * (W - 50) + 25 + Math.cos(a.p) * u * 38,
      y = 442 + 37 * a.y - distance * 4 * u * (0.7 - u);
    ctx.globalAlpha = fade * (1 - u / 0.7);
    ctx.fillStyle = "#574157";
    ctx.fillRect(x | 0, y | 0, 4 + a.r * 5, 3 + a.r * 4);
    ctx.fillStyle = i % 3 ? "#d4b4c6" : "#a993b0";
    ctx.fillRect(x | 0, (y - 1) | 0, 3 + a.r * 4, 2 + a.r * 2);
  }
  ctx.restore();
}
