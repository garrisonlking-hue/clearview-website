/* ClearView dark mode toggle. Off by default; remembers the visitor's choice.
   Pages use many hard-coded colors, so this reads each element's real color and swaps light surfaces and dark text. */
(function () {
  var d = document, root = d.documentElement, on = false, observer = null, changed = new Map(), queued = false;
  function get() { try { return localStorage.getItem('cvTheme'); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem('cvTheme', v); } catch (e) {} }
  function parse(s) { var m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; var p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
  function lum(c) { return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255; }
  function sat(c) { return (Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b)) / 255; }
  function lightSurface(c) { return c && c.a > 0.25 && lum(c) > 0.7 && sat(c) < 0.25; }
  function skip(e) { return /^(IMG|VIDEO|IFRAME|SVG|PATH|SCRIPT|STYLE|SOURCE|BR)$/i.test(e.tagName) || e.closest('.cv-stack,.cv-cookie,.ba-slider,svg'); }

  function plan(e) {
    var cs = getComputedStyle(e), out = {}, bg = parse(cs.backgroundColor), img = cs.backgroundImage;
    if (lightSurface(bg)) {
      var shade = lum(bg) > 0.97 ? '23,29,43' : '31,38,55';
      out['background-color'] = 'rgba(' + shade + ',' + bg.a + ')';
    }
    if (img && img.indexOf('gradient') > -1 && img.indexOf('url(') < 0) {
      var stops = (img.match(/rgba?\([^)]+\)/g) || []).map(parse);
      var solid = stops.filter(function (c) { return c.a > 0.25; });
      if (solid.length && solid.every(lightSurface)) { out['background-image'] = 'none'; out['background-color'] = '#171d2b'; }
    }
    /* thin dark lines such as menu bars and dashes */
    if (bg && bg.a > 0.25 && lum(bg) < 0.35 && e.offsetHeight > 0 && e.offsetHeight <= 4) out['background-color'] = '#eaf0fb';
    var bc = parse(cs.borderTopColor);
    if (parseFloat(cs.borderTopWidth) > 0 && bc && lum(bc) > 0.75 && sat(bc) < 0.2 && out['background-color']) out['border-color'] = 'rgba(255,255,255,.14)';
    return out;
  }
  /* what sits behind the text after surfaces are darkened */
  function behindIsBright(e) {
    for (; e && e !== d.documentElement; e = e.parentElement) {
      var cs = getComputedStyle(e), bg = parse(cs.backgroundColor);
      if (bg && bg.a > 0.6) return lum(bg) > 0.45;
    }
    return false;
  }
  function apply(e, props) {
    if (!changed.has(e)) changed.set(e, e.getAttribute('style'));
    for (var k in props) e.style.setProperty(k, props[k], 'important');
  }
  function paint(scope) {
    var list = [scope].concat(Array.prototype.slice.call(scope.querySelectorAll('*'))).filter(function (e) { return e.nodeType === 1 && !changed.has(e) && !skip(e); });
    var still = d.createElement('style'); still.textContent = '*{transition:none!important}'; d.head.appendChild(still);
    var plans = list.map(function (e) { return [e, plan(e)]; });
    /* read text colors before anything changes, so inherited colors are judged by their original value */
    var texts = list.map(function (e) { return [e, parse(getComputedStyle(e).color)]; });
    plans.forEach(function (p) { if (Object.keys(p[1]).length) apply(p[0], p[1]); });
    var fixes = texts.map(function (t) {
      var e = t[0], c = t[1];
      if (!c || lum(c) > 0.5 || behindIsBright(e)) return null;
      var red = c.r > 130 && c.r > c.g * 1.7 && c.r > c.b * 1.5;
      var soft = lum(c) > 0.28;
      var col = red ? '#ff8b7d' : soft ? '#aab6cc' : '#eaf0fb';
      return [e, { color: col, '-webkit-text-fill-color': col }];
    });
    fixes.forEach(function (f) { if (f) apply(f[0], f[1]); });
    still.offsetHeight; setTimeout(function () { still.remove(); }, 0);
  }
  function watch() {
    observer = new MutationObserver(function (muts) {
      var added = [];
      muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) added.push(n); }); });
      if (added.length) added.forEach(function (n) { if (n.isConnected) paint(n); });
    });
    observer.observe(d.body, { childList: true, subtree: true });
  }
  function turnOn() {
    on = true; root.classList.add('cv-dark'); root.style.colorScheme = 'dark';
    paint(d.body); d.body.style.setProperty('background-color', '#121724', 'important'); d.body.style.setProperty('color', '#eaf0fb');
    watch();
  }
  function turnOff() {
    on = false; root.classList.remove('cv-dark'); root.style.colorScheme = '';
    if (observer) observer.disconnect();
    changed.forEach(function (style, e) { if (style === null) e.removeAttribute('style'); else e.setAttribute('style', style); });
    changed.clear(); d.body.style.removeProperty('background-color'); d.body.style.removeProperty('color');
  }
  var SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  function label(b) {
    var t = on ? 'Switch to light mode' : 'Switch to dark mode';
    b.setAttribute('aria-label', t); b.title = t; b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.querySelector('svg').innerHTML = on ? SUN : MOON;
  }
  if (!window.cvFab || window.innerWidth <= 760) return;
  var btn = window.cvFab('Switch to dark mode', MOON, function () { if (on) turnOff(); else turnOn(); save(on ? 'dark' : 'light'); label(btn); });
  window.cvStack.insertBefore(btn, window.cvStack.querySelector('.cv-contact'));
  if (get() === 'dark') { turnOn(); label(btn); }
  window.addEventListener('beforeprint', function () { if (on) { turnOff(); window.addEventListener('afterprint', function () { turnOn(); }, { once: true }); } });
})();
