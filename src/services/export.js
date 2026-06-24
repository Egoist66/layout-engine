export function renderJSON(el, schema) {
  if (!el) return;
  try {
    el.textContent = JSON.stringify(schema, null, 2);
  } catch (e) {
    el.textContent = "Ошибка: " + e.message;
  }
}

export function copyToClipboard(text) {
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

export function copyJSON(schema) {
  copyToClipboard(JSON.stringify(schema, null, 2));
}

export function generateJSCode(schema) {
  const json = JSON.stringify(schema, null, 2);
  return `import { LayoutEngine } from "./src/lib/LayoutEngine.js";

const schema = ${json};

new LayoutEngine("#app", schema);
`;
}

export function generatePageHTML(schema) {
  const json = JSON.stringify(schema, null, 2);
  return `<!doctype html>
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
}

export function downloadJSON(schema) {
  downloadFile(JSON.stringify(schema, null, 2), "layout-schema.json", "application/json");
}

export function downloadPage(html) {
  downloadFile(html, "index.html", "text/html");
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
