/* OM SPACE · AR Android — one button, nothing to install. 3D Factory, 27.11.2026 (Artem: «по дефолту без дополнительных приложений»).
   Order: 1) WebXR in Chrome via <model-viewer> (prepared in the background on AR-capable phones);
          2) Google Scene Viewer (Google app, mode=ar_preferred: AR, or its 3D view if the phone has no AR);
          3) AR impossible (Chrome came back to the page or nothing opened in 4 s) → stay in our 3D with one line:
             "AR is not available on this phone — showing 3D." + "More options".
   Built-in browsers of messengers → "Open in Chrome". iOS uses Quick Look in the page, not this file.
   Page API: omArSetup(glbUrl, title) once after load; omArAndroid(glbUrl, title) from the AR Android button. */
(function () {
  var VER = '2026-11-28a'; window.OM_AR_VERSION = VER; try { console.info('[om-ar] ar-android.js ' + VER); } catch (e) {}
  var UA = navigator.userAgent, ANDROID = /Android/i.test(UA);
  var INAPP = ANDROID && /; wv\)|Telegram|WhatsApp|Instagram|FBAN|FBAV|FB_IAB|Line\/|MicroMessenger|Viber/i.test(UA);
  var MV = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.1.0/model-viewer.min.js';
  var CUR = null, XR = false, mv = null, mvReady = false, wantAR = false, timer = 0, left = false, WHY = '';
  var MSG_NOAR = 'AR is not available on this phone — showing 3D.';
  function page() { return location.href.replace(/#.*$/, ''); }
  function enc(s) { return encodeURIComponent(s).replace(/\(/g, '%28').replace(/\)/g, '%29'); }
  function intent(pkg, mode, step) {
    return 'intent://arvr.google.com/scene-viewer/1.0?file=' + enc(CUR.glb) + '&mode=' + mode + '&title=' + enc(CUR.title) +
      '#Intent;scheme=https;package=' + pkg + ';action=android.intent.action.VIEW;S.browser_fallback_url=' +
      encodeURIComponent(page() + '#om-ar-' + step) + ';end;';
  }
  function go(url) { left = false; clearTimeout(timer); location.href = url;
    timer = setTimeout(function () { if (!left && document.visibilityState === 'visible') { WHY = WHY || 'nothing-opened'; noAR(); } }, 6000); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { left = true; clearTimeout(timer); } });
  function css(e, s) { e.style.cssText = s; return e; }
  function link(label, href, fn, main) {
    var a = css(document.createElement('a'), 'display:block;margin:8px 0 0;padding:11px 12px;border-radius:10px;text-decoration:none;font-weight:600;text-align:center;' +
      (main ? 'background:#0e6b7c;color:#fff' : 'background:#eef3f4;color:#0e3d47'));
    a.textContent = label; a.href = href || '#';
    if (fn) a.onclick = function (e) { e.preventDefault(); fn(); };
    if (href && /^https:\/\/(play\.google|arvr\.google)/.test(href)) a.target = '_blank';
    return a;
  }
  function box(id, s) { var o = document.getElementById(id); if (o) o.remove(); var d = css(document.createElement('div'), s); d.id = id; document.body.appendChild(d); return d; }
  function close() { ['om-ar-help', 'om-ar-toast'].forEach(function (i) { var o = document.getElementById(i); if (o) o.remove(); }); }
  /* one short line at the bottom; optional small buttons */
  function toast(msg, btns, keep) {
    close();
    var d = box('om-ar-toast', 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);width:max-content;max-width:92vw;z-index:99999;' +
      'background:rgba(20,30,35,.92);color:#fff;border-radius:12px;padding:10px 14px;font:14px/1.35 -apple-system,system-ui,Roboto,sans-serif;display:flex;gap:10px;align-items:center;flex-wrap:wrap');
    d.appendChild(document.createTextNode(msg));
    (btns || []).forEach(function (b) { var a = css(document.createElement('a'), 'color:#7fe0ef;font-weight:600;text-decoration:none'); a.href = '#'; a.textContent = b[0];
      a.onclick = function (e) { e.preventDefault(); b[1](); }; d.appendChild(a); });
    if (!keep) setTimeout(function () { if (d.parentNode && !(btns && btns.length)) d.remove(); }, 6000);
    if (btns && btns.length) setTimeout(function () { if (d.parentNode) d.remove(); }, 15000);
  }
  /* after an async failure the tap is gone and Chrome would silently block an intent: ask for one more tap */
  function gapp() { toast('Open AR in the Google app?', [['Open AR', function () { close(); go(intent('com.google.android.googlequicksearchbox', 'ar_preferred', 1)); }], ['More options', function () { panel('more'); }]], true); }
  function diag() { return 'v' + VER + ' · xr=' + (XR ? 'yes' : 'no') + ' · mv=' + (mv ? (mvReady ? 'ready' : 'loading') : 'none') + (WHY ? ' · ' + WHY : ''); }
  function noAR() { clearTimeout(timer); toast(MSG_NOAR, [['More options', function () { panel('more'); }]]); }
  function panel(why) {
    close();
    var d = box('om-ar-help', 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(92vw,380px);z-index:99999;' +
      'background:#fff;color:#1d2327;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.35);padding:16px 16px 12px;font:14px/1.4 -apple-system,system-ui,Roboto,sans-serif');
    var t = {inapp: 'This app’s built-in browser cannot open AR. Open this page in Chrome.',
      more: 'AR needs a phone with AR support (Google Play Services for AR). You can try again or open the model another way:',
      http: 'AR opens from the https link of this page.',
      desk: 'AR Android works on an Android phone: open this page there.'}[why] || '';
    var h = document.createElement('div'); h.innerHTML = '<b style="font-size:15px">AR Android</b><br>'; h.appendChild(document.createTextNode(t)); d.appendChild(h);
    if (why === 'inapp') {
      d.appendChild(link('Open in Chrome', 'intent://' + page().replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end;', null, true));
      d.appendChild(link('Copy link', null, function () { (navigator.clipboard ? navigator.clipboard.writeText(page()) : Promise.reject()).then(function () { toast('Link copied.'); }, function () { prompt('Copy this link:', page()); }); }));
    } else if (why === 'more' && CUR) {
      d.appendChild(link('Try AR (Google app)', null, function () { close(); go(intent('com.google.android.googlequicksearchbox', 'ar_preferred', 1)); }, true));
      d.appendChild(link('Try AR (Google Play Services for AR)', null, function () { close(); go(intent('com.google.ar.core', 'ar_only', 2)); }));
      d.appendChild(link('3D view (Google app)', null, function () { close(); go(intent('com.google.android.googlequicksearchbox', '3d_only', 3)); }));
      d.appendChild(link('Install Google Play Services for AR', 'https://play.google.com/store/apps/details?id=com.google.ar.core'));
    }
    if (CUR && why !== 'inapp') { var dl = link('Download the model (.glb)', CUR.glb); dl.download = CUR.glb.split('/').pop(); d.appendChild(dl); }
    var g = css(document.createElement('div'), 'margin-top:8px;font-size:11px;color:#8a949a;text-align:center'); g.textContent = diag(); d.appendChild(g);
    var x = link('Close', null, close); x.style.background = 'transparent'; x.style.color = '#667'; d.appendChild(x);
  }
  /* WebXR through <model-viewer>: prepared in the background only on phones that report immersive-ar */
  function prepXR() {
    if (mv || !CUR) return;
    var s = document.createElement('script'); s.type = 'module'; s.src = MV; s.onerror = function () { XR = false; WHY = 'model-viewer-cdn'; if (wantAR) { wantAR = false; gapp(); } }; document.head.appendChild(s);
    mv = document.createElement('model-viewer');
    mv.setAttribute('src', CUR.glb); mv.setAttribute('ar', ''); mv.setAttribute('ar-modes', 'webxr'); mv.setAttribute('loading', 'eager');
    mv.setAttribute('alt', CUR.title); mv.setAttribute('interaction-prompt', 'none');
    var hide = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0;pointer-events:none;z-index:-1;background:transparent';
    css(mv, hide);
    mv.addEventListener('load', function () { mvReady = true; if (wantAR) { wantAR = false; toast('AR is ready.', [['Start AR', startXR]], true); } });
    mv.addEventListener('error', function () { XR = false; WHY = 'model-viewer-error'; if (wantAR) { wantAR = false; gapp(); } });
    mv.addEventListener('ar-status', function (e) {
      var st = e.detail && e.detail.status;
      if (st === 'session-started') close();
      if (st === 'not-presenting') css(mv, hide);
      if (st === 'failed') { css(mv, hide); XR = false; WHY = 'webxr-failed'; gapp(); }
    });
    document.body.appendChild(mv);
  }
  function startXR() {
    close();
    css(mv, 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99998;background:transparent');
    try { var p = mv.activateAR(); if (p && p.catch) p.catch(function () { css(mv, 'display:none'); XR = false; WHY = 'webxr-reject'; gapp(); }); } catch (e) { XR = false; WHY = 'webxr-throw'; gapp(); }
  }
  function fromHash() {
    var m = /^#om-ar-([123])$/.exec(location.hash); if (!m) return;
    history.replaceState(null, '', page()); left = true; clearTimeout(timer); WHY = 'fallback-' + m[1]; noAR();
  }
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('load', function () {
    if (/^#om-ar-/.test(location.hash)) { try { CUR = CUR || JSON.parse(sessionStorage.getItem('om-ar') || 'null'); } catch (e) {} fromHash(); }
  });
  window.omArSetup = function (glb, title) {
    CUR = {glb: new URL(glb, location.href).href, title: title || document.title};
    try { sessionStorage.setItem('om-ar', JSON.stringify(CUR)); } catch (e) {}
    if (!ANDROID || INAPP || !window.isSecureContext || !navigator.xr || !navigator.xr.isSessionSupported) return;
    navigator.xr.isSessionSupported('immersive-ar').then(function (ok) {
      XR = !!ok; if (!XR) return;
      var later = function () { setTimeout(prepXR, 1500); };
      if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
    }, function () {});
  };
  window.omArAndroid = function (glb, title) {
    if (!CUR || CUR.glb !== new URL(glb, location.href).href) window.omArSetup(glb, title);
    if (!ANDROID) return panel('desk');
    if (INAPP) return panel('inapp');
    if (!window.isSecureContext) return panel('http');
    if (XR && mv && mvReady && mv.canActivateAR !== false) return startXR();
    if (XR) { wantAR = true; prepXR(); toast('Preparing AR… (loading the model)', [['Skip', function () { wantAR = false; go(intent('com.google.android.googlequicksearchbox', 'ar_preferred', 1)); }]], true); return; }
    go(intent('com.google.android.googlequicksearchbox', 'ar_preferred', 1));
  };
})();
