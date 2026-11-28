const orchardApp = (() => {
  const enabled = Boolean(
    pwaBuild &&
      window.isSecureContext &&
      /^https?:$/.test(location.protocol) &&
      "serviceWorker" in navigator &&
      "caches" in window
  );
  const base = enabled ? new URL("./", location.href) : null;
  const mediaCache = enabled ? "marcinka-media:" + base.href : "",
    packURL = enabled ? new URL(packageInfo.file, base).href : "";
  const ios =
    /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let installEvent = null;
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
      const reg = await navigator.serviceWorker.register(new URL("sw.js", base).href, {
        scope: base.href,
        updateViaCache: "none"
      });
      if (!reg.active && !reg.installing && !reg.waiting) throw new Error("install");
      if (reg.active && !reg.installing) reg.update().catch(() => {});
      if (!reg.active && reg.installing) {
        const worker = reg.installing;
        await new Promise((resolve, reject) => {
          const check = () => {
            if (worker.state === "activated") {
              worker.removeEventListener("statechange", check);
              resolve();
            }
            if (worker.state === "redundant") {
              worker.removeEventListener("statechange", check);
              reject(new Error("install"));
            }
          };
          worker.addEventListener("statechange", check);
          check();
        });
      }
      await navigator.serviceWorker.ready;
      setOfflineStatus("pwa.ready");
      installUI();
    } catch (e) {
      setOfflineStatus("pwa.online");
      installUI();
    }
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
  return { readSaved, prepareOffline, bind, showInstallHelp };
})();
