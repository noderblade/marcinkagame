function drawPupilStar(x, y, w, h, side) {
  const r = Math.min(w * 0.45, h * 0.5);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(reduced ? 0 : Math.sin(run.t * 3 + side * 0.25) * 0.13);
  ellipse(ctx, 0, 0, w * 0.43, h * 0.49, "#674626");
  ctx.scale(1.12, 1);
  realStar(0, 0, r, "#ffcd40");
  realStar(-0.4, -0.5, r * 0.57, "#fff4a1");
  ctx.restore();
}
function drawTreeTears() {
  const now = run.t - (run.tears - 3.1);
  ctx.save();
  for (const side of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const q = (now * 1.2 + j * 0.48 + (side > 0 ? 0.22 : 0)) % 1;
      const x = treeX() + side * (25 + Math.sin(q * 2.5) * 10),
        y = treeY() - 7 + q * q * 60;
      ctx.globalAlpha = Math.min(1, (1 - q) * 3) * Math.min(1, (run.tears - run.t) * 3);
      filled(ctx, "#5195bd", (c) => {
        c.moveTo(x, y - 6);
        c.bezierCurveTo(x + 1, y - 1, x + 7, y + 5, x, y + 7);
        c.bezierCurveTo(x - 8, y + 6, x - 1, y - 2, x, y - 6);
      });
      ellipse(ctx, x - 1, y + 2, 2.1, 3.1, "#b3f2ff");
    }
  }
  ctx.restore();
}
function drawFestivalFace() {
  const scared = run.fright > run.t,
    sick = run.sick > run.t;
  if (!scared && !sick) return false;
  const image = pictures[scared ? "scaredFace" : "sickFace"],
    height = facePlacement[run.level][2];
  if (!image) return false;
  const width = (height * image.width) / image.height;
  const fade = Math.min(1, ((scared ? run.fright : run.sick) - run.t) * 2.7);
  ctx.save();
  ctx.translate(
    treeX() + (reduced ? 0 : Math.sin(run.t * (scared ? 26 : 8)) * (scared ? 1.7 : 0.8) * fade),
    treeY()
  );
  if (!reduced) ctx.rotate(Math.sin(run.t * (scared ? 23 : 6)) * (scared ? 0.012 : 0.018) * fade);
  ctx.drawImage(image, -width / 2, -height / 2, width, height);
  ctx.restore();
  return true;
}
function drawFlame(x, y, size, phase) {
  const t = run.t,
    amplitude = reduced ? 0.28 : 1;
  const flicker = Math.sin(t * 6.3 + phase) * 0.54 + Math.sin(t * 10.1 + phase * 1.6) * 0.27;
  const h = size * (1 + 0.21 * flicker * amplitude),
    lean = size * 0.22 * Math.sin(t * 5.4 + phase) * amplitude;
  glow(x, y - 2, size * (2 + 0.22 * flicker * amplitude), "rgba(255,174,48,.44)");
  filled(ctx, "#fe9837", (c) => {
    c.moveTo(x + lean, y - h);
    c.bezierCurveTo(x + size * 0.1, y - h * 0.4, x + size * 0.46, y - h * 0.23, x + size * 0.22, y);
    c.quadraticCurveTo(x, y + size * 0.24, x - size * 0.23, y);
    c.quadraticCurveTo(x - size * 0.39, y - h * 0.31, x + lean, y - h);
  });
  ellipse(ctx, x, y - h * 0.23, size * 0.15, h * 0.32, "#fff2ae", lean * 0.07);
}
const candlePoints = [
  [171, 357, 7],
  [185, 343, 9],
  [200, 359, 6],
  [815, 365, 6],
  [830, 349, 9]
];
const christmasStars = [
  [110, 67, 7],
  [209, 121, 6],
  [333, 54, 5],
  [735, 93, 4],
  [807, 43, 7],
  [949, 34, 4],
  [527, 20, 9]
];
const treeLights = [
  [502, 55],
  [550, 58],
  [477, 97],
  [527, 82],
  [578, 107],
  [441, 104],
  [603, 123],
  [620, 151],
  [398, 146],
  [560, 146],
  [573, 179],
  [461, 201],
  [382, 204],
  [348, 222],
  [664, 205],
  [695, 227],
  [724, 242],
  [289, 270],
  [333, 260],
  [658, 260],
  [742, 264],
  [397, 240],
  [305, 303],
  [706, 287]
];
function drawFestivalScenery() {
  if (run.level < 4) return;
  const side = (W - 1000) / 2,
    t = run.t;
  if (run.level === 5) {
    const p = pinataSpot();
    ctx.save();
    ctx.lineCap = "round";
    strokePath(ctx, "#4a362c", 3.5, (c) => {
      c.moveTo(p.anchor, p.top);
      c.lineTo(p.x, p.y - 31);
    });
    strokePath(ctx, "#e4bd77", 1.4, (c) => {
      c.moveTo(p.anchor - 0.2, p.top);
      c.lineTo(p.x - 0.5, p.y - 31);
    });
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.drawImage(pictures.pinata, -49, -47, 98, 98);
    ctx.restore();
  } else if (run.level === 6) {
    candlePoints.forEach(([x, y, h], i) => drawFlame(side + x, y, h, i * 1.9));
    for (const [x, bottom, size, j] of [
      [254, 385, 28, 1.2],
      [727, 389, 31, 3.8]
    ]) {
      const left = side + x;
      ctx.drawImage(pictures.candle, left - size / 2, bottom - size, size, size);
      drawFlame(left, bottom - size * 0.91, size * 0.3, j);
    }
  } else if (run.level === 7) {
    ctx.save();
    christmasStars.forEach(([x, y, r], i) => {
      ctx.globalAlpha = 0.46 + 0.42 * (0.5 + 0.5 * Math.sin(t * 1.55 + i));
      glow(side + x, y, r * 1.9, "rgba(255,214,101,.6)");
      fourStar(ctx, side + x, y, r * 0.86, "#fff0ad");
    });
    treeLights.forEach(([x, y], i) => {
      const intensity = 0.5 + 0.5 * Math.sin(t * 2 + i * 2.3);
      ctx.globalAlpha = 0.42 + 0.5 * intensity;
      const color = ["#ffe68a", "#ffc095", "#abf1d2", "#ffd194"][i % 4];
      glow(side + x, y, 4.5 + intensity * 2.5, "rgba(255,195,77,.42)");
      ellipse(ctx, side + x, y, 1.5, 2.1, color);
    });
    ctx.restore();
  } else if (run.level === 4) {
    for (const [i, x] of [119, 295, 793, 882].entries()) {
      ctx.save();
      ctx.globalAlpha = 0.5 + 0.28 * Math.sin(t * 1.2 + i);
      fourStar(ctx, side + x, [106, 58, 132, 109][i], 2, "#fff0b5");
      ctx.restore();
    }
  }
}
function drawStarTrail(f) {
  ctx.save();
  const a = f.age * 5;
  for (let i = 1; i <= 4; i++) {
    ctx.globalAlpha = 1 - i * 0.17;
    fourStar(
      ctx,
      Math.sin(a - i * 0.72) * 5 + i * 2,
      -13 - i * 6,
      i === 2 ? 3 : 2,
      i % 2 ? "#ffe97e" : "#fff3c7"
    );
  }
  glow(0, 0, 27, "rgba(255,213,91,.45)");
  ctx.restore();
}
function drawFirework(r) {
  if (r.burst) {
    const age = r.elapsed - r.flight;
    const radius = 106 * (1 - Math.exp(-3.8 * age)),
      fade = clamp((1.04 - age) * 1.65, 0, 1);
    const rays = reduced ? 12 : 22;
    ctx.save();
    ctx.lineCap = "round";
    ctx.globalAlpha = fade;
    for (let j = 0; j < rays; j++) {
      const a = (TAU * j) / rays + 0.11,
        span = radius * (j % 2 ? 0.79 : 1),
        dx = Math.cos(a) * span,
        dy = Math.sin(a) * span;
      const bend = age * age * 26;
      ctx.strokeStyle = r.color[j % 3];
      ctx.lineWidth = j % 2 ? 1.8 : 2.6;
      ctx.beginPath();
      ctx.moveTo(r.x + dx * 0.43, r.y + dy * 0.43 + bend * 0.1);
      ctx.quadraticCurveTo(r.x + dx * 0.77, r.y + dy * 0.77 + bend * 0.35, r.x + dx, r.y + dy + bend);
      ctx.stroke();
      if (j % 2 === 0) fourStar(ctx, r.x + dx, r.y + dy + bend, 2.5, r.color[2]);
    }
    ctx.restore();
    if (age < 0.36) {
      ctx.save();
      ctx.globalAlpha = (1 - age / 0.36) * 0.68;
      glow(r.x, r.y, 10 + age * 58, "rgba(255,230,157,.7)");
      if (!reduced) {
        ctx.strokeStyle = r.color[2];
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2 + age * 102, 0, TAU);
        ctx.stroke();
      }
      fourStar(ctx, r.x, r.y, Math.max(2, 7 - age * 15), r.color[2]);
      ctx.restore();
    }
    return;
  }
  const q = Math.min(1, r.elapsed / r.flight);
  function point(u) {
    return [r.startX + (r.endX - r.startX) * u, r.startY + (r.endY - r.startY) * (1 - (1 - u) ** 1.6)];
  }
  ctx.save();
  for (let i = 10; i > 0; i--) {
    const a = point(Math.max(0, q - i * 0.016)),
      b = point(Math.max(0, q - (i - 1) * 0.016));
    ctx.globalAlpha = 1 - i * 0.083;
    strokePath(ctx, r.color[i % 3], i < 3 ? 3.4 : 2, (c) => {
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
    });
    if (!reduced && i % 3 === 0)
      fourStar(ctx, a[0] + Math.sin(i + r.elapsed * 14) * 4, a[1] + 2, i % 2 ? 2 : 1, r.color[i % 3]);
  }
  const a = point(Math.max(0, q - 0.03));
  ctx.globalAlpha = 1;
  ctx.translate(r.x, r.y);
  ctx.rotate(Math.atan2(r.x - a[0], -(r.y - a[1])));
  ctx.drawImage(pictures.rocket, -13, -16, 26, 32);
  ctx.restore();
}
function drawFestivalActors() {
  if (run.level === 4) {
    run.fireworks.forEach(drawFirework);
    return;
  }
  if (run.level === 5) {
    for (const p of run.sickDrops) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (p.ttl - p.age) * 8);
      ellipse(ctx, p.x, p.y, p.r, p.r * 1.22, p.color, -0.27);
      ellipse(ctx, p.x - 1, p.y - 1, p.r * 0.3, p.r * 0.4, "#d6e598");
      ctx.restore();
    }
  } else if (run.level === 6) {
    for (const s of run.spiders) {
      const bounce = Math.abs(Math.sin(s.phase)),
        size = 34 * s.scale;
      const y = FLOOR + s.lane;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (s.life - s.age) * 2.2);
      ellipse(ctx, s.x, y + 1, size * 0.36, 2.4, "#3929349e");
      ctx.translate(s.x, y - bounce * 2);
      ctx.scale(s.dir, 1);
      ctx.rotate(Math.sin(s.phase) * 0.075);
      ctx.drawImage(pictures.spider, -size / 2, -size * 0.83, size, size * (0.9 + 0.05 * bounce));
      ctx.restore();
    }
  }
}
