import { LayoutEngine } from "../lib/LayoutEngine.js";
import { templates } from "../content/templates.js";

const TAGS = ["div", "section", "header", "footer", "main", "aside", "nav", "article", "span", "p", "h1", "h2", "h3", "h4", "h5", "h6", "button", "ul", "ol", "li", "a", "img", "input", "textarea", "select", "label", "form", "figure", "figcaption", "blockquote", "pre", "code"];

function defaultNode() {
  return {
    tag: "div",
    type: "",
    id: "",
    className: "",
    content: "",
    html: "",
    styles: [],
    flex: { grow: "", shrink: "", basis: "", order: "", alignSelf: "" },
    grid: { column: "", row: "", area: "", justifySelf: "", alignSelf: "" },
    css: "",
    attr: [],
    on: [],
    children: [],
  };
}

let state = {
  root: defaultNode(),
  path: [],
};

let previewTimer = null;
let initialStyleCount = null;

function getNode(path) {
  let node = state.root;
  for (const idx of path) {
    if (node.children && node.children[idx]) {
      node = node.children[idx];
    } else return null;
  }
  return node;
}

function getFullSchema() {
  return nodeToSchema(state.root);
}

function schemaForPreview(schema) {
  if (!schema || typeof schema !== "object") return schema;
  const copy = Array.isArray(schema) ? [...schema] : { ...schema };
  if (copy.on) {
    const fns = {};
    for (const [event, code] of Object.entries(copy.on)) {
      if (typeof code === "string" && code.trim()) {
        try {
          fns[event] = new Function("event", code);
        } catch {
          fns[event] = () => {};
        }
      }
    }
    copy.on = fns;
  }
  if (copy.children) {
    copy.children = copy.children.map(c => schemaForPreview(c));
  }
  return copy;
}

function nodeToSchema(node) {
  const schema = {};
  if (node.tag && node.tag !== "div") schema.tag = node.tag;
  if (node.type) schema.type = node.type;
  if (node.id) schema.id = node.id;
  if (node.className) schema.className = node.className;
  if (node.content) schema.content = node.content;
  if (node.html) schema.html = node.html;

  const styles = arrayToObj(node.styles);
  if (Object.keys(styles).length) schema.styles = styles;

  if (node.css) schema.css = node.css;

  const flex = objFilter(node.flex);
  if (Object.keys(flex).length) schema.flex = flex;

  const grid = objFilter(node.grid);
  if (Object.keys(grid).length) schema.grid = grid;

  const attr = arrayToObj(node.attr);
  if (Object.keys(attr).length) schema.attr = attr;

  const on = arrayToObj(node.on);
  if (Object.keys(on).length) schema.on = on;

  if (node.children && node.children.length) {
    schema.children = node.children.map(c => nodeToSchema(c));
  }

  return schema;
}

function arrayToObj(arr) {
  if (!arr || !arr.length) return {};
  const obj = {};
  for (const item of arr) {
    if (item.key && item.key.trim()) {
      obj[item.key.trim()] = item.value;
    }
  }
  return obj;
}

function objFilter(obj) {
  if (!obj) return {};
  const res = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== "" && v != null) res[k] = v;
  }
  return res;
}

function updateNode(path, key, value) {
  const node = getNode(path);
  if (!node) return;
  node[key] = value;
  schedulePreview();
  renderJSON();
}

function updateStyle(path, index, key, value) {
  const node = getNode(path);
  if (!node) return;
  if (!node.styles[index]) node.styles[index] = { key: "", value: "" };
  node.styles[index][key] = value;
  schedulePreview();
  renderJSON();
}

function addStyle(path) {
  const node = getNode(path);
  if (!node) return;
  node.styles.push({ key: "", value: "" });
  renderForm();
}

function removeStyle(path, index) {
  const node = getNode(path);
  if (!node) return;
  node.styles.splice(index, 1);
  renderForm();
  schedulePreview();
  renderJSON();
}

function updateAttr(path, index, key, value) {
  const node = getNode(path);
  if (!node) return;
  if (!node.attr[index]) node.attr[index] = { key: "", value: "" };
  node.attr[index][key] = value;
  schedulePreview();
  renderJSON();
}

function addAttr(path) {
  const node = getNode(path);
  if (!node) return;
  node.attr.push({ key: "", value: "" });
  renderForm();
}

