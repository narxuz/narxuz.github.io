/* NARX Smart Basket: the list on the left and the answer beside it, then every chain with the goods it has, then the plan for one shop or several.
   All sums come from N.basketByStore and N.optimize (core.js). */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, R = N.routes, esc = N.esc, t = N.t, DISTRICTS = window.NARX_DATA.DISTRICTS;
  const ic = (d, w) => '<svg width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const SEARCH = ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 20), CROSS = ic('<path d="M6 6l12 12M18 6 6 18"/>', 18), PLUS = ic('<path d="M12 5v14M5 12h14"/>', 18);
  const distOpts = sel => '<option value="">' + t('hdr.allCity') + '</option>' + DISTRICTS.map(x => '<option value="' + esc(x) + '"' + (x === sel ? ' selected' : '') + '>' + esc(N.dn(x)) + '</option>').join('');
  const BS = N.own('basket', { common: false, added: null, trip: false });

  R.basket = function () {
    if (!N.demoOn() && S.opt.area) S.opt.area = ''; // real prices are not split by district
    const b = N.basket(), items = N.basketItems(), o = S.opt, opt = { area: o.area, freshOnly: o.freshOnly };
    let byStore = items.length ? N.basketByStore(items, opt) : [], commonIds = null;
    if (BS.common && byStore.length) { commonIds = items.filter(it => byStore.every(x => !x.missing.includes(it.p))).map(it => it.p); byStore = N.basketByStore(items.filter(it => commonIds.includes(it.p)), opt); }
    const shown = commonIds ? items.filter(it => commonIds.includes(it.p)) : items, full = byStore.filter(x => x.full);
    const cheapest = full.length ? full.reduce((a, x) => (x.total < a.total ? x : a)) : null, dearest = full.length ? full.reduce((a, x) => (x.total > a.total ? x : a)) : null;
    const res = items.length ? N.optimize(items, o) : null, unitsN = items.reduce((a, i) => a + i.q, 0);

    /* one product of the list: its price in every chain, how many, and the sum at the lowest price */
    const itemRow = it => {
      const p = N.P[it.p], st = N.stats(it.p, { district: o.area }), ch = (st.chains || []).slice(0, 4), id = esc(p.id), name = N.pname(p);
      const prices = st.count ? ch.map((c, i) => '<span class="bk-c' + (!i && ch.length > 1 && c.price < ch[ch.length - 1].price ? ' low' : '') + '">' + N.rmark(c.s.ret) + '<b class="num">' + N.fmt(c.price) + '</b></span>').join('') : '<span class="bk-no">' + (o.area ? t('bk.noRecentIn', { d: esc(N.dn(o.area)) }) : t('c.noRecent')) + '</span>';
      return '<div class="brow' + (BS.added === p.id ? ' reveal' : '') + '" data-row="' + id + '"><a class="bk-i" href="#p-' + id + '" tabindex="-1" aria-hidden="true">' + N.pic(p) + '</a><div class="bn"><a href="#p-' + id + '"><b>' + esc(N.cardName(p)) + '</b></a> <small>' + esc(N.pack(p)) + '</small><div class="bk-cs">' + prices + '</div></div>' +
        '<div class="qty" role="group" aria-label="' + esc(t('bk.qty', { p: name })) + '"><button type="button" data-dec="' + id + '" aria-label="' + t('bk.dec') + '"' + (it.q <= 1 ? ' disabled' : '') + '>−</button><input type="number" min="1" max="99" value="' + it.q + '" data-qty="' + id + '" aria-label="' + esc(t('bk.qty', { p: name })) + '"><button type="button" data-inc="' + id + '" aria-label="' + t('bk.inc') + '">+</button></div>' +
        '<div class="bk-t">' + (st.count ? '<b class="num">' + N.fmt(st.min * it.q) + '</b><small class="num">' + (it.q > 1 ? it.q + ' × ' + N.fmt(st.min) : t('cur')) + '</small>' : '<b>—</b>') + '</div>' +
        '<button type="button" class="bk-x" data-rm="' + id + '" aria-label="' + esc(t('bk.remove') + ': ' + name) + '" title="' + esc(t('bk.remove')) + '">' + CROSS + '</button></div>';
    };
    BS.added = null;

    /* an empty list: the basket itself and everyday goods to start with */
    const quick = () => {
      const l = (N.realExampleBasket ? N.realExampleBasket() : []).slice(0, 8); if (!l.length) return '';
      return '<h3>' + t('bk2.quick') + '</h3><ul class="bk-qk">' + l.map(([id]) => { const p = N.P[id], st = N.stats(id); return '<li><button type="button" data-quick="' + esc(id) + '"><span class="sr">' + esc(t('c.add')) + ': </span><span class="bk-i">' + N.pic(p) + '</span><span class="bk-qn">' + esc(N.cardName(p)) + '</span><b class="num">' + N.fmt(st.min) + '</b><i>' + PLUS + '</i></button></li>'; }).join('') + '</ul>';
    };
    const empty = () => '<div class="bk-empty">' + (N.basketArt ? N.basketArt() : '') + '<div><h2>' + t('bk.empty') + '</h2><p>' + t('bk.emptyD') + '</p><p class="row"><button type="button" class="btn pri" id="bExR">' + t('bk.loadReal') + '</button>' + (N.demoOn() ? '<button type="button" class="btn" id="bEx">' + t('bk.loadEx') + '</button>' : '') + '</p></div></div>' + quick();

    /* the answer: one trip or several, the better one is lime */
    const marks = r => { const seen = new Set(); return r.pick.filter(Boolean).map(x => x.s.ret).filter(q => !seen.has(q.id) && seen.add(q.id)).map(q => N.rmark(q)).join(''); };
    const cover = r => t('opt.goodsFor', { c: r.cov, m: items.length }) + (r.extraCost ? ' · ' + t('opt.plusExtra', { x: N.uzs(r.extraCost) }) : '');
    const split = res && (res.best && res.best.visits > 1 ? res.best : res.bestSplit), splitT = res && res.best && res.best.visits > 1 ? t('opt.recSplit') : t('opt.split');
    const option = (r, label) => (r ? '<div class="bk-p' + (res.best && r.visits === res.best.visits && r.goods === res.best.goods ? ' best' : '') + '"><p>' + label + '</p><div class="bk-pt"><span class="bk-pm">' + marks(r) + '</span><b class="num' + (r.visits === 1 ? ' sumbig' : '') + '">' + N.fmt(r.goods) + '</b></div><small>' + cover(r) + '</small></div>' : '');
    let verdict = '';
    if (res && res.single && res.bestSplit) {
      const s1 = res.single, sp = res.bestSplit;
      if (sp.cov > s1.cov) verdict = t('opt.vMore', { n: sp.cov - s1.cov });
      else {
        const g = s1.goods - sp.goods, net = g - sp.extraCost;
        verdict = net > 0 ? t('opt.vNet', { s: sp.visits, g: N.uzs(g), x: N.uzs(sp.extraCost), n: N.uzs(net) }) + (res.best && res.best.visits === 1 ? ' ' + t('opt.vConv') : '') : t('opt.vNo', { s: sp.visits, g: N.uzs(Math.max(0, g)), x: N.uzs(sp.extraCost) });
      }
    } else if (res && res.single) verdict = o.max > 1 ? t('opt.vOne') : t('opt.vAllow');
    const line = (k, v) => '<div class="bk-l"><span>' + k + '</span><b class="num">' + v + '</b></div>';

    /* a chain and the goods of the list it has: those it does not sell stand pale */
    const chainRow = x => {
      const n = x.have + x.missing.length, best = cheapest && x === cheapest;
      return `<li class="${best ? 'best' : ''}"><div class="bs-s">${N.rmark(x.s.ret)}<small>${x.s.real ? esc(N.branch(x.s)) : esc(N.typeName(x.s.ret.type) + ' · ' + N.branch(x.s) + ' · ' + N.where(x.s)) + '<br>' + N.demoTag(t('demo.short'))}</small></div>
<div class="bs-c"><span class="bs-g" aria-hidden="true">${shown.slice(0, 16).map(it => '<i' + (x.missing.includes(it.p) ? ' class="no"' : '') + '>' + N.pic(N.P[it.p]) + '</i>').join('')}${shown.length > 16 ? '<em class="num">+' + (shown.length - 16) + '</em>' : ''}</span><small>${t('bk.haveN', { a: x.have, b: n })}</small></div>
<div class="bs-t"><b class="num">${N.fmt(x.total)}</b> <small>${t('cur')}</small>${x.full && cheapest ? (best ? '<span class="bs-best">' + t('bk.cheapChip') + '</span>' : '<small class="num">+' + N.uzs(x.total - cheapest.total) + '</small>') : '<small class="bs-part">' + t('bk.partial') + '</small>'}</div>
${x.missing.length ? '<p class="bs-x"><b>' + t('bk.missing') + ':</b> ' + x.missing.map(pid => esc(N.cardName(N.P[pid]))).join('; ') + '</p>' : ''}</li>`;
    };

    /* a plan as a receipt: what to buy where */
    const paper = (r, title) => {
      if (!r) return '<article class="rcp bp"><header><h3>' + title + '</h3></header><p class="bp-c">' + t('opt.noneArea') + '</p></article>';
      const by = {}; r.pick.forEach((x, i) => { if (x) (by[x.s.id] = by[x.s.id] || []).push({ it: items[i], v: x.v }); });
      const miss = r.pick.map((x, i) => (x ? null : items[i])).filter(Boolean), best = res.best && r.visits === res.best.visits && r.goods === res.best.goods;
      return '<article class="rcp bp' + (best ? ' win' : '') + '" style="--c:' + (r.visits === 1 ? N.rcol(N.ST[Object.keys(by)[0]].ret.id) : '#0F3D2E') + '"><header><h3>' + title + '</h3><span>' + N.pl(r.visits, 'w.store') + '</span></header>' +
        Object.keys(by).map(sid => '<section><h4>' + N.rmark(N.ST[sid].ret) + '<small>' + esc(N.branch(N.ST[sid])) + (N.ST[sid].real ? '' : ' · ' + esc(N.where(N.ST[sid]))) + '</small></h4><ul>' + by[sid].map(x => '<li><span>' + (x.it.q > 1 ? '<em class="num">' + x.it.q + ' ×</em> ' : '') + esc(N.cardName(N.P[x.it.p])) + '</span><b class="num">' + N.fmt(x.v) + '</b></li>').join('') + '</ul></section>').join('') +
        '<p class="rcp-t"><span>' + t('opt.goodsFor', { c: r.cov, m: items.length }) + '</span><b class="num">' + N.fmt(r.goods) + '</b></p>' + (r.extraCost ? '<p class="bp-c">' + t('opt.plusExtra', { x: N.uzs(r.extraCost) }) + '</p>' : '') +
        (miss.length ? '<p class="bp-c bp-w">' + t('opt.notAvail', { x: miss.map(x => esc(N.cardName(N.P[x.p]))).join(', ') }) + '</p>' : '') + '<p class="rcp-f">' + t('rc.calc') + '</p></article>';
    };

    N.view(`<div class="wrap page-head bk-head">${N.crumbs([['', t('nav.basket')]])}<div class="row between"><h1>${t('bk.title')}</h1>${items.some(i => !N.P[i.p].real) ? N.demoTag(t('bk.mixedTag')) : ''}</div><p class="lst-sub">${t('bk.intro')}</p></div>
<div class="wrap bk">
<section class="bk-list" aria-label="${esc(t('bk.list'))}">
  <div class="bk-bar"><label class="sr" for="bSel">${t('bk.list')}</label><select id="bSel">${S.baskets.map(x => '<option value="' + x.id + '"' + (x.id === b.id ? ' selected' : '') + '>' + esc(N.bname(x)) + ' (' + x.items.length + ')</option>').join('')}</select>
  <button type="button" class="lnk" id="bNew">${t('bk.new')}</button><button type="button" class="lnk" id="bRen">${t('bk.rename')}</button>${S.baskets.length > 1 ? '<button type="button" class="lnk danger" id="bDel">' + t('bk.delete') + '</button>' : ''}
  <span class="bk-saved">${N.sync && N.sync.state === 'on' ? t('sync.on') : t('bk.saved')}</span></div>
  <form class="sbox small" role="search" onsubmit="return false">${SEARCH}<label class="sr" for="bAdd">${t('bk.addLabel')}</label><input id="bAdd" type="search" autocomplete="off" placeholder="${esc(t('bk.addPh'))}" role="combobox" aria-expanded="false" aria-controls="bAdd-l"><div class="sugg" id="bAdd-l" role="listbox" hidden></div></form>
  <div id="bRows">${items.length ? items.map(itemRow).join('') : empty()}</div>
  ${items.length ? '<p class="bk-ex"><button type="button" class="lnk" id="bExR2">' + t('bk.loadReal') + '</button></p>' : ''}
</section>
<aside class="bk-sum nite" aria-label="${esc(t('bk.summary'))}" data-nosnow><div class="bk-sh"><h2>${t('bk.summary')}</h2>${items.length ? '<span class="num">' + t('bk.itemsV', { p: items.length, u: unitsN }) + '</span>' : ''}</div>
  ${res && res.single ? option(res.single, t('opt.single')) + option(split, splitT) + (verdict ? '<p class="bk-say">' + esc(verdict) + '</p>' : '') : '<p class="bk-say">' + (items.length ? t('bk.noStore') : t('bk.addToCompare')) + '</p>'}
  ${items.length ? '<div class="bk-ls">' + line(t('bk.fullStores'), t('bk.nOfM', { n: full.length, m: byStore.length })) + (dearest && dearest !== cheapest ? line(t('bk.dearest'), N.fmt(dearest.total)) + line(t('bk.difference'), N.fmt(dearest.total - cheapest.total) + ' (' + ((dearest.total / cheapest.total - 1) * 100).toFixed(0) + '%)') : '') + '</div>' : ''}
  <label class="bk-sw"><input type="checkbox" id="optFresh" ${o.freshOnly ? 'checked' : ''}><i aria-hidden="true"></i><span>${t('bk.ignoreOld')}</span></label>
  <label class="bk-sw"><input type="checkbox" id="optCommon" ${BS.common ? 'checked' : ''}><i aria-hidden="true"></i><span>${t('bk.lflOpt')}</span></label>
  <p class="bk-note">${t(N.demoOn() ? 'notice' : 'notice2')}</p>
</aside></div>
${items.length ? `<section class="wrap bk-by" aria-labelledby="bcT"><div class="row between"><h2 id="bcT">${t('bk.byStore')}</h2>
${N.demoOn() ? '<label class="row small" style="gap:8px">' + t('bk.area') + ' <select id="optArea" style="width:auto">' + distOpts(o.area) + '</select></label>' : ''}</div>
${commonIds ? '<p class="muted">' + (commonIds.length ? t('bk.lflNote', { n: commonIds.length, m: items.length }) : t('bk.lflNone')) + '</p>' : ''}
${byStore.length && !full.length ? '<p class="bk-warn">' + t('bk.noFullNote') + '</p>' : ''}
${byStore.length ? '<ul class="bs-list">' + byStore.map(chainRow).join('') + '</ul>' : '<p class="muted">' + t('bk.noStore') + '</p>'}</section>
<section class="wrap bk-plan" aria-labelledby="optT"><div class="sh"><h2 id="optT">${t('opt.title')}</h2><p>${t('opt.intro')}</p></div>
<div class="bk-set"><div><span class="bk-st">${t('opt.max')}</span><div class="seg" role="group" aria-label="${esc(t('opt.max'))}">${[1, 2, 3].map(n => '<button type="button" data-max="' + n + '" aria-pressed="' + (o.max === n) + '">' + n + '</button>').join('')}</div></div>
  <label><span class="bk-st">${t('opt.matters')} <b id="prL">${o.priority < 34 ? t('opt.lowest') : o.priority > 66 ? t('opt.conv') : t('opt.bal')}</b></span><input type="range" id="optPri" min="0" max="100" step="5" value="${o.priority}"><span class="bk-ends"><i>${t('opt.lowest')}</i><i>${t('opt.conv')}</i></span></label>
  ${N.demoOn() ? '<label class="f"><span>' + t('opt.area') + '</span><select id="optArea2">' + distOpts(o.area) + '</select></label>' : ''}
  <details id="optMore"${BS.trip ? ' open' : ''}><summary>${t('bk2.trip', { t: N.fmt(o.trip), m: o.mins })}</summary><div class="grid3">
  <label class="f"><span>${t('opt.trip')}</span><input type="number" id="optTrip" min="0" step="1000" value="${o.trip}"></label>
  <label class="f"><span>${t('opt.mins')}</span><input type="number" id="optMins" min="0" step="5" value="${o.mins}"></label>
  <label class="f"><span>${t('opt.vot')}</span><input type="number" id="optVot" min="0" step="1000" value="${o.vot}"></label></div></details></div>
<div class="bk-pps" data-nosnow>${paper(res.single, t('opt.single'))}${paper(split, splitT)}</div>
<details class="bk-ass"><summary>${t('opt.assT')}</summary><ul>
<li>${esc(t('opt.a1', { t: N.uzs(o.trip), m: o.mins, v: o.vot ? t('opt.a1v', { v: N.uzs(o.vot) }) : t('opt.a1n'), x: N.uzs(res.extra) }))}</li>
<li>${esc(t('opt.a2', { w: res.w.toFixed(1) }))}</li><li>${t('opt.a3')}${o.freshOnly ? ' ' + t('opt.a3f') : ''}</li>
<li>${esc(t('opt.a4', { n: res.candidates }))}</li><li>${t('opt.a5')}</li></ul></details>
</section>` : '<div style="height:72px"></div>'}`, true);

    const a = document.getElementById('app'), g = id => document.getElementById(id);
    N.bindSearch(g('bAdd'), { pickOnly: true, onPick: p => { BS.added = p.id; N.addToBasket(p.id, 1, { origin: 'page' }); R.basket(); setTimeout(() => { const i = g('bAdd'); if (i) i.focus(); }, 0); } });
    a.querySelectorAll('[data-quick]').forEach(x => x.addEventListener('click', () => { BS.added = x.dataset.quick; N.addToBasket(x.dataset.quick, 1, { origin: 'page' }); R.basket(); const f = a.querySelector('[data-inc="' + CSS.escape(x.dataset.quick) + '"]'); if (f) f.focus({ preventScroll: true }); }));
    const setQ = (pid, q) => { N.setQty(pid, q, 'page'); R.basket(); const f = a.querySelector('[data-qty="' + pid + '"]'); if (f) f.focus(); };
    a.querySelectorAll('[data-inc]').forEach(x => x.addEventListener('click', () => { const it = N.basket().items.find(i => i.p === x.dataset.inc); setQ(x.dataset.inc, it.q + 1); }));
    a.querySelectorAll('[data-dec]').forEach(x => x.addEventListener('click', () => { const it = N.basket().items.find(i => i.p === x.dataset.dec); setQ(x.dataset.dec, it.q - 1); }));
    a.querySelectorAll('[data-qty]').forEach(x => x.addEventListener('change', () => setQ(x.dataset.qty, parseInt(x.value, 10))));
    a.querySelectorAll('[data-rm]').forEach(x => x.addEventListener('click', () => {
      const pid = x.dataset.rm, row = a.querySelector('[data-row="' + pid + '"]');
      const done = () => { N.removeItem(pid, 'page'); R.basket(); N.toast(t('c.removed', { x: N.pname(N.P[pid]) }), '', { label: t('cart.undo'), fn: () => N.undoRemove() }); };
      if (row && !matchMedia('(prefers-reduced-motion: reduce)').matches) { row.classList.add('out'); setTimeout(done, 200); } else done();
    }));
    const ex = g('bEx'); if (ex) ex.addEventListener('click', () => { const bb = N.basket(); bb.items = N.EXAMPLE_BASKET.map(([p, q]) => ({ p, q })); bb.updated = Date.now(); N.basketChanged('page'); R.basket(); });
    const loadReal = async () => {
      const list = N.realExampleBasket ? N.realExampleBasket() : [];
      if (!list.length) { N.toast(t('bk.realNone'), 'warn'); return; }
      const cur = N.basket();
      if (cur.items.length && !(await N.confirm({ title: t('bk.realT'), body: t('bk.realD', { n: list.length }), ok: t('bk.realOk') }))) return;
      const id = N.uid('b'); S.baskets.push({ id, name: t('bk.realName'), items: list.map(([p, q]) => ({ p, q })), updated: Date.now() }); S.active = id; N.basketChanged('page'); R.basket(); N.toast(t('bk.realDone'), 'ok');
    };
    ['bExR', 'bExR2'].forEach(k => { const e = g(k); if (e) e.addEventListener('click', loadReal); });
    g('bSel').addEventListener('change', e => { N.setActiveList(e.target.value, 'page'); R.basket(); });
    g('bNew').addEventListener('click', () => N.nameDialog(t('dlg.newT'), t('bk.listN', { n: S.baskets.length + 1 }), name => { N.newList(name, 'page'); R.basket(); }));
    g('bRen').addEventListener('click', () => N.nameDialog(t('dlg.renT'), N.bname(N.basket()), name => { const bb = N.basket(); bb.name = name; bb.updated = Date.now(); N.basketChanged('page'); R.basket(); }));
    const del = g('bDel'); if (del) del.addEventListener('click', async () => {
      const ok = await N.confirm({ title: t('dlg.delT', { n: N.bname(N.basket()) }), body: t('dlg.delD', { n: N.basket().items.length }), ok: t('dlg.delBtn'), danger: true });
      if (ok) { const gone = S.active; S.baskets = S.baskets.filter(x => x.id !== gone); S.active = S.baskets[0].id; (S.deletedLists = S.deletedLists || []).push(gone); N.basketChanged('page'); R.basket(); }
    });
    const upd = (k, v, focus) => { S.opt[k] = v; N.save(); R.basket(); const f = focus && a.querySelector(focus); if (f) f.focus({ preventScroll: true }); };
    g('optFresh').addEventListener('change', e => upd('freshOnly', e.target.checked, '#optFresh'));
    g('optCommon').addEventListener('change', e => { BS.common = e.target.checked; R.basket(); g('optCommon').focus({ preventScroll: true }); });
    if (g('optArea')) g('optArea').addEventListener('change', e => upd('area', e.target.value));
    if (g('optArea2')) g('optArea2').addEventListener('change', e => upd('area', e.target.value));
    if (g('optPri')) {
      a.querySelectorAll('[data-max]').forEach(x => x.addEventListener('click', () => upd('max', +x.dataset.max, '[data-max="' + x.dataset.max + '"]')));
      g('optPri').addEventListener('input', e => { g('prL').textContent = e.target.value < 34 ? t('opt.lowest') : e.target.value > 66 ? t('opt.conv') : t('opt.bal'); });
      g('optPri').addEventListener('change', e => upd('priority', +e.target.value, '#optPri'));
      g('optMore').addEventListener('toggle', e => { BS.trip = e.target.open; });
      [['optTrip', 'trip'], ['optMins', 'mins'], ['optVot', 'vot']].forEach(([id, k]) => g(id).addEventListener('change', e => upd(k, Math.max(0, Math.min(1e7, +e.target.value || 0)))));
    }
  };
})();
