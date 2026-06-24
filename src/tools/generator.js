import { reactive } from "../lib/reactive.js";
import { templates } from "../content/templates.js";
import { defaultNode, getNode, updateNode, updateStyle, addStyle, removeStyle, updateAttr, addAttr, removeAttr, updateOn, addOn, removeOn, addChild, removeChildAt } from "../services/node.js";
import { nodeToSchema, stateFromSchema, schemaForPreview, escapeHtml } from "../services/schema.js";
import { renderPreview, resetPreviewState } from "../services/preview.js";
import { renderJSON, copyToClipboard, copyJSON, generateJSCode, generatePageHTML, downloadJSON, downloadPage } from "../services/export.js";

const TAGS = ["div", "section", "header", "footer", "main", "aside", "nav", "article", "span", "p", "h1", "h2", "h3", "h4", "h5", "h6", "button", "ul", "ol", "li", "a", "img", "input", "textarea", "select", "label", "form", "figure", "figcaption", "blockquote", "pre", "code"];

const store = reactive({
  root: defaultNode(),
  path: [],
}, { deep: true });

let previewTimer = null;

store.subscribe('root', () => {
  schedulePreview();
  updateJSON();
});

store.subscribe('path', () => {
  renderForm();
});

function getFullSchema() {
  return nodeToSchema(store.root);
}

function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    renderPreview("preview", getFullSchema, schemaForPreview);
  }, 300);
}

function updateJSON() {
  const el = document.getElementById("json-output");
  renderJSON(el, getFullSchema());
}

function handleFieldUpdate(key) {
  const node = getNode(store.root, store.path);
  if (!node) return;
  const el = document.getElementById(`field-${key}`);
  updateNode(node, key, el?.value ?? "");
}

function handleTypeChange() {
  const node = getNode(store.root, store.path);
  if (!node) return;
  const el = document.getElementById("field-type");
  updateNode(node, "type", el?.value ?? "");
  renderForm();
}

function handleStyleInput(index, field) {
  const node = getNode(store.root, store.path);
  if (!node) return;
  const prop = field === "val" ? "value" : field;
  const el = document.querySelector(`[data-style-${field}="${index}"]`);
  updateStyle(node, index, prop, el?.value ?? "");
}

function handleRemoveStyle(index) {
  const node = getNode(store.root, store.path);
  if (!node) return;
  removeStyle(node, index);
  renderForm();
}

function handleAddStyle() {
  const node = getNode(store.root, store.path);
  if (!node) return;
  addStyle(node);
  renderForm();
}

function handleAttrInput(index, field) {
  const node = getNode(store.root, store.path);
  if (!node) return;
  const prop = field === "val" ? "value" : field;
  const el = document.querySelector(`[data-attr-${field}="${index}"]`);
  updateAttr(node, index, prop, el?.value ?? "");
}

function handleRemoveAttr(index) {
  const node = getNode(store.root, store.path);
  if (!node) return;
  removeAttr(node, index);
  renderForm();
}

function handleAddAttr() {
  const node = getNode(store.root, store.path);
  if (!node) return;
  addAttr(node);
  renderForm();
}

function handleOnInput(index, field) {
  const node = getNode(store.root, store.path);
  if (!node) return;
  const prop = field === "val" ? "value" : field;
  const el = document.querySelector(`[data-on-${field}="${index}"]`);
  updateOn(node, index, prop, el?.value ?? "");
}

function handleRemoveOn(index) {
  const node = getNode(store.root, store.path);
  if (!node) return;
  removeOn(node, index);
  renderForm();
}

function handleAddOn() {
  const node = getNode(store.root, store.path);
  if (!node) return;
  addOn(node);
  renderForm();
}

function handleAddChild() {
  const node = getNode(store.root, store.path);
  if (!node) return;
  addChild(node, defaultNode());
  renderForm();
}

function handleRemoveChild(index) {
  const node = getNode(store.root, store.path);
  if (!node) return;
  removeChildAt(node, index);
  if (store.path.length > 0) {
    const last = store.path[store.path.length - 1];
    if (last >= node.children.length) {
      store.path = store.path.slice(0, -1);
      return;
    }
  }
  renderForm();
}