function removeAttr(path, index) {
  const node = getNode(path);
  if (!node) return;
  node.attr.splice(index, 1);
  renderForm();
  schedulePreview();
  renderJSON();
}

function updateOn(path, index, key, value) {
  const node = getNode(path);
  if (!node) return;
  if (!node.on[index]) node.on[index] = { key: "", value: "" };
  node.on[index][key] = value;
  schedulePreview();
  renderJSON();
}

function addOn(path) {
  const node = getNode(path);
  if (!node) return;
  node.on.push({ key: "", value: "" });
  renderForm();
}

function removeOn(path, index) {
  const node = getNode(path);
  if (!node) return;
  node.on.splice(index, 1);
  renderForm();
  schedulePreview();
  renderJSON();
}

function addChild(path) {
  const node = getNode(path);
  if (!node) return;
  node.children.push(defaultNode());
  renderForm();
  schedulePreview();
  renderJSON();
}

function removeChild(path, index) {
  const node = getNode(path);
  if (!node) return;
  node.children.splice(index, 1);
  if (state.path.length > 0) {
    const last = state.path[state.path.length - 1];
    if (last >= node.children.length) {
      state.path.pop();
    }
  }
  renderForm();
  schedulePreview();
  renderJSON();
}

function selectChild(index) {
  state.path.push(index);
  renderForm();
}

function goToPath(newPath) {
  state.path = newPath;
  renderForm();
}

function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(renderPreview, 300);
}

function renderPreview() {
  const container = document.getElementById("preview");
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
    new LayoutEngine("#preview-frame", schemaForPreview(schema));
  } catch (e) {
    container.innerHTML = `<div class="preview-error">${escapeHtml(e.message)}</div>`;
  }
}

function renderJSON() {
  const el = document.getElementById("json-output");
  if (!el) return;
  try {
    const schema = getFullSchema();
    el.textContent = JSON.stringify(schema, null, 2);
  } catch (e) {
    el.textContent = "Ошибка: " + e.message;
  }
}

function copyToClipboard(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const el = document.createElement("textarea");
  el.value = text;
  el.style.position = "fixed";
  el.style.opacity = "0";
  document.body.append(el);
  el.select();
  document.execCommand("copy");
  el.remove();
}

function copyJSON() {
  const schema = getFullSchema();
  copyToClipboard(JSON.stringify(schema, null, 2));
}

function generateCode() {
  const schema = getFullSchema();
  const json = JSON.stringify(schema, null, 2);
  const code = `import { LayoutEngine } from "./src/lib/LayoutEngine.js";

const schema = ${json};

new LayoutEngine("#app", schema);
`;
  copyToClipboard(code);
}

