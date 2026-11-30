/* OM SPACE App — одно приложение (версия: файл VERSION). С v0.1.5 App и Хаб объединены: работа + база в одном меню,
   дизайн Хаба, переключатели языка и пользователя в шапке. Разделы базы рисует hub.js (window.OMHub). Без сборки. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem("oms_" + k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("oms_" + k, v); } catch (e) {} },
  };
  var S = {
    boot: null, clients: [], today: "", user: store.get("user", ""), lang: store.get("lang", "uk"),
    scope: store.get("scope", "mine"), filters: { q: "", country: "", category: "", stage: "", prospect: "", base: "" },
    pathStage: "followup", tasks: null, tscope: store.get("tscope", ""), tcol: "sprint", tplLang: "pl", tplStage: "", tplClient: null, chat: [], chatClient: null, busy: false, showNodate: false,
  };
  function t(k, vars) {
    var s = (I18N[S.lang] || {})[k] || I18N.en[k] || I18N.uk[k] || k;
    if (vars) Object.keys(vars).forEach(function (n) { s = s.replace("{" + n + "}", vars[n]); });
    return s;
  }
  // «1 розбіжність / 2 розбіжності / 5 розбіжностей» (и так же ru/en/es/de)
  var PLUR = { uk: ["розбіжність", "розбіжності", "розбіжностей"], ru: ["расхождение", "расхождения", "расхождений"],
    en: ["mismatch", "mismatches", "mismatches"], es: ["diferencia", "diferencias", "diferencias"], de: ["Abweichung", "Abweichungen", "Abweichungen"] };
  function plural(n) {
    var f = PLUR[S.lang] || PLUR.en, a = Math.abs(n) % 100, b = a % 10;
    if (S.lang !== "uk" && S.lang !== "ru") return n === 1 ? f[0] : f[1];
    return a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b >= 2 && b <= 4 ? f[1] : f[2];
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function L(o) { return o ? (o[S.lang] || o.en || o.uk || "") : ""; }
  function stage(id) { return S.boot.stages.filter(function (s) { return s.id === id; })[0]; }
  function country(c) { var x = COUNTRY[c]; return x ? x.f + " " + (x[S.lang] || x.en) : esc(c || ""); }
  function category(c) { var x = CATEGORY[c]; return x ? (x[S.lang] || x.en) : esc(c || ""); }
  var ASSIGNEE = {
    "Юрий": { uk: "Юрій", ru: "Юрий", es: "Yuri", en: "Yuri", de: "Yuri" },
    "Маргарита": { uk: "Маргарита", ru: "Маргарита", es: "Margarita", en: "Margarita", de: "Margarita" },
    "Вита": { uk: "Віта", ru: "Вита", es: "Vita", en: "Vita", de: "Vita" },
    "Лев": { uk: "Лев", ru: "Лев", es: "Lev", en: "Lev", de: "Lev" },
    "Claude-чат": { uk: "Claude (чат)", ru: "Claude-чат", es: "Claude (chat)", en: "Claude (chat)", de: "Claude (Chat)" }
  };
  function assignee(a) { return ASSIGNEE[a] ? (ASSIGNEE[a][S.lang] || ASSIGNEE[a].en) : a; }
  function owners(o) { return (o || "").split(",").filter(Boolean).map(function (x) { return OWNER[x] ? (OWNER[x][S.lang] || OWNER[x].en) : x; }).join(", "); }
  function addDays(iso, n) { var d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function diffDays(a, b) { return Math.round((new Date(a + "T12:00:00") - new Date(b + "T12:00:00")) / 864e5); }
  function fmtDate(iso) { if (!iso) return "—"; var p = iso.slice(0, 10).split("-"); return p[2] + "." + p[1] + (p[0] !== S.today.slice(0, 4) ? "." + p[0] : ""); }
  function dueLabel(c) {
    var d = c.due && c.due.date; if (!d) return "";
    var n = diffDays(d, S.today);
    if (n < 0) return '<span class="pill red">' + t("late_by", { n: -n }) + "</span>";
    if (n === 0) return '<span class="pill gold">' + t("due_today") + "</span>";
    if (n === 1) return '<span class="pill blue">' + t("due_tomorrow") + "</span>";
    return '<span class="pill blue">' + fmtDate(d) + "</span>";
  }
  function prospectPill(p) { var cls = { hot: "red", warm: "gold", cold: "blue", closed: "" }[p] || ""; return p ? '<span class="pill ' + cls + '">' + t(p) + "</span>" : ""; }
  function todoLine(c) {
    var k = c.due && c.due.kind, st = stage(c.stage);
    if (k === "followup") return L(st.todo) + " · " + t("remind_n", { n: c.due.touch });
    if (k === "final") return t("final_msg");
    if (k === "firstreply") return t("first_reply");
    return L(st.todo);
  }
  function toast(msg) { var el = $("#toast"); el.textContent = msg; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 2200); }
  function api(path, body) {
    var opt = { headers: { "X-User": S.user || "margarita" } };
    if (body) { opt.method = "POST"; opt.headers["Content-Type"] = "application/json"; body.user = S.user; opt.body = JSON.stringify(body); }
    return fetch(path, opt).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { if (d && d.queued) setTimeout(function () { toast(nv("queued")); }, 1300); return d; });
  }
  function reload() { return api("/api/clients").then(function (d) { S.clients = d.clients; S.today = d.today; }); }
  function copyText(text) {
    var ok = function () { toast(t("copied")); };
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(ok, fallback);
    fallback();
    function fallback() { var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} ta.remove(); }
  }
  function visible(c) { return c.kind === "client" && (S.scope === "all" || c.mine); }
  function me() { return S.boot.people.filter(function (p) { return p.id === S.user; })[0]; }

  // ---------- каркас
  var ICON = {
    today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M8.5 15.5l2.5 2.5 4.5-5"/></svg>',
    clients: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.5 3.5 0 010 6.4M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/></svg>',
    path: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="9.5" y="4" width="5" height="11" rx="1.5"/><rect x="16" y="4" width="5" height="7" rx="1.5"/></svg>',
    templates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 016.5 3h11A2.5 2.5 0 0120 5.5v9a2.5 2.5 0 01-2.5 2.5H10l-5 4v-4.3A2.5 2.5 0 014 14.5z"/><path d="M8 8h8M8 12h5"/></svg>',
    assistant: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
  };
  ICON.tasks = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8.5l1.5 1.5L12 7.5M8 14.5l1.5 1.5 2.5-2.5M14.5 9h2.5M14.5 15h2.5"/></svg>';
  ICON.home = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>';
  ICON.sync = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 00-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0014.3 4.9L20 16M20 20v-4h-4"/></svg>';
  ICON.search = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  // v0.1.6: window.OM_WEB — онлайн-сборка для телефона (web/): только безопасные разделы, без клиентов и внутренней базы
  var WEB = !!window.OM_WEB;
  // v0.1.10: window.OM_CLOUD — полная версия за входом Google (Cloudflare Access): человек и разделы задаёт сервер по почте входа
  var CLOUD = !!window.OM_CLOUD;
  var TABS = WEB ? ["path", "templates"] : ["today", "clients", "path", "tasks", "templates", "assistant"];
  var WORK = ["home"].concat(TABS), BASE = WEB ? [] : ["overview", "core", "rules", "living", "journal", "models", "offers", "chats"];
  var GRAD = { home: ["#3b2a7a", "#8a6ad8"], today: ["#5a3a12", "#d0a253"], clients: ["#0d3570", "#2b8ae0"], path: ["#123f4a", "#2aa3b8"], tasks: ["#0b4f57", "#20a8a0"],
    templates: ["#5a1f3a", "#d0587a"], assistant: ["#3a1f6e", "#a06ae0"], sync: ["#16304f", "#4a7ab0"], search: ["#2a2350", "#6a5ab8"] };
  var NAVN = {
    home: { uk: "Головна", ru: "Главная", en: "Home", es: "Inicio", de: "Start" },
    overview: { uk: "Огляд", ru: "Обзор", en: "Overview", es: "Resumen", de: "Überblick" },
    core: { uk: "Ядро", ru: "Ядро", en: "Core", es: "Núcleo", de: "Kern" },
    rules: { uk: "Правила", ru: "Правила", en: "Rules", es: "Reglas", de: "Regeln" },
    living: { uk: "Питання Юрію", ru: "Вопросы Юрию", en: "Questions to Yuri", es: "Preguntas a Yuri", de: "Fragen an Yuri" },
    journal: { uk: "Журнал", ru: "Журнал", en: "Log", es: "Registro", de: "Protokoll" },
    models: { uk: "3D", ru: "3D", en: "3D", es: "3D", de: "3D" },
    offers: { uk: "Офери", ru: "Офферы", en: "Offers", es: "Ofertas", de: "Angebote" },
    chats: { uk: "Чати й агенти", ru: "Чаты и агенты", en: "Chats & agents", es: "Chats y agentes", de: "Chats & Agenten" },
    search: { uk: "Пошук", ru: "Поиск", en: "Search", es: "Buscar", de: "Suche" },
    g_work: { uk: "Робота", ru: "Работа", en: "Work", es: "Trabajo", de: "Arbeit" },
    g_base: { uk: "База знань", ru: "База знаний", en: "Knowledge base", es: "Base de conocimiento", de: "Wissensbasis" },
    ph: { uk: "Пошук: клієнт, правило, LOG, питання…", ru: "Поиск: клиент, правило, LOG, вопрос…", en: "Search: client, rule, LOG, question…", es: "Buscar: cliente, regla, LOG, pregunta…", de: "Suche: Kunde, Regel, LOG, Frage…" },
    home_sub: { uk: "Усе OM SPACE в одному місці — оберіть розділ.", ru: "Весь OM SPACE в одном месте — выберите раздел.", en: "All of OM SPACE in one place — pick a section.", es: "Todo OM SPACE en un solo lugar: elige una sección.", de: "Ganz OM SPACE an einem Ort — Bereich wählen." },
    due: { uk: "на сьогодні", ru: "на сегодня", en: "due today", es: "para hoy", de: "für heute" },
    act: { uk: "у роботі", ru: "в работе", en: "active", es: "activos", de: "aktiv" },
    stg: { uk: "етапів", ru: "этапов", en: "stages", es: "etapas", de: "Etappen" },
    tpl: { uk: "шаблонів", ru: "шаблонов", en: "templates", es: "plantillas", de: "Vorlagen" },
    ai: { uk: "питання по клієнтах", ru: "вопросы по клиентам", en: "ask about clients", es: "preguntas sobre clientes", de: "Fragen zu Kunden" },
    sprint: { uk: "monday · спринт", ru: "monday · спринт", en: "monday · sprint", es: "monday · sprint", de: "monday · Sprint" },
    found_c: { uk: "Клієнти", ru: "Клиенты", en: "Clients", es: "Clientes", de: "Kunden" },
    monday: { uk: "Дошка клієнтів у monday", ru: "Доска клиентов в monday", en: "Client board in monday", es: "Tablero de clientes en monday", de: "Kundenboard in monday" },
    refresh: { uk: "Оновити всі дані", ru: "Обновить все данные", en: "Refresh all data", es: "Actualizar todos los datos", de: "Alle Daten aktualisieren" },
    foot: { uk: "дані", ru: "данные", en: "data", es: "datos", de: "Daten" },
    v_rec: { uk: "запис, натисніть 🎙 ще раз, щоб закінчити", ru: "запись, нажмите 🎙 ещё раз, чтобы закончить", en: "recording, tap 🎙 again to stop", es: "grabando, pulse 🎙 otra vez para terminar", de: "Aufnahme, 🎙 erneut tippen zum Beenden" },
    v_busy: { uk: "Розпізнаю голос…", ru: "Распознаю голос…", en: "Transcribing…", es: "Transcribiendo…", de: "Wird erkannt…" },
    v_fail: { uk: "Голос не розпізнано — спробуйте ще раз", ru: "Голос не распознан — попробуйте ещё раз", en: "Could not recognise the voice — try again", es: "No se reconoció la voz — inténtelo de nuevo", de: "Sprache nicht erkannt — bitte erneut" },
    v_no: { uk: "Немає доступу до мікрофона — дозвольте його в браузері", ru: "Нет доступа к микрофону — разрешите его в браузере", en: "No microphone access — allow it in the browser", es: "Sin acceso al micrófono — permítalo en el navegador", de: "Kein Mikrofonzugriff — im Browser erlauben" },
    path_web: { uk: "Етапи роботи з клієнтом: що робити на кожному і які шаблони.", ru: "Этапы работы с клиентом: что делать на каждом и какие шаблоны.", en: "Client stages: what to do at each one and which templates to use.", es: "Etapas con el cliente: qué hacer en cada una y qué plantillas usar.", de: "Etappen mit dem Kunden: was jeweils zu tun ist und welche Vorlagen." },
    queued: { uk: "Збережено — з'явиться після оновлення (до 10 хв)", ru: "Сохранено — появится после обновления (до 10 мин)", en: "Saved — it will appear after the next update (up to 10 min)", es: "Guardado: aparecerá tras la próxima actualización (hasta 10 min)", de: "Gespeichert — erscheint nach dem nächsten Update (bis 10 Min.)" },
    more: { uk: "Ще", ru: "Ещё", en: "More", es: "Más", de: "Mehr" },
    logout: { uk: "Вийти", ru: "Выйти", en: "Sign out", es: "Cerrar sesión", de: "Abmelden" },
    web_note: { uk: "Онлайн-версія для телефона: етапи шляху й шаблони повідомлень. Клієнти, завдання й база знань — у робочій версії на Mac.", ru: "Онлайн-версия для телефона: этапы пути и шаблоны сообщений. Клиенты, задачи и база знаний — в рабочей версии на Mac.", en: "Online phone version: path stages and message templates. Clients, tasks and the knowledge base are in the work version on the Mac.", es: "Versión en línea para el móvil: etapas y plantillas de mensajes. Clientes, tareas y la base de conocimiento están en la versión de trabajo en el Mac.", de: "Online-Version fürs Handy: Etappen und Nachrichtenvorlagen. Kunden, Aufgaben und Wissensbasis sind in der Arbeitsversion auf dem Mac." }
  };
  function nv(k) { var x = NAVN[k]; return x ? (x[S.lang] || x.en) : t("tab_" + k); }
  function H() { return window.OMHub; }
  function setGrad(id) {
    var g = GRAD[id] || (H() && H().sec(id) && H().sec(id).a) || GRAD.home;
    document.documentElement.style.setProperty("--g1", g[0]); document.documentElement.style.setProperty("--g2", g[1]);
  }
  function hubIc(id) { var s = H() && H().sec(id); return s ? "<b>" + s.ic + "</b>" : ""; }
  function dueN() { return S.clients.filter(function (c) { return visible(c) && c.due.date && c.due.date <= S.today; }).length; }
  function navItem(id, view, badge) {
    return '<a class="nav' + (view === id ? " on" : "") + '" href="#' + id + '"><i>' + (ICON[id] || hubIc(id)) + "</i><span>" + esc(nv(id)) + "</span>" + (badge ? '<span class="badge">' + badge + "</span>" : "") + "</a>";
  }
  function renderChrome(view) {
    document.documentElement.lang = S.lang;
    document.body.setAttribute("data-view", view);
    $("#langBtn").value = S.lang;
    var p = me(), nm = p ? L(p.name) : "…";
    $("#userBtn").innerHTML = '<span class="av">' + esc(nm.charAt(0)) + '</span><span class="nm">' + esc(nm) + "</span>";
    $("#hq").placeholder = nv("ph"); $("#fab").title = nv("refresh");
    if (H()) { var m = {}; BASE.forEach(function (k) { m[k] = nv(k); }); H().setNames(m); if (p) H().setWho(TASK_ME[p.id] || ""); }
    var n = dueN(), hb = function (id) { return H() ? H().badge(id) : 0; };
    // телефон: 4 главные вкладки + «Ещё» (все остальные разделы — листом снизу); на компьютере — полный список
    var all = WORK.concat(BASE), MAIN = all.slice(0, 4), rest = all.slice(4), inRest = rest.indexOf(view) >= 0;
    var mark = function (id, h) { return MAIN.indexOf(id) < 0 ? h.replace('class="nav', 'class="nav xm') : h; };
    $("#side").innerHTML = WORK.map(function (id) { return mark(id, navItem(id, view, id === "today" ? n : 0)); }).join("") + (BASE.length ? '<div class="sep" aria-hidden="true"></div>' : "") +
      BASE.map(function (id) { return mark(id, navItem(id, view, hb(id))); }).join("") +
      (rest.length ? '<a class="nav more' + (inRest ? " on" : "") + '" href="#" data-more="1"><i>☰</i><span>' + esc(nv("more")) + "</span></a>" : "");
    S.navRest = rest;
    var on = $("#side .nav.on"); if (on && on.scrollIntoView && window.innerWidth <= 760) on.scrollIntoView({ block: "nearest", inline: "center" });
    setGrad(view);
    var hd = H() && H().data();
    $("#foot").textContent = "OM SPACE App v" + S.boot.version + (hd ? " · " + nv("foot") + " " + hd.built_at : "");
  }
  function hero(id, title, sub, right) {
    return '<div class="hero"><div class="orb">' + (ICON[id] || hubIc(id) || "✦") + "</div><div><h1>" + title + "</h1>" + (sub ? "<p>" + sub + "</p>" : "") + (right ? '<div class="actions">' + right + "</div>" : "") + "</div></div>";
  }
  // ---------- Главная: все разделы плитками (как Хаб)
  function viewHome() {
    var p = me(), act = S.clients.filter(function (c) { return visible(c) && c.stage !== "closed" && c.stage !== "sleeping"; }).length;
    var lab = { today: dueN() + " " + nv("due"), clients: act + " " + nv("act"), path: S.boot.stages.length + " " + nv("stg"), tasks: nv("sprint"),
      templates: S.boot.templates.length + " " + nv("tpl"), assistant: nv("ai") };
    var tile = function (id, sub) {
      var g = GRAD[id] || (H() && H().sec(id) && H().sec(id).a) || GRAD.home;
      return '<a class="tile" href="#' + id + '"><div class="ti" style="--a1:' + g[0] + ";--a2:" + g[1] + '">' + (ICON[id] || hubIc(id)) + "</div><b>" + esc(nv(id)) + "</b><span>" + esc(sub || "") + "</span></a>";
    };
    return hero("home", t("hello") + (p ? ", " + esc(L(p.name)) : "") + "!", nv("home_sub")) + (WEB ? '<div class="banner">' + esc(nv("web_note")) + "</div>" : syncBanner()) +
      "<h2>" + nv("g_work") + '</h2><div class="tiles">' + TABS.map(function (id) { return tile(id, lab[id]); }).join("") + "</div>" +
      (BASE.length ? "<h2>" + nv("g_base") + '</h2><div class="tiles">' + BASE.map(function (id) { return tile(id, H() ? H().label(id) : ""); }).join("") + "</div>" : "");
  }
  // ---------- Поиск: клиенты App + вся база
  function searchClients() {
    var q = ($("#hq").value || "").trim().toLowerCase(); if (q.length < 2) return "";
    var a = S.clients.filter(function (c) { return [c.name, c.email, c.phone, c.product, c.location].join(" ").toLowerCase().indexOf(q) >= 0; }).slice(0, 12);
    if (!a.length) return "";
    return "<h2>" + nv("found_c") + ": " + a.length + '</h2><div class="list">' + a.map(function (c) {
      return '<a class="row" href="#client/' + c.id + '"><span class="st">' + esc(L(stage(c.stage).name)) + '</span><div class="t">' + esc(c.name) + "<small>" + country(c.country) + " · " + esc(c.product || category(c.category)) + '</small></div><span class="go">›</span></a>';
    }).join("") + "</div>";
  }
  function scopeSeg() {
    return '<div class="seg" role="group"><button data-scope="mine" class="' + (S.scope === "mine" ? "on" : "") + '">' + t("mine") + '</button><button data-scope="all" class="' + (S.scope === "all" ? "on" : "") + '">' + t("all") + "</button></div>";
  }

  // ---------- Сегодня
  function taskCard(c, cls) {
    return '<div class="card tap ' + cls + '" data-open="' + c.id + '"><div class="head-line"><div><div class="name">' + esc(c.name) + '</div><div class="meta">' + country(c.country) + " · " + esc(c.product || category(c.category)) + "</div></div>" + dueLabel(c) + "</div>" +
      '<p class="todo">' + esc(todoLine(c)) + "</p>" + (c.next_step ? '<div class="src">' + t("from_base") + ": " + esc(c.next_step) + "</div>" : "") +
      '<div class="actions"><button class="btn primary sm" data-done="' + c.id + '">✓ ' + t("done") + '</button><button class="btn sm" data-tpl="' + c.id + '">' + t("text") + "</button></div></div>";
  }
  function viewToday() {
    var list = S.clients.filter(function (c) { return visible(c) && c.stage !== "closed"; });
    var by = function (a, b) { return (a.due.date || "9") < (b.due.date || "9") ? -1 : 1; };
    var over = list.filter(function (c) { return c.due.date && c.due.date < S.today; }).sort(by);
    var tod = list.filter(function (c) { return c.due.date === S.today; });
    var wk = addDays(S.today, 7);
    var wait = list.filter(function (c) { return c.due.date && c.due.date > S.today && c.due.date <= wk; }).sort(by);
    var nod = list.filter(function (c) { return !c.due.date && c.stage !== "sleeping"; });
    var p = me();
    var sec = function (title, arr, cls, cnt, empty) {
      return "<h2>" + title + ' <span class="count ' + cnt + '">' + arr.length + "</span></h2>" + (arr.length ? '<div class="list2">' + arr.map(function (c) { return taskCard(c, cls); }).join("") + "</div>" : '<div class="empty">' + empty + "</div>");
    };
    return hero("today", t("hello") + (p ? ", " + esc(L(p.name)) : "") + "!", t("today_sub"), scopeSeg()) + syncBanner() +
      (over.length ? sec(t("sec_overdue"), over, "overdue", "red", "") : "") +
      sec(t("sec_today"), tod, "today", "gold", over.length ? t("empty_today") : "✓ " + t("empty_today")) +
      sec(t("sec_wait"), wait, "wait", "", t("empty_wait")) +
      "<h2>" + t("sec_nodate") + ' <span class="count">' + nod.length + '</span> <button class="btn sm ghost" data-nodate>' + (S.showNodate ? t("hide") : t("show")) + "</button></h2>" +
      (S.showNodate ? '<div class="list2">' + nod.map(function (c) { return taskCard(c, ""); }).join("") + "</div>" : "") +
      '<p class="foot">' + t("foot") + "</p>";
  }

  // ---------- Клиенты
  function baseOf(c) { if (c.stage === "closed") return "closed"; if (c.stage === "sleeping") return "sleeping"; return c.stage === "lead" || c.stage === "qualification" ? "potential" : "active"; }
  function uniq(key) { var o = {}; S.clients.forEach(function (c) { if (c[key]) o[c[key]] = 1; }); return Object.keys(o).sort(); }
  function sel(name, label, opts) {
    return '<select data-f="' + name + '" aria-label="' + label + '"><option value="">' + label + ": " + t("any") + "</option>" + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (S.filters[name] === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
  }
  function filtered() {
    var f = S.filters, q = f.q.trim().toLowerCase();
    return S.clients.filter(function (c) {
      if (f.base === "partners") { if (c.kind !== "partner") return false; } else if (c.kind !== "client" && !q) return false;
      if (S.scope === "mine" && !c.mine && f.base !== "partners") return false;
      if (q && [c.name, c.email, c.phone, c.product, c.location, c.notes].join(" ").toLowerCase().indexOf(q) < 0) return false;
      if (f.country && c.country !== f.country) return false;
      if (f.category && c.category !== f.category) return false;
      if (f.stage && c.stage !== f.stage) return false;
      if (f.prospect && c.prospect !== f.prospect) return false;
      if (f.base && f.base !== "partners" && baseOf(c) !== f.base) return false;
      return true;
    });
  }
  function clientRow(c) {
    return '<div class="card tap" data-open="' + c.id + '"><div class="head-line"><div><div class="name">' + esc(c.name) + '</div><div class="meta">' + country(c.country) + " · " + esc(c.product || category(c.category)) + (c.offer_text ? " · " + esc(c.offer_text) + " €" : "") + "</div></div>" + prospectPill(c.prospect) + "</div>" +
      '<div class="meta" style="margin-top:6px"><b style="color:var(--ink)">' + L(stage(c.stage).name) + "</b>" + (c.due.date ? " · " + dueLabel(c) : "") + (c.owner ? " · " + esc(owners(c.owner)) : "") + "</div></div>";
  }
  function clientList() { var a = filtered(); return '<p class="muted small">' + t("found") + ": " + a.length + "</p>" + (a.length ? '<div class="list2">' + a.map(clientRow).join("") + "</div>" : '<div class="empty">' + t("no_clients") + "</div>"); }
  function viewClients() {
    var hd = H() && H().data();
    return hero("clients", t("tab_clients"), "", scopeSeg() + '<button class="btn gold" data-new>' + t("new_client") + "</button>" + (hd && hd.links.monday_clients ? '<a class="btn" href="' + esc(hd.links.monday_clients) + '" target="_blank" rel="noopener">' + nv("monday") + " ↗</a>" : "")) +
      '<input type="search" id="q" placeholder="' + t("search") + '" value="' + esc(S.filters.q) + '" autocomplete="off">' +
      '<div class="filters">' +
      sel("base", t("f_base"), [["active", t("base_active")], ["potential", t("base_potential")], ["sleeping", t("base_sleeping")], ["closed", t("base_closed")], ["partners", t("partners")]]) +
      sel("country", t("f_country"), uniq("country").map(function (x) { return [x, COUNTRY[x] ? COUNTRY[x][S.lang] : x]; })) +
      sel("category", t("f_category"), uniq("category").map(function (x) { return [x, category(x)]; })) +
      sel("stage", t("f_stage"), S.boot.stages.map(function (s) { return [s.id, L(s.name)]; })) +
      sel("prospect", t("f_prospect"), ["hot", "warm", "cold", "closed"].map(function (x) { return [x, t(x)]; })) +
      '</div><div id="clist">' + clientList() + "</div>";
  }

  // ---------- Путь (доска)
  function nextStage(id) { var i = S.boot.main_path.indexOf(id); return i >= 0 && i < S.boot.main_path.length - 1 ? S.boot.main_path[i + 1] : null; }
  function viewPath() {
    if (WEB) return viewPathWeb();
    var list = S.clients.filter(visible);
    var cnt = function (f) { return list.filter(f).length; };
    var cols = S.boot.stages.map(function (s) {
      var arr = list.filter(function (c) { return c.stage === s.id; });
      var nx = nextStage(s.id);
      return { s: s, n: arr.length, html: '<div class="col ' + (S.pathStage === s.id ? "on" : "") + '"><h3>' + L(s.name) + ' <span class="count">' + arr.length + "</span></h3>" +
        '<p class="muted small">' + L(s.hint) + "</p>" +
        (arr.length ? arr.map(function (c) {
          return '<div class="kcard" data-open="' + c.id + '"><div class="name">' + esc(c.name) + '</div><div class="meta">' + country(c.country) + " · " + esc(c.product || "") + "</div><div class=\"meta\">" + prospectPill(c.prospect) + " " + dueLabel(c) + "</div>" +
            (nx ? '<button class="btn sm" data-move="' + c.id + '" data-to="' + nx + '">' + t("go_next") + ": " + L(stage(nx).name) + " →</button>" : "") + "</div>";
        }).join("") : '<div class="empty">' + t("empty_col") + "</div>") + "</div>" };
    });
    return hero("path", t("tab_path"), t("path_sub"), scopeSeg()) +
      '<div class="stats"><div class="stat"><b>' + list.length + "</b>" + t("total") + '</div><div class="stat"><b>' + cnt(function (c) { return c.prospect === "hot"; }) + "</b>" + t("hot") + '</div><div class="stat"><b>' + cnt(function (c) { return c.prospect === "warm"; }) + "</b>" + t("warm") + '</div><div class="stat"><b>' + cnt(function (c) { return c.prospect === "cold"; }) + "</b>" + t("cold") + "</div></div>" +
      '<div class="stagebar">' + cols.map(function (c) { return '<button data-pstage="' + c.s.id + '" class="' + (S.pathStage === c.s.id ? "on" : "") + '">' + (c.s.n ? c.s.n + ". " : "") + L(c.s.name) + ' <span class="count">' + c.n + "</span></button>"; }).join("") + "</div>" +
      '<div class="board">' + cols.map(function (c) { return c.html; }).join("") + "</div>";
  }

  // v0.1.6: онлайн-сборка — этапы без клиентов: что делать на этапе + шаблоны этапа
  function viewPathWeb() {
    var cols = S.boot.stages.map(function (s) {
      var tp = S.boot.templates.filter(function (x) { return x.stage === s.id; });
      return { s: s, html: '<div class="col ' + (S.pathStage === s.id ? "on" : "") + '"><h3>' + (s.n ? s.n + ". " : "") + L(s.name) + "</h3>" +
        '<p class="muted small">' + L(s.hint) + "</p>" +
        tp.map(function (x) { return '<button class="btn sm" data-tst="' + s.id + '">' + esc(L(x.title)) + " →</button>"; }).join("") + "</div>" };
    });
    return hero("path", t("tab_path"), nv("path_web")) +
      '<div class="stagebar">' + cols.map(function (c) { return '<button data-pstage="' + c.s.id + '" class="' + (S.pathStage === c.s.id ? "on" : "") + '">' + (c.s.n ? c.s.n + ". " : "") + L(c.s.name) + "</button>"; }).join("") + "</div>" +
      '<div class="board">' + cols.map(function (c) { return c.html; }).join("") + "</div>";
  }

  // ---------- Задачи / спринт
  var TASK_ME = { margarita: "Маргарита", artem: "Artem", yuri: "Юрий", vita: "Вита", lev: "Лев" };
  var TASK_ST = { "in progress": ["st_inprog", "gold"], done: ["st_done", "green"], stuck: ["st_stuck", "red"], "waiting for info": ["st_wait", "blue"], "on hold": ["st_hold", ""], "to do": ["st_todo", ""] };
  var TASK_PR = { High: "red", Medium: "gold", Low: "" };
  function sprintLabel(s) {
    var m = /(\d+)\D+(\d\d\.\d\d)\D+(\d\d\.\d\d)/.exec(s || "");
    return m ? t("sprint_n", { n: m[1] }) + ", " + m[2] + "–" + m[3] : "";
  }
  function viewTasks() {
    if (!S.tasks) {
      api("/api/tasks").then(function (d) { S.tasks = d; if (location.hash === "#tasks") render(); }).catch(function () { S.tasks = { items: [] }; if (location.hash === "#tasks") render(); });
      return '<p class="loading">…</p>';
    }
    var scope = S.tscope || (S.user === "margarita" ? "mine" : "all"), who = TASK_ME[S.user];
    var items = S.tasks.items.filter(function (x) { return scope === "all" || (who && x.assignees.indexOf(who) >= 0); });
    var defs = [["sprint", "col_sprint"], ["backlog", "col_backlog"], ["done", "col_done"]];
    var cols = defs.map(function (d) {
      var arr = items.filter(function (x) { return x.group === d[0]; });
      return { id: d[0], n: arr.length, name: t(d[1]), html: '<div class="col ' + (S.tcol === d[0] ? "on" : "") + '"><h3>' + t(d[1]) + ' <span class="count">' + arr.length + "</span></h3>" +
        (arr.length ? arr.map(function (x) {
          var st = TASK_ST[x.status] || ["", ""], pr = x.priority;
          var overdue = x.deadline && x.group !== "done" && x.deadline < S.today;
          return '<div class="kcard task"><a class="name" href="' + esc(x.url) + '" target="_blank" rel="noopener" title="' + t("task_open") + '">' + esc((x.titles && (x.titles[S.lang] || x.titles.en)) || x.title) + "</a>" +
            '<div class="meta">' + (x.assignees.length ? x.assignees.map(function (a) { return '<span class="chip">' + esc(assignee(a)) + "</span>"; }).join("") : '<span class="muted">' + t("task_none") + "</span>") + "</div>" +
            '<div class="meta">' + (st[0] ? '<span class="pill ' + st[1] + '">' + t(st[0]) + "</span> " : "") + (pr ? '<span class="pill ' + (TASK_PR[pr] || "") + '">' + t("pr_" + pr) + "</span> " : "") +
            (x.deadline ? '<span class="pill ' + (overdue ? "red" : "") + '">' + fmtDate(x.deadline) + "</span> " : "") + (x.sp ? '<span class="pill">' + t("task_sp") + " " + x.sp + "</span>" : "") + "</div></div>";
        }).join("") : '<div class="empty">' + t("task_empty") + "</div>") + "</div>" };
    });
    var seg = '<div class="seg" role="group"><button data-tscope="mine" class="' + (scope === "mine" ? "on" : "") + '">' + t("tasks_mine") + '</button><button data-tscope="all" class="' + (scope === "all" ? "on" : "") + '">' + t("tasks_all") + "</button></div>";
    return hero("tasks", t("tab_tasks"), t("tasks_sub") + " · " + esc(sprintLabel(S.tasks.sprint)) + "<br><small>" + t("tasks_snap", { date: fmtDate(S.tasks.snapshot) }) + "</small>", seg) +
      '<div class="stagebar">' + cols.map(function (c) { return '<button data-tcol="' + c.id + '" class="' + (S.tcol === c.id ? "on" : "") + '">' + c.name + ' <span class="count">' + c.n + "</span></button>"; }).join("") + "</div>" +
      '<div class="board">' + cols.map(function (c) { return c.html; }).join("") + "</div>" + (H() ? H().tasksPart() : "");
  }

  // ---------- Шаблоны
  // язык шаблона по стране клиента (T-051: + ru/es/de)
  var TPL_LANG = { Poland: "pl", Ukraine: "uk", Russia: "ru", Belarus: "ru", Kazakhstan: "ru", Spain: "es", Mexico: "es", Argentina: "es", Germany: "de", Austria: "de", Switzerland: "de", Greece: "el", Cyprus: "el", Portugal: "pt", Brazil: "pt" };
  function fillTpl(text) {
    var name = S.tplClient ? S.tplClient.name.replace(/\s*[—(/].*$/, "").trim().split(/\s+/)[0] : "";
    if (/^[+\d]/.test(name)) name = "";
    if (name && name === name.toUpperCase()) name = name.charAt(0) + name.slice(1).toLowerCase();
    var p = me();
    var sign = SIGN[S.user] || ((p ? p.name.ru : "") + " | OM SPACE");
    return text.replace(/\{name\}/g, name || "…").replace(/\{me\}/g, sign);
  }
  function viewTemplates() {
    var arr = S.boot.templates.filter(function (x) { return !S.tplStage || x.stage === S.tplStage; });
    var langs = [["pl", "Polski"], ["en", "English"], ["uk", "Українська"], ["ru", "Русский"], ["es", "Español"], ["de", "Deutsch"], ["el", "Ελληνικά"], ["pt", "Português"]];
    var stagesWith = S.boot.stages.filter(function (s) { return S.boot.templates.some(function (x) { return x.stage === s.id; }); });
    return hero("templates", t("tab_templates"), t("tpl_sub")) +
      (S.boot.templates_status === "draft" ? '<div class="banner">' + t("tpl_draft") + "</div>" : "") +
      (S.tplClient ? '<p><span class="ctx">' + t("tpl_for") + ": " + esc(S.tplClient.name) + ' <button data-tplclear aria-label="' + t("clear") + '">×</button></span></p>' : "") +
      '<label class="f">' + t("tpl_lang") + '</label><div class="seg wrap">' + langs.map(function (l) { return '<button data-tlang="' + l[0] + '" class="' + (S.tplLang === l[0] ? "on" : "") + '">' + l[1] + "</button>"; }).join("") + "</div>" +
      '<label class="f">' + t("f_stage") + '</label><select id="tstage"><option value="">' + t("tpl_all_stages") + "</option>" + stagesWith.map(function (s) { return '<option value="' + s.id + '"' + (S.tplStage === s.id ? " selected" : "") + ">" + L(s.name) + "</option>"; }).join("") + "</select>" +
      '<p class="muted small" style="margin-top:12px">' + t("tpl_rules") + "</p>" +
      arr.map(function (x) {
        return '<div class="card tpl"><h3>' + L(x.title) + '</h3><p class="muted small">' + L(x.when) + "</p><pre>" + esc(fillTpl(x.text[S.tplLang])) + '</pre><button class="btn primary big" data-copy="' + x.id + '">' + t("copy") + "</button></div>";
      }).join("");
  }

  // ---------- Помощник
  function viewAssistant() {
    var on = S.boot.ai.on;
    var quick = S.chatClient ? ["q_client", "q_msg"] : ["q_today", "q_wait", "q_rule"];
    return hero("assistant", t("as_title"), t("as_sub")) + (on ? "" : '<div class="banner info">' + t("as_off") + "</div>") +
      (S.chatClient ? '<p><span class="ctx">' + t("as_about") + ": " + esc(S.chatClient.name) + ' <button data-chatclear aria-label="' + t("clear") + '">×</button></span></p>' : "") +
      '<div class="chat" id="chat">' + S.chat.map(function (m, i) {
        return '<div class="msg ' + (m.role === "user" ? "user" : "bot") + '">' + esc(m.content) + (m.role === "assistant" && m.content ? '<button class="btn sm copy" data-copymsg="' + i + '">' + t("copy") + "</button>" : "") + "</div>";
      }).join("") + "</div>" +
      '<div class="quick">' + quick.map(function (k) { return '<button data-q="' + k + '">' + t(k) + "</button>"; }).join("") + "</div>" +
      '<form class="ask" id="ask"><textarea id="askText" rows="1" placeholder="' + t("as_ph") + '"></textarea><button class="btn amic" type="button" data-amic aria-label="' + t("mic") + '" title="' + t("mic") + '">🎙</button><button class="btn primary" type="submit" aria-label="' + t("send") + '">➤</button></form>';
  }
  function ask(text) {
    text = (text || "").trim(); if (!text || S.busy) return;
    S.busy = true; S.chat.push({ role: "user", content: text }); var bot = { role: "assistant", content: "" }; S.chat.push(bot);
    render(); var box = $("#chat"), el = box.lastElementChild; el.textContent = t("thinking");
    window.scrollTo(0, document.body.scrollHeight);
    fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user: S.user, lang: S.lang, client_id: S.chatClient ? S.chatClient.id : null, messages: S.chat.slice(0, -1) }) })
      .then(function (r) {
        if (!r.ok || !r.body) return r.text().then(function (x) { bot.content = x || t("err"); });
        var rd = r.body.getReader(), dec = new TextDecoder();
        return (function pump() { return rd.read().then(function (x) { if (x.done) return; bot.content += dec.decode(x.value, { stream: true }); el.textContent = bot.content; window.scrollTo(0, document.body.scrollHeight); return pump(); }); })();
      })
      .catch(function () { bot.content = bot.content || t("err"); })
      .then(function () { S.busy = false; if (!bot.content) bot.content = t("err"); if (location.hash === "#assistant") { render(); window.scrollTo(0, document.body.scrollHeight); } });
  }

  // ---------- Карточка клиента
  function srcCard(c) {
    var ls = c.links || [];
    var item = function (x) {
      var label = x.kind === "sheet" ? "📊 " + t("src_sheet") + ": " + esc(x.title) + (x.tab ? " · " + esc(x.tab) : "") + (x.row ? " · " + t("src_row", { n: x.row }) : "")
        : x.kind === "monday" ? "🗂 " + t("src_monday") + " #" + esc(x.item) : "🗂 " + t("src_board");
      return '<a class="btn" style="width:100%;justify-content:flex-start;text-align:left;margin-top:8px" target="_blank" rel="noopener" href="' + esc(x.url) + '">' + label + " ↗</a>";
    };
    return '<div class="card"><h3>' + t("src_title") + '</h3><p class="muted small">' + t("src_sub") + "</p>" + (ls.length ? ls.map(item).join("") : '<p class="muted small">' + t("src_none") + "</p>") + "</div>";
  }

  var REC = null;
  var SPEECH_LANG = { uk: "uk-UA", ru: "ru-RU", en: "en-GB", es: "es-ES", de: "de-DE" };
  // T-052: голос в строке помощника — как в Claude: запись → whisper на этом Mac → текст в строку (файл записи хранится)
  var AREC = null;
  function askMic(btn) {
    var ta = $("#askText"); if (!ta) return;
    if (AREC) { AREC.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast(nv("v_no"));
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var mt = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].filter(function (m) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m); })[0] || "";
      var rec = new MediaRecorder(stream, mt ? { mimeType: mt } : undefined), parts = [], t0 = Date.now(), ph = ta.placeholder;
      var tick = setInterval(function () { var x = Math.round((Date.now() - t0) / 1000); ta.placeholder = "● " + Math.floor(x / 60) + ":" + ("0" + x % 60).slice(-2) + " — " + nv("v_rec"); }, 500);
      AREC = rec; btn.classList.add("rec"); ta.placeholder = "● 0:00 — " + nv("v_rec");
      rec.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
      rec.onstop = function () {
        clearInterval(tick); stream.getTracks().forEach(function (x) { x.stop(); }); AREC = null; btn.classList.remove("rec"); btn.classList.add("busy"); ta.placeholder = nv("v_busy");
        var blob = new Blob(parts, { type: rec.mimeType || mt || "audio/webm" });
        fetch("/api/voice?q=assistant", { method: "POST", headers: { "Content-Type": blob.type }, body: blob })
          .then(function (r) { return r.json(); }).then(function (d) {
            if (!d.ok) throw new Error(d.error || "err");
            if (d.text) { ta.value = (ta.value ? ta.value.trim() + " " : "") + d.text; ta.focus(); } else toast(nv("v_fail"));
          }).catch(function () { toast(nv("v_fail")); }).then(function () { btn.classList.remove("busy"); ta.placeholder = ph; });
      };
      rec.start();
    }).catch(function () { toast(nv("v_no")); });
  }
  function toggleMic(btn) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return toast(t("mic_no"));
    if (REC) { REC.stop(); return; }
    var ta = document.getElementById(btn.dataset.mic); if (!ta) return;
    var base = ta.value ? ta.value.replace(/\s*$/, " ") : "";
    REC = new SR(); REC.lang = SPEECH_LANG[S.lang] || "uk-UA"; REC.continuous = true; REC.interimResults = true;
    REC.onresult = function (e) { var txt = ""; for (var i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript; ta.value = base + txt; };
    REC.onend = function () { REC = null; btn.classList.remove("primary"); };
    REC.onerror = function () { toast(t("mic_no")); };
    btn.classList.add("primary"); toast(t("mic_on"));
    try { REC.start(); } catch (e) { REC = null; btn.classList.remove("primary"); toast(t("mic_no")); }
  }

  function viewClient(c) {
    var st = stage(c.stage), nx = nextStage(c.stage), path = S.boot.main_path, idx = path.indexOf(c.stage);
    var steps = path.map(function (id, i) { return '<li class="' + (idx >= 0 && i < idx ? "done" : i === idx ? "cur" : "") + '" title="' + L(stage(id).name) + '"></li>'; }).join("");
    var kv = function (k, v) { return v ? "<dt>" + t(k) + "</dt><dd>" + v + "</dd>" : ""; };
    return '<a class="back" href="javascript:history.back()">← ' + t("back") + "</a>" +
      '<div class="head-line"><h1>' + esc(c.name) + "</h1>" + prospectPill(c.prospect) + '</div><p class="muted">' + country(c.country) + " · " + esc(c.product || category(c.category)) + "</p>" +
      '<div class="card"><ul class="steps">' + steps + '</ul><div class="stage-now">' + (st.n ? st.n + ". " : "") + L(st.name) + " " + dueLabel(c) + "</div>" +
      (c.stage_auto ? '<div class="banner">' + t("stage_auto") + ' <button class="btn sm" data-stageok style="margin-top:8px">✓ ' + t("stage_ok") + "</button></div>" : "") +
      '<div class="hint"><b>' + t("what_next") + "</b>" + L(st.hint) + (c.due.kind === "followup" ? "<br><b style=\"margin-top:6px\">" + t("remind_n", { n: c.due.touch }) + " · " + fmtDate(c.due.date) + "</b>" : "") + "</div>" +
      (c.touches >= 3 && (c.stage === "followup" || c.stage === "qualification") ? '<div class="banner">' + t("three_touches") + ' <button class="btn sm" data-move="' + c.id + '" data-to="sleeping" style="margin-top:8px">' + t("to_sleeping") + "</button></div>" : "") +
      '<button class="btn primary big" data-done="' + c.id + '">✓ ' + t("done") + '</button><div class="row" style="margin-top:10px">' +
      (nx ? '<button class="btn" data-move="' + c.id + '" data-to="' + nx + '">' + t("go_next") + ": " + L(stage(nx).name) + " →</button>" : "") +
      '<button class="btn ghost" data-move="' + c.id + '">' + t("other_stage") + '</button></div><div class="row" style="margin-top:10px"><button class="btn" data-tpl="' + c.id + '">' + t("tpl_btn") + '</button><button class="btn" data-ask="' + c.id + '">✦ ' + t("ask_btn") + "</button></div></div>" +
      '<div class="card"><h3>' + t("next_step") + '</h3><form id="nextForm"><input type="text" name="next_step" value="' + esc(c.next_step || "") + '" placeholder="' + esc(L(st.todo)) + '"><label class="f">' + t("next_date") + '</label><input type="date" name="next_date" value="' + esc(c.next_date || "") + '"><label class="f">' + t("owner") + '</label><select name="owner">' +
      ["", "margarita", "artem", "yuri", "artem,george"].concat(["", "margarita", "artem", "yuri", "artem,george"].indexOf(c.owner || "") < 0 ? [c.owner] : []).map(function (o) { return '<option value="' + o + '"' + ((c.owner || "") === o ? " selected" : "") + ">" + (o ? esc(owners(o)) : "—") + "</option>"; }).join("") +
      '</select><button class="btn" style="margin-top:12px;width:100%">' + t("save") + "</button></form></div>" +
      '<div class="card"><div class="head-line"><h3>' + t("contacts") + '</h3><button class="btn sm ghost" data-editc>' + t("edit") + '</button></div><dl class="kv">' + kv("phone", esc(c.phone)) + kv("email", esc(c.email)) + kv("messenger", esc(c.messenger)) + kv("location", esc(c.location)) + kv("area", esc(c.area)) + kv("budget", esc(c.budget)) + kv("last_contact", c.last_contact ? fmtDate(c.last_contact) : "") + kv("status_src", esc(c.status_src)) + "</dl>" + (!c.phone && !c.email && !c.messenger ? '<p class="muted small">—</p>' : "") + "</div>" +
      srcCard(c) + syncCard(c) +
      '<div class="card"><h3>' + t("offers") + "</h3>" + (c.offers.length ? '<ul class="hist">' + c.offers.map(function (o) { return "<li><b>" + (o.amount_text ? esc(o.amount_text) + " €" : "—") + "</b> " + (o.date ? '<span class="when">' + fmtDate(o.date) + "</span>" : "") + "<br>" + esc(o.version || "") + "</li>"; }).join("") + "</ul>" : '<p class="muted small">' + t("no_offers") + "</p>") + "</div>" +
      '<div class="card"><h3>' + t("notes") + "</h3>" + (c.notes ? '<p style="white-space:pre-wrap;overflow-wrap:anywhere" class="small">' + esc(c.notes) + "</p>" : "") + '<form id="noteForm"><textarea name="note" id="noteText" placeholder="' + t("note_ph") + '"></textarea><div class="row" style="margin-top:8px"><button type="button" class="btn" data-mic="noteText" aria-label="' + t("mic") + '">🎙 ' + t("mic") + '</button><button class="btn">' + t("add_note") + "</button></div></form></div>" +
      '<div class="card"><h3>' + t("history") + '</h3><ul class="hist">' + c.events.map(function (e) { return '<li><span class="when">' + fmtDate(e.ts) + " " + e.ts.slice(11, 16) + (e.user && OWNER[e.user] ? " · " + OWNER[e.user][S.lang] : e.user && e.user !== "import" ? " · " + esc(e.user) : "") + "</span><br>" + esc(e.text || e.type) + "</li>"; }).join("") + "</ul></div>";
  }

  // ---------- листы (окна снизу)
  function openSheet(html) { $("#sheetBox").innerHTML = html; $("#sheet").hidden = false; }
  function closeSheet() { $("#sheet").hidden = true; $("#sheetBox").innerHTML = ""; }
  function sheetDone(c) {
    var st = { action: "wrote", gap: null };
    var ruleGap = function () {
      if (st.action === "answered") return 0;
      if (c.stage === "followup") { var n = (c.touches || 0) + 1; return n === 1 ? 4 : 7; }
      return 3;
    };
    var draw = function () {
      var g = st.gap === null ? ruleGap() : st.gap, rg = ruleGap();
      var acts = [["wrote", "a_wrote", "a_wrote_s"], ["called", "a_called", "a_called_s"], ["answered", "a_answered", "a_answered_s"]];
      var days = [[0, "d0"], [1, "d1"], [3, "d3"], [4, "d4"], [7, "d7"]].filter(function (d) { return d[0] !== 4 || rg === 4; });
      openSheet("<h2>" + esc(c.name) + '</h2><p class="muted">' + t("done_title") + '</p><div class="choice">' + acts.map(function (a) { return '<button data-act="' + a[0] + '" class="' + (st.action === a[0] ? "on" : "") + '">' + t(a[1]) + "<small>" + t(a[2]) + "</small></button>"; }).join("") + "</div>" +
        '<label class="f">' + t("done_note") + '</label><textarea id="dNote">' + esc(st.note || "") + "</textarea>" +
        '<label class="f">' + t("when_remind") + '</label><div class="days">' + days.map(function (d) { return '<button data-gap="' + d[0] + '" class="' + (g === d[0] ? "on" : "") + '">' + t(d[1]) + (d[0] === rg && c.stage === "followup" && st.action !== "answered" ? " · " + t("by_rule") : "") + "</button>"; }).join("") + "</div>" +
        '<input type="date" id="dDate" style="margin-top:8px" value="' + addDays(S.today, g) + '" min="' + S.today + '">' +
        '<div class="row" style="margin-top:16px"><button class="btn ghost" data-close>' + t("cancel") + '</button><button class="btn primary" id="dSave">' + t("save") + "</button></div>");
      $("#sheetBox").onclick = function (e) {
        var b = e.target.closest("button"); if (!b) return;
        st.note = $("#dNote").value;
        if (b.dataset.act) { st.action = b.dataset.act; st.gap = null; draw(); }
        else if (b.dataset.gap) { st.gap = +b.dataset.gap; draw(); }
        else if (b.id === "dSave") {
          api("/api/client/" + c.id + "/done", { action: st.action, note: st.note, next_date: $("#dDate").value }).then(function () { closeSheet(); toast(t("saved")); return reload(); }).then(render).catch(function () { toast(t("err")); });
        }
      };
    };
    draw();
  }
  function sheetMove(c, to) {
    var draw = function () {
      var s = to ? stage(to) : null;
      openSheet("<h2>" + t("move_title") + '</h2><p class="muted">' + esc(c.name) + "</p>" +
        (s ? '<div class="stage-now">→ ' + L(s.name) + '</div><div class="hint"><b>' + t("what_next") + "</b>" + L(s.hint) + "</div>" :
          '<p class="muted">' + t("pick_stage") + '</p><div class="choice">' + S.boot.stages.filter(function (x) { return x.id !== c.stage; }).map(function (x) { return '<button data-pick="' + x.id + '">' + (x.n ? x.n + ". " : "") + L(x.name) + "</button>"; }).join("") + "</div>") +
        '<div class="row" style="margin-top:16px"><button class="btn ghost" data-close>' + t("cancel") + "</button>" + (s ? '<button class="btn primary" id="mSave">' + t("confirm") + "</button>" : "") + "</div>");
      $("#sheetBox").onclick = function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.pick) { to = b.dataset.pick; draw(); }
        else if (b.id === "mSave") api("/api/client/" + c.id + "/stage", { stage: to }).then(function () { closeSheet(); toast(t("saved")); S.pathStage = to; return reload(); }).then(render).catch(function () { toast(t("err")); });
      };
    };
    draw();
  }
  function sheetUser() {
    openSheet("<h2>" + t("who") + '</h2><p class="muted">' + t("who_sub") + '</p><div class="choice">' + S.boot.people.map(function (p) { return '<button data-user="' + p.id + '" class="' + (S.user === p.id ? "on" : "") + '">' + L(p.name) + "<small>" + L(p.role) + "</small></button>"; }).join("") + "</div>");
    $("#sheetBox").onclick = function (e) {
      var b = e.target.closest("button[data-user]"); if (!b) return;
      S.user = b.dataset.user; store.set("user", S.user); closeSheet();
      reload().then(function () { if (!S.clients.some(function (c) { return c.mine; })) { S.scope = "all"; } else { S.scope = store.get("scope", "mine"); } render(); });
    };
  }
  function sheetNew() {
    var cs = ["Poland", "Cyprus", "Greece", "Portugal", "Spain", "Germany"], cats = ["OM DOMES", "OM SPACE (LSF)", "ARC9"];
    openSheet("<h2>" + t("new_title") + '</h2><form id="newForm"><label class="f">' + t("n_name") + '</label><input type="text" name="name" required><label class="f">' + t("phone") + '</label><input type="tel" name="phone"><label class="f">' + t("email") + '</label><input type="email" name="email">' +
      '<label class="f">' + t("country") + '</label><select name="country">' + cs.map(function (x) { return '<option value="' + x + '">' + COUNTRY[x][S.lang] + "</option>"; }).join("") + '</select><label class="f">' + t("product") + '</label><select name="category">' + cats.map(function (x) { return '<option value="' + x + '">' + category(x) + "</option>"; }).join("") + "</select>" +
      '<label class="f">' + t("n_source") + '</label><input type="text" name="source"><div class="row" style="margin-top:16px"><button type="button" class="btn ghost" data-close>' + t("cancel") + '</button><button class="btn primary">' + t("n_create") + "</button></div></form>");
    $("#newForm").onsubmit = function (e) {
      e.preventDefault(); var d = {}; new FormData(e.target).forEach(function (v, k) { d[k] = v; });
      if (!d.name.trim()) return toast(t("need_name"));
      api("/api/clients", d).then(function (c) { closeSheet(); return reload().then(function () { location.hash = "#client/" + c.id; }); }).catch(function () { toast(t("err")); });
    };
  }
  function sheetContacts(c) {
    var f = function (k, type) { return '<label class="f">' + t(k) + '</label><input type="' + (type || "text") + '" name="' + k + '" value="' + esc(c[k] || "") + '">'; };
    openSheet("<h2>" + t("contacts") + '</h2><form id="cForm">' + f("phone", "tel") + f("email", "email") + f("messenger") + f("location") + '<label class="f">' + t("f_prospect") + '</label><select name="prospect">' + ["hot", "warm", "cold", "closed"].map(function (x) { return '<option value="' + x + '"' + (c.prospect === x ? " selected" : "") + ">" + t(x) + "</option>"; }).join("") + '</select><div class="row" style="margin-top:16px"><button type="button" class="btn ghost" data-close>' + t("cancel") + '</button><button class="btn primary">' + t("save") + "</button></div></form>");
    $("#cForm").onsubmit = function (e) {
      e.preventDefault(); var d = {}; new FormData(e.target).forEach(function (v, k) { d[k] = v; });
      api("/api/client/" + c.id, d).then(function () { closeSheet(); toast(t("saved")); return reload(); }).then(render).catch(function () { toast(t("err")); });
    };
  }

  // ---------- Сверка (ангел: таблицы + monday)
  var SYNC_INFO = { monday_nokey: 1, app_only_monday: 1 };
  var SYNC_ORDER = ["sheet_error", "monday_error", "row_moved", "not_in_sheet", "sheet_only", "monday_missing", "monday_unlinked", "monday_only", "app_only_monday", "monday_nokey"];
  function syncAll() { var x = S.sync || {}; return ((x.sheets || {}).issues || []).concat((x.monday || {}).issues || []); }
  function syncTime() { return S.sync && S.sync.checked_at ? S.sync.checked_at.slice(11, 16) : "—"; }
  function syncBanner() {
    if (!S.sync || !S.sync.checked_at) return "";
    var n = S.sync.count || 0;
    return '<a href="#sync" class="banner ' + (n ? "" : "info") + '" style="display:block;text-decoration:none;color:inherit">' + (n ? "⚠️ " : "✓ ") + t("sync_banner", { n: n, t: syncTime() }).replace(t("sync_diff"), plural(n)) + " →</a>";
  }
  function syncItem(x) {
    var who = x.client_id ? '<a href="#client/' + x.client_id + '"><b>' + esc(x.client) + "</b></a>" : "<b>" + esc(x.name || x.client || "") + "</b>";
    var where = x.sheet ? '<span class="muted small"> · ' + esc(x.sheet) + (x.row ? " · " + t("src_row", { n: x.now_row || x.row }) : "") + "</span>" : x.item ? '<span class="muted small"> · monday #' + esc(x.item) + "</span>" : "";
    return '<div class="card"><div>' + who + where + '</div><p class="small" style="margin:6px 0 0">' + esc(x.text || "") + (x.status ? " · " + esc(x.status) : "") + "</p>" +
      (x.url ? '<a class="btn sm" style="margin-top:8px" target="_blank" rel="noopener" href="' + esc(x.url) + '">' + t("sync_open") + " ↗</a>" : "") + "</div>";
  }
  function viewSync() {
    var all = syncAll(), groups = {};
    all.forEach(function (x) { (groups[x.kind] = groups[x.kind] || []).push(x); });
    var x = S.sync || {}, sh = x.sheets || {}, mo = x.monday || {};
    var head = hero("sync", t("sync_title"), t("sync_sub"), '<button class="btn primary" data-syncrun>' + (S.syncBusy ? "…" : "↻ " + t("sync_run")) + "</button>") +
      '<div class="stats"><div class="stat"><b>' + (x.count || 0) + "</b>" + t("sync_diff") + '</div><div class="stat"><b>' + (sh.ok || 0) + "</b>" + t("sync_sheet_ok") + '</div><div class="stat"><b>' + (mo.ok || 0) + "</b>" + t("sync_monday_ok") + '</div><div class="stat"><b>' + syncTime() + "</b>" + t("sync_checked") + "</div></div>";
    if (!x.checked_at) return head + '<div class="empty">' + t("sync_wait") + "</div>";
    var body = SYNC_ORDER.filter(function (k) { return groups[k]; }).map(function (k) {
      var arr = groups[k], info = SYNC_INFO[k];
      var open = !info || S["syncOpen_" + k];
      return "<h2>" + t("sk_" + k) + ' <span class="count ' + (info ? "" : "red") + '">' + arr.length + "</span>" +
        (info ? ' <button class="btn sm ghost" data-syncgrp="' + k + '">' + (open ? t("hide") : t("show")) + "</button>" : "") + "</h2>" +
        (open ? '<div class="list2">' + arr.map(syncItem).join("") + "</div>" : "");
    }).join("");
    return head + (all.length ? body : '<div class="empty">✓ ' + t("sync_clean") + "</div>") + '<p class="foot">' + t("sync_foot") + "</p>";
  }
  function syncCard(c) {
    var s = c.sync || {}, arr = (s.issues || []).filter(function (x) { return !SYNC_INFO[x.kind]; });
    if (!s.checked_at) return "";
    return '<div class="card"><h3>' + t("sync_status") + '</h3>' + (arr.length ? arr.map(function (x) {
      return '<p class="small" style="margin:6px 0">⚠️ ' + t("sk_" + x.kind) + ": " + esc(x.text || "") + (x.url ? ' <a target="_blank" rel="noopener" href="' + esc(x.url) + '">↗</a>' : "") + "</p>";
    }).join("") : '<p class="small muted">✓ ' + t("sync_card_ok", { t: s.checked_at.slice(11, 16) }) + "</p>") + "</div>";
  }
  function pollSync() {
    return api("/api/sync").then(function (d) {
      var changed = !S.sync || S.sync.checked_at !== d.checked_at;
      S.sync = d;
      if (changed && S.syncBusy) S.syncBusy = false;
      var h = location.hash.replace("#", "") || "home";
      if (changed && (h === "today" || h === "sync" || h === "home") && !document.querySelector(".sheet:not([hidden])")) render();
    }).catch(function () {});
  }

  // ---------- маршруты и события
  var current = null; // открытая карточка
  function render() {
    var h = location.hash.replace("#", "") || "home", main = $("#main"), m = h.match(/^client\/(\d+)$/), qm = h.match(/^q-(Q-\d{4})$/);
    if (qm) h = "living";
    if (WEB && (m || qm)) { location.hash = "#home"; return; }
    if (m) {
      renderChrome("clients");
      return api("/api/client/" + m[1]).then(function (c) { current = c; main.className = "appv"; main.innerHTML = viewClient(c); }).catch(function () { location.hash = "#clients"; });
    }
    current = null;
    if (!WEB && H() && H().has(h) && (!CLOUD || BASE.indexOf(h) >= 0 || h === "search")) {
      renderChrome(h); main.className = "hubv"; H().show(h);
      if (h === "search") { var sc = searchClients(), hr = main.querySelector(".hero"); if (sc && hr) hr.insertAdjacentHTML("afterend", sc); }
      if (qm) H().openQ(qm[1]);
      return;
    }
    if (TABS.indexOf(h) < 0 && h !== "sync" && h !== "home") h = "home";
    renderChrome(h); main.className = "appv" + (h === "path" || h === "tasks" ? " wide" : "");
    main.innerHTML = { home: viewHome, today: viewToday, clients: viewClients, path: viewPath, tasks: viewTasks, templates: viewTemplates, assistant: viewAssistant, sync: viewSync }[h]();
  }
  window.OMApp = { render: function () { if (S.boot) render(); } };
  if (H()) H().onload(function () { if (S.boot && $("#main").classList.contains("hubv")) renderChrome(document.body.getAttribute("data-view") || "home"); });
  function byId(id) { return S.clients.filter(function (c) { return c.id === +id; })[0]; }
  document.addEventListener("click", function (e) {
    if (e.target.closest(".morelist .nav")) closeSheet();
    var el = e.target.closest("[data-close],[data-scope],[data-tscope],[data-tcol],[data-done],[data-tpl],[data-ask],[data-move],[data-open],[data-nodate],[data-new],[data-pstage],[data-tlang],[data-copy],[data-copymsg],[data-q],[data-tplclear],[data-chatclear],[data-stageok],[data-editc],[data-mic],[data-syncrun],[data-syncgrp],[data-tst],[data-amic],[data-more]");
    if (!el) return;
    var d = el.dataset;
    if ("close" in d) return closeSheet();
    if (d.more) { e.preventDefault(); var v = document.body.getAttribute("data-view"); return openSheet('<h2>' + esc(nv("more")) + '</h2><div class="morelist">' + (S.navRest || []).map(function (id) { return navItem(id, v, 0); }).join("") + "</div>"); }
    if (d.mic) return toggleMic(el);
    if ("syncrun" in d) { S.syncBusy = true; render(); return api("/api/sync/run", {}).then(function () { toast(t("sync_started")); setTimeout(pollSync, 4000); setTimeout(pollSync, 15000); }); }
    if ("amic" in d) return askMic(el);
    if (d.tst) { S.tplStage = d.tst; S.tplClient = null; location.hash = "#templates"; return; }
    if (d.syncgrp) { S["syncOpen_" + d.syncgrp] = !S["syncOpen_" + d.syncgrp]; return render(); }
    if (d.scope) { S.scope = d.scope; store.set("scope", S.scope); return render(); }
    if (d.tscope) { S.tscope = d.tscope; store.set("tscope", S.tscope); return render(); }
    if (d.tcol) { S.tcol = d.tcol; return render(); }
    if (d.done) { e.stopPropagation(); return sheetDone(byId(d.done)); }
    if (d.tpl) { var c = byId(d.tpl); S.tplClient = c; S.tplStage = S.boot.templates.some(function (x) { return x.stage === c.stage; }) ? c.stage : ""; S.tplLang = TPL_LANG[c.country] || "en"; location.hash = "#templates"; if (location.hash === "#templates") render(); return; }
    if (d.ask) { S.chatClient = byId(d.ask); S.chat = []; location.hash = "#assistant"; return; }
    if (d.move) return sheetMove(byId(d.move), d.to || null);
    if ("nodate" in d) { S.showNodate = !S.showNodate; return render(); }
    if ("new" in d) return sheetNew();
    if (d.pstage) { S.pathStage = d.pstage; return render(); }
    if (d.tlang) { S.tplLang = d.tlang; return render(); }
    if (d.copy) { var x = S.boot.templates.filter(function (q) { return q.id === d.copy; })[0]; return copyText(fillTpl(x.text[S.tplLang])); }
    if (d.copymsg) return copyText(S.chat[+d.copymsg].content);
    if (d.q) return ask(t(d.q));
    if ("tplclear" in d) { S.tplClient = null; return render(); }
    if ("chatclear" in d) { S.chatClient = null; S.chat = []; return render(); }
    if ("stageok" in d && current) return api("/api/client/" + current.id + "/stage", { stage: current.stage }).then(reload).then(render);
    if ("editc" in d && current) return sheetContacts(current);
    if (d.open) location.hash = "#client/" + d.open;
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "q") { S.filters.q = e.target.value; $("#clist").innerHTML = clientList(); }
  });
  document.addEventListener("change", function (e) {
    if (e.target.dataset.f) { S.filters[e.target.dataset.f] = e.target.value; $("#clist").innerHTML = clientList(); }
    if (e.target.id === "tstage") { S.tplStage = e.target.value; render(); }
  });
  document.addEventListener("submit", function (e) {
    if (e.target.id === "ask") { e.preventDefault(); var v = $("#askText").value; $("#askText").value = ""; ask(v); }
    if (e.target.id === "nextForm" && current) { e.preventDefault(); var d = {}; new FormData(e.target).forEach(function (v, k) { d[k] = v; }); api("/api/client/" + current.id, d).then(function () { toast(t("saved")); return reload(); }).then(render).catch(function () { toast(t("err")); }); }
    if (e.target.id === "noteForm" && current) { e.preventDefault(); var n = e.target.note.value.trim(); if (!n) return; api("/api/client/" + current.id + "/done", { action: "note", note: n }).then(function () { toast(t("saved")); render(); }); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSheet();
    if (e.key === "Enter" && !e.shiftKey && e.target.id === "askText") { e.preventDefault(); $("#ask").requestSubmit(); }
  });
  $("#langBtn").onchange = function () { S.lang = this.value; store.set("lang", S.lang); render(); };
  $("#userBtn").onclick = function () {
    if (!CLOUD) return sheetUser();
    var p = me();  // в онлайн-версии человек = почта входа, переключать нельзя
    openSheet("<h2>" + esc(p ? L(p.name) : "") + '</h2><p class="muted">' + esc((S.cloud && S.cloud.email) || "") + '</p><a class="btn" href="/cdn-cgi/access/logout">' + esc(nv("logout")) + "</a>");
  };
  function applyCloud(c) {
    S.cloud = c; S.user = c.person;
    TABS = TABS.filter(function (x) { return c.sections.indexOf(x) >= 0; });
    BASE = BASE.filter(function (x) { return c.sections.indexOf(x) >= 0; });
    WORK = ["home"].concat(TABS);
    document.documentElement.classList.add("cloud");
  }
  window.addEventListener("hashchange", function () { closeSheet(); if (location.hash !== "#search") window.scrollTo(0, 0); if (S.boot) render(); });
  $("#fab").addEventListener("click", function () { reload().then(function () { S.tasks = null; pollSync(); render(); toast("↻ " + nv("refresh")); }); });

  // ?user=margarita — открыть сразу от имени человека (закладка на телефоне); сохраняется в этом браузере
  if (!CLOUD) try { var qu = new URLSearchParams(location.search).get("user"); if (qu && /^[a-z]{2,20}$/.test(qu)) { S.user = qu; store.set("user", qu); } } catch (e) {}
  api("/api/boot").then(function (b) { S.boot = b; S.today = b.today; var vv = document.getElementById("ver"); if (vv) vv.textContent = "v" + b.version; document.title = "OM SPACE App v" + b.version; if (CLOUD && b.cloud) applyCloud(b.cloud); return reload(); }).then(function () {
    render(); pollSync(); setInterval(pollSync, 30000);
    if (!S.user && !CLOUD) { S.user = "margarita"; reload().then(render).then(sheetUser); }
  }).catch(function () { $("#main").innerHTML = '<p class="loading">Сервер не відповідає. Запустіть застосунок ще раз.</p>'; });
})();
