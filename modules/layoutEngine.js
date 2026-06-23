/**
 * @typedef {Object} LayoutNode
 * @property {string}           [tag='div']     - HTML-тег
 * @property {'flex'|'grid'}    [type]          - display: flex | grid
 * @property {string}           [content]       - текстовое содержимое (textContent)
 * @property {string}           [html]          - HTML-содержимое (innerHTML)
 * @property {Object<string,string|number>} [styles] - инлайн-стили
 * @property {string}           [css]           - произвольный CSS (в <head>)
 * @property {string}           [className]     - CSS-класс(ы) через пробел
 * @property {Object<string,string>} [attr]     - HTML-атрибуты
 * @property {(LayoutNode|string)[]} [children] - вложенные узлы или сырой HTML
 * @property {string}           [id]            - уникальный ID для get/add/remove
 * @property {Object<string,Function>} [on]     - события: { click: fn, mouseenter: fn, ... }
 * @property {Object}           [flex]          - flex-ребёнок: {grow,shrink,basis,order,alignSelf}
 * @property {Object}           [grid]          - grid-ребёнок: {column,row,area,justifySelf,alignSelf}
 */

/**
 * LayoutEngine — декларативный builder DOM-разметки с Flex/Grid.
 *
 * Любая глубина вложенности, события, кастомный CSS, XSS-защита.
 *
 * @example
 * const layout = new LayoutEngine('#app', {
 *   css: `.btn { background: hotpink; }`,
 *   type: 'flex',
 *   styles: { gap: '20px', padding: '40px' },
 *   children: [
 *     {
 *       id: 'title', tag: 'h1',
 *       content: 'Hello',
 *       on: { click: () => alert('click!') },
 *     },
 *     {
 *       className: 'btn', content: 'Button',
 *       attr: { 'data-role': 'submit' },
 *     },
 *     {
 *       html: '<i>raw</i> HTML',
 *       children: [
 *         { tag: 'span', content: 'and schema too' },
 *         '<div>or raw string child</div>',
 *       ],
 *     },
 *   ],
 * });
 *
 * // Runtime:
 * layout.get('title')           // → HTMLElement
 * layout.add('title', { tag: 'p', content: 'new child' })
 * layout.remove('title')        // → true/false
 * layout.all()                  // → Map<id, HTMLElement>
 */
export class LayoutEngine {
  #container;
  #nodes = new Map();
  #root = null;

  /**
   * @param {string|HTMLElement} container  - селектор '#app' или DOM-элемент
   * @param {LayoutNode}         schema     - корневой узел разметки
   */
  constructor(container, schema = {}) {
    this.#container =
      typeof container === "string"
        ? document.querySelector(container)
        : container;
    if (!this.#container) {
      throw new Error("LayoutEngine: container not found");
    }

    const { css, ...tree } = schema;

    if (css) {
      const style = document.createElement("style");
      style.textContent = css;
      style.id = crypto.randomUUID();
      document.head.append(style);
    }

    if (Object.keys(tree).length > 0) {
      this.#container.innerHTML = "";
      this.#nodes.clear();
      this.#root = this.#build(tree);
      this.#container.append(this.#root);
    }
  }

  #sanitize(html) {
    const d = document.createElement("div");
    d.innerHTML = html;
    for (const el of d.querySelectorAll("*")) {
      for (const attr of Array.from(el.attributes)) {
        if (attr.name.startsWith("on")) el.removeAttribute(attr.name);
      }
    }
    const scripts = d.querySelectorAll("script");
    for (const s of scripts) s.remove();
    return d.innerHTML;
  }

  #build(schema) {
    const {
      tag = "div",
      type,
      content,
      html,
      styles = {},
      children,
      attr = {},
      id,
      flex,
      grid,
    } = schema;

    const el = document.createElement(tag);

    if (id) {
      el.dataset.id = id;
      this.#nodes.set(id, el);
    }

    for (const [k, v] of Object.entries(attr)) {
      el.setAttribute(k, v);
    }

    if (schema.className) {
      el.classList.add(...String(schema.className).split(" ").filter(Boolean));
    }

    if (schema.css) {
      const style = document.createElement("style");
      style.id = "injected-style";
      style.textContent = schema.css;
      document.head.append(style);
    }

    if (type === "flex" || type === "grid") {
      el.style.display = type;
    }

    for (const [k, v] of Object.entries(styles)) {
      el.style[k] = v;
    }

    if (html) {
      el.innerHTML = this.#sanitize(html);
    } else if (content && !children?.length) {
      el.textContent = content;
    }

    if (children) {
      const frag = document.createDocumentFragment();
      for (const child of children) {
        if (typeof child === "string") {
          const tmp = document.createElement("div");
          tmp.innerHTML = this.#sanitize(child);
          frag.append(...tmp.childNodes);
        } else {
          frag.append(this.#build(child));
        }
      }
      el.append(frag);
    }

    if (schema.on) {
      for (const [event, handler] of Object.entries(schema.on)) {
        el.addEventListener(event, handler);
      }
    }

    if (flex) {
      const map = {
        grow: "flex-grow",
        shrink: "flex-shrink",
        basis: "flex-basis",
        order: "order",
        alignSelf: "align-self",
      };
      for (const [k, v] of Object.entries(flex)) {
        if (map[k]) el.style[map[k]] = v;
      }
    }

    if (grid) {
      const map = {
        column: "grid-column",
        row: "grid-row",
        area: "grid-area",
        justifySelf: "justify-self",
        alignSelf: "align-self",
      };
      for (const [k, v] of Object.entries(grid)) {
        if (map[k]) el.style[map[k]] = v;
      }
    }

    return el;
  }

  /** @returns {HTMLElement|null} элемент по id */
  get(id) {
    return this.#nodes.get(id) ?? null;
  }

  /** @returns {Map<string, HTMLElement>} все узлы с id */
  all() {
    return new Map(this.#nodes);
  }

  /**
   * динамически добавить ребёнка в существующий узел
   * @param {string}      parentId
   * @param {LayoutNode}  schema
   */
  add(parentId, schema) {
    const parent = this.#nodes.get(parentId);
    if (!parent) {
      throw new Error(`LayoutEngine: parent "${parentId}" not found`);
    }
    const child = this.#build(schema);
    parent.append(child);
    return child;
  }

  /** удалить узел по id */
  remove(id) {
    const el = this.#nodes.get(id);
    if (!el) return false;
    el.remove();
    this.#nodes.delete(id);
    return true;
  }
}
