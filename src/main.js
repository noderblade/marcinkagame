function initializeMenu() {
  for (const el of document.querySelectorAll("[data-art]")) Art.assign(el, el.dataset.art);
  applyLevels();
  syncLanguagePickers();
  soundLabel();
  syncFullButton();
  renderMenu();
}
for (let i = 0; i < 14; i++) {
  const el = document.createElement("i");
  el.className = "mote";
  el.style.left = 31 + seeded() * 67 + "%";
  el.style.top = 6 + seeded() * 83 + "%";
  el.style.animationDelay = -seeded() * 6 + "s";
  el.style.animationDuration = 3 + seeded() * 3.8 + "s";
  document.querySelector(".motes").appendChild(el);
}
$("tryagain").addEventListener("click", () => {
  imagesReady = enterOrchard();
});
orchardApp.bind();
imagesReady = enterOrchard();
