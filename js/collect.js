/* NARX price check in stores (#collect) and the basic basket comparison (#staples).
   The collector walks the shelves with this page on a phone; every change is saved on the phone at once (works offline).
   A finished visit is sent to the NARX team as a file, or added straight to NARX when the team member collects on this device.
   Nothing is guessed: an empty field stays empty, "not on the shelf" means no price. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, t = N.t, R = N.routes, SP = window.NARX_STAPLES, SH = window.NARX_SHELF;
  const LI = () => ({ en: 0, ru: 1, uz: 2 })[S.lang] || 0;
  const tx = a => a[LI()] || a[0];
  S.collect = S.collect || { name: '', visits: [], active: null };
  S.shelf = S.shelf || { visits: [] };
  const C = S.collect;
  const CHAINS = [['korzinka', 'Korzinka'], ['makro', 'Makro'], ['havas', 'Havas'], ['magnit', 'Magnit'], ['bazaar', null], ['shop', null]];
  const DISTS = Object.keys(SH.DIST);
  const distName = id => (N.dn(SH.DIST[id]) || id);
  const visit = () => C.visits.find(v => v.id === C.active) || null;
  const touch = v => { v.updated = Date.now(); N.save(); };
  const unitLbl = u => t({ g: 'u.g', kg: 'u.kg', ml: 'u.ml', l: 'u.L', pc: 'cl.pc' }[u]);
  const uzs = n => N.uzs(Math.round(n));

  /* ---------- photos of price tags: kept in this browser's IndexedDB, small JPEGs ---------- */
  const PH = {
    db: null,
    open() { if (this.db) return Promise.resolve(this.db); return new Promise((res, rej) => { try { const r = indexedDB.open('narx-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => { this.db = r.result; res(this.db); }; r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); },
    async put(k, v) { const db = await this.open(); return new Promise((res, rej) => { const tr = db.transaction('p', 'readwrite'); tr.objectStore('p').put(v, k); tr.oncomplete = res; tr.onerror = () => rej(tr.error); }); },
    async get(k) { try { const db = await this.open(); return await new Promise((res) => { const r = db.transaction('p').objectStore('p').get(k); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); }); } catch (e) { return null; } },
    async del(k) { try { const db = await this.open(); db.transaction('p', 'readwrite').objectStore('p').delete(k); } catch (e) { } }
  };
  function shrink(file) { // to a JPEG of at most 900 px, about 60–120 KB
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.7)); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('image')); };
      img.src = url;
    });
  }

  /* ---------- prices per comparison unit (basic basket) ---------- */
  // amount of the staple's comparison unit in one product: 400 g -> 0.4 kg; per-kg products -> 1
  const amountOf = (p, it) => { if (p.perKg) return it.u === 'kg' ? 1 : null; const u = { g: 'g', ml: 'ml', pcs: 'pc' }[p.unit]; return u ? SP.toUnit(p.qty, u, it.u) : null; };
  // For each staple and each shelf store: the cheapest current price per unit, with the product it came from.
  N.stapleTable = function () {
    const stores = new Map(), cells = {};
    for (const o of N.obs) {
      if (o.srcName !== 'shelf') continue;
      const p = N.P[o.p], s = N.ST[o.s]; if (!p || !s || !p.staple) continue;
      if (N.obsFresh(o) === 'outdated') continue;
      const list = N.byPS.get(o.p + '|' + o.s); if (list && list[list.length - 1] !== o) continue; // latest observation per product and store
      const it = SP.byId[p.staple]; const amt = amountOf(p, it); if (!amt) continue;
      const pu = o.price / amt;
      const key = p.staple + '|' + s.id;
      if (!cells[key] || pu < cells[key].pu) cells[key] = { pu, o, p, s, it };
      if (!stores.has(s.id)) stores.set(s.id, { s, n: 0, last: 0, total: 0 });
      const st = stores.get(s.id); st.last = Math.max(st.last, o.t);
    }
    Object.values(cells).forEach(c => { const st = stores.get(c.s.id); st.n++; st.total += c.pu * c.it.std; });
    return { stores: Array.from(stores.values()).sort((a, b) => b.n - a.n || a.total - b.total), cells };
  };
  const perLbl = it => it.id === 'eggs' ? t('u.10eggs') : it.u === 'pc' ? (it.id === 'toilet-paper' ? t('u.roll') : t('u.piece')) : it.u === 'kg' ? t('u.kg') : t('u.L');
  const showPU = (it, pu) => uzs(it.id === 'eggs' ? pu * 10 : pu) + ' / ' + perLbl(it);

  // until shelf prices exist, the teaser shows the official national averages for a few staples — clearly labelled, never as a store price
  function statTeaser() {
    const ST = window.NARX_STAT, L = { en: 1, ru: 2, uz: 3 }[S.lang] || 2, ids = ['potatoes', 'onions', 'carrots', 'beef', 'eggs', 'milk'];
    const unit = u => t(u === 'l' ? 'stx.perL' : u === '10pc' ? 'stx.per10' : 'stx.perKg');
    const [y, mo] = ST.month.split('-').map(Number);
    return '<div class="tiny muted" style="margin:8px 0 2px">' + esc(t('sb.statHead', { m: N.mon(mo - 1) + ' ' + y })) + '</div>' +
      ids.map(id => ST.rows.find(r => r[0] === id)).filter(Boolean).map(r => '<div class="rl"><span>' + esc(r[L]) + '</span><span class="small"><b class="num">' + uzs(Math.round(r[6])) + '</b> <span class="tiny muted">' + unit(r[4]) + '</span></span></div>').join('');
  }
  N.staplesTeaserHtml = function () {
    const T = N.stapleTable(), n = T.stores.length, priced = Object.keys(T.cells).length;
    return '<div class="receipt"><div class="row between"><b>' + t('sb.title') + '</b><span class="chip ' + (n ? 'verified' : 'plain') + '">' + (n ? t('sb.storesN', { n }) : t('sb.notYet')) + '</span></div>' +
      (!priced && window.NARX_STAT ? statTeaser() :
      SP.items.slice(0, 6).map(it => { const best = T.stores.map(x => T.cells[it.id + '|' + x.s.id]).filter(Boolean).sort((a, b) => a.pu - b.pu)[0]; return '<div class="rl"><span>' + esc(tx(it.name)) + '</span><span class="tiny muted">' + (best ? esc(showPU(it, best.pu)) : esc(t('sb.noPrice'))) + '</span></div>'; }).join('')) +
      '<p class="tiny muted" style="margin-top:10px">' + esc(t('sb.teaser', { n: SP.items.length, k: priced })) + '</p><p style="margin-top:12px"><a class="btn sm" href="#staples">' + t('sb.open') + '</a></p></div>';
  };

  /* ---------- #staples: the basic basket, store by store ---------- */
  /* ---------- official national averages (Statistics Agency): a reference, never a store price ---------- */
  N.statHtml = function () {
    const ST = window.NARX_STAT; if (!ST) return '';
    const L = { en: 1, ru: 2, uz: 3 }[S.lang] || 2;
    const unit = u => t(u === 'l' ? 'stx.perL' : u === '10pc' ? 'stx.per10' : 'stx.perKg');
    const month = m => { const [y, mo] = m.split('-').map(Number); return N.mon(mo - 1) + ' ' + y; };
    return '<section class="stack-m" aria-labelledby="statT"><h2 id="statT" class="h3">' + t('stx.title', { m: esc(month(ST.month)) }) + '</h2>' +
      '<p class="muted small" style="max-width:75ch">' + t('stx.lead') + '</p><div class="scroll"><table class="st-tab st-avg"><thead><tr><th>' + t('sb.item') + '</th><th>' + esc(month(ST.month)) + '</th><th>' + t('stx.change') + '</th></tr></thead><tbody>' +
      ST.rows.map(r => { const ch = r[6] - r[5], pct = Math.round(ch / r[5] * 1000) / 10; return '<tr><th scope="row">' + esc(r[L]) + '</th><td><b class="num">' + uzs(Math.round(r[6])) + '</b> <span class="tiny muted">' + unit(r[4]) + '</span></td><td class="small ' + (pct > 0 ? '' : 'muted') + '">' + (pct > 0 ? '+' : '') + String(pct).replace('.', S.lang === 'en' ? '.' : ',') + '%</td></tr>'; }).join('') +
      '</tbody></table></div><p class="tiny muted">' + t('stx.src', { s: t('stx.agency'), d: N.isoDate ? esc(N.isoDate(ST.updated)) : esc(ST.updated) }) + ' <a href="' + esc(ST.url) + '" target="_blank" rel="noopener">siat.stat.uz</a></p></section>' +
      '<section class="card stack-s" style="padding:20px;background:var(--sunk)" aria-labelledby="bzNoteT"><h2 id="bzNoteT" class="h3">' + t('stx.bzT') + '</h2><p class="small">' + t('stx.bzD') + '</p><p><a class="btn sm" href="#collect">' + t('sb.toCollect') + '</a></p></section>';
  };
  R.staples = function () {
    const T = N.stapleTable(), stores = T.stores.slice(0, 8), groups = SP.groups;
    const common = SP.items.filter(it => stores.length && stores.every(x => T.cells[it.id + '|' + x.s.id]));
    const tot = stores.map(x => ({ x, all: SP.items.reduce((a, it) => { const c = T.cells[it.id + '|' + x.s.id]; return c ? a + c.pu * it.std : a; }, 0), same: common.reduce((a, it) => a + T.cells[it.id + '|' + x.s.id].pu * it.std, 0) }));
    const rank = tot.slice().sort((a, b) => a.same - b.same);
    const kind = s => s.ret.type === 'chain' ? N.rname(s.ret) : N.typeName(s.ret.type);
    const sName = s => N.rname(s.ret) + (s.branch && s.branch !== N.rname(s.ret) ? ' · ' + s.branch : '');
    let body;
    if (!stores.length) {
      body = '<section class="card stack-m" style="padding:24px"><h2 class="h3">' + t('sb.emptyT') + '</h2><p class="muted">' + t('sb.emptyD') + '</p><p class="row" style="gap:8px"><a class="btn pri" href="#collect">' + t('sb.toCollect') + '</a></p></section>';
    } else {
      body = '<section class="stack-m" aria-labelledby="stSum"><h2 id="stSum" class="h3">' + t('sb.sumT') + '</h2>' +
        (common.length ? '<p class="muted">' + t('sb.sameN', { n: common.length, m: SP.items.length }) + '</p>' : '<p class="muted">' + t('sb.noCommon') + '</p>') +
        '<div class="st-cards">' + (common.length ? rank : tot).map((r, i) => '<div class="card st-card' + (common.length && i === 0 ? ' best' : '') + '"><div class="tiny muted">' + esc(kind(r.x.s)) + (common.length && i === 0 && rank.length > 1 ? ' · <b style="color:var(--green)">' + t('bk.cheapest') + '</b>' : '') + '</div><b>' + esc(r.x.s.branch || '') + '</b>' +
          (common.length ? '<div class="st-tot num">' + uzs(r.same) + '</div><div class="tiny muted">' + t('sb.forSame', { n: common.length }) + '</div>' : '') +
          '<div class="small">' + t('sb.coverage', { n: r.x.n, m: SP.items.length }) + '</div><div class="tiny muted">' + t('sb.checked', { d: N.date(r.x.last) }) + '</div></div>').join('') + '</div>' +
        '<p class="tiny muted">' + t('sb.how') + '</p></section>' +
        '<section aria-labelledby="stTab" class="stack-m"><h2 id="stTab" class="h3">' + t('sb.tabT') + '</h2><div class="scroll"><table class="st-tab"><thead><tr><th>' + t('sb.item') + '</th>' + stores.map(x => '<th>' + esc(kind(x.s)) + '<br><span class="tiny muted">' + esc(x.s.branch || '') + '</span></th>').join('') + '</tr></thead><tbody>' +
        groups.map(g => '<tr class="st-g"><th colspan="' + (stores.length + 1) + '">' + esc(tx(g.name)) + '</th></tr>' + SP.items.filter(it => it.g === g.id).map(it => {
          const row = stores.map(x => T.cells[it.id + '|' + x.s.id]), min = Math.min.apply(null, row.filter(Boolean).map(c => c.pu));
          return '<tr><th scope="row"><b>' + esc(tx(it.name)) + '</b><br><span class="tiny muted">' + esc(tx(it.spec)) + '</span></th>' + row.map(c => c ? '<td class="' + (row.filter(Boolean).length > 1 && c.pu === min ? 'low' : '') + '"><b class="num">' + esc(showPU(it, c.pu)) + '</b><br><span class="tiny muted">' + esc((c.p.brand || t('sb.noBrand')) + ' · ' + N.pack(c.p)) + '</span>' + (c.o.promo ? ' <span class="chip pos">' + t('cl.promo') + '</span>' : '') +
            '<br><button class="btn sm ghost" data-add="' + esc(c.p.id) + '" data-store="' + esc(c.s.id) + '" aria-label="' + esc(t('c.add') + ': ' + N.pname(c.p) + ' — ' + sName(c.s)) + '">+</button></td>' : '<td class="na">—</td>').join('') + '</tr>';
        }).join('')).join('') + '</tbody></table></div></section>';
    }
    N.view(`<div class="wrap stack-l" style="padding-top:28px;padding-bottom:56px">
<style>.st-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}.st-card{padding:16px;display:grid;gap:4px}.st-card.best{border-color:var(--green);box-shadow:0 0 0 2px var(--green-soft,rgb(26 127 82/.15))}
.st-tot{font-size:24px;font-weight:800;letter-spacing:-.02em}.st-tab{border-collapse:collapse;min-width:640px;font-size:14px}.st-tab th,.st-tab td{border-bottom:1px solid var(--line);padding:10px;text-align:left;vertical-align:top}
.st-tab td.low{background:var(--green-soft,rgb(26 127 82/.08))}.st-tab td.na{color:var(--muted)}.st-tab tr.st-g th{background:var(--sunk);font-size:13px}.st-tab thead th{position:sticky;top:0;background:var(--surface)}
.st-list{columns:2 260px;gap:24px}.st-list li{break-inside:avoid;margin-bottom:8px}</style>
<header class="stack-m"><span class="kicker">${t('sb.kicker')}</span><h1>${t('sb.title')}</h1><p class="lead muted" style="max-width:70ch">${t('sb.lead', { n: SP.items.length })}</p></header>
${body}
${stores.length ? '' : N.statHtml()}
<section class="stack-m" aria-labelledby="stList"><h2 id="stList" class="h3">${t('sb.listT', { n: SP.items.length })}</h2><p class="muted small">${t('sb.listD')}</p>
${groups.map(g => '<h3 class="small" style="margin-top:12px">' + esc(tx(g.name)) + '</h3><ul class="st-list">' + SP.items.filter(it => it.g === g.id).map(it => '<li><b>' + esc(tx(it.name)) + '</b> — <span class="muted small">' + esc(tx(it.spec)) + '</span>' + (it.rule === 'brand' ? ' <span class="chip plain">' + t('cl.ruleBrand') + '</span>' : '') + '</li>').join('') + '</ul>').join('')}
</section>
${stores.length ? N.statHtml() : ''}
<p class="small"><a href="#collect">${t('sb.teamLink')}</a></p>
</div>`);
  };

  /* ---------- prices.json: every current real price in one plain file, for the Telegram bot and other tools ---------- */
  // The Telegram bot has very little time per question, so by default the file holds the promotion catalogues, everything sold by several
  // chains, and the cheapest everyday goods of each kind from Magnit. opts.all = every product.
  const DAILY = ['milk', 'kefir', 'yogurt', 'dairy', 'butter', 'cream', 'eggs', 'cheese', 'bread', 'flour', 'pasta', 'noodles', 'buckwheat', 'groats', 'semolina', 'porridge', 'oil', 'sugar', 'salt', 'tea', 'coffee', 'water', 'juice', 'soft-drink', 'sausage', 'stewed-meat', 'fish', 'fruit', 'vegetable',
    'ketchup', 'mayonnaise', 'biscuits', 'chocolate', 'baby-food', 'formula', 'nappies', 'laundry', 'cleaner', 'soap', 'shampoo', 'toothpaste', 'toilet-paper'], DAILY_N = 3,
    ASKED = ['Coca-Cola', 'Pepsi', 'Fanta', 'Sprite', 'Nescafe', 'Jacobs', 'MacCoffee', 'Lipton', 'Nutella', 'Snickers', 'Kinder', "Lay's", 'Colgate', 'Huggies', 'Fairy', 'Barilla', 'Danone', 'Red Bull', 'Doshirak'], ASKED_N = 2; // brands people ask for by name
  function botPick(cur) {
    const keep = new Set(), only = new Map(), named = new Map();
    cur.forEach(o => { if (o.r !== 'magnit') keep.add(o.p); });
    cur.forEach(o => { const p = N.P[o.p]; if (keep.has(o.p) || !(DAILY.includes(p.type) || ASKED.includes(p.brand))) return; const up = N.unitPrice(p, o.price); if (!isFinite(up) || N.unitInfo(p).unknown) return; if (ASKED.includes(p.brand)) { if (!named.has(p.brand)) named.set(p.brand, new Map()); named.get(p.brand).set(o.p, up); } if (!DAILY.includes(p.type)) return; if (!only.has(p.type)) only.set(p.type, new Map()); only.get(p.type).set(o.p, up); });
    only.forEach(m => Array.from(m.entries()).sort((a, b) => a[1] - b[1]).slice(0, DAILY_N).forEach(([id]) => keep.add(id)));
    named.forEach(m => Array.from(m.entries()).sort((a, b) => a[1] - b[1]).slice(0, ASKED_N).forEach(([id]) => keep.add(id)));
    return keep;
  }
  N.pricesJson = async function (opts) {
    if (N.loadStores) { try { await N.loadStores(); } catch (e) { } }
    const lang0 = S.lang, L3 = ['en', 'ru', 'uz'], now = Date.now();
    let cur = N.obs.filter(o => o.real && !o.expired && N.obsFresh(o) !== 'outdated' && !(o.promoStatus === 'upcoming') && N.P[o.p] && N.ST[o.s]);
    if (!(opts && opts.all)) { const keep = botPick(cur); cur = cur.filter(o => keep.has(o.p)); }
    const pids = Array.from(new Set(cur.map(o => o.p))), one = a => (a && a.every(x => x === a[0]) ? a[0] : a), lean = o => { Object.keys(o).forEach(k => { if (o[k] == null || (Array.isArray(o[k]) && !o[k].length)) delete o[k]; }); return o; };
    const names = {}, packs = {};
    L3.forEach(l => { S.lang = l; pids.forEach(id => { const p = N.P[id]; (names[id] = names[id] || []).push(N.cardName(p)); (packs[id] = packs[id] || []).push(N.pack(p)); }); });
    S.lang = lang0;
    const mech = m => { const M = window.NARX_RAW && window.NARX_RAW.korzinka.meta; const x = M && (M.mechanics[m] || M.badges[m]); return x ? [x.en, x.ru, x.uz] : [m, m, m]; };
    const products = pids.map(id => { const p = N.P[id], it = p.staple && SP.byId[p.staple]; const TY = (window.NARX_I18N || {}).TY || {}; return lean({ id, n: names[id], b: p.brand && !names[id].every(x => x.toLowerCase().includes(p.brand.toLowerCase())) ? p.brand : null, k: one(packs[id]), ty: p.type ? [p.typeEn || p.type].concat(TY[p.type] || []) : null, st: p.staple || null, amt: it ? amountOf(p, it) : null }); });
    const offers = cur.map(o => { const s = N.ST[o.s]; return lean({ p: o.p, r: s.r, rn: N.rname(s.ret), s: s.id, sn: o.srcName === 'shelf' ? (s.branch || null) : null, price: o.price, reg: o.regular || null, disc: o.discount || null,
      mech: o.mechanic ? mech(o.mechanic) : null, until: o.validUntil || null, t: o.srcName === 'shelf' ? o.t : null, src: o.srcName === 'shelf' ? 'shelf' : null, cond: o.conditions || [] }); });
    const ST = N.stapleTable(), basket = { stores: ST.stores.map(x => ({ s: x.s.id, rn: N.rname(x.s.ret), sn: x.s.branch || null, n: x.n, last: x.last })), cells: Object.values(ST.cells).map(c => [c.it.id, c.s.id, Math.round(c.pu * 100) / 100, c.p.id]) };
    const LOC = window.NARX_LOC, stores = LOC && LOC.stores ? LOC.stores.filter(s => typeof s.lat === 'number' && typeof s.lng === 'number' && s.verified !== false && ['korzinka', 'korzinka-mahalla', 'makro', 'havas', 'magnit'].includes(s.brand))
      .map(s => ({ b: s.brand, n: L3.map(l => { S.lang = l; return N.locName(s); }), a: one(L3.map(l => { S.lang = l; return N.locAddr(s); })), lat: +s.lat.toFixed(5), lng: +s.lng.toFixed(5), h: s.hours || null })) : [];
    S.lang = lang0;
    return { format: 'narx-prices', version: 1, generatedAt: new Date(now).toISOString(), note: 'Real prices only: retailer publications with their dates, and shelf prices checked in stores by the NARX team. Prices are as observed at the time shown and can differ in a shop.',
      staples: SP.items.map(it => ({ id: it.id, n: it.name, u: it.u, std: it.std })), basket, products, offers, stores };
  };

  /* ---------- #collect: the price check form ---------- */
  let open = null, filter = 'all', branchQ = '';
  function startForm() {
    const ch = C.draft && C.draft.chain || '';
    const chainBtns = CHAINS.map(([id, nm]) => '<button type="button" class="seg' + (ch === id ? ' on' : '') + '" data-chain="' + id + '" aria-pressed="' + (ch === id) + '">' + esc(nm || t('cl.ch.' + id)) + '</button>').join('');
    let where = '';
    if (ch === 'korzinka' || ch === 'makro' || ch === 'havas' || ch === 'magnit') {
      const L = window.NARX_LOC;
      if (!L || !L.stores) { where = '<p class="muted small">' + t('loc.loading') + '</p>'; N.loadStores().then(() => { if (/^#collect/.test(location.hash)) R.collect(); }); }
      else {
        const brands = ch === 'korzinka' ? ['korzinka', 'korzinka-mahalla'] : [ch];
        const q = N.norm(branchQ);
        const list = L.stores.filter(s => brands.includes(s.brand) && (!q || N.norm(N.locName(s) + ' ' + N.locAddr(s)).includes(q))).slice(0, 60);
        const sel = C.draft.branchId;
        where = '<label class="fld"><span>' + t('cl.branch') + '</span><input id="clBq" type="search" value="' + esc(branchQ) + '" placeholder="' + esc(t('cl.branchPh')) + '" autocomplete="off"></label>' +
          '<div class="cl-branches" role="listbox" aria-label="' + esc(t('cl.branch')) + '">' + (list.length ? list.map(s => '<button type="button" role="option" aria-selected="' + (sel === s.id) + '" class="cl-br' + (sel === s.id ? ' on' : '') + '" data-br="' + esc(s.id) + '"><b>' + esc(N.locName(s)) + '</b><span class="tiny muted">' + esc(N.locAddr(s)) + '</span>' + (s.verified === false ? '<span class="chip aging">' + t('loc.unverified') + '</span>' : '') + '</button>').join('') : '<p class="muted small">' + t('cl.noBranch') + '</p>') + '</div>' +
          '<p class="tiny muted">' + t('cl.branchNote') + '</p>';
      }
    } else if (ch === 'bazaar' || ch === 'shop') {
      where = '<label class="fld"><span>' + t(ch === 'bazaar' ? 'cl.bazaarName' : 'cl.shopName') + '</span><input id="clPlace" value="' + esc(C.draft.place || '') + '" maxlength="60" placeholder="' + esc(t(ch === 'bazaar' ? 'cl.bazaarPh' : 'cl.shopPh')) + '"></label>' +
        '<label class="fld"><span>' + t('cl.district') + '</span><select id="clDist"><option value="">—</option>' + DISTS.map(d => '<option value="' + d + '"' + (C.draft.district === d ? ' selected' : '') + '>' + esc(distName(d)) + '</option>').join('') + '</select></label>';
    }
    return '<section class="card stack-m cl-start" aria-labelledby="clNew" style="padding:20px"><h2 id="clNew" class="h3">' + t('cl.newT') + '</h2>' +
      '<label class="fld"><span>' + t('cl.you') + '</span><input id="clName" value="' + esc(C.name || '') + '" maxlength="40" autocomplete="name" placeholder="' + esc(t('cl.youPh')) + '"></label>' +
      '<div class="fld"><span id="clChL">' + t('cl.where') + '</span><div class="segs" role="group" aria-labelledby="clChL">' + chainBtns + '</div></div>' + where +
      '<p class="err" id="clErr" role="alert"></p><button type="button" class="btn pri" id="clStart"' + (ch ? '' : ' disabled') + '>' + t('cl.start') + '</button></section>';
  }
  const entryOf = (v, id) => v.entries.find(e => e.item === id);
  function itemRow(v, it) {
    const e = entryOf(v, it.id), isOpen = open === it.id;
    const done = e && (e.missing || +e.price > 0);
    let sum = '';
    if (e && e.missing) sum = '<span class="chip plain">' + t('cl.missing') + '</span>';
    else if (e && +e.price > 0) {
      const amt = e.perKg ? 1 : SP.toUnit(e.q, e.u, it.u);
      sum = '<span class="small"><b class="num">' + uzs(+e.price) + '</b>' + (e.perKg ? ' / ' + t('u.kg') : '') + (e.brand ? ' · ' + esc(e.brand) : '') + (!e.perKg && e.q ? ' · ' + esc(String(e.q).replace('.', S.lang === 'en' ? '.' : ',')) + ' ' + unitLbl(e.u) : '') + (e.promo ? ' · <span class="chip pos">' + t('cl.promo') + '</span>' : '') + (e.photo ? ' · 📷' : '') + '</span>' +
        (amt ? '<span class="tiny muted">' + esc(showPU(it, +e.price / amt)) + '</span>' : '');
    }
    let form = '';
    if (isOpen) {
      const loose = e ? !!e.perKg : it.rule === 'loose';
      const q = e && e.q != null ? e.q : it.pack.q, u = e && e.u || it.pack.u;
      const units = it.u === 'kg' ? ['g', 'kg'] : it.u === 'l' ? ['ml', 'l'] : ['pc'];
      form = '<form class="cl-form stack-s" data-form="' + it.id + '" novalidate><p class="small cl-spec">' + esc(tx(it.spec)) + '</p>' +
        (it.u === 'kg' ? '<label class="chk"><input type="checkbox" name="perKg"' + (loose ? ' checked' : '') + '> ' + t('cl.perKg') + '</label>' : '') +
        '<div class="cl-grid"><label class="fld"><span>' + t('cl.brand') + (it.rule === 'loose' ? ' <span class="tiny muted">(' + t('cl.optional') + ')</span>' : '') + '</span><input name="brand" maxlength="40" value="' + esc(e && e.brand || (it.rule === 'brand' ? 'Coca-Cola' : '')) + '" autocomplete="off"></label>' +
        '<div class="fld cl-size"' + (loose ? ' hidden' : '') + '><span>' + t('cl.size') + '</span><div class="row" style="gap:6px;flex-wrap:nowrap"><input name="q" inputmode="decimal" value="' + esc(String(q)) + '" aria-label="' + esc(t('cl.size')) + '"><select name="u" aria-label="' + esc(t('cl.unit')) + '">' + units.map(x => '<option value="' + x + '"' + (x === u ? ' selected' : '') + '>' + unitLbl(x) + '</option>').join('') + '</select></div></div>' +
        '<label class="fld"><span>' + t('cl.price') + '</span><input name="price" inputmode="numeric" value="' + esc(e && e.price ? String(e.price) : '') + '" placeholder="0" autocomplete="off"></label></div>' +
        '<label class="chk"><input type="checkbox" name="promo"' + (e && e.promo ? ' checked' : '') + '> ' + t('cl.isPromo') + '</label>' +
        '<label class="fld cl-reg"' + (e && e.promo ? '' : ' hidden') + '><span>' + t('cl.regular') + '</span><input name="regular" inputmode="numeric" value="' + esc(e && e.regular ? String(e.regular) : '') + '"></label>' +
        '<label class="fld"><span>' + t('cl.note') + ' <span class="tiny muted">(' + t('cl.optional') + ')</span></span><input name="note" maxlength="120" value="' + esc(e && e.note || '') + '"></label>' +
        '<div class="fld"><span>' + t('cl.photo') + ' <span class="tiny muted">(' + t('cl.optional') + ')</span></span><input type="file" name="photo" accept="image/*" capture="environment">' + (e && e.photo ? '<span class="tiny muted">' + t('cl.photoSaved') + '</span>' : '') + '</div>' +
        '<p class="err" role="alert" data-err></p>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" type="submit">' + t('cl.save') + '</button><button class="btn" type="button" data-miss="' + it.id + '">' + t('cl.markMissing') + '</button>' + (e ? '<button class="btn ghost" type="button" data-clear="' + it.id + '">' + t('cl.clear') + '</button>' : '') + '</div></form>';
    }
    return '<li class="cl-item' + (done ? ' done' : '') + (isOpen ? ' open' : '') + '" id="cli-' + it.id + '"><button type="button" class="cl-head" data-open="' + it.id + '" aria-expanded="' + isOpen + '"><span class="cl-tick" aria-hidden="true">' + (done ? '✓' : '') + '</span><span class="cl-nm"><b>' + esc(tx(it.name)) + '</b>' + (sum ? '<span class="cl-sum">' + sum + '</span>' : '<span class="tiny muted">' + esc(tx(it.spec)) + '</span>') + '</span><span class="sr">' + (done ? t('cl.doneSr') : t('cl.todoSr')) + '</span></button>' + form + '</li>';
  }
  function visitHtml(v) {
    const done = v.entries.filter(e => e.missing || +e.price > 0).length, miss = v.entries.filter(e => e.missing).length;
    const items = SP.items.filter(it => { const e = entryOf(v, it.id), d = e && (e.missing || +e.price > 0); return filter === 'all' || (filter === 'todo' ? !d : d); });
    return '<section class="card cl-visit" aria-labelledby="clV" style="padding:18px"><div class="row between" style="align-items:flex-start;gap:12px"><div><span class="kicker">' + t('cl.visitK') + '</span><h2 id="clV" class="h3">' + esc(storeTitle(v)) + '</h2>' +
      (v.address ? '<p class="tiny muted">' + esc(pick(v.address)) + '</p>' : '') + '<p class="tiny muted">' + t('cl.started', { d: N.dt(v.at), n: v.collector || '—' }) + '</p></div>' +
      '<div class="cl-prog" role="img" aria-label="' + esc(t('cl.progress', { n: done, m: SP.items.length })) + '"><b class="num">' + done + '</b><span>/ ' + SP.items.length + '</span></div></div>' +
      '<div class="cl-bar" aria-hidden="true"><i style="width:' + Math.round(done / SP.items.length * 100) + '%"></i></div><p class="tiny muted">' + t('cl.progressD', { n: done - miss, k: miss }) + '</p>' +
      '<div class="segs" role="group" aria-label="' + esc(t('cl.show')) + '" style="margin-top:12px">' + [['all', 'cl.fAll'], ['todo', 'cl.fTodo'], ['done', 'cl.fDone']].map(([k, l]) => '<button type="button" class="seg' + (filter === k ? ' on' : '') + '" data-filter="' + k + '" aria-pressed="' + (filter === k) + '">' + t(l) + '</button>').join('') + '</div></section>' +
      SP.groups.map(g => { const its = items.filter(it => it.g === g.id); return its.length ? '<section aria-label="' + esc(tx(g.name)) + '"><h3 class="small cl-gh">' + esc(tx(g.name)) + '</h3><ul class="cl-items">' + its.map(it => itemRow(v, it)).join('') + '</ul></section>' : ''; }).join('') +
      (items.length ? '' : '<p class="muted">' + t('cl.nothing') + '</p>') +
      '<div class="cl-end row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn pri" id="clFinish">' + t('cl.finish') + '</button><button type="button" class="btn ghost" id="clPause">' + t('cl.pause') + '</button></div>';
  }
  const pick = x => Array.isArray(x) ? (x[LI()] || x[0] || '') : (x || '');
  const storeTitle = v => (v.chain === 'bazaar' || v.chain === 'shop' ? v.place : (pick(v.branchName) || SH.CHAINS[v.chain] || ''));
  const inNarx = v => (S.shelf.visits || []).some(x => x.id === v.id);
  function historyHtml() {
    const vs = C.visits.slice().sort((a, b) => b.at - a.at);
    if (!vs.length) return '';
    return '<section class="stack-m" aria-labelledby="clH"><h2 id="clH" class="h3">' + t('cl.histT') + '</h2><ul class="cl-hist">' + vs.map(v => {
      const n = v.entries.filter(e => +e.price > 0 && !e.missing).length;
      const st = v.id === C.active ? 'cl.stActive' : inNarx(v) ? 'cl.stInNarx' : v.exported ? 'cl.stExported' : v.finished ? 'cl.stFinished' : 'cl.stPaused';
      return '<li class="card" style="padding:14px"><div class="row between" style="gap:10px;align-items:flex-start"><div><b>' + esc(storeTitle(v)) + '</b><div class="tiny muted">' + esc(N.dt(v.at)) + ' · ' + t('cl.nPrices', { n }) + '</div></div><span class="chip plain">' + t(st) + '</span></div>' +
        '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">' + (v.id !== C.active ? '<button class="btn sm" data-resume="' + esc(v.id) + '">' + t('cl.resume') + '</button>' : '') +
        '<button class="btn sm" data-export="' + esc(v.id) + '">' + t('cl.export') + '</button><button class="btn sm" data-csv="' + esc(v.id) + '">' + t('cl.csv') + '</button>' +
        '<button class="btn sm" data-tonarx="' + esc(v.id) + '"' + (n ? '' : ' disabled') + '>' + t(inNarx(v) ? 'cl.updateNarx' : 'cl.toNarx') + '</button><button class="btn sm ghost danger" data-delv="' + esc(v.id) + '">' + t('cl.delete') + '</button></div></li>';
    }).join('') + '</ul></section>';
  }
  function teamHtml() {
    const iv = SH.allVisits(S).slice().sort((a, b) => b.at - a.at);
    return '<section class="card stack-m" aria-labelledby="clTeam" style="padding:20px"><h2 id="clTeam" class="h3">' + t('cl.teamT') + '</h2><p class="muted small">' + t('cl.teamD') + '</p>' +
      '<p class="row" style="gap:10px;align-items:center"><span class="small">' + t('cl.teamMode') + ':</span><button type="button" class="btn sm" id="clTeamMode" aria-pressed="' + !!(S.opt && S.opt.team) + '">' + t(S.opt && S.opt.team ? 'cl.teamOn' : 'cl.teamOff') + '</button></p>' +
      '<label class="fld"><span>' + t('cl.importFile') + '</span><input type="file" id="clImport" accept=".json,application/json"></label><div id="clPrev"></div>' +
      (iv.length ? '<h3 class="small">' + t('cl.inNarxT', { n: iv.length }) + '</h3><ul class="cl-hist">' + iv.map(v => '<li class="row between" style="gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><span><b>' + esc(storeTitle(v)) + '</b><br><span class="tiny muted">' + esc(N.dt(v.at)) + ' · ' + esc(v.collector || '—') + ' · ' + t('cl.nPrices', { n: v.entries.filter(e => +e.price > 0 && !e.missing).length }) + '</span>' + (v.seeded ? ' <span class="chip verified">' + t('cl.onSite') + '</span>' : '') + '</span><button class="btn sm ghost danger" data-unimport="' + esc(v.id) + '">' + t('cl.remove') + '</button></li>').join('') + '</ul>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn sm" href="#staples">' + t('sb.open') + '</a><button class="btn sm" id="clSite">' + t('cl.siteFile') + '</button></div><p class="tiny muted">' + t('cl.siteD') + '</p>' : '') +
      '<p class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><button class="btn sm" id="clJson">' + t('cl.jsonFile') + '</button><span class="tiny muted">' + t('cl.jsonD') + '</span></p>' +
      '</section>';
  }
  R.collect = function () {
    const v = visit();
    if (!C.draft) C.draft = { chain: '' };
    N.view(`<div class="wrap stack-l cl" style="padding-top:24px;padding-bottom:64px;max-width:820px">
<style>.cl [hidden]{display:none!important}.cl .segs{display:flex;flex-wrap:wrap;gap:6px}.cl .seg{display:inline-flex;align-items:center;line-height:1.15;min-height:42px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);font-weight:700;cursor:pointer}.cl .seg.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.cl .fld{display:grid;gap:6px}.cl .fld>span{font-weight:700;font-size:14px}.cl input:not([type=checkbox]):not([type=file]),.cl select{min-height:46px;font-size:16px}.cl .chk{display:flex;gap:10px;align-items:center;font-weight:600;min-height:40px}.cl .chk input{width:22px;height:22px}
.cl-branches{display:grid;gap:6px;max-height:320px;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:6px}.cl-br{display:grid;gap:2px;text-align:left;padding:10px 12px;border-radius:10px;border:1px solid transparent;background:none;cursor:pointer}.cl-br:hover{background:var(--sunk)}.cl-br.on{border-color:var(--green);background:var(--green-soft,rgb(26 127 82/.08))}
.cl-prog{display:flex;align-items:baseline;gap:4px;font-size:15px}.cl-prog b{font-size:30px}.cl-bar{height:8px;border-radius:9px;background:var(--sunk);overflow:hidden;margin-top:10px}.cl-bar i{display:block;height:100%;background:var(--green);transition:width .3s}
.cl-gh{margin:18px 0 6px;color:var(--muted);text-transform:none}.cl-items,.cl-hist{list-style:none;margin:0;padding:0;display:grid;gap:8px}.cl-item{border:1px solid var(--line);border-radius:14px;background:var(--surface)}.cl-item.done{border-color:color-mix(in srgb,var(--green) 40%,var(--line))}
.cl-head{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:none;border:0;padding:12px 14px;cursor:pointer;min-height:56px}.cl-tick{flex:none;width:26px;height:26px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center;color:#fff;font-weight:800;font-size:14px}.cl-item.done .cl-tick{background:var(--green);border-color:var(--green)}
.cl-nm{display:grid;gap:2px;min-width:0}.cl-sum{display:grid;gap:1px}.cl-form{padding:0 14px 16px 52px}.cl-spec{background:var(--sunk);padding:8px 10px;border-radius:8px}.cl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.cl-size input{width:100px}
.cl-end{position:sticky;bottom:calc(var(--tabbar-h,0px) + 8px);background:var(--bg);padding:10px 0;z-index:5}.cl .err{color:var(--bad);font-weight:600;font-size:14px}.cl .err:empty{display:none}
@media(max-width:640px){.cl-form{padding:0 12px 14px}}</style>
<header class="stack-m"><span class="kicker">${t('cl.kicker')}</span><h1>${t('cl.title')}</h1>${v ? '' : '<p class="lead muted">' + t('cl.lead') + '</p>'}<p class="tiny muted">${t('cl.saved')}</p></header>
${v ? visitHtml(v) : startForm()}
${historyHtml()}
${teamHtml()}
</div>`);
    wire();
  };
  function focusItem(id) { setTimeout(() => { const el = document.querySelector('#cli-' + id + ' input[name=price]') || document.querySelector('#cli-' + id + ' .cl-head'); if (el) { el.focus({ preventScroll: true }); el.closest('.cl-item').scrollIntoView({ block: 'nearest' }); } }, 30); }
  function readForm(f, it, prev) {
    const g = n => f.elements[n];
    const num = x => { const v = String(x || '').replace(/[\s  ]/g, '').replace(',', '.'); return v === '' ? null : +v; };
    const e = { item: it.id, brand: g('brand').value.trim(), perKg: !!(g('perKg') && g('perKg').checked), q: num(g('q') && g('q').value), u: g('u') ? g('u').value : it.pack.u,
      price: num(g('price').value), promo: g('promo').checked, regular: num(g('regular').value), note: g('note').value.trim(), photo: prev ? !!prev.photo : false, at: Date.now() };
    if (e.perKg) { e.q = null; e.u = 'kg'; }
    if (!e.promo) e.regular = null;
    return e;
  }
  const MSG = { price: 'cl.eP', size: 'cl.eSize', unit: 'cl.eSize', priceRange: 'cl.wRange', regular: 'cl.wReg', unitPrice: 'cl.wUnit' };
  function wire() {
    const a = document.getElementById('app');
    a.querySelectorAll('[data-chain]').forEach(b => b.addEventListener('click', () => { C.draft = { chain: b.dataset.chain }; branchQ = ''; N.save(); R.collect(); }));
    const bq = document.getElementById('clBq'); if (bq) bq.addEventListener('input', () => { branchQ = bq.value; const pos = bq.selectionStart; R.collect(); const nb = document.getElementById('clBq'); if (nb) { nb.focus(); nb.setSelectionRange(pos, pos); } });
    a.querySelectorAll('[data-br]').forEach(b => b.addEventListener('click', () => { C.draft.branchId = b.dataset.br; N.save(); R.collect(); const s = document.getElementById('clStart'); if (s) s.focus(); }));
    const pl = document.getElementById('clPlace'); if (pl) pl.addEventListener('input', () => { C.draft.place = pl.value; N.save(); });
    const di = document.getElementById('clDist'); if (di) di.addEventListener('change', () => { C.draft.district = di.value; N.save(); });
    const nm = document.getElementById('clName'); if (nm) nm.addEventListener('input', () => { C.name = nm.value.trim(); N.save(); });
    const st = document.getElementById('clStart'); if (st) st.addEventListener('click', () => {
      const d = C.draft, err = document.getElementById('clErr');
      let v = { id: N.uid('v'), chain: d.chain, at: Date.now(), collector: C.name || '', entries: [] };
      if (['korzinka', 'makro', 'havas', 'magnit'].includes(d.chain)) {
        const L = window.NARX_LOC, s = L && L.stores && L.stores.find(x => x.id === d.branchId);
        if (!s) { err.textContent = t('cl.eBranch'); return; }
        Object.assign(v, { branchId: s.id, retailer: s.brand === 'korzinka-mahalla' ? 'korzinka-mahalla' : d.chain, branchName: (Array.isArray(s.name) ? s.name : [N.locName(s)]).slice(0, 3), address: (Array.isArray(s.address) ? s.address : [N.locAddr(s)]).slice(0, 3), district: s.district || '', coords: typeof s.lat === 'number' && typeof s.lng === 'number' ? [s.lat, s.lng] : null, locVerified: s.verified !== false });
      } else {
        if (!(d.place || '').trim()) { err.textContent = t('cl.ePlace'); return; }
        Object.assign(v, { place: d.place.trim(), district: d.district || '', districtName: d.district ? SH.DIST[d.district] : '' });
      }
      C.visits.push(v); C.active = v.id; C.draft = { chain: '' }; open = SP.items[0].id; filter = 'all'; N.save(); R.collect(); focusItem(open);
    });
    a.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => { filter = b.dataset.filter; R.collect(); }));
    a.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => { open = open === b.dataset.open ? null : b.dataset.open; R.collect(); if (open) focusItem(open); else { const h = document.querySelector('#cli-' + b.dataset.open + ' .cl-head'); if (h) h.focus(); } }));
    a.querySelectorAll('.cl-form').forEach(f => {
      const it = SP.byId[f.dataset.form], v = visit();
      const pk = f.elements.perKg; if (pk) pk.addEventListener('change', () => { f.querySelector('.cl-size').hidden = pk.checked; });
      f.elements.promo.addEventListener('change', () => { f.querySelector('.cl-reg').hidden = !f.elements.promo.checked; });
      f.addEventListener('submit', async ev => {
        ev.preventDefault();
        const prev = entryOf(v, it.id), e = readForm(f, it, prev), chk = SH.check(e), box = f.querySelector('[data-err]');
        if (chk.err.length) { box.textContent = t(MSG[chk.err[0]] || 'cl.eP'); const fld = f.elements[chk.err[0] === 'price' ? 'price' : 'q']; if (fld) fld.focus(); return; }
        if (chk.warn.length && f.dataset.warned !== '1') { box.textContent = t(MSG[chk.warn[0]]) + ' ' + t('cl.saveAgain'); f.dataset.warned = '1'; return; }
        const file = f.elements.photo.files && f.elements.photo.files[0];
        if (file) { try { await PH.put(v.id + '|' + it.id, await shrink(file)); e.photo = true; } catch (x) { box.textContent = t('cl.ePhoto'); return; } }
        v.entries = v.entries.filter(x => x.item !== it.id).concat([e]); touch(v);
        const next = SP.items.find(x => { const z = entryOf(v, x.id); return !(z && (z.missing || +z.price > 0)); });
        open = next ? next.id : null; R.collect(); if (open) focusItem(open); N.toast(t('cl.savedOne', { x: tx(it.name) }), 'ok');
      });
    });
    a.querySelectorAll('[data-miss]').forEach(b => b.addEventListener('click', () => {
      const v = visit(), id = b.dataset.miss; v.entries = v.entries.filter(x => x.item !== id).concat([{ item: id, missing: true, at: Date.now() }]); touch(v);
      const next = SP.items.find(x => { const z = entryOf(v, x.id); return !(z && (z.missing || +z.price > 0)); }); open = next ? next.id : null; R.collect(); if (open) focusItem(open);
    }));
    a.querySelectorAll('[data-clear]').forEach(b => b.addEventListener('click', () => { const v = visit(), id = b.dataset.clear; v.entries = v.entries.filter(x => x.item !== id); PH.del(v.id + '|' + id); touch(v); R.collect(); focusItem(id); }));
    const fin = document.getElementById('clFinish'); if (fin) fin.addEventListener('click', () => { const v = visit(); v.finished = Date.now(); C.active = null; open = null; touch(v); R.collect(); N.toast(t('cl.finished'), 'ok'); const h = document.getElementById('clH'); if (h) h.scrollIntoView(); });
    const pa = document.getElementById('clPause'); if (pa) pa.addEventListener('click', () => { C.active = null; open = null; N.save(); R.collect(); });
    a.querySelectorAll('[data-resume]').forEach(b => b.addEventListener('click', () => { C.active = b.dataset.resume; open = null; filter = 'todo'; N.save(); R.collect(); window.scrollTo(0, 0); }));
    a.querySelectorAll('[data-delv]').forEach(b => b.addEventListener('click', async () => {
      const v = C.visits.find(x => x.id === b.dataset.delv); if (!v) return;
      if (!(await N.confirm({ title: t('cl.delT'), body: t('cl.delD', { s: storeTitle(v) }), ok: t('cl.delete'), danger: true }))) return;
      v.entries.forEach(e => PH.del(v.id + '|' + e.item)); C.visits = C.visits.filter(x => x !== v); if (C.active === v.id) C.active = null; N.save(); R.collect();
    }));
    a.querySelectorAll('[data-export]').forEach(b => b.addEventListener('click', () => exportVisit(b.dataset.export)));
    a.querySelectorAll('[data-csv]').forEach(b => b.addEventListener('click', () => exportCsv(b.dataset.csv)));
    a.querySelectorAll('[data-tonarx]').forEach(b => b.addEventListener('click', () => { const v = C.visits.find(x => x.id === b.dataset.tonarx); if (v) { addVisits([v]); N.toast(t('cl.addedNarx', { n: v.entries.filter(e => +e.price > 0 && !e.missing).length }), 'ok'); R.collect(); } }));
    a.querySelectorAll('[data-unimport]').forEach(b => b.addEventListener('click', async () => {
      const v = SH.allVisits(S).find(x => x.id === b.dataset.unimport); if (!v) return;
      if (!(await N.confirm({ title: t('cl.unT'), body: t('cl.unD', { s: storeTitle(v) }), ok: t('cl.remove'), danger: true }))) return;
      S.shelf.visits = S.shelf.visits.filter(x => x.id !== v.id); if (v.seeded) S.shelf.removed = (S.shelf.removed || []).concat([v.id]); N.audit && N.audit('Removed shelf visit', storeTitle(v)); N.rebuild(); N.save(); R.collect();
    }));
    const site = document.getElementById('clSite'); if (site) site.addEventListener('click', () => {
      const vs = SH.allVisits(S).map(v => { const c = clean(v); delete c.seeded; return c; });
      saveText('shelf-data.js', '/* Shelf prices published with the site: generated on the "Price check" page (For the NARX team → Download for the website).\n   Each visit is one store check by the NARX team. */\nwindow.NARX_SHELF_SEED = ' + JSON.stringify({ visits: vs }).replace(/</g, '\\u003c') + ';\n', 'text/javascript');
    });
    const js = document.getElementById('clJson'); if (js) js.addEventListener('click', async () => { const d = await N.pricesJson(); saveText('prices.json', JSON.stringify(d), 'application/json'); });
    const imp = document.getElementById('clImport'); if (imp) imp.addEventListener('change', () => { const f = imp.files && imp.files[0]; if (f) previewImport(f); });
  }
  function clean(v) { // only known fields, plain values
    const s = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
    return {
      id: s(v.id, 40) || N.uid('v'), chain: ['korzinka', 'makro', 'havas', 'magnit', 'bazaar', 'shop'].includes(v.chain) ? v.chain : 'shop', at: +v.at || Date.now(), collector: s(v.collector, 40),
      branchId: s(v.branchId, 40) || null, retailer: ['korzinka', 'korzinka-mahalla', 'makro', 'havas', 'magnit'].includes(v.retailer) ? v.retailer : null, branchName: Array.isArray(v.branchName) ? v.branchName.slice(0, 3).map(x => s(x, 120)) : s(v.branchName, 120), address: Array.isArray(v.address) ? v.address.slice(0, 3).map(x => s(x, 200)) : (s(v.address, 200) || null), district: s(v.district, 40), districtName: s(v.districtName, 40), place: s(v.place, 60),
      coords: Array.isArray(v.coords) && v.coords.length === 2 && v.coords.every(n => isFinite(n)) ? v.coords.map(Number) : null, locVerified: !!v.locVerified, finished: +v.finished || null,
      entries: (Array.isArray(v.entries) ? v.entries : []).filter(e => e && SP.byId[e.item]).slice(0, 200).map(e => e.missing ? { item: e.item, missing: true, at: +e.at || 0 } : {
        item: e.item, brand: s(e.brand, 40), perKg: !!e.perKg, q: isFinite(+e.q) && e.q !== null ? +e.q : null, u: ['g', 'kg', 'ml', 'l', 'pc'].includes(e.u) ? e.u : null,
        price: +e.price || null, promo: !!e.promo, regular: +e.regular || null, note: s(e.note, 120), photo: !!e.photo, at: +e.at || +v.at || Date.now() })
    };
  }
  function addVisits(list) {
    list.forEach(v => { const c = clean(v); S.shelf.visits = S.shelf.visits.filter(x => x.id !== c.id).concat([c]); });
    N.audit && N.audit('Added shelf prices', list.length + ' visit(s)');
    N.rebuild(); N.save();
  }
  const fileName = (v, ext) => 'narx-prices-' + SH.slug(storeTitle(v)).slice(0, 30) + '-' + new Date(v.at).toISOString().slice(0, 10) + '.' + ext;
  async function exportVisit(id) {
    const v = C.visits.find(x => x.id === id); if (!v) return;
    const photos = {}; for (const e of v.entries) if (e.photo) { const d = await PH.get(v.id + '|' + e.item); if (d) photos[e.item] = d; }
    const data = { format: 'narx-shelf-prices', version: 1, exportedAt: new Date().toISOString(), visits: [Object.assign({}, v, { photos })] };
    v.exported = Date.now(); N.save();
    await saveText(fileName(v, 'json'), JSON.stringify(data), 'application/json');
    if (/^#collect/.test(location.hash)) R.collect();
  }
  function exportCsv(id) {
    const v = C.visits.find(x => x.id === id); if (!v) return;
    const rows = [['store', 'address', 'date', 'collector', 'item', 'brand', 'pack', 'unit', 'per_kg', 'price_uzs', 'promo', 'regular_uzs', 'not_on_shelf', 'note']];
    v.entries.forEach(e => rows.push([storeTitle(v), pick(v.address), new Date(e.at || v.at).toISOString(), v.collector || '', tx(SP.byId[e.item].name), e.brand || '', e.q == null ? '' : e.q, e.u || '', e.perKg ? 'yes' : '', e.price || '', e.promo ? 'yes' : '', e.regular || '', e.missing ? 'yes' : '', e.note || '']));
    saveText(fileName(v, 'csv'), '﻿' + rows.map(N.csvLine).join('\n'), 'text/csv');
  }
  async function saveText(name, text, type) {
    if (N.downloads) return N.saveFile(name, text); // inside claude.ai: the platform's download
    try { const url = URL.createObjectURL(new Blob([text], { type })); const l = document.createElement('a'); l.href = url; l.download = name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); N.toast(t('c.savedFile', { f: name }), 'ok'); }
    catch (e) { N.copy(text, t('c.dlFallback')); }
  }
  function previewImport(file) {
    const box = document.getElementById('clPrev');
    const rd = new FileReader();
    rd.onload = async () => {
      let data; try { data = JSON.parse(rd.result); } catch (e) { box.innerHTML = '<p class="err">' + t('cl.eFile') + '</p>'; return; }
      if (!data || data.format !== 'narx-shelf-prices' || !Array.isArray(data.visits)) { box.innerHTML = '<p class="err">' + t('cl.eFile') + '</p>'; return; }
      const vs = data.visits.map(clean);
      const rows = vs.map(v => { const ok = v.entries.filter(e => !e.missing && !SH.check(e).err.length), warn = ok.filter(e => SH.check(e).warn.length), bad = v.entries.filter(e => !e.missing && SH.check(e).err.length); return { v, ok, warn, bad, miss: v.entries.filter(e => e.missing).length, dup: S.shelf.visits.some(x => x.id === v.id) }; });
      box.innerHTML = '<div class="card stack-s" style="padding:14px;margin-top:10px"><b>' + t('cl.prevT') + '</b>' + rows.map(r => '<div class="small"><b>' + esc(storeTitle(r.v)) + '</b> · ' + esc(N.dt(r.v.at)) + ' · ' + esc(r.v.collector || '—') + '<br>' +
        t('cl.prevLine', { ok: r.ok.length, w: r.warn.length, b: r.bad.length, m: r.miss }) + (r.dup ? ' · <b>' + t('cl.prevDup') + '</b>' : '') +
        (r.warn.length ? '<ul class="tiny">' + r.warn.map(e => '<li>' + esc(tx(SP.byId[e.item].name)) + ': ' + uzs(e.price) + ' — ' + esc(t(MSG[SH.check(e).warn[0]])) + '</li>').join('') + '</ul>' : '') + '</div>').join('') +
        '<div class="row" style="gap:8px"><button class="btn pri" id="clImpGo">' + t('cl.importGo') + '</button><button class="btn ghost" id="clImpNo">' + t('cl.cancel') + '</button></div></div>';
      document.getElementById('clImpNo').addEventListener('click', () => { box.innerHTML = ''; document.getElementById('clImport').value = ''; });
      document.getElementById('clImpGo').addEventListener('click', async () => {
        for (const v of data.visits) if (v.photos && typeof v.photos === 'object') for (const k of Object.keys(v.photos)) { const d = v.photos[k]; if (typeof d === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(d) && d.length < 3e6) await PH.put(String(v.id) + '|' + k, d); }
        addVisits(vs); N.toast(t('cl.imported', { n: rows.reduce((a, r) => a + r.ok.length, 0) }), 'ok'); R.collect();
      });
    };
    rd.readAsText(file);
  }
})();
