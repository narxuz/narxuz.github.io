/* NARX consumer pages: home, compare, categories, product, stores, basket. Every string goes through N.t(). */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, t = N.t, esc = N.esc;
  const R = N.routes = N.routes || {};
  N.q = ''; try { N.q = sessionStorage.getItem('narx.q') || ''; } catch (e) { }
  N.setQ = q => { N.q = q; try { sessionStorage.setItem('narx.q', q); } catch (e) { } };
  const app = () => document.getElementById('app');
  // in Russian headlines a short preposition never hangs at the end of a line: it stays with the word after it
  const SHORT = /(^|[\s«(])(в|во|на|и|с|со|к|о|об|у|от|до|из|за|по|для|не|без|а)\s(?=\S)/giu;
  const bind = el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (SHORT.test(n.data)) { SHORT.lastIndex = 0; n.data = n.data.replace(SHORT, '$1$2\u00a0'); } };
  /* A long page comes in parts, divided by <!--later-->: the first part, which fills the screen, stands at once, the others follow between the next frames.
     N.later(f) – f runs when the whole page stands; N.trickle – a long grid grows the same way; N.finish() – everything now (going back to a place, a link to a part, printing).
     N.whole – the page that is being built must stand at once. */
  let queue = null, turn = 0; const soon = f => { let ran = false; const g = () => { if (!ran) { ran = true; f(); } }; if (document.hidden) setTimeout(g, 0); else { requestAnimationFrame(() => setTimeout(g, 0)); setTimeout(g, 120); } };
  const heads = () => { if (S.lang === 'ru') app().querySelectorAll('h1,h2').forEach(bind); };
  function work(id) { // one piece at a time; not while the basket of the opening screen is being pulled
    if (!queue || id !== turn) return; const O = window.NARX_OPEN; if (O && O.busy()) { setTimeout(() => work(id), 90); return; }
    const f = queue.shift(); if (f) f(); if (queue && queue.length) soon(() => work(id)); else queue = null;
  }
  const put = f => { if (N.whole) { f(); return; } if (queue) { queue.push(f); return; } queue = [f]; const id = ++turn; soon(() => work(id)); };
  N.later = f => { if (queue) queue.push(f); else f(); };
  N.finish = () => { while (queue && queue.length) queue.shift()(); queue = null; };
  N.trickle = (host, list, make, step) => { const run = host._run = (host._run || 0) + 1; for (let i = 0; i < list.length; i += step) put(() => { if (host.isConnected && host._run === run) host.insertAdjacentHTML('beforeend', make(list.slice(i, i + step))); }); };
  addEventListener('beforeprint', () => N.finish());
  /* While the opening screen is shown, what stands behind it is finished piece by piece: N.inTurn([f, f…]) runs one thing between two frames (straight away when there is no opening);
     N.settled(f) – f runs when nothing is left to do. */
  let turns = 0;
  N.inTurn = list => { const O = window.NARX_OPEN; if (!(O && O.active)) { list.forEach(f => f()); return; } turns++; const go = () => { if (O.busy()) { setTimeout(go, 90); return; } const f = list.shift(); if (f) f(); if (list.length) soon(go); else turns--; }; soon(go); };
  N.settled = f => { const look = () => { if (queue || turns) setTimeout(look, 40); else f(); }; look(); };
  N.view = function (html, keep) {
    N.clearCharts(); queue = null; turn++; const parts = html.split('<!--later-->'); const all = N.whole || (keep && keep !== 'parts'); app().innerHTML = all ? parts.join('') : parts[0]; heads(); if (!keep) window.scrollTo(0, 0);
    if (!all) parts.slice(1).forEach(x => put(() => { app().insertAdjacentHTML('beforeend', x); heads(); }));
  };
  const SEARCH_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  const DISTRICTS = window.NARX_DATA.DISTRICTS;
  const distOpts = sel => '<option value="">' + t('hdr.allCity') + '</option>' + DISTRICTS.map(x => '<option value="' + esc(x) + '"' + (x === sel ? ' selected' : '') + '>' + esc(N.dn(x)) + '</option>').join('');

  /* ---------- search box with suggestions ---------- */
  N.searchBoxHtml = function (id, value, big) {
    return '<form class="sbox' + (big ? ' big' : '') + '" role="search"><label class="sr" for="' + id + '">' + t('search.label') + '</label>' + SEARCH_SVG +
      '<input id="' + id + '" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="' + id + '-l" aria-autocomplete="list" placeholder="' + esc(t('search.ph')) + '" value="' + esc(value || '') + '">' +
      '<button class="btn ' + (big ? 'lime' : 'pri') + '" type="submit">' + t('search.btn') + '</button><div class="sugg" id="' + id + '-l" role="listbox" hidden></div></form>';
  };
  N.bindSearch = function (input, opts) {
    opts = opts || {};
    const list = opts.list || document.getElementById(input.id + '-l');
    let items = [], sel = -1;
    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); sel = -1; };
    const opt = (i, inner, cls) => '<div class="opt' + (cls ? ' ' + cls : '') + '" role="option" aria-selected="false" id="' + input.id + '-o' + i + '" data-i="' + i + '">' + inner + '</div>';
    const render = () => {
      const q = input.value.trim(); let h = ''; items = [];
      if (!q) {
        if (opts.pickOnly) { close(); return; }
        const rec = S.history.slice(0, 5);
        if (rec.length) { h += '<div class="h">' + t('c.recent') + '</div>'; rec.forEach(r => { items.push({ q: r }); h += opt(items.length - 1, '<span class="t">' + esc(r) + '</span>', 'q'); }); }
        h += '<div class="h">' + t('c.popular') + '</div>';
        N.popular().forEach(r => { items.push({ q: r }); h += opt(items.length - 1, '<span class="t">' + esc(r) + '</span>', 'q'); });
      } else {
        // first the kinds of goods the letters can become, then the goods themselves
        const kinds = opts.pickOnly ? [] : N.searchKinds(q).slice(0, 3), seen = new Set(), near = N.searchLoose(q), ps = near.list.slice(0, 20).filter(p => { const k = N.pname(p).toLowerCase() + '|' + N.pack(p); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 7 - Math.min(2, kinds.length));
        const cs = opts.pickOnly || kinds.length > 1 ? [] : N.searchCats(q).slice(0, 2);
        kinds.forEach(k => { items.push({ q: k.label }); h += opt(items.length - 1, '<span class="sg-k">' + SEARCH_SVG + '</span><div class="t">' + esc(k.label) + '</div><div class="pr"><span class="m">' + N.pl(k.n, 'w.product') + '</span></div>', 'k'); });
        if (near.used) h += '<div class="h">' + t('cp.near', { q: esc(near.used) }) + '</div>';
        ps.forEach(p => {
          const st = N.stats(p.id); items.push({ p });
          h += opt(items.length - 1, '<span class="bk-i sg-i">' + N.pic(p) + '</span><div><div class="t">' + esc(N.cardName(p)) + '</div><div class="m"><span>' + esc(N.pack(p)) + '</span>' + (st.count && p.real ? N.rmark(st.best.s.ret) : '') + '</div></div>' +
            '<div class="pr">' + (st.count ? '<b class="num' + (st.chains && st.chains.length > 1 && st.diff > 0 ? ' low' : '') + '">' + N.fmt(st.min) + '</b>' : '<span class="m">' + t('search.noPrice') + '</span>') + '</div>' +
            (opts.pickOnly ? '' : '<span class="opt-add" aria-hidden="true" data-sadd="' + (items.length - 1) + '" title="' + esc(t('c.add') + ': ' + N.pname(p)) + '">+</span>'));
        });
        cs.forEach(c => { items.push({ c }); h += opt(items.length - 1, '<span class="sg-k">' + SEARCH_SVG + '</span><div class="t">' + esc(N.cname(c.id)) + '</div><div class="pr"><span class="m">' + esc(t('search.cat', { c: N.cname(c.parent) })) + '</span></div>', 'k'); });
        const dym = !items.length && N.didYouMean(q);
        if (!items.length) h = '<div class="h">' + t('c.noResults') + (dym ? ' — ' + t('search.try', { q: esc(dym) }) : '') + '</div>';
        else if (!opts.pickOnly) { items.push({ q }); h += opt(items.length - 1, '<div class="t">' + t('search.all', { q: esc(q) }) + '</div>', 'all') + (ps.length ? '<div class="h sg-h">' + t('cart.shiftHint') + '</div>' : ''); }
      }
      list.innerHTML = h; list.hidden = false; input.setAttribute('aria-expanded', 'true'); sel = -1; fit();
    };
    // on a phone the list is as tall as the place left between the field and the keyboard (or the bottom menu)
    const narrow = () => matchMedia('(max-width:700px)').matches;
    function fit() {
      if (list.hidden || !narrow()) { list.style.maxHeight = ''; return; }
      const vv = window.visualViewport, h = vv ? vv.height : innerHeight, top = list.getBoundingClientRect().top - (vv ? vv.offsetTop : 0); list.style.maxHeight = Math.max(210, Math.round(h - top - (h > innerHeight - 110 ? 84 : 10))) + 'px';
    }
    // and the field moves up under the header, so there is place for it
    const lift = () => { const f = input.closest('.sbox'); if (!f || !narrow() || list.classList.contains('stay')) return; const d = f.getBoundingClientRect().top - 72; if (d > 40) { window.scrollBy(0, d); setTimeout(fit, 60); } };
    if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (input.isConnected && document.activeElement === input) fit(); });
    const choose = i => {
      const it = items[i]; if (!it) return;
      close();
      if (it.p) { if (opts.onPick) { opts.onPick(it.p); input.value = ''; } else { N.remember(input.value || N.pname(it.p)); location.hash = 'p-' + it.p.id; } }
      else if (it.c) location.hash = 'cat-' + it.c.id;
      else { input.value = it.q; submit(); }
    };
    const submit = () => {
      const q = input.value.trim(); close();
      if (opts.pickOnly) { const r = N.search(q, 1); if (r[0] && opts.onPick) { opts.onPick(r[0]); input.value = ''; } return; }
      N.remember(q); N.setQ(q);
      if (location.hash === '#compare') N.routes.compare(); else location.hash = 'compare';
    };
    input.addEventListener('input', () => { render(); lift(); }); input.addEventListener('focus', render);
    input.addEventListener('keydown', e => {
      if (list.hidden && e.key === 'ArrowDown') render();
      const o2 = list.querySelectorAll('.opt');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!o2.length) return;
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + o2.length) % o2.length;
        o2.forEach((o, i) => o.setAttribute('aria-selected', i === sel ? 'true' : 'false'));
        input.setAttribute('aria-activedescendant', o2[sel].id); o2[sel].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const hi = sel >= 0 ? items[+o2[sel].dataset.i] : null;
        if (e.shiftKey && hi && hi.p && !opts.pickOnly) { N.addToBasket(hi.p.id, 1, { from: input }); return; }
        if (sel >= 0) choose(+o2[sel].dataset.i); else submit();
      }
      else if (e.key === 'Escape') close();
    });
    list.addEventListener('mousedown', e => {
      const ad = e.target.closest('[data-sadd]'); if (ad) { e.preventDefault(); const it = items[+ad.dataset.sadd]; if (it && it.p) { close(); N.addToBasket(it.p.id, 1, { from: ad.closest('.opt') ? input : ad }); } return; }
      const o = e.target.closest('.opt'); if (o) { e.preventDefault(); choose(+o.dataset.i); }
    });
    input.addEventListener('blur', () => setTimeout(close, 140));
    const form = input.closest('form'); if (form) form.addEventListener('submit', e => { e.preventDefault(); submit(); });
  };

  /* ---------- PRODUCT PAGE ---------- */
  const PS = { sort: 'price', period: 0 };
  R.product = function (id) {
    const p = N.P[id] || (S.merged[id] && N.P[S.merged[id]]);
    if (!p) return R.notFound();
    if (p.real) return N.realProduct(p);
    const st = N.stats(p.id), u = N.unitInfo(p), rows = st.all.slice();
    const near = s => (S.district ? (s.district === S.district ? 0 : 1) : 0);
    const sorters = {
      price: (a, b) => (a.fresh === 'outdated') - (b.fresh === 'outdated') || a.price - b.price,
      unit: (a, b) => (a.fresh === 'outdated') - (b.fresh === 'outdated') || a.unit - b.unit,
      near: (a, b) => near(a.s) - near(b.s) || a.s.district.localeCompare(b.s.district) || a.price - b.price,
      recent: (a, b) => b.o.t - a.o.t
    };
    rows.sort(sorters[PS.sort]);
    const fam = N.products.filter(x => x.fam === p.fam && x.id !== p.id);
    const groups = [
      [t('pp.sizes'), t('pp.sizesD'), fam.filter(x => x.brand === p.brand && x.variant === p.variant)],
      [t('pp.quality'), t('pp.qualityD'), fam.filter(x => x.brand === p.brand && x.variant !== p.variant)],
      [t('pp.similar'), t('pp.similarD'), fam.filter(x => x.brand !== p.brand)]
    ].filter(g => g[2].length);
    const periods = [[7, 'pp.p7'], [30, 'pp.p30'], [90, 'pp.p90'], [365, 'pp.p365']].map(([d, l]) => ({ d, l: t(l), h: N.history(p.id, d) }));
    if (!PS.period || PS._id !== id || !periods.find(x => x.d === PS.period && x.h.enough)) { const e = periods.filter(x => x.h.enough); PS.period = e.length ? (e.find(x => x.d === 90) || e[e.length - 1]).d : 0; }
    const per = periods.find(x => x.d === PS.period);
    const hasBazaar = rows.some(r => r.s.ret.type === 'bazaar'), hasEst = rows.some(r => r.o.est);
    const html = `<style>.phead{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:24px;align-items:start}.phead .acts{display:flex;flex-direction:column;gap:8px;min-width:200px}
.phead .hero-img{width:148px;height:148px;border-radius:24px;background:radial-gradient(circle at 50% 35%,var(--surface),var(--sunk) 75%);border:1px solid var(--line);display:grid;place-items:center}
@media(max-width:760px){.phead{grid-template-columns:auto minmax(0,1fr)}.phead .hero-img{width:96px;height:96px;border-radius:18px}.phead .acts{grid-column:1/-1;flex-direction:row;flex-wrap:wrap}.phead .acts .btn{flex:1}}
.facts{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:14px;color:var(--muted);margin-top:12px}.facts b{color:var(--ink)}
.kpi .best-store{font-size:13px;color:var(--muted);font-weight:650}
.alt{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);text-decoration:none}.alt:last-child{border:0}</style>
<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / <a href="#cat-${esc(N.topCat(p.cat))}">${esc(N.cname(N.topCat(p.cat)))}</a> / <a href="#cat-${esc(p.cat)}">${esc(N.cname(p.cat))}</a> / ${esc(N.pname(p))}</div>
<div class="phead"><div class="hero-img">${S.images[p.id] ? N.icon(p, 120) : window.NARX_ART.svg(p, 128)}</div><div><h1 style="font-size:clamp(28px,3.6vw,44px)">${esc(N.pname(p))}, ${esc(N.pack(p))}</h1>
<div class="facts"><span>${t('pp.brand')} <b>${esc(N.brand(p))}</b></span><span>${t('pp.category')} <b>${esc(N.cname(p.cat))}</b></span><span>${t('pp.package')} <b>${esc(N.pack(p))}</b></span><span>${t('pp.variant')} <b>${esc(N.vname(p.variant))}</b></span><span>${t('c.unitPrice')} <b>${t('pp.perU', { d: '', u: esc(u.label) }).trim()}</b></span><span>${t('pp.barcode')} <b>${p.barcode ? esc(p.barcode) : t('pp.notRecorded')}</b></span></div>
<p class="muted" style="margin-top:12px;max-width:72ch">${esc(N.desc(p))}</p></div>
<div class="acts"><button class="btn pri" data-add="${esc(p.id)}">${t('c.add')}</button>${N.cmpBtn(p, true)}<button class="btn" id="repBtn">${t('c.report')}</button><button class="btn ghost" data-ask="${esc(N.pname(p))}">${t('nav.ask')}</button></div></div></div>

<div class="wrap stack-l" style="padding:20px max(4vw,16px) 72px">
<div class="kpi">
  <div><span>${t('pp.cheapest')}</span><b class="num"><span class="lime">${N.uzs(st.min)}</span></b><span class="best-store">${st.best ? esc(t('pp.at', { s: N.rname(st.best.s.ret) })) + ' · ' + N.uzs(N.unitPrice(p, st.min)) + ' / ' + esc(u.label) : t('c.noRecent')}</span></div>
  <div><span>${t('c.highest')}</span><b class="num">${N.uzs(st.max)}</b><span class="num">${st.count ? N.uzs(N.unitPrice(p, st.max)) + ' / ' + esc(u.label) : '—'}</span></div>
  <div><span>${t('c.average')}</span><b class="num">${st.count >= 3 ? N.uzs(st.avg) : '—'}</b><span>${st.count >= 3 ? t('pp.avgN', { n: st.count }) : t('pp.needMore')}</span></div>
  <div><span>${t('c.diff')}</span><b class="num">${st.count ? N.uzs(st.diff) : '—'}</b><span>${st.count ? t('pp.aboveLowest', { p: st.diffPct.toFixed(0) }) : '—'}</span></div>
  <div><span>${t('pp.lastUpdated')}</span><b style="font-size:18px">${st.latest ? esc(N.ago(st.latest)) : '—'}</b><span>${st.outdated ? t('c.outdatedN', { n: st.outdated }) : t('pp.allFresh')}</span></div>
</div>
${N.noticeHtml()}

<section aria-labelledby="offT"><div class="row between"><h2 id="offT" style="font-size:24px">${t('pp.offersT', { n: rows.length })}</h2>
<div class="seg" role="group" aria-label="${esc(t('cp.sort'))}">${[['price', t('pp.sortTotal')], ['unit', t('pp.sortUnit')], ['near', S.district ? t('pp.sortNear', { d: N.dn(S.district) }) : t('pp.sortDistrict')], ['recent', t('pp.sortRecent')]].map(([k, l]) => '<button data-sort="' + k + '" aria-pressed="' + (PS.sort === k) + '">' + esc(l) + '</button>').join('')}</div></div>
${PS.sort === 'near' ? '<p class="tiny muted" style="margin-top:8px">' + (S.district ? t('pp.nearIn', { d: esc(N.dn(S.district)) }) : t('pp.nearAll')) + ' ' + t('pp.noDist') + '</p>' : ''}
${rows.length ? `<div class="tbl" style="margin-top:14px"><table class="stack"><thead><tr><th>${t('c.store')}</th><th class="r">${t('c.price')}</th><th class="r">${t('c.unitPrice')}</th><th>${t('c.district')}</th><th>${t('c.updatedCol')}</th><th>${t('c.statusSource')}</th><th></th></tr></thead><tbody>
${rows.map((r, i) => { const low = r.fresh !== 'outdated' && r.price === st.min, promo = r.o.promo && st.med && r.price < st.med, bz = r.s.ret.type === 'bazaar' ? N.range30(p.id, r.s.id) : null; return `<tr class="${low ? 'best' : ''} ${r.fresh === 'outdated' ? 'old' : ''} reveal" style="animation-delay:${Math.min(i, 8) * 0.03}s">
<td><b>${esc(N.rname(r.s.ret))}</b><br><span class="tiny muted">${esc(N.typeName(r.s.ret.type))} · ${esc(N.branch(r.s))}</span></td>
<td class="r num"><b>${N.uzs(r.price)}</b>${low ? '<br><span class="chip low">' + t('c.lowestListed') + '</span>' : ''}${promo ? '<br><span class="chip promo">' + t('s.promo', { p: Math.round((1 - r.price / st.med) * 100) }) + '</span>' : ''}${bz && bz.n > 1 && bz.hi > bz.lo ? '<br><span class="tiny muted">' + t('bz.range', { a: N.fmt(bz.lo), b: N.fmt(bz.hi) }) + '</span>' : ''}</td>
<td class="r num">${N.uzs(r.unit)} <span class="tiny muted">/ ${esc(u.label)}</span></td>
<td>${esc(N.dn(r.s.district))}${S.district === r.s.district ? ' <span class="chip verified plain">' + t('s.yourArea') + '</span>' : ''}</td>
<td>${N.freshChip(r.o.t)}${r.fresh === 'outdated' ? '<br><span class="tiny" style="color:var(--bad)">' + t('s.notChecked') + '</span>' : ''}</td>
<td>${N.prov(r.o)}<br><span class="tiny muted">${r.o.src === 'retailer' || (r.o.src === 'community' && !r.o.est) ? '' : esc(N.srcName(r.o.src)) + ' · '}${N.pl(r.n, 'w.obs')}</span>${r.s.ret.type === 'bazaar' ? '<br><span class="tiny" style="color:var(--warn)">' + t('bz.bargain') + '</span>' : ''}</td>
<td><div class="row" style="gap:6px;flex-wrap:nowrap">${r.fresh !== 'outdated' ? '<button class="btn sm addc" data-add="' + esc(p.id) + '" data-store="' + esc(r.s.id) + '" aria-label="' + esc(t('cart.addFrom', { s: N.rname(r.s.ret) + ' · ' + N.branch(r.s) }) + ': ' + N.pname(p)) + '">' + t('cart.addFromShort') + '</button>' : ''}<button class="btn sm ghost" data-flag="${esc(r.s.id)}" aria-label="${esc(t('rp.titleWrong') + ': ' + N.rname(r.s.ret))}">${t('c.reportShort')}</button></div></td></tr>`; }).join('')}
</tbody></table></div>` : '<div class="empty card"><h3>' + t('pp.noPrices') + '</h3><p>' + t('pp.beFirst') + '</p></div>'}
<p class="tiny muted" style="margin-top:10px">${t('pp.sources', { s: esc(st.sources.map(N.srcName).join(', ') || '—') })}${hasBazaar ? ' ' + t('pp.bazaarRange') : ''}${hasEst ? ' ' + t('bz.estNote') : ''}</p>
</section>

<section aria-labelledby="histT" class="card"><div class="row between"><div><h2 id="histT" style="font-size:22px">${t('pp.histT')}</h2><p class="tiny muted" style="margin-top:4px">${t('pp.histSub')} ${N.demoTag()}</p></div>
<div class="seg" role="group" aria-label="${esc(t('ins.period'))}">${periods.map(x => '<button data-per="' + x.d + '" aria-pressed="' + (PS.period === x.d) + '"' + (x.h.enough ? '' : ' disabled title="' + esc(t('pp.notEnough')) + '"') + '>' + x.l + '</button>').join('')}</div></div>
${per ? `<div class="kpi" style="margin:16px 0"><div><span>${t('pp.avgObs')}</span><b class="num">${N.uzs(per.h.avg)}</b></div><div><span>${t('pp.hiObs')}</span><b class="num">${N.uzs(per.h.hi)}</b></div><div><span>${t('pp.loObs')}</span><b class="num g">${N.uzs(per.h.lo)}</b></div><div><span>${t('pp.nObs')}</span><b>${per.h.n}</b></div></div><div class="fig" id="histFig"></div>`
        : '<div class="empty"><h3>' + t('pp.histNone') + '</h3><p>' + t('pp.histNoneD', { d: isFinite(periods[0].h.first) ? esc(N.date(periods[0].h.first)) : '—' }) + '</p></div>'}
</section>

<section aria-labelledby="matchT"><h2 id="matchT" style="font-size:24px">${t('pp.matchT')}</h2>
<p class="muted small" style="margin-top:6px;max-width:78ch">${t('pp.matchD', { u: esc(u.label) })}</p>
<div class="grid3" style="margin-top:14px">${groups.length ? groups.map(([title, sub, list]) => '<div class="card"><h4>' + esc(title) + '</h4><p class="tiny muted" style="margin:4px 0 8px">' + esc(sub) + '</p>' + list.map(x => {
          const s2 = N.stats(x.id), ux = N.unitInfo(x).label, d = st.count && s2.count && ux === u.label ? (s2.minUnit / st.minUnit - 1) * 100 : null;
          return '<div class="alt-w"><a class="alt" href="#p-' + esc(x.id) + '">' + N.icon(x, 44) + '<span style="flex:1"><b class="small">' + esc(N.pname(x) + ', ' + N.pack(x)) + '</b><br><span class="tiny muted">' + esc(N.brand(x) + ' · ' + N.vname(x.variant)) + '</span></span><span class="tiny num" style="text-align:right">' + (s2.count ? N.uzs(s2.minUnit) + ' / ' + esc(ux) + (d != null ? '<br><b style="color:' + (d < 0 ? 'var(--green)' : 'var(--muted)') + '">' + t('pp.perU', { d: N.pct(d), u: esc(ux) }) + '</b>' : '') : t('search.noPrice')) + '</span></a><button class="btn sm icon" data-add="' + esc(x.id) + '" aria-label="' + esc(t('c.add') + ': ' + N.pname(x)) + '" title="' + esc(t('c.add')) + '">+</button></div>';
        }).join('') + '</div>').join('') : '<div class="card"><p class="muted small">' + t('pp.noAlt') + '</p></div>'}</div>
</section></div>`;
    N.view(html, PS._id === id);
    PS._id = id;
    N.setLd({ '@context': 'https://schema.org', '@type': 'Product', name: p.name + ', ' + N.packEn(p), brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined, category: N.C[p.cat] ? N.C[p.cat].name : undefined, description: window.NARX_DATA.DESCRIPTIONS[p.fam] || '', image: 'brand/og-image.png' });
    document.title = N.pname(p) + ', ' + N.pack(p) + ' — NARX';
    N.setMeta(N.pname(p) + ' ' + N.pack(p) + ' · ' + t('pp.offersT', { n: st.count }) + ' · ' + t('demo.tag'));
    app().querySelectorAll('[data-sort]').forEach(b => b.addEventListener('click', () => { PS.sort = b.dataset.sort; R.product(id); }));
    app().querySelectorAll('[data-per]').forEach(b => b.addEventListener('click', () => { PS.period = +b.dataset.per; R.product(id); }));
    if (per) N.lineChart(document.getElementById('histFig'), { label: t('pp.histT') + ': ' + N.pname(p), series: [{ pts: per.h.series.map(x => ({ t: x.t, v: x.med, n: x.n, lo: x.lo, hi: x.hi })), color: 'var(--green)', w: 2.6 }], band: per.h.series.map(x => ({ t: x.t, lo: x.lo, hi: x.hi })), tipFmt: x => t('chart.median', { p: N.uzs(x.v) }) + ' · ' + t('chart.range', { a: N.fmt(x.lo), b: N.fmt(x.hi) }) + ' · ' + N.pl(x.n, 'w.obs') });
    document.getElementById('repBtn').addEventListener('click', () => N.reportPrice(p.id));
    app().querySelectorAll('[data-flag]').forEach(b => b.addEventListener('click', () => N.reportPrice(p.id, b.dataset.flag, true)));
  };
  N.reportPrice = function (pid, sid, incorrect) {
    const p = N.P[pid], stores = N.stores.filter(s => N.usable(s));
    const box = N.modal('<h3 id="modalTitle">' + (incorrect ? t('rp.titleWrong') : t('rp.title')) + '</h3><p class="small muted" style="margin:6px 0 16px"><b>' + esc(N.cardName(p) + ', ' + N.pack(p)) + '.</b> ' + t('rp.intro') + '</p>' +
      '<form id="repF" class="stack-m" novalidate>' + (incorrect ? '<label class="f"><span>' + t('rp.what') + '</span><select id="rReason"><option value="price">' + t('rp.r1') + '</option><option value="stock">' + t('rp.r2') + '</option><option value="wrong">' + t('rp.r3') + '</option><option value="closed">' + t('rp.r4') + '</option></select></label>' : '') +
      '<label class="f"><span>' + t('c.store') + '</span><select id="rStore">' + stores.map(s => '<option value="' + s.id + '"' + (s.id === sid ? ' selected' : '') + '>' + esc(N.sname(s) + (s.district ? ' — ' + N.dn(s.district) : '')) + '</option>').join('') + '</select></label>' +
      '<label class="f" id="rPriceL"><span>' + t('rp.price') + '</span><input id="rPrice" type="number" inputmode="numeric" min="1" step="100" placeholder="14500"></label><div class="err" id="rErr" role="alert"></div>' +
      '<label class="f"><span>' + t('rp.note') + '</span><textarea id="rNote" placeholder="' + esc(t('rp.notePh')) + '" maxlength="500"></textarea></label>' +
      '<div class="row end"><button type="button" class="btn" data-close>' + t('c.cancel') + '</button><button class="btn pri">' + t('rp.submit') + '</button></div></form>');
    const reasonSel = box.querySelector('#rReason');
    const sync = () => { box.querySelector('#rPriceL').hidden = !!reasonSel && reasonSel.value !== 'price'; };
    if (reasonSel) reasonSel.addEventListener('change', sync); sync();
    box.querySelector('#repF').addEventListener('submit', e => {
      e.preventDefault();
      const reason = reasonSel ? reasonSel.value : 'price', price = +box.querySelector('#rPrice').value, s = box.querySelector('#rStore').value, err = box.querySelector('#rErr');
      if (reason === 'price') {
        if (!price || price <= 0 || !isFinite(price)) { err.textContent = t('rp.errPrice'); return; }
        if (price > 5e7) { err.textContent = t('rp.errHigh'); return; }
      }
      const med = N.stats(pid).med, reasonTxt = reasonSel ? reasonSel.options[reasonSel.selectedIndex].text : '';
      S.queue.unshift({ id: N.uid('sub'), user: 'you', p: pid, s, price: reason === 'price' ? price : null, reason, t: Date.now(), note: [reasonTxt, box.querySelector('#rNote').value.trim()].filter(Boolean).join(' — '), state: 'pending' });
      N.save(); N.closeModal();
      N.toast(med && reason === 'price' && Math.abs(price / med - 1) > 0.5 ? t('rp.okWarn') : t('rp.ok'), 'ok');
    });
  };

  /* ---------- STORES ---------- */
  const SF = { type: '', product: '' };
  R.stores = function () {
    const d = S.district;
    const stores = N.stores.filter(s => !s.real && N.usable(s) && (!SF.type || s.ret.type === SF.type)).sort((a, b) => ((d && a.district !== d) - (d && b.district !== d)) || a.district.localeCompare(b.district));
    const prod = SF.product ? N.P[SF.product] : null;
    const staples = ['milk-toza-1l', 'eggs-c1-10', 'rice-devzira-1kg', 'oil-sunflower-1l', 'potatoes-1kg', 'bread-non'];
    let finder = '';
    if (prod) {
      const offers = N.offers(prod.id).filter(o => !SF.type || o.s.ret.type === SF.type).sort((a, b) => ((d && a.s.district !== d) - (d && b.s.district !== d)) || (a.fresh === 'outdated') - (b.fresh === 'outdated') || a.price - b.price);
      finder = '<div class="tbl" style="margin-top:14px"><table class="stack"><thead><tr><th>' + t('c.store') + '</th><th>' + t('c.district') + '</th><th class="r">' + t('c.price') + '</th><th class="r">' + t('c.unitPrice') + '</th><th>' + t('c.updatedCol') + '</th></tr></thead><tbody>' +
        (offers.length ? offers.map(o => '<tr class="' + (o.fresh === 'outdated' ? 'old' : '') + '"><td><b>' + esc(N.rname(o.s.ret)) + '</b><br><span class="tiny muted">' + esc(N.branch(o.s)) + '</span></td><td>' + esc(N.where(o.s)) + (d && d === o.s.district ? ' <span class="chip verified plain">' + t('s.yourArea') + '</span>' : '') + '</td><td class="r num"><b>' + N.uzs(o.price) + '</b></td><td class="r num">' + (isFinite(o.unit) ? N.uzs(o.unit) + ' / ' + esc(N.unitInfo(prod).label) : '—') + '</td><td>' + N.freshChip(o.o.t, o.o) + '</td></tr>').join('') : '<tr><td colspan="5" class="muted">' + t('st.noOne') + '</td></tr>') + '</tbody></table></div>';
    }
    const html = `<style>.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}.scard{display:flex;flex-direction:column;gap:10px}
.mapph{border:1.5px dashed var(--line);border-radius:10px;padding:10px;font-size:13px;color:var(--muted);display:flex;gap:8px;align-items:center}</style>
<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / ${t('nav.stores')}</div><h1 style="font-size:clamp(30px,4vw,44px)">${d ? t('st.title', { d: esc(N.dn(d)) }) : t('st.titleMe')}</h1>
<p class="muted" style="margin-top:8px;max-width:72ch">${t('st.introReal', { r: N.retailers.filter(r => r.real && !r.noData).length })} ${t('st.intro', { n: stores.length, d: new Set(stores.map(s => s.district)).size })}</p>
<div class="grid3" style="margin-top:18px">
<label class="f"><span>${t('st.area')}</span><select id="sfD">${distOpts(d)}</select></label>
<label class="f"><span>${t('cp.type')}</span><select id="sfT"><option value="">${t('cp.allTypes')}</option>${['chain', 'independent', 'bazaar'].map(ty => '<option value="' + ty + '"' + (SF.type === ty ? ' selected' : '') + '>' + t('tys.' + ty) + '</option>').join('')}</select></label>
<label class="f"><span>${t('st.find')}</span><select id="sfP"><option value="">${t('st.any')}</option>${N.products.filter(p => N.byP.has(p.id)).sort((a, b) => N.pname(a).localeCompare(N.pname(b))).map(p => '<option value="' + esc(p.id) + '"' + (p.id === SF.product ? ' selected' : '') + '>' + esc(N.pname(p) + ', ' + N.pack(p)) + '</option>').join('')}</select></label></div>
${prod ? '<h2 style="font-size:22px;margin-top:26px">' + esc(N.pname(prod) + ', ' + N.pack(prod)) + '</h2>' + finder : ''}</div>
<div class="wrap stack-l" style="padding:24px max(4vw,16px) 0">${N.realRetailersHtml ? N.realRetailersHtml() : ''}<div><h2 style="font-size:24px">${t('rs.demoT')}</h2><p class="muted small" style="margin-top:6px">${t('rs.demoD')} ${N.demoTag()}</p></div></div>
<div class="wrap" style="padding:16px max(4vw,16px) 72px"><div class="sgrid">${stores.map(s => {
      const latest = staples.map(pid => N.priceAt(pid, s.id, false)).filter(Boolean);
      const count = N.products.filter(p => N.byPS.has(p.id + '|' + s.id)).length;
      let last = 0; N.products.forEach(p => { const l = N.byPS.get(p.id + '|' + s.id); if (l) last = Math.max(last, l[l.length - 1].t); });
      return '<article class="card scard reveal"><div class="row between"><div><h3>' + esc(N.rname(s.ret)) + '</h3><div class="tiny muted">' + esc(N.fname(s.ret.format)) + ' · ' + esc(N.branch(s)) + '</div></div>' + (d === s.district ? '<span class="chip verified plain">' + t('s.yourArea') + '</span>' : '') + '</div>' +
        '<div class="small"><b>' + esc(t('st.districtW', { d: N.dn(s.district) })) + '</b><br><span class="muted">' + (s.address ? esc(s.address) : t('st.addrPending')) + '</span></div>' +
        '<div class="mapph"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/></svg>' + (s.coords ? t('st.mapOk') : t('st.mapPending')) + '</div>' +
        '<div class="small">' + t('st.tracked', { n: count, t: last ? esc(N.ago(last)) : '—' }) + '</div>' +
        (s.ret.type === 'bazaar' ? '<div class="tiny" style="color:var(--warn);font-weight:650">' + t('bz.bargain') + '</div>' : '') +
        '<div style="border-top:1px solid var(--line);padding-top:8px">' + latest.slice(0, 4).map(o => '<div class="row between small" style="padding:3px 0;flex-wrap:nowrap"><span>' + esc(N.pname(N.P[o.p]) + ' ' + N.pack(N.P[o.p])) + '</span><span class="num"><b>' + N.uzs(o.price) + '</b></span></div>').join('') + (latest.length ? '' : '<span class="small muted">' + t('st.noStaples') + '</span>') + '</div></article>';
    }).join('')}</div><div style="margin-top:18px">${N.noticeHtml()}</div></div>`;
    N.view(html, true);
    document.getElementById('sfD').addEventListener('change', e => { N.setDistrict(e.target.value); R.stores(); });
    document.getElementById('sfT').addEventListener('change', e => { SF.type = e.target.value; R.stores(); });
    document.getElementById('sfP').addEventListener('change', e => { SF.product = e.target.value; R.stores(); });
  };

  /* the smart basket is in basket.js */
  N.nameDialog = function (title, val, cb) {
    const bx = N.modal('<h3 id="modalTitle">' + esc(title) + '</h3><form id="nmF" class="stack-m" style="margin-top:14px"><label class="f"><span>' + t('dlg.name') + '</span><input type="text" id="nmI" maxlength="40" value="' + esc(val) + '" required></label><div class="row end"><button type="button" class="btn" data-close>' + t('c.cancel') + '</button><button class="btn pri">' + t('c.save') + '</button></div></form>');
    bx.querySelector('#nmF').addEventListener('submit', e => { e.preventDefault(); const v = bx.querySelector('#nmI').value.trim(); if (!v) return; N.closeModal(); cb(v); });
  };
  R.notFound = function () {
    N.view('<div class="wrap nf">' + (N.basketArt ? N.basketArt() : N.mark(64)) + '<div><h1>' + t('nf.title') + '</h1><p class="lst-sub">' + t('nf.d') + '</p><p class="row"><a class="btn pri" href="#home">' + t('nf.home') + '</a><a class="btn" href="#products">' + t('nav.products') + '</a></p></div></div>');
  };
})();
