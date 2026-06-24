export const templates = [
  {
    name: "Hero — заголовок",
    desc: "Центрированная секция с бейджем, заголовком, подзаголовком и кнопкой",
    build: () => ({
      tag: "section",
      type: "flex",
      styles: {
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "20px",
        textAlign: "center",
        padding: "80px 24px",
        minHeight: "60vh",
      },
      children: [
        {
          tag: "span",
          className: "badge",
          content: "Новая возможность",
        },
        {
          tag: "h1",
          content: "Заголовок",
          styles: { fontSize: "clamp(2rem, 6vw, 4rem)", fontWeight: "800", lineHeight: "1.1" },
        },
        {
          tag: "p",
          content: "Описание продукта или сервиса. Расскажите, чем вы занимаетесь и почему это важно.",
          styles: { fontSize: "1.15rem", color: "var(--text-secondary)", maxWidth: "560px" },
        },
        {
          tag: "button",
          className: "hero-cta",
          content: "Начать →",
          styles: { marginTop: "8px" },
        },
      ],
    }),
  },
  {
    name: "Сетка карточек",
    desc: "Grid-сетка 3×2 с заголовком и карточками",
    build: () => ({
      tag: "section",
      styles: {
        display: "flex",
        flexDirection: "column",
        gap: "40px",
        padding: "60px 24px",
      },
      children: [
        {
          tag: "div",
          styles: { textAlign: "center" },
          children: [
            { tag: "h2", content: "Наши возможности", styles: { fontSize: "2rem", fontWeight: "700" } },
            { tag: "p", content: "Что мы предлагаем", styles: { color: "var(--text-secondary)", marginTop: "8px" } },
          ],
        },
        {
          type: "grid",
          styles: {
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "20px",
          },
          children: [
            { className: "card", html: '<div class="card-icon">🚀</div><div class="card-title">Быстро</div><div class="card-desc">Работает мгновенно, без задержек и тормозов.</div>' },
            { className: "card", html: '<div class="card-icon">🎨</div><div class="card-title">Красиво</div><div class="card-desc">Современный дизайн, который нравится пользователям.</div>' },
            { className: "card", html: '<div class="card-icon">🔒</div><div class="card-title">Безопасно</div><div class="card-desc">Ваши данные под надёжной защитой.</div>' },
            { className: "card", html: '<div class="card-icon">📱</div><div class="card-title">Адаптивно</div><div class="card-desc">Работает на любых устройствах и экранах.</div>' },
            { className: "card", html: '<div class="card-icon">🔧</div><div class="card-title">Гибко</div><div class="card-desc">Настраивается под любые задачи и требования.</div>' },
            { className: "card", html: '<div class="card-icon">💬</div><div class="card-title">Поддержка</div><div class="card-desc">Мы всегда рядом и готовы помочь.</div>' },
          ],
        },
      ],
    }),
  },
  {
    name: "Профиль",
    desc: "Карточка профиля с аватаром, bio и контактами",
    build: () => ({
      tag: "div",
      type: "flex",
      styles: {
        justifyContent: "center",
        alignItems: "center",
        padding: "60px 24px",
      },
      children: [
        {
          className: "counter",
          styles: {
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
            padding: "40px",
            maxWidth: "340px",
            width: "100%",
          },
          children: [
            {
              tag: "div",
              styles: {
                width: "96px", height: "96px", borderRadius: "50%",
                background: "linear-gradient(135deg, #7c3aed, #3b82f6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "2.5rem", color: "#fff",
              },
              content: "👤",
            },
            { tag: "h3", content: "Имя Фамилия", styles: { fontSize: "1.3rem", fontWeight: "700" } },
            { tag: "p", content: "Fullstack разработчик. Создаю удобные и красивые интерфейсы.", styles: { color: "var(--text-secondary)", textAlign: "center", fontSize: ".9rem" } },
            { tag: "div", content: "📧 user@example.com · 📍 Москва", styles: { color: "var(--text-muted)", fontSize: ".85rem" } },
          ],
        },
      ],
    }),
  },
  {
    name: "Тарифы",
    desc: "Три колонки с ценами: Базовый, Про, Премиум",
    build: () => ({
      tag: "section",
      styles: {
        display: "flex",
        flexDirection: "column",
        gap: "32px",
        padding: "60px 24px",
      },
      children: [
        {
          tag: "div",
          styles: { textAlign: "center" },
          children: [
            { tag: "h2", content: "Выберите тариф", styles: { fontSize: "2rem", fontWeight: "700" } },
            { tag: "p", content: "Подходящий план для любых задач", styles: { color: "var(--text-secondary)", marginTop: "8px" } },
          ],
        },
        {
          type: "grid",
          styles: {
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "20px",
            maxWidth: "900px",
            margin: "0 auto",
            width: "100%",
          },
          children: [
            {
              className: "card",
              styles: { textAlign: "center", display: "flex", flexDirection: "column", gap: "12px", padding: "32px 24px" },
              children: [
                { tag: "h3", content: "Базовый", styles: { fontSize: "1.2rem", fontWeight: "600" } },
                { tag: "div", content: "0 ₽", styles: { fontSize: "2.5rem", fontWeight: "800", color: "var(--primary)" } },
                { tag: "p", content: "1 проект\n1 ГБ хранилища\nБазовая поддержка", styles: { color: "var(--text-secondary)", fontSize: ".9rem", lineHeight: "1.8", whiteSpace: "pre-line" } },
              ],
            },
            {
              className: "card",
              styles: { textAlign: "center", display: "flex", flexDirection: "column", gap: "12px", padding: "32px 24px", borderColor: "var(--primary)" },
              children: [
                { tag: "h3", content: "Про", styles: { fontSize: "1.2rem", fontWeight: "600" } },
                { tag: "div", content: "990 ₽", styles: { fontSize: "2.5rem", fontWeight: "800", color: "var(--primary)" } },
                { tag: "p", content: "10 проектов\n50 ГБ хранилища\nПриоритетная поддержка", styles: { color: "var(--text-secondary)", fontSize: ".9rem", lineHeight: "1.8", whiteSpace: "pre-line" } },
              ],
            },
            {
              className: "card",
              styles: { textAlign: "center", display: "flex", flexDirection: "column", gap: "12px", padding: "32px 24px" },
              children: [
                { tag: "h3", content: "Премиум", styles: { fontSize: "1.2rem", fontWeight: "600" } },
                { tag: "div", content: "2990 ₽", styles: { fontSize: "2.5rem", fontWeight: "800", color: "var(--primary)" } },
                { tag: "p", content: "∞ проектов\n500 ГБ хранилища\nVIP поддержка 24/7", styles: { color: "var(--text-secondary)", fontSize: ".9rem", lineHeight: "1.8", whiteSpace: "pre-line" } },
              ],
            },
          ],
        },
      ],
    }),
  },
  {
    name: "Навигация + Hero",
    desc: "Шапка с навигацией и Hero-секция под ней",
    build: () => ({
      tag: "div",
      children: [
        {
          tag: "header",
          type: "flex",
          styles: {
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 24px",
            borderBottom: "1px solid var(--border)",
          },
          children: [
            { tag: "div", content: "Логотип", styles: { fontWeight: "700", fontSize: "1.2rem" } },
            {
              tag: "nav",
              type: "flex",
              styles: { gap: "20px" },
              children: [
                { tag: "a", content: "Главная", attr: { href: "#" }, styles: { color: "var(--text)", textDecoration: "none", fontSize: ".9rem" } },
                { tag: "a", content: "О нас", attr: { href: "#" }, styles: { color: "var(--text-secondary)", textDecoration: "none", fontSize: ".9rem" } },
                { tag: "a", content: "Контакты", attr: { href: "#" }, styles: { color: "var(--text-secondary)", textDecoration: "none", fontSize: ".9rem" } },
              ],
            },
          ],
        },
        {
          tag: "section",
          type: "flex",
          styles: {
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "20px",
            textAlign: "center",
            padding: "100px 24px",
            minHeight: "50vh",
          },
          children: [
            { tag: "h1", content: "Добро пожаловать", styles: { fontSize: "clamp(2rem, 6vw, 4rem)", fontWeight: "800" } },
            { tag: "p", content: "Создавайте красивые интерфейсы с помощью LayoutEngine", styles: { fontSize: "1.15rem", color: "var(--text-secondary)", maxWidth: "560px" } },
            { tag: "button", className: "hero-cta", content: "Узнать больше →" },
          ],
        },
      ],
    }),
  },
];
