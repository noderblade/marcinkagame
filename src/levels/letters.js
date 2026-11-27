const polishLetters = [
  "A",
  "Ą",
  "B",
  "C",
  "Ć",
  "D",
  "E",
  "Ę",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "Ł",
  "M",
  "N",
  "Ń",
  "O",
  "Ó",
  "P",
  "R",
  "S",
  "Ś",
  "T",
  "U",
  "W",
  "Y",
  "Z",
  "Ź",
  "Ż"
];
const tileKey = (i) => "lit" + String(i).padStart(2, "0");
function shuffleItems(indices) {
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}
function letterOrchard() {
  // Spread accents through the bag, so even a short visit includes Polish characters.
  const marked = [],
    plain = [];
  for (let i = 0; i < polishLetters.length; i++) {
    (/[ĄĆĘŁŃÓŚŹŻ]/.test(polishLetters[i]) ? marked : plain).push(i);
  }
  shuffleItems(marked);
  shuffleItems(plain);
  const deck = [];
  while (marked.length || plain.length) {
    const group = plain.splice(
      0,
      marked.length ? Math.min(3, Math.ceil(plain.length / marked.length)) : 3
    );
    if (marked.length) group.splice(Math.floor(Math.random() * (group.length + 1)), 0, marked.pop());
    deck.push(...group);
  }
  return { deck, last: null, shown: null, showUntil: 0 };
}
function presentLetter(i, replay = false) {
  const state = run.letters;
  const show = () => {
    state.shown = i;
    state.showUntil = run.t + 1.85;
  };
  if (!Sound.sayLetter(i, replay, show)) show();
}
function nameCaughtLetter(f) {
  run.letters.last = f.letter;
  presentLetter(f.letter);
}
function repeatLastLetter() {
  if (!run?.letters || run.letters.last === null || mode !== "playing") return;
  primeAudio();
  run.react = 1;
  run.emotion = 1;
  presentLetter(run.letters.last, true);
}
function drawLetterBubble() {
  const { shown, showUntil } = run.letters;
  if (shown === null || run.t >= showUntil) return;
  const upper = polishLetters[shown],
    x = treeX() + 91,
    y = treeY() - 56;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.globalAlpha = clamp((showUntil - run.t) / 0.19, 0, 1);
  ctx.beginPath();
  ctx.moveTo(-43, 9);
  ctx.quadraticCurveTo(-48, 8, -48, 1);
  ctx.lineTo(-48, -20);
  ctx.quadraticCurveTo(-48, -30, -37, -30);
  ctx.lineTo(38, -30);
  ctx.quadraticCurveTo(49, -30, 49, -19);
  ctx.lineTo(49, 10);
  ctx.quadraticCurveTo(49, 21, 37, 21);
  ctx.lineTo(-22, 21);
  ctx.lineTo(-48, 33);
  ctx.lineTo(-39, 21);
  ctx.quadraticCurveTo(-48, 20, -48, 10);
  ctx.closePath();
  ctx.fillStyle = "#fff6df";
  ctx.fill();
  ctx.strokeStyle = "#763c60";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 33px system-ui, sans-serif";
  ctx.fillStyle = "#542344";
  ctx.fillText(upper + " " + upper.toLowerCase(), 1, -3);
  ctx.restore();
}