function generatePage() {
  const schema = getFullSchema();
  const json = JSON.stringify(schema, null, 2);
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>My Page</title>
</head>
<body>
  <div id="app"></div>
  <script type="module">
    import { LayoutEngine } from "./src/lib/LayoutEngine.js";

    const schema = ${json};

    new LayoutEngine("#app", schema);
  </script>
</body>
</html>`;
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "index.html";
  a.click();
  URL.revokeObjectURL(url);
}

function downloadJSON() {
  const schema = getFullSchema();
  const json = JSON.stringify(schema, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "layout-schema.json";
  a.click();
  URL.revokeObjectURL(url);
}

function updateFlex(path, key, value) {
  const node = getNode(path);
  if (!node) return;
  node.flex[key] = value;
  schedulePreview();
  renderJSON();
}

function updateGrid(path, key, value) {
  const node = getNode(path);
  if (!node) return;
  node.grid[key] = value;
  schedulePreview();
  renderJSON();
}

function resetAll() {
  state.root = defaultNode();
  state.path = [];
  renderForm();
  schedulePreview();
  renderJSON();
}

function renderBreadcrumb(path) {
  const el = document.getElementById("breadcrumb");
  if (!el) return;

  let html = '<a href="#" data-path="[]" class="crumb-root">Корень</a>';
  let current = state.root;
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
      goToPath(JSON.parse(a.dataset.path));
    });
  });
}

function renderForm() {
  const el = document.getElementById("node-editor");
  if (!el) return;

  const node = getNode(state.path);
  if (!node) return;

  renderBreadcrumb(state.path);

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

      ${node.type === "flex" ? `
      <div class="form-section">
        <label class="form-label">Flex-свойства</label>
        <div class="flex-props">
          <div class="fp-row"><span>grow</span><input type="number" class="form-input-sm" id="flex-grow" value="${node.flex.grow || ""}" /></div>
          <div class="fp-row"><span>shrink</span><input type="number" class="form-input-sm" id="flex-shrink" value="${node.flex.shrink || ""}" /></div>
          <div class="fp-row"><span>basis</span><input type="text" class="form-input-sm" id="flex-basis" value="${node.flex.basis || ""}" /></div>
          <div class="fp-row"><span>order</span><input type="number" class="form-input-sm" id="flex-order" value="${node.flex.order || ""}" /></div>
          <div class="fp-row"><span>alignSelf</span><input type="text" class="form-input-sm" id="flex-align" value="${node.flex.alignSelf || ""}" /></div>
        </div>
      </div>
      ` : ""}

      ${node.type === "grid" ? `
      <div class="form-section">
        <label class="form-label">Grid-свойства</label>
        <div class="flex-props">
          <div class="fp-row"><span>column</span><input type="text" class="form-input-sm" id="grid-column" value="${node.grid.column || ""}" /></div>
          <div class="fp-row"><span>row</span><input type="text" class="form-input-sm" id="grid-row" value="${node.grid.row || ""}" /></div>
          <div class="fp-row"><span>area</span><input type="text" class="form-input-sm" id="grid-area" value="${node.grid.area || ""}" /></div>
          <div class="fp-row"><span>justifySelf</span><input type="text" class="form-input-sm" id="grid-justify" value="${node.grid.justifySelf || ""}" /></div>
          <div class="fp-row"><span>alignSelf</span><input type="text" class="form-input-sm" id="grid-align" value="${node.grid.alignSelf || ""}" /></div>
        </div>
      </div>
      ` : ""}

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

  bindFormEvents(node);
}

function bindFormEvents(node) {
  const path = state.path;

  const byId = id => document.getElementById(id);
  const val = id => byId(id)?.value ?? "";

  byId("field-tag")?.addEventListener("change", () => updateNode(path, "tag", val("field-tag")));
  byId("field-type")?.addEventListener("change", () => { updateNode(path, "type", val("field-type")); renderForm(); });
  byId("field-id")?.addEventListener("input", () => updateNode(path, "id", val("field-id")));
  byId("field-classname")?.addEventListener("input", () => updateNode(path, "className", val("field-classname")));
  byId("field-content")?.addEventListener("input", () => updateNode(path, "content", val("field-content")));
  byId("field-html")?.addEventListener("input", () => updateNode(path, "html", val("field-html")));
  byId("field-css")?.addEventListener("input", () => updateNode(path, "css", val("field-css")));

  byId("flex-grow")?.addEventListener("input", e => updateFlex(path, "grow", e.target.value));
  byId("flex-shrink")?.addEventListener("input", e => updateFlex(path, "shrink", e.target.value));
  byId("flex-basis")?.addEventListener("input", e => updateFlex(path, "basis", e.target.value));
  byId("flex-order")?.addEventListener("input", e => updateFlex(path, "order", e.target.value));
  byId("flex-align")?.addEventListener("input", e => updateFlex(path, "alignSelf", e.target.value));

  byId("grid-column")?.addEventListener("input", e => updateGrid(path, "column", e.target.value));
  byId("grid-row")?.addEventListener("input", e => updateGrid(path, "row", e.target.value));
  byId("grid-area")?.addEventListener("input", e => updateGrid(path, "area", e.target.value));
  byId("grid-justify")?.addEventListener("input", e => updateGrid(path, "justifySelf", e.target.value));
  byId("grid-align")?.addEventListener("input", e => updateGrid(path, "alignSelf", e.target.value));

  byId("add-style")?.addEventListener("click", () => addStyle(path));
  byId("add-attr")?.addEventListener("click", () => addAttr(path));
  byId("add-on")?.addEventListener("click", () => addOn(path));
  byId("add-child")?.addEventListener("click", () => addChild(path));

  document.querySelectorAll("[data-style-key]").forEach(inp => {
    const i = parseInt(inp.dataset.styleKey);
    inp.addEventListener("input", e => updateStyle(path, i, "key", e.target.value));
  });
  document.querySelectorAll("[data-style-val]").forEach(inp => {
    const i = parseInt(inp.dataset.styleVal);
    inp.addEventListener("input", e => updateStyle(path, i, "value", e.target.value));
  });
  document.querySelectorAll("[data-remove-style]").forEach(btn => {
    btn.addEventListener("click", () => removeStyle(path, parseInt(btn.dataset.removeStyle)));
  });

  document.querySelectorAll("[data-attr-key]").forEach(inp => {
    const i = parseInt(inp.dataset.attrKey);
    inp.addEventListener("input", e => updateAttr(path, i, "key", e.target.value));
  });
  document.querySelectorAll("[data-attr-val]").forEach(inp => {
    const i = parseInt(inp.dataset.attrVal);
    inp.addEventListener("input", e => updateAttr(path, i, "value", e.target.value));
  });
  document.querySelectorAll("[data-remove-attr]").forEach(btn => {
    btn.addEventListener("click", () => removeAttr(path, parseInt(btn.dataset.removeAttr)));
  });

  document.querySelectorAll("[data-on-key]").forEach(inp => {
    const i = parseInt(inp.dataset.onKey);
    inp.addEventListener("input", e => updateOn(path, i, "key", e.target.value));
  });
  document.querySelectorAll("[data-on-val]").forEach(inp => {
    const i = parseInt(inp.dataset.onVal);
    inp.addEventListener("input", e => updateOn(path, i, "value", e.target.value));
  });
  document.querySelectorAll("[data-remove-on]").forEach(btn => {
    btn.addEventListener("click", () => removeOn(path, parseInt(btn.dataset.removeOn)));
  });

  document.querySelectorAll("[data-edit-child]").forEach(btn => {
    btn.addEventListener("click", () => selectChild(parseInt(btn.dataset.editChild)));
  });
  document.querySelectorAll("[data-remove-child]").forEach(btn => {
    btn.addEventListener("click", () => removeChild(path, parseInt(btn.dataset.removeChild)));
  });
}

function escapeHtml(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}
function objToArr(obj) {
  if (!obj || typeof obj !== "object") return [];
  return Object.entries(obj).map(([key, value]) => ({ key, value }));
}

function stateFromSchema(schema) {
  const node = defaultNode();
  if (schema.tag && schema.tag !== "div") node.tag = schema.tag;
  if (schema.type) node.type = schema.type;
  if (schema.id) node.id = schema.id;
  if (schema.className) node.className = schema.className;
  if (schema.content) node.content = schema.content;
  if (schema.html) node.html = schema.html;
  if (schema.css) node.css = schema.css;
  if (schema.styles) node.styles = objToArr(schema.styles);
  if (schema.attr) node.attr = objToArr(schema.attr);
  if (schema.on) node.on = objToArr(schema.on);
  if (schema.flex) {
    for (const k of ["grow", "shrink", "basis", "order", "alignSelf"]) {
      if (schema.flex[k] != null) node.flex[k] = String(schema.flex[k]);
    }
  }
  if (schema.grid) {
    for (const k of ["column", "row", "area", "justifySelf", "alignSelf"]) {
      if (schema.grid[k] != null) node.grid[k] = String(schema.grid[k]);
    }
  }
  if (schema.children) {
    node.children = schema.children.map(c => typeof c === "string" ? stateFromSchema({ html: c }) : stateFromSchema(c));
  }
  return node;
}

function applyTemplate(index) {
  const tpl = templates[index];
  if (!tpl) return;
  const schema = tpl.build();
  state.root = stateFromSchema(schema);
  state.path = [];
  renderForm();
  schedulePreview();
  renderJSON();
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
    if (val !== "") applyTemplate(parseInt(val));
    e.target.value = "";
  });
  document.getElementById("btn-reset")?.addEventListener("click", resetAll);
  document.getElementById("btn-refresh")?.addEventListener("click", renderPreview);
  document.getElementById("btn-copy")?.addEventListener("click", copyJSON);
  document.getElementById("btn-download")?.addEventListener("click", downloadJSON);
  document.getElementById("btn-code")?.addEventListener("click", generateCode);
  document.getElementById("btn-page")?.addEventListener("click", generatePage);

  renderForm();
  renderPreview();
  renderJSON();
}

export function destroy() {
  state = { root: defaultNode(), path: [] };
  previewTimer = null;
  initialStyleCount = null;
  initialized = false;
  const root = document.getElementById("schema-generator");
  if (root) root.innerHTML = "";
}
