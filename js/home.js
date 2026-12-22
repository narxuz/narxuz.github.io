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
  function shelfOrder(list) { // neighbours on the shelf come from different aisles
    const pool = list.filter(x => x.p.image && !QUIET.has(x.p.type)), out = [];
    while (pool.length && out.length < 24) { const near = new Set(out.slice(-3).map(x => x.p.cat)); let i = pool.findIndex(x => !near.has(x.p.cat)); if (i < 0) i = 0; out.push(pool.splice(i, 1)[0]); }
    return out;
  }
  // the table goes on with other goods: first those sold by three chains, then neighbours from different aisles, and at the end what already stands on the shelf
  function tableOrder(list, onShelf) {
    const rest = list.filter(x => !onShelf.includes(x)), out = rest.filter(x => x.st.chains.length > 2), pool = rest.filter(x => x.st.chains.length < 3);
    while (pool.length) { const near = new Set(out.slice(-3).map(x => x.p.cat)); let i = pool.findIndex(x => !near.has(x.p.cat)); if (i < 0) i = 0; out.push(pool.splice(i, 1)[0]); }
    return out.concat(onShelf);
  }
  const bay = x => '<a class="bay" href="#p-' + esc(x.p.id) + '"><span class="bay-pic">' + N.pic(x.p) + '</span><span class="bay-rail"><span class="bay-n">' + esc(N.cardName(x.p)) + ' <small class="nowrap">' + esc(N.pack(x.p)) + '</small></span>' + N.tags(x.st, { was: false }) + '</span></a>';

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
  const DF = { mode: 'big', ret: '' };
  function deals() {
    const out = [];
    N.products.forEach(p => {
      if (!p.real) return;
      const st = N.stats(p.id); st.cur.forEach(x => { if (x.o.discount && (!DF.ret || x.s.r === DF.ret) && (DF.mode === 'big' || (x.o.validUntil && x.o.promoStatus === 'active'))) out.push({ p, x }); });
    });
    const seen = new Set();
    out.sort((a, b) => (DF.mode === 'soon' ? P.dayStart(a.x.o.validUntil) - P.dayStart(b.x.o.validUntil) : 0) || b.x.o.discount - a.x.o.discount || a.x.price - b.x.price);
    // one brand should not fill the whole row: at most two of a brand among the first ones
    const first = [], rest = [], brands = {};
    out.forEach(d => { if (seen.has(d.p.id)) return; seen.add(d.p.id); const k = d.p.brand || d.p.id; brands[k] = (brands[k] || 0) + 1; (brands[k] <= 2 ? first : rest).push(d); });
    return first.concat(rest);
  }
  const small = () => window.matchMedia && matchMedia('(max-width:1000px)').matches;
  const dealCards = () => { const d = deals().slice(0, small() ? 6 : 10); return d.length ? d.map(x => N.productCard(x.p, DF.ret ? { filter: { retailer: DF.ret } } : null)).join('') : '<p class="muted">' + t('dl.none') + '</p>'; };

  const AISLES = ['dairy', 'fruits', 'tea', 'coffee', 'pasta', 'sweets', 'juice', 'snacks', 'water', 'sausages', 'baby-food', 'cleaning'];

  const TG = '<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.8.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.4 13.1 1.7 11.6c-1-.3-1-1 .2-1.5L20.5 3c.9-.3 1.6.2 1.4 1.3z"/></svg>';
  const CHEV = d => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (d < 0 ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7') + '"/></svg>';
  let turn = 0;

  R.home = function () {
    let same = N.sameGoods(); const order = shelfOrder(same), per = small() ? 6 : 3;
    const set = i => { const pages = Math.max(1, Math.floor(order.length / per)); const k = ((i % pages) + pages) % pages; return order.slice(k * per, k * per + per); };
    same = tableOrder(same, set(turn));
    const shared = N.products.filter(p => p.real && N.stats(p.id).chains.length > 1).length, total = N.products.filter(p => p.real && N.stats(p.id).count).length, dealsN = N.obs.filter(o => o.real && o.discount && !o.expired).length;
    const basics = N.realStaples ? N.realStaples() : [], chips = (N.assistant ? N.assistant.T.chips[{ en: 0, ru: 1, uz: 2 }[S.lang] || 0] : []).slice(0, 5);
    let shown = small() ? 5 : 8;
    N.view(`
<section class="hero" aria-labelledby="heroT"><div class="wrap">
  <div class="hg"><div><h1 id="heroT">${t('h.title').split(/(?<=\.)\s+/).map(x => '<span>' + esc(x) + ' </span>').join('')}</h1></div>
    <div><p class="sub">${esc(t(small() ? 'h.subS' : 'h.sub', { n: N.fmt(total) }))}</p>${N.searchBoxHtml('heroSearch', '', true)}<div class="quick">${N.popular().slice(0, 6).map(q => '<a class="pill" href="#compare" data-q="' + esc(q) + '">' + esc(q) + '</a>').join('')}</div></div></div>
  ${order.length ? `<div class="win" role="group" aria-label="${esc(t('h.shelfL'))}" data-nosnow><div class="bays" id="bays">${set(turn).map(bay).join('')}</div>
  <div class="win-f">${order.length > per ? '<button type="button" class="win-b" id="bayNext"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.3L3 9.5M3 4v5.5h5.5M4 13a8 8 0 0 0 14.3 4.3L21 14.5M21 20v-5.5h-5.5"/></svg>' + t('h.more') + '</button>' : ''}<a href="#where">${t('h.all')}</a><span class="sp"></span><span>${t('h.checked', { d: esc(checked()) })}. ${t('h.shelfN', { n: N.fmt(shared) })}</span></div></div>` : ''}
</div></section>

${same.length ? `<section class="band" id="where" aria-labelledby="mxT"><div class="wrap">
  <div class="sh"><h2 id="mxT">${t('mx.title')}</h2><p>${t('mx.sub')}</p></div>
  <div id="mxBox">${N.matrixHtml(same, shown)}</div>
  <div class="mx-more">${same.length > shown ? '<button type="button" class="btn pri" id="mxMore">' + t('mx.more', { n: Math.min(12, same.length - shown) }) + '</button>' : ''}<p class="small muted" style="flex:1 1 320px;max-width:76ch">${t('mx.note')}</p></div>
</div></section>` : ''}

<section class="band" style="padding-top:0" aria-labelledby="rlT"><div class="wrap">
  <div class="sh"><h2 id="rlT">${t('dl.title')}</h2><p>${t('dl.sub', { n: N.fmt(dealsN) })}</p></div>
  <div class="flt" id="dlF">${[['big', 'dl.big'], ['soon', 'dl.soon']].map(([k, l]) => '<button type="button" class="fch pl" data-dm="' + k + '" aria-pressed="' + (DF.mode === k) + '">' + t(l) + '</button>').join('')}<span class="gapx"></span>
    <button type="button" class="fch pl" data-dr="" aria-pressed="${!DF.ret}">${t('dl.anyRet')}</button>${COLS.filter(r => N.obs.some(o => o.r === r && o.discount && !o.expired)).map(r => '<button type="button" class="fch" style="--c:' + N.rcol(r) + '" data-dr="' + r + '" aria-pressed="' + (DF.ret === r) + '">' + esc(N.rname(N.R[r])) + '</button>').join('')}</div>
  <div class="pgrid" id="dlG" aria-live="polite">${dealCards()}</div>
  <p style="margin-top:28px"><a class="btn" href="#products" id="esAll">${t('dl.all')}</a></p>
</div></section>

<section class="band" style="padding-top:0" aria-labelledby="aiT"><div class="wrap">
  <div class="sh"><h2 id="aiT">${t('ai.title')}</h2><p>${t('ai.sub', { n: N.fmt(total) })} <a href="#categories">${t('ai.all')}</a></p></div>
  <div class="aisles">${AISLES.map(N.aisle).join('')}</div>
</div></section>

${basics.length ? `<section class="band" style="padding-top:0" aria-labelledby="popT"><div class="wrap">
  <div class="sh"><h2 id="popT">${t('bs.title')}</h2><div class="row between" style="flex-wrap:nowrap;align-items:flex-end"><p>${t('bs.sub')}</p><span class="strip-nav"><button type="button" class="btn" data-strip="-1" aria-label="${t('home.prev')}">${CHEV(-1)}</button><button type="button" class="btn" data-strip="1" aria-label="${t('home.next')}">${CHEV(1)}</button></span></div></div>
  <div class="strip" id="popStrip" tabindex="0" aria-label="${esc(t('bs.title'))}">${basics.map(p => N.productCard(p)).join('')}</div>
</div></section>` : ''}

<section class="band insband" aria-labelledby="bkT"><div class="wrap split">
  <div class="stack-m"><h2 id="bkT">${t('home.basketT')}</h2><p class="muted lead">${t('home.basketD')}</p><a class="btn pri" href="#basket">${t('home.basketCta')}</a></div>
  ${N.staplesTeaserHtml ? N.staplesTeaserHtml() : ''}
</div></section>

<section class="band askband" aria-labelledby="askT"><div class="wrap split">
  <div class="stack-m"><h2 id="askT">${t('ask.title')}</h2><p class="muted lead">${t('ask.sub')}</p><div class="row"><button type="button" class="btn pri" data-ask="">${t('ask.cta')}</button><a class="btn" href="${N.BOT_URL}" target="_blank" rel="noopener">${TG}${esc(t('tg.open'))}</a></div></div>
  <div class="askdemo" role="group" aria-label="${esc(t('ask.try'))}"><span class="tiny">${t('ask.try')}</span>${chips.map(q => '<button type="button" class="askq" data-ask="' + esc(q) + '"><span>' + esc(q) + '</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>').join('')}</div>
</div></section>

<section class="band" aria-labelledby="stT"><div class="wrap" id="locTeaser">${N.locTeaserHtml ? N.locTeaserHtml() : ''}</div></section>

<section class="band moreband" aria-label="NARX"><div class="wrap more3">
  <div><h2 class="fxh">${t('nav.insights')}</h2>${rstats()}<p class="small muted">${t('home.rsN')}</p><a class="btn sm" href="#insights">${t('home.insCta')}</a></div>
  <div><h2 class="fxh">${t('biz.title')}</h2><p class="muted">${t('biz.sub')} ${t('biz.realD')}</p><a class="btn sm" href="#business">${t('biz.cta')}</a></div>
  <div><h2 class="fxh">${t('home.coT')}</h2><p class="muted">${t('home.coD')}</p><p class="small"><b>${t('home.coNow')}</b><br><span class="muted">${t('home.coPlanned')}: ${window.NARX_DATA.CITIES_PLANNED.map(c => esc(N.dn(c))).join(', ')}</span></p></div>
</div><div class="wrap" style="margin-top:34px">${N.noticeHtml()}</div></section>`);

    N.bindSearch(document.getElementById('heroSearch'));
    const bays = document.getElementById('bays'), next = document.getElementById('bayNext');
    if (next) next.addEventListener('click', () => { turn++; bays.classList.remove('swap'); next.classList.remove('go'); void bays.offsetWidth; bays.innerHTML = set(turn).map(bay).join(''); bays.scrollTo({ left: 0 }); bays.classList.add('swap'); next.classList.add('go'); });
    const more = document.getElementById('mxMore');
    if (more) more.addEventListener('click', () => {
      const from = shown; shown = Math.min(same.length, shown + 12); document.querySelector('#mxBox tbody').insertAdjacentHTML('beforeend', same.slice(from, shown).map(mxRow).join(''));
      if (shown >= same.length) more.remove(); else more.textContent = t('mx.more', { n: Math.min(12, same.length - shown) });
    });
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
  };
  // the day the prices were last compared with the chains' own pages
  const checked = () => { const m = N.obs.reduce((a, o) => o.real && o.t > a ? o.t : a, 0), d = new Date(m); return d.getDate() + ' ' + N.mon(d.getMonth()); };
  // three plain facts about today's prices
  function rstats() {
    const cur = N.obs.filter(o => o.real && N.obsFresh(o) !== 'outdated'), d = cur.filter(o => o.discount > 0).map(o => o.discount);
    return '<dl class="rs">' + [[N.fmt(cur.length), 'home.rs1'], [d.length ? Math.round(N.median(d)) + '%' : '—', 'home.rs2'], [d.length ? Math.max.apply(null, d) + '%' : '—', 'home.rs3']].map(([v, k]) => '<div><dt>' + t(k) + '</dt><dd class="num">' + v + '</dd></div>').join('') + '</dl>';
  }
  // the address #where opens the home page at the comparison table
  R.where = function () { N.scrollToId = 'where'; R.home(); };
})();
