const libraryPoses = [
  ["boyIdle", 0.26, 0.47], ["boyStepLeft", 0.23, 0.46], ["boyStepRight", 0.24, 0.48],
  ["boyIdle", 0.26, 0.47], ["boyCatch", 0.21, 0.24], ["boyCatch", 0.21, 0.24]
];

// These apertures follow the painted eyelids just above the rims of the glasses.
// Move the actual painted irises behind them so the lighting matches the portrait.
function drawLibraryScene() {
  const time = reduced ? 0 : run.t, offset = (W - 1000) / 2;
  const image = pictures.world13;
  const sx = image.naturalWidth / 1000, sy = image.naturalHeight / H;
  ctx.save();
  ctx.translate(offset, 0);
  const blink = !reduced && time % 4.9 > 4.72;
  for (const [x, y, width] of [[452.2, 167.0, 38], [544.0, 167.1, 38]]) {
    const left = x - width / 2, right = x + width / 2;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(left, y + 4.0);
    ctx.quadraticCurveTo(x - 1, y - 25, right, y + 4.5);
    ctx.quadraticCurveTo(x + 1, y + 1.7, left, y + 4.0);
    ctx.clip();
    if (blink) {
      ctx.drawImage(image, left * sx, (y - 17) * sy, width * sx, 8 * sy, left, y - 13, width, 18);
    } else {
      const gaze = run.look * 3.4;
      ctx.drawImage(image, (left - gaze - 2) * sx, (y - 15) * sy, (width + 4) * sx, 22 * sy,
                    left - 2, y - 15, width + 4, 22);
    }
    ctx.restore();
  }
  if (!reduced) {
    for (let i = 0; i < 18; i++) {
      const x = 45 + (i * 149 + time * (1.4 + i % 3)) % 904;
      const y = 85 + ((i * 83 - time * (2 + i % 3)) % 295 + 295) % 295;
      ctx.globalAlpha = 0.14 + 0.28 * (0.5 + 0.5 * Math.sin(time + i * 0.89));
      ctx.fillStyle = "#ffdfa0";
      ctx.fillRect(Math.round(x), Math.round(y), i % 4 ? 1.4 : 2.1, 1.6);
    }
  }
  ctx.restore();
}

function drawLibraryBasket() {
  const state = run.library, q = state.question;
  const digits = state.first !== null ? [state.first] : q ? [q.a, q.b] : [];
  const rim = poseGeometry().rim;
  digits.forEach((digit, i) => {
    const x = player.x + (i - (digits.length - 1) / 2) * 12;
    ctx.drawImage(Art.get("digit" + digit), Math.round(x - 8), Math.round(rim - 12), 16, 16);
  });
}
