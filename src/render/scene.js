const facePlacement = [
  [532, 268, 137],
  [532, 268, 137],
  [532, 268, 137],
  [531, 268, 137],
  [530, 267, 140],
  [523, 267, 140],
  [536, 260, 142],
  [528, 287, 133],
  [525, 247, 148],
  [536, 251, 149],
  [535, 257, 145],
  [510, 224, 139],
  null, // The garden positions its growing tree dynamically.
  [500, 170, 150]
];
const treeX = () =>
  run?.garden ? gardenTreeX() : (W - 1000) / 2 + facePlacement[run ? run.level : 0][0];
const treeY = () => (run?.garden ? gardenFaceY() : facePlacement[run ? run.level : 0][1]);
function ellipse(c, x, y, rx, ry, fill, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), angle, 0, TAU);
  c.fillStyle = fill;
  c.fill();
}
function strokePath(c, color, width, draw) {
  c.beginPath();
  draw(c);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.stroke();
}
function filled(c, color, draw) {
  c.beginPath();
  draw(c);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
const eyeProfiles = [
  [
    {
      x: 94.9,
      y: 108.0,
      w: 44,
      h: 36,
      path: [
        72, 113, 75, 106, 77, 104, 80, 101, 83, 98, 85, 96, 88, 94, 91, 92, 94, 91, 96, 90, 99, 90, 102,
        89, 104, 89, 107, 89, 110, 92, 112, 95, 115, 104, 115, 110, 112, 117, 110, 119, 107, 121, 104,
        122, 102, 123, 99, 123, 96, 124, 94, 124, 91, 124, 88, 124, 85, 124, 83, 123, 80, 123, 77, 122,
        75, 121, 72, 115
      ]
    },
    {
      x: 182.4,
      y: 108.8,
      w: 43,
      h: 36,
      path: [
        163, 103, 166, 96, 168, 93, 171, 91, 174, 90, 176, 90, 179, 91, 181, 91, 184, 92, 187, 94, 189,
        96, 192, 98, 194, 99, 197, 101, 200, 105, 202, 107, 205, 114, 205, 115, 202, 121, 200, 122, 197,
        123, 194, 124, 192, 124, 189, 125, 187, 125, 184, 125, 181, 125, 179, 124, 176, 123, 174, 122,
        171, 121, 168, 120, 166, 118, 163, 111
      ]
    }
  ],
  [
    {
      x: 94.0,
      y: 107.4,
      w: 43,
      h: 36,
      path: [
        72, 112, 75, 104, 77, 102, 80, 98, 82, 96, 85, 93, 88, 92, 90, 91, 93, 90, 96, 89, 98, 89, 101,
        90, 104, 91, 106, 92, 109, 94, 111, 96, 114, 104, 114, 111, 111, 118, 109, 120, 106, 121, 104,
        122, 101, 122, 98, 123, 96, 123, 93, 124, 90, 123, 88, 123, 85, 123, 82, 122, 80, 122, 77, 121,
        75, 120, 72, 116
      ]
    },
    {
      x: 183.0,
      y: 107.5,
      w: 43,
      h: 36,
      path: [
        163, 105, 166, 97, 168, 94, 171, 92, 174, 91, 176, 90, 179, 89, 181, 89, 184, 90, 187, 91, 189,
        92, 192, 94, 194, 95, 197, 98, 200, 101, 202, 105, 205, 112, 205, 114, 202, 120, 200, 121, 197,
        122, 194, 123, 192, 123, 189, 123, 187, 123, 184, 123, 181, 124, 179, 123, 176, 122, 174, 122,
        171, 121, 168, 120, 166, 118, 163, 111
      ]
    }
  ],
  [
    {
      x: 94.1,
      y: 107.3,
      w: 43,
      h: 35,
      path: [
        72, 111, 75, 105, 77, 101, 80, 98, 82, 96, 85, 93, 88, 92, 90, 91, 93, 90, 96, 89, 98, 89, 101,
        90, 104, 91, 106, 92, 109, 94, 111, 96, 114, 104, 114, 111, 111, 118, 109, 119, 106, 121, 104,
        122, 101, 122, 98, 123, 96, 123, 93, 123, 90, 123, 88, 123, 85, 122, 82, 122, 80, 121, 77, 120,
        75, 120, 72, 115
      ]
    },
    {
      x: 182.5,
      y: 107.1,
      w: 43,
      h: 35,
      path: [
        162, 107, 165, 99, 167, 96, 170, 92, 172, 91, 175, 90, 178, 89, 180, 89, 183, 89, 186, 91, 188,
        91, 191, 93, 194, 95, 196, 97, 199, 100, 201, 103, 204, 111, 204, 114, 201, 118, 199, 119, 196,
        120, 194, 121, 191, 122, 188, 122, 186, 123, 183, 123, 180, 123, 178, 123, 175, 122, 172, 121,
        170, 120, 167, 119, 165, 117, 162, 110
      ]
    }
  ],
  [
    {
      x: 96.0,
      y: 101.7,
      w: 41,
      h: 33,
      path: [
        74, 105, 76, 100, 79, 96, 82, 92, 84, 91, 86, 89, 89, 88, 92, 87, 94, 86, 96, 85, 99, 85, 102,
        87, 104, 87, 106, 89, 109, 91, 112, 95, 114, 102, 114, 110, 112, 115, 109, 116, 106, 117, 104,
        117, 102, 116, 99, 116, 96, 115, 94, 114, 92, 114, 89, 112, 86, 112, 84, 111, 82, 111, 79, 110,
        76, 110, 74, 108
      ]
    },
    {
      x: 181.0,
      y: 102.0,
      w: 41,
      h: 32,
      path: [
        163, 101, 166, 93, 168, 91, 170, 90, 173, 88, 176, 87, 178, 86, 180, 86, 183, 86, 186, 87, 188,
        88, 190, 89, 193, 91, 196, 94, 198, 96, 200, 99, 203, 107, 203, 109, 200, 110, 198, 111, 196,
        111, 193, 111, 190, 112, 188, 113, 186, 114, 183, 115, 180, 115, 178, 116, 176, 116, 173, 117,
        170, 117, 168, 117, 166, 116, 163, 109
      ]
    }
  ]
];
const eyePaths = eyeProfiles.map((pair) =>
  pair.map((eye) => {
    const path = new Path2D();
    path.moveTo(eye.path[0], eye.path[1]);
    for (let i = 2; i < eye.path.length; i += 2) path.lineTo(eye.path[i], eye.path[i + 1]);
    path.closePath();
    return path;
  })
);
function drawFace() {
  if (drawFestivalFace()) return;
  const dizzy = run.dizzyUntil > run.t;
  let expression = clamp((run.shownMood - 0.49) * 2, -1, 1);
  if (run.emotion === 1) {
    const joy = run.react * 0.8;
    expression = expression * (1 - joy) + 0.99 * joy;
  } else if (run.emotion === -1) expression -= 0.22 * run.react;
  if (dizzy || run.fireworks.length || run.starEyes > run.t || mode === "celebrate" || mode === "result")
    expression = 1;
  if (run.tears > run.t) expression = -1;
  const i = expression < -0.49 ? 0 : expression < -0.09 ? 1 : expression < 0.51 ? 2 : 3;
  const moonlit = !!run.transylvania;
  const img = pictures[(moonlit ? "nightFace" : "face") + i];
  if (!img) return;
  const gardenJoy = run.garden?.phase === "awake";
  const age = gardenJoy ? Math.max(0, run.t - run.garden.awakeAt) : 0;
  const height = run.garden ? gardenTreeHeight() * 0.265 : facePlacement[run.level][2],
    scale = height / img.height;
  const blinkPhase = (run.t + 1.25) % 5.7;
  let blink = reduced || blinkPhase > 0.21 ? 0 : Math.sin((blinkPhase / 0.21) * Math.PI);
  if (gardenJoy && !reduced) {
    for (const laugh of [1.48, 2.92, 4.08, 5.44]) {
      const u = (age - laugh) / 0.26;
      if (u > 0 && u < 1) blink = Math.max(blink, 0.92 * Math.sin(Math.PI * u));
    }
  }
  ctx.save();
  ctx.translate(
    treeX(),
    treeY() - (reduced ? 0 : run.emotion === 1 ? Math.sin(run.react * Math.PI) * 1.4 : 0)
  );
  const spin = reduced ? 0 : Math.max(0, run.t - (run.dizzyUntil - DIZZY_SECONDS)) * 3.6;
  const sway =
    dizzy && !reduced ? 0.046 * Math.sin(spin) * Math.min(1, (run.dizzyUntil - run.t) * 3) : 0;
  ctx.rotate(run.look * 0.009 + sway);
  ctx.scale(scale, scale);
  ctx.translate(-img.width / 2, -img.height / 2);
  ctx.imageSmoothingEnabled = false;
  if (gardenJoy && !reduced) {
    // Open the smile on each laugh while the nose and pupils stay on the trunk.
    const seam = 140,
      chin = 207,
      stretch = 1 + 0.16 * Math.sin(age * 8.6);
    const open = (chin - seam) * stretch;
    ctx.drawImage(img, 0, 0, img.width, seam, 0, 0, img.width, seam);
    ctx.drawImage(img, 0, seam, img.width, chin - seam, 0, seam, img.width, open);
    ctx.drawImage(
      img,
      0,
      chin,
      img.width,
      img.height - chin,
      0,
      seam + open,
      img.width,
      img.height - chin
    );
  } else ctx.drawImage(img, 0, 0);
  eyeProfiles[i].forEach((eye, side) => {
    ctx.save();
    ctx.clip(eyePaths[i][side]);
    const xx = eye.x + run.look * eye.w * (dizzy ? 0.07 : 0.24),
      yy = eye.y + eye.h * run.lookY * 0.31;
    const rx = eye.w * 0.22,
      ry = eye.h * 0.32;
    if (run.starEyes > run.t) {
      drawPupilStar(eye.x, eye.y, eye.w, eye.h, side);
    } else if (dizzy) {
      ellipse(ctx, xx, yy, rx * 1.48, ry * 1.22, "#f2e4b4");
      strokePath(ctx, "#56416b", 2.8, (c) => {
        const end = TAU * 1.75;
        for (let k = 0; k <= 40; k++) {
          const t = k / 40,
            r = 0.09 + 0.91 * t,
            a = (side ? -1 : 1) * (spin + t * end);
          const x = xx + Math.cos(a) * rx * 1.36 * r,
            y = yy + Math.sin(a) * ry * 1.08 * r;
          if (k === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
      });
    } else {
      ellipse(ctx, xx, yy, rx * 1.14, ry * 1.06, moonlit ? "#602a41" : "#5d3f28");
      ellipse(ctx, xx, yy - 0.5, rx, ry, moonlit ? "#d29555" : "#ab7135");
      ellipse(ctx, xx + 0.25, yy + 0.3, rx * 0.72, ry * 0.8, moonlit ? "#2a1932" : "#30291f");
      ellipse(
        ctx,
        xx - rx * 0.34,
        yy - ry * 0.47,
        Math.max(1.7, rx * 0.27),
        Math.max(2, ry * 0.22),
        "#fff9da"
      );
    }
    if (blink > 0.01) {
      const l = eye.x - eye.w * 0.64,
        r = eye.x + eye.w * 0.64,
        top = eye.y - eye.h * 0.76,
        y = top + eye.h * 1.43 * blink;
      const grad = ctx.createLinearGradient(0, top, 0, y + 2);
      grad.addColorStop(0, moonlit ? "#5f394f" : "#9f592a");
      grad.addColorStop(0.78, moonlit ? "#915c70" : "#c17d37");
      grad.addColorStop(1, moonlit ? "#472638" : "#744125");
      filled(ctx, grad, (c) => {
        c.moveTo(l, top);
        c.lineTo(r, top);
        c.lineTo(r, y);
        c.quadraticCurveTo(eye.x, y + eye.h * 0.26, l, y);
      });
      strokePath(ctx, moonlit ? "#44253b" : "#704226", 2, (c) => {
        c.moveTo(l, y);
        c.quadraticCurveTo(eye.x, y + eye.h * 0.26, r, y);
      });
    }
    ctx.restore();
  });
  ctx.restore();
  if (run.tears > run.t) drawTreeTears();
  if (dizzy) {
    ctx.save();
    ctx.strokeStyle = "#d2ddff";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(treeX(), 203, 46, 8, -0.11, 0.18 * Math.PI, 1.04 * Math.PI);
    ctx.stroke();
    for (let j = 0; j < 3; j++) {
      const a = spin * 0.77 + (j * TAU) / 3,
        x = treeX() + Math.cos(a) * 47,
        y = 201 + Math.sin(a) * 8;
      fourStar(ctx, x, y, 4, j === 1 ? "#fff0a6" : "#c8f6ff");
    }
    ctx.restore();
  }
}
let randomSeed = 16441;
function seeded() {
  randomSeed = (Math.imul(randomSeed, 1103515245) + 12345) >>> 0;
  return randomSeed / 4294967296;
}
const motes = Array.from({ length: 54 }, () => ({
  x: seeded(),
  y: seeded(),
  r: seeded(),
  p: seeded() * TAU
}));
function fourStar(c, x, y, r, color) {
  x = Math.round(x);
  y = Math.round(y);
  r = Math.max(1, Math.round(r));
  c.fillStyle = color;
  c.fillRect(x - r, y, 2 * r + 1, 1);
  c.fillRect(x, y - r, 1, 2 * r + 1);
  if (r > 2) c.fillRect(x - 1, y - 1, 3, 3);
}
function weather() {
  if (run.storm) {
    drawStorm();
    return;
  }
  const s = run.level === 7 || run.level === 4 ? 3 : run.level === 5 ? 0 : run.level,
    t = run.t;
  const amount = reduced ? 5 : s === 3 ? (run.level === 4 ? 16 : 36) : s === 2 ? 20 : 18;
  for (let i = 0; i < amount; i++) {
    const a = motes[i];
    let x, y, alpha;
    if (s === 3) {
      x = ((a.x * (W + 24) + t * (7 + a.r * 12) + Math.sin(t * 0.9 + a.p) * 8) % (W + 24)) - 12;
      y = ((a.y * (H + 15) + t * (14 + 19 * a.r)) % (H + 15)) - 8;
      ctx.globalAlpha = 0.42 + a.r * 0.48;
      if (i % 8 === 0) fourStar(ctx, x, y, 2, "#eff9f5");
      else {
        ctx.fillStyle = "#e2f3f0";
        ctx.fillRect(x | 0, y | 0, a.r > 0.56 ? 2.6 : 1.7, a.r > 0.56 ? 2.6 : 1.7);
      }
    } else if (s === 2) {
      x = ((a.x * (W + 60) + t * (19 + a.r * 25) + Math.sin(t * 0.7 + a.p) * 17) % (W + 60)) - 30;
      y = ((a.y * (H + 35) + t * (14 + 18 * a.r)) % (H + 35)) - 17;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a.p + Math.sin(t * 2 + a.p) * 0.85);
      ctx.scale(0.8 + Math.abs(Math.sin(t + a.p)) * 0.4, 1);
      ctx.globalAlpha = 0.73;
      ctx.fillStyle = ["#f2b351", "#de7e45", "#a86238"][i % 3];
      ctx.fillRect(-3, 0, 6, 2);
      ctx.fillRect(-1, -1, 3, 4);
      ctx.restore();
    } else {
      x = ((a.x * (W + 28) + Math.sin(t * 0.35 + a.p) * 12 + t * (s === 0 ? 3 : 2)) % (W + 28)) - 14;
      y = ((a.y * (H - 110) + Math.sin(t * 0.66 + a.p) * 8 + (s === 0 ? t * 4 : 0)) % (H - 97)) + 38;
      alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.7 + a.p));
      ctx.globalAlpha = alpha;
      if (s === 0 && i % 3 === 0) {
        ctx.fillStyle = "#ffe1df";
        ctx.fillRect(x | 0, y | 0, 4, 2);
        ctx.fillRect((x + 1) | 0, (y - 1) | 0, 2, 2);
      } else fourStar(ctx, x, y, i % 5 === 0 ? 2 : 1, "#fff5be");
    }
    ctx.globalAlpha = 1;
  }
}
function drawHint(f) {
  if (f.type === "candy" && f.age < f.flight * 0.58) return;
  if (run.transylvania) {
    if (f.age < f.flight * 0.4) return;
    ctx.save();
    ctx.globalAlpha = 0.28 + 0.44 * clamp(f.age / f.flight, 0, 1);
    ellipse(ctx, f.dest, FLOOR, 10, 2.1, capColors[f.type]);
    ctx.restore();
    return;
  }
  const fall = clamp(f.age / f.flight, 0, 1);
  ctx.save();
  ctx.globalAlpha = 0.38 + fall * 0.34;
  ellipse(ctx, f.dest, FLOOR + 1, 15 + 3 * fall, 3.5, "#573e2d");
  ctx.strokeStyle =
    f.type === "icicle"
      ? "#ff9b76"
      : f.type === "bluecap"
        ? "#c4cfff"
        : f.type === "ice"
          ? "#f1fdff"
          : "#ffec9e";
  ctx.lineWidth = 1.6;
  ctx.setLineDash([3.7, 3]);
  ctx.beginPath();
  ctx.ellipse(f.dest, FLOOR + 1, 17, 4.5, 0, 0, TAU);
  ctx.stroke();
  if (f.type === "icicle") {
    ctx.setLineDash([]);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(f.dest - 5, FLOOR - 3);
    ctx.lineTo(f.dest + 5, FLOOR + 4);
    ctx.moveTo(f.dest + 5, FLOOR - 3);
    ctx.lineTo(f.dest - 5, FLOOR + 4);
    ctx.stroke();
  }
  ctx.restore();
}
function drawFruit(f) {
  const size = f.size,
    x = f.x,
    y = f.y;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(f.age < 0 ? 0.13 * Math.sin(f.age * 20) : Math.sin(f.age * 2.7 + f.phase) * 0.11);
  if (f.type === "wishstar") drawStarTrail(f);
  if (f.type === "gold" || f.type === "ice" || f.type === "bluecap") {
    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 29);
    grad.addColorStop(
      0,
      f.type === "gold" ? "#ffde819a" : f.type === "bluecap" ? "#9b9dff99" : "#d3efff88"
    );
    grad.addColorStop(1, "#ffffff00");
    ctx.fillStyle = grad;
    ctx.fillRect(-29, -29, 58, 58);
  }
  if (f.age >= 0 && !reduced) {
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = f.type === "ice" ? "#e7f9ff" : "#fff0ac";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-size * 0.26, -size * 0.55);
    ctx.lineTo(-size * 0.3, -size * 0.77);
    ctx.moveTo(size * 0.24, -size * 0.48);
    ctx.lineTo(size * 0.22, -size * 0.65);
    ctx.stroke();
    ctx.restore();
  }
  ctx.shadowColor = "#293221b8";
  ctx.shadowBlur = 2;
  ctx.shadowOffsetY = 2;
  const skin =
    f.type === "digit"
      ? "digit" + f.digit
      : f.type === "letter"
        ? tileKey(f.letter)
        : f.type === "candy"
          ? ["candy", "candyMint", "candyHoney"][f.tint]
          : f.type;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(Art.get(skin), -size / 2, -size / 2, size, size);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if (f.type === "icicle") {
    filled(ctx, "#533d44", (c) => {
      c.moveTo(11, -18);
      c.lineTo(19, -26);
      c.lineTo(27, -18);
      c.lineTo(19, -10);
    });
    filled(ctx, "#ffc58c", (c) => {
      c.moveTo(13, -18);
      c.lineTo(19, -24);
      c.lineTo(25, -18);
      c.lineTo(19, -12);
    });
    ctx.fillStyle = "#563a3d";
    ctx.fillRect(18, -21, 2, 5);
    ctx.fillRect(18, -15, 2, 1);
  }
  if (f.age < 0) {
    const pulse = Math.sin((f.age + 0.73) * 12);
    ctx.globalAlpha = 0.65 + 0.3 * pulse;
    fourStar(ctx, -size * 0.54, -7, 3, "#fffad8");
    fourStar(ctx, size * 0.49, 6, 2, "#ffdf7b");
  } else if (f.type === "gold" || f.type === "ice") {
    const a = f.age * 3.5 + f.phase;
    fourStar(ctx, 21 * Math.cos(a), 18 * Math.sin(a), 3, "#fffae3");
  }
  ctx.restore();
}
function drawPlayer() {
  const g = poseGeometry();
  if (!g.img) return;
  const xx = Math.round(player.x),
    yy = Math.round(g.top),
    magic = run.magic > 0;
  const air = Math.max(0.48, 1 - (player.jumpZ || 0) / 240);
  ellipse(
    ctx,
    xx - player.dir * 10,
    FLOOR + 1,
    30 * air,
    5.5 * air,
    run.level === 3 || run.level === 7 ? "#344c6d79" : "#51493679"
  );
  ctx.save();
  ctx.translate(xx, yy);
  ctx.scale(player.dir === 1 ? -1 : 1, 1);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(g.img, g.left, 0, g.w, g.h);
  ctx.restore();
  if (magic) {
    const y = g.rim + 1;
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pictures.largeBasket, xx - 50, Math.round(y - 12), 100, 46);
    for (let j = 0; j < 3; j++) {
      const a = (reduced ? 0 : run.t * 2.5) + (j * TAU) / 3;
      fourStar(ctx, xx + Math.cos(a) * 55, y - 3 + Math.sin(a) * 14, 2, "#fff1a1");
    }
    ctx.restore();
  }
  if (run.storm) drawBasketLeaves(xx, g.rim, magic);
  if (run.frozenUntil) drawIceAroundMarcinka(xx - player.dir * 11);
}
function drawIceAroundMarcinka(x) {
  const y = FLOOR,
    seconds = Math.ceil(Math.max(0, run.frozenUntil - run.clock));
  ctx.save();
  ctx.translate(x, y);
  const shell = (c) => {
    c.moveTo(-42, -7);
    c.lineTo(-44, -73);
    c.lineTo(-32, -110);
    c.lineTo(-12, -119);
    c.lineTo(2, -114);
    c.lineTo(15, -123);
    c.lineTo(37, -103);
    c.lineTo(45, -63);
    c.lineTo(44, -10);
    c.lineTo(30, 1);
    c.lineTo(-29, 2);
    c.closePath();
  };
  const frost = ctx.createLinearGradient(-40, -100, 39, -12);
  frost.addColorStop(0, "#d9ffffaa");
  frost.addColorStop(0.38, "#a8e7fc49");
  frost.addColorStop(0.68, "#6fb9e64f");
  frost.addColorStop(1, "#a6f2ffb0");
  filled(ctx, frost, shell);
  strokePath(ctx, "#d2fdff", 2.4, shell);
  strokePath(ctx, "#a3dbf1", 1.8, (c) => {
    c.moveTo(-32, -110);
    c.lineTo(-23, -86);
    c.lineTo(-39, -9);
    c.moveTo(15, -123);
    c.lineTo(27, -98);
    c.lineTo(35, -16);
    c.lineTo(30, 1);
  });
  strokePath(ctx, "#edfefd", 2.4, (c) => {
    c.moveTo(-36, -66);
    c.lineTo(-28, -84);
    c.moveTo(25, -88);
    c.lineTo(29, -76);
  });
  if (seconds <= 4)
    strokePath(ctx, "#dafaff", 1.7, (c) => {
      c.moveTo(40, -56);
      c.lineTo(22, -42);
      c.lineTo(29, -29);
      c.lineTo(10, -12);
      c.moveTo(22, -42);
      c.lineTo(10, -47);
    });
  fourStar(ctx, -35, -88, 4, "#fffbe3");
  fourStar(ctx, 37, -27, 3, "#e7ffff");
  ctx.restore();
  const tagX = clamp(x, 32, W - 32),
    tagY = y - 142;
  ctx.fillStyle = "#21394d";
  ctx.fillRect(tagX - 25, tagY - 10, 50, 20);
  ctx.strokeStyle = "#cceff7";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(tagX - 25, tagY - 10, 50, 20);
  ctx.font = "14px Polana, sans-serif";
  ctx.fillStyle = "#effdff";
  ctx.textAlign = "center";
  ctx.fillText(seconds + " s", tagX, tagY + 5);
}
function paintLandscape() {
  if (!run || !pictures["world" + run.level]) return;
  const stamp = [run.level, W, landscape.width, landscape.height].join("/");
  if (stamp === landscapeStamp) return;
  background.setTransform(landscape.width / W, 0, 0, landscape.height / H, 0, 0);
  background.imageSmoothingEnabled = false;
  if (run.garden) background.drawImage(pictures.world12, 0, 0, W, H);
  else background.drawImage(pictures["world" + run.level], (W - 1000) / 2, 0, 1000, H);
  landscapeStamp = stamp;
}
function drawScene() {
  if (!run || !pictures["world" + run.level]) return;
  if (renderDpr !== (window.devicePixelRatio || 1)) fitWorld();
  setStagePose(quakePose());
  paintLandscape();
  ctx.save();
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = false;
  if (paintedQuake) {
    const { dx, dy, zoom } = paintedQuake;
    ctx.translate(W / 2 + dx, H / 2 + dy);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H / 2);
    ctx.drawImage(pictures["world" + run.level], (W - 1000) / 2, 0, 1000, H);
  }
  if (run.garden) {
    drawGarden();
  } else if (run.transylvania) {
    drawCastleBats();
    drawVigil();
    drawFace();
    drawQuakeDust();
  } else if (run.library) {
    drawLibraryScene();
  } else if (run.digits) {
    drawLabSignals();
    drawDigitalFace();
  } else {
    drawFestivalScenery();
    drawFace();
    weather();
    drawFestivalActors();
  }
  for (const f of fruits) drawHint(f);
  if (run.garden) {
    drawWateringGirl();
    drawGardenWater();
  } else drawPlayer();
  if (run.digits) drawBasketDigits();
  if (run.library) drawLibraryBasket();
  for (const f of fruits) drawFruit(f);
  for (const p of particles) {
    ctx.globalAlpha = clamp((p.life / p.ttl) * 1.4, 0, 1);
    if (p.streak) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.star ? 2.3 : 1.7;
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 0.047, p.y - p.vy * 0.047);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    if (p.star) fourStar(ctx, p.x, p.y, p.size, p.color);
    else {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x | 0, p.y | 0, p.size | 0, p.size | 0);
    }
  }
  ctx.globalAlpha = 1;
  ctx.font = "19px Polana, sans-serif";
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  for (const w of words) {
    ctx.globalAlpha = clamp(w.life * 2.4, 0, 1);
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = "#533f29";
    ctx.strokeText(w.value, w.x, w.y);
    ctx.fillStyle = w.color;
    ctx.fillText(w.value, w.x, w.y);
  }
  ctx.globalAlpha = 1;
  if (run.letters) drawLetterBubble();
  if (run.digits) drawSumBubble();
  if (run.transylvania) drawCastleLightning();
  ctx.restore();
}
let frameID = 0;
function frame(ms) {
  frameID = 0;
  if (mode !== "playing" && mode !== "celebrate") return;
  const elapsed = lastFrame ? Math.max(0, (ms - lastFrame) / 1000) : 0;
  lastFrame = ms;
  const frozenRemaining = Math.max(0, run.frozenUntil - run.clock);
  const limit = mode === "celebrate" && run.garden ? run.endIn + 0.02 : 0.12 + frozenRemaining;
  let dt = Math.min(elapsed, limit);
  // A slow frame still advances falling apples throughout an active freeze.
  const skipped = elapsed - dt;
  if (!frozenRemaining && (!run.transylvania || mode === "playing")) run.clock += skipped;
  while (dt > 0 && (mode === "playing" || mode === "celebrate")) {
    const part = Math.min(dt, 1 / 50);
    update(part);
    dt -= part;
  }
  if (frozenRemaining) run.clock += skipped;
  drawScene();
  if (mode === "playing" || mode === "celebrate") frameID = requestAnimationFrame(frame);
}
function startFrames() {
  lastFrame = run?.transylvania ? performance.now() : 0;
  if (!frameID) frameID = requestAnimationFrame(frame);
}
function stopFrames() {
  if (frameID) cancelAnimationFrame(frameID);
  frameID = 0;
  lastFrame = 0;
}

function realStar(x, y, r, fill, inner = 0.44) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      rr = i % 2 ? r * inner : r;
    const px = x + Math.cos(a) * rr,
      py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function glow(x, y, r, color) {
  const gradient = ctx.createRadialGradient(x, y, 0.5, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "rgba(255,208,112,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
