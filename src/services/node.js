export function defaultNode() {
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

export function getNode(root, path) {
  let node = root;
  for (const idx of path) {
    if (node.children && node.children[idx]) {
      node = node.children[idx];
    } else return null;
  }
  return node;
}

export function updateNode(node, key, value) {
  node[key] = value;
}

export function updateStyle(node, index, key, value) {
  if (!node.styles[index]) node.styles[index] = { key: "", value: "" };
  node.styles[index][key] = value;
}

export function addStyle(node) {
  node.styles.push({ key: "", value: "" });
}

export function removeStyle(node, index) {
  node.styles.splice(index, 1);
}

export function updateAttr(node, index, key, value) {
  if (!node.attr[index]) node.attr[index] = { key: "", value: "" };
  node.attr[index][key] = value;
}

export function addAttr(node) {
  node.attr.push({ key: "", value: "" });
}

export function removeAttr(node, index) {
  node.attr.splice(index, 1);
}

export function updateOn(node, index, key, value) {
  if (!node.on[index]) node.on[index] = { key: "", value: "" };
  node.on[index][key] = value;
}

export function addOn(node) {
  node.on.push({ key: "", value: "" });
}

export function removeOn(node, index) {
  node.on.splice(index, 1);
}

export function addChild(node, child) {
  node.children.push(child);
}

export function removeChildAt(node, index) {
  node.children.splice(index, 1);
}

export function updateFlex(node, key, value) {
  node.flex[key] = value;
}

export function updateGrid(node, key, value) {
  node.grid[key] = value;
}
