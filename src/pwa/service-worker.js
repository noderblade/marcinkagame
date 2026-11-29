"use strict";
/* @build-settings */
const base = self.registration.scope;
const url = (name) => new URL(name, base).href;
const prefix = "marcinka-shell:" + base + "@";
const shellName = prefix + build + "-" + packHash.slice(0, 16),
  mediaName = "marcinka-media:" + base;
const indexURL = url("index.html"),
  packURL = url(packFile);
const shellURLs = new Set(Object.keys(assets).map(url));
async function hash(data) {
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, "0")).join("");
}
async function downloadChecked(address, expected) {
  const source = new URL(address);
  if (address !== packURL) source.searchParams.set("v", build);
  const response = await fetch(source.href, { cache: "no-store" });
  if (
    !response.ok ||
    response.redirected ||
    (await hash(await response.clone().arrayBuffer())) !== expected
  )
    throw new Error("Niespójne wydanie gry");
  return response;
}
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const media = await caches.open(mediaName);
      const shell = await caches.open(shellName);
      try {
        const copies = Object.entries(assets).map(async ([path, digest]) => {
          const address = url(path);
          await shell.put(address, await downloadChecked(address, digest));
        });
        const results = await Promise.allSettled(copies);
        if (results.some((r) => r.status === "rejected")) throw new Error("Niepełna kopia gry");
        // Check the small files before fetching new media. The initial game session
        // normally supplies the verified media, so the first launch downloads it once.
        if (!(await media.match(packURL)))
          await media.put(packURL, await downloadChecked(packURL, packHash));
        await self.skipWaiting();
      } catch (error) {
        await caches.delete(shellName);
        throw error;
      }
    })()
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const history = (await caches.keys()).filter((key) => key.startsWith(prefix) && key !== shellName);
      const keep = new Set([shellName, ...history.slice(-1)].map((key) => key.slice(-16)));
      const media = await caches.open(mediaName);
      for (const old of history.slice(0, -1)) {
        await caches.delete(old);
        const oldHash = old.slice(-16);
        if (!keep.has(oldHash)) await media.delete(url("polana-" + oldHash + ".bin"));
      }
      await self.clients.claim();
    })()
  );
});
self.addEventListener("message", (event) => {
  if (event.data?.type === "marcinka:version?")
    event.source?.postMessage({ type: "marcinka:version", build });
});
self.addEventListener("fetch", (event) => {
  const request = event.request,
    address = new URL(request.url);
  if (request.method !== "GET" || address.origin !== self.location.origin) return;
  const path = address.origin + address.pathname;
  const navigation = request.mode === "navigate" && (path === base || path === indexURL);
  if (navigation || shellURLs.has(path)) {
    const key = navigation ? indexURL : path;
    event.respondWith(
      (async () => (await (await caches.open(shellName)).match(key)) || fetch(request))()
    );
  } else if (
    !address.search &&
    request.cache !== "reload" &&
    /^polana-[0-9a-f]{16}\.bin$/.test(address.pathname.slice(new URL(base).pathname.length)) &&
    path.startsWith(base)
  ) {
    event.respondWith(
      (async () => (await (await caches.open(mediaName)).match(path)) || fetch(request))()
    );
  }
});