function handleDuplicateChild(index) {
  const node = getNode(store.root, store.path);
  if (!node) return;
  const child = node.children[index];
  if (!child) return;
  const clone = stateFromSchema(nodeToSchema(child));
  addChild(node, clone);
  renderForm();
}

function handleSelectChild(index) {
  store.path = [...store.path, index];
}

function handleGoToPath(newPath) {
  store.path = newPath;
}

function handleResetAll() {
  store.root = defaultNode();
  store.path = [];
}

function handleApplyTemplate(index) {
  const tpl = templates[index];
  if (!tpl) return;
  const schema = tpl.build();
  store.root = stateFromSchema(schema);
  store.path = [];
}

function handleCopyJSON() {
  copyJSON(getFullSchema());
}

function handleCopyCode() {
  const code = generateJSCode(getFullSchema());
  copyToClipboard(code);
}

function handleDownloadJSON() {
  downloadJSON(getFullSchema());
}

function handleDownloadPage() {
  const html = generatePageHTML(getFullSchema());
  downloadPage(html);
}

function handleImportToggle() {
  const area = document.getElementById("import-area");
  const textarea = document.getElementById("import-textarea");
  if (!area || !textarea) return;
  const visible = area.style.display !== "none";
  area.style.display = visible ? "none" : "block";
  if (!visible) {
    textarea.value = JSON.stringify(getFullSchema(), null, 2);
    textarea.focus();
  }
}

function handleImportApply() {
  const textarea = document.getElementById("import-textarea");
  const errorEl = document.getElementById("import-error");
  if (!textarea || !errorEl) return;
  try {
    const schema = JSON.parse(textarea.value);
    if (!schema || typeof schema !== "object" || Array.isArray(schema)) {
      throw new Error("Схема должна быть объектом");
    }
    store.root = stateFromSchema(schema);
    store.path = [];
    document.getElementById("import-area").style.display = "none";
    errorEl.style.display = "none";
  } catch (e) {
    errorEl.textContent = "Ошибка: " + e.message;
    errorEl.style.display = "block";
  }
}

function handleImportCancel() {
  const area = document.getElementById("import-area");
  const errorEl = document.getElementById("import-error");
  if (area) area.style.display = "none";
  if (errorEl) errorEl.style.display = "none";
}

function handleImportFile() {
  const input = document.getElementById("import-file-input");
  if (!input) return;
  input.click();
}

function handleImportFileSelected() {
  const input = document.getElementById("import-file-input");
  const textarea = document.getElementById("import-textarea");
  const errorEl = document.getElementById("import-error");
  if (!input || !textarea || !errorEl) return;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    textarea.value = reader.result;
    errorEl.style.display = "none";
    input.value = "";
  };
  reader.onerror = () => {
    errorEl.textContent = "Ошибка чтения файла";
    errorEl.style.display = "block";
  };
  reader.readAsText(file);
}

function renderBreadcrumb(path) {
  const el = document.getElementById("breadcrumb");
  if (!el) return;

  let html = '<a href="#" data-path="[]" class="crumb-root">Корень</a>';
  let current = store.root;
  for (let i = 0; i < path.length; i++) {
    const idx = path[i];
    if (current.children && current.children[idx]) {
      current = current.children[idx];
      const tag = current.tag || "div";
      const label = current.id ? `${tag}#${current.id}` : tag;
      const pathStr = JSON.stringify(path.slice(0, i + 1));
      html += ` <span class="crumb-sep">›</span> <a href="#" data-path="${pathStr}" class="crumb-item">${label}</a>`;
    }
  }
  el.innerHTML = html;

  el.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", e => {
      e.preventDefault();
      handleGoToPath(JSON.parse(a.dataset.path));
    });
  });
}

