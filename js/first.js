/* The first picture of a page that is loaded again: the page as it was left, at the place where it was left.
   When a page is left, its markup is kept for this tab (sessionStorage). On the next load of the same address, in the same version, language, width and on the same day
   it is put back before anything is drawn; the site then builds the same page in one go in its place, so a reload shows no empty page and no jump.
   Without a kept page only the logo is drawn here, because the scripts that draw it for good come later. */
(function () {
  'use strict';
  const D = document, R = D.documentElement, KEY = 'narx.page', O = window.NARX_OPEN || {}, PARTS = { head: 'header.top', app: '#app', foot: 'footer.site', tabs: '.tabbar' };
  const F = window.NARX_FIRST = { kept: null, shown: null, y: 0 }, $ = s => D.querySelector(s), ver = ((D.currentScript && D.currentScript.src) || '').split('?')[1] || '';
  // the place and the width as they were last seen: a browser that is asked for them while the page is being left lays the whole page out once more first
  let wide = R.clientWidth; addEventListener('scroll', () => { F.y = Math.round(scrollY); }, { passive: true }); addEventListener('resize', () => { wide = R.clientWidth; });
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme:dark)') : { matches: false }; let night = mq.matches; if (mq.addEventListener) mq.addEventListener('change', e => { night = e.matches; });
  const id = () => [ver, location.pathname + location.search, location.hash || '#home', wide, new Date().toDateString(), R.classList.contains('winter'), night].join('|');
  // maps and drawn charts cannot be kept as markup; the team's pages are not kept at all
  const SKIP = { stores: 1, insights: 1, admin: 1, collect: 1, account: 1 };
  const free = () => { const h = D.getElementById('hold'); if (h) h.remove(); };
  const drop = () => { try { sessionStorage.removeItem(KEY); } catch (e) { } };

  // until the page is put back the browser goes on showing the picture from before the reload (the link is set at the top of index.html); a browser that cannot wait hides the page meanwhile
  const HOLDS = (() => { try { const l = D.createElement('link'); return 'blocking' in l && l.relList.supports('expect'); } catch (e) { return false; } })();
  // what moves once (a receipt being printed, labels fading in) has moved already
  F.still = () => { try { D.getAnimations().forEach(a => { const t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime)) a.finish(); }); } catch (e) { } };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  try {
    const s = O.active ? null : JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (s && s.id === id()) {
      const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], y = nav && nav.type === 'navigate' ? 0 : s.y, letters = window.NARX_LETTERS, from = performance.now(); let shown = false, drawn;
      R.classList.add('kept'); R.classList.remove('low'); if (HOLDS) R.classList.remove('keep');
      for (const k in PARTS) { const e = $(PARTS[k]); if (e && s[k]) e.innerHTML = s[k]; }
      D.body.insertAdjacentHTML('beforeend', (s.side || '') + (s.help || '')); R.lang = s.lang; D.title = s.title; D.body.dataset.route = s.route; ['past-hero', 'reading'].forEach(c => { if (s.body.includes(c)) D.body.classList.add(c); }); const l = D.getElementById('langSel'); if (l) l.value = s.sel;
      F.kept = s; F.shown = new Promise(r => { drawn = r; }); // the site starts after this picture has gone out to the screen (js/boot.js): its long first task would hold the picture back
      const show = () => {
        if (shown) return; shown = true; R.classList.remove('keep'); free(); F.still(); setTimeout(drawn, 400);
        try { new PerformanceObserver(l => { if (l.getEntriesByName('first-contentful-paint').length) drawn(); }).observe({ type: 'paint', buffered: true }); } catch (e) { requestAnimationFrame(() => setTimeout(drawn, 0)); }
      };
      // to the place where it was; the photos that are seen there are put on the screen together with everything else
      const place = () => {
        if (y) scrollTo(0, F.y = y); const w = innerWidth, h = innerHeight, see = Array.from(D.querySelectorAll('#app img')).filter(i => { const r = i.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < h && r.right > 0 && r.left < w; });
        see.forEach(i => { i.loading = 'eager'; i.decoding = 'sync'; }); return Promise.race([Promise.all(see.map(i => i.decode ? i.decode().catch(() => 0) : 0)), wait(200)]);
      };
      // With other letters in their place the lines would be longer and the place on the page another one, so they are waited for. They take a moment even out of the browser's store,
      // and the end of the page is held for that time by a script of one word, written in while the page is still read: after the end the browser would draw whatever there is.
      // (document.fonts.ready is no help here: before it answers the browser lays the whole page out once.)
      Promise.race([letters || 0, wait(350)]).then(place).then(show, show);
      F.turn = () => { const me = D.currentScript; if (me && /^blob:/.test(me.src)) { URL.revokeObjectURL(me.src); me.remove(); } if (!shown && performance.now() - from < 600) D.write('<script src="' + URL.createObjectURL(new Blob(['NARX_FIRST.turn()'], { type: 'text/javascript' })) + '"><\/script>'); }; F.turn();
    }
  } catch (e) { F.kept = null; R.classList.remove('kept'); }
  if (!F.kept && window.NARX_BRAND && window.NARX_BRAND.lockup) D.querySelectorAll('[data-logo]').forEach(e => { e.innerHTML = window.NARX_BRAND.lockup(+e.dataset.logo); });
  if (!F.kept) { R.classList.remove('keep', 'low'); free(); } drop();

  function keep() {
    const N = window.NARX, r = D.body.dataset.route, app = $('#app'); drop();
    if (!N || !R.classList.contains('ready') || O.active || !r || SKIP[r] || !app || app.querySelector('canvas,.loading')) return;
    const s = { id: id(), route: r, lang: R.lang, title: D.title, sel: (D.getElementById('langSel') || {}).value, y: F.y, past: D.body.classList.contains('past-hero'), body: Array.from(D.body.classList) }, v = N.vitrine && N.vitrine.state();
    if (v) { s.vi = v.i; s.auto = v.auto; }
    if (N.chosen) s.chosen = N.chosen; // filters, sorting and the like: N.own in js/core.js
    app.querySelectorAll('input,select').forEach(e => { // what is chosen in a field is not part of the markup by itself; what is typed into a form is not kept
      if (e.closest('form')) return; if (e.tagName === 'SELECT') Array.from(e.options).forEach(o => o.toggleAttribute('selected', o.selected)); else if (/checkbox|radio/.test(e.type)) e.toggleAttribute('checked', e.checked); else if (/text|search/.test(e.type)) e.setAttribute('value', e.value);
    });
    for (const k in PARTS) { const e = $(PARTS[k]); s[k] = e ? e.innerHTML : ''; }
    const chat = $('.as-root:not(.on) .as-launch'); if (chat) s.help = '<div class="as-root">' + chat.outerHTML + '</div>'; // the assistant's button; js/assistant-ui.js puts its own in the place of this one
    s.side = Array.from(D.querySelectorAll('.w-side')).map(e => e.outerHTML).join(''); // the festive columns beside the page (js/winter.js)
    if (s.app.length > 1500000) return; // about three megabytes in memory: such a page is built anew
    try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { drop(); }
  }
  let left = false; addEventListener('pagehide', () => { keep(); left = true; }); addEventListener('pageshow', () => { left = false; });
  D.addEventListener('visibilitychange', () => { if (D.hidden && !left) keep(); }); // a phone may close a page in the background without a word
})();
