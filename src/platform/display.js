const gameDisplay = (() => {
  const root = document.documentElement,
    fullMode = matchMedia("(display-mode: fullscreen)");
  const standalone = matchMedia(
    "(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)"
  );
  const element = () => document.fullscreenElement || document.webkitFullscreenElement;
  const installed = () => fullMode.matches || standalone.matches || navigator.standalone === true;
  const full = () => fullMode.matches || Boolean(element());
  const available = () =>
    Boolean(
      (document.fullscreenEnabled && root.requestFullscreen) ||
        (document.webkitFullscreenEnabled && root.webkitRequestFullscreen)
    );
  async function enter() {
    if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: "hide" });
    else await root.webkitRequestFullscreen();
  }
  async function leave() {
    if (document.exitFullscreen) await document.exitFullscreen();
    else await document.webkitExitFullscreen();
  }
  if (document.querySelector('link[rel="manifest"]') && installed()) {
    root.classList.add("installed-game");
    if (!full() && available()) {
      // Some installed windows allow fullscreen at launch. Others grant it on first input.
      const onInput = (e) => {
        if (!e.isTrusted || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.key === "Escape") return;
        removeEventListener("click", onInput, true);
        removeEventListener("keydown", onInput, true);
        if (!full() && e.code !== "KeyF" && !e.target.closest?.("#full")) enter().catch(() => {});
      };
      enter().catch(() => {
        if (!full()) {
          addEventListener("click", onInput, true);
          addEventListener("keydown", onInput, true);
        }
      });
    }
  }
  return { element, installed, full, available, enter, leave, fullMode };
})();
/* Keep the logical game horizontal even when the browser keeps a phone upright. */
const phoneView = (() => {
  const root = document.documentElement;
  const userAgent = navigator.userAgent;
  const active = Boolean(
    navigator.userAgentData?.mobile ||
      /iPhone|iPod|Android.+Mobile|Windows Phone/i.test(userAgent) ||
      (navigator.maxTouchPoints > 0 &&
        matchMedia("(pointer: coarse)").matches &&
        Math.min(screen.width, screen.height) <= 600)
  );
  let rotated = false,
    started = false;
  function measure() {
    if (!active) return;
    const visible = window.visualViewport;
    const width = Math.round(visible?.width || innerWidth),
      height = Math.round(visible?.height || innerHeight);
    rotated = height > width;
    root.classList.toggle("virtual-landscape", rotated);
    root.style.setProperty("--play-width", Math.max(width, height) + "px");
    root.style.setProperty("--play-height", Math.min(width, height) + "px");
  }
  function lock() {
    if (!active || typeof screen.orientation?.lock !== "function") return;
    try {
      Promise.resolve(screen.orientation.lock("landscape")).catch(() => {});
    } catch (e) {}
  }
  function onStart() {
    if (!active || started) return;
    started = true;
    if (
      !gameDisplay.installed() &&
      !gameDisplay.full() &&
      gameDisplay.available() &&
      typeof screen.orientation?.lock === "function"
    ) {
      gameDisplay.enter().then(lock, lock);
    } else lock();
  }
  if (active) {
    root.classList.add("phone-wide");
    measure();
    lock();
    addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    const onFull = () => {
      measure();
      if (gameDisplay.full()) lock();
    };
    document.addEventListener("fullscreenchange", onFull);
    document.addEventListener("webkitfullscreenchange", onFull);
  }
  return {
    active,
    get rotated() {
      return rotated;
    },
    onStart
  };
})();
