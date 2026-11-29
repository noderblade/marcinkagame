const orchardApp = (() => {
  const enabled = Boolean(
    pwaBuild &&
      window.isSecureContext &&
      /^https?:$/.test(location.protocol) &&
      "serviceWorker" in navigator &&
      "caches" in window
  );
  const base = enabled ? new URL("./", location.href) : null;
  const workerURL = enabled ? new URL("sw.js", base).href : "";
  const reloadKey = enabled ? "marcinka-update:" + base.href : "";
  const mediaCache = enabled ? "marcinka-media:" + base.href : "",
    packURL = enabled ? new URL(packageInfo.file, base).href : "";
  const ios =
    /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let installEvent = null;
  let mediaSaved = false, installingOffline = null;
  let checkTimer, checking = false, pendingBuild = "", reloading = false;
  function installUI() {
    const button = document.getElementById("installapp");
    if (button) button.hidden = !(enabled && !gameDisplay.installed() && (installEvent || ios));
  }
  async function readSaved() {
    if (!enabled) return null;
    try {
      return (await (await caches.open(mediaCache)).match(packURL)) || null;
    } catch (e) {
      return null;
    }
  }
  function setOfflineStatus(key) {
    const status = document.getElementById("offlineStatus");
    status.dataset.i18n = key;
    status.textContent = t(key);
  }
  function applyUpdateInMenu() {
    if (!pendingBuild || reloading || document.hidden || mode !== "menu" || dialogName) return;
    const transition = pwaBuild + "/" + pendingBuild;
    try {
      const [last, time] = (sessionStorage.getItem(reloadKey) || "").split(" ");
      const now = Date.now();
      // If a navigation still serves stale HTML, retry on a later check without looping.
      if (last === transition && Math.abs(now - Number(time)) < 60000) return;
      sessionStorage.setItem(reloadKey, transition + " " + now);
    } catch (e) {}
    reloading = true;
    location.reload();
  }
  function dialogClosed() {
    // A dialog action may start a round or return to the menu in this same turn.
    if (pendingBuild) queueMicrotask(applyUpdateInMenu);
  }
  function askController() {
    const worker = navigator.serviceWorker.controller;
    if (worker?.scriptURL === workerURL && worker.state !== "redundant")
      worker.postMessage({ type: "marcinka:version?" });
  }
  async function checkForUpdate() {
    if (checking || document.hidden || !navigator.onLine) return;
    checking = true;
    try {
      const reg = await navigator.serviceWorker.getRegistration(base.href);
      if (reg?.scope === base.href && reg.active?.scriptURL === workerURL) {
        if (!reg.installing && !reg.waiting) await reg.update();
      } else if (mediaSaved) {
        await ensureOffline();
      }
    } catch (e) {
      // Keep the installed release playable if the network or the new release fails.
    } finally {
      checking = false;
    }
  }
  function onForeground() {
    if (document.hidden) return;
    askController();
    // Focus, pageshow and visibilitychange often arrive together on mobile.
    clearTimeout(checkTimer);
    checkTimer = setTimeout(checkForUpdate, 150);
  }
  async function registerOffline() {
    let reg = await navigator.serviceWorker.getRegistration(base.href);
    const worker = reg?.installing || reg?.waiting || reg?.active;
    if (reg?.scope !== base.href || worker?.scriptURL !== workerURL || reg.updateViaCache !== "none") {
      reg = await navigator.serviceWorker.register(workerURL, { scope: base.href, updateViaCache: "none" });
    }
    if (!reg.active) {
      const first = reg.installing || reg.waiting;
      if (!first) throw new Error("install");
      await new Promise((resolve, reject) => {
        const check = () => {
          if (first.state !== "activated" && first.state !== "redundant") return;
          first.removeEventListener("statechange", check);
          if (first.state === "activated") resolve();
          else reject(new Error("install"));
        };
        first.addEventListener("statechange", check);
        check();
      });
    }
    setOfflineStatus("pwa.ready");
  }
  function ensureOffline() {
    if (!installingOffline) {
      installingOffline = registerOffline()
        .catch(() => setOfflineStatus("pwa.online"))
        .finally(() => { installingOffline = null; });
    }
    return installingOffline;
  }
  async function prepareOffline(pack, alreadySaved) {
    if (!enabled) return;
    const state = document.getElementById("offlineStatus");
    state.hidden = false;
    setOfflineStatus("pwa.saving");
    try {
      if (!alreadySaved) {
        const cache = await caches.open(mediaCache);
        await cache.put(
          packURL,
          new Response(pack, {
            headers: { "Content-Type": "application/octet-stream", "Content-Length": String(pack.size) }
          })
        );
      }
      mediaSaved = true;
      await ensureOffline();
    } catch (e) {
      setOfflineStatus("pwa.online");
    }
    installUI();
  }
  function showInstallHelp() {
    const close = () => {
      hideDialog();
      document.getElementById("installapp").focus({ preventScroll: true });
    };
    dialogName = "install";
    dialog(
      t("pwa.install"),
      "acorn",
      "<p>" + t("pwa.ios") + "</p>",
      [[t("button.gotIt"), "primary", close]],
      true,
      close
    );
  }
  function bind() {
    if (!enabled) return;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      pendingBuild = "";
      askController();
    });
    navigator.serviceWorker.addEventListener("message", (event) => {
      const worker = navigator.serviceWorker.controller;
      if (!worker || event.source !== worker || worker.scriptURL !== workerURL ||
          event.data?.type !== "marcinka:version" || !/^[0-9a-f]{20}$/.test(event.data.build)) return;
      if (event.data.build === pwaBuild) {
        pendingBuild = "";
        try { sessionStorage.removeItem(reloadKey); } catch (e) {}
      } else {
        pendingBuild = event.data.build;
        applyUpdateInMenu();
      }
    });
    window.addEventListener("pageshow", onForeground);
    window.addEventListener("focus", onForeground);
    window.addEventListener("online", onForeground);
    document.addEventListener("visibilitychange", onForeground);
    setInterval(onForeground, 5 * 60 * 1000);
    onForeground();
    installUI();
    document.getElementById("installapp").addEventListener("click", async () => {
      if (installEvent) {
        const prompt = installEvent;
        installEvent = null;
        installUI();
        try {
          await prompt.prompt();
          await prompt.userChoice;
        } catch (e) {}
      } else if (ios) {
        showInstallHelp();
      }
    });
  }
  if (enabled) {
    addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      installEvent = e;
      installUI();
    });
    addEventListener("appinstalled", () => {
      installEvent = null;
      installUI();
    });
    const mode = matchMedia("(display-mode: standalone)");
    if (mode.addEventListener) mode.addEventListener("change", installUI);
  }
  return { readSaved, prepareOffline, bind, showInstallHelp, dialogClosed };
})();
