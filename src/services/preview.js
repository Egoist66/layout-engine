import { LayoutEngine } from "../lib/LayoutEngine.js";
import { escapeHtml } from "./schema.js";

let initialStyleCount = null;

export function renderPreview(containerId, getFullSchema, schemaForPreviewFn) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (initialStyleCount === null) {
    initialStyleCount = document.head.querySelectorAll("style").length;
  }
  const styles = document.head.querySelectorAll("style");
  for (let i = initialStyleCount; i < styles.length; i++) {
    styles[i].remove();
  }

  container.innerHTML = '<div class="preview-loading">Рендеринг…</div>';
  try {
    const schema = getFullSchema();
    if (Object.keys(schema).length === 0) {
      container.innerHTML = '<div class="preview-empty">Пустая схема</div>';
      return;
    }
    container.innerHTML = "";
    const frame = document.createElement("div");
    frame.id = "preview-frame";
    container.append(frame);
    new LayoutEngine("#preview-frame", schemaForPreviewFn(schema));
  } catch (e) {
    container.innerHTML = `<div class="preview-error">${escapeHtml(e.message)}</div>`;
  }
}

export function resetPreviewState() {
  initialStyleCount = null;
}
