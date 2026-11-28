// Resolve the language before the first loader message, including in a file:// build.
const localeStorageKey = "marcinka.language";
const alphabets = {
  pl: "AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ",
  en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
};
function savedLanguage() {
  try {
    const saved = localStorage.getItem(localeStorageKey);
    if (saved === "pl" || saved === "en") return saved;
  } catch {}
  return "auto";
}
function resolveLanguage(preference, languages = navigator.languages, fallback = navigator.language) {
  if (preference === "pl" || preference === "en") return preference;
  for (const tag of [...(languages || []), fallback]) {
    const base = String(tag || "")
      .toLowerCase()
      .split(/[-_]/)[0];
    if (base === "pl" || base === "en") return base;
  }
  return "en";
}
let languagePreference = savedLanguage();
let language = resolveLanguage(languagePreference);
function t(key, values) {
  const message = localeMessages[language][key];
  if (values === undefined) return message;
  return message.replace(/\{(\w+)\}/g, (_, name) => String(values[name]));
}
function syncLanguageHead() {
  document.documentElement.lang = language;
  document.title = t("app.title");
  document.querySelector('meta[name="description"]').content = t("app.description");
  const manifest = document.getElementById("appManifest");
  if (manifest) manifest.setAttribute("href", language === "en" ? "manifest.en.json" : "manifest.json");
}
function translateMarkup(root = document) {
  for (const el of root.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
  for (const [marker, attr] of [
    ["data-i18n-aria", "aria-label"],
    ["data-i18n-title", "title"]
  ]) {
    for (const el of root.querySelectorAll("[" + marker + "]"))
      el.setAttribute(attr, t(el.getAttribute(marker)));
  }
}
syncLanguageHead();
