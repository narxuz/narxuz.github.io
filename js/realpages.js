/* NARX pages for real retailer data: product page for real listings, Products catalogue, real-retailer
   section of Stores, home sections and the methodology page. Fully translated (EN / RU / UZ). */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, R = N.routes, P = window.NARX_PARSE, RAW = window.NARX_RAW;
  const t = (k, v) => N.t(k, v);
  const app = () => document.getElementById('app');
  const ext = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>';
  N.extLink = (url, label) => url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="xlink">' + esc(label || url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')).replace(/\/(?=.)/g, '/<wbr>') + ' ' + ext + '<span class="sr">' + t('c.newTab') + '</span></a>' : '—';
  const mechLabel = m => { const x = RAW.korzinka.meta.mechanics[m] || RAW.korzinka.meta.badges[m]; return x ? x[S.lang] || x.en : m; };
  N.mechLabel = mechLabel;
  // Whose photo it is. An open photo names its source, its licence and what was changed, as the licences ask; WM – the example photos of loose fruit: author, licence, file.
  const IL = 'Ivar Leidus', SA = 'by-sa/4.0', WM = {
    avocado: [IL, SA, 'Avocado Hass - single and halved.jpg'], grapefruit: [IL, SA, 'Grapefruits - whole-halved-segments.jpg'], mandarin: [IL, SA, 'Mandarins - whole and halved.jpg'], orange: [IL, SA, 'Oranges - whole-halved-segment.jpg'],
    lemon: [IL, SA, 'Lemon - whole and split.jpg'], lime: [IL, SA, 'Lime - whole and halved.jpg'], pineapple: [IL, SA, "Pineapple 'Victoria' with slice.jpg"], passion: [IL, SA, 'Passion fruits - whole and halved.jpg'],
    mangosteen: [IL, SA, 'Mangosteens - whole and opened.jpg'], raspberry: [IL, SA, 'Raspberry - whole (Rubus idaeus).jpg'], gala: [IL, SA, 'Royal Gala apples - whole and halved.jpg'], pinklady: ['Fructibus', 'zero/1.0', 'Pink Lady apples 2017 A.jpg'],
    simirenko: ['Nickispeaki', SA, 'Яблуко Ренет Симиренка IMG 0484 04.JPG'], aport: ['Olga Zavyalova, Kopiersperre', 'by-sa/3.0', 'Aport.png'], apple: ['Abhijit Tembhekar', 'by/2.0', 'Red Apple.jpg'], watermelon: ['Tim Reckmann', 'by/2.0', 'Wassermelone (14443912943).jpg'],
    pear: ['Rhododendrites', SA, 'Four pears.jpg'], tomato: ['Fructibus', 'zero/1.0', 'Rosa de Barbastro tomatoes 2017 A2.jpg'], ginger: ['Frank C. Müller', 'by-sa/3.0', 'Ingwer 2 (fcm).jpg']
  };
  const cc = l => ['https://creativecommons.org/' + (l === 'zero/1.0' ? 'publicdomain/' : 'licenses/') + l + '/deed.' + (S.lang === 'uz' ? 'en' : S.lang), l === 'zero/1.0' ? 'CC0' : 'CC ' + l.toUpperCase().replace('/', ' ')];
  const openUrl = p => { const o = N.photoOpen(p.image); return o.w ? 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(WM[o.w][2].replace(/ /g, '_')) : o.url; };
  const credit = p => {
    const o = N.photoOpen(p.image), w = o && o.w && WM[o.w], a = ([u, x]) => '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(x) + '</a>';
    return (o ? t(w ? 'rd.photoLike' : 'rd.photoOpen', { a: a([openUrl(p), w ? w[0] + ', ' + o.by : o.by]), l: a(cc(w ? w[1] : 'by-sa/3.0')) }) : t('rd.photoBy', { r: esc(N.photoBy(p.image)) })) +
      (p.ps ? '. ' + t('rd.photoSize', { s: esc(N.pack({ real: true, qty: p.ps[0], unit: p.ps[1] })) }) : ''); // the same product in another pack size
  };
  // aggregator ranges are published as "03.12.2026-16.12.2026" or "-16.12.2026" (end date only)
  const fmtRange = r => { const d = s => { const m = /(\d{2})\.(\d{2})\.(\d{4})/.exec(s || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }; const [a, b] = String(r || '').split('-').map(d); return a && b ? esc(N.period(a, b)) : b ? esc(t('pr.until', { d: N.isoDate(b) })) : a ? esc(N.isoDate(a)) : '—'; };
  // the delivery-only catalogue section is described by its condition (cond.go_only) instead of its title
  // Korzinka Go is Korzinka's own delivery app: shown as Korzinka, with the delivery qualifier
  N.bmWhere = w => /^korzinka\s*go$/i.test(String(w || '').trim()) ? 'Korzinka · ' + t('bm.delivery') : w;
  N.section = o => { if (!o.section || o.s === 'kzgo-cat') return ''; if (S.lang === 'ru') return o.section; const i = S.lang === 'en' ? 0 : 1; return [o.sectionEn, o.sectionUz][i] || ((window.NARX_SEC_NAMES || {})[o.section] || [])[i] || o.section; };
  N.validity = function (o) {
    if (o.validityBasis === 'regular') return '<span class="muted">' + t('pr.regularNow') + '</span>';
    if (!o.validUntil) return '<span class="muted">' + t('pr.noDates') + '</span>';
    const left = window.NARX_REAL.daysLeft(o, N.TODAY);
    const state = o.promoStatus === 'upcoming' ? '<span class="chip aging">' + t('pr.startsOn', { d: N.isoDate(o.validFrom) }) + '</span>'
      : o.promoStatus === 'expired' ? '<span class="chip outdated">' + t('pr.ended') + '</span>'
        : '<span class="chip ' + (left <= 1 ? 'aging' : 'plain') + '">' + (left === 0 ? t('pr.endsToday') : t('pr.daysLeft', { n: N.pl(left, 'w.day') })) + '</span>';
    return '<span class="num">' + (o.validFrom ? N.period(o.validFrom, o.validUntil) : t('pr.until', { d: N.isoDate(o.validUntil) })) + '</span><br>' + state +
      '<br><span class="tiny muted">' + t(o.validityBasis === 'issue' ? 'pr.basisIssue' : 'pr.basisItem') + '</span>';
  };
  N.conditions = function (o, noLoyalty) {
    const out = [];
    if (o.mechanic) out.push('<b>' + esc(mechLabel(o.mechanic)) + '</b> — ' + t('pr.mechNoDisc'));
    if (o.badge) out.push(esc(mechLabel(o.badge)));
    (o.conditions || []).forEach(c => out.push(t('cond.' + c)));
    if (!noLoyalty) out.push(o.loyalty === 'none_stated' ? t('cond.noLoyalty') : esc(o.loyalty || ''));
    const has = out.filter(Boolean); return has.length ? '<ul class="conds">' + has.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '';
  };
  N.priceCell = function (o, low) {
    let h = '<b class="num">' + N.uzs(o.price) + '</b>';
    if (o.regular && o.discount != null) h += '<br><span class="tiny muted">' + t('pr.was') + ' <s class="num">' + N.uzs(o.regular) + '</s></span><br><span class="chip promo">−' + o.discount + '%</span>';
    else if (o.regular && o.regular === o.price) h += '<br><span class="tiny muted">' + t('pr.noReduction') + '</span>';
    else if (!o.regular) h += '<br><span class="tiny muted">' + t(o.validityBasis === 'regular' ? 'pr.regular' : 'pr.noRegular') + '</span>';
    const st = /^-(\d+)%$/.exec(String(o.stated || ''));
    if (st && o.discount != null && +st[1] !== o.discount) h += '<br><span class="tiny muted">' + t('pr.statedPct', { p: st[1] }) + '</span>';
    if (low) h += '<br><span class="chip low">' + t('c.lowestListed') + '</span>';
    return h;
  };

  // where a price comes from and how fresh it is, in two plain lines
  N.srcLines = o => '<p>' + N.prov(o) + '</p>' + (o.expired ? '<p>' + t('rd.collectedAt', { t: esc(N.when(o)) }) + '</p>' : '<p><span class="chip ' + N.obsFresh(o) + '" title="' + esc(t('s.observed', { t: N.when(o) })) + '">' + t('fr.' + N.obsFresh(o)) + ' · ' + esc(N.when(o)) + '</span></p>');
  // one published offer as a row: who, how much, until when, on what terms, where it is published
  N.offerRow = function (o, x) {
    const st = N.ST[o.s] || { real: true, id: o.s }, sec = N.section(o), said = /^-(\d+)%$/.exec(String(o.stated || '')), p = v => '<p>' + v + '</p>';
    return '<li class="of' + (x.low ? ' low' : '') + (x.old ? ' old' : '') + '"><div class="of-c"><h3>' + N.rmark(N.R[o.r]) + '</h3>' + p(esc(N.branch(st))) + (sec ? p(t('rd.section', { s: esc(sec) })) : '') + '</div>' +
      '<div class="of-p"><div><b class="num">' + N.fmt(o.price) + '</b> <small>' + t('cur') + '</small>' + (x.low ? '<span class="sr">' + t('c.lowestListed') + '</span>' : '') + '</div>' +
      (o.regular && o.discount != null ? p('<span class="sr">' + t('pr.was') + '</span> <s class="num">' + N.fmt(o.regular) + '</s> <b class="of-d num">−' + o.discount + '%</b>') : o.regular && o.regular === o.price ? p(t('pr.noReduction')) : !o.regular && o.validityBasis !== 'regular' ? p(t('pr.noRegular')) : '') +
      (said && o.discount != null && +said[1] !== o.discount ? p(t('pr.statedPct', { p: said[1] })) : '') + (x.unit ? '<p class="num">' + x.unit + '</p>' : '') + (x.ended ? '<p class="of-e">' + t('pr.notCurrent') + '</p>' : '') + '</div>' +
      '<div class="of-v">' + N.validity(o) + '</div>' + (x.terms ? '<div class="of-t">' + x.terms + '</div>' : '<div class="of-t"></div>') +
      '<div class="of-s"><p' + (o.srcName === 'magnit' ? ' data-mg="' + esc(o.srcId) + '"' : '') + '>' + N.extLink(o.sourceUrl) + '</p>' + (x.soon ? p(N.statusChip(o)) + p(t('pr.notYet')) : N.srcLines(o)) + '</div>' +
      '<div class="of-a">' + (x.add || '') + '</div></li>';
  };

  /* ---------- real product page ---------- */
  const PS = N.own('offers', { sort: 'price' });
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
    const chains = st.chains || [], many = chains.length > 1, top = chains[0];
    // the same product under the names its chains use, when they differ from the name shown
    const aka = []; rows.concat(up.map(o => ({ o, s: { ret: N.R[o.r] } }))).forEach(r => { if (r.o.titleRaw && r.o.titleRaw !== p.nameRu && !aka.some(x => x[1] === r.o.titleRaw)) aka.push([N.rname(r.s.ret), r.o.titleRaw]); });
    const lines = x => (x.o.discount && x.o.regular ? '<span class="tg-w"><s class="num">' + N.fmt(x.o.regular) + '</s> −' + x.o.discount + '%</span>' : '') + (isFinite(x.unit) && Math.abs(u.div - 1) > .001 ? '<span class="tg-u num">' + N.fmt(x.unit) + ' / ' + esc(u.label) + '</span>' : '') +
      '<span class="tg-u">' + (x.o.validUntil ? t('pr.until', { d: N.shortDate(x.o.validUntil) }) : x.o.validityBasis === 'regular' ? t('pr.regularNow') : t('pr.noDates')) + '</span>';
    const bigTag = x => '<div class="tg big"><span class="tg-s" style="--c:' + N.rcol(x.s.r) + '">' + esc(N.rname(x.s.ret)) + '</span><b class="num">' + N.fmt(x.price) + '<small>' + t('cur') + '</small></b>' + lines(x) + '</div>';
    // several chains hang on one price line; a single chain with a discount shows its offer next to the usual price
    const line = many ? st : top && top.o.discount && top.o.regular > top.price ? N.wasNow(top) : null;
    const noCard = rows.length > 1 && rows.every(r => r.o.loyalty === 'none_stated'); // said once under the list instead of in every row
    const fact = (k, v) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>';
    const html = `<div class="wrap pp" data-p="${esc(p.id)}"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / <a href="#products">${t('nav.products')}</a> / <a href="#cat-${esc(p.cat)}">${esc(N.cname(p.cat))}</a></div>
<div class="pp-top"><div class="pp-l"><div class="vit pp-win"><div class="vit-room">${N.LAMP}<div class="pp-pic hero-wrap">${N.pic(p, { w: 640, eager: true })}</div>${top && top.o.discount ? '<span class="pc-off num">−' + top.o.discount + '%</span>' : ''}</div><div class="vit-ledge" aria-hidden="true"></div></div>
<p class="tiny muted pp-cr">${p.image && N.photoBy(p.image) ? '<span class="ph-yes">' + credit(p) + '</span><span class="ph-no">' + t('rd.drawn') + '</span>' : t('rd.drawn')}</p></div>
<div class="pp-r"><h1>${esc(N.cardName(p))}</h1>
<p class="pp-m">${[p.brand ? esc(p.brand) : '', p.real && !p.qty && !p.perKg ? '' : esc(N.pack(p)), p.typeEn ? esc(N.ptype(p)) : ''].filter(Boolean).map(x => '<span>' + x + '</span>').join('')}</p>
${chains.length ? `<div class="rail${line ? '' : ' one'}" data-nosnow><h2 class="rail-t">${t('pp.onShelf')}</h2>${line ? '<div id="ppPl">' + N.plHtml(line, 'rich') + '</div>' : '<div class="tgs">' + bigTag(top) + '</div>'}
<p class="rail-v">${!many && line ? t('pp.saves', { d: '<b class="num">' + N.fmt(top.o.regular - top.price) + '</b>' }) + '. ' : ''}${many && st.diff > 0 ? t('vt.diff', { a: esc(N.rname(top.s.ret)), b: esc(N.rname(chains[chains.length - 1].s.ret)), d: '<b class="num">' + N.fmt(st.diff) + '</b>' }) : many ? '' : t('pp.onlyOne', { r: esc(N.rname(top.s.ret)) })}</p></div>` : '<div class="card"><b>' + t('rd.noCurrent') + '</b><p class="muted small" style="margin-top:6px">' + t(up.length ? 'rd.noCurrentUp' : held.length ? 'rd.noCurrentHeld' : 'rd.noCurrentD') + '</p></div>'}
<div class="pp-acts"><button class="btn pri" data-add="${esc(p.id)}">${t('c.add')}</button>${N.cmpBtn(p, true)}<button class="btn" id="repBtn">${t('c.report')}</button><button class="btn" data-ask="${esc(N.pname(p))}">${t('pp.ask')}</button></div></div></div></div>
<!--later-->
<div class="wrap stack-l pp-b">
${N.kindHtml(p)}
${rows.length ? `<section aria-labelledby="offT"><div class="row between"><h2 id="offT">${t('pp.details')}</h2>
${rows.length > 3 ? '<div class="seg" role="group" aria-label="' + esc(t('cp.sort')) + '">' + [['price', 'so.price'], ['discount', 'so.discount'], ['retailer', 'so.retailer'], ['avail', 'so.avail']].map(([k, l]) => '<button data-sort="' + k + '" aria-pressed="' + (PS.sort === k) + '">' + t(l) + '</button>').join('') + '</div>' : ''}</div>
<ul class="ofs">${rows.map(r => N.offerRow(r.o, { low: rows.length > 1 && r.fresh !== 'outdated' && r.price === st.min, old: r.fresh === 'outdated', ended: r.inactive === 'expired', terms: N.conditions(r.o, noCard), unit: isFinite(r.unit) ? N.fmt(r.unit) + ' / ' + esc(u.label) : t('c.unitNA'), add: r.fresh === 'outdated' ? '' : '<button class="btn sm addc" data-add="' + esc(p.id) + '" data-store="' + esc(r.s.id) + '" aria-label="' + esc(t('cart.addFromShort') + ': ' + N.rname(r.s.ret) + ' · ' + N.branch(r.s) + ', ' + N.pname(p)) + '">' + t('cart.addFromShort') + '</button>' })).join('')}</ul>
<p class="small muted ofs-n">${t('rd.catalogueNote')}${p.retailers.includes('korzinka') ? ' ' + t('rd.mahallaNote') : ''}${noCard ? ' ' + t('of.noCard') : ''}</p></section>` : ''}
${up.length ? `<section><h2>${t('pr.upcomingT')}</h2><ul class="ofs">${up.map(o => N.offerRow(o, { soon: true })).join('')}</ul></section>` : ''}
${held.length ? '<div class="notice warn"><span>' + t('rd.heldNote', { n: held.length }) + '</span></div>' : ''}

${comparable.length ? `<section aria-labelledby="cmpT"><div class="sh"><h2 id="cmpT">${t('pp.similar')}</h2><p>${t('rd.cmpD', { u: esc(u.label) }).replace('..', '.')}</p></div><div class="pgrid">${comparable.map(z => { const d = st.count && isFinite(st.minUnit) ? (z.s.minUnit / st.minUnit - 1) * 100 : null; return N.productCard(z.x, { note: d == null ? '' : '<span class="pc-gap' + (d < 0 ? '' : ' up') + '">' + N.pct(d) + ' / ' + esc(u.label) + '</span>' }); }).join('')}</div></section>` : ''}

<section class="pp-2"><div><h2>${t('pp.about')}</h2><dl class="facts">${fact(t('pp.brand'), esc(N.brand(p)))}${fact(t('pp.category'), '<a href="#cat-' + esc(p.cat) + '">' + esc(N.cname(p.cat)) + '</a>')}${p.typeEn ? fact(t('rd.type'), esc(N.ptype(p))) : ''}${fact(t('pp.package'), esc(N.pack(p)) + sizeNote)}${fact(t('c.unitPrice'), u.unknown ? t('c.unitNA') : t('rd.perU', { u: esc(u.label) }))}${fact(t('pp.barcode'), '<span id="ppBar">' + (p.barcode ? esc(p.barcode) : t('rd.notPublished')) + '</span>')}${p.image ? fact(t('rd.photo'), N.photoOpen(p.image) ? N.extLink(openUrl(p), N.photoBy(p.image)) : N.extLink(p.image, t('rd.onRetailer'))) : ''}
${aka.length ? fact(t('rd.akaT'), aka.map(([r, n]) => esc(r) + ': <span lang="ru">' + esc(n) + '</span>').join('<br>')) : ''}${S.lang === 'uz' && p.rawTitleUz && p.rawTitleUz !== p.nameUz ? fact(t('rd.names'), '<span lang="uz">' + esc(p.rawTitleUz) + '</span>') : ''}</dl>
${S.lang === 'en' && p.nameEn && !/^mg-/.test(p.id) ? '<p class="tiny muted" style="margin-top:10px">' + t('rd.nameEnNote') + '</p>' : ''}${S.lang === 'uz' && !p.rawTitleUz && p.nameUz && p.nameUz !== p.nameRu ? '<p class="tiny muted" style="margin-top:10px">' + t('rd.nameUzNote') + '</p>' : ''}</div>
<div aria-labelledby="histT"><h2 id="histT">${t('pp.histT')}</h2><p class="small muted" style="margin:8px 0 12px">${t('rd.histD', { d: hist.length ? esc(N.date(hist[hist.length - 1].t)) : '—' })}</p>
<ul class="hist">${hist.map(o => '<li><span class="small">' + esc(N.date(o.t)) + '</span>' + N.rmark(N.R[o.r]) + '<b class="num">' + N.fmt(o.price) + '</b><span class="small muted">' + (o.regular ? '<s class="num">' + N.fmt(o.regular) + '</s> ' : '') + (o.promoStatus === 'expired' ? t('pr.ended') : o.promoStatus === 'upcoming' ? t('pr.upcoming') : '') + '</span></li>').join('')}</ul><p class="tiny muted" style="margin-top:8px">${t('rd.histKeep')}</p></div></section>

${cross.length ? `<section class="card" aria-labelledby="xT"><h2 id="xT" class="h3">${t('rd.crossT')}</h2><p class="tiny muted" style="margin-top:4px">${t('rd.crossD')}</p>
<div class="tbl" style="margin-top:10px"><table class="stack"><thead><tr><th>${t('rd.source')}</th><th class="r">${t('c.price')}</th><th>${t('pr.valid')}</th><th>${t('rd.check')}</th></tr></thead><tbody>${cross.map(x => '<tr><td><b>Hopchik</b> <span class="chip aggregator">' + t('sl.aggregator') + '</span><br><span class="tiny muted">' + t('rd.aggCollected', { d: esc(N.dt(new Date(x.collectedAt).getTime())) }) + '</span><br><span class="tiny">' + N.extLink(x.url) + '</span></td><td class="r num">' + N.uzs(x.price) + (x.old ? '<br><s class="tiny muted">' + N.uzs(x.old) + '</s>' : '') + '</td><td class="small">' + fmtRange(x.range) + '</td><td>' + (x.same ? '<span class="chip low">' + t('rd.same') + '</span>' : '<span class="chip aging">' + t('rd.differs', { p: N.uzs(x.official) }) + '</span>') + '</td></tr>').join('')}</tbody></table></div></section>` : ''}
</div>`;
    N.view(html, PS._id === p.id);
    const pl = document.getElementById('ppPl'); if (pl) N.mountPL(pl.firstElementChild, line, { extra: x => (x.usual ? '' : lines(x)) });
    PS._id = p.id;
    const offers = rows.filter(r => r.fresh !== 'outdated');
    N.setLd({
      '@context': 'https://schema.org', '@type': 'Product', name: p.nameRu, brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined, category: N.C[p.cat] ? N.C[p.cat].name : undefined,
      image: 'brand/og-image.jpg', offers: offers.length ? { '@type': 'AggregateOffer', priceCurrency: 'UZS', lowPrice: st.min, highPrice: st.max, offerCount: offers.length, offers: offers.map(r => ({ '@type': 'Offer', price: r.price, priceCurrency: 'UZS', seller: { '@type': 'Organization', name: r.s.ret.name }, url: r.o.sourceUrl, priceValidUntil: r.o.validUntil || undefined })) } : undefined
    });
    document.title = N.pname(p) + ' — ' + t('rd.titleSfx') + ' — NARX';
    N.setMeta(N.pname(p) + ' · ' + (st.count ? N.uzs(st.min) + ' ' + t('pp.at', { s: N.rname(st.best.s.ret) }) : t('c.noRecent')) + ' · ' + t('rd.metaSrc'));
    document.getElementById('repBtn').addEventListener('click', () => N.reportPrice(p.id));
    N.later(() => { N.mountKind(p); app().querySelectorAll('[data-sort]').forEach(b => b.addEventListener('click', () => { PS.sort = b.dataset.sort; N.realProduct(p); })); mgLinks(); });
  };
  // exact Magnit pages: their long addresses are kept in a small file that loads only here
  let mgLoading = null;
  function mgLinks() {
    const els = app().querySelectorAll('[data-mg]'); if (!els.length) return;
    if (!mgLoading) mgLoading = new Promise((ok, no) => { if (window.NARX_MG) return ok(); const sc = document.createElement('script'); sc.src = 'js/mg-more.js'; sc.onload = ok; sc.onerror = () => { mgLoading = null; no(new Error('mg-more')); }; document.body.appendChild(sc); });
    mgLoading.then(() => els.forEach(e => { const x = window.NARX_MG[e.dataset.mg]; if (x && e.isConnected) e.innerHTML = N.extLink(RAW.magnit.meta.productBase.replace('/ru/', '/' + S.lang + '/') + e.dataset.mg + '-' + x, 'magnit.uz'); })).catch(() => { });
  }

  /* ---------- real retailers (Stores page) ---------- */
  N.realRetailersHtml = function () {
    const card = r => {
      const all = N.stores.filter(s => s.real && s.r === r.id), have = new Set(N.obs.filter(o => o.r === r.id && !o.expired).map(o => o.s)), chans = all.filter(s => have.has(s.id)); // only the channels that publish something now
      let n = 0, prods = new Set(), last = 0, promos = 0;
      chans.forEach(s => N.products.forEach(p => { const l = N.byPS.get(p.id + '|' + s.id); if (!l) return; const o = l[l.length - 1]; if (o.expired) return; n++; prods.add(p.id); last = Math.max(last, o.t); if (o.discount || o.mechanic) promos++; }));
      const upN = (N.upcoming || []).filter(o => o.r === r.id).length, heldN = (N.held || []).filter(o => o.r === r.id).length;
      const src = r.id === 'korzinka' ? 'sl.catalogue' : 'sl.online', li = x => '<li>' + x + '</li>';
      if (r.noData) return '<article class="ch no" style="--c:' + N.rcol(r.id) + '"><h3 class="fxh">' + esc(N.rname(r)) + '</h3><div><p>' + t('rs.mahalla') + '</p><p class="ch-w">' + t('rs.website') + ' ' + N.extLink(r.website) + '</p></div></article>';
      return '<article class="ch" style="--c:' + N.rcol(r.id) + '"><h3 class="fxh">' + esc(N.rname(r)) + '</h3><p class="ch-n"><b class="num">' + N.fmt(prods.size) + '</b><span>' + esc(N.pl(prods.size, 'w.product').replace(/^[\d\s\u00a0\u202f,.]+/, '')) + '</span></p>' +
        '<ul>' + li(t('rs.counts', { n: N.fmt(n), p: N.fmt(prods.size), d: N.fmt(promos) })) + (upN ? li(t('rs.upcoming', { n: upN })) : '') + (heldN ? li(t('rs.held', { n: heldN })) : '') + li(t('rs.channels') + ' ' + chans.map(s => esc(N.branch(s))).join(', ')) + li(t(src) + '. ' + t('rs.collected', { d: last ? esc(N.date(last)) : '—' })) + '</ul>' +
        '<a class="btn" href="#products" data-ret="' + r.id + '">' + t('rs.see') + '</a><p class="ch-w">' + t('rs.website') + ' ' + N.extLink(r.website) + '</p></article>';
    };
    const L = N.retailers.filter(r => r.real);
    return '<section class="chs" aria-labelledby="rrT"><div class="sh"><h2 id="rrT">' + t('rs.title') + '</h2><p>' + t('rs.intro') + '</p></div>' +
      '<div class="ch-g">' + L.filter(r => !r.noData).map(card).join('') + '</div>' + L.filter(r => r.noData).map(card).join('') + '<p class="ch-p">' + t('rs.noPartner') + '</p></section>';
  };

  /* ---------- everyday goods with the lowest unit price ---------- */
  // Only packs measured the same way are compared: tea by weight with tea by weight, never with tea bags by the piece.
  const BASICS = [['milk', 'ml'], ['eggs'], ['bread', 'g'], ['flour', 'g'], ['buckwheat', 'g'], ['pasta', 'g'], ['oil', 'ml'], ['butter', 'g'], ['cheese'], ['kefir'], ['fruit', 'kg'], ['vegetable', 'kg'], ['groats', 'g'], ['tea', 'g'], ['salt', 'g'], ['coffee', 'g'], ['water', 'ml']];
  const everyday = (type, unit) => N.products.filter(p => p.real && p.type === type && (!unit || (unit === 'kg' ? p.perKg : p.unit === unit))).map(p => ({ p, st: N.stats(p.id) })).filter(x => x.st.count && isFinite(x.st.minUnit));
  N.realStaples = () => BASICS.map(([ty, u]) => everyday(ty, u).sort((a, b) => a.st.minUnit - b.st.minUnit)[0]).filter(Boolean).map(x => x.p).slice(0, 14);
  // A starter list of everyday goods. Each line takes a product that several chains sell, so the totals can be compared; where there is
  // none, the cheapest one. Chains that lack something are shown as incomplete.
  const STARTER = [['milk', 2], ['eggs', 1], ['flour', 1], ['pasta', 2], ['oil', 1], ['tea', 1], ['juice', 1], ['ketchup', 1], ['fruit', 1]];
  N.realExampleBasket = () => STARTER.map(([ty, q]) => { const x = everyday(ty).sort((a, b) => b.st.chains.length - a.st.chains.length || a.st.minUnit - b.st.minUnit)[0]; return x ? [x.p.id, q] : null; }).filter(Boolean);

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
  /* a long text page: sections on the right, their list on the left that follows the reader */
  N.docPage = function (head, parts, foot) {
    N.view(`${head}<div class="wrap mt"><nav class="mt-nav" aria-label="${esc(t('mt2.nav'))}"><ul>${parts.map(([h], n) => '<li><button type="button" data-goto="m' + (n + 1) + '">' + h + '</button></li>').join('')}</ul></nav>
<div class="mt-b">${parts.map(([h, b], n) => '<section aria-labelledby="m' + (n + 1) + '"><h2 id="m' + (n + 1) + '" tabindex="-1">' + h + '</h2>' + b + '</section>').join('')}${foot || ''}</div></div>`);
    const nav = document.querySelector('.mt-nav'), heads = Array.from(document.querySelectorAll('.mt-b h2'));
    nav.addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (!b) return; const h = document.getElementById(b.dataset.goto); window.scrollTo({ top: h.getBoundingClientRect().top + scrollY - 96, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); h.focus({ preventScroll: true }); });
    const mark = () => { if (!nav.isConnected) { window.removeEventListener('scroll', mark); return; } let on = 0; heads.forEach((h, n) => { if (h.getBoundingClientRect().top < innerHeight * .34) on = n; }); if (innerHeight + scrollY > document.documentElement.scrollHeight - 4) on = heads.length - 1; nav.querySelectorAll('button').forEach((b, n) => (n === on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); };
    window.addEventListener('scroll', mark, { passive: true }); mark();
  };
  R.methodology = function () {
    const labels = ['catalogue', 'online', 'aggregator', 'community', 'verified', 'estimated', 'outdated', 'demo'];
    const cls = { catalogue: 'official', online: 'official', aggregator: 'aggregator', community: 'community', verified: 'verified', estimated: 'est', outdated: 'outdated', demo: 'demo' };
    const c = S.freshCfg;
    const rep = N.real ? N.real.report : null;
    const rk = k => N.rmark(N.R[k]), url = N.extLink, row = (h, b) => '<div class="mt-r"><h3>' + h + '</h3><div>' + b + '</div></div>', p1 = x => '<p>' + x + '</p>', ul = ks => '<ul class="mt-l">' + ks.map(k => '<li>' + t(k) + '</li>').join('') + '</ul>';
    // an age line: how old a price may be before it stops counting
    const age = [['fresh', '≤ ' + N.pl(c.fresh, 'w.day'), 2], ['recent', '≤ ' + N.pl(c.recent, 'w.day'), 3], ['aging', '≤ ' + N.pl(c.aging, 'w.day'), 6], ['outdated', '> ' + N.pl(c.aging, 'w.day'), 4]];
    const open = N.products.map(p => N.photoOpen(p.image)).filter(Boolean), nWm = open.filter(o => o.w).length, nOpen = open.length - nWm;
    const parts = [
      ['mt.srcT', row(t('mt.official'), '<dl class="mt-s"><div><dt>' + rk('korzinka') + '</dt><dd>' + t('mt.kz', { n: RAW.korzinka.meta.count, i: RAW.korzinka.meta.issue }) + ' ' + url(RAW.korzinka.meta.url) + (RAW.kzday ? '<br>' + t('mt.kzDay', { n: RAW.kzday.meta.count }) + ' ' + RAW.kzday.meta.lists.map(x => url(x.url, x[S.lang] || x.ru)).join(', ') : '') + '</dd></div><div><dt>' + rk('makro') + '</dt><dd>' + t('mt.mk', { n: RAW.makro.meta.count }) + ' ' + url(RAW.makro.meta.url) + '</dd></div>' +
        (RAW.baraka ? '<div><dt>' + rk('baraka') + '</dt><dd>' + t('mt.bk', { n: RAW.baraka.meta.count }) + ' ' + url(RAW.baraka.meta.url) + '</dd></div>' : '') + (RAW.magnit ? '<div><dt>' + rk('magnit') + '</dt><dd>' + t('mt.mg', { n: N.fmt(RAW.magnit.meta.count) }) + ' ' + url(RAW.magnit.meta.url) + '</dd></div>' : '') + '</dl>' + p1(t('mt.stat') + ' ' + url('https://siat.stat.uz/data/1308/?lang=ru'))) +
        row(t('mt.secondary'), p1(t('mt.hop') + ' ' + url('https://hopchik.uz/akcii/')) + p1(t('mt.xs') + ' ' + url('https://xalqsavati.uz/ceny-tashkent/'))) + row(t('mt.users'), p1(t('mt.usersD'))) + row(t('mt.demo'), p1(t('mt.demoD'))) + '<p class="mt-a">' + t('mt.access') + '</p>'],
      ['mt.lblT', labels.map(k => row('<span class="chip ' + cls[k] + '">' + t('sl.' + k) + '</span>', p1(t('sl.' + k + '.d')))).join('')],
      ['mt.frT', p1(t('mt.frD')) + '<ol class="mt-age">' + age.map(([k, v, w]) => '<li class="' + k + '" style="flex:' + w + ' 1 0"><b>' + t('fr.' + k) + '</b><span>' + v + '</span></li>').join('') + '</ol>' + p1(t('mt.frPromo'))],
      ['mt.promoT', ul(['mt.p1', 'mt.p2', 'mt.p3', 'mt.p4', 'mt.p5'])], ['mt.matchT', ul(['mt.m1', 'mt.m2', 'mt.m3', 'mt.m4', 'mt.m5'])], ['mt.unitT', p1(t('mt.unitD'))],
      ['mt.phT', p1(t('mt.ph1')) + (nOpen ? p1(t('mt.ph2', { n: N.fmt(nOpen), a: ['Food', 'Products', 'Beauty'].map(x => url('https://world.open' + x.toLowerCase() + 'facts.org', 'Open ' + x + ' Facts')).join(', '), l: url('https://creativecommons.org/licenses/by-sa/3.0/deed.' + (S.lang === 'uz' ? 'en' : S.lang), 'CC BY-SA 3.0') })) : '') + (nWm ? p1(t('mt.ph4', { n: nWm, a: url('https://commons.wikimedia.org', 'Wikimedia Commons') })) : '') + p1(t('mt.ph3'))],
      ['mt.qaT', p1(t('mt.qaD')) + (rep ? '<dl class="mt-k">' + [['ir.discovered', rep.discovered], ['ir.review', rep.review], ['ir.duplicates', rep.duplicates], ['ir.possibleMatches', rep.possibleMatches]].map(([k, v]) => '<div><dd class="num">' + N.fmt(v) + '</dd><dt>' + t(k) + '</dt></div>').join('') + '</dl>' : '')],
      ['mt.limitsT', ul(['mt.l1', 'mt.l2', 'mt.l3', 'mt.l4', 'mt.l5'])]
    ];
    N.docPage(`<div class="wrap page-head">${N.crumbs([['#about', t('nav.about')], ['', t('mt.crumb')]])}<h1 style="max-width:22ch">${t('mt.title')}</h1><p class="lst-sub">${t('mt.lead')}</p></div>`, parts.map(([k, b]) => [t(k), b]));
  };
})();
