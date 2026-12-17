/* NARX pages for real retailer data: product page for real listings, Products catalogue, real-retailer
   section of Stores, home sections and the methodology page. Fully translated (EN / RU / UZ). */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, R = N.routes, P = window.NARX_PARSE, RAW = window.NARX_RAW;
  const t = (k, v) => N.t(k, v);
  const app = () => document.getElementById('app');
  const ext = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>';
  N.extLink = (url, label) => url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="xlink">' + esc(label || url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + ' ' + ext + '<span class="sr">' + t('c.newTab') + '</span></a>' : '—';
  const mechLabel = m => { const x = RAW.korzinka.meta.mechanics[m] || RAW.korzinka.meta.badges[m]; return x ? x[S.lang] || x.en : m; };
  N.mechLabel = mechLabel;
  // aggregator ranges are published as "03.12.2026-16.12.2026" or "-16.12.2026" (end date only)
  const fmtRange = r => { const d = s => { const m = /(\d{2})\.(\d{2})\.(\d{4})/.exec(s || ''); return m ? N.isoDate(m[3] + '-' + m[2] + '-' + m[1]) : ''; }; const [a, b] = String(r || '').split('-'); return a ? esc(d(a) + ' – ' + d(b)) : b ? esc(t('pr.until', { d: d(b) })) : '—'; };
  // the delivery-only catalogue section is described by its condition (cond.go_only) instead of its title
  // Korzinka Go is Korzinka's own delivery app: shown as Korzinka, with the delivery qualifier
  N.bmWhere = w => /^korzinka\s*go$/i.test(String(w || '').trim()) ? 'Korzinka · ' + t('bm.delivery') : w;
  N.section = o => !o.section || o.s === 'kzgo-cat' ? '' : S.lang === 'en' && o.sectionEn ? o.sectionEn : S.lang === 'uz' && o.sectionUz ? o.sectionUz : o.section;
  N.validity = function (o) {
    if (!o.validFrom || !o.validUntil) return '<span class="muted">' + t('pr.noDates') + '</span>';
    const left = window.NARX_REAL.daysLeft(o, N.TODAY);
    const state = o.promoStatus === 'upcoming' ? '<span class="chip aging">' + t('pr.startsOn', { d: N.isoDate(o.validFrom) }) + '</span>'
      : o.promoStatus === 'expired' ? '<span class="chip outdated">' + t('pr.ended') + '</span>'
        : '<span class="chip ' + (left <= 1 ? 'aging' : 'plain') + '">' + (left === 0 ? t('pr.endsToday') : t('pr.daysLeft', { n: N.pl(left, 'w.day') })) + '</span>';
    return '<span class="num">' + N.isoDate(o.validFrom) + ' – ' + N.isoDate(o.validUntil) + '</span><br>' + state +
      '<br><span class="tiny muted">' + t(o.validityBasis === 'issue' ? 'pr.basisIssue' : 'pr.basisItem') + '</span>';
  };
  N.conditions = function (o) {
    const out = [];
    if (o.mechanic) out.push('<b>' + esc(mechLabel(o.mechanic)) + '</b> — ' + t('pr.mechNoDisc'));
    if (o.badge) out.push(esc(mechLabel(o.badge)));
    (o.conditions || []).forEach(c => out.push(t('cond.' + c)));
    out.push(o.loyalty === 'none_stated' ? t('cond.noLoyalty') : esc(o.loyalty || ''));
    return '<ul class="conds">' + out.map(x => '<li>' + x + '</li>').join('') + '</ul>';
  };
  N.priceCell = function (o, low) {
    let h = '<b class="num">' + N.uzs(o.price) + '</b>';
    if (o.regular && o.discount != null) h += '<br><span class="tiny muted">' + t('pr.was') + ' <s class="num">' + N.uzs(o.regular) + '</s></span><br><span class="chip promo">−' + o.discount + '%</span>';
    else if (o.regular && o.regular === o.price) h += '<br><span class="tiny muted">' + t('pr.noReduction') + '</span>';
    else if (!o.regular) h += '<br><span class="tiny muted">' + t('pr.noRegular') + '</span>';
    const st = /^-(\d+)%$/.exec(String(o.stated || ''));
    if (st && o.discount != null && +st[1] !== o.discount) h += '<br><span class="tiny muted">' + t('pr.statedPct', { p: st[1] }) + '</span>';
    if (low) h += '<br><span class="chip low">' + t('c.lowestListed') + '</span>';
    return h;
  };

  /* ---------- real product page ---------- */
  const PS = { sort: 'price' };
  // Xalq Savati publishes category names and units in Russian: show them in the active language
  N.bmName = c => { const m = (window.NARX_BM_NAMES || {})[c]; return S.lang === 'ru' || !m ? c : m[S.lang === 'en' ? 0 : 1]; };
  const BMU = { 'кг': ['kg', 'кг', 'kg'], 'л': ['L', 'л', 'l'], 'шт': ['pc', 'шт', 'dona'], '10 шт': ['10 pcs', '10 шт', '10 dona'], '100 г': ['100 g', '100 г', '100 g'], '100 мл': ['100 ml', '100 мл', '100 ml'] };
  N.bmUnit = u => BMU[u] ? BMU[u][{ en: 0, ru: 1, uz: 2 }[S.lang] || 0] : u;
  N.realProduct = function (p) {
    const st = N.stats(p.id), u = N.unitInfo(p);
    const rows = st.all.slice();
    const act = r => (r.fresh === 'outdated' ? 1 : 0);
    const sorters = {
      price: (a, b) => act(a) - act(b) || a.price - b.price,
      unit: (a, b) => act(a) - act(b) || (isFinite(a.unit) ? a.unit : 9e15) - (isFinite(b.unit) ? b.unit : 9e15),
      discount: (a, b) => act(a) - act(b) || (b.o.discount || 0) - (a.o.discount || 0),
      retailer: (a, b) => N.rname(a.s.ret).localeCompare(N.rname(b.s.ret)) || a.price - b.price,
      avail: (a, b) => act(a) - act(b) || b.o.t - a.o.t
    };
    rows.sort(sorters[PS.sort] || sorters.price);
    const up = (N.upcoming || []).filter(o => o.p === p.id), held = (N.held || []).filter(o => o.p === p.id);
    const cross = (N.real && N.real.cross[p.id]) || [];
    const hist = [];
    (N.byP.get(p.id) || []).forEach(sid => (N.byPS.get(p.id + '|' + sid) || []).forEach(o => hist.push(o)));
    up.forEach(o => hist.push(o)); hist.sort((a, b) => b.t - a.t || (a.s > b.s ? 1 : -1));
    const comparable = N.products.filter(x => x.real && x.id !== p.id && x.type === p.type && !u.unknown && N.unitInfo(x).label === u.label)
      .map(x => ({ x, s: N.stats(x.id) })).filter(z => z.s.count && isFinite(z.s.minUnit)).sort((a, b) => a.s.minUnit - b.s.minUnit).slice(0, 8);
    const retailersListing = Array.from(new Set(rows.map(r => r.s.r).concat(up.map(o => o.r))));
    const sizeNote = p.sizeNotes && p.sizeNotes.length ? ' <span class="tiny muted">(' + p.sizeNotes.map(n => t('sz.' + n)).join('; ') + ')</span>' : '';
    const html = `<style>.phead{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:24px;align-items:start}.phead .acts{display:flex;flex-direction:column;gap:8px;min-width:200px}
.phead .hero-img{width:148px;height:148px;border-radius:24px;background:radial-gradient(circle at 50% 35%,var(--surface),var(--sunk) 75%);border:1px solid var(--line);display:grid;place-items:center}
@media(max-width:760px){.phead{grid-template-columns:auto minmax(0,1fr)}.phead .hero-img{width:96px;height:96px;border-radius:18px}.phead .acts{grid-column:1/-1;flex-direction:row;flex-wrap:wrap}.phead .acts .btn{flex:1}}
.facts{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(210px,100%),1fr));gap:6px 18px;font-size:14px;color:var(--muted);margin-top:12px}.facts b{color:var(--ink)}
.alt{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);text-decoration:none}.alt:last-child{border:0}</style>
<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / <a href="#products">${t('nav.products')}</a> / <a href="#cat-${esc(p.cat)}">${esc(N.cname(p.cat))}</a> / ${esc(N.pname(p))}</div>
<div class="phead"><div class="hero-wrap"><div class="hero-img">${N.icon(p, 128)}</div>${p.image && N.photoBy(p.image) ? '<span class="tiny muted ph-credit">' + t('rd.photoBy', { r: esc(N.photoBy(p.image)) }) + '</span>' : ''}</div><div><h1 style="font-size:clamp(26px,3.4vw,40px)">${esc(N.pname(p))}</h1>
<div class="row" style="margin-top:8px;gap:6px">${retailersListing.map(r => '<span class="chip official">' + esc(N.rname(N.R[r])) + '</span>').join('')}</div>
<div class="facts"><span>${t('pp.brand')} <b>${esc(N.brand(p))}</b></span><span>${t('pp.category')} <b>${esc(N.cname(p.cat))}</b></span>${p.typeEn ? '<span>' + t('rd.type') + ' <b>' + esc(N.ptype(p)) + '</b></span>' : ''}
<span>${t('pp.package')} <b>${esc(N.pack(p))}</b>${sizeNote}</span><span>${t('c.unitPrice')} <b>${u.unknown ? t('c.unitNA') : t('rd.perU', { u: esc(u.label) })}</b></span>
<span>${t('pp.variant')} <b>${t('rd.inName')}</b></span><span>${t('pp.barcode')} <b>${p.barcode ? esc(p.barcode) : t('rd.notPublished')}</b></span>
<span>${t('rd.photo')} <b>${p.image ? N.extLink(p.image, t('rd.onRetailer')) : t('rd.notPublished')}</b></span></div>
<p class="tiny muted" style="margin-top:10px">${t('rd.names')} <span lang="ru">${esc(p.rawTitle)}</span>${p.rawTitleUz ? ' · <span lang="uz">' + esc(p.rawTitleUz) + '</span>' : ''}${S.lang === 'en' && p.nameEn ? '<br>' + t('rd.nameEnNote') : ''}${S.lang === 'uz' && !p.rawTitleUz && p.nameUz && p.nameUz !== p.nameRu ? '<br>' + t('rd.nameUzNote') : ''}</p></div>
<div class="acts"><button class="btn pri" data-add="${esc(p.id)}">${t('c.add')}</button>${N.cmpBtn(p, true)}<button class="btn" id="repBtn">${t('c.report')}</button><button class="btn ghost" data-ask="${esc(N.pname(p))}">${t('nav.ask')}</button></div></div></div>

<div class="wrap stack-l" style="padding:20px max(4vw,16px) 72px">
<div class="kpi">
  <div><span>${t(st.count > 1 ? 'pp.cheapest' : 'rd.current')}</span><b class="num"><span class="lime">${N.uzs(st.min)}</span></b><span class="best-store">${st.best ? esc(t('pp.at', { s: N.rname(st.best.s.ret) })) : t('c.noRecent')}</span></div>
  <div><span>${t('c.unitPrice')}</span><b class="num">${st.count && !u.unknown ? N.uzs(st.minUnit) : '—'}</b><span>${u.unknown ? t('c.unitNA') : t('rd.perU', { u: esc(u.label) })}</span></div>
  <div><span>${t('rd.listings')}</span><b>${st.count}</b><span>${st.count > 1 ? t('rd.diffN', { d: N.uzs(st.diff) }) : t('rd.single')}</span></div>
  <div><span>${t('rd.collected')}</span><b style="font-size:18px">${st.latest ? esc(N.date(st.latest)) : '—'}</b><span>${st.outdated ? t('c.outdatedN', { n: st.outdated }) : t('rd.allCurrent')}</span></div>
</div>
<div class="notice"><span>${t('rd.catalogueNote')}</span></div>

<section aria-labelledby="offT"><div class="row between"><h2 id="offT" style="font-size:24px">${t('rd.offersT', { n: rows.length })}</h2>
<div class="seg" role="group" aria-label="${esc(t('cp.sort'))}">${[['price', 'so.price'], ['unit', 'so.unit'], ['discount', 'so.discount'], ['retailer', 'so.retailer'], ['avail', 'so.avail']].map(([k, l]) => '<button data-sort="' + k + '" aria-pressed="' + (PS.sort === k) + '">' + t(l) + '</button>').join('')}</div></div>
${rows.length ? `<div class="tbl" style="margin-top:14px"><table class="stack md"><thead><tr><th>${t('rd.retailerCh')}</th><th class="r">${t('c.price')}</th><th class="r">${t('c.unitPrice')}</th><th>${t('pr.valid')}</th><th>${t('pr.conditions')}</th><th>${t('c.statusSource')}</th><th><span class="sr">${t('c.add')}</span></th></tr></thead><tbody>
${rows.map(r => { const low = rows.length > 1 && r.fresh !== 'outdated' && r.price === st.min; return `<tr class="${low ? 'best' : ''} ${r.fresh === 'outdated' ? 'old' : ''}">
<td><b>${esc(N.rname(r.s.ret))}</b><br><span class="tiny muted">${esc(N.branch(r.s))}</span>${r.o.section ? '<br><span class="tiny muted">' + t('rd.section', { s: esc(N.section(r.o)) }) + '</span>' : ''}</td>
<td class="r">${N.priceCell(r.o, low)}${r.inactive === 'expired' ? '<br><span class="tiny" style="color:var(--bad)">' + t('pr.notCurrent') + '</span>' : ''}</td>
<td class="r num">${isFinite(r.unit) ? N.uzs(r.unit) + ' <span class="tiny muted">/ ' + esc(u.label) + '</span>' : '<span class="tiny muted">' + t('c.unitNA') + '</span>'}</td>
<td class="small">${N.validity(r.o)}</td>
<td class="small">${N.conditions(r.o)}</td>
<td>${N.prov(r.o)} ${N.freshChip(r.o.t, r.o)}<br><span class="tiny muted">${t('rd.collectedAt', { t: esc(N.when(r.o)) })}</span><br><span class="tiny">${N.extLink(r.o.sourceUrl)}</span></td>
<td>${r.fresh !== 'outdated' ? '<button class="btn sm addc" data-add="' + esc(p.id) + '" data-store="' + esc(r.s.id) + '" aria-label="' + esc(t('cart.addFrom', { s: N.rname(r.s.ret) + ' · ' + N.branch(r.s) }) + ': ' + N.pname(p)) + '">' + t('cart.addFromShort') + '</button>' : ''}</td></tr>`; }).join('')}
</tbody></table></div>` : '<div class="empty card"><h3>' + t('rd.noCurrent') + '</h3><p>' + t(up.length ? 'rd.noCurrentUp' : held.length ? 'rd.noCurrentHeld' : 'rd.noCurrentD') + '</p></div>'}
${up.length ? `<h3 style="font-size:19px;margin-top:22px">${t('pr.upcomingT')}</h3><div class="tbl" style="margin-top:10px"><table class="stack md"><thead><tr><th>${t('rd.retailerCh')}</th><th class="r">${t('pr.promoPrice')}</th><th>${t('pr.valid')}</th><th>${t('c.statusSource')}</th></tr></thead><tbody>${up.map(o => '<tr><td><b>' + esc(N.rname(N.R[o.r])) + '</b><br><span class="tiny muted">' + esc(N.branch(N.ST[o.s] || { real: true, id: o.s })) + '</span></td><td class="r">' + N.priceCell(o) + '</td><td class="small">' + N.validity(o) + '</td><td>' + N.statusChip(o) + '<br><span class="tiny muted">' + t('pr.notYet') + '</span><br><span class="tiny">' + N.extLink(o.sourceUrl) + '</span></td></tr>').join('')}</tbody></table></div>` : ''}
${held.length ? '<div class="notice warn" style="margin-top:14px"><span>' + t('rd.heldNote', { n: held.length }) + '</span></div>' : ''}
${p.retailers.includes('korzinka') ? '<p class="tiny muted" style="margin-top:10px">' + t('rd.mahallaNote') + '</p>' : ''}
</section>

${cross.length ? `<section class="card" aria-labelledby="xT"><h2 id="xT" style="font-size:20px">${t('rd.crossT')}</h2><p class="tiny muted" style="margin-top:4px">${t('rd.crossD')}</p>
<div class="tbl" style="margin-top:10px"><table class="stack"><thead><tr><th>${t('rd.source')}</th><th class="r">${t('c.price')}</th><th>${t('pr.valid')}</th><th>${t('rd.check')}</th></tr></thead><tbody>${cross.map(x => '<tr><td><b>Hopchik</b> <span class="chip aggregator">' + t('sl.aggregator') + '</span><br><span class="tiny muted">' + t('rd.aggCollected', { d: esc(N.dt(new Date(x.collectedAt).getTime())) }) + '</span><br><span class="tiny">' + N.extLink(x.url) + '</span></td><td class="r num">' + N.uzs(x.price) + (x.old ? '<br><s class="tiny muted">' + N.uzs(x.old) + '</s>' : '') + '</td><td class="small">' + fmtRange(x.range) + '</td><td>' + (x.same ? '<span class="chip low">' + t('rd.same') + '</span>' : '<span class="chip aging">' + t('rd.differs', { p: N.uzs(x.official) }) + '</span>') + '</td></tr>').join('')}</tbody></table></div></section>` : ''}

<section aria-labelledby="histT" class="card"><h2 id="histT" style="font-size:22px">${t('pp.histT')}</h2><p class="tiny muted" style="margin-top:4px">${t('rd.histD', { d: hist.length ? esc(N.date(hist[hist.length - 1].t)) : '—' })}</p>
<div class="tbl" style="margin-top:12px"><table class="stack md"><thead><tr><th>${t('rd.collected')}</th><th>${t('rd.retailerCh')}</th><th class="r">${t('c.price')}</th><th class="r">${t('pr.regular')}</th><th>${t('pr.valid')}</th><th>${t('rd.batch')}</th></tr></thead><tbody>
${hist.map(o => '<tr><td class="small">' + esc(N.when(o)) + '</td><td class="small"><b>' + esc(N.rname(N.R[o.r])) + '</b> · ' + esc(N.branch(N.ST[o.s] || { real: true, id: o.s })) + '</td><td class="r num">' + N.uzs(o.price) + '</td><td class="r num">' + (o.regular ? N.uzs(o.regular) : '—') + '</td><td class="small">' + (o.validFrom ? N.isoDate(o.validFrom) + ' – ' + N.isoDate(o.validUntil) : '—') + (o.promoStatus === 'expired' ? ' <span class="chip outdated">' + t('pr.ended') + '</span>' : o.promoStatus === 'upcoming' ? ' <span class="chip aging">' + t('pr.upcoming') + '</span>' : '') + '</td><td class="tiny muted">' + esc(o.batch || '') + '</td></tr>').join('')}
</tbody></table></div><p class="tiny muted" style="margin-top:8px">${t('rd.histKeep')}</p></section>

<section aria-labelledby="cmpT"><h2 id="cmpT" style="font-size:24px">${t('rd.cmpT')}</h2><p class="muted small" style="margin-top:6px;max-width:78ch">${t('rd.cmpD', { u: esc(u.label) })}</p>
${comparable.length ? '<div class="card" style="margin-top:12px">' + comparable.map(z => { const d = st.count && isFinite(st.minUnit) ? (z.s.minUnit / st.minUnit - 1) * 100 : null; return '<div class="alt-w"><a class="alt" href="#p-' + esc(z.x.id) + '">' + N.icon(z.x, 44) + '<span style="flex:1;min-width:0"><b class="small">' + esc(N.pname(z.x)) + '</b><br><span class="tiny muted">' + esc(N.brand(z.x) + ' · ' + N.pack(z.x) + ' · ' + N.rname(z.s.best.s.ret)) + '</span></span><span class="tiny num" style="text-align:right">' + N.uzs(z.s.minUnit) + ' / ' + esc(u.label) + (d != null ? '<br><b style="color:' + (d < 0 ? 'var(--green)' : 'var(--muted)') + '">' + N.pct(d) + '</b>' : '') + '</span></a><button class="btn sm icon" data-add="' + esc(z.x.id) + '" aria-label="' + esc(t('c.add') + ': ' + N.pname(z.x)) + '" title="' + esc(t('c.add')) + '">+</button></div>'; }).join('') + '</div>' : '<div class="card" style="margin-top:12px"><p class="muted small">' + t('pp.noAlt') + '</p></div>'}
</section></div>`;
    N.view(html, PS._id === p.id);
    PS._id = p.id;
    const offers = rows.filter(r => r.fresh !== 'outdated');
    N.setLd({
      '@context': 'https://schema.org', '@type': 'Product', name: p.nameRu, brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined, category: N.C[p.cat] ? N.C[p.cat].name : undefined,
      image: 'brand/og-image.png', offers: offers.length ? { '@type': 'AggregateOffer', priceCurrency: 'UZS', lowPrice: st.min, highPrice: st.max, offerCount: offers.length, offers: offers.map(r => ({ '@type': 'Offer', price: r.price, priceCurrency: 'UZS', seller: { '@type': 'Organization', name: r.s.ret.name }, url: r.o.sourceUrl, priceValidUntil: r.o.validUntil || undefined })) } : undefined
    });
    document.title = N.pname(p) + ' — ' + t('rd.titleSfx') + ' — NARX';
    N.setMeta(N.pname(p) + ' · ' + (st.count ? N.uzs(st.min) + ' ' + t('pp.at', { s: N.rname(st.best.s.ret) }) : t('c.noRecent')) + ' · ' + t('rd.metaSrc'));
    app().querySelectorAll('[data-sort]').forEach(b => b.addEventListener('click', () => { PS.sort = b.dataset.sort; N.realProduct(p); }));
    document.getElementById('repBtn').addEventListener('click', () => N.reportPrice(p.id));
  };

  /* ---------- PRODUCTS catalogue ---------- */
  const PF = { q: '', cat: '', ret: '', data: 'real', promo: '', sort: 'price', n: 36 };
  N.openProducts = function (f) { Object.assign(PF, { q: '', cat: '', ret: '', data: 'real', promo: '', sort: 'price', n: 36 }, f || {}); if (location.hash === '#products') R.products(); else location.hash = 'products'; };
  R.products = function () {
    const qn = PF.q.trim();
    let list = qn ? N.search(qn) : N.products.slice();
    if (PF.data === 'real') list = list.filter(p => p.real); else if (PF.data === 'demo') list = list.filter(p => !p.real);
    if (PF.cat) list = list.filter(p => p.cat === PF.cat || (N.C[p.cat] && N.C[p.cat].parent === PF.cat));
    const rows = list.map(p => { const st = N.stats(p.id, PF.ret ? { retailer: PF.ret } : null); return { p, st, up: (N.upcoming || []).filter(o => o.p === p.id && (!PF.ret || o.r === PF.ret)) }; })
      .filter(r => !PF.ret || r.st.all.length || r.up.length)
      .filter(r => !PF.promo || (PF.promo === 'active' ? r.st.count && r.st.cur.some(x => x.o.discount || x.o.mechanic) : PF.promo === 'upcoming' ? r.up.length : PF.promo === 'ended' ? r.st.all.some(x => x.inactive === 'expired') : true));
    const big = 9e15, has = r => r.st.count ? 0 : 1;
    const sorters = {
      price: (a, b) => has(a) - has(b) || (a.st.min || big) - (b.st.min || big),
      unit: (a, b) => has(a) - has(b) || (isFinite(a.st.minUnit) ? a.st.minUnit : big) - (isFinite(b.st.minUnit) ? b.st.minUnit : big),
      discount: (a, b) => has(a) - has(b) || Math.max(0, ...b.st.cur.map(x => x.o.discount || 0)) - Math.max(0, ...a.st.cur.map(x => x.o.discount || 0)),
      retailer: (a, b) => has(a) - has(b) || (a.st.best ? N.rname(a.st.best.s.ret) : 'zz').localeCompare(b.st.best ? N.rname(b.st.best.s.ret) : 'zz') || (a.st.min || big) - (b.st.min || big),
      avail: (a, b) => has(a) - has(b) || b.st.count - a.st.count || (b.st.latest || 0) - (a.st.latest || 0),
      name: (a, b) => N.pname(a.p).localeCompare(N.pname(b.p))
    };
    if (!qn || PF.sort !== 'relevance') rows.sort(sorters[PF.sort] || sorters.price);
    const withPrice = rows.filter(r => r.st.count).length;
    const tops = N.cats.filter(c => !c.parent);
    const catOpts = tops.map(c => '<optgroup label="' + esc(N.cname(c.id)) + '"><option value="' + c.id + '"' + (PF.cat === c.id ? ' selected' : '') + '>' + esc(t('pl.allIn', { c: N.cname(c.id) })) + '</option>' +
      N.cats.filter(x => x.parent === c.id && N.products.some(p => p.cat === x.id)).map(x => '<option value="' + x.id + '"' + (PF.cat === x.id ? ' selected' : '') + '>' + esc(N.cname(x.id)) + '</option>').join('') + '</optgroup>').join('');
    const rets = N.retailers.filter(r => r.real && !r.noData).concat(N.retailers.filter(r => !r.real && PF.data !== 'real'));
    const html = `<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / ${t('nav.products')}</div>
<h1 style="font-size:clamp(30px,4vw,44px)">${t('pl.title')}</h1><p class="muted" style="margin-top:8px;max-width:74ch">${t('pl.intro', { n: N.products.filter(p => p.real).length })}</p>
<form class="filters" id="plF" role="search" style="margin-top:18px" onsubmit="return false">
<label class="f"><span>${t('pl.search')}</span><input id="plQ" type="search" value="${esc(PF.q)}" placeholder="${esc(t('search.ph'))}" autocomplete="off"></label>
<label class="f"><span>${t('pp.category')}</span><select id="plC"><option value="">${t('pl.allCats')}</option>${catOpts}</select></label>
<label class="f"><span>${t('c.retailer')}</span><select id="plR"><option value="">${t('pl.allRet')}</option>${rets.map(r => '<option value="' + r.id + '"' + (PF.ret === r.id ? ' selected' : '') + '>' + esc(N.rname(r)) + '</option>').join('')}</select></label>
<label class="f"><span>${t('pl.data')}</span><select id="plD">${[['real', 'pl.dReal'], ['all', 'pl.dAll'], ['demo', 'pl.dDemo']].map(([v, l]) => '<option value="' + v + '"' + (PF.data === v ? ' selected' : '') + '>' + t(l) + '</option>').join('')}</select></label>
<label class="f"><span>${t('pl.promo')}</span><select id="plP">${[['', 'pl.pAll'], ['active', 'pl.pActive'], ['upcoming', 'pl.pUp'], ['ended', 'pl.pEnded']].map(([v, l]) => '<option value="' + v + '"' + (PF.promo === v ? ' selected' : '') + '>' + t(l) + '</option>').join('')}</select></label>
<label class="f"><span>${t('cp.sort')}</span><select id="plS">${[['price', 'so.price'], ['unit', 'so.unit'], ['discount', 'so.discount'], ['retailer', 'so.retailer'], ['avail', 'so.avail'], ['name', 'so.name']].map(([v, l]) => '<option value="' + v + '"' + (PF.sort === v ? ' selected' : '') + '>' + t(l) + '</option>').join('')}</select></label>
</form>
<p class="small muted" style="margin-top:12px" aria-live="polite">${t('pl.count', { n: N.fmt(rows.length), k: N.fmt(withPrice) })}${PF.data !== 'real' ? ' ' + N.demoTag(t('pl.demoNote')) : ''}</p></div>
<div class="wrap" style="padding:8px max(4vw,16px) 72px">${rows.length ? '<div class="pgrid">' + rows.slice(0, PF.n).map(r => N.productCard(r.p, { filter: PF.ret ? { retailer: PF.ret } : null })).join('') + '</div>' +
      (rows.length > PF.n ? '<div class="row" style="justify-content:center;margin-top:20px"><button class="btn" id="plMore">' + t('pl.more', { n: Math.min(36, rows.length - PF.n) }) + '</button></div>' : '')
      : '<div class="empty card"><h3>' + t('pl.none') + '</h3><p>' + t('pl.noneD') + '</p><button class="btn" id="plReset">' + t('pl.reset') + '</button></div>'}</div>`;
    N.view(html, true);
    const reRender = (keepFocus) => { PF.n = 36; R.products(); if (keepFocus) { const q = document.getElementById('plQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } } };
    let tmr; document.getElementById('plQ').addEventListener('input', e => { clearTimeout(tmr); tmr = setTimeout(() => { PF.q = e.target.value; reRender(true); }, 220); });
    document.getElementById('plC').addEventListener('change', e => { PF.cat = e.target.value; reRender(); });
    document.getElementById('plR').addEventListener('change', e => { PF.ret = e.target.value; reRender(); });
    document.getElementById('plD').addEventListener('change', e => { PF.data = e.target.value; if (PF.data === 'real' && PF.ret && !N.R[PF.ret].real) PF.ret = ''; reRender(); });
    document.getElementById('plP').addEventListener('change', e => { PF.promo = e.target.value; reRender(); });
    document.getElementById('plS').addEventListener('change', e => { PF.sort = e.target.value; reRender(); });
    const more = document.getElementById('plMore'); if (more) more.addEventListener('click', () => { const y = scrollY; PF.n += 36; R.products(); scrollTo(0, y); });
    const rs = document.getElementById('plReset'); if (rs) rs.addEventListener('click', () => { Object.assign(PF, { q: '', cat: '', ret: '', data: 'real', promo: '', sort: 'price' }); reRender(); });
  };
  N.productsFilter = PF;

  /* ---------- real retailers (Stores page) ---------- */
  N.realRetailersHtml = function () {
    const card = r => {
      const chans = N.stores.filter(s => s.real && s.r === r.id);
      let n = 0, prods = new Set(), last = 0, promos = 0;
      chans.forEach(s => N.products.forEach(p => { const l = N.byPS.get(p.id + '|' + s.id); if (!l) return; const o = l[l.length - 1]; if (o.expired) return; n++; prods.add(p.id); last = Math.max(last, o.t); if (o.discount || o.mechanic) promos++; }));
      const upN = (N.upcoming || []).filter(o => o.r === r.id).length, heldN = (N.held || []).filter(o => o.r === r.id).length;
      const src = r.id === 'makro' || r.id === 'baraka' ? 'sl.online' : 'sl.catalogue';
      return '<article class="card scard"><div class="row between"><div><h3>' + esc(N.rname(r)) + '</h3><div class="tiny muted">' + esc(N.fname(r.format)) + '</div></div>' + (r.noData ? '<span class="chip plain">' + t('rs.noData') + '</span>' : '<span class="chip official">' + t(src) + '</span>') + '</div>' +
        (r.noData ? '<p class="small muted">' + t('rs.mahalla') + '</p>' :
          '<div class="small">' + t('rs.counts', { n: N.fmt(n), p: N.fmt(prods.size), d: N.fmt(promos) }) + (upN ? '<br>' + t('rs.upcoming', { n: upN }) : '') + (heldN ? '<br>' + t('rs.held', { n: heldN }) : '') + '</div>' +
          '<div class="small">' + t('rs.channels') + ' ' + chans.map(s => '<b>' + esc(N.branch(s)) + '</b>').join(', ') + '</div>' +
          '<div class="small">' + t('rs.collected', { d: last ? esc(N.date(last)) : '—' }) + '</div>' +
          '<div class="row" style="gap:8px"><a class="btn sm" href="#products" data-ret="' + r.id + '">' + t('rs.see') + '</a></div>') +
        '<div class="tiny muted" style="border-top:1px solid var(--line);padding-top:8px">' + t('rs.website') + ' ' + N.extLink(r.website) + '<br>' + t('rs.noPartner') + '</div></article>';
    };
    return '<section aria-labelledby="rrT"><h2 id="rrT" style="font-size:24px">' + t('rs.title') + '</h2><p class="muted small" style="margin-top:6px;max-width:80ch">' + t('rs.intro') + '</p>' +
      '<div class="sgrid" style="margin-top:14px">' + N.retailers.filter(r => r.real).map(card).join('') + '</div></section>';
  };
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-ret]'); if (a) { PF.ret = a.dataset.ret; PF.data = 'real'; PF.n = 36; } });

  /* ---------- home sections ---------- */
  N.homeRealHtml = function () {
    const real = N.products.filter(p => p.real);
    const cur = []; real.forEach(p => { const st = N.stats(p.id); if (st.count) cur.push({ p, st }); });
    const deals = cur.filter(x => x.st.best.o.discount).sort((a, b) => b.st.best.o.discount - a.st.best.o.discount || a.st.min - b.st.min).slice(0, 8);
    const ending = []; cur.forEach(x => x.st.cur.forEach(r => { if (r.o.validUntil && r.o.promoStatus === 'active') ending.push(r); }));
    ending.sort((a, b) => P.dayStart(a.o.validUntil) - P.dayStart(b.o.validUntil) || (b.o.discount || 0) - (a.o.discount || 0));
    const soonest = ending.length ? ending[0].o.validUntil : null, endingSoon = ending.filter(r => r.o.validUntil === soonest);
    const kz = cur.filter(x => x.st.cur.some(r => /^korzinka/.test(r.s.r))).length, mk = cur.filter(x => x.st.cur.some(r => r.s.r === 'makro')).length, bk = cur.filter(x => x.st.cur.some(r => r.s.r === 'baraka')).length;
    return `<section class="wrap" aria-labelledby="rlT" style="padding-top:clamp(32px,5vw,56px)"><div class="row between"><div><span class="eyebrow">${t('hr.eyebrow')}</span><h2 id="rlT" style="font-size:clamp(26px,3.2vw,38px);margin-top:6px">${t('hr.title')}</h2>
<p class="muted" style="margin-top:8px;max-width:70ch">${t('hr.sub', { k: kz, m: mk, b: bk })}</p></div><a class="btn" href="#products">${t('hr.all')}</a></div>
<div class="pgrid" style="margin-top:18px">${deals.map(x => N.productCard(x.p)).join('')}</div></section>
${endingSoon.length ? `<section class="wrap" aria-labelledby="esT" style="padding-top:clamp(28px,4vw,48px)"><h2 id="esT" style="font-size:clamp(22px,2.6vw,30px)">${t('hr.endingT', { d: esc(N.isoDate(soonest)) })}</h2><p class="muted small" style="margin-top:6px">${t('hr.endingD', { n: endingSoon.length })}</p>
<div class="tbl" style="margin-top:12px"><table class="stack"><thead><tr><th>${t('c.product')}</th><th>${t('c.retailer')}</th><th class="r">${t('c.price')}</th><th class="r">${t('c.unitPrice')}</th><th>${t('pr.valid')}</th><th><span class="sr">${t('c.add')}</span></th></tr></thead><tbody>${endingSoon.slice(0, 5).map(r => '<tr><td><a href="#p-' + esc(r.p.id) + '"><b>' + esc(N.pname(r.p)) + '</b></a><br><span class="tiny muted">' + esc(N.pack(r.p)) + '</span></td><td>' + esc(N.rname(r.s.ret)) + '</td><td class="r">' + N.priceCell(r.o) + '</td><td class="r num">' + (isFinite(r.unit) ? N.uzs(r.unit) + ' / ' + esc(N.unitInfo(r.p).label) : '—') + '</td><td class="small">' + N.validity(r.o) + '</td><td><button class="btn sm addc" data-add="' + esc(r.p.id) + '" data-store="' + esc(r.s.id) + '" aria-label="' + esc(t('cart.addFrom', { s: N.rname(r.s.ret) }) + ': ' + N.pname(r.p)) + '">' + t('cart.addFromShort') + '</button></td></tr>').join('')}</tbody></table></div>
${endingSoon.length > 5 ? '<p class="small" style="margin-top:8px"><a href="#products" id="esAll">' + t('hr.endingAll', { n: endingSoon.length }) + '</a></p>' : ''}</section>` : ''}`;
  };
  document.addEventListener('click', e => { if (e.target && e.target.id === 'esAll') { PF.promo = 'active'; PF.sort = 'discount'; PF.data = 'real'; } });

  /* ---------- home helpers: hero ladder, staples strip, real example basket ---------- */
  // A ladder only compares one brand's own pack sizes at one retailer, so the per-kg difference is like for like.
  const LADDER_GROUPS = [['kz-121537', 'kz-121538', 'kz-121547', 'kz-121548'], ['mk-1000118358', 'mk-1000118359'], ['mk-1000070244', 'mk-1000077971']];
  // When the hand-picked groups have no current prices (a catalogue ended), find one automatically from today's data:
  // the same brand and product type, at the same retailer, in at least two pack sizes sold per kg.
  function autoLadderGroups() {
    const kg = t('u.kg'), by = {};
    N.products.forEach(p => {
      if (!p.real || !p.brand || p.perKg || p.approx) return;
      const st = N.stats(p.id); if (!st.count || !st.best || !isFinite(st.best.unit) || N.unitInfo(p).label !== kg) return;
      // the first three words of the name (brand + line, e.g. "Nescafe Gold instant"), so Classic and Gold never share a ladder
      const line = String(p.nameEn || p.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9а-яё ]+/g, ' ').trim().split(/\s+/).slice(0, 3).join(' ');
      const k = [p.brand.toLowerCase(), line, p.type, p.fam || '', p.variant || '', st.best.s.ret].join('|');
      (by[k] = by[k] || []).push(p);
    });
    return Object.values(by).map(list => {
      const sizes = {}; list.forEach(p => { if (!sizes[p.qty] || N.stats(p.id).best.price < N.stats(sizes[p.qty]).best.price) sizes[p.qty] = p.id; });
      return Object.keys(sizes).sort((x, y) => x - y).map(q => sizes[q]);
    }).filter(g => g.length >= 2).sort((x, y) => y.length - x.length || x[0].localeCompare(y[0])).map(g => g.slice(0, 4));
  }
  N.realLadder = function () {
    for (const g of LADDER_GROUPS.concat(autoLadderGroups())) {
      const rows = g.map(id => N.P[id]).filter(Boolean).map(p => { const st = N.stats(p.id); return st.count ? st.best : null; }).filter(r => r && isFinite(r.unit) && N.unitInfo(r.p).label === t('u.kg'));
      if (rows.length < 2 || new Set(rows.map(r => r.p.qty)).size < 2) continue;
      rows.sort((a, b) => a.unit - b.unit);
      const max = Math.max.apply(null, rows.map(r => r.unit)), min = rows[0].unit;
      let cap = '';
      for (const a of rows) for (const b of rows) if (!cap && a.price < b.price && a.unit > b.unit) cap = t('ladder.cap', { a: N.pack(a.p), pa: N.uzs(a.price), b: N.pack(b.p), pb: N.uzs(b.price), d: N.uzs(a.unit - b.unit) });
      const r0 = rows[0];
      return '<div class="ladder"><div class="row between" style="margin-bottom:12px"><div><div class="tiny" style="color:var(--on-band-mute);font-weight:700">' + t('ladder.realKicker', { r: esc(N.rname(r0.s.ret)), d: esc(N.date(r0.o.t)) }) + '</div><h3 style="font-size:20px;margin-top:4px;color:#fff">' + t('ladder.realTitle', { b: esc(r0.p.brand || '') }) + '</h3></div><span class="chip official">' + t(N.statusKey(r0.o) === 'online' ? 'sl.online' : 'sl.catalogue') + '</span></div>' +
        rows.map((r, i) => '<a class="lrow' + (r.unit === min ? ' low' : '') + '" href="#p-' + esc(r.p.id) + '" style="animation-delay:' + (0.08 * i) + 's"><div class="ln"><b>' + esc(N.pname(r.p)) + '</b><span>' + esc(t('ladder.shelf', { pack: N.pack(r.p), p: N.uzs(r.price) })) + '</span></div>' +
          '<div class="lb"><span style="width:' + (28 + 72 * (r.unit - min * 0.92) / (max - min * 0.92 || 1)).toFixed(1) + '%"></span></div><div class="lv num">' + N.uzs(r.unit) + '<small> / ' + t('u.kg') + '</small></div></a>').join('') +
        (cap ? '<p class="lcap">' + esc(cap) + '</p>' : '') + '<p class="lcap" style="border:0;padding-top:0;margin-top:6px">' + t('ladder.realNote') + '</p></div>';
    }
    return '';
  };
  const STAPLE_TYPES = ['milk', 'eggs', 'buckwheat', 'rice', 'flour', 'pasta', 'butter', 'oil', 'olive-oil', 'kefir', 'yogurt', 'cheese', 'chicken', 'tea', 'coffee', 'fruit'];
  N.realStaples = function () {
    const out = [];
    STAPLE_TYPES.forEach(ty => {
      const c = N.products.filter(p => p.real && p.type === ty).map(p => ({ p, st: N.stats(p.id) })).filter(x => x.st.count).sort((a, b) => a.st.minUnit - b.st.minUnit)[0];
      if (c) out.push(c.p);
    });
    return out.slice(0, 12);
  };
  // A starter list of everyday items with real prices. It deliberately mixes retailers, so the comparison shows incomplete baskets honestly.
  const REAL_BASKET = [['kz-121864', 2], ['kz-121576', 1], ['kz-121689', 1], ['mk-1000004151', 1], ['mk-1000097653', 1], ['kz-121562', 1], ['mk-1000118360', 1], ['kz-121684', 1]];
  N.realExampleBasket = () => REAL_BASKET.filter(([id]) => N.P[id] && N.stats(id).count);

  /* ---------- market insights: real promotions + aggregator benchmarks ---------- */
  N.insightsRealHtml = function () {
    if (!N.real) return '';
    const rets = N.retailers.filter(r => r.real && !r.noData);
    const med = a => a.length ? N.median(a) : null;
    const rows = rets.map(r => {
      const cur = N.real.obs.filter(o => o.r === r.id && !o.expired && !o.outdatedMark && N.ST[o.s] && !N.ST[o.s].kind);
      const disc = cur.filter(o => o.discount != null).map(o => o.discount);
      return { r, n: cur.length, d: disc.length, med: med(disc), max: disc.length ? Math.max.apply(null, disc) : null, mech: cur.filter(o => o.mechanic).length, up: N.real.upcoming.filter(o => o.r === r.id).length, ended: N.real.obs.filter(o => o.r === r.id && o.expired).length };
    }).filter(x => x.n || x.up);
    const byCat = {};
    N.real.obs.filter(o => !o.expired && !o.outdatedMark && o.discount != null).forEach(o => { const p = N.P[o.p]; if (!p) return; const k = p.cat; (byCat[k] = byCat[k] || {})[o.r] = (byCat[k][o.r] || []).concat([o.discount]); });
    const cats = Object.keys(byCat).filter(k => Object.values(byCat[k]).reduce((a, v) => a + v.length, 0) >= 4).sort((a, b) => N.cname(a).localeCompare(N.cname(b)));
    const bm = N.real.benchmarks || [];
    return `<section aria-labelledby="riT" class="stack-m"><div class="row between"><div><span class="eyebrow">${t('hr.eyebrow')}</span><h2 id="riT" style="font-size:clamp(22px,2.6vw,30px);margin-top:4px">${t('ri.title')}</h2></div><span class="chip official">${t('ri.chip')}</span></div>
<p class="muted small" style="max-width:80ch">${t('ri.d')}</p>
<div class="tbl"><table class="stack"><thead><tr><th>${t('c.retailer')}</th><th class="r">${t('ri.listings')}</th><th class="r">${t('ri.withDisc')}</th><th class="r">${t('ri.medDisc')}</th><th class="r">${t('ri.maxDisc')}</th><th class="r">${t('ri.multi')}</th><th class="r">${t('ri.upcoming')}</th></tr></thead><tbody>
${rows.map(x => '<tr><td><b>' + esc(N.rname(x.r)) + '</b></td><td class="r">' + x.n + '</td><td class="r">' + x.d + '</td><td class="r">' + (x.med != null ? '−' + Math.round(x.med) + '%' : '—') + '</td><td class="r">' + (x.max != null ? '−' + x.max + '%' : '—') + '</td><td class="r">' + x.mech + '</td><td class="r">' + x.up + '</td></tr>').join('')}</tbody></table></div>
${cats.length ? '<h3 style="font-size:18px">' + t('ri.catT') + '</h3><div class="tbl"><table class="stack"><thead><tr><th>' + t('pp.category') + '</th>' + rets.map(r => '<th class="r">' + esc(N.rname(r)) + '</th>').join('') + '</tr></thead><tbody>' + cats.map(k => '<tr><td>' + esc(N.cname(k)) + '</td>' + rets.map(r => { const v = byCat[k][r.id]; return '<td class="r">' + (v ? '−' + Math.round(med(v)) + '% <span class="tiny muted">(' + v.length + ')</span>' : '—') + '</td>'; }).join('') + '</tr>').join('') + '</tbody></table></div><p class="tiny muted">' + t('ri.catNote') + '</p>' : ''}
<div class="card stack-s"><div class="row between"><h3 style="font-size:18px">${t('bm.title')}</h3><span class="chip aggregator">${t('sl.aggregator')}</span></div><p class="small muted">${t('bm.d')}</p><p class="tiny muted">${t('bm.date')} · ${N.extLink(RAW.xalqsavati.source)}</p>
<div class="tbl"><table class="stack"><thead><tr><th>${t('bm.cat')}</th><th class="r">${t('bm.low')}</th><th>${t('bm.where')}</th></tr></thead><tbody>${bm.map(b => '<tr><td' + (S.lang === 'ru' ? '' : ' title="' + esc(b.cat) + '"') + '>' + esc(N.bmName(b.cat)) + '</td><td class="r num">' + N.fmt(b.price) + ' ' + t('cur') + ' / ' + esc(N.bmUnit(b.unit)) + (b.flag ? '<br><span class="chip outdated">' + t('bm.flag') + '</span>' : '') + '</td><td>' + esc(N.bmWhere(b.retailer)) + '</td></tr>').join('')}</tbody></table></div></div></section>`;
  };

  /* ---------- methodology ---------- */
  R.methodology = function () {
    const labels = ['catalogue', 'online', 'aggregator', 'community', 'verified', 'estimated', 'outdated', 'demo'];
    const cls = { catalogue: 'official', online: 'official', aggregator: 'aggregator', community: 'community', verified: 'verified', estimated: 'est', outdated: 'outdated', demo: 'demo' };
    const c = S.freshCfg;
    const rep = N.real ? N.real.report : null;
    const html = `<style>.mth section{padding:clamp(24px,3.5vw,40px) 0;border-bottom:1px solid var(--line)}.mth h2{font-size:clamp(22px,2.8vw,30px)}.lbls{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:14px}</style>
<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / <a href="#about">${t('nav.about')}</a> / ${t('mt.crumb')}</div><h1 style="max-width:24ch">${t('mt.title')}</h1><p class="muted" style="margin-top:12px;max-width:72ch;font-size:17px">${t('mt.lead')}</p></div>
<div class="wrap mth">
<section aria-labelledby="m1"><h2 id="m1">${t('mt.srcT')}</h2><div class="grid2" style="margin-top:14px">
<div class="card stack-s"><h4>${t('mt.official')}</h4><ul class="small" style="margin:0;padding-left:18px"><li>${t('mt.kz', { n: RAW.korzinka.rows.length, i: RAW.korzinka.meta.issue })} ${N.extLink(RAW.korzinka.meta.url)}</li><li>${t('mt.mk', { n: RAW.makro.rows.length })} ${N.extLink(RAW.makro.meta.url)}</li>${RAW.baraka ? '<li>' + t('mt.bk', { n: RAW.baraka.rows.length }) + ' ' + N.extLink(RAW.baraka.meta.url) + '</li>' : ''}<li>${t('mt.stat')} ${N.extLink('https://siat.stat.uz/data/1308/?lang=ru')}</li></ul></div>
<div class="card stack-s"><h4>${t('mt.secondary')}</h4><ul class="small" style="margin:0;padding-left:18px"><li>${t('mt.hop')} ${N.extLink('https://hopchik.uz/akcii/')}</li><li>${t('mt.xs')} ${N.extLink('https://xalqsavati.uz/ceny-tashkent/')}</li></ul></div>
<div class="card stack-s"><h4>${t('mt.users')}</h4><p class="small muted">${t('mt.usersD')}</p></div>
<div class="card stack-s"><h4>${t('mt.demo')}</h4><p class="small muted">${t('mt.demoD')}</p></div></div>
<p class="small muted" style="margin-top:12px">${t('mt.access')}</p></section>
<section aria-labelledby="m2"><h2 id="m2">${t('mt.lblT')}</h2><div class="lbls">${labels.map(k => '<div class="card"><span class="chip ' + cls[k] + '">' + t('sl.' + k) + '</span><p class="small muted" style="margin-top:8px">' + t('sl.' + k + '.d') + '</p></div>').join('')}</div></section>
<section aria-labelledby="m3"><h2 id="m3">${t('mt.frT')}</h2><p class="muted" style="margin-top:8px;max-width:72ch">${t('mt.frD')}</p>
<div class="row" style="margin-top:12px;gap:8px"><span class="chip fresh">${t('fr.fresh')} · ≤ ${N.pl(c.fresh, 'w.day')}</span><span class="chip recent">${t('fr.recent')} · ≤ ${N.pl(c.recent, 'w.day')}</span><span class="chip aging">${t('fr.aging')} · ≤ ${N.pl(c.aging, 'w.day')}</span><span class="chip outdated">${t('fr.outdated')} · &gt; ${N.pl(c.aging, 'w.day')}</span></div>
<p class="small muted" style="margin-top:10px">${t('mt.frPromo')}</p></section>
<section aria-labelledby="m4"><h2 id="m4">${t('mt.promoT')}</h2><ul class="small" style="margin-top:10px;padding-left:18px;max-width:80ch">${['mt.p1', 'mt.p2', 'mt.p3', 'mt.p4', 'mt.p5'].map(k => '<li style="margin:6px 0">' + t(k) + '</li>').join('')}</ul></section>
<section aria-labelledby="m5"><h2 id="m5">${t('mt.matchT')}</h2><ul class="small" style="margin-top:10px;padding-left:18px;max-width:80ch">${['mt.m1', 'mt.m2', 'mt.m3', 'mt.m4', 'mt.m5'].map(k => '<li style="margin:6px 0">' + t(k) + '</li>').join('')}</ul></section>
<section aria-labelledby="m6"><h2 id="m6">${t('mt.unitT')}</h2><p class="muted" style="margin-top:8px;max-width:72ch">${t('mt.unitD')}</p></section>
<section aria-labelledby="m7"><h2 id="m7">${t('mt.qaT')}</h2><p class="muted" style="margin-top:8px;max-width:72ch">${t('mt.qaD')}</p>
${rep ? '<div class="kpi" style="margin-top:12px"><div><span>' + t('ir.discovered') + '</span><b>' + rep.discovered + '</b></div><div><span>' + t('ir.review') + '</span><b>' + rep.review + '</b></div><div><span>' + t('ir.duplicates') + '</span><b>' + rep.duplicates + '</b></div><div><span>' + t('ir.possibleMatches') + '</span><b>' + rep.possibleMatches + '</b></div></div>' : ''}</section>
<section aria-labelledby="m8" style="border:0"><h2 id="m8">${t('mt.limitsT')}</h2><ul class="small" style="margin-top:10px;padding-left:18px;max-width:80ch">${['mt.l1', 'mt.l2', 'mt.l3', 'mt.l4', 'mt.l5'].map(k => '<li style="margin:6px 0">' + t(k) + '</li>').join('')}</ul></section>
</div>`;
    N.view(html);
  };
})();
