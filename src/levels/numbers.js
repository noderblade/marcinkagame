// Both operands come from actual catches; an empty basket and a caught zero are distinct.
function digitLaboratory() {
  return {
    deck: [],
    first: null,
    last: null,
    showUntil: 0,
    filledUntil: 0,
    resumeSpeech: false,
    resultStarted: false
  };
}
function nextLabDigit() {
  const deck = run.digits.deck;
  if (!deck.length) {
    const digits = Array.from({ length: 10 }, (_, i) => i);
    deck.push(...shuffleItems(digits.concat(digits)));
  }
  return deck.pop();
}
function equation(pair) {
  return `${pair.a} + ${pair.b} = ${pair.total}`;
}
function labHint() {
  const state = run.digits;
  if (state.first !== null) return `W koszyku jest ${state.first}. Złap drugą cyfrę!`;
  if (state.last) return `Ostatnie działanie: ${equation(state.last)}`;
  return chapters[run.level].hint;
}
function catchLabDigit(chip, rim) {
  const state = run.digits,
    n = chip.digit;
  run.misses = 0;
  run.streak++;
  run.longest = Math.max(run.longest, run.streak);
  run.react = 1;
  run.emotion = 1;
  run.mood = clamp(run.mood + 0.13, 0, 1);
  player.lift = 0.29;
  burst(chip.x, rim, "bluecap");
  if (state.first === null) {
    state.first = n;
    run.spawnIn = 0.12;
    Sound.sayNumber(n);
    $("live").textContent = `Pierwsza cyfra: ${n}.`;
  } else {
    const pair = { a: state.first, b: n, total: state.first + n };
    state.last = pair;
    state.first = null;
    state.showUntil = run.t + 2.75;
    state.filledUntil = run.t + 0.78;
    run.caught++;
    run.score += 10;
    $("live").textContent = equation(pair);
    state.resultStarted = false;
    speakLabAddition(state);
    if (run.caught >= run.goal) {
      finishRound("Dziesięć działań!", "digit7");
      state.showUntil = run.t + run.endIn;
    }
  }
  refreshHUD();
}
function speakLabAddition(state) {
  if (!state.resultStarted) Sound.sayAddend(state.last.b);
  Sound.sayResult(state.last.total, () => {
    state.resultStarted = true;
  });
}
function resumeLabSpeech() {
  const state = run.digits;
  if (!state.resumeSpeech) return;
  state.resumeSpeech = false;
  if (state.first !== null) Sound.sayNumber(state.first);
  else if (state.last) {
    speakLabAddition(state);
    state.showUntil = Math.max(state.showUntil, run.t + 2.75);
  }
}
// Indicators are laid out in the same landscape coordinates as the original hand-painted scenery.
function drawLabSignals() {
  const offset = (W - 1000) / 2,
    time = reduced ? 1.2 : run.t;
  ctx.save();
  ctx.translate(offset, 0);
  const pulses = [
    [33, 221],
    [66, 271],
    [26, 324],
    [69, 294],
    [100, 254],
    [964, 325]
  ];
  pulses.forEach(([x, y], i) => {
    const amp = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(time * 2.2 + i * 1.86));
    ctx.globalAlpha = amp;
    ctx.fillStyle = i % 3 === 0 ? "#ffd689" : "#8efbeb";
    ctx.fillRect(x, y, 3.3, 1.4);
  });
  // Light moves down one copper vein on each side of the canopy.
  for (const [x, y, phase] of [
    [433, 92, 0],
    [593, 139, 1.3],
    [381, 119, 2.1],
    [642, 69, 3.4]
  ]) {
    const light = Math.max(0, Math.sin(time * 1.8 + phase));
    ctx.globalAlpha = light * 0.76;
    fourStar(ctx, x, y, 1 + light * 1.8, "#c9fff0");
  }
  ctx.restore();
}
function drawDigitalFace() {
  const x = treeX(),
    y = treeY(),
    state = run.digits,
    time = run.t;
  const blink = !reduced && time % 4.8 > 4.6,
    happy = run.emotion === 1 ? run.react : 0;
  const mood = clamp(
    (run.shownMood - 0.46) * 1.55 + happy * 0.48 + (run.emotion < 0 ? -run.react * 0.37 : 0),
    -0.8,
    1
  );
  ctx.save();
  ctx.translate(x, y);
  // Each eye is a small LED display with its own moving dark pupil and white reflection.
  for (const side of [-1, 1]) {
    const ex = side * 24,
      ey = -11;
    ctx.fillStyle = "#122f3f";
    ctx.fillRect(ex - 15, ey - 10, 30, 20);
    for (let row = -4; row <= 4; row++)
      for (let col = -6; col <= 6; col++) {
        const dx = col * 2.35,
          dy = row * 2.38;
        if ((dx / 15.2) ** 2 + (dy / 11.6) ** 2 > 1) continue;
        let c = "#254453";
        if (blink) {
          if (Math.abs(dy) < 2.3) c = "#b3ffdc";
        } else {
          const pupilX = dx - run.look * 6.4,
            pupilY = dy - run.lookY * 4.1;
          const inPupil = (pupilX / 5.3) ** 2 + (pupilY / 7.6) ** 2 < 1;
          c = inPupil ? "#103a4a" : row < -1 ? "#c1ffdf" : "#74f9d8";
          if (inPupil && Math.abs(pupilX + 2) < 2.2 && Math.abs(pupilY + 3) < 2.1) c = "#f5fff0";
        }
        ctx.fillStyle = c;
        ctx.fillRect(ex + dx - 1, ey + dy - 1, 2.05, 2.08);
      }
    const tilt = side * 2.5 * (0.4 - mood);
    strokePath(ctx, "#214552", 4, (c) => {
      c.moveTo(ex - 10, ey - 16 + tilt);
      c.lineTo(ex + 9, ey - 17 - tilt);
    });
    strokePath(ctx, "#81ffe0", 2.2, (c) => {
      c.moveTo(ex - 10, ey - 16 + tilt);
      c.lineTo(ex + 9, ey - 17 - tilt);
    });
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = happy > 0.1 ? "#ffb978" : "#bf9575";
      ctx.fillRect(ex + side * (12 + k * 3.3) - 1, ey + 14 + (k % 2), 2.4, 1.5);
    }
  }
  const middle = 11 + 10 * mood,
    edge = 12 - 3 * mood;
  for (let i = -8; i <= 8; i++) {
    const u = i / 8,
      my = middle + (edge - middle) * u * u;
    ctx.fillStyle = "#1a5258";
    ctx.fillRect(i * 2.5 - 1.45, my - 0.4, 2.9, 4.6);
    ctx.fillStyle = "#96ffe3";
    ctx.fillRect(i * 2.5 - 1.1, my, 2.2, 2.9);
  }
  if (state.last && time < state.showUntil) {
    for (const side of [-1, 1]) fourStar(ctx, side * 44, 4, 2.8, "#ffd884");
  }
  ctx.restore();
}
function drawBasketDigits() {
  const state = run.digits,
    geo = poseGeometry();
  const chips =
    state.first !== null
      ? [state.first]
      : state.last && run.t < state.filledUntil
        ? [state.last.a, state.last.b]
        : [];
  if (!chips.length) return;
  const size = chips.length === 2 ? 14 : 17;
  for (let i = 0; i < chips.length; i++) {
    const x = player.x + (i - (chips.length - 1) / 2) * 12,
      y = geo.rim - size * 0.53;
    ctx.drawImage(
      Art.get("digit" + chips[i]),
      Math.round(x - size / 2),
      Math.round(y - size / 2),
      size,
      size
    );
  }
}
function sumBubbleGeometry() {
  const g = poseGeometry(),
    mouthFractions = [0.42, 0.43, 0.43, 0.42, 0.48, 0.46, 0.43];
  const mouthX = player.x + (player.dir === 1 ? -1 : 1) * (g.left + g.w * mouthFractions[g.i]);
  const mouthY = g.top + g.h * (g.i === 4 ? 0.245 : 0.26),
    w = 153,
    h = 39;
  const side = mouthX < W / 2 ? 1 : -1;
  const left = clamp(mouthX + side * 64 - w / 2, 5, W - w - 5),
    top = mouthY - 68;
  return {
    x: left,
    y: top,
    w,
    h,
    mouthX,
    mouthY,
    tail: clamp(mouthX + side * 13, left + 17, left + w - 17)
  };
}
function drawSumBubble() {
  const state = run.digits;
  if (!state.last || run.t >= state.showUntil) return;
  const { x, y, w, h, mouthX, mouthY, tail } = sumBubbleGeometry();
  const r = 10,
    bot = y + h,
    pair = state.last;
  ctx.save();
  ctx.globalAlpha = clamp((state.showUntil - run.t) / 0.18, 0, 1);
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, bot - r);
  ctx.quadraticCurveTo(x + w, bot, x + w - r, bot);
  ctx.lineTo(tail + 7, bot);
  ctx.lineTo(mouthX, mouthY - 1);
  ctx.lineTo(tail - 7, bot);
  ctx.lineTo(x + r, bot);
  ctx.quadraticCurveTo(x, bot, x, bot - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.shadowColor = "#11223c80";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = "#fff9e8";
  ctx.fill();
  ctx.shadowBlur = ctx.shadowOffsetY = 0;
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = "#234b55";
  ctx.stroke();
  ctx.font = 'bold 24px ui-monospace, "DejaVu Sans Mono", monospace';
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  const expression = `${pair.a} + ${pair.b} = `,
    result = String(pair.total),
    unit = ctx.measureText("0").width;
  const start = x + (w - (expression.length + result.length) * unit) / 2,
    mid = y + h / 2 + 1;
  ctx.fillStyle = "#233d4d";
  ctx.fillText(expression, start, mid);
  ctx.fillStyle = "#006b63";
  ctx.fillText(result, start + expression.length * unit, mid);
  ctx.restore();
}
