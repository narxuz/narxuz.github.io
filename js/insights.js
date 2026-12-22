/* NARX analytics on real prices: who is cheaper on the same goods, what a kilo costs, how deep the discounts are and when they end.
   Everything is computed on the page from today's published prices. The older analytics on sample data (js/pro.js) stay for the demo mode. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, t = N.t, P = window.NARX_PARSE;
  const COLS = ['korzinka', 'makro', 'baraka', 'magnit'];
  const app = () => document.getElementById('app');
  const pct = v => Math.round(v) + '%';
  const dec = (v, d) => v.toFixed(d).replace('.', S.lang === 'en' ? '.' : ',');

  const live = () => N.obs.filter(o => o.real && o.srcName !== 'shelf' && !o.expired && N.obsFresh(o) !== 'outdated' && N.P[o.p]);

  function sameGoods() { // {id: {chain: price}} for goods that several chains sell
    return N.sameAll().map(x => { const m = {}; x.st.chains.forEach(c => { m[c.s.r] = c.price; }); return m; });
  }
  N.sameAll = () => N.products.filter(p => p.real).map(p => ({ p, st: N.stats(p.id) })).filter(x => x.st.chains && x.st.chains.length > 1);

  const GUIDE = ['milk', 'eggs', 'bread', 'flour', 'buckwheat', 'pasta', 'oil', 'butter', 'cheese', 'yogurt', 'sausage', 'fruit', 'tea', 'coffee', 'juice', 'water', 'chocolate', 'laundry', 'toilet-paper', 'nappies'];
  function guide() {
    return GUIDE.map(type => {
      const by = {}; N.products.forEach(p => { if (!p.real || p.type !== type) return; const st = N.stats(p.id); if (!st.count || !isFinite(st.minUnit)) return; const l = N.unitInfo(p).label; (by[l] = by[l] || []).push({ v: st.minUnit, p }); });
      const l = Object.keys(by).sort((a, b) => by[b].length - by[a].length)[0]; if (!l || by[l].length < 3) return null;
      const v = by[l].sort((a, b) => a.v - b.v); return { type, unit: l, n: v.length, lo: v[0].v, md: N.median(v.map(x => x.v)), hi: v[v.length - 1].v, p: v[0].p };
    }).filter(Boolean);
  }

  const tipAttr = s => ' tabindex="0" data-tip="' + esc(s) + '"';
  const track = (v, max, tip) => '<span class="an-tr"' + tipAttr(tip) + '><i style="width:' + Math.max(1.2, v / max * 100).toFixed(1) + '%"></i></span>';

  let depthRet = '';
  const BINS = [[0, 10], [10, 20], [20, 30], [30, 40], [40, 50], [50, 101]];
  function depth(obs) {
    const d = obs.filter(o => o.discount && (!depthRet || o.r === depthRet)).map(o => o.discount), n = BINS.map(([a, b]) => d.filter(x => x >= a && x < b).length), max = Math.max.apply(null, n.concat([1]));
    const lab = ([a, b]) => a === 0 ? '< 10%' : b > 100 ? '50%+' : a + '–' + (b - 1) + '%';
    return '<div class="an-cols" role="list">' + BINS.map((b, i) => '<div class="an-c" role="listitem"' + tipAttr(lab(b) + ': ' + t('an.offers', { n: N.fmt(n[i]) })) + '><span class="an-v num">' + N.fmt(n[i]) + '</span><i style="--h:' + (n[i] / max).toFixed(3) + '"></i><span class="an-x">' + lab(b) + '</span></div>').join('') + '</div>' +
      (d.length ? '<p class="small muted">' + t('an.depthMed', { p: Math.round(N.median(d)) }) + '</p>' : '');
  }

  N.insightsPage = function () {
    const obs = live(), same = sameGoods(), diffs = same.map(m => { const v = Object.values(m); return (Math.max.apply(null, v) / Math.min.apply(null, v) - 1) * 100; });
    const wins = COLS.filter(r => N.R[r]).map(r => { const mine = same.filter(m => m[r]); return { r, n: mine.length, w: mine.filter(m => m[r] === Math.min.apply(null, Object.values(m))).length }; }).filter(x => x.n).sort((a, b) => b.w / b.n - a.w / a.n);
    const pairs = []; COLS.forEach((a, i) => COLS.slice(i + 1).forEach(b => { const s = same.filter(m => m[a] && m[b]); if (s.length < 2) return; pairs.push({ a, b, n: s.length, d: N.median(s.map(m => (m[b] / m[a] - 1) * 100)) }); })); pairs.sort((x, y) => y.n - x.n);
    const g = guide(), last = obs.reduce((m, o) => Math.max(m, o.t), 0);
    // offers by last day
    const ends = {}; obs.forEach(o => { if ((o.discount || o.mechanic) && o.validUntil) { const k = o.validUntil; (ends[k] = ends[k] || { n: 0, r: {} }).n++; ends[k].r[o.r] = (ends[k].r[o.r] || 0) + 1; } });
    const days = Object.keys(ends).sort(), dayMax = Math.max.apply(null, days.map(k => ends[k].n).concat([1]));
    // median discount: aisle by chain
    const grid = {}; obs.forEach(o => { if (!o.discount) return; const c = N.P[o.p].cat; ((grid[c] = grid[c] || {})[o.r] = grid[c][o.r] || []).push(o.discount); });
    const cats = Object.keys(grid).map(c => ({ c, n: Object.values(grid[c]).reduce((a, v) => a + v.length, 0) })).filter(x => x.n >= 4).sort((a, b) => b.n - a.n);
    const cell = v => { if (!v) return '<td class="no">—</td>'; const m = N.median(v), k = Math.min(1, Math.max(0, (m - 5) / 40)); return '<td class="hm" style="--k:' + Math.round(8 + k * 62) + '%"><b class="num">' + pct(m) + '</b> <small class="num">' + v.length + '</small></td>'; };
    const sum = COLS.filter(r => N.R[r]).map(r => { const o = obs.filter(x => x.r === r), d = o.filter(x => x.discount).map(x => x.discount); return { r, n: o.length, d: d.length, md: d.length ? N.median(d) : null, mx: d.length ? Math.max.apply(null, d) : null, mech: o.filter(x => x.mechanic).length }; });
    const months = [0, 1].map(i => { const d = new Date(N.TODAY), a = new Date(d.getFullYear(), d.getMonth() - i, 1), b = new Date(d.getFullYear(), d.getMonth() - i + 1, 1); return [a.getTime(), b.getTime(), N.mon(a.getMonth()) + ' ' + String(a.getFullYear()).slice(2)]; });
    const cheaper = p => Math.abs(p.d) < 1 ? '<span class="muted">' + t('an.equal') + '</span>' : t('an.cheaper', { r: '<b>' + esc(N.rname(N.R[p.d > 0 ? p.a : p.b])) + '</b>', p: Math.round(p.d > 0 ? (1 - 1 / (1 + p.d / 100)) * 100 : -p.d) });
    const bm = N.real.benchmarks || [], RAW = window.NARX_RAW;
    N.view(`<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / ${t('nav.insights')}</div>
<h1 class="an-h">${diffs.length ? t('an.h1', { p: Math.round(N.median(diffs)) }) : t('nav.insights')}</h1><p class="lst-sub">${t('an.sub', { n: N.fmt(same.length), d: esc(N.date(last)) })} <a href="#where">${t('an.seeAll')}</a></p></div>
<div class="wrap an">

<section class="an-2" aria-labelledby="anW"><div><h2 id="anW">${t('an.winT')}</h2><p class="muted">${t('an.winD')}</p>
<ul class="an-list">${wins.map(x => '<li><span class="an-k">' + N.rmark(N.R[x.r]) + '</span>' + track(x.w, x.n, N.rname(N.R[x.r]) + ': ' + t('an.winV', { a: x.w, b: x.n })) + '<b class="num">' + pct(x.w / x.n * 100) + '</b><small class="muted">' + t('an.winV', { a: x.w, b: x.n }) + '</small></li>').join('')}</ul></div>
<div><h3>${t('an.pairT')}</h3><table class="an-t"><thead><tr><th>${t('an.pair')}</th><th class="r">${t('an.same')}</th><th>${t('an.med')}</th></tr></thead><tbody>${pairs.map(p => '<tr><td>' + esc(N.rname(N.R[p.a])) + ' / ' + esc(N.rname(N.R[p.b])) + '</td><td class="r num">' + p.n + '</td><td>' + cheaper(p) + '</td></tr>').join('')}</tbody></table>
<p class="small muted" style="margin-top:14px">${t('an.caveat')}</p></div></section>

<section aria-labelledby="anG"><div class="sh"><h2 id="anG">${t('an.guideT')}</h2><p>${t('an.guideD')}</p></div>
<table class="an-t an-g"><thead><tr><th>${t('c.product')}</th><th class="r">${t('an.low')}</th><th class="r">${t('an.typ')}</th><th class="r">${t('an.high')}</th><th class="r xs">${t('an.n')}</th></tr></thead><tbody>${g.map(x => '<tr><td><a href="#cat-' + esc(x.p.cat) + '" data-gt="' + esc(x.type) + '" data-gc="' + esc(x.p.cat) + '">' + esc(N.ptype(x.p)) + '</a> <small class="muted">' + esc(x.unit) + '</small></td><td class="r"><b class="num low">' + N.fmt(x.lo) + '</b></td><td class="r"><b class="num">' + N.fmt(x.md) + '</b></td><td class="r num muted">' + N.fmt(x.hi) + '</td><td class="r num muted xs">' + x.n + '</td></tr>').join('')}</tbody></table></section>

<section class="an-2" aria-labelledby="anD"><div><h2 id="anD">${t('an.depthT')}</h2><p class="muted">${t('an.depthD')}</p>
<div class="flt" id="anF" role="group" aria-label="${esc(t('pl.chains'))}"><button type="button" class="fch pl" data-r="" aria-pressed="${!depthRet}">${t('dl.anyRet')}</button>${sum.filter(x => x.d).map(x => '<button type="button" class="fch" style="--c:' + N.rcol(x.r) + '" data-r="' + x.r + '" aria-pressed="' + (depthRet === x.r) + '">' + esc(N.rname(N.R[x.r])) + '</button>').join('')}</div>
<div id="anDepth">${depth(obs)}</div></div>
<div><h2 id="anE">${t('an.endT')}</h2><p class="muted">${t('an.endD')}</p>
<ul class="an-list an-days">${days.map(k => { const left = Math.round((P.dayStart(k) - N.TODAY) / 864e5), rs = Object.keys(ends[k].r).sort((a, b) => ends[k].r[b] - ends[k].r[a]); return '<li><span class="an-k"><b>' + esc(N.shortDate(k)) + '</b>' + (left <= 2 ? ' <small class="an-soon">' + (left <= 0 ? t('an.today') : t('an.left', { n: N.pl(left, 'w.day') })) + '</small>' : '') + '</span>' + track(ends[k].n, dayMax, N.shortDate(k) + ': ' + t('an.offers', { n: N.fmt(ends[k].n) }) + ' (' + rs.map(r => N.rname(N.R[r]) + ' ' + ends[k].r[r]).join(', ') + ')') + '<b class="num">' + N.fmt(ends[k].n) + '</b><small>' + rs.map(r => N.rmark(N.R[r])).join(' ') + '</small></li>'; }).join('')}</ul></div></section>

<section aria-labelledby="anC"><div class="sh"><h2 id="anC">${t('an.catT')}</h2><p>${t('an.catD')}</p></div>
<table class="an-t an-hm" id="anHm"><thead><tr><th>${t('nav.aisle1')}</th>${COLS.map(r => '<th>' + esc(N.rname(N.R[r])) + '</th>').join('')}</tr></thead><tbody>${cats.map((x, i) => '<tr' + (i > 11 ? ' hidden' : '') + '><td><a href="#cat-' + esc(x.c) + '">' + esc(N.cname(x.c)) + '</a></td>' + COLS.map(r => cell(grid[x.c][r])).join('') + '</tr>').join('')}</tbody></table>
${cats.length > 12 ? '<p style="margin-top:18px"><button type="button" class="btn" id="anAll">' + t('an.allRows', { n: cats.length }) + '</button></p>' : ''}</section>

<section aria-labelledby="anS"><h2 id="anS">${t('ri.title')}</h2>
<table class="an-t an-src"><thead><tr><th>${t('c.retailer')}</th><th class="r">${t('ri.listings')}</th><th class="r">${t('ri.withDisc')}</th><th class="r">${t('ri.medDisc')}</th><th class="r xs">${t('ri.maxDisc')}</th><th class="r xs">${t('ri.multi')}</th></tr></thead><tbody>${sum.map(x => '<tr><td>' + N.rmark(N.R[x.r]) + '</td><td class="r num"><b>' + N.fmt(x.n) + '</b></td><td class="r num">' + N.fmt(x.d) + '</td><td class="r num">' + (x.md == null ? '—' : pct(x.md)) + '</td><td class="r num xs">' + (x.mx == null ? '—' : x.mx + '%') + '</td><td class="r num xs">' + (x.mech || '—') + '</td></tr>').join('')}</tbody></table>
<p class="small muted" style="margin-top:12px;max-width:84ch">${t('ri.d')} <a href="#methodology">${t('foot.data')}</a></p></section>

<section class="an-more"><details><summary>${t('rep.title')}</summary><p class="muted">${t('rep.dReal')}</p><div class="row"><label class="f" style="min-width:180px"><span>${t('rep.month')}</span><select id="rMonth">${months.map((m, i) => '<option value="' + i + '">' + m[2] + '</option>').join('')}</select></label><button type="button" class="btn pri" id="rGen" style="align-self:flex-end">${t('rep.gen')}</button></div><div id="rOut" style="margin-top:16px"></div></details>
<details><summary>${t('bm.title')}</summary><p class="muted">${t('bm.d')}</p><p class="tiny muted">${t('bm.date')} · ${N.extLink(RAW.xalqsavati.source)}</p><table class="an-t"><thead><tr><th>${t('bm.cat')}</th><th class="r">${t('bm.low')}</th><th>${t('bm.where')}</th></tr></thead><tbody>${bm.map(b => '<tr><td>' + esc(N.bmName(b.cat)) + '</td><td class="r num">' + N.fmt(b.price) + ' ' + t('cur') + ' / ' + esc(N.bmUnit(b.unit)) + (b.flag ? '<br><span class="chip outdated">' + t('bm.flag') + '</span>' : '') + '</td><td>' + esc(N.bmWhere(b.retailer)) + '</td></tr>').join('')}</tbody></table></details></section>
${N.noticeHtml()}</div>`);
    document.getElementById('anF').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; depthRet = b.dataset.r; document.querySelectorAll('#anF button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.r === depthRet))); document.getElementById('anDepth').innerHTML = depth(obs); });
    const all = document.getElementById('anAll'); if (all) all.addEventListener('click', () => { document.querySelectorAll('#anHm tr[hidden]').forEach(r => { r.hidden = false; }); all.parentNode.remove(); });
    app().querySelectorAll('[data-gt]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); N.openProducts({ cat: a.dataset.gc, type: a.dataset.gt }); }));
    document.getElementById('rGen').addEventListener('click', () => { const i = +document.getElementById('rMonth').value; N.renderReport(document.getElementById('rOut'), months[i], months[i + 1] || null, { sum: true, prod: true, var: true }, N.products.filter(p => p.real).map(p => p.id), { type: '', retailer: '', district: '' }); });
  };

  /* one small tooltip for every bar on the page: pointer and keyboard */
  let tip = null;
  function show(el, x) {
    if (!tip) { tip = document.createElement('div'); tip.className = 'an-tip'; tip.setAttribute('role', 'status'); document.body.appendChild(tip); }
    tip.textContent = el.dataset.tip; tip.hidden = false; const r = el.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, (x == null ? r.left + r.width / 2 : x) - w / 2)) + 'px'; tip.style.top = Math.max(8, r.top - tip.offsetHeight - 8) + 'px';
  }
  const hide = () => { if (tip) tip.hidden = true; };
  document.addEventListener('pointermove', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) show(el, e.clientX); else hide(); }, { passive: true });
  document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el && el.matches(':focus-visible')) show(el); else hide(); });
  document.addEventListener('scroll', hide, { passive: true, capture: true });
  addEventListener('hashchange', hide);
})();
