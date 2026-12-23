/* NARX home page: the lit shelf with one product and its prices in several chains, the "where it is cheaper" table, discounts, aisles,
   everyday goods, and the tools. Everything on it comes from today's real prices. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, R = N.routes, esc = N.esc, t = N.t, P = window.NARX_PARSE;
  const app = () => document.getElementById('app');

  /* products sold by two or more chains at different prices, the most telling first */
  N.sameGoods = function () {
    return N.products.filter(p => p.real).map(p => ({ p, st: N.stats(p.id) })).filter(x => x.st.chains && x.st.chains.length > 1 && x.st.diff > 0)
      .sort((a, b) => b.st.chains.length - a.st.chains.length || b.st.diffPct - a.st.diffPct);
  };
  const QUIET = new Set(['pads', 'tampons', 'wipes', 'cleaner', 'pet-food', 'cat-food']); // compared below, but not the first thing a visitor sees
  const EDIBLE = new Set(['dairy', 'cheese', 'soft-drinks', 'juice', 'water', 'tea', 'coffee', 'pasta', 'grains', 'cereal', 'sweets', 'biscuits', 'snacks', 'fruits', 'vegetables', 'oil', 'flour', 'sauces', 'bakery']);
  // the shop window: goods with a clean photo of the pack, neighbours from different aisles, something to eat or drink in the middle
  function shelfOrder(list) {
    const pool = list.filter(x => x.p.image && !QUIET.has(x.p.type) && /^[tw]$/.test((N.photoBox(x.p) || {}).bg || '')), out = [];
    const take = i => out.push(pool.splice(i, 1)[0]); const lead = pool.findIndex(x => EDIBLE.has(x.p.cat)); if (lead >= 0) take(lead);
    while (pool.length && out.length < 14) { const near = new Set(out.slice(-3).map(x => x.p.cat)), names = new Set(out.map(x => N.brand(x.p) + x.p.type)); let i = pool.findIndex(x => !near.has(x.p.cat) && !names.has(N.brand(x.p) + x.p.type)); if (i < 0) i = pool.findIndex(x => !near.has(x.p.cat)); if (i < 0) i = 0; take(i); }
    return out;
  }
  N.windowGoods = () => shelfOrder(N.sameGoods());
  // the table goes on with other goods: first those sold by three chains, then neighbours from different aisles, and at the end what already stands on the shelf
  function tableOrder(list, onShelf) {
    const rest = list.filter(x => !onShelf.includes(x)), out = rest.filter(x => x.st.chains.length > 2), pool = rest.filter(x => x.st.chains.length < 3);
    while (pool.length) { const near = new Set(out.slice(-3).map(x => x.p.cat)); let i = pool.findIndex(x => !near.has(x.p.cat)); if (i < 0) i = 0; out.push(pool.splice(i, 1)[0]); }
    return out.concat(onShelf);
  }
  /* "where it is cheaper": one column per chain */
  const COLS = ['korzinka', 'makro', 'baraka', 'magnit'];
  function mxRow(x) {
    const by = {}; x.st.chains.forEach(c => { by[c.s.r] = c; });
    const cell = r => { const c = by[r]; if (!c) return '<td class="no"><span class="na" aria-label="' + esc(t('mx.na')) + '">—</span></td>'; const low = c.price === x.st.min; return '<td><span class="mx-v' + (low ? ' low' : '') + '">' + N.rmark(c.s.ret) + '<b class="num">' + N.fmt(c.price) + '</b>' + (c.o.discount && c.o.regular ? '<s class="num">' + N.fmt(c.o.regular) + '</s>' : '') + '</span></td>'; };
    return '<tr><td><a class="mx-p" href="#p-' + esc(x.p.id) + '"><span class="mx-i">' + N.pic(x.p) + '</span><span><b>' + esc(N.cardName(x.p)) + '</b><small>' + esc(N.pack(x.p)) + '</small></span></a></td>' + COLS.map(cell).join('') +
      '<td class="mx-d"><b class="num">' + N.fmt(x.st.diff) + '</b><small class="num">+' + Math.round(x.st.diffPct) + '%</small></td><td class="go">' + N.addBtn(x.p) + '</td></tr>';
  }
  N.matrixHtml = (list, n) => '<table class="mx"><thead><tr><th>' + t('c.product') + '</th>' + COLS.map(r => '<th>' + esc(N.rname(N.R[r])) + '</th>').join('') + '<th>' + t('mx.diff') + '</th><th class="go"><span class="sr">' + t('c.add') + '</span></th></tr></thead><tbody>' + list.slice(0, n).map(mxRow).join('') + '</tbody></table>';

  /* discounts */
  const DF = N.own('deals', { mode: 'big', ret: '' });
  function deals() {
    const out = [];
    N.products.forEach(p => {
      if (!p.real) return;
      const st = N.stats(p.id); st.cur.forEach(x => { if (x.o.discount && (!DF.ret || x.s.r === DF.ret) && (DF.mode === 'big' || (x.o.validUntil && x.o.promoStatus === 'active'))) out.push({ p, x }); });
    });
    const seen = new Set();
    out.sort((a, b) => (DF.mode === 'soon' ? P.dayStart(a.x.o.validUntil) - P.dayStart(b.x.o.validUntil) : 0) || b.x.o.discount - a.x.o.discount || a.x.price - b.x.price);
    // one brand should not fill the flyer: one offer of a brand among the first ones
    const first = [], rest = [], brands = {};
    out.forEach(d => { if (seen.has(d.p.id)) return; seen.add(d.p.id); const k = d.p.brand || d.p.id; brands[k] = (brands[k] || 0) + 1; (brands[k] < 2 ? first : rest).push(d); });
    return first.concat(rest);
  }
  const small = () => window.matchMedia && matchMedia('(max-width:1000px)').matches;
  // the flyer: the first offer is large, the others stand around it
  const offer = (d, i) => {
    const p = d.p, o = d.x.o, u = N.unitInfo(p), per = !u.unknown && !p.perKg && Math.abs(u.div - 1) > .001 ? N.fmt(N.unitPrice(p, d.x.price)) + ' / ' + esc(u.label) : '';
    return '<article class="fl-t' + (i ? '' : ' big') + '"><b class="fl-off num">−' + o.discount + '%</b><div class="fl-pic">' + N.pic(p, i ? null : { w: 640 }) + '</div><div class="fl-b"><div class="fl-p">' + N.price(d.x.price) + '<s class="num">' + N.fmt(o.regular) + '</s></div>' +
      '<h3><a href="#p-' + esc(p.id) + '">' + esc(N.cardName(p)) + '</a></h3><p class="fl-m">' + (p.qty || p.perKg ? '<span class="nowrap">' + esc(N.pack(p)) + '</span>' : '') + (per ? '<span class="nowrap num">' + per + '</span>' : '') + '</p><p class="fl-s">' + N.rmark(d.x.s.ret) + (o.validUntil ? '<span class="nowrap">' + t('pr.until', { d: N.shortDate(o.validUntil) }) + '</span>' : '') + '</p></div>' + N.addBtn(p) + '</article>';
  };
  const dealCards = () => { const d = deals().slice(0, small() ? 7 : 9); return d.length ? d.map(offer).join('') : '<p class="fl-none">' + t('dl.none') + '</p>'; };

  const AISLES = ['dairy', 'fruits', 'tea', 'coffee', 'pasta', 'sweets', 'juice', 'snacks', 'water', 'sausages', 'baby-food', 'cleaning'];

  const CHEV = d => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (d < 0 ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7') + '"/></svg>';

  // the headline is the sign above the shop: on a wide screen it is exactly as long as the window under it (the numbers are the length of the line in ems)
  const FIT = { en: 15.93, ru: 17.48, uz: 15.54, uzc: 16.36 }, sign = () => (N.cyr && N.cyr() ? N.toCyr(t('h.title')) : t('h.title')); // in Cyrillic at once: the page around it is turned into Cyrillic a moment later (js/launch.js)
  function fitSign() {
    const h = document.getElementById('heroT'); if (!h || !window.matchMedia || !matchMedia('(min-width:1001px)').matches) return;
    const r = document.createRange(); r.selectNodeContents(h); const z = h.getBoundingClientRect().width / h.offsetWidth || 1, w = r.getBoundingClientRect().width / z, f = parseFloat(getComputedStyle(h).fontSize); // z: under the opening screen the whole page is a little smaller
    if (w > 100 && f > 10) h.style.setProperty('--fit', (w / f + .04).toFixed(2));
  }

  R.home = function () {
    const order = shelfOrder(N.sameGoods());
    const shared = N.products.filter(p => p.real && N.stats(p.id).chains.length > 1).length, total = N.products.filter(p => p.real && N.stats(p.id).count).length, offs = N.obs.filter(o => o.real && o.discount && !o.expired), dealsN = offs.length, topOff = offs.reduce((a, o) => Math.max(a, o.discount), 0);
    const basics = N.realStaples ? N.realStaples() : [];
    N.view(`
<section class="hero" aria-labelledby="heroT"><div class="wrap">
  <h1 id="heroT" style="--fit:${FIT[S.lang === 'uz' && S.script === 'cyrl' ? 'uzc' : S.lang] || 17.7}">${sign().match(/[^.]+\.?/g).map(x => x.trim()).map(x => '<span>' + esc(x) + '</span>').join(' ')}</h1>
  <div class="hg"><p class="sub">${esc(t(small() ? 'h.subS' : 'h.sub', { n: N.fmt(total) }))}</p>${N.searchBoxHtml('heroSearch', '', true)}<div class="quick">${N.popular().slice(0, 6).map(q => '<a class="pill" href="#compare" data-q="' + esc(q) + '">' + esc(q) + '</a>').join('')}</div></div>
  ${N.vitrineHtml(order, '<div class="vit-f"><span>' + t('h.checked', { d: esc(checked()) }) + '. ' + t('h.shelfN', { n: N.fmt(shared) }) + '</span><a href="#where">' + t('h.all') + '</a></div>')}
</div></section>
<!--later-->
${N.receiptsHtml()}
<!--later-->
<section class="flyer" aria-labelledby="rlT"><div class="wrap">
  <div class="fl-h"><h2 id="rlT">${t('dl.upTo', { p: '<span class="nowrap num">−' + topOff + '%</span>' })}</h2><p>${t('dl.sub', { n: N.fmt(dealsN) })}</p></div>
  <div class="flt" id="dlF">${[['big', 'dl.big'], ['soon', 'dl.soon']].map(([k, l]) => '<button type="button" class="fch pl" data-dm="' + k + '" aria-pressed="' + (DF.mode === k) + '">' + t(l) + '</button>').join('')}<span class="gapx"></span>
    <button type="button" class="fch pl" data-dr="" aria-pressed="${!DF.ret}">${t('dl.anyRet')}</button>${COLS.filter(r => N.obs.some(o => o.r === r && o.discount && !o.expired)).map(r => '<button type="button" class="fch" style="--c:' + N.rcol(r) + '" data-dr="' + r + '" aria-pressed="' + (DF.ret === r) + '">' + esc(N.rname(N.R[r])) + '</button>').join('')}</div>
  <div class="fl" id="dlG" aria-live="polite">${dealCards()}</div>
  <p class="fl-all"><a class="btn dark" href="#products" id="esAll">${t('dl.all')}</a></p>
</div></section>
<!--later-->
<section class="band" aria-labelledby="aiT"><div class="wrap">
  <div class="sh"><h2 id="aiT">${t('ai.title')}</h2><p>${t('ai.sub', { n: N.fmt(total) })} <a href="#categories">${t('ai.all')}</a></p></div>
  <div class="aisles">${AISLES.map(N.aisle).join('')}</div>
</div></section>
<!--later-->
${basics.length ? `<section class="band" style="padding-top:0" aria-labelledby="popT"><div class="wrap">
  <div class="sh"><h2 id="popT">${t('bs.title')}</h2><div class="row between" style="flex-wrap:nowrap;align-items:flex-end"><p>${t('bs.sub')}</p><span class="strip-nav"><button type="button" class="btn" data-strip="-1" aria-label="${t('home.prev')}">${CHEV(-1)}</button><button type="button" class="btn" data-strip="1" aria-label="${t('home.next')}">${CHEV(1)}</button></span></div></div>
  <div class="strip" id="popStrip" tabindex="0" aria-label="${esc(t('bs.title'))}">${basics.map(p => N.productCard(p)).join('')}</div>
</div></section>` : ''}
<!--later-->
${N.bentoHtml()}`);

    N.bindSearch(document.getElementById('heroSearch'));
    N.mountVitrine(order);
    let lettered = false; try { lettered = document.fonts.check('800 40px FiraX', sign()); } catch (e) { } // measured at once when the letters are there, so that the headline never changes its size on the screen
    if (lettered) fitSign(); else if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(fitSign));
    N.later(() => {
    N.mountReceipts();
    document.getElementById('dlF').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.dm) DF.mode = b.dataset.dm; else DF.ret = b.dataset.dr;
      document.querySelectorAll('#dlF button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.dm ? x.dataset.dm === DF.mode : x.dataset.dr === DF.ret)));
      document.getElementById('dlG').innerHTML = dealCards();
    });
    const strip = document.getElementById('popStrip');
    if (strip) {
      app().querySelectorAll('[data-strip]').forEach(b => b.addEventListener('click', () => strip.scrollBy({ left: +b.dataset.strip * strip.clientWidth * 0.8, behavior: 'smooth' })));
      strip.addEventListener('keydown', e => { if (e.target === strip && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); strip.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 222, behavior: 'smooth' }); } });
    }
    });
  };
  // the day the prices were last compared with the chains' own pages
  const checked = () => { const m = N.obs.reduce((a, o) => o.real && o.t > a ? o.t : a, 0), d = new Date(m); return d.getDate() + ' ' + N.mon(d.getMonth()); };
  /* #where: every product that several chains sell, with the price of each chain. #where-korzinka~magnit keeps the common goods of two chains. */
  R.where = function (param) {
    const pairs = N.chainPairs(1), all = N.products.filter(p => p.real).map(p => ({ p, st: N.stats(p.id) })).filter(x => x.st.chains && x.st.chains.length > 1).sort((a, b) => b.st.chains.length - a.st.chains.length || b.st.diffPct - a.st.diffPct);
    const cur = pairs.find(q => q.k === param) || null, has = cur ? new Set(cur.rows.map(r => r.p.id)) : null, list = tableOrder(has ? all.filter(x => has.has(x.p.id)) : all, []);
    let shown = small() ? 12 : 20;
    const dot = r => '<span class="rm" style="--c:' + N.rcol(r) + '">' + esc(N.rname(N.R[r])) + '</span>';
    N.view(`<div class="wrap page-head">${N.crumbs([['#products', t('pl.all')], ['', t('nav.where')]])}<h1>${t('mx.title')}</h1><p class="lst-sub">${t('mx.sub')}</p>
  <nav class="rc-ch wh-ch" aria-label="${esc(t('rc.pick'))}"><a href="#where"${cur ? '' : ' aria-current="page"'}><span class="rm all">${t('dl.anyRet')}</span><small class="num">${all.length}</small></a>${pairs.map(q => '<a href="#where-' + q.k + '"' + (q === cur ? ' aria-current="page"' : '') + '>' + dot(q.a) + dot(q.b) + '<small class="num">' + q.rows.length + '</small></a>').join('')}</nav></div>
<div class="wrap" style="padding-bottom:72px"><div id="mxBox">${N.matrixHtml(list, shown)}</div>
  <div class="mx-more">${list.length > shown ? '<button type="button" class="btn pri" id="mxMore">' + t('mx.more', { n: Math.min(20, list.length - shown) }) + '</button>' : ''}<p class="small muted" style="flex:1 1 320px;max-width:76ch">${t('mx.note')}</p></div></div>`);
    const more = document.getElementById('mxMore');
    if (more) more.addEventListener('click', () => {
      const from = shown; shown = Math.min(list.length, shown + 20); document.querySelector('#mxBox tbody').insertAdjacentHTML('beforeend', list.slice(from, shown).map(mxRow).join(''));
      if (shown >= list.length) more.remove(); else more.textContent = t('mx.more', { n: Math.min(20, list.length - shown) });
    });
  };
})();
