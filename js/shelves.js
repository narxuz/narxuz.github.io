/* NARX catalogue: all products, one aisle, search results and the list of aisles. The first three are one page with different openings:
   aisles on the left, chain and kind chips above, cards on the right. Filters act at once, only the list is redrawn. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, R = N.routes, esc = N.esc, t = N.t;
  const app = () => document.getElementById('app');
  const STEP = 36, COLS = ['korzinka', 'makro', 'baraka', 'magnit'];
  const DEF = { q: '', cat: '', type: '', ret: '', multi: false, data: 'real', promo: '', sort: '', n: STEP };
  const F = N.productsFilter = N.own('list', Object.assign({}, DEF)); // all products and the aisles
  const Q = N.own('found', Object.assign({}, DEF));                    // search results keep their own filters
  N.openProducts = function (f) {
    Object.assign(F, DEF, f || {}); const to = F.cat ? 'cat-' + F.cat : 'products';
    if (location.hash === '#' + to) N.go(); else location.hash = to;
  };
  // links such as "see the prices of this chain" set the filter first, then open the page
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-ret]'); if (a) Object.assign(F, DEF, { ret: a.dataset.ret }); });
  document.addEventListener('click', e => { if (e.target && e.target.id === 'esAll') Object.assign(F, DEF, { promo: 'active', sort: 'discount' }); }, true);

  const inCat = (p, id) => p.cat === id || (N.C[p.cat] && N.C[p.cat].parent === id);
  const inData = f => !N.demoOn() || f.data === 'real' ? p => p.real : f.data === 'demo' ? p => !p.real : () => true;
  const priced = p => N.stats(p.id).count > 0;
  const tally = (list, key) => { const m = new Map(); list.forEach(x => { const k = key(x); if (k) m.set(k, (m.get(k) || 0) + 1); }); return m; };
  const onSale = st => st.cur.some(x => x.o.discount || x.o.mechanic);

  const SORT = {
    // several chains first, then goods that can be shown with a real photo, then the bigger discount
    best: (a, b) => b.st.chains.length - a.st.chains.length || (b.st.diffPct || 0) - (a.st.diffPct || 0) || !!b.p.image - !!a.p.image || off(b) - off(a) || a.st.min - b.st.min,
    price: (a, b) => a.st.min - b.st.min, unit: (a, b) => uv(a) - uv(b), discount: (a, b) => off(b) - off(a) || a.st.min - b.st.min,
    gap: (a, b) => (b.st.diff || 0) - (a.st.diff || 0) || a.st.min - b.st.min, name: (a, b) => N.pname(a.p).localeCompare(N.pname(b.p))
  };
  // the first screens show different goods: a kind does not come back until three others have stood between
  function spread(rows, n) {
    const pool = rows.slice(0, n * 3), out = [];
    while (pool.length && out.length < n) { const last = out.slice(-3).map(r => r.p.type); let i = pool.findIndex(r => !last.includes(r.p.type)); if (i < 0) i = 0; out.push(pool.splice(i, 1)[0]); }
    return out.concat(pool, rows.slice(n * 3));
  }
  const off = r => (r.off == null ? (r.off = Math.max(0, ...r.st.cur.map(x => x.o.discount || 0))) : r.off), uv = r => (isFinite(r.st.minUnit) ? r.st.minUnit : 9e15);

  function select(f, q) { // → everything the page needs: the rows and the numbers on the chips
    const found = q ? N.searchLoose(q) : null, base = (found ? found.list : N.products).filter(inData(f)), cats = tally(base.filter(priced), p => p.cat);
    const A = f.cat ? base.filter(p => inCat(p, f.cat)) : base, types = tally(A.filter(priced), p => p.type);
    const B = f.type ? A.filter(p => p.type === f.type) : A;
    const rows0 = B.map(p => ({ p, st: N.stats(p.id) })), chains = new Map(); let multi = 0, sale = 0;
    rows0.forEach(r => { if (!r.st.count) return; r.st.chains.forEach(c => chains.set(c.s.r, (chains.get(c.s.r) || 0) + 1)); if (r.st.chains.length > 1) multi++; if (onSale(r.st)) sale++; });
    const up = new Set((N.upcoming || []).map(o => o.p)), soon = rows0.filter(r => up.has(r.p.id)).length;
    let rows = rows0;
    if (f.ret) rows = rows.map(r => ({ p: r.p, st: N.stats(r.p.id, { retailer: f.ret }) })).filter(r => r.st.count);
    if (f.multi) rows = rows.filter(r => N.stats(r.p.id).chains.length > 1);
    if (f.promo === 'active') rows = rows.filter(r => r.st.count && onSale(r.st)); else if (f.promo === 'upcoming') rows = rows.filter(r => up.has(r.p.id)); else if (f.promo === 'ended') rows = rows.filter(r => r.st.all.some(x => x.inactive === 'expired'));
    const mode = f.sort || (q ? 'rel' : f.type ? 'unit' : 'best');
    if (mode !== 'rel') { const have = rows.filter(r => r.st.count), none = rows.filter(r => !r.st.count); have.sort(SORT[mode] || SORT.best); const top = Math.max(0, ...tally(have, r => r.p.type).values()) / (have.length || 1); const ph = have.filter(r => r.p.image), dr = have.filter(r => !r.p.image); rows = (mode === 'best' && !f.type && top < .6 ? spread(ph, STEP).concat(spread(dr, STEP)) : have).concat(none); }
    return { base, cats, types, chains, multi, sale, soon, rows, mode, used: found ? found.used : '' };
  }

  /* ---------- pieces ---------- */
  const tops = () => N.cats.filter(c => !c.parent);
  function nav(f, d, search) { // aisles with the number of products; in search they narrow the results
    const link = (id, label, n) => search ? '<button type="button" data-gcat="' + id + '" aria-pressed="' + (f.cat === id) + '">' + esc(label) + '<small class="num">' + N.fmt(n) + '</small></button>'
      : '<a href="#' + (id ? 'cat-' + id : 'products') + '"' + (f.cat === id ? ' aria-current="page"' : '') + '>' + esc(label) + '<small class="num">' + N.fmt(n) + '</small></a>';
    const total = Array.from(d.cats.values()).reduce((a, b) => a + b, 0);
    return link('', t('pl.all'), total) + tops().map(tc => {
      const subs = N.cats.filter(c => c.parent === tc.id && d.cats.get(c.id)); if (!subs.length) return '';
      return '<b class="cn-h">' + esc(N.cname(tc.id)) + '</b>' + subs.map(c => link(c.id, N.cname(c.id), d.cats.get(c.id))).join('');
    }).join('');
  }
  const catSelect = (f, d) => '<option value="">' + t('pl.all') + '</option>' + tops().map(tc => {
    const subs = N.cats.filter(c => c.parent === tc.id && (d.cats.get(c.id) || c.id === f.cat)); if (!subs.length) return '';
    return '<optgroup label="' + esc(N.cname(tc.id)) + '">' + subs.map(c => '<option value="' + c.id + '"' + (f.cat === c.id ? ' selected' : '') + '>' + esc(N.cname(c.id)) + ' · ' + N.fmt(d.cats.get(c.id) || 0) + '</option>').join('') + '</optgroup>';
  }).join('');
  const chip = (attr, label, on, n, col) => '<button type="button" class="fch' + (col ? '' : ' pl') + '"' + (col ? ' style="--c:' + col + '"' : '') + ' ' + attr + ' aria-pressed="' + on + '">' + esc(label) + (n != null ? ' <small class="num">' + N.fmt(n) + '</small>' : '') + '</button>';
  function chips(f, d) {
    const rets = COLS.filter(r => N.R[r] && (d.chains.get(r) || f.ret === r)).concat(Array.from(d.chains.keys()).filter(r => !COLS.includes(r)));
    const kinds = Array.from(d.types.entries()).filter(([k, n]) => n > 1 || k === f.type).sort((a, b) => b[1] - a[1]);
    const label = k => { const p = N.products.find(x => x.type === k); return p ? N.ptype(p) : k; };
    const dirty = f.ret || f.type || f.multi || f.promo;
    return (f.cat || Q === f && Q.q0 || f.q.trim() ? (kinds.length > 1 ? '<div class="flt kinds" role="group" aria-label="' + esc(t('pl.kinds')) + '">' + kinds.slice(0, f.cat ? 12 : 8).map(([k, n]) => chip('data-k="' + esc(k) + '"', label(k), f.type === k, n)).join('') + '</div>' : '') : '') +
      '<div class="flt" role="group" aria-label="' + esc(t('pl.chains')) + '">' + rets.map(r => chip('data-r="' + esc(r) + '"', N.rname(N.R[r]), f.ret === r, d.chains.get(r) || 0, N.rcol(r))).join('') +
      (d.multi ? chip('data-m', t('pl.inTwo'), f.multi, d.multi) : '') + (d.sale ? chip('data-s', t('pl.onSale'), f.promo === 'active', d.sale) : '') + (d.soon ? chip('data-u', t('pl.soon'), f.promo === 'upcoming', d.soon) : '') +
      (dirty ? '<button type="button" class="fch pl clr" data-x>' + esc(t('pl.reset')) + '</button>' : '') + '</div>';
  }
  const cards = (rows, f) => rows.map(r => N.productCard(r.p, f.ret ? { filter: { retailer: f.ret } } : null)).join('');

  function empty(f, q) {
    const dym = q ? N.didYouMean(q) : null, filtered = f.ret || f.type || f.multi || f.promo || (q && f.cat);
    return '<div class="none"><h2>' + (q ? t('cp.noneFor', { q: esc(q) }) : t('pl.none')) + '</h2><p class="muted">' + (dym ? t('cp.dym') + ' <button type="button" class="pill" data-q="' + esc(dym) + '">' + esc(dym) + '</button>? ' : '') + (q ? t('cp.tryHint') : t('pl.noneD')) + '</p>' +
      '<div class="row">' + (filtered ? '<button type="button" class="btn pri" id="plReset" data-x>' + t('pl.reset') + '</button>' : '') + N.popular().slice(0, 6).map(x => '<button type="button" class="pill" data-q="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>' +
      (q ? '<p><button type="button" class="lnk" data-report-missing>' + t('cp.suggest') + '</button></p>' : '') + '</div>';
  }

  /* ---------- the page ---------- */
  function page(f, o) { // o: {head, q, search}
    let d = select(f, o.q); const average = o.q && N.assistant && N.assistant.officialAverage ? N.assistant.officialAverage(S.lang, o.q) : '';
    const sorts = (o.q ? [['', 'cp.rel']] : [['', 'so.best']]).concat([['price', 'so.price'], ['unit', 'so.unit'], ['discount', 'so.discount'], ['gap', 'so.gap'], ['name', 'so.name']]);
    N.view(`<div class="wrap page-head lst-head">${o.head}</div>
<div class="wrap lst${o.search ? ' is-q' : ''}">
<nav class="cat-nav" id="catNav" aria-label="${esc(t('nav.aisles'))}">${nav(f, d, o.search)}</nav>
<div class="lst-m">
  <div class="lst-bar">${o.search ? '' : '<label class="lst-q"><span class="sr">' + t('pl.search') + '</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="plQ" type="search" autocomplete="off" value="' + esc(f.q) + '" placeholder="' + esc(f.cat ? t('pl.qIn', { c: N.cname(f.cat) }) : t('hdr.searchPh')) + '"></label>'}
    <label class="lst-c"><span class="sr">${t('nav.aisles')}</span><select id="plC">${catSelect(f, d)}</select></label>
    ${N.demoOn() ? '<label class="lst-s"><span class="sr">' + t('pl.data') + '</span><select id="plD">' + [['real', 'pl.dReal'], ['all', 'pl.dAll'], ['demo', 'pl.dDemo']].map(([v, l]) => '<option value="' + v + '"' + (f.data === v ? ' selected' : '') + '>' + t(l) + '</option>').join('') + '</select></label>' : ''}</div>
  ${average ? '<div class="lst-stat">' + average + '</div>' : ''}<div id="plF"></div>
  <div class="lst-nr"><p class="lst-n" id="plN" aria-live="polite"></p><label class="lst-s"><span>${t('cp.sort')}</span><select id="plS" aria-label="${esc(t('cp.sort'))}">${sorts.map(([v, l]) => '<option value="' + v + '"' + (f.sort === v ? ' selected' : '') + '>' + t(l) + '</option>').join('')}</select></label></div>
  <div id="plG"></div>
</div></div>
<div class="wrap" style="margin-top:44px;padding-bottom:64px">${N.noticeHtml()}</div>`, o.keep);
    const el = id => document.getElementById(id);
    const more = () => { const left = d.rows.length - f.n; return left > 0 ? '<p class="lst-more"><button type="button" class="btn" id="plMore">' + t('pl.more', { n: Math.min(STEP, left) }) + '</button></p>' : ''; };
    function draw() {
      const keep = el('plF').querySelector('.flt:last-child'), x = keep ? keep.scrollLeft : 0, k = el('plF').querySelector('.kinds'), kx = k ? k.scrollLeft : 0;
      el('plF').innerHTML = chips(f, d);
      const a = el('plF').querySelector('.flt:last-child'), b = el('plF').querySelector('.kinds'); if (a) a.scrollLeft = x; if (b) b.scrollLeft = kx;
      const np = f.promo === 'upcoming' ? 0 : d.rows.filter(r => !r.st.count).length; // the headline counts what can be bought now
      el('plN').innerHTML = (d.used ? '<b class="lst-near">' + t('cp.near', { q: esc(d.used) }) + '</b>' : '') + N.pl(d.rows.length - np, 'w.product') + (np ? ' <span>' + t('pl.noNow', { n: N.fmt(np) }) + '</span>' : '') + (f.type && d.mode === 'unit' ? '. ' + t('pl.byUnit') : '');
      const first = N.whole ? f.n : Math.min(f.n, innerWidth < 700 ? 6 : 12); // the first rows stand at once, the others follow
      el('plG').innerHTML = d.rows.length ? '<div class="pgrid">' + cards(d.rows.slice(0, first), f) + '</div>' + more() : empty(f, o.q || f.q.trim());
      if (d.rows.length > first && f.n > first) N.trickle(el('plG').firstElementChild, d.rows.slice(first, f.n), r => cards(r, f), innerWidth < 700 ? 6 : 8);
    }
    const again = () => { if (!el('plG')) return; d = select(f, o.q || f.q.trim()); draw(); if (o.search) el('catNav').innerHTML = nav(f, d, true); };
    if (f.q.trim() && !o.q) d = select(f, f.q.trim());
    draw();
    const set = x => { Object.assign(f, { n: STEP }, x); again(); };
    el('plF').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const v = b.dataset;
      if (v.k != null) set({ type: f.type === v.k ? '' : v.k }); else if (v.r != null) set({ ret: f.ret === v.r ? '' : v.r });
      else if (v.m != null) set({ multi: !f.multi }); else if (v.s != null) set({ promo: f.promo === 'active' ? '' : 'active' }); else if (v.u != null) set({ promo: f.promo === 'upcoming' ? '' : 'upcoming' });
      else if (v.x != null) set({ type: '', ret: '', multi: false, promo: '' });
      const sel = v.k != null ? '[data-k="' + CSS.escape(v.k) + '"]' : v.r != null ? '[data-r="' + CSS.escape(v.r) + '"]' : v.m != null ? '[data-m]' : v.s != null ? '[data-s]' : v.u != null ? '[data-u]' : 'button';
      const nb = el('plF').querySelector(sel); if (nb) nb.focus({ preventScroll: true });
    });
    el('plG').addEventListener('click', e => {
      if (e.target.closest('#plMore')) { const from = f.n; f.n += STEP; N.finish(); N.trickle(el('plG').querySelector('.pgrid'), d.rows.slice(from, f.n), r => cards(r, f), 8); el('plG').querySelector('.lst-more').outerHTML = more(); return; }
      if (e.target.closest('[data-x]')) { set({ type: '', ret: '', multi: false, promo: '', cat: o.search ? '' : f.cat, q: '' }); if (el('plQ')) el('plQ').value = ''; return; }
      const q = e.target.closest('button[data-q]'); if (q) { N.setQ(q.dataset.q); N.remember(q.dataset.q); if (location.hash === '#compare') R.compare(); else location.hash = 'compare'; return; }
      if (e.target.closest('[data-report-missing]')) suggest(o.q);
    });
    el('plS').addEventListener('change', e => set({ sort: e.target.value }));
    el('plC').addEventListener('change', e => { if (o.search) set({ cat: e.target.value, type: '' }); else location.hash = e.target.value ? 'cat-' + e.target.value : 'products'; });
    if (el('plD')) el('plD').addEventListener('change', e => { Object.assign(f, { data: e.target.value, ret: '', type: '' }); N.go(); });
    if (o.search) el('catNav').addEventListener('click', e => { const b = e.target.closest('[data-gcat]'); if (b) { set({ cat: b.dataset.gcat, type: '' }); el('plC').value = f.cat; } });
    if (el('plQ')) { let tm; el('plQ').addEventListener('input', e => { clearTimeout(tm); tm = setTimeout(() => set({ q: e.target.value }), 180); }); }
  }
  const crumbs = list => '<div class="crumbs"><a href="#home">' + t('nav.home') + '</a>' + list.map(([h, l]) => ' / ' + (h ? '<a href="' + h + '">' + esc(l) + '</a>' : esc(l))).join('') + '</div>';
  N.crumbs = crumbs;
  // three goods of the aisle standing beside its name
  function sample(id) {
    const seen = new Set(), out = [], src = N.products.filter(p => p.real && inCat(p, id) && priced(p)).sort((a, b) => N.photoRank(b) - N.photoRank(a)); // goods cut out of their background come first
    for (const want of [1, 0]) for (const p of src) { if (out.length > 2) break; if (seen.has(p.type) && want) continue; if (out.includes(p)) continue; seen.add(p.type); out.push(p); }
    return out.length > 2 ? '<div class="lst-shelf" aria-hidden="true">' + out.map(p => '<span>' + N.pic(p) + '</span>').join('') + '</div>' : '';
  }

  R.products = function () {
    if (F.cat) Object.assign(F, { cat: '', type: '', n: STEP });
    const n = N.products.filter(p => p.real && priced(p)).length;
    page(F, { head: crumbs([['', t('nav.products')]]) + '<h1>' + t('pl.title') + '</h1><p class="lst-sub">' + t('pl.four', { n: N.fmt(n) }) + '</p>' });
  };
  R.cat = function (id) {
    const c = N.C[id]; if (!c) return R.notFound();
    if (F.cat !== id) Object.assign(F, { cat: id, type: '', q: '', n: STEP });
    const n = N.products.filter(p => inData(F)(p) && inCat(p, id) && priced(p)).length;
    document.title = N.cname(id) + ' · NARX'; N.setMeta(N.cname(id) + ': ' + t('pl.four', { n: N.fmt(n) }));
    page(F, { head: '<div class="lst-t">' + '<div>' + crumbs([['#categories', t('ct.title')]].concat(c.parent ? [['#cat-' + c.parent, N.cname(c.parent)]] : []).concat([['', N.cname(id)]])) + '<h1>' + esc(N.cname(id)) + '</h1><p class="lst-sub">' + t('pl.four', { n: N.fmt(n) }) + '</p></div>' + sample(id) + '</div>' });
  };
  R.compare = function () {
    const q = N.q.trim(); if (Q.q0 !== q) { Object.assign(Q, DEF, { q0: q }); }
    const cats = q ? N.searchCats(q).slice(0, 4) : [];
    const tags = (S.history.length ? S.history.slice(0, 6) : N.popular().slice(0, 8));
    page(Q, {
      q, search: true, keep: false, head: crumbs([['', q ? t('nav.search') : t('cp.title')]]) + '<h1>' + (q ? t('cp.results', { q: esc(q) }) : t('cp.title')) + '</h1>' +
        '<div class="lst-search">' + N.searchBoxHtml('cmpSearch', q) + '<div class="row"><span class="small muted">' + t(S.history.length ? 'c.recent' : 'c.popular') + ':</span>' + tags.map(x => '<button type="button" class="pill" data-q="' + esc(x) + '">' + esc(x) + '</button>').join('') + (q ? '<button type="button" class="pill" data-q="">' + t('cp.clear') + '</button>' : '') + '</div>' +
        (cats.length ? '<p class="small">' + t('cp.matchCats') + ' ' + cats.map(c => '<a href="#cat-' + c.id + '">' + esc(N.cname(c.id)) + '</a>').join(', ') + '</p>' : '') + '</div>'
    });
    const box = document.getElementById('cmpSearch'); N.bindSearch(box);
    if (N.focusSearch) { N.focusSearch = false; box.focus({ preventScroll: true }); }
    app().querySelector('.lst-head').addEventListener('click', e => { const b = e.target.closest('button[data-q]'); if (!b) return; N.setQ(b.dataset.q); if (b.dataset.q) N.remember(b.dataset.q); R.compare(); });
  };
  function suggest(q) {
    const bx = N.modal('<h3 id="modalTitle">' + t('sg.title') + '</h3><p class="small muted" style="margin:8px 0 14px">' + t('sg.intro') + '</p><form id="missF" class="stack-m"><label class="f"><span>' + t('sg.name') + '</span><input type="text" id="sgN" required value="' + esc(q || '') + '"></label><label class="f"><span>' + t('sg.brand') + '</span><input type="text" id="sgB"></label><div class="row end"><button type="button" class="btn" data-close>' + t('c.cancel') + '</button><button class="btn pri">' + t('sg.send') + '</button></div></form>');
    bx.querySelector('#missF').addEventListener('submit', e => { e.preventDefault(); const n = bx.querySelector('#sgN').value.trim(); if (!n) return; S.suggestions.unshift({ name: n, detail: bx.querySelector('#sgB').value.trim(), t: Date.now() }); N.save(); N.closeModal(); N.toast(t('sg.ok'), 'ok'); });
  }

  /* ---------- aisles ---------- */
  // what stands on the sign of each aisle: [drawing, words that choose its colour]
  const SIGN = {
    dairy: ['milk', 'молоко'], cheese: ['cheese', 'сыр'], eggs: ['eggs', 'яйца'], meat: ['meat', ''], sausages: ['sausage', ''], fish: ['fish', ''], bakery: ['bread', 'хлеб'], fruits: ['fruit', 'яблоки'], vegetables: ['vegetable', 'помидоры'], grains: ['buckwheat', ''], flour: ['flour', 'мука'], pasta: ['pasta', ''],
    oil: ['oil', ''], 'sugar-salt': ['sugar', ''], cereal: ['porridge', 'каша клубника'], sauces: ['ketchup', 'кетчуп'], canned: ['pickles', 'огурцы'], sweets: ['chocolate', 'шоколад молочный'], biscuits: ['biscuits', 'печенье шоколад'], snacks: ['chips', 'чипсы сыр'], frozen: ['ice-cream', 'мороженое шоколад'], ready: ['ready', ''],
    water: ['water', ''], juice: ['juice', 'сок апельсиновый'], tea: ['tea', 'чай чёрный'], coffee: ['coffee', 'кофе'], 'soft-drinks': ['soft-drink', 'лимонад груша'], cleaning: ['cleaner', 'гель лимон'], laundry: ['laundry', 'стиральный порошок'], hygiene: ['toothpaste', 'зубная паста мята'], paper: ['toilet-paper', ''], cosmetics: ['shampoo', 'шампунь алоэ'], pet: ['pet-food', ''],
    'baby-food': ['baby-food', 'пюре яблоко'], diapers: ['nappies', '']
  };
  // the face of an aisle: a real product of it, first one whose photo is cut out of its background; the drawing stays where there is no photo
  const FACES = {};
  function face(cat) {
    if (FACES[cat] && FACES[cat].of === N.products) return FACES[cat].p;
    const sign = SIGN[cat] && SIGN[cat][0], list = N.products.filter(p => p.real && p.cat === cat && p.image && priced(p)).map(p => ({ p, b: N.photoBox(p) })).filter(x => x.b && x.b.bg !== 'c' && x.b.r > .2 && x.b.r < 1.8);
    list.sort((a, b) => N.photoRank(b.p) - N.photoRank(a.p) || (b.p.type === sign) - (a.p.type === sign) || N.stats(b.p.id).chains.length - N.stats(a.p.id).chains.length || Math.abs(a.b.r - .8) - Math.abs(b.b.r - .8));
    FACES[cat] = { of: N.products, p: list.length ? list[0].p : null }; return FACES[cat].p;
  }
  N.aisle = function (cat) {
    const n = N.products.filter(p => p.cat === cat && (!p.real || priced(p))).length; if (!n) return '';
    const live = face(cat), s = SIGN[cat], one = s ? { id: 'aisle-' + cat, name: cat, real: true, type: s[0], nameRu: s[1], unit: 'ml', qty: 1000 } : N.products.find(p => p.cat === cat);
    return '<a class="aisle" href="#cat-' + esc(cat) + '"><b>' + esc(N.cname(cat)) + '</b><small>' + N.pl(n, 'w.product') + '</small>' + (live ? N.pic(live) : '<span class="pic">' + window.NARX_ART.svg(one, 100) + '</span>') + '</a>';
  };
  R.categories = function () {
    const total = N.products.filter(p => p.real && priced(p)).length;
    N.view('<div class="wrap page-head">' + crumbs([['', t('ct.title')]]) + '<h1>' + t('ct.title') + '</h1><p class="lst-sub">' + t('ai.sub', { n: N.fmt(total) }) + '</p></div><div class="wrap ai-page">' +
      tops().map(tc => { const h = N.cats.filter(c => c.parent === tc.id).map(c => N.aisle(c.id)).join(''); return h ? '<section aria-labelledby="ai-' + tc.id + '"><h2 id="ai-' + tc.id + '"><a href="#cat-' + tc.id + '">' + esc(N.cname(tc.id)) + '</a></h2><div class="aisles">' + h + '</div></section>' : ''; }).join('') + '</div>');
  };
})();