function renderForm() {
  const el = document.getElementById("node-editor");
  if (!el) return;

  const node = getNode(store.root, store.path);
  if (!node) return;

  renderBreadcrumb(store.path);

  const typeOpts = ["", "flex", "grid"].map(t =>
    `<option value="${t}"${node.type === t ? " selected" : ""}>${t || "— нет —"}</option>`
  ).join("");

  const tagOpts = TAGS.map(t =>
    `<option value="${t}"${node.tag === t ? " selected" : ""}>${t}</option>`
  ).join("");

  const stylesRows = (node.styles || []).map((s, i) => `
    <div class="kv-row">
      <input type="text" class="kv-key" placeholder="свойство" value="${escapeHtml(s.key || "")}" data-style-key="${i}" />
      <input type="text" class="kv-val" placeholder="значение" value="${escapeHtml(s.value || "")}" data-style-val="${i}" />
      <button class="btn-sm btn-danger" data-remove-style="${i}">✕</button>
    </div>
  `).join("");

  const attrRows = (node.attr || []).map((s, i) => `
    <div class="kv-row">
      <input type="text" class="kv-key" placeholder="атрибут" value="${escapeHtml(s.key || "")}" data-attr-key="${i}" />
      <input type="text" class="kv-val" placeholder="значение" value="${escapeHtml(s.value || "")}" data-attr-val="${i}" />
      <button class="btn-sm btn-danger" data-remove-attr="${i}">✕</button>
    </div>
  `).join("");

  const onRows = (node.on || []).map((s, i) => `
    <div class="kv-row">
      <input type="text" class="kv-key" placeholder="событие" value="${escapeHtml(s.key || "")}" data-on-key="${i}" />
      <input type="text" class="kv-val" placeholder="() => { … }" value="${escapeHtml(s.value || "")}" data-on-val="${i}" />
      <button class="btn-sm btn-danger" data-remove-on="${i}">✕</button>
    </div>
  `).join("");

  const childrenCards = (node.children || []).map((child, i) => {
    const tag = child.tag || "div";
    const label = child.id ? `${tag}#${child.id}` : tag;
    const preview = child.content || child.html || "";
    return `
      <div class="child-card">
        <div class="child-card-header">
          <span class="child-card-label">${escapeHtml(label)}</span>
          <span class="child-card-preview">${escapeHtml(preview.substring(0, 40))}</span>
          <div class="child-card-actions">
            <button class="btn-sm btn-primary" data-edit-child="${i}">Править</button>
            <button class="btn-sm" data-duplicate-child="${i}">Дубль</button>
            <button class="btn-sm btn-danger" data-remove-child="${i}">✕</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  el.innerHTML = `
    <div class="form-scroll">
      <div class="form-section">
        <label class="form-label">Тег</label>
        <select class="form-input" id="field-tag">${tagOpts}</select>
      </div>

      <div class="form-row">
        <div class="form-section flex-1">
          <label class="form-label">Тип отображения</label>
          <select class="form-input" id="field-type">${typeOpts}</select>
        </div>
        <div class="form-section flex-1">
          <label class="form-label">ID</label>
          <input type="text" class="form-input" id="field-id" value="${escapeHtml(node.id || "")}" />
        </div>
      </div>

      <div class="form-section">
        <label class="form-label">CSS-класс</label>
        <input type="text" class="form-input" id="field-classname" value="${escapeHtml(node.className || "")}" />
      </div>

      <div class="form-section">
        <label class="form-label">Текст (textContent)</label>
        <input type="text" class="form-input" id="field-content" value="${escapeHtml(node.content || "")}" />
      </div>

      <div class="form-section">
        <label class="form-label">HTML (innerHTML)</label>
        <textarea class="form-textarea" id="field-html" rows="3">${escapeHtml(node.html || "")}</textarea>
      </div>

      <div class="form-section">
        <div class="section-header">
          <label class="form-label">Inline-стили</label>
          <button class="btn-sm btn-primary" id="add-style">+ Добавить</button>
        </div>
        <div id="styles-list">${stylesRows}</div>
      </div>



      <div class="form-section">
        <label class="form-label">Свой CSS</label>
        <textarea class="form-textarea code-font" id="field-css" rows="4">${escapeHtml(node.css || "")}</textarea>
      </div>

      <div class="form-section">
        <div class="section-header">
          <label class="form-label">HTML-атрибуты</label>
          <button class="btn-sm btn-primary" id="add-attr">+ Добавить</button>
        </div>
        <div id="attr-list">${attrRows}</div>
      </div>

      <div class="form-section">
        <div class="section-header">
          <label class="form-label">События</label>
          <button class="btn-sm btn-primary" id="add-on">+ Добавить</button>
        </div>
        <div id="on-list">${onRows}</div>
      </div>

      <div class="form-section">
        <div class="section-header">
          <label class="form-label">Дети (${(node.children || []).length})</label>
          <button class="btn-sm btn-primary" id="add-child">+ Добавить ребёнка</button>
        </div>
        <div id="children-list">${childrenCards}</div>
      </div>
    </div>
  `;

  bindFormEvents();
}

function bindFormEvents() {
  document.getElementById("field-tag")?.addEventListener("change", () => {
    const node = getNode(store.root, store.path);
    if (!node) return;
    const el = document.getElementById("field-tag");
    updateNode(node, "tag", el?.value ?? "");
  });
  document.getElementById("field-type")?.addEventListener("change", handleTypeChange);
  document.getElementById("field-id")?.addEventListener("input", () => handleFieldUpdate("id"));
  document.getElementById("field-classname")?.addEventListener("input", () => handleFieldUpdate("className"));
  document.getElementById("field-content")?.addEventListener("input", () => handleFieldUpdate("content"));
  document.getElementById("field-html")?.addEventListener("input", () => handleFieldUpdate("html"));
  document.getElementById("field-css")?.addEventListener("input", () => handleFieldUpdate("css"));

  document.getElementById("add-style")?.addEventListener("click", handleAddStyle);
  document.getElementById("add-attr")?.addEventListener("click", handleAddAttr);
  document.getElementById("add-on")?.addEventListener("click", handleAddOn);
  document.getElementById("add-child")?.addEventListener("click", handleAddChild);

  document.querySelectorAll("[data-style-key]").forEach(inp => {
    const i = parseInt(inp.dataset.styleKey);
    inp.addEventListener("input", () => handleStyleInput(i, "key"));
  });
  document.querySelectorAll("[data-style-val]").forEach(inp => {
    const i = parseInt(inp.dataset.styleVal);
    inp.addEventListener("input", () => handleStyleInput(i, "val"));
  });
  document.querySelectorAll("[data-remove-style]").forEach(btn => {
    btn.addEventListener("click", () => handleRemoveStyle(parseInt(btn.dataset.removeStyle)));
  });

  document.querySelectorAll("[data-attr-key]").forEach(inp => {
    const i = parseInt(inp.dataset.attrKey);
    inp.addEventListener("input", () => handleAttrInput(i, "key"));
  });
  document.querySelectorAll("[data-attr-val]").forEach(inp => {
    const i = parseInt(inp.dataset.attrVal);
    inp.addEventListener("input", () => handleAttrInput(i, "val"));
  });
  document.querySelectorAll("[data-remove-attr]").forEach(btn => {
    btn.addEventListener("click", () => handleRemoveAttr(parseInt(btn.dataset.removeAttr)));
  });

  document.querySelectorAll("[data-on-key]").forEach(inp => {
    const i = parseInt(inp.dataset.onKey);
    inp.addEventListener("input", () => handleOnInput(i, "key"));
  });
  document.querySelectorAll("[data-on-val]").forEach(inp => {
    const i = parseInt(inp.dataset.onVal);
    inp.addEventListener("input", () => handleOnInput(i, "val"));
  });
  document.querySelectorAll("[data-remove-on]").forEach(btn => {
    btn.addEventListener("click", () => handleRemoveOn(parseInt(btn.dataset.removeOn)));
  });

  document.querySelectorAll("[data-edit-child]").forEach(btn => {
    btn.addEventListener("click", () => handleSelectChild(parseInt(btn.dataset.editChild)));
  });
  document.querySelectorAll("[data-duplicate-child]").forEach(btn => {
    btn.addEventListener("click", () => handleDuplicateChild(parseInt(btn.dataset.duplicateChild)));
  });
  document.querySelectorAll("[data-remove-child]").forEach(btn => {
    btn.addEventListener("click", () => handleRemoveChild(parseInt(btn.dataset.removeChild)));
  });
}

let initialized = false;

export function init() {
  if (initialized) return;
  initialized = true;

  const root = document.getElementById("schema-generator");
  if (!root) return;

  root.innerHTML = `
    <div class="gen-error" style="display:none"></div>
    <div class="gen-layout">
      <div class="gen-form-panel">
        <div class="gen-panel-header" style="gap:8px">
          <h2>Редактор узлов</h2>
          <select class="form-input-sm" id="template-select" style="width:auto;flex:1;max-width:200px;font-size:.7rem;text-transform:none;letter-spacing:0">
            <option value="">— Шаблоны —</option>
            ${templates.map((t, i) => `<option value="${i}">${t.name}</option>`).join("")}
          </select>
          <button class="btn-sm btn-danger" id="btn-reset">Сброс</button>
        </div>
        <div id="breadcrumb" class="breadcrumb"></div>
        <div id="node-editor"></div>
      </div>
      <div class="gen-output-panel">
        <div class="gen-panel-header">
          <h2>Предпросмотр</h2>
          <div class="header-actions">
            <button class="btn-sm" id="btn-refresh">Обновить</button>
          </div>
        </div>
        <div id="preview" class="preview-container"></div>
        <div class="gen-panel-header toggle-header" id="output-toggle">
          <h2 style="display:flex;align-items:center;gap:6px"><span id="output-arrow">▼</span> Экспорт</h2>
          <span class="btn-sm" style="font-size:.65rem;padding:2px 8gpx" id="output-toggle-btn">Скрыть</span>
        </div>
        <div id="output-panel">
          <div class="output-actions">
            <button class="btn btn-primary" id="btn-copy">Копировать JSON</button>
            <button class="btn btn-primary" id="btn-download">Скачать JSON</button>
            <button class="btn btn-primary" id="btn-code">Копировать JS код</button>
            <button class="btn btn-primary" id="btn-page">Скачать страницу</button>
            <button class="btn btn-primary" id="btn-import">📂 Импорт JSON</button>
          </div>
          <div id="import-area" class="import-area" style="display:none">
            <div class="import-actions" style="margin-bottom:8px">
              <label class="btn btn-primary" style="cursor:pointer;flex:0;white-space:nowrap" id="btn-import-file">📁 Файл</label>
              <input type="file" accept=".json,application/json" id="import-file-input" style="display:none" />
            </div>
            <textarea id="import-textarea" class="import-textarea" placeholder="Или вставьте JSON схему…"></textarea>
            <div class="import-actions">
              <button class="btn btn-primary" id="btn-import-apply">Применить</button>
              <button class="btn-sm" id="btn-import-cancel">Отмена</button>
            </div>
            <div id="import-error" class="import-error" style="display:none"></div>
          </div>
          <div class="gen-panel-header">
            <h2>Схема JSON</h2>
          </div>
          <pre id="json-output" class="json-output">{\n  "tag": "div"\n}</pre>
        </div>
      </div>
    </div>
  `;

  const outputPanel = document.getElementById("output-panel");
  const outputToggle = document.getElementById("output-toggle");
  const outputArrow = document.getElementById("output-arrow");
  let outputVisible = true;
  function toggleOutput() {
    outputVisible = !outputVisible;
    outputPanel.style.display = outputVisible ? "" : "none";
    outputArrow.textContent = outputVisible ? "▼" : "▶";
  }
  outputToggle.addEventListener("click", toggleOutput);

  document.getElementById("template-select")?.addEventListener("change", e => {
    const val = e.target.value;
    if (val !== "") handleApplyTemplate(parseInt(val));
    e.target.value = "";
  });
  document.getElementById("btn-reset")?.addEventListener("click", handleResetAll);
  document.getElementById("btn-refresh")?.addEventListener("click", () => {
    renderPreview("preview", getFullSchema, schemaForPreview);
  });
  document.getElementById("btn-copy")?.addEventListener("click", handleCopyJSON);
  document.getElementById("btn-download")?.addEventListener("click", handleDownloadJSON);
  document.getElementById("btn-code")?.addEventListener("click", handleCopyCode);
  document.getElementById("btn-page")?.addEventListener("click", handleDownloadPage);
  document.getElementById("btn-import")?.addEventListener("click", handleImportToggle);
  document.getElementById("btn-import-apply")?.addEventListener("click", handleImportApply);
  document.getElementById("btn-import-cancel")?.addEventListener("click", handleImportCancel);
  document.getElementById("btn-import-file")?.addEventListener("click", handleImportFile);
  document.getElementById("import-file-input")?.addEventListener("change", handleImportFileSelected);

  renderForm();
  renderPreview("preview", getFullSchema, schemaForPreview);
  updateJSON();
}

export function destroy() {
  store.root = defaultNode();
  store.path = [];
  previewTimer = null;
  resetPreviewState();
  initialized = false;
  const root = document.getElementById("schema-generator");
  if (root) root.innerHTML = "";
}
