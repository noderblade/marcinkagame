const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const between = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2,
  H = 500,
  FLOOR = 450;
let W = 1000;
const canvas = $("scene"),
  ctx = canvas.getContext("2d");
const landscape = $("landscape"),
  background = landscape.getContext("2d", { alpha: false });
let renderDpr = 0,
  landscapeStamp = "";
const FREEZE_SECONDS = 10,
  DIZZY_SECONDS = 6;
const storeKey = "owocowaPolana.marcinka.1";
function readProgress() {
  let obj = {};
  try {
    obj =
      JSON.parse(
        localStorage.getItem(storeKey) || localStorage.getItem("owocowaPolana.lila.1") || "{}"
      ) || {};
  } catch (e) {}
  return {
    chosen: Number.isInteger(obj.chosen) ? clamp(obj.chosen, 0, chapters.length - 1) : 0,
    muted: obj.muted === true,
    musicOn: obj.musicOn !== false,
    effectsOn: obj.effectsOn !== false,
    musicVolume: Number.isFinite(obj.musicVolume) ? clamp(Math.round(obj.musicVolume), 1, 100) : 100,
    effectsVolume: Number.isFinite(obj.effectsVolume)
      ? clamp(Math.round(obj.effectsVolume), 1, 100)
      : 100,
    best: chapters.map((_, i) =>
      Number.isFinite(obj.best?.[i]) ? clamp(Math.round(obj.best[i]), 0, i === 13 ? Number.MAX_SAFE_INTEGER : 99999) : 0
    ),
    librarySeen: Array.isArray(obj.librarySeen)
      ? [...new Set(obj.librarySeen.filter(id => libraryFacts.some(fact => fact.id === id)))]
      : [],
    done: chapters.map((_, i) => obj.done?.[i] === true)
  };
}
let progress = readProgress();
function saveProgress() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(progress));
  } catch (e) {}
}
let chosen = progress.chosen,
  mode = "menu",
  dialogName = "",
  helpOrigin = "menu",
  run = null;
let player = { x: 500, dir: -1, speed: 0, phase: 0, lift: 0, target: null },
  held = new Set(),
  fruits = [],
  particles = [],
  words = [];
let lastFrame = 0,
  toastEnds = 0,
  uiStamp = "",
  hintStamp = "",
  assetFailure = false,
  uiReady = false;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pictures = {};
let imagesReady;
function fitWorld() {
  const next = !phoneView.active && matchMedia("(max-width:600px)").matches ? 680 : 1000;
  if (next !== W) {
    const scale = next / W;
    player.x *= scale;
    if (player.target !== null) player.target *= scale;
    for (const f of fruits) {
      f.origin *= scale;
      f.x *= scale;
      f.dest *= scale;
      f.drift *= scale;
      f.sway *= scale;
    }
    for (const p of particles) p.x *= scale;
    for (const w of words) w.x *= scale;
    if (run) {
      run.lastDrop *= scale;
      resizeFestival(scale);
      if (run.storm)
        for (const p of run.storm.debris) {
          p.x *= scale;
          p.vx *= scale;
        }
    }
    W = next;
  }
  const box = $("world").getBoundingClientRect();
  if (!box.width || !box.height) return;
  renderDpr = window.devicePixelRatio || 1;
  const px = Math.max(1, Math.round((phoneView.rotated ? box.height : box.width) * renderDpr));
  const py = Math.max(1, Math.round((phoneView.rotated ? box.width : box.height) * renderDpr));
  for (const layer of [landscape, canvas]) {
    if (layer.width !== px) layer.width = px;
    if (layer.height !== py) layer.height = py;
  }
  paintLandscape();
}
function aimAt(x) {
  if (run && !run.frozenUntil && !run.knock) player.target = clamp(x, 31, W - 31);
}
function poseIndex() {
  if (mode === "celebrate" || mode === "result") return run?.digits || run?.library ? 0 : 5;
  if (player.jumpZ > 1) return 6;
  if (run && run.knock) return 4;
  if (player.lift > 0.02) return 4;
  if (player.speed < 20) return 0;
  return [1, 3, 2, 0][Math.floor(player.phase) % 4];
}
const anchors = [0.245, 0.235, 0.22, 0.225, 0.22, 0.26, 0.24],
  rimY = [0.49, 0.49, 0.49, 0.44, 0.287, 0.45, 0.43];
function poseGeometry() {
  const i = poseIndex(),
    boy = run?.library ? libraryPoses[i] : null,
    img = pictures[boy ? boy[0] : "girl" + i],
    h = 112,
    w = img ? (h * img.width) / img.height : 65;
  const bob = player.speed > 20 && i !== 4 ? Math.abs(Math.sin(player.phase * Math.PI)) * 0.95 : 0;
  const top =
    FLOOR -
    h -
    bob -
    (player.jumpZ || 0) -
    (run?.knock ? Math.sin(Math.PI * run.knock.fraction) * 42 : 0);
  return { i, img, w, h, top, left: -w * (boy ? boy[1] : anchors[i]), rim: top + h * (boy ? boy[2] : rimY[i]) };
}
function makeRound(i) {
  fitWorld();
  run = {
    level: i,
    goal: chapters[i].goal,
    caught: 0,
    score: 0,
    streak: 0,
    longest: 0,
    misses: 0,
    mood: 0.61,
    shownMood: 0.61,
    look: 0,
    lookY: 0,
    react: 0,
    emotion: 0,
    magic: 0,
    serial: 0,
    lastDrop: W / 2,
    spawnIn: 0.3,
    t: 0,
    clock: 0,
    endIn: 0,
    frozenUntil: 0,
    dizzyUntil: 0,
    prevBest: progress.best[i],
    alreadyAll: progress.done.every(Boolean)
  };
  Object.assign(run, {
    fireworks: [],
    spiders: [],
    sickDrops: [],
    knock: null,
    fright: 0,
    starEyes: 0,
    tears: 0,
    sick: 0,
    candyTimes: [],
    pinataHit: -10,
    pinataJump: false,
    spatAt: 0
  });
  if (i === 10) run.letters = letterOrchard();
  if (i === 11) run.digits = digitLaboratory();
  if (i === 12) run.garden = makeGarden();
  if (i === 13) run.library = makeLibrary();
  if (i === 8) run.storm = { leaves: [], debris: [], next: 3.0, bolt: null, thunderAt: 0, side: 1 };
  if (chapters[i].duration) run.transylvania = transylvanianNight();
  player = {
    x: run.garden ? W * 0.7 : W * 0.5,
    dir: run.garden ? 1 : -1,
    speed: 0,
    phase: 0,
    lift: 0,
    target: null,
    jumpZ: 0,
    jumpV: 0,
    canBump: false
  };
  fruits = [];
  particles = [];
  words = [];
  held.clear();
  toastEnds = 0;
  uiStamp = "";
  hintStamp = "";
}
