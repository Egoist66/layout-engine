import { LayoutEngine } from "./layoutEngine.js";
import { appStyles } from "./styles.js";

const countEl = { value: 0 };

new LayoutEngine("#app", {
  css: appStyles,
  tag: "main",
  styles: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "40px 24px",
    display: "flex",
    flexDirection: "column",
    gap: "80px",
  },
  children: [
    // ─── Hero ───
    {
      tag: "section",
      styles: {
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        alignItems: "center",
        textAlign: "center",
        padding: "60px 0 20px",
      },
      children: [
        {
          tag: "span",
          className: "badge",
          content: "v2.0 — теперь с событиями",
        },
        { tag: "h1", className: "hero-title", content: "LayoutEngine" },
        {
          tag: "p",
          className: "hero-sub",
          content:
            "Декларативная генерация DOM-разметки с Flex/Grid, кастомным CSS, событиями и защитой от XSS.",
        },
        {
          tag: "button",
          className: "hero-cta",
          content: "Попробовать →",
          on: {
            click: () => {
              const h = document.querySelector(".hero-sub");
              if (h)
                h.textContent =
                  "Спасибо! Исходники на github.com/anomalyco/opencode";
            },
          },
        },
      ],
    },

    // ─── Features Grid ───
    {
      tag: "section",
      styles: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: "24px",
      },
      children: [
        {
          className: "card",
          html: '<div class="card-icon">⚡</div><div class="card-title">Flex / Grid</div><div class="card-desc">Смешивай flex и grid на любом уровне вложенности. Один вызов — вся разметка.</div>',
        },
        {
          className: "card",
          html: '<div class="card-icon">🎨</div><div class="card-title">Кастомный CSS</div><div class="card-desc">Любые стили, анимации, медиа-запросы через свойство <code>css</code> прямо в схеме.</div>',
        },
        {
          className: "card",
          html: '<div class="card-icon">🔗</div><div class="card-title">События</div><div class="card-desc">Навешивай обработчики через <code>on: { click: fn }</code> — никакого addeventlistener вручную.</div>',
        },
        {
          className: "card",
          html: '<div class="card-icon">🛡️</div><div class="card-title">Безопасность</div><div class="card-desc"><code>html</code> и строковые children проходят санитизацию: script и on* вырезаются.</div>',
        },
        {
          className: "card",
          html: '<div class="card-icon">🧩</div><div class="card-title">ID и runtime</div><div class="card-desc">Доступ к элементам по <code>id</code>, динамическое добавление и удаление через <code>add()</code> / <code>remove()</code>.</div>',
        },
        {
          className: "card",
          html: '<div class="card-icon">📦</div><div class="card-title">Лёгкость</div><div class="card-desc">Минимум кода — максимум возможностей. Никаких зависимостей, чистый ES module.</div>',
        },
      ],
    },

    // ─── Interactive Counter ───
    {
      tag: "section",
      styles: { display: "flex", justifyContent: "center" },
      children: [
        {
          id: "counter",
          className: "counter",
          html: '<div class="counter-num" id="counter-num">0</div>',
          children: [
            {
              tag: "button",
              className: "counter-btn",
              content: "+1",
              on: {
                click: () => {
                  countEl.value++;
                  const num = document.querySelector("#counter-num");
                  if (num) num.textContent = countEl.value;
                },
              },
            },
          ],
        },
      ],
    },

    // ─── Footer ───
    {
      tag: "footer",
      className: "footer",
      content: "© 2026 LayoutEngine · Собрано на коленке с ❤️",
    },
  ],
});
