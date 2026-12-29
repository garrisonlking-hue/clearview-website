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
  /* Which pages answer the words typed: a named town first when a price or commercial word comes with it, then the pages with every word as typed,
     then the same with less and less punctuation, then a misspelled town and the closest pages. */
  var SMALL = /^(a|an|the|in|on|of|for|to|and|or|is|it|do|does|you|your|my|me|i|we|near|ct|conn|connecticut|how|much|what|whats|get|want|need|please)$/;
  var PRICE = /\b(price|prices|pricing|priced|cost|costs|rate|rates|charge|charges|how much)\b/, BIZ = /\b(commercial|business|businesses|office|offices|store|storefront)\b/;
  /* Every Connecticut town, so one without a page here is not taken for a misspelling of one that has a page. */
  var CT = 'andover,ansonia,ashford,avon,barkhamsted,beacon falls,berlin,bethany,bethel,bethlehem,bloomfield,bolton,bozrah,branford,bridgeport,bridgewater,bristol,brookfield,brooklyn,burlington,canaan,canterbury,canton,chaplin,cheshire,chester,clinton,colchester,colebrook,columbia,cornwall,coventry,cromwell,danbury,darien,deep river,derby,durham,eastford,east granby,east haddam,east hampton,east hartford,east haven,east lyme,easton,east windsor,ellington,enfield,essex,fairfield,farmington,franklin,glastonbury,goshen,granby,greenwich,griswold,groton,guilford,haddam,hamden,hampton,hartford,hartland,harwinton,hebron,kent,killingly,killingworth,lebanon,ledyard,lisbon,litchfield,lyme,madison,manchester,mansfield,marlborough,meriden,middlebury,middlefield,middletown,milford,monroe,montville,morris,naugatuck,new britain,new canaan,new fairfield,new hartford,new haven,newington,new london,new milford,newtown,norfolk,north branford,north canaan,north haven,north stonington,norwalk,norwich,old lyme,old saybrook,orange,oxford,plainfield,plainville,plymouth,pomfret,portland,preston,prospect,putnam,redding,ridgefield,rocky hill,roxbury,salem,salisbury,scotland,seymour,sharon,shelton,sherman,simsbury,somers,southbury,southington,south windsor,sprague,stafford,stamford,sterling,stonington,stratford,suffield,thomaston,thompson,tolland,torrington,trumbull,union,vernon,voluntown,wallingford,warren,washington,waterbury,waterford,watertown,westbrook,west hartford,west haven,weston,westport,wethersfield,willington,wilton,winchester,windham,windsor,windsor locks,wolcott,woodbridge,woodbury,woodstock'.split(',');
  /* Lower case, no accents, straight quotes and hyphens. Phones type curly ones. */
  function plain(x) {
    x = String(x).toLowerCase();
    if (x.normalize) x = x.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return x.replace(/[\u2018\u2019\u02bc\u2032]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2010-\u2015]/g, '-').trim();
  }
  /* Letters, numbers and single spaces only. */
  function bare(x) { return x.replace(/'/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  /* How many letters apart two words are, for a misspelled town. */
  function off(a, b) {
    var row = [], i, j, up, was;
    if (Math.abs(a.length - b.length) > 2) return 9;
    /* two letters swapped is one slip: "esat" */
    for (i = 0; a.length === b.length && i < a.length - 1; i++) if (a !== b && a.slice(0, i) + a[i + 1] + a[i] + a.slice(i + 2) === b) return 1;
    for (j = 0; j <= b.length; j++) row[j] = j;
    for (i = 1; i <= a.length; i++) {
      up = row[0]; row[0] = i;
      for (j = 1; j <= b.length; j++) { was = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, up + (a[i - 1] === b[j - 1] ? 0 : 1)); up = was; }
    }
    return row[b.length];
  }
  /* Once per page: its text ready to search, and the towns it is for. One page can cover several ("Mystic, Stonington & Groton"). */
  var towns = null;
  function prepare() {
    towns = [];
    index.forEach(function (p) {
      p.typed = (p.t + ' ' + p.d + ' ' + p.k).toLowerCase(); p.title = plain(p.t); p.all = p.title + ' ' + plain(p.d) + ' ' + plain(p.k); p.bare = ' ' + bare(p.all) + ' ';
      var m = /^(commercial-)?window-cleaning-(.+)-ct\.html$/.exec(p.u), n;
      if (!m || /^(cost|plans|subcontractor)$/.test(m[2])) return;
      n = /window cleaning (?:in )?(.+?), ct\b/.exec(p.title);
      n = n ? n[1].split(/,|&| and /).map(bare).filter(Boolean) : [];
      if (!n.length) n = [m[2].replace(/-/g, ' ')];
      towns.push({ u: p.u, biz: !!m[1], names: n, about: ' ' + bare(plain(p.d)) + ' ' });
    });
  }
  /* The home or commercial page that covers the most of the towns named; between equals, the page for the fewest towns. */
  function townPage(named, biz) {
    var best = '', most = 0, few = 0;
    towns.forEach(function (t) {
      if (t.biz !== biz) return;
      var s = 0; t.names.forEach(function (n) { if (named.indexOf(n) > -1) s += n.length; });
      if (s > most || (s && s === most && t.names.length < few)) { best = t.u; most = s; few = t.names.length; }
    });
    return best;
  }
  /* "old saybrok" is Old Saybrook, not a page with "old" on it. Two words that could be more than one town are taken out: no guess. */
  function twoWords(clean, all, away) {
    var w = clean.split(' '), i;
    function known(x) { return SMALL.test(x) || index.some(function (p) { return p.bare.indexOf(' ' + x + ' ') > -1; }); }
    function slip(x, y) { var o = x === y ? 0 : off(x, y); return o && (o > (y.length > 4 ? 2 : 1) || known(x)) ? 9 : o; }
    for (i = 0; i < Math.min(w.length - 1, 40); i++) {
      var near = 3, close = [];
      all.forEach(function (n) {
        var t = n.split(' '); if (t.length !== 2) return;
        var o = slip(w[i], t[0]) + slip(w[i + 1], t[1]);
        if (o < near) { near = o; close = []; }
        if (o === near && o < 3) close.push(n);
      });
      if (!close.length) continue;
      if (close.length > 1) close.forEach(function (n) { away.push(n); });
      w.splice(i, 2, close.length > 1 ? '' : close[0]);
    }
    return w.filter(Boolean).join(' ');
  }
  function find(q) {
    if (!towns) prepare();
    var typed = q.split(/\s+/), by = {}, got = [], all = [], named, hits;
    q = plain(q);
    var clean = bare(q), words = clean.split(' ');
    /* symbols alone, or one letter, name nothing; "$7" does */
    if (!clean || /^[a-z]$/.test(clean) || (clean.length < 2 && typed.length > 1)) return [];
    index.forEach(function (p) { by[p.u] = p; });
    towns.forEach(function (t) { t.names.forEach(function (n) { if (all.indexOf(n) < 0) all.push(n); }); });
    var other = CT.filter(function (n) { return all.indexOf(n) < 0; }), away = [], guess = false;
    /* every = all the words must be there; otherwise the pages with the most of them, whole words, or the beginning of one from five letters up */
    function rank(list, text, every) {
      return index.map(function (p) {
        var score = 0, n = 0;
        for (var i = 0; i < list.length; i++) {
          var w = list[i], x = p[text];
          if (every ? x.indexOf(w) < 0 : x.indexOf(' ' + w + (w.length > 4 ? '' : ' ')) < 0 && x.indexOf(' ' + w + 's ') < 0) { if (every) return null; continue; }
          n++; score += p.title.indexOf(list[i]) > -1 ? 10 : 1;
        }
        return n ? { p: p, s: score + (every ? 0 : n * 100) } : null;
      }).filter(Boolean).sort(function (a, b) { return b.s - a.s; });
    }
    hits = rank(typed, 'typed', true);
    if (!hits.length) {
      var asked = clean; clean = twoWords(clean, all.concat(other), away); guess = asked !== clean;
      words = clean.split(' ');
    }
    /* "west hartford" is not also "hartford", nor is "east hartford" */
    var left = ' ' + clean + ' ';
    named = all.concat(other).sort(function (a, b) { return b.length - a.length; }).filter(function (n) {
      if (left.indexOf(' ' + n + ' ') < 0) return false;
      left = left.split(' ' + n + ' ').join(' | '); return true;
    }).filter(function (n) { if (other.indexOf(n) < 0) return true; away.push(n); });
    var price = PRICE.test(clean), biz = BIZ.test(clean);
    function add(u) { if (u !== '' && by[u] && got.indexOf(by[u]) < 0) got.push(by[u]); }
    function addTown() {
      var home = townPage(named, false), work = townPage(named, true);
      if (biz) add(work);
      if (!home) towns.forEach(function (t) { if (!home && !t.biz && named.some(function (n) { return t.about.indexOf(' ' + n + ' ') > -1; })) home = t.u; });
      add(home || work);
      if (biz) { add('commercial.html'); if (price) add('commercial-window-cleaning-cost-ct.html'); }
      else if (price) add('window-cleaning-cost-ct.html');
      else add(work);
    }
    /* "farmington avenue offices" is a street on another town's page: words beyond the town keep what they find as typed */
    var extra = left.split(' ').some(function (w) { return w && w !== '|' && !PRICE.test(w) && !BIZ.test(w) && !SMALL.test(w) && !/^(windows?|cleaning|cleaners?|washing)$/.test(w); });
    if (named.length && (price || biz) && !(extra && hits.length)) addTown();
    if (clean.length > 1) {
      if (!hits.length) hits = rank(q.split(/\s+/), 'all', true);
      if (!hits.length) hits = rank(q.split(/\s+/).map(function (w) { return w.replace(/^[^a-z0-9$]+|[^a-z0-9%]+$/g, ''); }).filter(Boolean), 'all', true);
      if (!hits.length && !(guess && away.length)) hits = rank(words, 'bare', true);
    }
    if (!hits.length && !got.length) {
      /* what is left once the towns are taken out */
      words = left.split(' ').filter(Boolean).slice(0, 40);
      if (!named.length && !away.length) {
        var near = 3, close = [];
        words.forEach(function (w, i) {
          [w, w + (words[i + 1] || '')].forEach(function (x) {
            if (x.length > 4 && !PRICE.test(x) && !BIZ.test(x)) all.concat(other).forEach(function (n) {
              var o = off(x, n.replace(/ /g, ''));
              if (o > (n.length > 7 ? 2 : 1) || o > near) return;
              if (o < near) { near = o; close = []; }
              close.push(n);
            });
          });
        });
        /* one town, or no guess */
        close = close.filter(function (n, i) { return close.indexOf(n) === i; });
        if (close.length === 1 && all.indexOf(close[0]) > -1) named = close; else { away = close; guess = true; }
      }
      if (named.length) addTown();
      words = words.filter(function (w) { return w.length > 2 && !SMALL.test(w) && !/^(new|old|east|west|north|south)$/.test(w); });
      /* "skylight price": the skylight page, then the price guide */
      var rest = words.filter(function (w) { return !PRICE.test(w) && !BIZ.test(w); });
      if (!got.length && rest.length && (price || biz) && !away.length) {
        rank(rest, 'bare', false).slice(0, 5).forEach(function (h) { add(h.p.u); });
        if (biz) add('commercial.html');
        if (price) add(biz ? 'commercial-window-cleaning-cost-ct.html' : 'window-cleaning-cost-ct.html');
      }
      /* a town without its own page: a page that mentions it if the name was typed right, the guide asked for, the list of towns */
      if (away.length && !named.length) {
        if (!guess) [true, false].forEach(function (work) {
          towns.forEach(function (t) {
            /* South Windsor's page is not a page about Windsor */
            if (t.biz === work && (biz || !work) && away.some(function (n) { return by[t.u].bare.indexOf(' ' + n + ' ') > -1 && t.names.join().indexOf(n) < 0; })) add(t.u);
          });
        });
        if (biz) add('commercial.html');
        if (price) add(biz ? 'commercial-window-cleaning-cost-ct.html' : 'window-cleaning-cost-ct.html');
        add('areas.html');
      }
      hits = rank(words, 'bare', false);
    }
    hits.forEach(function (h) { if (got.indexOf(h.p) < 0) got.push(h.p); });
    return got.slice(0, 8);
  }
  function run() {
    var q = input.value.toLowerCase().trim();
    if (!index) return;
    if (q.length < 2) return msg('Type a service or town.');
    var hits = find(q);
    if (!hits.length) return msg('Nothing found. Call or text ' + PHONE + ' and we will help.');
    out.innerHTML = hits.map(function (p) { return '<a href="/' + esc(p.u) + '"><b>' + esc(p.t) + '</b><span>' + esc(p.d) + '</span></a>'; }).join('');
  }
  function load() {
    msg('<span class="cv-spin"></span> Loading...');
    fetch('/cv-search.json').then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { index = j; run(); })
      .catch(function () { msg('Search did not load. <button type="button" class="cv-retry">Try again</button>', 'cv-error'); out.querySelector('.cv-retry').onclick = load; });
  }
  /* The page menu: shut it before the search opens, and hand the keyboard back to its button. */
  var menu = d.getElementById('mobileMenu');
  function closeMenu() {
    if (!menu || !menu.classList.contains('open')) return;
    var x = menu.querySelector('.mobile-menu-close'), b = d.querySelector('.mobile-btn, .mobile-toggle');
    if (typeof window.closeMobileMenu === 'function') window.closeMobileMenu(); else if (x) x.click();
    menu.classList.remove('open');
    if (b) b.focus({ preventScroll: true });
  }
  function openSearch() { if (search.classList.contains('cv-open')) return input.focus(); closeMenu(); last = d.activeElement; closePanel(); search.classList.add('cv-open'); input.focus(); if (!index) load(); else run(); }
  function closeSearch() { search.classList.remove('cv-open'); if (last) last.focus({ preventScroll: true }); }
  input.addEventListener('input', run);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = out.querySelector('a'); if (a) location.href = a.href; } });
  search.querySelector('.cv-x').onclick = closeSearch;
  search.addEventListener('click', function (e) { if (e.target === search) closeSearch(); });
  /* Results and the menu's last lines stop above the phone quote and call bar, which sits on top of both (on the lights page the cookie box does too). */
  search.style.paddingBottom = 'calc(var(--cv-bottom, 0px) + 12px)';
  search.querySelector('.cv-box').style.maxHeight = 'min(80vh, 100%)';
  if (menu) {
    var link = el('a', '', 'Search the site'), shut = menu.querySelector('.mobile-menu-close');
    link.href = '#search'; link.setAttribute('role', 'button');
    link.onclick = function (e) { e.preventDefault(); openSearch(); };
    link.onkeydown = function (e) { if (e.key === ' ') { e.preventDefault(); openSearch(); } };
    /* first line, so it shows on the shortest screen without scrolling */
    menu.insertBefore(link, shut ? shut.nextSibling : menu.firstChild);
    if (shut) shut.style.flexShrink = '0';
    menu.style.paddingBottom = 'calc(var(--cv-bottom, 0px) + var(--cv-banner, 0px) + 2rem)';
  }
  /* The quote and call bar shows above the search and the menu: shut both, so the form it scrolls to can be seen. */
  d.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.cv-sticky, .mobile-sticky-cta, .cv-skip, .skip-link')) return;
    search.classList.remove('cv-open'); closeMenu();
  });
  if (window.innerWidth > 760) fab('Search the site', '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', openSearch);

  /* Contact button + copy buttons */
  var panel = el('div', 'cv-panel', '<h2>Contact Clear View</h2><button type="button" class="cv-x" aria-label="Close contact box">&times;</button>' +
    '<a class="cv-main-cta" href="/quote.html">Get a free quote</a><a href="tel:' + TEL + '">Call ' + PHONE + '</a><a href="sms:' + TEL + '">Text us</a>' +
    '<div class="cv-row"><button type="button" data-copy="' + PHONE + '">Copy phone number</button><button type="button" data-copy="' + EMAIL + '">Copy email address</button></div>');
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Contact');
  d.body.appendChild(panel);
  var contact = el('button', 'cv-fab cv-contact', icon('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>') + 'Contact');
  contact.type = 'button'; stack.appendChild(contact);
  function closePanel() { panel.classList.remove('cv-open'); contact.hidden = false; layout(); }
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
