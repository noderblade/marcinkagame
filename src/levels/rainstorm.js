const leafCapacity = 3;
function isRainLeaf(kind) {
  return kind === "leafAmber" || kind === "leafGreen";
}
function stormCatch(f, rim) {
  const s = run.storm;
  if (isRainLeaf(f.type)) {
    if (s.leaves.length < leafCapacity) {
      s.leaves.push(f.type);
      if (s.leaves.length === leafCapacity) showToast(t("event.leavesFull"), "leafAmber", 1.6);
      else floatWord(f.x, rim - 17, s.leaves.length + " / " + leafCapacity, "#ffe8a2");
    }
    player.lift = 0.19;
    Sound.fx("leaf", 0, f.x / W - 0.5);
    refreshHUD();
    return true;
  }
  if (f.type !== "walnut" || s.leaves.length < leafCapacity) return false;
  const sign = f.x < player.x ? -1 : f.x > player.x ? 1 : player.dir;
  s.debris.push({
    kind: "walnut",
    x: f.x,
    y: rim - 4,
    vx: sign * 107,
    vy: -92,
    angle: 0.2,
    spin: sign * 5,
    age: 0,
    life: 0.93,
    size: 33
  });
  missFruit(f, rim);
  floatWord(f.x, rim - 19, t("event.clogged"), "#ffe0a4");
  return true;
}
function shakeOutLeaves() {
  if (!run.storm.leaves.length) return;
  const s = run.storm,
    g = poseGeometry(),
    dir = player.dir;
  s.leaves.forEach((kind, i) =>
    s.debris.push({
      kind,
      x: player.x,
      y: g.rim - 3,
      vx: dir * (68 + i * 37),
      vy: -145 - i * 15,
      angle: i * 0.7,
      spin: dir * (3 + i),
      age: 0,
      life: 1.03,
      size: 28
    })
  );
  s.leaves.length = 0;
  Sound.fx("empty");
  showToast(t("event.basketReady"), "basket", 0.9);
  refreshHUD();
}
function updateStorm(dt) {
  const s = run.storm;
  if (mode === "playing" && run.t >= s.next) {
    s.side *= -1;
    const side = s.side < 0 ? between(0.09, 0.28) : between(0.72, 0.91);
    const points = [[side, -0.02]];
    let xx = side;
    for (let i = 1; i <= 7; i++) {
      xx += between(-0.026, 0.016);
      points.push([xx, i * 0.05 + between(-0.008, 0.007)]);
    }
    s.bolt = { start: run.t, points };
    s.thunderAt = run.t + between(0.48, 0.84);
    s.next = run.t + between(6.5, 9.6);
  }
  if (s.thunderAt && run.t >= s.thunderAt) {
    s.thunderAt = 0;
    Sound.fx("thunder", 0, s.side * 0.46);
  }
  if (s.bolt && run.t - s.bolt.start > 0.57) s.bolt = null;
  for (const p of s.debris) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 366 * dt;
    p.angle += p.spin * dt;
    p.age += dt;
  }
  if (s.debris.length) s.debris = s.debris.filter((p) => p.age < p.life && p.y < FLOOR + 10);
}
function drawStorm() {
  const t = run.t,
    bolt = run.storm.bolt;
  ctx.save();
  if (bolt) {
    const u = clamp((t - bolt.start) / 0.57, 0, 1),
      amplitude = Math.sin(Math.min(1, u * 6) * Math.PI * 0.5) * (1 - u) ** 1.3;
    const pts = bolt.points,
      first = pts[0];
    ctx.globalAlpha = amplitude * (reduced ? 0.4 : 0.9);
    if (!reduced) glow(first[0] * W, 78, 130, "rgba(190,220,248,.30)");
    for (const [color, width] of [
      ["#9bc5e7", reduced ? 2 : 5],
      ["#f1fdff", 1.9]
    ]) {
      strokePath(ctx, color, width, (c) => {
        pts.forEach(([x, y], i) => {
          if (i) c.lineTo(x * W, y * H);
          else c.moveTo(x * W, y * H);
        });
      });
    }
    const p = pts[4];
    strokePath(ctx, "#d8ebfa", 1.4, (c) => {
      c.moveTo(p[0] * W, p[1] * H);
      c.lineTo((p[0] + 0.024) * W, (p[1] + 0.026) * H);
      c.lineTo((p[0] + 0.021) * W, (p[1] + 0.064) * H);
    });
  }
  const drops = reduced ? 19 : 83;
  for (let j = 0; j < drops; j++) {
    const a = motes[j % motes.length],
      second = j >= motes.length;
    const xx = a.x * W + (second ? W * 0.41 : 0),
      speed = second ? 297 : 180 + 94 * a.r;
    const y = ((a.y * (H + 42) + t * speed) % (H + 42)) - 18;
    const x = ((((xx - t * speed * 0.25 + (second ? 43 : 0)) % (W + 46)) + (W + 46)) % (W + 46)) - 23;
    ctx.globalAlpha = (second ? 0.54 : 0.26) + a.r * 0.12;
    ctx.strokeStyle = second ? "#d5eef1" : "#b5dadf";
    ctx.lineWidth = second ? 1.6 : 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2.3 - a.r * 1.5, y + 7 + a.r * 7);
    ctx.stroke();
  }
  for (let j = 0; j < (reduced ? 4 : 15); j++) {
    const a = motes[j * 3],
      q = (t * (0.58 + a.r * 0.4) + a.p) % 1,
      x = 15 + a.x * (W - 30),
      y = H * (0.796 + a.y * 0.17);
    ctx.globalAlpha = 0.44 * (1 - q);
    ctx.strokeStyle = "#c4edf4";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.3, 11 * q), Math.max(0.2, 2.3 * q), 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}
function drawBasketLeaves(x, rim, magic) {
  const s = run.storm;
  ctx.save();
  s.leaves.forEach((kind, i) => {
    const size = magic ? 36 : 27;
    ctx.save();
    ctx.translate(x + (i - 1) * (magic ? 13 : 7), rim - 2 - i * 2);
    ctx.rotate([-0.69, 0.58, -0.2][i]);
    ctx.drawImage(pictures[kind], -size / 2, -size * 0.6, size, size);
    ctx.restore();
  });
  for (const p of s.debris) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (p.life - p.age) * 4);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.drawImage(pictures[p.kind], -p.size / 2, -p.size / 2, p.size, p.size);
    ctx.restore();
  }
  ctx.restore();
}
