import { defaultNode } from "./node.js";

export function arrayToObj(arr) {
  if (!arr || !arr.length) return {};
  const obj = {};
  for (const item of arr) {
    if (item.key && item.key.trim()) {
      obj[item.key.trim()] = item.value;
    }
  }
  return obj;
}

export function objFilter(obj) {
  if (!obj) return {};
  const res = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== "" && v != null) res[k] = v;
  }
  return res;
}

export function objToArr(obj) {
  if (!obj || typeof obj !== "object") return [];
  return Object.entries(obj).map(([key, value]) => ({ key, value }));
}

export function nodeToSchema(node) {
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

export function stateFromSchema(schema) {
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

export function schemaForPreview(schema) {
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

export function escapeHtml(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}
