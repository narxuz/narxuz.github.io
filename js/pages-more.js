/* About, Your NARX, FAQ, Contact and product comparison pages (EN / RU / UZ). */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, R = N.routes, esc = N.esc, t = N.t, C = N.CONTENT;
  const LI = () => ({ en: 0, ru: 1, uz: 2 })[S.lang] || 0;
  const crumbs = label => '<div class="crumbs"><a href="#home">' + t('nav.home') + '</a> / ' + esc(label) + '</div>';
  const MAIL_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>';

  /* ---------- product comparison: state, toggle, tray ---------- */
  S.compare = Array.isArray(S.compare) ? S.compare.filter(id => N.P[id]).slice(0, 3) : [];
  N.inCompare = id => S.compare.includes(id);
  N.cmpToggle = function (id) {
    if (!N.P[id]) return;
    if (N.inCompare(id)) S.compare = S.compare.filter(x => x !== id);
    else { if (S.compare.length >= 3) { N.toast(t('cmp.full'), 'warn'); return; } S.compare.push(id); N.toast(t('cmp.added'), 'ok'); }
    N.save(); tray(); document.querySelectorAll('[data-cmp="' + CSS.escape(id) + '"]').forEach(b => { b.setAttribute('aria-pressed', String(N.inCompare(id))); b.setAttribute('aria-label', t(b.querySelector('span') ? 'pp.cmp' : N.inCompare(id) ? 'cmp.remove' : 'cmp.add') + ': ' + N.pname(N.P[id])); });
    if (/^#vs/.test(location.hash)) R.vs();
  };
  const trayEl = document.createElement('div'); trayEl.className = 'cmp-tray'; trayEl.hidden = true; document.body.appendChild(trayEl);
  function tray() {
    const n = S.compare.length; trayEl.hidden = !n || /^#vs/.test(location.hash); document.body.classList.toggle('has-tray', !trayEl.hidden);
    if (!n) return;
    trayEl.innerHTML = '<span class="cmp-thumbs">' + S.compare.map(id => N.icon(N.P[id], 30)).join('') + '</span><a class="btn sm lime" href="#vs">' + esc(t('cmp.tray', { n })) + '</a><button type="button" class="btn sm ghost" id="cmpClr">' + esc(t('cmp.clear')) + '</button>';
    trayEl.querySelector('#cmpClr').addEventListener('click', () => { S.compare = []; N.save(); tray(); document.querySelectorAll('[data-cmp]').forEach(b => b.setAttribute('aria-pressed', 'false')); });
  }
  N.cmpTray = tray;
  window.addEventListener('hashchange', tray);
  document.addEventListener('click', e => { const b = e.target.closest('[data-cmp]'); if (b) { e.preventDefault(); N.cmpToggle(b.dataset.cmp); } });

  // ready-made comparisons from real current prices: the same kind of product at different retailers, same unit
  function readyPairs(n) {
    const by = {};
    N.products.forEach(p => {
      if (!p.real || !p.type || p.approx) return;
      const st = N.stats(p.id), b = st.best, u = N.unitInfo(p);
      if (!b || u.unknown || !isFinite(N.unitPrice(p, b.price))) return;
      const k = p.type + '|' + u.label; (by[k] = by[k] || {}); const r = (b.s.ret && (b.s.ret.id || b.s.ret.name)) || '', cur = by[k][r];
      const up = N.unitPrice(p, b.price);
      if (r && (!cur || up < cur.up)) by[k][r] = { p, up, ret: b.s.ret };
    });
    return Object.keys(by).map(k => Object.values(by[k]).sort((a, b) => a.up - b.up).slice(0, 3)).filter(g => g.length >= 2)
      .sort((a, b) => pri(a) - pri(b) || b.length - a.length || a[0].p.id.localeCompare(b[0].p.id)).slice(0, n);
  }
  // everyday staples first; broad groups (sweets, cleaners, baby food) only after them
  const PRI = ['butter', 'cheese', 'kefir', 'yogurt', 'tea', 'coffee', 'pasta', 'water', 'mayonnaise', 'ketchup', 'condensed-milk', 'sausage', 'porridge', 'soft-drink', 'nappies'];
  function pri(g) { const i = PRI.indexOf(g[0].p.type); return i < 0 ? 99 : i;
  }
  function readyHtml() {
    const g = readyPairs(6); if (!g.length) return '';
    return '<h2 style="margin-top:52px">' + t('cmp.ready') + '</h2><p class="muted" style="margin-top:8px;max-width:62ch">' + t('cmp.readyLead') + '</p><div class="cmp-ready">' +
      g.map(x => { const p0 = x[0].p; return '<a class="cmp-rd" href="#vs-' + N.esc(x.map(y => y.p.id).join('~')) + '"><b>' + N.esc(N.ptype(p0) || N.pname(p0)) + '</b><span>' +
        x.map(y => N.esc(N.rname(y.ret))).join(' · ') + '</span><i aria-hidden="true">→</i></a>'; }).join('') + '</div>';
  }
  R.vs = function (param) {
    if (param) { const ids = String(param).split('~').filter(id => N.P[id]).slice(0, 3); if (ids.length) { S.compare = ids; N.save(); } }
    const ps = S.compare.map(id => N.P[id]).filter(Boolean);
    document.title = t('cmp.title') + ' · NARX';
    if (ps.length < 2) {
      N.view('<div class="wrap page-head">' + crumbs(t('cmp.title')) + '<h1>' + t('cmp.title') + '</h1><p class="lst-sub">' + t(ps.length ? 'cmp.one' : 'cmp.empty') + '</p>' +
        (ps.length ? '<div class="pgrid" style="margin-top:18px;max-width:420px">' + N.productCard(ps[0]) + '</div>' : '') + '<p style="margin-top:18px"><a class="btn pri" href="#products">' + t('nav.products') + '</a></p>' + readyHtml() + '</div><div style="height:72px"></div>');
      tray(); return;
    }
    const rows = ps.map(p => { const st = N.stats(p.id), b = st.best, u = N.unitInfo(p); return { p, st, b, u, up: b && !u.unknown ? N.unitPrice(p, b.price) : NaN }; });
    const labels = Array.from(new Set(rows.filter(r => isFinite(r.up)).map(r => r.u.label)));
    const sameUnit = labels.length === 1 && rows.every(r => isFinite(r.up));
    const bestUp = sameUnit ? Math.min.apply(null, rows.map(r => r.up)) : null;
    const winner = sameUnit ? rows.find(r => r.up === bestUp) : null;
    const groupWin = new Set(); if (!sameUnit) labels.forEach(lb => { const g = rows.filter(r => isFinite(r.up) && r.u.label === lb); if (g.length >= 2) groupWin.add(g.reduce((a, b) => (b.up < a.up ? b : a))); });
    const isWin = r => r === winner || groupWin.has(r);
    const cell = (r, f) => '<td>' + f(r) + '</td>';
    const line = (label, f) => '<tr><th scope="row">' + esc(label) + '</th>' + rows.map(r => cell(r, f)).join('') + '</tr>';
    const html = `<style>.vs{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;background:none!important}.vs th,.vs td{padding:13px 16px;border-bottom:1px solid var(--line);vertical-align:top;text-align:start;font-size:15px;background:none;white-space:normal}
.vs thead,.vs thead tr,.vs thead th{background:none!important}.vs tbody th{width:170px;padding-left:0;color:var(--muted);font-weight:600;font-size:14px}.vs thead th:first-child{width:170px}.vs h3{font-size:16.5px;margin-top:12px;color:var(--ink)}.vs h3 a{text-decoration:none}.vs h3 a:hover{text-decoration:underline;text-underline-offset:3px}
.vs-p{display:block;max-width:230px;aspect-ratio:1/.8;padding:14px 14px 0;border-radius:14px 14px 4px 4px;background:linear-gradient(var(--wall2),var(--wall));border-bottom:7px solid var(--edge)}.vs .best{display:inline-block;margin-top:8px;padding:4px 9px 3px;border-radius:5px;background:var(--lime);color:var(--lime-ink);font-size:13px;font-weight:700}
.vs .pc-cmp{margin:0;max-width:230px}.vs .pc-cmp li:first-child{border-top:0}
@media(max-width:760px){.vs,.vs thead,.vs tbody{display:block}.vs tr{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));border-bottom:1px solid var(--line)}.vs th,.vs td{border:0;padding:3px 8px 12px 0;font-size:14px}.vs tbody th{grid-column:1/-1;width:auto;padding:10px 0 0;font-size:13px}.vs thead th:first-child{display:none}.vs h3{font-size:14.5px}.vs-p{padding:9px 9px 0}.vs .px b{font-size:26px}.vs .pc-cmp li{display:block;padding:5px 0}.vs .pc-cmp li b{display:inline-block;margin-top:1px}}</style>
<div class="wrap page-head">${crumbs(t('cmp.title'))}<h1>${t('cmp.title')}</h1><p class="lst-sub">${winner ? esc(t('cmp.verdictUnit', { a: N.pname(winner.p), u: winner.u.label })) : t('cmp.lead')}</p></div>
<div class="wrap" style="padding-bottom:72px"><table class="vs" style="--n:${rows.length}"><thead><tr><th scope="col"><span class="sr">${t('c.product')}</span></th>${rows.map(r => '<th scope="col"><span class="vs-p">' + N.pic(r.p) + '</span><h3><a href="#p-' + esc(r.p.id) + '">' + esc(N.cardName(r.p)) + '</a></h3>' + (isWin(r) ? '<span class="best">' + esc(t('cmp.best', { u: r.u.label })) + '</span>' : '') + '</th>').join('')}</tr></thead><tbody>
${line(t('cmp.size'), r => esc(N.pack(r.p)))}
${line(t('cmp.price'), r => r.b ? N.price(r.b.price) + (r.b.o.discount ? ' <span class="small muted nowrap">−' + r.b.o.discount + '%</span>' : '') : '<span class="muted">' + t('cmp.none') + '</span>')}
${line(t('cmp.unit'), r => isFinite(r.up) ? '<b class="num">' + N.uzs(r.up) + '</b> / ' + esc(r.u.label) : '<span class="muted">' + t('c.unitNA') + '</span>')}
${line(t('cmp.regular'), r => r.b && r.b.o.regular > r.b.price ? '<s class="num">' + N.uzs(r.b.o.regular) + '</s>' : '—')}
${line(t('cmp.where'), r => r.b ? '<ul class="pc-cmp">' + r.st.chains.map(x => '<li' + (r.st.chains.length > 1 && x.price === r.st.min && r.st.diff > 0 ? ' class="low"' : '') + '>' + N.rmark(x.s.ret) + '<b class="num">' + N.fmt(x.price) + '</b></li>').join('') + '</ul>' : '—')}
${line(t('cmp.valid'), r => r.b && r.b.o.validUntil ? (r.b.o.validFrom ? esc(N.isoDate(r.b.o.validFrom) + ' – ' + N.isoDate(r.b.o.validUntil)) : t('pr.until', { d: esc(N.isoDate(r.b.o.validUntil)) })) : r.b && r.b.o.validityBasis === 'regular' ? '<span class="muted">' + t('pr.regularNow') + '</span>' : '—')}
${line(t('cmp.status'), r => r.b ? N.statusChip(r.b.o) + ' ' + N.freshChip(r.b.o.t, r.b.o) : (r.p.real ? '—' : '<span class="chip demo">' + t('sl.demo') + '</span>'))}
<tr><th scope="row"><span class="sr">${t('c.add')}</span></th>${rows.map(r => '<td><div class="row" style="gap:6px"><button class="btn sm" data-add="' + esc(r.p.id) + '">' + t('c.add') + '</button><button class="btn sm ghost" data-cmp="' + esc(r.p.id) + '" aria-pressed="true">' + t('cmp.remove') + '</button></div></td>').join('')}</tr>
</tbody></table>
${winner ? '' : '<p style="margin-top:16px;font-size:16px"><b>' + esc(t('cmp.verdictMixed')) + '</b></p>'}
${!winner ? labels.map(lb => { const g = rows.filter(r => isFinite(r.up) && r.u.label === lb); if (g.length < 2) return ''; const w = g.reduce((a, b) => (b.up < a.up ? b : a)); return '<p style="margin-top:6px">' + esc(t('cmp.verdictUnit', { a: N.pname(w.p), u: lb })) + '</p>'; }).join('') : ''}
<p class="small muted" style="margin-top:6px">${t('cmp.lead')}</p>
<p style="margin-top:14px"><button class="btn" data-ask="${esc(ps.map(p => N.pname(p)).slice(0, 2).join(S.lang === 'ru' ? ' или ' : S.lang === 'uz' ? ' yoki ' : ' or '))}">${t('cmp.ask')}</button></p></div>`;
    N.view(html); tray();
  };

  /* ---------- About ---------- */
  R.about = function (param) {
    const B = window.NARX_BRAND, k = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1));
    const card = (h, d, extra) => '<div class="card ab-card">' + (extra || '') + '<h3>' + esc(t(h)) + '</h3><p class="small muted">' + esc(t(d)) + '</p></div>';
    N.view(`<style>.ab section{padding:clamp(32px,4.5vw,56px) 0;border-bottom:1px solid var(--line)}.ab section:last-child{border:0}.ab h2{font-size:clamp(24px,3vw,34px)}
.ab .g5{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:12px;margin-top:18px}.ab .g3{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:12px;margin-top:18px}
.ab-card{display:flex;flex-direction:column;gap:8px}.ab-card h3{font-size:17px}.ab ol.qs{margin:16px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:10px;counter-reset:q}
.ab ol.qs li{counter-increment:q;padding:16px 18px;border-radius:var(--r);background:var(--surface);border:1px solid var(--line);font-weight:700;font-size:16px}.ab ol.qs li::before{content:counter(q);display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--band);color:var(--on-band);font-size:13px;margin-right:10px}
.ab ul.tp{margin:16px 0 0;padding:0;list-style:none;columns:2 300px;column-gap:32px}.ab ul.tp li{break-inside:avoid;padding:8px 0 8px 28px;position:relative}.ab ul.tp li::before{content:"";position:absolute;left:4px;top:15px;width:10px;height:6px;border-left:2.5px solid var(--green);border-bottom:2.5px solid var(--green);transform:rotate(-45deg)}
.ab .ph .card.now{border-color:var(--green);box-shadow:0 0 0 1px var(--green)}.ab .ph .chip{align-self:flex-start}
.brandgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:12px;margin-top:16px}.bt{border-radius:18px;padding:24px;display:flex;flex-direction:column;gap:14px;border:1px solid var(--line);min-height:140px;justify-content:space-between}.bt>svg{width:min(240px,100%);height:auto}.bt>span{font-size:13px;font-weight:650}</style>
<div class="wrap page-head">${crumbs(t('nav.about'))}<h1 style="max-width:22ch">${t('ab.h1')}</h1><p class="muted" style="margin-top:14px;max-width:70ch;font-size:17px">${t('ab.lead')}</p></div>
<div class="wrap ab">
<section aria-labelledby="abP"><h2 id="abP">${t('ab.probT')}</h2><div class="g5">${k('ab.p', 5).map(x => card(x, x + 'd')).join('')}</div></section>
<section aria-labelledby="abQ"><h2 id="abQ">${t('ab.qT')}</h2><ol class="qs">${k('ab.q', 5).map(x => '<li>' + esc(t(x)) + '</li>').join('')}</ol></section>
<section aria-labelledby="abW"><h2 id="abW">${t('ab.whoT')}</h2><div class="g5">${k('ab.w', 5).map(x => card(x, x + 'd')).join('')}</div></section>
<section id="data" aria-labelledby="abD"><h2 id="abD">${t('ab.dataT')}</h2><div class="g3">${k('ab.d', 3).map(x => card(x, x + 'd')).join('')}</div><p style="margin-top:14px"><a class="btn" href="#methodology">${t('ab.dataMore')}</a></p></section>
<section aria-labelledby="abT"><h2 id="abT">${t('ab.trustT')}</h2><ul class="tp">${k('ab.t', 10).map(x => '<li>' + esc(t(x)) + '</li>').join('')}</ul></section>
<section aria-labelledby="abB"><h2 id="abB">${t('ab.bmT')}</h2><p class="muted" style="margin-top:8px;max-width:70ch">${t('ab.bmD')}</p><div class="g5">${k('ab.b', 4).map(x => '<div class="card ab-card"><span class="chip plain">' + t('bz.planned') + '</span><h3>' + esc(t(x)) + '</h3></div>').join('')}</div></section>
<section aria-labelledby="abR"><h2 id="abR">${t('ab.rmT')}</h2><div class="g5 ph">${k('ab.r', 4).map((x, i) => '<div class="card ab-card' + (i ? '' : ' now') + '"><span class="chip ' + (i ? 'plain' : 'low') + '">' + t(i ? 'ab.next' : 'ab.now') + '</span><h3>' + esc(t(x)) + '</h3><p class="small muted">' + esc(t(x + 'd')) + '</p></div>').join('')}</div></section>
<section id="brand" aria-labelledby="abBr"><h2 id="abBr">${t('ab.brandT')}</h2><p class="muted" style="margin-top:8px;max-width:72ch">${t('ab.brandD')}</p>
<div class="brandgrid"><div class="bt" style="background:#F7F5EF;color:#0F3D2E">${B.horizontal({})}<span>${t('ab.brand1')}</span></div><div class="bt" style="background:#0F3D2E">${B.horizontal({ fg: '#F7F5EF', cutColor: '#0F3D2E', word: '#F7F5EF' })}<span style="color:#AFC4B7">${t('ab.brand2')}</span></div>
<div class="bt" style="background:#fff;color:#191C1A">${B.horizontal({ fg: '#191C1A', accent: '#191C1A', cutColor: '#fff', word: '#191C1A' })}<span>${t('ab.brand3')}</span></div><div class="bt" style="background:#EFECE3;color:#191C1A"><span class="row" style="gap:14px;align-items:flex-end">${[24, 40, 72].map(s => B.appIcon({}).replace('<svg', '<svg width="' + s + '" height="' + s + '"')).join('')}</span><span>${t('ab.brand4')}</span></div></div></section>
<section aria-labelledby="abC"><h2 id="abC">${t('ab.contactT')}</h2><p class="muted" style="margin-top:8px;max-width:70ch">${t('ab.contactD')}</p><div class="row" style="margin-top:14px;gap:10px"><a class="btn pri" href="#contact">${t('nav.contact')}</a><a class="btn" href="#faq">${t('nav.faq')}</a></div></section>
</div>`);
    if (param) { const el = document.getElementById(param); if (el) el.scrollIntoView(); }
  };

  /* ---------- Your NARX ---------- */
  R.account = function () {
    const mine = (S.queue || []).filter(q => q.user === 'you');
    N.view(`<div class="wrap page-head">${crumbs(t('nav.account'))}<h1 style="font-size:clamp(30px,4vw,44px)">${t('acc.title')}</h1><p class="muted" style="margin-top:10px;max-width:66ch">${t('acc2.lead')}</p></div>
<div class="wrap acc-grid" style="padding-bottom:72px">
<section class="card stack-m" aria-labelledby="a1"><h2 id="a1" class="h3">${t('acc2.prefs')}</h2>
  <div class="row between"><span>${t('acc2.lang')}</span><div class="seg" role="group" aria-label="${esc(t('acc2.lang'))}">${['en', 'ru', 'uz'].map(l => '<button type="button" data-lang2="' + l + '" aria-pressed="' + (S.lang === l) + '">' + l.toUpperCase() + '</button>').join('')}</div></div>
  ${N.demoOn() ? '<div class="row between"><span>' + t('acc2.area') + ': <b>' + esc(S.district ? N.dn(S.district) : t('hdr.allCity')) + '</b></span><button type="button" class="btn sm" id="accArea">' + t('acc2.change') + '</button></div>' : ''}</section>
<section class="card stack-m" aria-labelledby="a2"><h2 id="a2" class="h3">${t('acc2.lists')}</h2>
  <ul class="plain-list">${S.baskets.map(b => '<li class="row between"><span>' + esc(N.bname(b)) + '</span><span class="muted small">' + t('acc2.items', { n: b.items.length }) + '</span></li>').join('')}</ul>
  <a class="btn sm" href="#basket">${t('acc2.openBasket')}</a></section>
<section class="card stack-m" aria-labelledby="a6"><h2 id="a6" class="h3">${t('sync.title')}</h2><p><span class="cart-sync ${N.sync ? N.sync.state : 'local'}" data-sync>${esc(N.sync ? N.sync.label() : t('sync.local'))}</span></p><p class="muted small" data-sync-d>${esc(N.sync ? N.sync.desc() : t('sync.offD'))}</p></section>
<section class="card stack-m" aria-labelledby="a3"><h2 id="a3" class="h3">${t('acc2.reports')}</h2>
  ${mine.length ? '<ul class="plain-list">' + mine.slice(0, 8).map(q => '<li class="row between"><span>' + esc(N.P[q.p] ? N.pname(N.P[q.p]) : q.p) + (q.price ? ' · <b class="num">' + N.uzs(q.price) + '</b>' : '') + '</span><span class="chip plain">' + esc(t('acc2.st.' + q.state) !== 'acc2.st.' + q.state ? t('acc2.st.' + q.state) : q.state) + '</span></li>').join('') + '</ul>' : '<p class="muted small">' + t('acc2.noReports') + '</p>'}</section>
<section class="card stack-m" aria-labelledby="a4"><h2 id="a4" class="h3">${t('acc2.searches')}</h2>
  ${S.history.length ? '<div class="row" style="gap:6px">' + S.history.map(h => '<a class="pill" href="#compare" data-q="' + esc(h) + '">' + esc(h) + '</a>').join('') + '</div><button type="button" class="btn sm ghost" id="accClrS">' + t('acc2.clearSearches') + '</button>' : '<p class="muted small">' + t('acc2.noSearches') + '</p>'}</section>
<section class="card stack-m acc-wide" aria-labelledby="a5"><h2 id="a5" class="h3">${t('acc2.data')}</h2><p class="muted small">${t('acc2.dataD')}</p>
  <div class="row" style="gap:8px"><button type="button" class="btn" id="accExp">${t('acc2.export')}</button><button type="button" class="btn ghost danger" id="wipe">${t('acc.clear')}</button></div></section>
</div>`);
    document.querySelectorAll('[data-lang2]').forEach(b => b.addEventListener('click', () => N.setLang(b.dataset.lang2)));
    if (document.getElementById('accArea')) document.getElementById('accArea').addEventListener('click', () => document.getElementById('locBtn').click());
    const cs = document.getElementById('accClrS'); if (cs) cs.addEventListener('click', () => { S.history = []; N.save(); N.toast(t('acc2.cleared'), 'ok'); R.account(); });
    document.getElementById('accExp').addEventListener('click', () => {
      const keep = { exported: new Date().toISOString(), language: S.lang, area: S.district || null, shoppingLists: S.baskets, compare: S.compare, recentSearches: S.history, priceReports: mine };
      N.saveFile('narx-my-data.json', JSON.stringify(keep, null, 2));
    });
    document.getElementById('wipe').addEventListener('click', async () => {
      if (await N.confirm({ title: t('acc.clearT'), body: t('acc.clearD') + (N.sync && N.sync.state !== 'local' ? ' ' + t('sync.wipeNote') : ''), ok: t('acc.clearBtn'), danger: true })) { if (N.sync && N.sync.erase) await N.sync.erase(); try { localStorage.removeItem('narx.v1'); sessionStorage.clear(); indexedDB.deleteDatabase('narx-photos'); } catch (e) { } location.hash = 'home'; location.reload(); }
    });
  };

  /* ---------- FAQ ---------- */
  R.faq = function () {
    const i = LI();
    N.view(`<div class="wrap page-head">${crumbs(t('nav.faq'))}<h1 style="font-size:clamp(30px,4vw,44px)">${t('faq.title')}</h1><p class="muted" style="margin-top:10px;max-width:66ch">${t('faq.lead')}</p></div>
<div class="wrap faq" style="padding-bottom:72px">${C.FAQ.filter(f => f.id !== 'assistant').map(f => '<details class="qa" id="faq-' + f.id + '"><summary><h2>' + esc(f.q[i]) + '</h2></summary><p>' + esc(f.a[i]).replace(esc(C.email), '<a href="mailto:' + C.email + '">' + C.email + '</a>') + '</p></details>').join('')}
<div class="card faq-more"><div><h2 class="h3">${t('faq.more')}</h2><p class="muted small">${t('faq.moreD')}</p></div><div class="row" style="gap:8px"><button type="button" class="btn pri" data-ask="">${t('nav.ask')}</button><a class="btn" href="#contact">${t('nav.contact')}</a></div></div></div>`);
    N.setLd({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: S.lang, mainEntity: C.FAQ.map(f => ({ '@type': 'Question', name: f.q[i], acceptedAnswer: { '@type': 'Answer', text: f.a[i] } })) });
  };

  /* ---------- Contact ---------- */
  R.contact = function () {
    const topics = ['ct2.t1', 'ct2.t2', 'ct2.t3', 'ct2.t4', 'ct2.t5'];
    N.view(`<div class="wrap page-head">${crumbs(t('nav.contact'))}<h1 style="font-size:clamp(30px,4vw,44px)">${t('ct2.title')}</h1><p class="muted" style="margin-top:10px;max-width:62ch">${t('ct2.lead')}</p></div>
<div class="wrap ct-grid" style="padding-bottom:72px">
<section class="card stack-m" aria-labelledby="c1"><h2 id="c1" class="h3">${t('ct2.email')}</h2>
  <p class="ct-mail">${MAIL_SVG}<a href="mailto:${C.email}">${C.email}</a></p><p class="small muted">${t('ct2.who')} · ${t('ct2.city')}</p>
  <div class="row" style="gap:8px"><button type="button" class="btn" id="ctCopy">${t('ct2.copy')}</button><a class="btn ghost" href="mailto:${C.email}">${t('ct2.open')}</a></div>
  <p class="small muted">${t('ct2.channels')}</p>
  <div class="notice"><span>${t('ct2.ask')} <button type="button" class="lnk" data-ask="">${t('nav.ask')}</button></span></div></section>
<section class="card" aria-labelledby="c2"><h2 id="c2" class="h3">${t('ct2.formT')}</h2><p class="small muted" style="margin-top:6px">${t('ct2.formD')}</p>
  <form id="ctF" class="stack-m" style="margin-top:14px" novalidate>
    <label class="f"><span>${t('ct2.name')}</span><input id="ctN" type="text" maxlength="80" autocomplete="name"></label>
    <label class="f"><span>${t('ct2.topic')}</span><select id="ctT">${topics.map(k => '<option value="' + k + '">' + esc(t(k)) + '</option>').join('')}</select></label>
    <label class="f"><span>${t('ct2.msg')} *</span><textarea id="ctM" maxlength="2000" required aria-describedby="ctE"></textarea></label>
    <div class="err" id="ctE" role="alert"></div>
    <div class="row" style="gap:8px"><button type="submit" class="btn pri">${t('ct2.copyMsg')}</button><a class="btn" id="ctMail" href="mailto:${C.email}">${t('ct2.mail')}</a></div>
  </form></section></div>`);
    const f = document.getElementById('ctF'), m = document.getElementById('ctM'), err = document.getElementById('ctE'), mail = document.getElementById('ctMail');
    const compose = () => { const topic = t(document.getElementById('ctT').value), name = document.getElementById('ctN').value.trim(); return { subject: t('ct2.subject', { t: topic }), body: m.value.trim() + (name ? '\n\n— ' + name : '') }; };
    const sync = () => { const c = compose(); mail.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(c.subject) + '&body=' + encodeURIComponent(c.body); };
    f.addEventListener('input', sync); f.addEventListener('change', sync); sync();
    const valid = () => { if (m.value.trim().length < 10) { err.textContent = t('ct2.need'); m.setAttribute('aria-invalid', 'true'); m.focus(); return false; } err.textContent = ''; m.removeAttribute('aria-invalid'); return true; };
    f.addEventListener('submit', e => { e.preventDefault(); if (!valid()) return; const c = compose(); N.copy(C.email + '\n' + c.subject + '\n\n' + c.body, t('ct2.copied')); });
    mail.addEventListener('click', e => { if (!valid()) e.preventDefault(); });
    document.getElementById('ctCopy').addEventListener('click', () => N.copy(C.email, t('founder.copied')));
  };
})();
