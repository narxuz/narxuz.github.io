/* NARX shell: router, header, language, area selector, drawer, legal dialogs, intro trigger. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, R = N.routes, esc = N.esc, D = window.NARX_DATA, t = N.t;
  const TITLES = {
    home: ['hero.title', 'hero.sub2'], where: ['mx.title', 'mx.sub'], compare: ['cp.title', 'hero.sub2'], categories: ['ct.title', 'ct.formula'], cat: ['ct.title', 'ct.formula'],
    basket: ['bk.title', 'bk.intro'], insights: ['nav.insights', 'home.insD'], business: ['bz.kicker', 'bz.hsub'], admin: ['nav.admin', 'demo.banner'],
    about: ['nav.about', 'foot.desc'], stores: ['nav.stores', 'rs.intro'], account: ['acc.title', 'acc2.lead'], products: ['pl.title', 'pl.meta'], methodology: ['mt.title', 'mt.lead'], product: ['nav.products', 'pl.meta'],
    faq: ['faq.title', 'faq.lead'], contact: ['ct2.title', 'ct2.lead'], vs: ['cmp.title', 'cmp.lead'],
    staples: ['sb.title', 'sb.listD'], collect: ['cl.title', 'cl.lead'], terms: ['lg.termsT', 'lg.review'], privacy: ['lg.privT', 'lg.review'], feedback: ['fb.title', 'fb.lead']
  };
  N.setMeta = d => { const m = document.querySelector('meta[name=description]'); if (m) m.setAttribute('content', d); };
  N.setLd = obj => {
    let s = document.getElementById('ld'); if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'ld'; document.head.appendChild(s); }
    s.textContent = obj ? JSON.stringify(obj).replace(/</g, '\\u003c') : JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'NARX', inLanguage: ['en', 'ru', 'uz'] });
  };
  N.setDistrict = d => { S.district = d; N.save(); document.getElementById('locLabel').textContent = d ? N.dn(d) : t('hdr.allCity'); };

  // admin code (about 140 KB) loads only when an admin page is opened
  let adminLoading = null;
  N.loadAdmin = function () {
    if (R.admin) return Promise.resolve();
    // the team's tools work on the source rows, so those load first and the catalogue is rebuilt from them
    const rows = window.NARX_REAL.hasRows() ? [] : ['js/parse.js', 'js/real-rows.js', 'js/names-en.js'];
    if (!adminLoading) adminLoading = rows.concat(['js/i18n-admin.js', 'js/admin.js', 'js/admin-real.js']).reduce((p, src) => p.then(() => new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = src; sc.onload = res; sc.onerror = () => rej(new Error('load ' + src)); document.body.appendChild(sc); })), Promise.resolve()).then(() => { if (rows.length) N.rebuild({ real: true }); });
    return adminLoading;
  };
  // store locations (about 300 KB) load after the page is ready, or at once when the store map is opened
  let locLoading = null;
  N.loadStores = function () {
    if (N.locLoaded && N.locLoaded()) return Promise.resolve();
    if (!locLoading) locLoading = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'js/stores-data.js'; sc.onload = res; sc.onerror = () => { locLoading = null; rej(new Error('load stores')); }; document.body.appendChild(sc); })
      .then(() => N.later(() => { const el = document.getElementById('locTeaser'); if (el && N.locTeaserHtml) el.innerHTML = N.locTeaserHtml(); }));
    return locLoading;
  };
  function route() {
    const h = decodeURIComponent((location.hash || '#home').slice(1)) || 'home';
    let name = h, param = '';
    const i = h.indexOf('-'); if (i > 0) { name = h.slice(0, i); param = h.slice(i + 1); }
    if (name === 'p') name = 'product';
    if (name === 'product' && !N.P[param] && N.P[N.pid(param)]) { location.replace('#p-' + N.pid(param)); return; } // moved when chains were matched
    if (name === 'stores' && N.locLoaded && !N.locLoaded()) { N.view('<div class="wrap loading" aria-busy="true"><div class="skel" style="height:44px;width:40%"></div><div class="skel" style="height:520px"></div><p class="muted">' + t('loc.loading') + '</p></div>'); N.loadStores().then(route, () => { N.closeModal(); R.stores(param); }); return; }
    // the admin demo is for the NARX team only: visitors who open #admin directly see a short note instead (team mode is switched on in Price check)
    if (name === 'admin' && !N.team()) { N.closeModal(); N.setLd(null); document.title = t('adm.gateT') + ' · NARX'; N.view('<div class="wrap stack-m" style="padding:56px 0 72px;max-width:640px"><h1>' + N.esc(t('adm.gateT')) + '</h1><p class="lead">' + N.esc(t('adm.gateD')) + '</p><div class="row" style="gap:10px"><a class="btn lime" href="#home">' + N.esc(t('adm.gateHome')) + '</a><a class="btn ghost" href="#contact">' + N.esc(t('nav.contact')) + '</a></div></div>'); return; }
    if (name === 'admin' && !R.admin) { N.view('<div class="wrap loading" aria-busy="true"><div class="skel" style="height:44px;width:50%"></div><div class="skel" style="height:220px"></div></div>'); N.loadAdmin().then(route, () => { adminLoading = null; R.notFound(); }); return; }
    N.closeModal();
    N.setLd(null);
    const tt = TITLES[name] || TITLES.home; document.title = (name === 'home' ? 'NARX — ' + t(tt[0]) : t(tt[0]) + ' · NARX'); N.setMeta(t(tt[1]));
    const navKey = name === 'product' || name === 'vs' || name === 'where' ? 'products' : name === 'cat' ? 'categories' : ['methodology', 'faq', 'contact', 'business'].includes(name) ? 'about' : name;
    document.body.dataset.route = name;
    document.querySelectorAll('nav.main a, .tabbar a').forEach(a => { if (a.dataset.r === navKey) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    try {
      if (name === 'cat') R.cat(param);
      else if (R[name]) R[name](param);
      else R.notFound();
    } catch (e) {
      console.error(e);
      N.view('<div class="wrap empty" style="padding:96px 16px"><h2>' + t('err.page') + '</h2><p style="margin-top:8px">' + t('err.pageD') + '</p><p style="margin-top:16px"><a class="btn" href="#home">' + t('nf.home') + '</a></p></div>');
    }
    if (N.scrollToId) { const el = document.getElementById(N.scrollToId); N.scrollToId = null; if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60); }
    heroSearch();
    const main = document.getElementById('app'); if (main && (document.activeElement === document.body || !document.contains(document.activeElement))) main.focus({ preventScroll: true });
  }
  N.go = route;

  /* ---------- moving between pages ----------
     The old page gives way to the new one while the header, the snow and the side decorations stay still, and the picture of the chosen product flies
     to its place on the product page (and back). Browsers without view transitions, and people who asked for less motion, simply get the next page.
     "Back" returns to the place on the page the visitor left. */
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  let turns = 0, flight = null, spots = {}, at = (history.state && history.state.i) || 0, top = at;
  if (document.startViewTransition) document.documentElement.classList.add('has-vt'); // the page itself needs no fade then
  try { history.scrollRestoration = 'manual'; spots = JSON.parse(sessionStorage.getItem('narx.spots') || '{}'); } catch (e) { spots = {}; }
  if (!at) { at = top = Math.max.apply(null, Object.keys(spots).map(Number).concat([0])) + 1; try { history.replaceState({ i: at }, ''); } catch (e) { } }
  let spotT = 0;
  addEventListener('scroll', () => { if (!spotT) spotT = setTimeout(() => { spotT = 0; if (!document.documentElement.classList.contains('vt')) spots[at] = Math.round(scrollY); }, 120); }, { passive: true });
  addEventListener('pagehide', () => { spots[at] = window.NARX_FIRST ? window.NARX_FIRST.y : Math.round(scrollY); try { const k = Object.keys(spots).map(Number).sort((a, b) => b - a).slice(0, 40), o = {}; k.forEach(i => { o[i] = spots[i]; }); sessionStorage.setItem('narx.spots', JSON.stringify(o)); } catch (e) { } });
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#p-"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const box = a.closest('.pcard,.fl-t,.vg,tr,li') || a, pic = box.querySelector('.pic'); flight = pic ? { pic, t: Date.now() } : null;
  }, true);
  const goodsPic = () => document.querySelector('#app .pp-pic .pic');
  const inView = el => { const r = el.getBoundingClientRect(); return r.width > 8 && r.bottom > 70 && r.top < innerHeight; };
  function travel() {
    const i = history.state && history.state.i, back = !!i && i !== at;
    if (i) at = i; else { at = top = Math.max(top, at) + 1; try { history.replaceState({ i: at }, ''); } catch (e) { } }
    const from = flight && Date.now() - flight.t < 1500 && flight.pic.isConnected && inView(flight.pic) ? flight.pic : null; flight = null;
    const old = !from && back ? goodsPic() : null, id = old && (document.querySelector('#app .pp') || {}).dataset; // leaving a product page with "back"
    // a new page always opens at its top, "back" at the place that was left; a link to a part of a page scrolls there by itself
    let moved = false; const step = () => { moved = true; const part = !!N.scrollToId; N.whole = part || (back && spots[at] > 200); route(); N.whole = false; if (N.dress) N.dress(); if (!part) window.scrollTo(0, back ? spots[at] || 0 : 0); };
    if (!document.startViewTransition || calm() || document.hidden || document.body.classList.contains('intro-on')) { step(); return; }
    const root = document.documentElement, name = (el, v) => { if (el) el.style.viewTransitionName = v; }, turn = ++turns; let to = null;
    const first = from || (old && inView(old) && !old.querySelector('.phb.w') ? old : null); // a photo on white cannot leave the warm window without its white square
     root.classList.add('vt'); root.classList.toggle('vt-w', !!(first && first.querySelector('.phb.w'))); name(first, 'v-good');
    let tr; try {
      tr = document.startViewTransition(() => {
        name(from, ''); step();
        if (from) to = goodsPic();
        else if (old && id && id.p) { const a = Array.from(document.querySelectorAll('#app a[href="#p-' + CSS.escape(id.p) + '"]')).map(x => (x.closest('.pcard,.fl-t,.vg,tr,li') || x).querySelector('.pic')).find(x => x && inView(x)); to = a || null; }
        name(to, 'v-good');
      });
    } catch (e) { root.classList.remove('vt'); step(); return; }
    setTimeout(() => { if (!moved) tr.skipTransition(); }, 700); // a browser that draws nothing right now still changes the page
    const done = () => { name(to, ''); if (turn === turns) root.classList.remove('vt'); };
    tr.ready.catch(() => { }); tr.updateCallbackDone.catch(() => { }); tr.finished.then(done, done);
  }
  // On the home page the search field in the header appears once the big one has scrolled away
  let heroIO = null;
  function heroSearch() {
    if (heroIO) { heroIO.disconnect(); heroIO = null; } if (!(window.NARX_FIRST && window.NARX_FIRST.kept)) document.body.classList.remove('past-hero'); // on a page that was put back the field is there already
    const box = document.getElementById('heroSearch'), el = box && box.closest('.sbox'); if (!el || !window.IntersectionObserver) return;
    heroIO = new IntersectionObserver(es => document.body.classList.toggle('past-hero', !es[0].isIntersecting && es[0].boundingClientRect.top < 0), { rootMargin: '-60px 0px 0px 0px' }); heroIO.observe(el);
  }

  // On a phone the round question button steps aside while the page is read downwards and comes back on the way up
  let wasY = (window.NARX_FIRST && window.NARX_FIRST.kept && window.NARX_FIRST.y) || 0;
  addEventListener('scroll', () => { const y = Math.max(0, scrollY), d = y - wasY; if (Math.abs(d) < 8) return; wasY = y; document.body.classList.toggle('reading', d > 0 && y > 320); }, { passive: true });

  function applyLang() {
    document.documentElement.lang = S.lang === 'uz' ? 'uz-Latn' : S.lang;
    const strip = document.getElementById('demoStrip'); if (strip) { strip.dataset.i18n = 'demo.banner2'; strip.hidden = !N.demoOn(); } // shown only while sample stores are switched on
    document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n, e.dataset.i18nX ? { x: e.dataset.i18nX } : null); });
    document.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-al]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.i18nAl)); });
    document.querySelectorAll('[data-i18n-alt]').forEach(e => { e.alt = t(e.dataset.i18nAlt); });
    document.querySelectorAll('[data-logo]').forEach(e => { e.innerHTML = N.logo(+e.dataset.logo); });
    document.getElementById('locLabel').textContent = S.district ? N.dn(S.district) : t('hdr.allCity');
    document.getElementById('langSel').value = S.lang;
    const og = document.querySelector('meta[property="og:locale"]'); if (og) og.content = { en: 'en_US', ru: 'ru_RU', uz: 'uz_UZ' }[S.lang];
  }
  N.setLang = function (l) { if (!['en', 'ru', 'uz'].includes(l)) return; S.lang = l; N.save(); N.rebuild(); applyLang(); N.badge(); route(); if (N.cart && N.cart.isOpen) N.cart.render(); (N.onLang || []).forEach(f => f()); };

  function openDrawer() {
    const links = [['home', 'nav.home'], ['compare', 'nav.search'], ['products', 'nav.products'], ['stores', 'nav.stores'], ['basket', 'nav.basket'], ['staples', 'nav.staples'], ['insights', 'nav.insights'], ['business', 'nav.business'], ['about', 'nav.about'], ['faq', 'nav.faq'], ['contact', 'nav.contact'], ['methodology', 'foot.data'], ['categories', 'nav.categories'], ['vs', 'cmp.title'], ['account', 'nav.account'], ['admin', 'nav.admin']].filter(([h]) => h !== 'admin' || N.team()).concat(N.team() ? [['collect', 'nav.collect']] : []);
    const bx = N.modal('<div class="row between"><span style="color:var(--brand)">' + N.logo(26) + '</span><button class="btn sm" data-close>' + t('nav.close') + '</button></div><h3 id="modalTitle" class="sr">' + t('nav.menu') + '</h3><nav class="drawer" style="margin-top:10px" aria-label="' + esc(t('nav.menu')) + '">' + '<button type="button" class="drawer-ask" data-ask="">' + esc(t('nav.ask')) + '</button>' + links.map(([h, k]) => '<a href="#' + h + '">' + esc(t(k)) + '</a>').join('') + '</nav>' +
      '<div class="row" style="margin-top:16px">' + (N.demoOn() ? '<button class="btn sm" id="dLoc">' + esc(t('hdr.area')) + ': ' + esc(S.district ? N.dn(S.district) : t('hdr.allCity')) + '</button>' : '') + '<div class="seg" role="group" aria-label="' + esc(t('hdr.lang')) + '">' + ['en', 'ru', 'uz'].map(l => '<button data-lang="' + l + '" aria-pressed="' + (S.lang === l) + '">' + l.toUpperCase() + '</button>').join('') + '</div></div>');
    if (bx.querySelector('#dLoc')) bx.querySelector('#dLoc').addEventListener('click', () => { N.closeModal(); openLoc(); });
    bx.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { N.closeModal(); N.setLang(b.dataset.lang); }));
  }
  function openLoc() {
    const counts = {}; N.stores.forEach(s => { counts[s.district] = (counts[s.district] || 0) + 1; });
    const bx = N.modal('<h3 id="modalTitle">' + t('area.title') + '</h3><p class="small muted" style="margin:6px 0 14px">' + t('area.intro', { c: D.CITIES_PLANNED.map(N.dn).join(', ') }) + '</p>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px"><button class="pill" data-d="" aria-pressed="' + (!S.district) + '">' + esc(t('hdr.allCity')) + '</button>' +
      D.DISTRICTS.map(d => '<button class="pill" data-d="' + esc(d) + '" aria-pressed="' + (S.district === d) + '">' + esc(N.dn(d)) + ' <span class="tiny" style="opacity:.7;margin-left:4px">' + (counts[d] || 0) + '</span></button>').join('') + '</div><p class="tiny muted" style="margin-top:10px">' + t('area.note') + '</p><div class="row end" style="margin-top:14px"><button class="btn" data-close>' + t('c.close') + '</button></div>');
    bx.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { N.setDistrict(b.dataset.d); N.closeModal(); N.toast(b.dataset.d ? t('area.toastD', { d: N.dn(b.dataset.d) }) : t('area.toastAll'), 'ok'); route(); }));
  }
  const LEGAL = { terms: ['legal.terms', 'legal.termsB'], privacy: ['legal.privacy', 'legal.privacyB'], method: ['legal.method', 'legal.methodB'] };

  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]'); if (add) { e.preventDefault(); N.addToBasket(add.dataset.add, 1, { from: add, store: add.dataset.store || null }); return; }
    if (e.target.closest('[data-close]')) { e.preventDefault(); N.closeModal(); return; }
    if (e.target.id === 'modal') { N.closeModal(); return; }
    if (e.target.closest('[data-clear-district]')) { N.setDistrict(''); route(); return; }
    const lg = e.target.closest('[data-legal]'); if (lg) { const [a, b] = LEGAL[lg.dataset.legal]; N.modal('<h3 id="modalTitle">' + esc(t(a)) + '</h3><p class="muted" style="margin:10px 0 18px">' + esc(t(b)) + '</p><div class="row end"><button class="btn" data-close>' + t('c.close') + '</button></div>'); return; }
    if (e.target.closest('[data-focus-search]')) N.focusSearch = true;
    const q = e.target.closest('a[data-q]'); if (q) { N.setQ(q.dataset.q); N.remember(q.dataset.q); }
    const lnk = e.target.closest('a[href^="#"]');
    if (lnk && lnk.getAttribute('href') === location.hash && !e.defaultPrevented) { e.preventDefault(); route(); }
  });
  document.addEventListener('keydown', e => {
    const m = document.getElementById('modal');
    if (e.key === 'Escape' && !m.hidden) N.closeModal();
    if (e.key === 'Tab' && !m.hidden) {
      const f = m.querySelectorAll('a[href],button:not([disabled]),input,select,textarea'); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName) && !document.getElementById('intro')) { const hs = document.getElementById('hsearch'); if (hs && hs.offsetParent) { e.preventDefault(); hs.focus(); } }
  });
  window.addEventListener('hashchange', travel);

  /* header & footer wiring */
  N.bindSearch(document.getElementById('hsearch'), { list: document.getElementById('hsearch-l') });
  document.getElementById('langSel').addEventListener('change', e => N.setLang(e.target.value));
  // The chains publish one price list for the whole city, so there is no district to choose: the pin opens the map of their shops.
  // Districts matter only for the sample stores of the demo mode.
  if (!N.demoOn() && S.district) { S.district = ''; N.save(); }
  document.getElementById('locBtn').addEventListener('click', () => { if (N.demoOn()) openLoc(); else location.hash = 'stores'; });
  document.getElementById('menuBtn').addEventListener('click', openDrawer);
  document.getElementById('moreBtn').addEventListener('click', openDrawer);
  document.getElementById('founderCopy').addEventListener('click', () => N.copy('abduhakimhakimov5@gmail.com', t('founder.copied')));
  document.getElementById('replayIntro').addEventListener('click', () => { try { sessionStorage.removeItem('narx.intro'); } catch (er) { } if (location.hash !== '#home' && location.hash !== '') location.hash = 'home'; window.scrollTo(0, 0); setTimeout(N.intro, 60); });

  /* label stacked table cells for the phone card layout */
  const labelCells = () => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, q = c; while ((q = q.previousElementSibling)) i += q.colSpan; const tb = c.closest('table'), hc = tb && tb.tHead && tb.tHead.rows[0] ? tb.tHead.rows[0].cells[i] : null; c.dataset.l = hc ? hc.textContent.replace(/[↑↓]/g, '').trim() : ''; } };
  new MutationObserver(labelCells).observe(document.getElementById('app'), { childList: true, subtree: true });

  // a page that is loaded again stands at the place where it was; a page kept by js/first.js is already on the screen and is built in its place in one go
  const kept = window.NARX_FIRST && window.NARX_FIRST.kept, again = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type, y = kept ? Math.round(scrollY) : again && again !== 'navigate' ? spots[at] || 0 : 0;
  const near = kept && document.getElementById('locTeaser'), was = near ? near.innerHTML : ''; // the nearest shops come later from their own file: until then they stay as they were
  if (!kept && !(window.NARX_OPEN && window.NARX_OPEN.active)) { const c = document.documentElement.classList; c.add('first'); setTimeout(() => c.remove('first'), 900); }
  N.whole = !!kept || y > 200; applyLang(); N.badge(); route(); if (N.applyCyr) N.applyCyr(); N.whole = false; if (N.dress) N.dress(); if (was) { const e = document.getElementById('locTeaser'); if (e) e.innerHTML = was; } if (y) window.scrollTo(0, y);
  (window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => { N.loadStores().catch(() => { }); setTimeout(N.warmSearch, 900); }, { timeout: 3000 });
})();
