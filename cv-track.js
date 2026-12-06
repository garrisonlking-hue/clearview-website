/* ClearView: loads first in <head>. Cookie choice, lead source (UTM) tracking, sending spinner. */
(function () {
  var GA = 'G-JNXRMC7TVF', DAY = 864e5;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }

  var declined = get('cvConsent') === 'no';
  if (declined) window['ga-disable-' + GA] = true;

  /* First touch within 90 days: UTM tags or the outside site that sent the visitor */
  function capture() {
    if (get('cvConsent') === 'no') return;
    var old = null;
    try { old = JSON.parse(get('cvSrc') || 'null'); } catch (e) {}
    if (old && Date.now() - old.t < 90 * DAY) return;
    var q = new URLSearchParams(location.search), parts = [];
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
      var v = (q.get(k) || '').replace(/[^\w .\-]/g, '').slice(0, 60);
      if (v) parts.push(k.slice(4) + '=' + v);
    });
    if (q.get('gclid')) parts.push('Google ad click');
    if (q.get('fbclid')) parts.push('Facebook/Instagram click');
    var ref = '';
    try {
      var h = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : '';
      if (h && h !== location.hostname.replace(/^www\./, '')) ref = h;
    } catch (e) {}
    if (ref) parts.push('from ' + ref);
    if (!parts.length) return;
    set('cvSrc', JSON.stringify({ t: Date.now(), s: parts.join(', ') + ', first page ' + location.pathname }));
  }
  capture();

  window.cvSourceNote = function () {
    if (get('cvConsent') === 'no') return '';
    try { var o = JSON.parse(get('cvSrc') || 'null'); return o && Date.now() - o.t < 90 * DAY ? 'Lead source: ' + o.s : ''; }
    catch (e) { return ''; }
  };
  window.cvForgetSource = function () { del('cvSrc'); };
  window.cvCapture = capture;

  function addSource(body) {
    try {
      var note = window.cvSourceNote();
      if (!note) return body;
      var d = JSON.parse(body);
      d.notes = [d.notes, note].filter(Boolean).join('\n');
      return JSON.stringify(d);
    } catch (e) { return body; }
  }

  var f = window.fetch;
  if (f) window.fetch = function (u, o) {
    if (String(u).indexOf('/api/lead') > -1 && o && String(o.method).toUpperCase() === 'POST') {
      o = Object.assign({}, o, { body: addSource(o.body) });
      if (!o.signal && window.AbortSignal && AbortSignal.timeout) o.signal = AbortSignal.timeout(20000);
      var root = document.documentElement, done = function () { root.classList.remove('cv-sending'); };
      root.classList.add('cv-sending');
      var p = f.call(this, u, o);
      p.then(function (r) { done(); if (r && !r.ok) report('lead send failed ' + r.status); }, function () { done(); report('lead send failed network'); });
      return p;
    }
    return f.apply(this, arguments);
  };

  /* Error log: page errors and failed lead sends show in Google Analytics as js_error (not if cookies were declined) */
  var logged = 0;
  function report(msg) {
    if (logged++ > 2 || get('cvConsent') === 'no' || typeof window.gtag !== 'function') return;
    window.gtag('event', 'js_error', { message: String(msg).slice(0, 100), page: location.pathname });
  }
  window.addEventListener('error', function (e) { if (e.message && e.message !== 'Script error.') report(e.message); });
  window.addEventListener('unhandledrejection', function (e) { report((e.reason && e.reason.message) || e.reason); });
  window.cvReport = report;

  var st = document.createElement('style');
  st.textContent = '@keyframes cvspin{to{transform:rotate(360deg)}}' +
    'html.cv-sending #nextBtn:disabled::after,html.cv-sending #submitBtn:disabled::after{content:"";display:inline-block;width:14px;height:14px;margin-left:10px;vertical-align:-2px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:cvspin .7s linear infinite}';
  document.head.appendChild(st);
})();
