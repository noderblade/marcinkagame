function gardenTreeHeight() {
  const full = Math.min(324, (gardenTreeX() * 1.94 - 8) * 0.785);
  const progress = clamp(run.garden.growth / run.goal, 0, 1);
  return 48 + (full - 48) * progress;
}
function gardenFaceY() {
  return gardenRootY() - gardenTreeHeight() * 0.328;
}
function gardenSpillX() {
  return Math.max(gardenTreeStand() + 67, gardenTreeX() + gardenTreeHeight() * 0.47 + 31);
}
function gardenTreeSprite(key, height) {
  const img = pictures[key];
  if (!img) return;
  const width = (height * img.width) / img.height;
  ctx.drawImage(img, gardenTreeX() - width / 2, gardenRootY() - height, width, height);
}
// The hops follow the horn phrases. The roots leave their stationary shadow.
const gardenHops = [
  [0.04, 0.86, 27, -1],
  [1.05, 0.76, 20, 1],
  [1.88, 0.96, 33, -1],
  [3.02, 0.83, 26, 1],
  [4.23, 1.05, 37, -1]
];
function gardenDance(age) {
  const pose = { lift: 0, squash: 0, tilt: 0 };
  if (reduced) return pose;
  for (const [start, duration, height, side] of gardenHops) {
    const u = (age - start) / duration;
    if (u < 0 || u > 1) continue;
    if (u < 0.23) pose.squash = 0.07 * Math.sin((Math.PI * u) / 0.23);
    else if (u < 0.78) {
      const flight = (u - 0.23) / 0.55,
        arc = 4 * flight * (1 - flight);
      pose.lift = height * arc;
      pose.squash = -0.049 * arc;
      pose.tilt = side * 0.087 * Math.sin(flight * Math.PI);
    } else pose.squash = 0.059 * Math.sin((Math.PI * (u - 0.78)) / 0.22);
    break;
  }
  pose.tilt += 0.024 * Math.sin(age * 5.4) * Math.min(1, age * 4);
  return pose;
}
const gardenSkyFlowers = [
  { at: 0.51, x: 0.49, y: 139, r: 76, ink: "#8c274e", light: "#ff81a3", tips: "#fff5bd" },
  { at: 0.98, x: 0.77, y: 102, r: 87, ink: "#155e6c", light: "#55f0df", tips: "#f5ffbc" },
  { at: 1.9, x: 0.6, y: 158, r: 67, ink: "#874219", light: "#ffd15a", tips: "#fff9da" },
  { at: 2.44, x: 0.86, y: 132, r: 74, ink: "#683585", light: "#e2a1ff", tips: "#fff5c7" },
  { at: 3.17, x: 0.44, y: 107, r: 77, ink: "#8a3051", light: "#ff94aa", tips: "#fffad0" },
  { at: 3.73, x: 0.7, y: 146, r: 82, ink: "#176381", light: "#7addff", tips: "#fffab5" },
  { at: 4.57, x: 0.54, y: 122, r: 96, ink: "#994523", light: "#ffc35f", tips: "#fff8d6" },
  { at: 4.79, x: 0.84, y: 105, r: 86, ink: "#862e69", light: "#ff9dd6", tips: "#fff9bc" }
];
function gardenHeart(x, y, size) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(size / 10, size / 10);
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(-9, 0);
  ctx.lineTo(-9, -5);
  ctx.lineTo(-6, -8);
  ctx.lineTo(-2, -8);
  ctx.lineTo(0, -5);
  ctx.lineTo(3, -8);
  ctx.lineTo(7, -8);
  ctx.lineTo(10, -5);
  ctx.lineTo(10, 0);
  ctx.closePath();
  ctx.fillStyle = "#ff7183";
  ctx.fill();
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = "#863951";
  ctx.stroke();
  ctx.fillStyle = "#fff0ce";
  ctx.fillRect(-6, -5, 3, 2);
  ctx.restore();
}
function drawGardenSky(age) {
  ctx.save();
  const tint = ctx.createLinearGradient(0, 0, 0, H * 0.83);
  tint.addColorStop(0, "#35336f");
  tint.addColorStop(0.5, "#79567d");
  tint.addColorStop(1, "rgba(114,79,111,0)");
  ctx.globalAlpha = (reduced ? 0.23 : 0.4) * Math.min(age * 2, 1);
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, W, H * 0.84);
  gardenSkyFlowers.forEach((f, index) => {
    if (reduced && index % 2) return;
    const life = age - f.at,
      x = W * f.x,
      y = f.y;
    const reach = Math.min(1, W / 810) * f.r;
    if (life < -0.5 || life > 1.43) return;
    if (life < 0) {
      if (reduced) return;
      // A golden seed traces a short curve out of the meadow before each bloom.
      const u = 1 + life / 0.5,
        startX = x + (index % 2 ? -0.082 : 0.076) * W,
        startY = y + 120;
      for (let i = 5; i >= 0; i--) {
        const q = Math.max(0, u - i * 0.043),
          xx = startX + (x - startX) * q,
          yy = y + (startY - y) * (1 - q) ** 1.55;
        ctx.globalAlpha = 1 - i * 0.133;
        ellipse(ctx, xx, yy, 3.9 - i * 0.39, 4.6 - i * 0.4, i ? f.light : "#fff7b8");
      }
      return;
    }
    const alpha = Math.min(1, (1.43 - life) / 0.45);
    const eased = (q) => 1 - Math.exp(-2.7 * Math.max(0, q));
    const rad = eased(life),
      tail = eased(life - 0.27),
      drop = reduced ? 0 : 15 * life * life;
    ctx.globalAlpha = alpha;
    const rays = reduced ? 10 : 20;
    for (let ring = 0; ring < 2; ring++) {
      const n = ring ? rays / 2 : rays;
      ctx.beginPath();
      for (let j = 0; j < n; j++) {
        const a = (TAU * j) / n + index * 0.49 + ring * 0.24,
          r = reach * (ring ? 0.59 : 1) * (0.92 + 0.08 * Math.cos(j * 2.71));
        const dx = Math.cos(a) * r,
          dy = Math.sin(a) * r * 0.93;
        ctx.moveTo(x + dx * tail, y + dy * tail + drop * 0.57);
        ctx.quadraticCurveTo(
          x + dx * (tail + rad) * 0.5,
          y + dy * (tail + rad) * 0.5 + drop * 0.6,
          x + dx * rad,
          y + dy * rad + drop
        );
      }
      ctx.lineCap = "round";
      ctx.strokeStyle = f.ink;
      ctx.lineWidth = ring ? 3.4 : 4.6;
      ctx.stroke();
      ctx.strokeStyle = ring ? f.tips : f.light;
      ctx.lineWidth = ring ? 1.7 : 2.5;
      ctx.stroke();
      for (let j = 0; j < n; j += 2) {
        const a = (TAU * j) / n + index * 0.49 + ring * 0.24,
          r = reach * (ring ? 0.59 : 1) * (0.92 + 0.08 * Math.cos(j * 2.71));
        const xx = x + Math.cos(a) * r * rad,
          yy = y + Math.sin(a) * r * 0.93 * rad + drop;
        const size = (ring ? 2.5 : 4.2) * (0.8 + 0.2 * Math.sin(j + life * 7));
        realStar(xx, yy, size + 1.2, f.ink);
        realStar(xx, yy, size, f.tips);
      }
    }
    if (life < 0.46) {
      const s = 1 - life / 0.46;
      realStar(x, y, 13 * s + 1, f.ink);
      realStar(x, y, 10 * s + 1, "#fff2af");
    }
  });
  ctx.restore();
}
function drawGardenHearts(age, x, y, h) {
  ctx.save();
  for (let i = 0; i < (reduced ? 3 : 9); i++) {
    const start = 0.35 + i * 0.49,
      k = (age - start) / 1.48;
    if (k < 0 || k >= 1) continue;
    const side = i % 2 ? 1 : -1;
    const xx = x + side * h * (0.18 + 0.1 * k + 0.026 * Math.sin(4 * k + i));
    const yy = y - h * 0.44 - (reduced ? 9 : 60) * k - (i % 3) * 7;
    ctx.globalAlpha = Math.min(1, k * 6, (1 - k) * 4);
    gardenHeart(xx, yy, 5.5 + 3 * Math.sin(Math.PI * k));
  }
  ctx.restore();
}
function drawGardenTree() {
  const g = run.garden,
    t = run.t,
    x = gardenTreeX(),
    y = gardenRootY(),
    h = gardenTreeHeight();
  const awake = g.phase === "awake",
    motion = reduced ? 0 : 1;
  const bed = 27 + g.growth * 1.25;
  ellipse(ctx, x, y + 1, bed, 6.5, "#715637");
  ellipse(ctx, x, y - 1.3, bed - 2, 5.1, "#92633a");
  for (let i = 0; i < 9; i++) {
    const m = motes[i + 7];
    ctx.fillStyle = i % 2 ? "#c49358" : "#63462e";
    ctx.fillRect(x + (m.x - 0.5) * bed * 1.7, y - 3 + m.y * 6, 2 + (i % 2), 1.4);
  }
  const age = t - g.awakeAt,
    dance = awake ? gardenDance(age) : null,
    lift = dance?.lift || 0;
  ellipse(
    ctx,
    x,
    y - 1,
    Math.max(13, h * 0.26 - lift * 0.58),
    3 + h * 0.014 - lift * 0.067,
    "#4e4e275f"
  );
  ctx.save();
  ctx.translate(x, y - lift);
  ctx.rotate(dance ? dance.tilt : Math.sin(t * 1.9) * 0.008 * motion);
  if (dance) ctx.scale(1 + dance.squash, 1 - dance.squash);
  ctx.translate(-x, -y);
  const growth = g.growth,
    first = growth < 4 ? "gardenSapling" : growth < 13 ? "gardenYoung" : "gardenOak";
  gardenTreeSprite(first, h);
  const blend = growth < 4 ? clamp((growth - 3.3) / 0.7, 0, 1) : clamp((growth - 12.25) / 0.75, 0, 1);
  if (growth < 13 && blend > 0) {
    ctx.save();
    ctx.globalAlpha = blend;
    gardenTreeSprite(growth < 4 ? "gardenYoung" : "gardenOak", h);
    ctx.restore();
  }
  if (awake) {
    ctx.globalAlpha = clamp((t - g.awakeAt) * 2.8, 0, 1);
    drawFace();
  }
  ctx.restore();
  if (awake) {
    drawGardenHearts(age, x, y - lift, h);
    const pct = clamp(age, 0, 1),
      top = y - h * 0.71;
    for (let i = 0; i < (reduced ? 3 : 11); i++) {
      const m = motes[i + 13],
        f = (m.p / TAU + (reduced ? 0 : age * 0.3)) % 1;
      const xx = x + Math.cos(m.p) * h * (0.34 + 0.22 * f) + Math.sin(t * 1.3 + i) * 3 * motion;
      const yy = top + Math.sin(m.p) * h * 0.18 - f * h * 0.34;
      ctx.globalAlpha = pct * 0.85 * Math.sin(Math.PI * f);
      fourStar(ctx, xx, yy, 2.5 + (i % 3), i % 2 ? "#fff8bb" : "#ffcf69");
    }
    ctx.globalAlpha = 1;
  }
}
function drawGardenGuide(x, y, icon) {
  const bob = reduced ? 0 : Math.sin(run.t * 3) * 2.6;
  const t = y + bob;
  ctx.save();
  ctx.translate(x, t);
  ctx.strokeStyle = "#68543e";
  ctx.fillStyle = "#fff3c9";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, TAU);
  ctx.fill();
  ctx.stroke();
  filled(ctx, "#68543e", (c) => {
    c.moveTo(-4, 12);
    c.lineTo(0, 18);
    c.lineTo(4, 12);
  });
  ctx.drawImage(Art.get(icon), -8.5, -8.5, 17, 17);
  ctx.restore();
}
function drawGarden() {
  const g = run.garden,
    t = reduced ? 0 : run.t;
  // Glints stay on the water, above the curved near bank.
  for (let i = 0; i < 13; i++) {
    const m = motes[i + 28],
      x = W * (0.741 + m.x * 0.236),
      y = H * (0.43 + m.y * 0.32);
    const shine = 0.5 + 0.5 * Math.sin(t * 2 + m.p);
    ctx.globalAlpha = 0.16 + 0.38 * shine;
    ctx.fillStyle = "#dcfff1";
    ctx.fillRect(x, y, 4 + 10 * shine, 1.2);
  }
  ctx.globalAlpha = 1;
  if (g.phase === "awake") drawGardenSky(run.t - g.awakeAt);
  if (run.t - g.spillAt < 6) {
    const age = run.t - g.spillAt,
      k = clamp(age / gardenPourTime, 0, 1),
      x = gardenSpillX();
    ctx.globalAlpha = clamp((6 - age) / 2, 0, 1) * 0.92;
    ellipse(ctx, x, gardenRootY() + 4, 5 + 22 * k, 1.8 + 3 * k, "#67a8a6");
    ellipse(ctx, x - 2, gardenRootY() + 3, 3 + 15 * k, 1.4 + 1.8 * k, "#a2dbd3");
    ctx.globalAlpha = 1;
  }
  drawGardenTree();
  if (g.phase === "empty") drawGardenGuide(gardenLakeStand() + 21, 365, "waterDrop");
  if (g.phase === "full")
    drawGardenGuide(
      gardenTreeX() + 27,
      Math.max(64, gardenRootY() - gardenTreeHeight() - 23),
      "waterCan"
    );
}
function gardenGirlGeometry() {
  const g = run.garden,
    acting = ["filling", "watering", "spill"].includes(g.phase);
  const pose = acting ? 3 : player.speed > 28 ? [1, 0, 2, 0][Math.floor(player.phase) % 4] : 0;
  const img = pictures["wateringGirl" + pose],
    dip = g.phase === "filling" && !reduced ? Math.sin(Math.PI * clamp(g.elapsed / 0.72, 0, 1)) : 0;
  const baseHeight = [109, 105, 105, 107][pose],
    h = baseHeight - 11 * dip,
    w = (baseHeight * img.width) / img.height;
  const bob = !reduced && player.speed > 28 ? Math.abs(Math.sin(player.phase * Math.PI)) * 1.8 : 0;
  return { img, w, h, top: 429 - h + bob, left: -w * [0.53, 0.54, 0.52, 0.67][pose], pose };
}
function drawWateringGirl() {
  const g = gardenGirlGeometry(),
    x = player.x,
    mirror = player.dir === 1 ? -1 : 1;
  ellipse(ctx, x, 430, 22, 4.1, "#4d472e62");
  ctx.save();
  ctx.translate(x, g.top);
  ctx.scale(mirror, 1);
  ctx.drawImage(g.img, g.left, 0, g.w, g.h);
  if (run.garden.phase === "full") {
    // A glint follows the water visible inside the can as Marcinka runs.
    const cx = g.left + g.w * (g.pose === 0 ? 0.37 : 0.36),
      cy = g.h * 0.54;
    ctx.fillStyle = "#76f1ef";
    ctx.fillRect(cx - 5, cy, 11, 1.6);
    if (!reduced) fourStar(ctx, cx + 3, cy - 1, 1.4 + 0.7 * Math.sin(run.t * 6), "#efffff");
  }
  ctx.restore();
}
function drawGardenWater() {
  const g = run.garden,
    filling = g.phase === "filling",
    pouring = g.phase === "watering" || g.phase === "spill";
  if (!filling && !pouring) return;
  const girl = gardenGirlGeometry(),
    dir = player.dir === 1 ? -1 : 1;
  const lipX = player.x + (girl.left + girl.w * 0.06) * dir,
    lipY = girl.top + girl.h * 0.725;
  const shore = player.x + 36;
  const x0 = filling ? shore : lipX,
    y0 = filling ? 410 : lipY;
  const x1 = filling ? player.x + 19 : g.phase === "watering" ? gardenTreeX() + 4 : gardenSpillX();
  const y1 = filling ? girl.top + girl.h * 0.64 : gardenRootY() + 3;
  const length = filling ? 0.72 : gardenPourTime,
    age = g.elapsed;
  const amount = 13,
    arc = filling ? 23 : 6,
    colors = ["#0b7289", "#7fe8f7", "#f4fffe"];
  for (let i = 0; i < amount; i++) {
    const start = i * 0.035,
      flight = 0.33;
    const u = (age - start) / flight;
    if (u < 0 || age >= length - 0.075 || (u > 1 && age > length - 0.34)) continue;
    const v = u % 1,
      noise = Math.sin(i * 6.1) * 3;
    const x = x0 + (x1 - x0) * v + noise * v;
    const y = y0 + (y1 - y0) * v - arc * 4 * v * (1 - v);
    ellipse(ctx, x, y, 1.55, 2.5, colors[i % 3], -0.2 * dir);
  }
  if (age > 0.18 && age < length - 0.04) {
    const s = (age * 3) % 1,
      xx = filling ? shore : x1,
      yy = filling ? 410 : y1;
    ctx.save();
    ctx.globalAlpha = (1 - s) * 0.9;
    ctx.strokeStyle = "#d8fffb";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(xx, yy, 3 + 10 * s, 1 + 3 * s, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}
