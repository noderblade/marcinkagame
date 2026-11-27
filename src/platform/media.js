const mediaFiles = new Map(),
  mediaURLs = new Map();
let bootBusy = false,
  bootAttempts = 0;
const mibFormat = new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const mib = (bytes) => mibFormat.format(bytes / 1048576);
function assetURL(name) {
  if (!mediaURLs.has(name)) mediaURLs.set(name, URL.createObjectURL(mediaFiles.get(name)));
  return mediaURLs.get(name);
}
function blobBytes(blob) {
  if (blob.arrayBuffer) return blob.arrayBuffer();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
}
function showBytes(n) {
  const total = packageInfo.size,
    percent = Math.min(100, Math.floor((100 * n) / total));
  const bar = document.getElementById("bootbar");
  bar.max = total;
  bar.value = n;
  document.getElementById("bootpercent").textContent = percent + "%";
  document.getElementById("bootdetail").textContent = mib(n) + " / " + mib(total) + " MiB";
}
function xhrPack(retry) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    let timer;
    const watch = () => {
      clearTimeout(timer);
      timer = setTimeout(() => xhr.abort(), 60000);
    };
    xhr.open("GET", packageInfo.file + (retry ? "?retry=" + bootAttempts : ""));
    xhr.responseType = "arraybuffer";
    xhr.onprogress = (e) => {
      watch();
      if (e.lengthComputable && e.total > 0)
        showBytes(Math.round((e.loaded / e.total) * packageInfo.size));
      else showBytes(Math.min(e.loaded, packageInfo.size - 1));
    };
    xhr.onload = () => {
      clearTimeout(timer);
      if (xhr.status === 200 && xhr.response) resolve(new Uint8Array(xhr.response));
      else reject(new Error("Serwer zwrócił HTTP " + xhr.status + "."));
    };
    xhr.onerror = xhr.onabort = () => {
      clearTimeout(timer);
      reject(new Error("Nie udało się pobrać całego pliku gry."));
    };
    watch();
    xhr.send();
  });
}
async function fetchPack(retry) {
  if (
    !window.fetch ||
    !window.ReadableStream ||
    !window.AbortController ||
    !window.Response ||
    !("body" in Response.prototype)
  )
    return xhrPack(retry);
  const ctl = new AbortController();
  let timer;
  function watch() {
    clearTimeout(timer);
    timer = setTimeout(() => ctl.abort(), 60000);
  }
  watch();
  try {
    const response = await fetch(packageInfo.file, {
      cache: retry ? "reload" : "default",
      signal: ctl.signal
    });
    if (!response.ok) throw new Error("Serwer zwrócił HTTP " + response.status + ".");
    if (!response.body) throw new Error("Serwer przesłał pustą odpowiedź.");
    const reader = response.body.getReader(),
      bytes = new Uint8Array(packageInfo.size);
    let received = 0;
    try {
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        watch();
        if (received + part.value.length > bytes.length) {
          await reader.cancel();
          throw new Error("Plik na serwerze ma inny rozmiar niż oczekiwany.");
        }
        bytes.set(part.value, received);
        received += part.value.length;
        showBytes(received);
      }
    } finally {
      reader.releaseLock();
    }
    if (received !== bytes.length)
      throw new Error("Pobieranie zakończyło się przed odebraniem całego pliku.");
    return bytes;
  } catch (err) {
    if (err.name === "AbortError") throw new Error("Połączenie przestało przesyłać dane.");
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
async function embeddedPack(element) {
  const str = element.textContent,
    bytes = new Uint8Array(packageInfo.size);
  const stride = 524288;
  let n = 0;
  for (let offset = 0; offset < str.length; offset += stride) {
    const part = atob(str.slice(offset, offset + stride));
    if (n + part.length > bytes.length) throw new Error("Niepoprawny rozmiar zapisanego pliku.");
    for (let i = 0; i < part.length; i++) bytes[n++] = part.charCodeAt(i);
    showBytes(n);
    if (offset % (stride * 3) === 0) await new Promise((resolve) => setTimeout(resolve, 0));
  }
  if (n !== bytes.length) throw new Error("Pobrany plik HTML jest niekompletny.");
  return bytes;
}
async function unpackMedia(bytes) {
  if (bytes.length !== packageInfo.size || String.fromCharCode(...bytes.subarray(0, 8)) !== "MARCINKA")
    throw new Error("Pliki strony pochodzą z różnych wydań gry.");
  if (window.crypto && crypto.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const hex = Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, "0")).join("");
    if (hex !== packageInfo.sha) throw new Error("Zawartość paczki nie pasuje do tej wersji gry.");
  }
  const pack = new Blob([bytes]);
  let offset = 8;
  for (const [id, type, length] of packageInfo.items) {
    mediaFiles.set(id, pack.slice(offset, offset + length, type));
    offset += length;
  }
  if (offset !== bytes.length) throw new Error("Niepełny spis plików gry.");
  return pack;
}
async function decodeVisuals() {
  const entries = packageInfo.items.filter((x) => x[1] === "image/webp");
  const total = entries.length + 1;
  let done = 0;
  function counted() {
    document.getElementById("bootdetail").textContent = "Gotowe zasoby: " + ++done + " / " + total;
  }
  const tasks = entries.map(
    ([id]) =>
      new Promise((ok, fail) => {
        const img = id === "cover" ? document.getElementById("heroimage") : new Image();
        img.onload = () => {
          img.onload = img.onerror = null;
          pictures[id] = img;
          counted();
          ok();
        };
        img.onerror = () => {
          img.onload = img.onerror = null;
          fail(new Error("Nie udało się odczytać ilustracji."));
        };
        img.src = assetURL(id);
      })
  );
  tasks.push(
    (async () => {
      if (window.FontFace) {
        const font = new FontFace("Polana", 'url("' + assetURL("lettering") + '")');
        await font.load();
        document.fonts.add(font);
      }
      counted();
    })()
  );
  const results = await Promise.allSettled(tasks),
    failure = results.find((r) => r.status === "rejected");
  if (failure) throw failure.reason;
}
async function enterOrchard() {
  if (bootBusy || uiReady) return;
  bootBusy = true;
  const retry = bootAttempts++ > 0,
    embedded = document.getElementById("cartridge");
  const phase = document.getElementById("bootphase"),
    again = document.getElementById("tryagain");
  again.hidden = true;
  document.getElementById("bootcard").setAttribute("aria-busy", "true");
  phase.textContent = embedded ? "Wczytywanie gry…" : "Pobieranie gry…";
  showBytes(0);
  try {
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
    if (!embedded && location.protocol === "file:")
      throw new Error("Otwórz stronę na serwerze lub uruchom osobny plik Marcinka.html.");
    const saved = embedded || retry ? null : await orchardApp.readSaved();
    if (saved) phase.textContent = "Wczytywanie z urządzenia…";
    const bytes = saved
      ? new Uint8Array(await saved.arrayBuffer())
      : await (embedded ? embeddedPack(embedded) : fetchPack(retry));
    showBytes(packageInfo.size);
    phase.textContent = "Sprawdzanie pliku…";
    const pack = await unpackMedia(bytes);
    phase.textContent = "Przygotowywanie ilustracji…";
    await decodeVisuals();
    initializeMenu();
    uiReady = true;
    assetFailure = false;
    document.getElementById("boot").hidden = true;
    document.getElementById("app").hidden = false;
    if (embedded) embedded.remove();
    fitWorld();
    if (!embedded) orchardApp.prepareOffline(pack, Boolean(saved));
    if (retry) document.getElementById("start").focus({ preventScroll: true });
    return true;
  } catch (err) {
    assetFailure = true;
    for (const url of mediaURLs.values()) URL.revokeObjectURL(url);
    mediaURLs.clear();
    mediaFiles.clear();
    for (const key of Object.keys(pictures)) delete pictures[key];
    phase.textContent = "Nie udało się wczytać gry";
    document.getElementById("bootdetail").textContent =
      err.message === "Failed to fetch" ? "Sprawdź połączenie i spróbuj ponownie." : err.message;
    again.hidden = false;
    return false;
  } finally {
    bootBusy = false;
    document.getElementById("bootcard").setAttribute("aria-busy", "false");
  }
}
