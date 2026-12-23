/* The first picture of a page that is loaded again: the page as it was left, at the place where it was left.
   When a page is left, its markup is kept for this tab (sessionStorage). On the next load of the same address, in the same version, language, width and on the same day
   it is put back before anything is drawn; the site then builds the same page in one go in its place, so a reload shows no empty page and no jump.
   Without a kept page only the logo is drawn here, because the scripts that draw it for good come later. */
(function () {
  'use strict';
  const D = document, R = D.documentElement, KEY = 'narx.page', O = window.NARX_OPEN || {}, PARTS = { head: 'header.top', app: '#app', foot: 'footer.site', tabs: '.tabbar' };
  const F = window.NARX_FIRST = { kept: null }, $ = s => D.querySelector(s), ver = ((D.currentScript && D.currentScript.src) || '').split('?')[1] || '';
  const night = () => !!(window.matchMedia && matchMedia('(prefers-color-scheme:dark)').matches);
  const id = () => [ver, location.pathname + location.search, location.hash || '#home', R.clientWidth, new Date().toDateString(), R.classList.contains('winter'), night()].join('|');
  // maps and drawn charts cannot be kept as markup; the team's pages are not kept at all
  const SKIP = { stores: 1, insights: 1, admin: 1, collect: 1, account: 1 };
  const drop = () => { try { sessionStorage.removeItem(KEY); } catch (e) { } };

  try {
    const s = O.active ? null : JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (s && s.id === id()) {
      for (const k in PARTS) { const e = $(PARTS[k]); if (e && s[k]) e.innerHTML = s[k]; }
      if (s.side) D.body.insertAdjacentHTML('beforeend', s.side); R.lang = s.lang; D.body.dataset.route = s.route; if (s.past) D.body.classList.add('past-hero'); const l = D.getElementById('langSel'); if (l) l.value = s.sel;
      F.kept = s; const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], y = nav && nav.type === 'navigate' ? 0 : s.y;
      // shown as soon as its letters are there (they are in the browser's store): with others in their place the lines would be longer and the place on the page another one
      let shown = false; const show = () => { if (shown) return; shown = true; R.classList.add('kept'); if (y) scrollTo(0, y); R.classList.remove('keep'); };
      if (D.body.offsetHeight && D.fonts && D.fonts.status === 'loading') { D.fonts.ready.then(show); setTimeout(show, 350); } else show();
    }
  } catch (e) { F.kept = null; }
  if (!F.kept && window.NARX_BRAND && window.NARX_BRAND.lockup) D.querySelectorAll('[data-logo]').forEach(e => { e.innerHTML = window.NARX_BRAND.lockup(+e.dataset.logo); });
  if (!F.kept) R.classList.remove('keep'); drop();

  function keep() {
    const N = window.NARX, r = D.body.dataset.route, app = $('#app'); drop();
    if (!N || !R.classList.contains('ready') || O.active || !r || SKIP[r] || !app || app.querySelector('canvas,.loading')) return;
    const s = { id: id(), route: r, lang: R.lang, sel: (D.getElementById('langSel') || {}).value, y: Math.round(scrollY), past: D.body.classList.contains('past-hero') }, v = N.vitrine && N.vitrine.state();
    if (v) { s.vi = v.i; s.auto = v.auto; }
    for (const k in PARTS) { const e = $(PARTS[k]); s[k] = e ? e.innerHTML : ''; }
    s.side = Array.from(D.querySelectorAll('.w-side')).map(e => e.outerHTML).join(''); // the festive columns beside the page (js/winter.js)
    if (s.app.length > 1500000) return; // about three megabytes in memory: such a page is built anew
    try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { drop(); }
  }
  addEventListener('pagehide', keep);
  D.addEventListener('visibilitychange', () => { if (D.hidden) keep(); }); // a phone may close a page in the background without a word
})();
