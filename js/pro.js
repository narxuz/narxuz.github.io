/* NARX Market Insights and Business portal. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, t = N.t, esc = N.esc, R = N.routes, DAY = N.DAY;
  const app = () => document.getElementById('app');
  const TYPES = ['chain', 'independent', 'bazaar'];
  const COLORS = { chain: 'var(--ink)', independent: 'var(--blue)', bazaar: 'var(--warn)' };

  /* ---------- analytics helpers ---------- */
  function inFilter(o, f) {
    const s = N.ST[o.s];
    return N.usable(s) && (!f.type || s.ret.type === f.type) && (!f.retailer || s.r === f.retailer) && (!f.district || s.district === f.district);
  }
  // the time-series analytics below run on the demo dataset only; real retailer data has its own section (N.insightsRealHtml)
  const prodsIn = cat => N.products.filter(p => !p.real && (!cat || p.cat === cat || (N.C[p.cat] && N.C[p.cat].parent === cat)));
  const curOffers = (pid, f) => N.offers(pid, { type: f.type, district: f.district }).filter(o => o.fresh !== 'outdated' && (!f.retailer || o.s.r === f.retailer));
  function spreadOf(pid, f) { const cur = curOffers(pid, f); if (cur.length < 3) return null; const v = cur.map(o => o.price), mn = Math.min.apply(null, v); return (Math.max.apply(null, v) - mn) / mn * 100; }
  N.indexSeries = function (pids, days, f) {
    const from = N.NOW - days * DAY, bucket = days <= 30 ? DAY : days <= 90 ? 7 * DAY : 14 * DAY, per = new Map();
    for (const pid of pids) {
      const m = new Map();
      for (const sid of (N.byP.get(pid) || [])) for (const o of N.byPS.get(pid + '|' + sid)) { if (o.t < from || !inFilter(o, f)) continue; const k = Math.floor((o.t - N.TODAY) / bucket); if (!m.has(k)) m.set(k, []); m.get(k).push(o.price); }
      const ks = Array.from(m.keys()).sort((a, b) => a - b); if (ks.length < 2) continue;
      const base = N.median(m.get(ks[0]));
      ks.forEach(k => { if (!per.has(k)) per.set(k, []); per.get(k).push(N.median(m.get(k)) / base * 100); });
    }
    return Array.from(per.entries()).sort((a, b) => a[0] - b[0]).filter(([, v]) => v.length >= Math.max(1, Math.floor(pids.length * 0.25)))
      .map(([k, v]) => ({ t: N.TODAY + k * bucket + bucket / 2, v: v.reduce((a, b) => a + b, 0) / v.length, n: v.length }));
  };
  function typeIndex(pids, f, period) {
    const out = {};
    TYPES.forEach(ty => {
      const rel = [];
      for (const pid of pids) {
        let all, mine;
        if (period) {
          const obs = []; for (const sid of (N.byP.get(pid) || [])) for (const o of N.byPS.get(pid + '|' + sid)) if (o.t >= period[0] && o.t < period[1] && inFilter(o, { district: f.district })) obs.push(o);
          all = obs.map(o => o.price); mine = obs.filter(o => N.ST[o.s].ret.type === ty).map(o => o.price);
        } else { const cur = N.offers(pid, { district: f.district }).filter(o => o.fresh !== 'outdated'); all = cur.map(o => o.price); mine = cur.filter(o => o.s.ret.type === ty).map(o => o.price); }
        if (all.length >= 3 && mine.length) rel.push((N.median(mine) / N.median(all) - 1) * 100);
      }
      out[ty] = rel.length ? { v: N.median(rel), n: rel.length } : null;
    });
    return out;
  }
  function headToHead(pids, a, b, f) { // median % difference of type a vs type b on products both sell
    const rel = []; let offers = 0;
    for (const pid of pids) {
      const cur = N.offers(pid, { district: f.district }).filter(o => o.fresh !== 'outdated');
      const A = cur.filter(o => o.s.ret.type === a).map(o => o.price), Bv = cur.filter(o => o.s.ret.type === b).map(o => o.price);
      if (A.length && Bv.length) { rel.push((N.median(A) / N.median(Bv) - 1) * 100); offers += A.length + Bv.length; }
    }
    return rel.length >= 2 ? { v: N.median(rel), n: rel.length, o: offers } : null;
  }

  /* ---------- INSIGHTS ---------- */
  const IF = { cat: '', type: '', retailer: '', district: '', days: 90, product: 'rice-devzira-1kg', hp: 0 };
  R.insights = function () {
    if (!N.demoOn() && N.real) return N.insightsPage(); // real prices: js/insights.js; the analytics below run on the sample data of the demo mode
    const f = { type: IF.type, retailer: IF.retailer, district: IF.district };
    const pids = prodsIn(IF.cat).map(p => p.id), from = N.NOW - IF.days * DAY;
    let nObs = 0; const storesSeen = new Set(), srcCount = {};
    for (const pid of pids) for (const sid of (N.byP.get(pid) || [])) for (const o of N.byPS.get(pid + '|' + sid)) if (o.t >= from && inFilter(o, f)) { nObs++; storesSeen.add(o.s); const k = o.est ? 'estimated' : o.src; srcCount[k] = (srcCount[k] || 0) + 1; }
    const offers = pids.flatMap(pid => N.offers(pid, { type: f.type, district: f.district }).filter(o => !f.retailer || o.s.r === f.retailer));
    const fresh = offers.filter(o => o.fresh === 'fresh').length, aging = offers.filter(o => o.fresh === 'aging').length, old = offers.length - fresh - aging;
    const tracked = new Set(offers.filter(o => o.fresh !== 'outdated').map(o => o.p.id)).size;
    const subcats = N.cats.filter(c => c.parent && (!IF.cat || c.id === IF.cat || c.parent === IF.cat));
    const catSpread = subcats.map(c => { const sp = N.products.filter(p => p.cat === c.id).map(p => spreadOf(p.id, f)).filter(v => v != null); return { c, v: sp.length ? N.median(sp) : null, n: sp.length }; }).filter(x => x.v != null).sort((a, b) => b.v - a.v);
    const allSp = pids.map(pid => spreadOf(pid, f)).filter(v => v != null), medSpread = allSp.length ? N.median(allSp) : null, top = catSpread.find(x => x.n >= 2) || null;
    const idx = N.indexSeries(pids, IF.days, f);
    const idxTypes = TYPES.map(ty => ({ ty, s: f.type && f.type !== ty ? [] : N.indexSeries(pids, IF.days, Object.assign({}, f, { type: ty })) }));
    const last = idx.length ? idx[idx.length - 1].v - 100 : null;
    const tIdx = subcats.map(c => ({ c, r: typeIndex(N.products.filter(p => p.cat === c.id).map(p => p.id), f) })).filter(x => TYPES.some(ty => x.r[ty]));
    const retIdx = IF.retailer ? subcats.map(c => {
      const rel = []; N.products.filter(p => p.cat === c.id).forEach(p => { const cur = N.offers(p.id, { district: f.district }).filter(o => o.fresh !== 'outdated'), mine = cur.filter(o => o.s.r === IF.retailer); if (cur.length >= 3 && mine.length) rel.push((N.median(mine.map(o => o.price)) / N.median(cur.map(o => o.price)) - 1) * 100); });
      return { c, v: rel.length ? N.median(rel) : null, n: rel.length };
    }) : null;
    const bvs = headToHead(pids, 'bazaar', 'chain', f), mvc = headToHead(pids, 'independent', 'chain', f);
    // distribution: every current offer vs its product median
    const devs = []; pids.forEach(pid => { const cur = curOffers(pid, f); if (cur.length < 2) return; const md = N.median(cur.map(o => o.price)); cur.forEach(o => devs.push((o.price / md - 1) * 100)); });
    const bins = [[-Infinity, -20, '≤ −20%'], [-20, -10, '−20…−10%'], [-10, -3, '−10…−3%'], [-3, 3, '±3%'], [3, 10, '+3…+10%'], [10, 20, '+10…+20%'], [20, Infinity, '≥ +20%']].map(([a, b, l]) => ({ l, n: devs.filter(d => d >= a && d < b).length, neg: b <= -3, pos: a >= 3 }));
    const binMax = Math.max.apply(null, bins.map(x => x.n).concat([1]));
    // availability by store type
    const avail = TYPES.map(ty => { const ss = N.stores.filter(s => N.usable(s) && s.ret.type === ty && (!f.district || s.district === f.district)); if (!ss.length) return null; const shares = ss.map(s => pids.filter(pid => { const o = N.priceAt(pid, s.id, true); return !!o; }).length / (pids.length || 1) * 100); return { ty, v: shares.reduce((a, b) => a + b, 0) / shares.length, n: ss.length }; }).filter(Boolean);
    const nm = IF.days >= 365 ? 12 : 6, months = [];
    { const d = new Date(N.TODAY); for (let i = nm - 1; i >= 0; i--) { const a = new Date(d.getFullYear(), d.getMonth() - i, 1), b = new Date(d.getFullYear(), d.getMonth() - i + 1, 1); months.push([a.getTime(), b.getTime(), N.mon(a.getMonth()) + ' ' + String(a.getFullYear()).slice(2)]); } }
    const histRows = pids.slice(0, 14).map(pid => ({ p: N.P[pid], m: months.map(([a, b]) => { const v = []; for (const sid of (N.byP.get(pid) || [])) for (const o of N.byPS.get(pid + '|' + sid)) if (o.t >= a && o.t < b && inFilter(o, f)) v.push(o.price); return v.length ? { v: v.reduce((x, y) => x + y, 0) / v.length, n: v.length } : null; }) }));
    const storesByType = TYPES.map(ty => ({ k: t('tys.' + ty), v: N.stores.filter(s => N.usable(s) && s.ret.type === ty && (!f.district || s.district === f.district)).length }));
    const coverage = subcats.map(c => { const ps = N.products.filter(p => p.cat === c.id); return { c, ps: ps.length, good: ps.filter(p => N.stats(p.id, { district: f.district, type: f.type }).count >= 3).length }; }).filter(x => x.ps);
    const hp = N.P[IF.product] ? IF.product : pids[0];
    const periods = [[7, 'pp.p7'], [30, 'pp.p30'], [90, 'pp.p90'], [365, 'pp.p365']].map(([d, l]) => ({ d, l: t(l), h: N.history(hp, d, f) }));
    if (!IF.hp || !periods.find(x => x.d === IF.hp && x.h.enough)) { const e = periods.filter(x => x.h.enough); IF.hp = e.length ? (e.find(x => x.d === 90) || e[e.length - 1]).d : 0; }
    const per = periods.find(x => x.d === IF.hp);
    const title = top ? t('ins.titleGap', { c: esc(N.cname(top.c.id)), p: top.v.toFixed(0) }) : t('ins.titleNone');
    const sel = (id, opts, v) => '<select id="' + id + '">' + opts.map(([k, l]) => '<option value="' + esc(k) + '"' + (String(k) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select>';
    const catOpts = [['', t('cp.allCats')]].concat(N.cats.filter(c => !c.parent).flatMap(c => [[c.id, N.cname(c.id)]].concat(N.cats.filter(s => s.parent === c.id).map(s => [s.id, '— ' + N.cname(s.id)]))));
    const cell = r => r ? '<td class="r num" style="color:' + (r.v < -1 ? 'var(--green)' : r.v > 1 ? 'var(--bad)' : 'inherit') + '"><b>' + N.pct(r.v, 1) + '</b> <span class="tiny muted">(' + r.n + ')</span></td>' : '<td class="r muted tiny">' + t('ins.nodata') + '</td>';
    const vsCard = (title2, r) => '<div class="vs"><span class="small muted" style="font-weight:700">' + title2 + '</span>' + (r ? '<b style="color:' + (r.v < -1 ? 'var(--green)' : r.v > 1 ? 'var(--bad)' : 'inherit') + '">' + (Math.abs(r.v) < 1 ? t('ins.same') : r.v < 0 ? t('ins.cheaper', { p: Math.abs(r.v).toFixed(1).replace('.', S.lang === 'en' ? '.' : ',') }) : t('ins.dearer', { p: r.v.toFixed(1).replace('.', S.lang === 'en' ? '.' : ',') })) + '</b><span class="tiny muted">' + t('ins.vsN', { n: r.n, o: r.o }) + '</span>' : '<span class="small muted">' + t('ins.vsNone') + '</span>') + '</div>';
    const html = `<style>.ins-f{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}.ins-f label{font-size:13px;font-weight:700;color:var(--muted)}.ins-f label span{display:block;margin-bottom:4px}
@media(max-width:900px){.ins-f{grid-template-columns:repeat(2,minmax(0,1fr))}}.ig{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:16px}@media(max-width:900px){.ig{grid-template-columns:minmax(0,1fr)}}
.hcell{text-align:right;white-space:nowrap}.vsrow{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:12px}@media(max-width:600px){.vsrow{grid-template-columns:minmax(0,1fr)}}
.vs{display:flex;flex-direction:column;gap:4px;padding:16px;border-radius:14px;background:var(--sunk)}.vs b{font-size:24px;letter-spacing:-.02em}
.hist{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end;height:180px;margin-top:14px}.hist .c{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;height:100%}
.hist .bar{width:100%;border-radius:8px 8px 3px 3px;background:var(--muted);transform-origin:bottom;animation:growY .8s var(--ease) both}.hist .bar.neg{background:var(--green)}.hist .bar.mid{background:var(--lime)}.hist .bar.pos{background:var(--bad);opacity:.75}
.hist .n{font-size:12px;font-weight:750}.hist .l{font-size:11px;color:var(--muted);text-align:center;line-height:1.2;min-height:28px}
@keyframes growY{from{transform:scaleY(0)}}</style>
<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / ${t('nav.insights')}</div>
<div class="row between"><span class="kicker">${t('ins.kicker')}</span>${N.demoOn() ? N.demoTag(t('ins.computed')) : ''}</div>
<h1 style="font-size:clamp(28px,3.6vw,42px);max-width:30ch;margin-top:8px">${top ? title : t('nav.insights')}</h1>${top ? '' : '<p class="ins-none">' + t('ins.titleNone') + '</p>'}
<p class="muted" style="margin-top:10px;max-width:78ch">${t('ins.intro')}</p>
<div class="ins-f" style="margin-top:20px">
<label><span>${t('cp.cat')}</span>${sel('iCat', catOpts, IF.cat)}</label>
<label><span>${t('cp.type')}</span>${sel('iType', [['', t('cp.allTypes')]].concat(TYPES.map(ty => [ty, t('tys.' + ty)])), IF.type)}</label>
<label><span>${t('ins.retailer')}</span>${sel('iRet', [['', t('ins.allRetailers')]].concat(N.retailers.filter(r => !r.real && r.verification !== 'suspended').map(r => [r.id, N.rname(r)])), IF.retailer)}</label>
<label><span>${t('c.district')}</span>${sel('iDist', [['', t('hdr.allCity')]].concat(window.NARX_DATA.DISTRICTS.map(d => [d, N.dn(d)])), IF.district)}</label>
<label><span>${t('ins.period')}</span>${sel('iDays', [['7', t('ins.last7')], ['30', t('ins.last30')], ['90', t('ins.last90')], ['365', t('ins.last365')]], String(IF.days))}</label></div></div>

<div class="wrap stack-l" style="padding:20px max(4vw,16px) 72px">
${N.insightsRealHtml ? N.insightsRealHtml() : ''}
<div class="row between" style="margin-top:12px"><h2 style="font-size:clamp(22px,2.6vw,30px)">${t('ri.demoT')}</h2>${N.demoTag(t('ins.computed'))}</div>
<div class="kpi">
<div><span>${t('ins.kObs')}</span><b>${N.fmt(nObs)}</b><span>${t('ins.kObsSub', { n: storesSeen.size })}</span></div>
<div><span>${t('ins.kProd')}</span><b>${tracked}</b><span>${t('ins.kProdSub', { n: pids.length })}</span></div>
<div><span>${t('ins.kSpread')}</span><b>${medSpread == null ? '—' : medSpread.toFixed(0) + '%'}</b><span>${t('ins.kSpreadSub', { n: allSp.length })}</span></div>
<div><span>${t('ins.kIdx')}</span><b class="${last != null && last < 0 ? 'g' : ''}">${last == null ? '—' : N.pct(last, 1)}</b><span>${t('ins.kIdxSub', { n: idx.length ? idx[idx.length - 1].n : 0 })}</span></div>
<div><span>${t('ins.kFresh')}</span><b>${offers.length ? Math.round(fresh / offers.length * 100) + '%' : '—'}</b><span>${t('ins.kFreshSub', { o: old, n: offers.length })}</span></div></div>

<div class="ig">
<section class="card" aria-labelledby="pmT"><h3 id="pmT">${t('ins.moveT')}</h3><p class="tiny muted" style="margin:4px 0 10px">${t('ins.moveD')}</p>
<div class="legend"><span style="color:var(--green)"><i></i>${t('ins.all')}</span>${idxTypes.filter(x => x.s.length > 1).map(x => '<span style="color:' + COLORS[x.ty] + '"><i></i>' + esc(t('tys.' + x.ty)) + '</span>').join('')}</div>
<div class="fig" id="idxFig" style="margin-top:8px"></div></section>
<section class="card" aria-labelledby="csT"><h3 id="csT">${t('ins.gapT')}</h3><p class="tiny muted" style="margin:4px 0 10px">${t('ins.gapD')}</p>
${catSpread.length ? N.bars(catSpread.slice(0, 10).map((x, i) => ({ k: N.cname(x.c.id), v: x.v, label: x.v.toFixed(0) + '% · ' + N.pl(x.n, 'w.product'), cls: i === 0 ? 'l' : '' }))) : '<p class="muted small">' + t('ins.noData') + '</p>'}</section></div>

<section class="card" aria-labelledby="vsT"><h3 id="vsT">${t('ins.vsT')}</h3><div class="vsrow">${vsCard(t('ins.bvs'), bvs)}${vsCard(t('ins.mvc'), mvc)}</div></section>

<section class="card" aria-labelledby="rtT"><h3 id="rtT">${t('ins.typeT')}</h3><p class="tiny muted" style="margin-top:4px">${t('ins.typeD')}</p>
${tIdx.length ? '<div class="scroll" style="margin-top:12px"><table><thead><tr><th>' + t('cp.cat') + '</th>' + TYPES.map(ty => '<th class="r">' + esc(t('tys.' + ty)) + '</th>').join('') + (IF.retailer ? '<th class="r">' + esc(N.rname(N.R[IF.retailer])) + '</th>' : '') + '</tr></thead><tbody>' +
        tIdx.map(x => '<tr><td>' + esc(N.cname(x.c.id)) + '</td>' + TYPES.map(ty => cell(x.r[ty])).join('') + (retIdx ? cell(((retIdx.find(y => y.c.id === x.c.id) || {}).v != null) ? retIdx.find(y => y.c.id === x.c.id) : null) : '') + '</tr>').join('') + '</tbody></table></div>' : '<p class="muted small">' + t('ins.noData') + '</p>'}</section>

<div class="ig">
<section class="card" aria-labelledby="dsT"><h3 id="dsT">${t('ins.distT')}</h3><p class="tiny muted" style="margin-top:4px">${t('ins.distD', { n: devs.length })}</p>
<div class="hist" role="img" aria-label="${esc(t('ins.distT'))}">${bins.map((b, i) => '<div class="c"><span class="n">' + b.n + '</span><span class="bar ' + (b.neg ? 'neg' : b.pos ? 'pos' : 'mid') + '" style="height:' + Math.max(2, b.n / binMax * 100).toFixed(1) + '%;animation-delay:' + (i * 0.05) + 's"></span><span class="l">' + b.l + '</span></div>').join('')}</div></section>
<section class="card" aria-labelledby="avT"><h3 id="avT">${t('ins.avT')}</h3><p class="tiny muted" style="margin:4px 0 10px">${t('ins.avD')}</p>
${avail.length ? N.bars(avail.map(a => ({ k: t('tys.' + a.ty), sub: t('ins.avN', { n: a.n }), v: a.v, label: a.v.toFixed(0) + '%', cls: 'g' })), { max: 100 }) : '<p class="muted small">' + t('ins.noData') + '</p>'}</section></div>

<section class="card" aria-labelledby="phT"><div class="row between"><div><h3 id="phT">${t('ins.phT')}</h3><p class="tiny muted" style="margin-top:4px">${t('ins.phD')}</p></div>
<div class="row"><label class="sr" for="iProd">${t('ct.product')}</label>${sel('iProd', N.products.map(p => [p.id, N.pname(p) + ', ' + N.pack(p)]), hp)}
<div class="seg" role="group" aria-label="${esc(t('ins.period'))}">${periods.map(x => '<button data-hp="' + x.d + '" aria-pressed="' + (IF.hp === x.d) + '"' + (x.h.enough ? '' : ' disabled title="' + esc(t('pp.notEnough')) + '"') + '>' + x.l + '</button>').join('')}</div></div></div>
${per ? '<div class="kpi" style="margin:14px 0"><div><span>' + t('c.average') + '</span><b class="num">' + N.uzs(per.h.avg) + '</b></div><div><span>' + t('pp.hiObs') + '</span><b class="num">' + N.uzs(per.h.hi) + '</b></div><div><span>' + t('pp.loObs') + '</span><b class="num g">' + N.uzs(per.h.lo) + '</b></div><div><span>' + t('pp.nObs') + '</span><b>' + per.h.n + '</b></div></div><div class="fig" id="phFig"></div>' : '<div class="empty"><h3>' + t('ins.phNone') + '</h3><p>' + t('ins.phNoneD') + '</p></div>'}</section>

<div class="ig">
<section class="card" aria-labelledby="hT"><h3 id="hT">${t('ins.mT')}</h3><p class="tiny muted" style="margin:4px 0 10px">${t('ins.mD')}${pids.length > 14 ? ' ' + t('ins.mMore') : ''}</p>
<div class="scroll"><table style="font-size:13.5px"><thead><tr><th>${t('ct.product')}</th>${months.map(m => '<th class="hcell">' + m[2] + '</th>').join('')}</tr></thead><tbody>${histRows.map(r => '<tr><td style="min-width:200px"><div class="row" style="gap:8px;flex-wrap:nowrap;justify-content:space-between"><span><a href="#p-' + esc(r.p.id) + '">' + esc(N.pname(r.p)) + '</a> <span class="tiny muted">' + esc(N.pack(r.p)) + '</span></span><button class="btn sm icon" data-add="' + esc(r.p.id) + '" aria-label="' + esc(t('c.add') + ': ' + N.pname(r.p)) + '" title="' + esc(t('c.add')) + '">+</button></div></td>' + r.m.map(v => '<td class="hcell num" title="' + (v ? esc(N.pl(v.n, 'w.obs')) : '') + '">' + (v == null ? '<span class="muted">—</span>' : N.fmt(v.v)) + '</td>').join('') + '</tr>').join('')}</tbody></table></div></section>
<section class="card stack-m" aria-labelledby="dcT"><h3 id="dcT">${t('ins.covT')}</h3>
<div><h4 class="small">${t('ins.byType')}</h4>${N.bars(storesByType.map(x => ({ k: x.k, v: x.v, label: x.v })))}</div>
<div><h4 class="small">${t('ins.bySrc')}</h4>${N.bars(Object.keys(srcCount).map(k => ({ k: N.srcName(k), v: srcCount[k], label: N.fmt(srcCount[k]) })))}</div>
<div><h4 class="small">${t('ins.fresh')}</h4>${N.bars([{ k: t('ins.f1'), v: fresh, label: fresh, cls: 'g' }, { k: t('ins.f2'), v: aging, label: aging, cls: 'm' }, { k: t('ins.f3'), v: old, label: old }])}</div>
<div><h4 class="small">${t('ins.three')}</h4>${N.bars(coverage.slice(0, 8).map(x => ({ k: N.cname(x.c.id), v: x.good / x.ps * 100, label: x.good + ' / ' + x.ps })), { max: 100 })}</div></section></div>

<section class="card" id="report" aria-labelledby="repT"><h3 id="repT">${t('rep.title')}</h3>
<p class="small muted" style="margin:6px 0 14px;max-width:80ch">${t('rep.d')}</p>
<div class="grid3"><label class="f"><span>${t('rep.month')}</span><select id="rMonth">${months.slice().reverse().map((m, i) => '<option value="' + i + '">' + m[2] + '</option>').join('')}</select></label>
<fieldset style="border:0;padding:0;margin:0;grid-column:span 2"><legend class="small" style="font-weight:650;margin-bottom:6px">${t('rep.sections')}</legend><div class="row" style="gap:16px">
${[['sum', 'rep.sum'], ['prod', 'rep.prod'], ['bench', 'rep.bench'], ['var', 'rep.var']].map(([k, l]) => '<label class="row small" style="gap:6px"><input type="checkbox" data-sec="' + k + '" checked>' + t(l) + '</label>').join('')}</div></fieldset></div>
<div class="row" style="margin-top:14px"><button class="btn pri" id="rGen">${t('rep.gen')}</button></div><div id="rOut" style="margin-top:16px"></div></section>
${N.noticeHtml()}</div>`;
    N.view(html, true);
    const on = (id, k, num) => document.getElementById(id).addEventListener('change', e => { IF[k] = num ? +e.target.value : e.target.value; R.insights(); });
    on('iCat', 'cat'); on('iType', 'type'); on('iRet', 'retailer'); on('iDist', 'district'); on('iDays', 'days', true); on('iProd', 'product');
    app().querySelectorAll('[data-hp]').forEach(b => b.addEventListener('click', () => { IF.hp = +b.dataset.hp; R.insights(); }));
    N.lineChart(document.getElementById('idxFig'), { label: t('ins.moveT'), series: [{ pts: idx, color: 'var(--green)', w: 3 }].concat(idxTypes.filter(x => x.s.length > 1).map(x => ({ pts: x.s, color: COLORS[x.ty], w: 1.4, dash: true }))), yFmt: v => v.toFixed(0), tipFmt: p => t('chart.index', { v: p.v.toFixed(1), n: p.n }) });
    if (per) N.lineChart(document.getElementById('phFig'), { label: t('ins.phT'), series: [{ pts: per.h.series.map(x => ({ t: x.t, v: x.med, lo: x.lo, hi: x.hi, n: x.n })), color: 'var(--green)', w: 2.6 }], band: per.h.series.map(x => ({ t: x.t, lo: x.lo, hi: x.hi })), tipFmt: x => t('chart.median', { p: N.uzs(x.v) }) + ' · ' + N.pl(x.n, 'w.obs') });
    document.getElementById('rGen').addEventListener('click', () => {
      const mi = +document.getElementById('rMonth').value, m = months[months.length - 1 - mi], pm = months[months.length - 2 - mi];
      const secs = {}; app().querySelectorAll('[data-sec]').forEach(c => { secs[c.dataset.sec] = c.checked; });
      N.renderReport(document.getElementById('rOut'), m, pm, secs, pids, f);
    });
  };

  N.renderReport = function (box, m, pm, secs, pids, f) {
    const avg = (pid, a, b) => { const v = []; for (const sid of (N.byP.get(pid) || [])) for (const o of N.byPS.get(pid + '|' + sid)) if (o.t >= a && o.t < b && inFilter(o, f)) v.push(o.price); return v.length ? { v: v.reduce((x, y) => x + y, 0) / v.length, n: v.length, min: Math.min.apply(null, v), max: Math.max.apply(null, v) } : null; };
    const rows = pids.map(pid => ({ p: N.P[pid], cur: avg(pid, m[0], m[1]), prev: pm ? avg(pid, pm[0], pm[1]) : null })).filter(r => r.cur);
    const chg = rows.filter(r => r.prev).map(r => Object.assign(r, { d: (r.cur.v / r.prev.v - 1) * 100 })).sort((a, b) => b.d - a.d);
    const nObs = rows.reduce((a, r) => a + r.cur.n, 0), csv = [N.csvLine(['section', 'item', 'metric', 'value', 'observations'])];
    let h = '<div class="card" style="background:var(--raise)"><div class="row between"><div><div class="tiny muted" style="font-weight:700">' + t('rep.kicker') + '</div><h3 style="font-size:22px;margin-top:4px">' + esc(N.dn('') || t('foot.city')) + ' · ' + esc(m[2]) + '</h3></div>' + (N.demoOn() ? '<span class="chip demo">' + t('s.demo') + '</span>' : '') + '</div>';
    if (!rows.length) h += '<p class="muted" style="margin-top:12px">' + t('rep.none') + '</p>';
    else {
      if (secs.sum) {
        h += '<h4 style="margin-top:16px">' + t('rep.sum') + '</h4><p class="small" style="margin-top:6px">' + t('rep.sumText', { n: N.fmt(nObs), p: rows.length }) + ' ' + (chg.length ? t('rep.up', { x: esc(N.pname(chg[0].p)), d: N.pct(chg[0].d, 1) }) + ' ' + t('rep.down', { x: esc(N.pname(chg[chg.length - 1].p)), d: N.pct(chg[chg.length - 1].d, 1), m: esc(pm ? pm[2] : '') }) : t('rep.noPrev')) + '</p>';
        csv.push(N.csvLine(['summary', 'all', 'observations', nObs, nObs]));
        chg.forEach(r => csv.push(N.csvLine(['summary', r.p.name + ' ' + N.packEn(r.p), 'change_vs_prev_month_pct', r.d.toFixed(2), r.cur.n])));
      }
      if (secs.prod) {
        h += '<h4 style="margin-top:16px">' + t('rep.prod') + '</h4><div class="scroll"><table class="stack" style="font-size:13.5px"><thead><tr><th>' + t('ct.product') + '</th><th class="r">' + t('c.average') + '</th><th class="r">' + t('rep.low') + '</th><th class="r">' + t('rep.high') + '</th><th class="r">' + t('rep.change') + '</th><th class="r">' + t('rep.obs') + '</th></tr></thead><tbody>' +
          rows.slice(0, 15).map(r => '<tr><td>' + esc(N.pname(r.p) + ', ' + N.pack(r.p)) + '</td><td class="r num">' + N.uzs(r.cur.v) + '</td><td class="r num">' + N.fmt(r.cur.min) + '</td><td class="r num">' + N.fmt(r.cur.max) + '</td><td class="r num">' + (r.prev ? N.pct((r.cur.v / r.prev.v - 1) * 100, 1) : '—') + '</td><td class="r">' + r.cur.n + '</td></tr>').join('') + '</tbody></table></div>';
        rows.forEach(r => csv.push(N.csvLine(['products', r.p.name + ' ' + N.packEn(r.p), 'avg_uzs', Math.round(r.cur.v), r.cur.n])));
      }
      if (secs.bench) {
        const cats = Array.from(new Set(rows.map(r => r.p.cat)));
        h += '<h4 style="margin-top:16px">' + t('rep.bench') + '</h4><div class="scroll"><table style="font-size:13.5px"><thead><tr><th>' + t('cp.cat') + '</th>' + TYPES.map(ty => '<th class="r">' + t('tys.' + ty) + '</th>').join('') + '</tr></thead><tbody>' +
          cats.map(c => { const r = typeIndex(N.products.filter(p => p.cat === c).map(p => p.id), f, [m[0], m[1]]); TYPES.forEach(ty => { if (r[ty]) csv.push(N.csvLine(['benchmark', N.C[c].name, ty + '_vs_median_pct', r[ty].v.toFixed(2), r[ty].n])); }); return '<tr><td>' + esc(N.cname(c)) + '</td>' + TYPES.map(ty => '<td class="r num">' + (r[ty] ? N.pct(r[ty].v, 1) + ' <span class="tiny muted">(' + r[ty].n + ')</span>' : '—') + '</td>').join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      }
      if (secs.var) {
        const byCat = {}; rows.forEach(r => { (byCat[r.p.cat] = byCat[r.p.cat] || []).push((r.cur.max - r.cur.min) / r.cur.min * 100); });
        const list = Object.keys(byCat).map(c => ({ c, k: N.cname(c), v: N.median(byCat[c]), n: byCat[c].length })).sort((a, b) => b.v - a.v);
        h += '<h4 style="margin-top:16px">' + t('rep.var') + '</h4>' + N.bars(list.map(x => ({ k: x.k, v: x.v, label: x.v.toFixed(0) + '% · ' + N.pl(x.n, 'w.product') })));
        list.forEach(x => csv.push(N.csvLine(['variation', N.C[x.c].name, 'median_low_high_spread_pct', x.v.toFixed(2), x.n])));
      }
      h += '<p class="tiny muted" style="margin-top:14px">' + t('rep.source', { t: esc(N.dt(Date.now())) }) + ' ' + esc(t(N.demoOn() ? 'notice' : 'notice2')) + '</p>';
    }
    h += '</div><div class="row" style="margin-top:12px"><button class="btn" id="rCsv">' + t('rep.csv') + '</button><button class="btn" id="rHtml">' + t('rep.html') + '</button><button class="btn ghost" id="rCopy">' + t('rep.copy') + '</button></div>';
    box.innerHTML = h;
    const name = 'narx-report-' + new Date(m[0]).getFullYear() + '-' + String(new Date(m[0]).getMonth() + 1).padStart(2, '0');
    box.querySelector('#rCsv').addEventListener('click', () => N.saveFile(name + '.csv', csv.join('\n')));
    box.querySelector('#rHtml').addEventListener('click', () => N.saveFile(name + '.html', '<!DOCTYPE html><html lang="' + S.lang + '"><head><meta charset="utf-8"><title>NARX ' + esc(m[2]) + '</title><style>body{font:15px/1.5 system-ui;max-width:860px;margin:32px auto;padding:0 16px;color:#191C1A}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left}.r{text-align:right}</style></head><body>' + box.querySelector('.card').innerHTML + '</body></html>'));
    box.querySelector('#rCopy').addEventListener('click', () => N.copy(box.querySelector('.card').innerText));
  };

  /* ---------- BUSINESS ---------- */
  R.business = function (param) {
    if ((param === 'join' || param === 'dashboard') && !N.team()) return N.view(`<div class="wrap stack-m" style="padding:40px 0 64px;max-width:680px"><span class="kicker">${t('nav.business')}</span><h1>${t('bz.soonT')}</h1><p class="lead muted">${t('bz.soonD')}</p><p class="row" style="gap:8px"><a class="btn pri" href="#feedback">${t('bz.contactCta')}</a><a class="btn ghost" href="#business">${t('nav.business')}</a></p></div>`);
    if (param === 'join') return R.bizJoin();
    if (param === 'dashboard') return R.bizDash();
    const html = `<style>.bh{background:var(--band);color:var(--on-band);padding:clamp(44px,6vw,88px) 0;position:relative;overflow:hidden}.bh h1{color:#fff;max-width:20ch}.bh p{color:var(--on-band-mute);max-width:60ch;font-size:18px;margin-top:16px}
.bh .btn.ghost{color:#fff;border-color:rgb(255 255 255/.3)}.bh-g{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:40px;align-items:center}@media(max-width:860px){.bh-g{grid-template-columns:minmax(0,1fr)}}
.bh-card{background:rgb(255 255 255/.06);border:1px solid rgb(255 255 255/.14);border-radius:20px;padding:22px;display:flex;flex-direction:column;gap:14px}.bh-k{display:flex;align-items:baseline;gap:12px;border-bottom:1px solid rgb(255 255 255/.1);padding-bottom:12px}.bh-k b{font-size:34px;letter-spacing:-.03em;color:#fff;min-width:3.2ch}.bh-k span{color:var(--on-band-mute);font-size:14.5px}.aud{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}@media(max-width:760px){.aud{grid-template-columns:minmax(0,1fr)}}
.aud ul{margin:10px 0 0;padding-left:18px}.aud li{margin:6px 0}.fut{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}</style>
<section class="bh"><div class="wrap bh-g"><div><span class="kicker" style="color:var(--lime)">${t('bz.kicker')}</span><h1 style="margin-top:10px">${t('bz.h')}</h1><p>${t('bz.hsub')}</p>
<div class="row" style="margin-top:26px">${N.team() ? `<a class="btn lime" href="#business-join">${t('bz.register')}</a><a class="btn ghost" href="#business-dashboard">${t('bz.openDash')}</a>` : `<a class="btn lime" href="#feedback">${t('bz.contactCta')}</a>`}</div></div>
<div class="bh-card"><span class="tiny" style="color:var(--on-band-mute);font-weight:700">${t('home.rsT')}</span>${(() => { const cur = N.obs.filter(o => o.real && N.obsFresh(o) !== 'outdated'), prods = new Set(cur.map(o => o.p)); return [[N.fmt(prods.size), t('bz2.prods')], [String(new Set(cur.map(o => /^korzinka/.test(o.r) ? 'korzinka' : o.r)).size), t('bz2.chains')], [String(new Date(Math.max.apply(null, cur.map(o => o.t || 0).concat([0])) || N.TODAY).getDate()), t('bz2.when')]].map(([v, k]) => '<div class="bh-k"><b>' + v + '</b><span>' + esc(k) + '</span></div>').join(''); })()}<a class="lnk" style="color:var(--lime)" href="#methodology">${t('ab.dataMore')} →</a></div></div></section>
<div class="wrap stack-l band">
<div class="aud"><div class="card"><h3>${t('bz.smallT')}</h3><p class="muted small" style="margin-top:6px">${t('bz.smallD')}</p><ul class="small">${['bz.s1', 'bz.s2', 'bz.s3', 'bz.s4'].map(k => '<li>' + t(k) + '</li>').join('')}</ul></div>
<div class="card"><h3>${t('bz.bigT')}</h3><p class="muted small" style="margin-top:6px">${t('bz.bigD')}</p><ul class="small">${['bz.b1', 'bz.b2', 'bz.b3', 'bz.b4'].map(k => '<li>' + t(k) + '</li>').join('')}</ul></div></div>
<section><h2>${t(N.team() ? 'bz.howT' : 'bz.howSoonT')}</h2><div class="grid3" style="margin-top:16px">${[1, 2, 3].map(i => '<div class="card"><b>' + t('bz.h' + i) + '</b><p class="small muted" style="margin-top:6px">' + t('bz.h' + i + 'd') + '</p></div>').join('')}</div></section>
<section class="card"><h3>${t('bz.rulesT')}</h3><ul class="small muted" style="margin-top:8px">${['bz.r1', 'bz.r2', 'bz.r3', 'bz.r4'].map(k => '<li style="margin:5px 0">' + t(k) + '</li>').join('')}</ul></section>
<section><div class="row between"><h2>${t('bz.premT')}</h2><span class="chip plain">${t(N.team() ? 'bz.premNote' : 'bz.premNote2')}</span></div>
<div class="fut" style="margin-top:16px">${[1, 2, 3, 4, 5].map(i => '<div class="card stack-s"><span class="chip plain">' + t('bz.planned') + '</span><h4>' + t('bz.p' + i) + '</h4><p class="small muted">' + t('bz.p' + i + 'd') + '</p></div>').join('')}</div>
<div class="card row between" style="margin-top:16px"><div style="max-width:62ch"><h4>${t('bz2.notify')}</h4><p class="small muted" style="margin-top:4px">${t('bz2.notifyD')}</p></div><a class="btn dark" href="#contact">${t('bz2.write')}</a></div></section>
${N.team() ? `<section class="card row between" style="background:var(--sunk)"><div><h3>${t('bz.already')}</h3><p class="small muted">${t('bz.alreadyD')}</p></div><a class="btn" href="#business-dashboard">${t('bz.openShort')}</a></section>` : `<section class="card stack-s" style="background:var(--sunk);padding:22px"><h3>${t('bz.soonT')}</h3><p class="small muted">${t('bz.soonD')}</p><p><a class="btn" href="#feedback">${t('bz.contactCta')}</a></p></section>`}</div>`;
    N.view(html);
  };

  const BLANK = () => ({ name: '', type: '', contact: '', phone: '', email: '', district: '', address: '', stores: 1, cats: [] });
  const J = { step: 0, d: BLANK() };
  const BTYPES = ['rg.t1', 'rg.t2', 'rg.t3', 'rg.t4', 'rg.t5'];
  R.bizJoin = function () {
    const d = J.d, steps = ['rg.s1', 'rg.s2', 'rg.s3', 'rg.s4'], subcats = N.cats.filter(c => c.parent);
    let body = '';
    if (J.step === 0) body = `<div class="grid2"><label class="f"><span>${t('rg.name')}</span><input type="text" id="jName" value="${esc(d.name)}" autocomplete="organization" maxlength="80"></label>
<label class="f"><span>${t('rg.type')}</span><select id="jType"><option value="">${t('rg.choose')}</option>${BTYPES.map(k => '<option value="' + k + '"' + (k === d.type ? ' selected' : '') + '>' + t(k) + '</option>').join('')}</select></label>
<label class="f"><span>${t('rg.contact')}</span><input type="text" id="jContact" value="${esc(d.contact)}" autocomplete="name" maxlength="80"></label>
<label class="f"><span>${t('rg.phone')}</span><input type="tel" id="jPhone" value="${esc(d.phone)}" placeholder="+998 90 123 45 67" autocomplete="tel" maxlength="25"></label>
<label class="f"><span>${t('rg.email')}</span><input type="email" id="jEmail" value="${esc(d.email)}" autocomplete="email" maxlength="120"></label></div>`;
    else if (J.step === 1) body = `<div class="grid2"><label class="f"><span>${t('rg.district')}</span><select id="jDist"><option value="">${t('rg.choose')}</option>${window.NARX_DATA.DISTRICTS.map(x => '<option value="' + x + '"' + (x === d.district ? ' selected' : '') + '>' + esc(N.dn(x)) + '</option>').join('')}</select></label>
<label class="f"><span>${t('rg.stores')}</span><input type="number" id="jStores" min="1" max="500" value="${d.stores}"></label>
<label class="f" style="grid-column:1/-1"><span>${t('rg.addr')}</span><input type="text" id="jAddr" value="${esc(d.address)}" placeholder="${esc(t('rg.addrPh'))}" maxlength="160"></label></div><p class="tiny muted" style="margin-top:10px">${t('rg.addrNote')}</p>`;
    else if (J.step === 2) body = `<p class="small muted" style="margin-bottom:12px">${t('rg.catsQ')}</p><div class="grid3">${subcats.map(c => '<label class="row small" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" data-jc="' + c.id + '"' + (d.cats.includes(c.id) ? ' checked' : '') + '>' + esc(N.cname(c.id)) + '</label>').join('')}</div>`;
    else if (J.step === 3) body = `<dl class="grid2 small">${[['rg.name', d.name], ['rg.type', t(d.type)], ['rg.contact', d.contact], ['rg.phone', d.phone], ['rg.email', d.email || '—'], ['rg.district', N.dn(d.district)], ['rg.addr', d.address || '—'], ['rg.stores', d.stores], ['rg.s3', d.cats.map(N.cname).join(', ')]].map(([k, v]) => '<div><dt class="muted">' + t(k).replace(' *', '') + '</dt><dd style="margin:2px 0 0;font-weight:700">' + esc(v) + '</dd></div>').join('')}</dl>
<label class="row small" style="gap:8px;margin-top:16px;flex-wrap:nowrap"><input type="checkbox" id="jOk"> ${t('rg.confirm')}</label>`;
    else body = `<div class="empty"><h3>${t('rg.doneT')}</h3><p>${t('rg.ref', { r: '<b>' + esc(J.ref) + '</b>' })} · <span class="chip aging">${t('rg.pending')}</span></p><p style="margin-top:8px;max-width:60ch;margin-inline:auto">${t('rg.doneD')}</p><div class="row" style="justify-content:center;margin-top:16px"><a class="btn pri" href="#business-dashboard">${t('rg.toDash')}</a><a class="btn" href="#business">${t('rg.toBiz')}</a></div></div>`;
    const html = `<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / <a href="#business">${t('nav.business')}</a> / ${t('rg.title')}</div><h1 style="font-size:clamp(28px,3.6vw,40px)">${t('rg.title')}</h1></div>
<div class="wrap" style="padding:16px max(4vw,16px) 72px;max-width:880px">${J.step < 4 ? '<ol class="row" style="list-style:none;padding:0;gap:6px;margin:0 0 16px">' + steps.map((s, i) => '<li class="chip ' + (i === J.step ? 'low' : i < J.step ? 'verified' : 'plain') + '"' + (i === J.step ? ' aria-current="step"' : '') + '>' + (i + 1) + '. ' + t(s) + '</li>').join('') + '</ol>' : ''}
<form class="card stack-m" id="jF" novalidate>${body}<div class="err" id="jErr" role="alert"></div>${J.step < 4 ? '<div class="row between"><button type="button" class="btn" id="jBack"' + (J.step ? '' : ' disabled') + '>' + t('rg.back') + '</button><button class="btn pri">' + (J.step === 3 ? t('rg.submit') : t('rg.cont')) + '</button></div>' : ''}</form></div>`;
    N.view(html, true);
    const f = document.getElementById('jF'), err = document.getElementById('jErr'), v = id => (document.getElementById(id) || {}).value || '';
    const back = document.getElementById('jBack'); if (back) back.addEventListener('click', () => { J.step--; R.bizJoin(); });
    f.addEventListener('submit', e => {
      e.preventDefault(); err.textContent = '';
      if (J.step === 0) {
        Object.assign(d, { name: v('jName').trim(), type: v('jType'), contact: v('jContact').trim(), phone: v('jPhone').trim(), email: v('jEmail').trim() });
        if (!d.name || !d.type || !d.contact || !d.phone) { err.textContent = t('rg.eReq'); return; }
        if (!/^[+\d][\d\s()-]{6,}$/.test(d.phone)) { err.textContent = t('rg.ePhone'); return; }
        if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) { err.textContent = t('rg.eEmail'); return; }
      } else if (J.step === 1) {
        Object.assign(d, { district: v('jDist'), stores: parseInt(v('jStores'), 10), address: v('jAddr').trim() });
        if (!d.district) { err.textContent = t('rg.eDist'); return; }
        if (!(d.stores >= 1 && d.stores <= 500)) { err.textContent = t('rg.eStores'); return; }
      } else if (J.step === 2) {
        d.cats = Array.from(f.querySelectorAll('[data-jc]:checked')).map(x => x.dataset.jc);
        if (!d.cats.length) { err.textContent = t('rg.eCats'); return; }
      } else if (J.step === 3) {
        if (!document.getElementById('jOk').checked) { err.textContent = t('rg.eConfirm'); return; }
        J.ref = 'NARX-B-' + Date.now().toString(36).toUpperCase().slice(-6);
        S.regs.unshift(Object.assign({ id: J.ref, kind: 'business', state: 'pending', t: Date.now() }, JSON.parse(JSON.stringify(d)), { type: (window.NARX_I18N.T[d.type] || [d.type])[0] }));
        N.save(); J.d = BLANK();
      }
      J.step++; R.bizJoin();
    });
    if (J.step === 4) J.step = 0;
  };

  /* demo retailer dashboard */
  const BD = { tab: 'overview', csv: null, prod: 'rice-devzira-1kg' };
  const ME = 'r4';
  R.bizDash = function () {
    const myStores = N.stores.filter(s => s.r === ME), sids = myStores.map(s => s.id);
    const mine = N.products.map(p => { const sid = sids.find(s => N.byPS.has(p.id + '|' + s)); if (!sid) return null; const list = N.byPS.get(p.id + '|' + sid); return { p, sid, o: list[list.length - 1], avail: S.bizAvail[p.id + '|' + sid] !== false }; }).filter(Boolean);
    const pending = S.queue.filter(q => sids.includes(q.s) && q.state === 'pending');
    const pos = mine.map(m => { const st = N.stats(m.p.id), cur = st.cur.slice().sort((a, b) => a.price - b.price), rank = cur.findIndex(o => o.s.id === m.sid) + 1; return Object.assign(m, { st, rank, n: cur.length, d: st.med ? (m.o.price / st.med - 1) * 100 : null }); });
    const cheapest = pos.filter(x => x.rank === 1).length, below = pos.filter(x => x.d != null && x.d < 0).length, above = pos.filter(x => x.d != null && x.d > 0).length;
    const tabs = [['overview', 'db.tOverview'], ['prices', 'db.tPrices'], ['csv', 'db.tCsv'], ['locations', 'db.tLoc'], ['analytics', 'db.tAn']];
    let body = '';
    if (BD.tab === 'overview') body = `<div class="kpi"><div><span>${t('db.listed')}</span><b>${mine.length}</b><span>${t('db.unavail', { n: mine.filter(m => !m.avail).length })}</span></div><div><span>${t('db.pending')}</span><b>${pending.length}</b><span>${t('db.pendingD')}</span></div>
<div><span>${t('db.cheapest')}</span><b class="g">${cheapest}</b><span>${t('db.products')}</span></div><div><span>${t('db.below')}</span><b>${below}</b><span>${t('db.above', { n: above })}</span></div></div>
<div class="tbl" style="margin-top:16px"><table class="stack"><thead><tr><th>${t('db.prod')}</th><th class="r">${t('db.yourPrice')}</th><th class="r">${t('db.median')}</th><th class="r">${t('c.lowest')}</th><th class="r">${t('db.vsMed')}</th><th>${t('db.rank')}</th><th>${t('db.lastUpd')}</th></tr></thead><tbody>
${pos.map(x => '<tr><td><a href="#p-' + esc(x.p.id) + '"><b>' + esc(N.pname(x.p)) + '</b></a> <span class="tiny muted">' + esc(N.pack(x.p)) + '</span></td><td class="r num"><b>' + N.uzs(x.o.price) + '</b></td><td class="r num">' + N.uzs(x.st.med) + '</td><td class="r num">' + N.uzs(x.st.min) + '</td><td class="r num" style="color:' + (x.d < 0 ? 'var(--green)' : x.d > 0 ? 'var(--bad)' : 'inherit') + '">' + N.pct(x.d, 1) + '</td><td>' + (x.rank ? t('db.rankV', { r: x.rank, n: x.n }) : '<span class="chip outdated">' + t('s.outdated') + '</span>') + '</td><td>' + N.freshChip(x.o.t) + '</td></tr>').join('')}</tbody></table></div>`;
    else if (BD.tab === 'prices') {
      const notListed = N.products.filter(p => !mine.some(m => m.p.id === p.id));
      body = `<p class="small muted" style="margin-bottom:12px">${t('db.editNote')}</p><div class="tbl"><table class="stack"><thead><tr><th>${t('db.prod')}</th><th class="r">${t('db.curPub')}</th><th>${t('db.newPrice')}</th><th>${t('db.available')}</th><th></th></tr></thead><tbody>
${mine.map(m => { const pq = pending.find(q => q.p === m.p.id); return '<tr><td><b>' + esc(N.pname(m.p)) + '</b> <span class="tiny muted">' + esc(N.pack(m.p)) + '</span>' + (pq ? '<br><span class="chip aging">' + t('db.chgPending', { p: N.uzs(pq.price) }) + '</span>' : '') + '</td><td class="r num">' + N.uzs(m.o.price) + '<br>' + N.freshChip(m.o.t) + '</td><td><input type="number" min="1" step="100" data-np="' + esc(m.p.id) + '|' + m.sid + '" aria-label="' + esc(t('db.newPrice') + ': ' + N.pname(m.p)) + '" style="max-width:160px"></td>' +
        '<td><label class="row small" style="gap:6px;flex-wrap:nowrap"><input type="checkbox" data-av="' + esc(m.p.id) + '|' + m.sid + '"' + (m.avail ? ' checked' : '') + '>' + t('db.inStock') + '</label></td><td><button class="btn sm" data-sub="' + esc(m.p.id) + '|' + m.sid + '">' + t('db.submit') + '</button></td></tr>'; }).join('')}</tbody></table></div>
<div class="card" style="margin-top:16px"><h4>${t('db.addT')}</h4><form id="apF" class="grid3" style="margin-top:10px;align-items:end"><label class="f"><span>${t('db.prod')}</span><select id="apP">${notListed.map(p => '<option value="' + esc(p.id) + '">' + esc(N.pname(p) + ', ' + N.pack(p)) + '</option>').join('')}</select></label><label class="f"><span>${t('db.priceU')}</span><input type="number" id="apV" min="1" step="100"></label><button class="btn pri">${t('db.subMod')}</button></form>
<p class="tiny muted" style="margin-top:8px">${t('db.notInCat')}</p></div>`;
    } else if (BD.tab === 'csv') {
      BD._tmpl = 'product_id,store_id,price,currency,pack_size\nrice-devzira-1kg,s7,28500,UZS,1 kg\nmilk-toza-1l,s7,14700,UZS,1 L\noil-sunflower-1l,s7,abc,UZS,1 L\nsugar-1kg,s7,13200,USD,1 kg\nmilk-toza-1l,s7,14800,UZS,900 ml\nmilk-toza-1l,s7,14650,UZS,1 L\n,s7,9000,UZS,\nflour-premium-2kg,s99,14100,UZS,2 kg';
      body = `<div class="grid3"><div class="card stack-s"><h4>${t('db.upT')}</h4><p class="small muted">${t('db.upD')}</p>
<label class="btn" style="width:max-content"><input type="file" id="csvF" accept=".csv,text/csv" class="sr">${t('db.choose')}</label><button class="btn ghost sm" id="csvDemo" style="width:max-content">${t('db.sample')}</button></div>
<div class="card stack-s"><h4>${t('db.tmplT')}</h4><pre style="font-size:12.5px;background:var(--sunk);padding:10px;border-radius:10px;margin:0;overflow-x:auto">${esc(BD._tmpl.split('\n').slice(0, 3).join('\n'))}</pre><div class="row"><button class="btn sm" id="tCopy">${t('db.copyT')}</button><button class="btn sm" id="tDl">${t('db.dlT')}</button></div><p class="tiny muted">${t('db.ids', { s: sids.map(esc).join(', ') })}</p></div>
<div class="card stack-s"><h4>${t('db.expT')}</h4><p class="small muted">${t('db.expD')}</p><button class="btn" id="csvExp" style="width:max-content">${t('db.exp')}</button></div></div><div id="csvOut" style="margin-top:16px"></div>`;
    } else if (BD.tab === 'locations') {
      const reqs = S.regs.filter(r => r.kind === 'location' && r.r === ME);
      body = `<div class="tbl"><table class="stack"><thead><tr><th>${t('db.locT')}</th><th>${t('c.district')}</th><th>${t('db.address')}</th><th>${t('db.map')}</th><th>${t('db.status')}</th></tr></thead><tbody>${myStores.map(s => '<tr><td><b>' + esc(N.branch(s)) + '</b></td><td>' + esc(N.dn(s.district)) + '</td><td>' + (s.address ? esc(s.address) : '<span class="muted">' + t('db.notVer') + '</span>') + '</td><td>' + (s.coords ? t('st.mapOk') : '<span class="muted">' + t('db.pendingS') + '</span>') + '</td><td><span class="chip verified">' + t('db.live') + '</span></td></tr>').join('')}
${reqs.map(r => '<tr><td><b>' + esc(r.branch) + '</b></td><td>' + esc(N.dn(r.district)) + '</td><td>' + esc(r.address || '—') + '</td><td>—</td><td><span class="chip aging">' + (r.state === 'approved' ? t('db.approved') : t('db.review')) + '</span></td></tr>').join('')}</tbody></table></div>
<form id="locF" class="card grid3" style="margin-top:16px;align-items:end"><label class="f"><span>${t('db.branch')}</span><input type="text" id="lN" placeholder="${esc(t('db.branchPh'))}" maxlength="60"></label><label class="f"><span>${t('c.district')}</span><select id="lD">${window.NARX_DATA.DISTRICTS.map(x => '<option value="' + x + '">' + esc(N.dn(x)) + '</option>').join('')}</select></label><label class="f"><span>${t('db.address')}</span><input type="text" id="lA" maxlength="160"></label><button class="btn pri" style="grid-column:1/-1;width:max-content">${t('db.reqLoc')}</button></form>`;
    } else {
      const cats = Array.from(new Set(mine.map(m => m.p.cat)));
      const rows = cats.map(c => { const ds = pos.filter(x => x.p.cat === c && x.d != null).map(x => x.d); return ds.length ? { k: N.cname(c), v: N.median(ds), n: ds.length } : null; }).filter(Boolean);
      body = `<div class="grid2"><div class="card"><h4>${t('db.anCat')}</h4><p class="tiny muted" style="margin:4px 0 10px">${t('db.anCatD')}</p>${N.bars(rows.map(r => ({ k: r.k, sub: N.pl(r.n, 'w.product'), v: Math.abs(r.v) + 0.5, label: N.pct(r.v, 1), cls: r.v <= 0 ? 'g' : 'm' })))}</div>
<div class="card"><div class="row between"><h4>${t('db.anVs')}</h4><select id="bdP" style="width:auto">${mine.map(m => '<option value="' + esc(m.p.id) + '"' + (m.p.id === BD.prod ? ' selected' : '') + '>' + esc(N.pname(m.p) + ', ' + N.pack(m.p)) + '</option>').join('')}</select></div>
<div class="legend" style="margin-top:8px"><span style="color:var(--green)"><i></i>${t('db.you')}</span><span style="color:var(--muted)"><i></i>${t('db.mkt')}</span></div><div class="fig sm" id="bdFig" style="min-height:240px;margin-top:6px"></div></div></div>`;
    }
    const html = `<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / <a href="#business">${t('nav.business')}</a> / ${t('bz.openShort')}</div>
<div class="row between"><div><h1 style="font-size:clamp(26px,3.4vw,38px)">${esc(N.rname(N.R[ME]))}</h1><p class="muted small" style="margin-top:6px">${t('db.sub', { d: esc(N.dn('Chilanzar')) })} · <span class="chip verified">${t('db.verified')}</span></p></div><span class="tag-demo">${t('db.fictional')}</span></div></div>
<div class="wrap" style="padding:16px max(4vw,16px) 72px"><div class="tabs" role="tablist">${tabs.map(([k, l]) => '<button role="tab" aria-selected="' + (BD.tab === k) + '" data-bt="' + k + '">' + t(l) + '</button>').join('')}</div><div role="tabpanel">${body}</div></div>`;
    N.view(html, true);
    const a = app();
    a.querySelectorAll('[data-bt]').forEach(b => b.addEventListener('click', () => { BD.tab = b.dataset.bt; R.bizDash(); }));
    const submitPrice = (pid, sid, price) => {
      if (!(price > 0 && price < 5e7)) { N.toast(t('db.errPrice'), 'err'); return false; }
      S.queue.unshift({ id: N.uid('sub'), user: 'u3', p: pid, s: sid, price, t: Date.now(), note: 'Retailer portal submission', state: 'pending', via: 'retailer' });
      N.save(); return true;
    };
    a.querySelectorAll('[data-sub]').forEach(b => b.addEventListener('click', () => { const [pid, sid] = b.dataset.sub.split('|'); const inp = a.querySelector('[data-np="' + b.dataset.sub + '"]'); if (submitPrice(pid, sid, +inp.value)) { N.toast(t('db.okPrice'), 'ok'); R.bizDash(); } }));
    a.querySelectorAll('[data-av]').forEach(c => c.addEventListener('change', () => { if (c.checked) delete S.bizAvail[c.dataset.av]; else S.bizAvail[c.dataset.av] = false; N.save(); N.toast(c.checked ? t('db.inStockT') : t('db.unavailT'), 'ok'); }));
    const ap = document.getElementById('apF'); if (ap) ap.addEventListener('submit', e => { e.preventDefault(); if (submitPrice(document.getElementById('apP').value, sids[0], +document.getElementById('apV').value)) { N.toast(t('db.okPrice'), 'ok'); R.bizDash(); } });
    const lf = document.getElementById('locF'); if (lf) lf.addEventListener('submit', e => { e.preventDefault(); const n = document.getElementById('lN').value.trim(); if (!n) { N.toast(t('db.locErr'), 'err'); return; } S.regs.unshift({ id: N.uid('loc'), kind: 'location', r: ME, branch: n, district: document.getElementById('lD').value, address: document.getElementById('lA').value.trim(), state: 'pending', t: Date.now() }); N.save(); N.toast(t('db.locOk'), 'ok'); R.bizDash(); });
    if (BD.tab === 'csv') {
      const renderCsv = () => {
        const v = BD.csv, out = document.getElementById('csvOut'); if (!v) return;
        out.innerHTML = N.csvReport(v) + (v.ok.length ? '<div class="row" style="margin-top:12px"><button class="btn pri" id="csvGo">' + t('db.submitN', { n: v.ok.length }) + '</button></div>' : '');
        const go = document.getElementById('csvGo'); if (go) go.addEventListener('click', () => { v.ok.forEach(r => S.queue.unshift({ id: N.uid('sub'), user: 'u3', p: r.p, s: r.s, price: r.price, t: Date.now(), note: 'CSV upload', state: 'pending', via: 'retailer' })); N.save(); N.toast(t('db.sentN', { n: v.ok.length }), 'ok'); BD.csv = null; BD.tab = 'prices'; R.bizDash(); });
      };
      const handle = text => { BD.csv = N.validateCsv(text, { stores: sids }); renderCsv(); };
      document.getElementById('csvF').addEventListener('change', e => { const fl = e.target.files[0]; if (!fl) return; if (fl.size > 2e6) { N.toast(t('db.tooBig'), 'err'); return; } const rd = new FileReader(); rd.onload = () => handle(String(rd.result)); rd.onerror = () => N.toast(t('db.readErr'), 'err'); rd.readAsText(fl); });
      document.getElementById('csvDemo').addEventListener('click', () => handle(BD._tmpl));
      document.getElementById('tCopy').addEventListener('click', () => N.copy(BD._tmpl.split('\n').slice(0, 3).join('\n')));
      document.getElementById('tDl').addEventListener('click', () => N.saveFile('narx-price-template.csv', BD._tmpl.split('\n').slice(0, 3).join('\n')));
      document.getElementById('csvExp').addEventListener('click', () => N.saveFile('narx-store-d-prices.csv', [N.csvLine(['product_id', 'store_id', 'price', 'currency', 'pack_size', 'observed_at', 'in_stock'])].concat(mine.map(m => N.csvLine([m.p.id, m.sid, m.o.price, 'UZS', N.packEn(m.p), new Date(m.o.t).toISOString(), m.avail ? 'yes' : 'no']))).join('\n')));
      renderCsv();
    }
    const bp = document.getElementById('bdP');
    if (bp) {
      bp.addEventListener('change', e => { BD.prod = e.target.value; R.bizDash(); });
      const pid = mine.some(m => m.p.id === BD.prod) ? BD.prod : (mine[0] && mine[0].p.id);
      if (pid) { const m = mine.find(x => x.p.id === pid), minePts = N.byPS.get(pid + '|' + m.sid).map(o => ({ t: o.t, v: o.price })), mk = N.history(pid, 365).series.filter(x => x.t >= minePts[0].t - 7 * DAY).map(x => ({ t: x.t, v: x.med })); N.lineChart(document.getElementById('bdFig'), { label: t('db.anVs'), series: [{ pts: minePts, color: 'var(--green)', w: 2.6 }, { pts: mk, color: 'var(--muted)', w: 1.6, dash: true }] }); }
    }
  };

  /* CSV validation shared by the business portal and admin import */
  N.validateCsv = function (text, opt) {
    opt = opt || {};
    const rows = N.csvParse(text), res = { ok: [], bad: [], total: 0 };
    if (!rows.length) { res.fatal = t('csv.eEmpty'); return res; }
    const head = rows[0].map(h => h.trim().toLowerCase()), col = k => head.indexOf(k);
    if (col('product_id') < 0 || col('price') < 0 || col('store_id') < 0) { res.fatal = t('csv.eCols'); return res; }
    if (rows.length > 5001) { res.fatal = 'Max 5000 rows per file.'; return res; }
    const seen = new Set();
    rows.slice(1).forEach((r, i) => {
      res.total++;
      const g = k => (col(k) >= 0 ? (r[col(k)] || '').trim() : '');
      const pid = g('product_id'), sid = g('store_id'), cur = (g('currency') || 'UZS').toUpperCase(), pack = g('pack_size'), raw = g('price').replace(/[\s ,]/g, '');
      const errs = [], p = N.P[pid];
      if (!pid) errs.push(t('csv.eMissing')); else if (!p) errs.push(t('csv.eUnknown'));
      if (!sid || !N.ST[sid]) errs.push(t('csv.eStore')); else if (opt.stores && !opt.stores.includes(sid)) errs.push(t('csv.eNotYours'));
      const price = Number(raw);
      if (!raw || !isFinite(price) || price <= 0) errs.push(t('csv.ePrice')); else if (price > 5e7) errs.push(t('csv.eHigh'));
      if (cur !== 'UZS') errs.push(t('csv.eCur'));
      if (p && pack && N.norm(pack).replace(/\s/g, '') !== N.norm(N.packEn(p)).replace(/\s/g, '')) errs.push(t('csv.ePack', { p: N.packEn(p) }));
      const k = pid + '|' + sid; if (pid && sid && seen.has(k)) errs.push(t('csv.eDup')); seen.add(k);
      (errs.length ? res.bad : res.ok).push({ line: i + 2, p: pid, s: sid, price, raw: r.join(', '), errs });
    });
    return res;
  };
  N.csvReport = function (v) {
    if (v.fatal) return '<div class="notice warn"><b>' + esc(v.fatal) + '</b></div>';
    return '<div class="row" style="gap:8px"><span class="chip verified">' + t('csv.valid', { n: v.ok.length }) + '</span><span class="chip outdated">' + t('csv.bad', { n: v.bad.length }) + '</span><span class="tiny muted">' + t('csv.checked', { n: v.total }) + '</span></div>' +
      '<div class="tbl scroll" style="margin-top:10px"><table style="font-size:13.5px"><thead><tr><th>' + t('csv.line') + '</th><th>' + t('csv.row') + '</th><th>' + t('csv.result') + '</th></tr></thead><tbody>' +
      v.bad.concat(v.ok).sort((a, b) => a.line - b.line).map(r => '<tr><td>' + r.line + '</td><td><code>' + esc(r.raw) + '</code></td><td>' + (r.errs.length ? '<span style="color:var(--bad);font-weight:700">' + r.errs.map(esc).join('; ') + '</span>' : '<span style="color:var(--green);font-weight:700">' + t('csv.ok') + '</span>') + '</td></tr>').join('') + '</tbody></table></div>';
  };
})();
