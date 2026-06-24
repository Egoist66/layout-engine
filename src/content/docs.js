export function getDocsHTML() {
  return `
<h1>📖 Документация LayoutEngine</h1>

<section>
  <h2>Обзор</h2>
  <p>LayoutEngine — это сборщик DOM-разметки без зависимостей. Вы описываете интерфейс в виде простого JavaScript-объекта (<strong>схемы</strong>), а движок строит DOM-дерево, подключает стили и навешивает события — одним вызовом.</p>
</section>

<section>
  <h2>Схема (<code>LayoutNode</code>) — справочник</h2>
  <p>Каждый узел дерева — это обычный объект со следующими необязательными свойствами:</p>

  <table>
    <tr><th>Свойство</th><th>Тип</th><th>Описание</th></tr>
    <tr>
      <td><code>tag</code></td>
      <td><code>string</code></td>
      <td>HTML-тег (по умолчанию <code>"div"</code>)</td>
    </tr>
    <tr>
      <td><code>type</code></td>
      <td><code>"flex" | "grid"</code></td>
      <td>Устанавливает <code>display: flex</code> или <code>display: grid</code></td>
    </tr>
    <tr>
      <td><code>content</code></td>
      <td><code>string</code></td>
      <td>Текстовое содержимое (<code>textContent</code>). Игнорируется, если есть <code>children</code>.</td>
    </tr>
    <tr>
      <td><code>html</code></td>
      <td><code>string</code></td>
      <td>Сырой HTML (<code>innerHTML</code>). Проходит через XSS-санитайзер.</td>
    </tr>
    <tr>
      <td><code>styles</code></td>
      <td><code>object</code></td>
      <td>Inline-стили в camelCase, например <code>{ backgroundColor: "#000", gap: "20px" }</code></td>
    </tr>
    <tr>
      <td><code>css</code></td>
      <td><code>string</code></td>
      <td>Произвольный CSS, добавляется для каждого узла (анимации, @media, и т.д.)</td>
    </tr>
    <tr>
      <td><code>className</code></td>
      <td><code>string</code></td>
      <td>CSS-класс(ы) через пробел</td>
    </tr>
    <tr>
      <td><code>attr</code></td>
      <td><code>object</code></td>
      <td>HTML-атрибуты, например <code>{ "data-role": "submit" }</code></td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td><code>string</code></td>
      <td>Уникальный ID. Даёт доступ через <code>engine.get(id)</code>, <code>engine.add()</code> и <code>engine.remove()</code></td>
    </tr>
    <tr>
      <td><code>on</code></td>
      <td><code>object</code></td>
      <td>Обработчики событий, например <code>{ click: () => alert("hi"), mouseenter: fn }</code></td>
    </tr>
     <tr>
      <td><code>flex</code></td>
      <td><code>object</code></td>
      <td>Flex-растяжение потомка: <code>{ grow, shrink, basis }</code></td>
    </tr>
    <tr>
      <td><code>grid</code></td>
      <td><code>object</code></td>
      <td>Grid-размещение потомка: <code>{ column, row }</code></td>
    </tr>
    <tr>
      <td><code>children</code></td>
      <td><code>array</code></td>
      <td>Вложенные узлы <code>LayoutNode</code> или строки с HTML</td>
    </tr>
  </table>
</section>

<section>
  <h2>Быстрый старт</h2>
  <pre class="code-block"><span class="kw">import</span> { LayoutEngine } <span class="kw">from</span> <span class="str">"./src/lib/LayoutEngine.js"</span>;

<span class="kw">new</span> LayoutEngine(<span class="str">"#app"</span>, {
  tag: <span class="str">"section"</span>,
  type: <span class="str">"flex"</span>,
  styles: { gap: <span class="str">"20px"</span>, padding: <span class="str">"32px"</span> },
  children: [
    { tag: <span class="str">"h1"</span>, content: <span class="str">"Заголовок"</span> },
    { tag: <span class="str">"p"</span>, content: <span class="str">"Текст"</span>, className: <span class="str">"description"</span> },
  ],
});</pre>
  <p>Этот код создаёт flex-контейнер с <code>&lt;h1&gt;</code> и <code>&lt;p&gt;</code> внутри элемента <code>#app</code>.</p>
</section>

<section>
  <h2>Генератор схем</h2>
  <p>Генератор схем (открывается по кнопке <strong>⚡</strong>) позволяет визуально собирать схему разметки и экспортировать её.</p>

  <h3>Как это работает</h3>
  <ol>
    <li><strong>Редактор узлов</strong> (левая панель) — настройка текущего узла: тег, тип отображения, содержимое, стили, flex/grid-свойства, CSS, атрибуты, события и дети.</li>
    <li><strong>Breadcrumb (хлебные крошки)</strong> — показывает ваше положение в дереве. Нажмите на любой элемент, чтобы подняться наверх.</li>
    <li><strong>Дети</strong> — каждый ребёнок отображается в виде карточки. Нажмите <strong>Править</strong> чтобы перейти к редактированию этого узла, <strong>✕</strong> чтобы удалить, <strong>+ Добавить ребёнка</strong> чтобы создать новый.</li>
  </ol>

  <h3>Реактивное состояние</h3>
  <p>Генератор использует встроенный модуль <code>reactive.js</code> — Proxy-based реактивный store с режимом глубокого отслеживания (<code>deep: true</code>). Любое изменение узла в дереве автоматически запускает обновление предпросмотра и JSON-вывода. Смена пути в дереве (навигация) автоматически перерисовывает форму редактора.</p>

  <h3>Архитектура сервисов</h3>
  <p>Логика генератора разделена на независимые сервисы:</p>
  <table>
    <tr><th>Сервис</th><th>Назначение</th></tr>
    <tr><td><code>services/node.js</code></td><td>Операции с узлами дерева: создание, обновление полей, добавление/удаление стилей, атрибутов, событий, детей</td></tr>
    <tr><td><code>services/schema.js</code></td><td>Конвертация между форматом узла и финальной схемой LayoutEngine, превью-обработка событий, экранирование HTML</td></tr>
    <tr><td><code>services/preview.js</code></td><td>Рендер live-превью через LayoutEngine с авто-очисткой старых стилей</td></tr>
    <tr><td><code>services/export.js</code></td><td>Генерация JSON/JS кода, копирование в буфер, скачивание файлов</td></tr>
  </table>

  <h3>Шаблоны</h3>
  <p>В заголовке редактора есть выпадающий список <strong>«— Шаблоны —»</strong> с готовыми схемами:</p>
  <ul>
    <li><strong>Hero — заголовок</strong> — центрированная секция с бейджем, h1, подзаголовком и кнопкой</li>
    <li><strong>Сетка карточек</strong> — grid 3×2 с заголовком и 6 карточками</li>
    <li><strong>Профиль</strong> — карточка пользователя с аватаром, именем и bio</li>
    <li><strong>Тарифы</strong> — три колонки цен (Базовый / Про / Премиум)</li>
    <li><strong>Навигация + Hero</strong> — шапка с меню и Hero-секция под ней</li>
  </ul>
  <p>После выбора шаблона вы можете редактировать любой узел, менять стили, добавлять/удалять детей — всё как при создании с нуля.</p>

  <h3>Предпросмотр</h3>
  <p>Правая панель показывает live-превью вашей схемы, отрисованное через LayoutEngine. Обновляется автоматически с задержкой 300мс.</p>

  <h3>Экспорт</h3>
  <p>Панель экспорта — скрываемая. Нажмите на заголовок <strong>«▼ Экспорт»</strong> чтобы скрыть или показать кнопки и JSON-вывод. При скрытии предпросмотр расширяется на всё доступное место.</p>
  <table>
    <tr><th>Кнопка</th><th>Действие</th></tr>
    <tr><td><strong>Копировать JSON</strong></td><td>Копирует сырой JSON схемы в буфер обмена</td></tr>
    <tr><td><strong>Скачать JSON</strong></td><td>Скачивает схему как <code>layout-schema.json</code></td></tr>
    <tr><td><strong>Копировать JS код</strong></td><td>Копирует готовый JS-файл с импортом LayoutEngine и созданием страницы</td></tr>
    <tr><td><strong>Скачать страницу</strong></td><td>Скачивает готовый самодостаточный <code>index.html</code> со встроенной схемой</td></tr>
  </table>

  <h3>События в генераторе</h3>
  <p>В генераторе обработчики событий вводятся как строки (например, <code>alert("нажали")</code>). При предпросмотре они преобразуются в настоящие функции через <code>new Function("event", code)</code>. При экспорте в JSON они остаются строками. При экспорте JS кода или страницы они встраиваются в объект схемы — их нужно будет вручную преобразовать в функции.</p>
</section>

<section>
  <h2>Система тем</h2>
  <p>Приложение использует CSS-переменные для тёмной и светлой темы.</p>

  <h3>Как это работает</h3>
  <ul>
    <li><strong>Тёмная тема</strong> — включена по умолчанию, задаётся через <code>:root</code>.</li>
    <li><strong>Светлая тема</strong> — активируется установкой <code>data-theme="light"</code> на <code>&lt;html&gt;</code>, что переопределяет переменные.</li>
    <li>Кнопка переключения меняет тему и сохраняет выбор в <code>localStorage</code>.</li>
    <li>Класс <code>.theme-transition</code> временно добавляется для плавной анимации цветов.</li>
    <li>Тема применяется ко всему приложению: главная страница, генератор схем и документация — все элементы переключаются синхронно.</li>
  </ul>

  <h3>Ключевые переменные</h3>
  <table>
    <tr><th>Переменная</th><th>Тёмная</th><th>Светлая</th><th>Назначение</th></tr>
    <tr><td><code>--bg</code></td><td><code>#0a0a0f</code></td><td><code>#f2f2f7</code></td><td>Фон страницы</td></tr>
    <tr><td><code>--surface</code></td><td><code>#12121a</code></td><td><code>#ffffff</code></td><td>Фон панелей</td></tr>
    <tr><td><code>--text</code></td><td><code>#e4e4e7</code></td><td><code>#1c1c2e</code></td><td>Основной текст</td></tr>
    <tr><td><code>--primary</code></td><td><code>#7c3aed</code></td><td><code>#7c3aed</code></td><td>Акцентный цвет (фиолетовый)</td></tr>
    <tr><td><code>--border</code></td><td><code>#1e1e2e</code></td><td><code>#d1d1d9</code></td><td>Цвет границ</td></tr>
    <tr><td><code>--hero-gradient</code></td><td><code>a78bfa → 60a5fa → 34d399</code></td><td><code>7c3aed → 2563eb → 059669</code></td><td>Градиент заголовка Hero</td></tr>
  </table>
</section>

<section>
  <h2>API — методы</h2>

  <h3><code>new LayoutEngine(container, schema)</code></h3>
  <p>Создаёт новый экземпляр движка. <code>container</code> — CSS-селектор или DOM-элемент. <code>schema</code> — объект <code>LayoutNode</code>.</p>

  <h3><code>engine.get(id)</code></h3>
  <p>Возвращает DOM-элемент по <code>id</code> или <code>null</code>.</p>

  <h3><code>engine.all()</code></h3>
  <p>Возвращает <code>Map&lt;string, HTMLElement&gt;</code> всех зарегистрированных узлов.</p>

  <h3><code>engine.add(parentId, schema)</code></h3>
  <p>Динамически добавляет дочерний узел к существующему элементу по <code>id</code>.</p>

  <h3><code>engine.remove(id)</code></h3>
  <p>Удаляет элемент по <code>id</code>. Возвращает <code>true</code> при успехе, <code>false</code> если не найден.</p>
</section>

<section>
  <h2>Структура проекта</h2>
  <pre class="code-block">index.html                    ← Точка входа (только HTML + подключение main.js)
src/
  main.js                      ← Главный модуль: бутстрап, модалки, тема
  lib/
    LayoutEngine.js            ← Ядро движка
    reactive.js                ← Реактивный store (Proxy-based, deep mode)
  services/
    node.js                    ← Операции с узлами дерева
    schema.js                  ← Конвертация node ↔ schema
    preview.js                 ← Превью-рендер через LayoutEngine
    export.js                  ← Генерация JSON/JS, буфер обмена, скачивание
  pages/
    home.js                    ← Схема демо-страницы (с reactive-счётчиком)
  tools/
    generator.js               ← Оркестратор генератора: store, подписки, UI
  styles/
    theme.css                  ← Все стили с CSS-переменными тем
  content/
    docs.js                    ← Эта документация
    templates.js               ← Шаблоны для генератора</pre>
</section>

<section>
  <h2>Поддержка браузеров</h2>
  <p>LayoutEngine использует нативные ES-модули и современные DOM API. Требуется актуальная версия Chrome, Firefox, Safari или Edge. Полифиллы не нужны.</p>
</section>
`;
}
