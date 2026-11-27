/* OM SPACE · Android AR (Scene Viewer) — shared by all model pages. 3D Factory, 27.11.2026.
   1) Google app intent (mode=ar_preferred: AR, or 3D view if the phone has no AR).
   2) If Chrome comes back to this page (fallback #om-ar-1 / nothing happens in 4 s), a panel explains why
      and offers: AR through Google Play Services for AR (com.google.ar.core, ar_only), the web 3D viewer,
      install/update links, download of the .glb. In-app browsers (Telegram, WhatsApp, Instagram…) → "open in Chrome". */
(function () {
  var UA = navigator.userAgent, ANDROID = /Android/i.test(UA);
  var INAPP = ANDROID && /; wv\)|Telegram|WhatsApp|Instagram|FBAN|FBAV|FB_IAB|Line\/|MicroMessenger|Viber/i.test(UA);
  var CUR = null, timer = 0, left = false;
  var PLAY = function (id) { return 'https://play.google.com/store/apps/details?id=' + id; };
  function page() { return location.href.replace(/#.*$/, ''); }
  function intent(pkg, mode, step) {
    return 'intent://arvr.google.com/scene-viewer/1.0?file=' + encodeURIComponent(CUR.glb) + '&mode=' + mode +
      '&title=' + encodeURIComponent(CUR.title).replace(/\(/g, '%28').replace(/\)/g, '%29') +
      '#Intent;scheme=https;package=' + pkg + ';action=android.intent.action.VIEW;S.browser_fallback_url=' +
      encodeURIComponent(page() + '#om-ar-' + step) + ';end;';
  }
  function go(url) { left = false; clearTimeout(timer); location.href = url;
    timer = setTimeout(function () { if (!left && document.visibilityState === 'visible') panel('slow'); }, 4000); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { left = true; clearTimeout(timer); } });
  function btn(label, href, onclick, main) {
    var a = document.createElement('a'); a.textContent = label; a.href = href || '#';
    a.style.cssText = 'display:block;margin:8px 0 0;padding:11px 12px;border-radius:10px;text-decoration:none;font-weight:600;text-align:center;' +
      (main ? 'background:#0e6b7c;color:#fff' : 'background:#eef3f4;color:#0e3d47');
    if (onclick) a.onclick = function (e) { e.preventDefault(); onclick(); };
    if (href && /^https:\/\/(play\.google|arvr\.google)/.test(href)) a.target = '_blank';
    return a;
  }
  function panel(why) {
    clearTimeout(timer);
    var old = document.getElementById('om-ar-help'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'om-ar-help';
    d.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(92vw,380px);z-index:99999;' +
      'background:#fff;color:#1d2327;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.35);padding:16px 16px 12px;font:14px/1.4 -apple-system,system-ui,Roboto,sans-serif';
    var t = {
      inapp: 'This app’s built-in browser cannot open AR. Open this page in Chrome.',
      'om-ar-1': 'AR did not start: the Google app on this phone could not open the model (missing, disabled or out of date).',
      'om-ar-2': 'AR did not start: Google Play Services for AR is missing or out of date, or this phone does not support AR.',
      slow: 'AR did not start. Try one of these:',
      http: 'AR opens from the https link of this page.',
      desk: 'AR Android works on an Android phone: open this page there.'
    }[why] || 'AR did not start.';
    var h = document.createElement('div'); h.innerHTML = '<b style="font-size:15px">AR Android</b><br>'; h.appendChild(document.createTextNode(t)); d.appendChild(h);
    if (why === 'inapp') {
      d.appendChild(btn('Open in Chrome', 'intent://' + page().replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end;', null, true));
      d.appendChild(btn('Copy link', null, function () { (navigator.clipboard ? navigator.clipboard.writeText(page()) : Promise.reject()).then(function () { alert('Link copied'); }, function () { prompt('Copy this link:', page()); }); }));
    } else if (CUR && ANDROID && location.protocol === 'https:') {
      if (why !== 'om-ar-2') d.appendChild(btn('Try AR again (Google Play Services for AR)', null, function () { d.remove(); go(intent('com.google.ar.core', 'ar_only', 2)); }, true));
      if (why !== 'om-ar-1') d.appendChild(btn('Try AR again (Google app)', null, function () { d.remove(); go(intent('com.google.android.googlequicksearchbox', 'ar_preferred', 1)); }, why === 'om-ar-2'));
      d.appendChild(btn('Update Google Play Services for AR', PLAY('com.google.ar.core')));
      d.appendChild(btn('Update Google app', PLAY('com.google.android.googlequicksearchbox')));
      d.appendChild(btn('Open 3D view in the browser', 'https://arvr.google.com/scene-viewer?file=' + encodeURIComponent(CUR.glb) + '&title=' + encodeURIComponent(CUR.title)));
    }
    if (CUR && why !== 'inapp') { var dl = btn('Download the model (.glb)', CUR.glb); dl.download = CUR.glb.split('/').pop(); d.appendChild(dl); }
    var x = btn('Close', null, function () { d.remove(); }); x.style.background = 'transparent'; x.style.color = '#667'; d.appendChild(x);
    document.body.appendChild(d);
  }
  function fromHash() {
    var m = /^#(om-ar-[12])$/.exec(location.hash); if (!m) return;
    history.replaceState(null, '', page()); panel(m[1]);
  }
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('load', function () { if (/^#om-ar-/.test(location.hash)) { try { CUR = JSON.parse(sessionStorage.getItem('om-ar') || 'null'); } catch (e) {} fromHash(); } });
  window.omArAndroid = function (glb, title) {
    CUR = {glb: new URL(glb, location.href).href, title: title || document.title};
    try { sessionStorage.setItem('om-ar', JSON.stringify(CUR)); } catch (e) {}
    if (!ANDROID) return panel('desk');
    if (INAPP) return panel('inapp');
    if (location.protocol !== 'https:') return panel('http');
    go(intent('com.google.android.googlequicksearchbox', 'ar_preferred', 1));
  };
  if (/^#om-ar-/.test(location.hash)) { try { CUR = JSON.parse(sessionStorage.getItem('om-ar') || 'null'); } catch (e) {} }
})();
