/* ClearView shared site features: skip link, progress bar, search, contact + copy, back to top, cookie banner, confirm box. */
(function () {
  var d = document, root = d.documentElement, PHONE = '(860) 966-3149', TEL = '+18609663149', EMAIL = 'clearviewwindowsct@gmail.com';
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function icon(p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; }

  /* The quote buttons call openModal(), which only the home page and the lights page define. Everywhere else, go to the quote page. */
  if (typeof window.openModal !== 'function') window.openModal = function () { window.location.href = 'quote.html'; };

  /* Footer: a quote button under the phone number. Commercial pages go to their own form (#quote-form). None on the lights pages or without the contact column. */
  (function () {
    var tel = d.querySelector('footer .footer-list a[href^="tel:"]');
    if (!tel || /\/(evergreen-lights|lights-quote|quote|404)(\.html)?\/?$/.test(location.pathname)) return;
    if (tel.closest('footer').querySelector('.cv-foot-quote, a[href*="quote"]')) return;
    var css = el('style');
    css.textContent = 'html body footer .footer-list a.cv-foot-quote { display: inline-flex; align-items: center; justify-content: center; align-self: flex-start; box-sizing: border-box; min-height: 44px; margin: 4px 0 6px; padding: 10px 20px; border-radius: 12px; background: #C9473A; color: #fff; font: 700 15px/1.2 Inter, system-ui, sans-serif; text-align: center; text-decoration: none; transition: background-color .16s; }' +
      'html body footer .footer-list a.cv-foot-quote:hover, html body footer .footer-list a.cv-foot-quote:active { background: #B53D31; color: #fff; }';
    d.head.appendChild(css);
    var quote = el('a', 'cv-foot-quote', 'Get a free quote');
    quote.href = d.getElementById('quote-form') ? '#quote-form' : '/quote.html';
    tel.insertAdjacentElement('afterend', quote);
  })();

  /* Skip to content */
  if (!d.querySelector('.skip-link')) {
    var main = d.querySelector('main, header.svc-hero, header.about-hero, header:not(.nav), .hero-content, section, h1');
    if (main) {
      if (!main.id) main.id = 'cv-main';
      main.setAttribute('tabindex', '-1');
      var skip = el('a', 'cv-skip', 'Skip to content'); skip.href = '#' + main.id;
      d.body.insertBefore(skip, d.body.firstChild);
    }
  }

  /* Reading progress bar + back to top */
  var bar = el('div', 'cv-progress'); d.body.appendChild(bar);
  var stack = el('div', 'cv-stack'); d.body.appendChild(stack);
  function fab(label, svg, fn) {
    var b = el('button', 'cv-fab', icon(svg)); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; b.onclick = fn; stack.appendChild(b); return b;
  }
  var top = fab('Back to top', '<path d="M12 19V5M5 12l7-7 7 7"/>', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  top.hidden = true;
  window.cvStack = stack; window.cvFab = fab;

  /* Search */
  var index = null;
  var search = el('div', 'cv-overlay', '<div class="cv-box" role="dialog" aria-modal="true" aria-label="Search the site"><h2>Search the site</h2><button type="button" class="cv-x" aria-label="Close search">&times;</button><input type="search" placeholder="Try: gutters, Glastonbury, price" aria-label="Search" autocomplete="off"><div class="cv-results" aria-live="polite"></div></div>');
  d.body.appendChild(search);
  var input = search.querySelector('input'), out = search.querySelector('.cv-results'), last;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function msg(text, cls) { out.innerHTML = '<div class="cv-msg ' + (cls || '') + '">' + text + '</div>'; }
  function run() {
    var q = input.value.toLowerCase().trim();
    if (!index) return;
    if (q.length < 2) return msg('Type a service or town.');
    var words = q.split(/\s+/);
    var hits = index.map(function (p) {
      var t = p.t.toLowerCase(), all = t + ' ' + p.d.toLowerCase() + ' ' + p.k.toLowerCase(), score = 0;
      for (var i = 0; i < words.length; i++) { if (all.indexOf(words[i]) < 0) return null; score += t.indexOf(words[i]) > -1 ? 10 : 1; }
      return { p: p, s: score };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 8);
    if (!hits.length) return msg('Nothing found. Call or text ' + PHONE + ' and we will help.');
    out.innerHTML = hits.map(function (h) { return '<a href="/' + esc(h.p.u) + '"><b>' + esc(h.p.t) + '</b><span>' + esc(h.p.d) + '</span></a>'; }).join('');
  }
  function load() {
    msg('<span class="cv-spin"></span> Loading...');
    fetch('/cv-search.json').then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { index = j; run(); })
      .catch(function () { msg('Search did not load. <button type="button" class="cv-retry">Try again</button>', 'cv-error'); out.querySelector('.cv-retry').onclick = load; });
  }
  function openSearch() { last = d.activeElement; closePanel(); search.classList.add('cv-open'); input.focus(); if (!index) load(); else run(); }
  function closeSearch() { search.classList.remove('cv-open'); if (last) last.focus(); }
  input.addEventListener('input', run);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = out.querySelector('a'); if (a) location.href = a.href; } });
  search.querySelector('.cv-x').onclick = closeSearch;
  search.addEventListener('click', function (e) { if (e.target === search) closeSearch(); });
  if (window.innerWidth > 760) fab('Search the site', '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', openSearch);

  /* Contact button + copy buttons */
  var panel = el('div', 'cv-panel', '<h2>Contact Clear View</h2><button type="button" class="cv-x" aria-label="Close contact box">&times;</button>' +
    '<a class="cv-main-cta" href="/quote.html">Get a free quote</a><a href="tel:' + TEL + '">Call ' + PHONE + '</a><a href="sms:' + TEL + '">Text us</a>' +
    '<div class="cv-row"><button type="button" data-copy="' + PHONE + '">Copy phone number</button><button type="button" data-copy="' + EMAIL + '">Copy email address</button></div>');
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Contact');
  d.body.appendChild(panel);
  var contact = el('button', 'cv-fab cv-contact', icon('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>') + 'Contact');
  contact.type = 'button'; stack.appendChild(contact);
  function closePanel() { panel.classList.remove('cv-open'); contact.hidden = false; }
  contact.onclick = function () { panel.classList.add('cv-open'); contact.hidden = true; panel.querySelector('.cv-x').focus(); };
  panel.querySelector('.cv-x').onclick = function () { closePanel(); contact.focus(); };
  function fallbackCopy(t) { var a = el('textarea'); a.value = t; d.body.appendChild(a); a.select(); var ok = false; try { ok = d.execCommand('copy'); } catch (e) {} a.remove(); return ok; }
  panel.querySelectorAll('[data-copy]').forEach(function (b) {
    var label = b.textContent;
    b.onclick = function () {
      var t = b.getAttribute('data-copy');
      function done(ok) { b.textContent = ok ? 'Copied!' : t; setTimeout(function () { b.textContent = label; }, ok ? 1600 : 6000); }
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(fallbackCopy(t)); });
      else done(fallbackCopy(t));
    };
  });

  /* Confirm box */
  window.cvConfirm = function (title, yes, no, onYes) {
    var o = el('div', 'cv-overlay cv-open', '<div class="cv-box" role="alertdialog" aria-modal="true"><h2></h2><div class="cv-actions"><button type="button" class="cv-no"></button><button type="button" class="cv-danger"></button></div></div>');
    o.querySelector('h2').textContent = title; o.querySelector('.cv-no').textContent = no; o.querySelector('.cv-danger').textContent = yes;
    function close() { o.remove(); d.removeEventListener('keydown', key, true); }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    o.querySelector('.cv-no').onclick = close;
    o.querySelector('.cv-danger').onclick = function () { close(); onYes(); };
    d.addEventListener('keydown', key, true);
    d.body.appendChild(o); o.querySelector('.cv-no').focus();
  };
  /* Lights quote box: ask before throwing away typed details */
  var qm = d.getElementById('quoteModal');
  if (qm && d.getElementById('f_phone') && typeof window.closeModal === 'function') {
    var realClose = window.closeModal;
    window.closeModal = function () {
      var typed = ['f_fname', 'f_lname', 'f_phone', 'f_email', 'f_address', 'f_notes'].some(function (id) { var f = d.getElementById(id); return f && f.value.trim(); });
      if (!qm.classList.contains('open') || !typed) return realClose();
      if (d.querySelector('[role=alertdialog]')) return;
      window.cvConfirm('Close without sending your request?', 'Close it', 'Keep typing', realClose);
    };
  }

  /* Keys */
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (search.classList.contains('cv-open')) closeSearch(); closePanel(); }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((d.activeElement || {}).tagName || '')) { e.preventDefault(); openSearch(); }
  });

  /* Cookie banner */
  var banner = null;
  if (!get('cvConsent')) {
    banner = el('div', 'cv-cookie', '<p>We use cookies (Google Analytics) to see how visitors find and use our site.</p><div><button type="button" data-c="no">Decline</button><button type="button" class="cv-yes" data-c="yes">Accept</button></div>');
    banner.setAttribute('role', 'region'); banner.setAttribute('aria-label', 'Cookie notice');
    d.body.appendChild(banner);
    banner.addEventListener('click', function (e) {
      var c = e.target.getAttribute('data-c'); if (!c) return;
      set('cvConsent', c);
      if (c === 'no') {
        window['ga-disable-G-JNXRMC7TVF'] = true;
        if (window.cvForgetSource) window.cvForgetSource();
        var host = location.hostname.replace(/^www\./, '');
        d.cookie.split(';').forEach(function (k) { k = k.split('=')[0].trim(); if (/^_ga/.test(k)) ['', ';domain=.' + host].forEach(function (dm) { d.cookie = k + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + dm; }); });
      }
      banner.remove(); banner = null; layout();
    });
  }

  /* Keep floating buttons clear of the phone Call/Text bar and the cookie banner */
  function layout() {
    var h = 0;
    d.querySelectorAll('.cv-sticky, .mobile-sticky-cta').forEach(function (s) {
      var cs = getComputedStyle(s), r = s.getBoundingClientRect();
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && cs.position === 'fixed' && r.height && r.top < innerHeight) h = Math.max(h, innerHeight - r.top);
    });
    root.style.setProperty('--cv-bottom', h + 'px');
    root.style.setProperty('--cv-banner', (banner ? banner.offsetHeight : 0) + 'px');
    /* the Call/Text bar already covers "contact" on phones */
    if (!panel.classList.contains('cv-open')) contact.hidden = h > 0;
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var max = root.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
      top.hidden = scrollY < 700;
      layout(); ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  addEventListener('load', onScroll);
  onScroll(); setTimeout(layout, 600);

  /* Photos fade in as they load */
  d.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
    if (img.complete || img.closest('.ba-slider')) return;
    img.classList.add('cv-fade');
    function show() { img.classList.add('cv-in'); }
    img.addEventListener('load', show); img.addEventListener('error', show); setTimeout(show, 5000);
  });
})();
