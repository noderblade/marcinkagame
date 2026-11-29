const libraryPoses = [
  ["boyIdle", 0.26, 0.47], ["boyStepLeft", 0.23, 0.46], ["boyStepRight", 0.24, 0.48],
  ["boyIdle", 0.26, 0.47], ["boyCatch", 0.21, 0.24], ["boyCatch", 0.21, 0.24]
];

// Both expression cels register to this rectangle in the original library painting.
const libraryFaceBox = [327, 86, 335, 304];
function drawLibraryEyes(image, ox, oy, widthOnBoard, heightOnBoard, blink) {
  const sx = image.naturalWidth / widthOnBoard, sy = image.naturalHeight / heightOnBoard;
  for (const [x, y, width] of [[452.2, 167.0, 38], [544.0, 167.1, 38]]) {
    const left = x - width / 2, right = x + width / 2;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(left, y + 4.0);
    ctx.quadraticCurveTo(x - 1, y - 25, right, y + 4.5);
    ctx.quadraticCurveTo(x + 1, y + 1.7, left, y + 4.0);
    ctx.clip();
    if (blink) {
      ctx.drawImage(image, (left - ox) * sx, (y - oy - 17) * sy, width * sx, 8 * sy, left, y - 13, width, 18);
    } else {
      const gaze = reduced ? 0 : run.look * 4.5, lift = reduced ? 0 : run.lookY * 1.6;
      ctx.drawImage(image, (left - ox - gaze - 2) * sx, (y - oy - lift - 15) * sy, (width + 4) * sx, 22 * sy,
                    left - 2, y - 15, width + 4, 22);
    }
    ctx.restore();
  }
}

function drawLibrarianCel(image, alpha, nod, blink) {
  ctx.save();
  ctx.translate(0, nod);
  ctx.globalAlpha = alpha;
  ctx.drawImage(image, ...libraryFaceBox);
  drawLibraryEyes(image, ...libraryFaceBox, blink);
  ctx.restore();
}

function drawLibraryScene() {
  const time = reduced ? 0 : run.t;
  const blink = !reduced && time % 4.9 > 4.72;
  const worried = run.library.hearts <= 2;
  ctx.save();
  ctx.translate((W - 1000) / 2, 0);
  if (worried) drawLibrarianCel(pictures.librarySad, 1, 0, blink);
  else drawLibraryEyes(pictures.world13, 0, 0, 1000, H, blink);
  if (run.react > 0) {
    const happy = run.emotion > 0;
    const age = 1 - Math.min(1, run.react);
    const nod = reduced ? 0 : Math.sin(age * Math.PI) * (happy ? -3.3 : 2.5);
    const alpha = reduced ? 1 : Math.min(1, run.react * 7);
    drawLibrarianCel(happy ? pictures.libraryJoy : pictures.librarySad, alpha, nod, blink);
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
