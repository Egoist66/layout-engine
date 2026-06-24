import "./pages/home.js";
import { init as initGenerator } from "./tools/generator.js";
import { getDocsHTML } from "./content/docs.js";

// Запуск приложения
const bootstrap = () => {
  const genModal = document.getElementById("gen-modal");
  const genOpen = document.getElementById("gen-open");
  const genClose = document.getElementById("gen-close");

  const docsModal = document.getElementById("docs-modal");
  const docsOpen = document.getElementById("docs-open");
  const docsClose = document.getElementById("docs-close");
  const docsContent = document.getElementById("docs-content");

  const themeBtn = document.getElementById("theme-toggle");

  let genInited = false;

  function closeModal(modal) {
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }

  genOpen.addEventListener("click", () => {
    genModal.classList.add("active");
    document.body.style.overflow = "hidden";
    if (!genInited) {
      initGenerator();
      genInited = true;
    }
  });

  genClose.addEventListener("click", () => closeModal(genModal));
  genModal.addEventListener("click", (e) => {
    if (e.target === genModal) closeModal(genModal);
  });

  docsOpen.addEventListener("click", () => {
    docsContent.innerHTML = getDocsHTML();
    docsModal.classList.add("active");
    document.body.style.overflow = "hidden";
  });

  docsClose.addEventListener("click", () => closeModal(docsModal));
  docsModal.addEventListener("click", (e) => {
    if (e.target === docsModal) closeModal(docsModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (genModal.classList.contains("active")) closeModal(genModal);
      if (docsModal.classList.contains("active")) closeModal(docsModal);
    }
  });

  const html = document.documentElement;

  function setTheme(theme) {
    html.dataset.theme = theme;
    themeBtn.textContent = theme === "dark" ? "🌙" : "☀️";
    html.classList.add("theme-transition");
    setTimeout(() => html.classList.remove("theme-transition"), 400);
    try {
      localStorage.setItem("layout-engine-theme", theme);
    } catch {}
  }

  themeBtn.addEventListener("click", () => {
    setTheme(html.dataset.theme === "dark" ? "light" : "dark");
  });

  const saved = (() => {
    try {
      return localStorage.getItem("layout-engine-theme");
    } catch {}
  })();
  if (saved) setTheme(saved);
};

bootstrap();
