/* OM SPACE App — онлайн-сборка для телефона (3d.omspace.es/app/).
   Сервера нет: приложение берёт только безопасный снимок data/boot.json (этапы пути, шаблоны без цен, имена ролей).
   Клиентов, задач, базы знаний, цен и ответов здесь нет — они только в рабочей версии на Mac.
   Вход по PIN: в сборке лежит только хэш PIN (PBKDF2-SHA256), сам PIN — нигде. */
(function () {
  "use strict";
  window.OM_WEB = true;
  var SALT = "b68642a6cdcef68b9b16222bad50063e", HASH = "5b2a92ccf3f16523d25000e70a756e7ad4ec9d9316b7a406daebfccb99d2c1de", ITER = 310000, KEY = "om_web_ok";
  var realFetch = window.fetch.bind(window), open, ready = new Promise(function (r) { open = r; });
  // папка сборки (корень сайта или подпапка, например /app/) — по адресу самого web.js
  var BASE = (document.currentScript && document.currentScript.src || location.href).replace(/[^/]*([?#].*)?$/, "");

  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function json(o, st) { return new Response(JSON.stringify(o), { status: st || 200, headers: { "Content-Type": "application/json" } }); }
  function route(u) {
    var p = u.split("?")[0];
    if (p === "/api/boot") return realFetch(BASE + "data/boot.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (b) { b.today = today(); return json(b); });
    if (p === "/api/clients") return Promise.resolve(json({ clients: [], today: today() }));
    if (p === "/api/sync") return Promise.resolve(json({}));
    if (p === "/api/tasks") return Promise.resolve(json({ items: [] }));
    return Promise.resolve(json({ error: "only in the Mac version" }, 404));
  }
  window.fetch = function (url, opt) {
    var u = typeof url === "string" ? url : (url && url.url) || "";
    if (u.indexOf(location.origin) === 0) u = u.slice(location.origin.length);
    if (u.indexOf("/api/") !== 0) return realFetch(url, opt);
    return ready.then(function () { return route(u); });
  };

  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function unhex(s) { var a = new Uint8Array(s.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(s.substr(i * 2, 2), 16); return a; }
  function derive(pin) {
    return crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"])
      .then(function (k) { return crypto.subtle.deriveBits({ name: "PBKDF2", salt: unhex(SALT), iterations: ITER, hash: "SHA-256" }, k, 256); })
      .then(hex);
  }
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function gate() {
    if (get() === HASH) return open();
    var g = document.createElement("div");
    g.className = "pingate";
    g.innerHTML = '<form class="pinbox" autocomplete="off"><img src="' + BASE + 'brand/logo_white.png" alt="OM SPACE"><h1>OM SPACE App</h1>' +
      '<p>Введіть PIN · Введите PIN · Enter PIN</p><input id="pinIn" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" aria-label="PIN" autofocus>' +
      '<button class="btn primary big" type="submit">Увійти · Войти</button><p class="pinerr" id="pinErr"></p></form>';
    document.body.appendChild(g);
    var fails = 0, until = 0, inp = g.querySelector("#pinIn"), err = g.querySelector("#pinErr");
    g.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (Date.now() < until) { err.textContent = "Зачекайте " + Math.ceil((until - Date.now()) / 1000) + " с"; return; }
      if (!window.crypto || !crypto.subtle) { err.textContent = "Потрібне https-з'єднання"; return; }
      derive(inp.value.trim()).then(function (h) {
        if (h === HASH) { set(HASH); g.remove(); open(); return; }
        fails++; inp.value = ""; err.textContent = "Невірний PIN · Неверный PIN";
        if (fails >= 5) { until = Date.now() + 30000 * Math.pow(2, fails - 5); }
      });
    });
    setTimeout(function () { inp.focus(); }, 50);
  }
  gate();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register(BASE + "sw.js", { scope: BASE }).catch(function () {});
})();
