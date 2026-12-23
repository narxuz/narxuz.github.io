/* NARX core: state, i18n helpers, indexes, search, unit normalisation, provenance, basket engine, components, charts. */
(function () {
  'use strict';
  const D = window.NARX_DATA, L = window.NARX_I18N;
  const N = window.NARX = {};
  const DAY = 864e5;
  const now = new Date();
  N.NOW = now.getTime();
  N.TODAY = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  N.DAY = DAY;
  // N.own(name, { … }): what a visitor has chosen on a page (filters, sorting, the pair of chains). It is kept together with the page when that is loaded again (js/first.js)
  const before = ((window.NARX_FIRST || {}).kept || {}).chosen || {}; N.chosen = {};
  N.own = (name, o) => { N.chosen[name] = o; return before[name] ? Object.assign(o, before[name]) : o; };

  /* ---------- per-viewer state (stand-in for a database; see About → What needs a backend) ---------- */
  const KEY = 'narx.v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  // the first visit opens in the language of the phone or computer (js/i18n-intro.js); the choice made in the menu is remembered
  const deviceLang = window.NARX_DEVICE_LANG;
  const first = saved.lang ? '' : deviceLang();
  const S = N.S = Object.assign({
    lang: first === 'uzc' ? 'uz' : first || 'en', district: '', baskets: null, active: null, history: [],
    extraProducts: [], productEdits: {}, merged: {}, images: {}, extraCats: [],
    retailerState: {}, extraRetailers: [], extraStores: [], extraObs: [], obsState: {},
    queue: null, audit: [], regs: [], userRoles: {}, waitlist: [], bizAvail: {}, suggestions: [], adminOk: false,
    realState: {}, realMatches: {}, realBatches: [], realManual: [], realUploads: [], freshCfg: { fresh: 1, recent: 3, aging: 14 },
    opt: { max: 2, area: '', priority: 40, trip: 12000, mins: 25, vot: 0, freshOnly: true }
  }, saved);
  if (!['en', 'ru', 'uz'].includes(S.lang)) S.lang = 'en';
  if (first === 'uzc') S.script = 'cyrl';
  N.save = function () { if (N.dropStats) N.dropStats(); try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } };
  N.uid = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);

  /* ---------- i18n ---------- */
  const LI = () => ({ en: 0, ru: 1, uz: 2 })[S.lang] || 0;
  N.t = function (k, v) {
    const e = L.T[k]; let s = e ? (e[LI()] || e[0]) : k;
    if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => (v[x] != null ? v[x] : m));
    return s;
  };
  N.pl = function (n, k) { // number + correctly declined word
    const forms = N.t(k).split('|');
    let f;
    if (S.lang === 'ru') { const a = Math.abs(n) % 100, b = a % 10; f = a > 10 && a < 20 ? forms[2] : b > 1 && b < 5 ? forms[1] : b === 1 ? forms[0] : forms[2]; }
    else if (S.lang === 'en') f = n === 1 ? forms[0] : (forms[1] || forms[0]);
    else f = forms[0];
    return N.fmt(n) + ' ' + f;
  };
  const tr = (map, key, en) => { const i = LI(); return i && map[key] ? map[key][i - 1] : en; };
  // Uzbek (Latin) display: Cyrillic words left inside a retailer's Uzbek title (brand names in quotes, mostly) are shown in Latin letters.
  // The retailer's own title stays unchanged in "Name as listed by the retailer" on the product page.
  const UZL = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o‘', қ: 'q', ғ: 'g‘', ҳ: 'h' };
  N.uzLatin = str => {
    if (!str || !/[А-Яа-яЁёЎўҚқҒғҲҳ]/.test(str)) return str;
    let o = ''; const s = String(str);
    for (let i = 0; i < s.length; i++) {
      const ch = s[i], lo = ch.toLowerCase(), v = UZL[lo];
      if (v == null) { o += ch; continue; }
      const up = ch !== lo, nextUp = s[i + 1] && s[i + 1] !== s[i + 1].toLowerCase(), prevUp = s[i - 1] && s[i - 1] !== s[i - 1].toLowerCase();
      o += !up ? v : (nextUp || (prevUp && !(s[i + 1] && /[a-zа-яё]/.test(s[i + 1])))) ? v.toUpperCase() : v.charAt(0).toUpperCase() + v.slice(1);
    }
    return o;
  };
  N.pname = p => !p ? '' : p.real ? (S.lang === 'uz' ? N.uzLatin(p.nameUz) : S.lang === 'en' ? (p.nameEn || p.nameRu) : p.nameRu) : tr(L.PN, p.id, p.name);
  N.ptype = p => !p || !p.type ? '' : S.lang === 'en' || !(L.TY && L.TY[p.type]) ? (p.typeEn || p.type) : L.TY[p.type][S.lang === 'ru' ? 0 : 1];
  N.cname = id => N.C[id] ? tr(L.CN, id, N.C[id].name) : '—';
  N.vname = v => tr(L.VN, v, v);
  N.dn = d => d ? tr(L.DN, d, d) : '';
  N.rname = r => r ? tr(L.RN, r.id, r.name) : '?';
  N.fname = f => tr(L.RF, f, f);
  N.brand = p => p.brand || N.t(p.real ? 'c.brandNA' : 'c.unbranded'); // real listings: brand not recognised is not the same as unbranded
  N.branch = s => {
    if (s.real) return s.kind ? N.t('ch.kind.' + s.kind) : N.t('ch.' + s.id);
    if (/^(.*) branch$/.test(s.branch)) return N.t('br.branch', { d: N.dn(s.branch.replace(/ branch$/, '')) });
    if (s.branch === 'Main shop') return N.t('br.main');
    if (s.branch === 'Vendor row') return N.t('br.row');
    return s.branch;
  };
  N.sname = s => s ? N.rname(s.ret) + ' · ' + N.branch(s) : '?';
  // where a price applies: a district for a store location, or "chain-wide listing" for a catalogue / website price
  N.where = s => !s ? '' : s.real ? N.t({ region: 'ch.regionWide', community: 'ch.communityWhere', aggregator: 'ch.aggWhere', verified: 'ch.verWhere', branch: 'ch.branchOnly' }[s.scope] || 'ch.chainWide') : N.dn(s.district);
  N.typeName = ty => N.t('ty.' + ty);
  N.desc = p => {
    if (p.desc) return p.desc;
    const k = D.DESCRIPTIONS[p.fam] ? p.fam : (p.ch === 'fresh' ? '_fresh' : '_default');
    return LI() ? L.DESC[k][LI() - 1] : D.DESCRIPTIONS[k];
  };

  /* ---------- formatting ---------- */
  N.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  N.fmt = n => (n == null || isNaN(n)) ? '—' : Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  N.uzs = n => (n == null || isNaN(n)) ? '—' : N.fmt(n) + ' ' + N.t('cur');
  N.pct = (n, d) => (n == null || isNaN(n)) ? '—' : (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d || 0).replace('.', S.lang === 'en' ? '.' : ',') + '%';
  const pad = n => String(n).padStart(2, '0');
  N.mon = i => L.MON[S.lang][i];
  N.date = t => { const d = new Date(t); return d.getDate() + ' ' + N.mon(d.getMonth()) + ' ' + d.getFullYear(); };
  N.dt = t => { const d = new Date(t); return N.date(t) + ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  N.when = o => o.dateOnly ? N.date(o.t) : N.dt(o.t); // some sources publish a date but no time
  N.isoDate = iso => { if (!iso) return '—'; const [y, m, d] = iso.split('-').map(Number); return d + ' ' + N.mon(m - 1) + ' ' + y; };
  // a period: 17–30 дек 2026; a date is never split between two lines
  N.period = (a, b) => {
    const x = String(a || '').split('-'), y = String(b || '').split('-'), nb = s => s.replace(/ /g, '\u00a0');
    if (x[0] === y[0] && x[1] === y[1]) return (x[2] === y[2] ? '' : +x[2] + '–') + nb(N.isoDate(b));
    return nb(x[0] === y[0] ? +x[2] + ' ' + N.mon(x[1] - 1) : N.isoDate(a)) + ' – ' + nb(N.isoDate(b));
  };
  N.ago = t => {
    const m = (N.NOW - t) / 6e4, d = new Date(t), hm = pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (m < 2) return N.t('tm.now');
    if (m < 60) return N.t('tm.min', { n: Math.round(m) });
    if (t >= N.TODAY) return N.t('tm.today', { t: hm });
    if (t >= N.TODAY - DAY) return N.t('tm.yday', { t: hm });
    const days = Math.floor((N.TODAY - t) / DAY) + 1;
    return days < 31 ? N.t('tm.days', { n: days }) : N.date(t);
  };
  N.ageDays = t => (N.NOW - t) / DAY;
  // Four levels; thresholds are configurable (Admin → Retailer prices → Freshness rules).
  N.fresh = t => { const a = N.ageDays(t), c = S.freshCfg || {}; return a <= (c.fresh || 1) ? 'fresh' : a <= (c.recent || 3) ? 'recent' : a <= (c.aging || 14) ? 'aging' : 'outdated'; };
  // State of an observation as a *current* price: an ended promotion or a moderator "outdated" mark is never live.
  N.obsFresh = o => (o.expired || o.outdatedMark) ? 'outdated' : N.fresh(o.t);

  /* ---------- units ---------- */
  N.unitInfo = p => {
    if (p.real) {
      if (p.perKg) return { div: 1, label: N.t('u.kg') };
      if (!p.qty) return { div: NaN, label: N.t('u.kg'), unknown: true };
      if (p.unit === 'pcs' && p.type === 'eggs') return { div: p.qty / 10, label: N.t('u.10eggs') };
      if (p.unit === 'pcs' && p.type === 'toilet-paper') return { div: p.qty, label: N.t('u.roll') };
      if (p.unit === 'pcs') return { div: p.qty, label: N.t('u.piece') };
    }
    if (p.unit === 'g') return { div: p.qty / 1000, label: N.t('u.kg') };
    if (p.unit === 'ml') return { div: p.qty / 1000, label: N.t('u.L') };
    if (p.fam === 'eggs') return { div: p.qty / 10, label: N.t('u.10eggs') };
    if (p.fam === 'toilet') return { div: p.qty, label: N.t('u.roll') };
    return { div: p.qty, label: N.t('u.piece') };
  };
  N.unitPrice = (p, price) => price / N.unitInfo(p).div;
  N.pack = p => {
    const dec = x => String(x).replace('.', S.lang === 'en' ? '.' : ',');
    if (p.real) {
      if (p.perKg) return N.t('u.perKg');
      if (!p.qty) return N.t('c.sizeNA');
      const one = z => z.unit === 'g' ? (z.qty >= 1000 ? dec(z.qty / 1000) + ' ' + N.t('u.kg') : dec(z.qty) + ' ' + N.t('u.g')) : z.unit === 'ml' ? (z.qty >= 1000 ? dec(z.qty / 1000) + ' ' + N.t('u.L') : dec(z.qty) + ' ' + N.t('u.ml')) : z.qty + ' ' + N.t('u.pcs');
      if (p.count && p.each) return p.count + ' × ' + one({ qty: p.each, unit: p.unit }) + ' (' + one(p) + ')';
      const k = p.unit !== 'pcs' && /,\s*(\d+)\s*шт\.?\s*,\s*[\d.,]+\s*(?:г|мл|кг|л)\s*$/i.exec(p.nameRu || ''); // "16 шт, 200 г"
      return (p.approx ? '≈ ' : '') + (k ? k[1] + ' ' + N.t('u.pcs') + ', ' : '') + (p.nappySize ? N.t('u.size', { n: p.nappySize }) + ' · ' : '') + one(p);
    }
    if (p.unit === 'g') return p.qty >= 1000 ? dec(p.qty / 1000) + ' ' + N.t('u.kg') : p.qty + ' ' + N.t('u.g');
    if (p.unit === 'ml') return p.qty >= 1000 ? dec(p.qty / 1000) + ' ' + N.t('u.L') : p.qty + ' ' + N.t('u.ml');
    return p.qty + ' ' + N.t('u.pcs');
  };
  N.packEn = p => p.real && p.perKg ? 'per kg' : p.real && !p.qty ? 'size not stated' : p.unit === 'g' ? (p.qty >= 1000 ? p.qty / 1000 + ' kg' : p.qty + ' g') : p.unit === 'ml' ? (p.qty >= 1000 ? p.qty / 1000 + ' L' : p.qty + ' ml') : p.qty + (p.qty === 1 ? ' piece' : ' pcs');
  N.topCat = id => { let c = N.C[id]; while (c && c.parent) c = N.C[c.parent]; return c ? c.id : 'groceries'; };

  /* ---------- data assembly ---------- */
  const seedObs = D.generate(N.TODAY).map(o => (o.t > N.NOW ? Object.assign(o, { t: N.NOW - 35 * 6e4 }) : o));
  if (!S.queue) { S.queue = D.seedQueue(N.NOW); N.save(); }
  let REAL = null;
  // demo data: off by default; the URL flag ?demo=1 or the Admin switch turns it on for a presentation
  N.demoOn = () => !!(S.opt && S.opt.demo) || /[?&]demo=1\b/.test(location.search);
  N.realOnly = () => !N.demoOn();
  // team mode: the NARX team's tools (admin, business prototype) appear in menus on this device; ?team=1 switches it on
  if (/[?&]team=1\b/.test(location.search)) { S.opt = S.opt || {}; S.opt.team = true; }
  if (/[?&]team=0\b/.test(location.search) && S.opt) S.opt.team = false;
  N.team = () => N.demoOn() || !!(S.opt && S.opt.team);
  N.rebuildReal = function () { REAL = window.NARX_REAL ? window.NARX_REAL.build(S, N.TODAY) : null; N.real = REAL; return REAL; };
  N.rebuild = function (opt) {
    if (!REAL || (opt && opt.real)) N.rebuildReal();
    N.cats = D.CATEGORIES.concat(S.extraCats);
    N.C = {}; N.cats.forEach(c => { N.C[c.id] = c; });
    const realR = REAL ? window.NARX_REAL.RETAILERS : [], realS = REAL ? window.NARX_REAL.STORES : [];
    // Demo stores, products and prices are off unless switched on in Admin (for presentations). Real data never depends on them.
    const DEMO = N.demoOn(), SH = window.NARX_SHELF ? window.NARX_SHELF.build(S) : { retailers: [], stores: [], products: [], obs: [] };
    N.shelf = SH;
    const shR = SH.retailers.filter(r => !realR.some(x => x.id === r.id));
    N.retailers = realR.concat(shR).concat(DEMO ? D.RETAILERS : []).map(r => Object.assign({}, r, S.retailerState[r.id] || {})).concat(S.extraRetailers);
    N.retailers.forEach(r => { if (r.noData && SH.obs.some(o => o.r === r.id)) { r.noData = false; r.shelfOnly = true; } }); // shelf checks exist even where the chain publishes nothing
    N.R = {}; N.retailers.forEach(r => { N.R[r.id] = r; });
    N.stores = realS.concat(SH.stores).concat(DEMO ? D.STORES : []).concat(S.extraStores).map(s => Object.assign({}, s, { ret: N.R[s.r] })).filter(s => s.ret);
    N.ST = {}; N.stores.forEach(s => { N.ST[s.id] = s; });
    N.products = (REAL ? REAL.products : []).concat(SH.products).concat(DEMO ? D.PRODUCTS : []).map(p => { const e = S.productEdits[p.id]; return e ? { ...p, ...e } : { ...p }; }).concat(S.extraProducts).filter(p => !S.merged[p.id]);
    N.P = {}; N.products.forEach(p => { N.P[p.id] = p; });
    N.obs = (REAL ? REAL.obs : []).concat(SH.obs).concat(DEMO ? seedObs : []).concat(S.extraObs).map(o => {
      const st = S.obsState[o.id]; const x = st ? Object.assign({}, o, st) : o;
      return S.merged[x.p] ? Object.assign({}, x, { p: S.merged[x.p] }) : x;
    }).filter(o => !o.removed && N.P[o.p] && N.ST[o.s]);
    N.byPS = new Map(); N.byP = new Map();
    for (const o of N.obs) {
      const k = o.p + '|' + o.s;
      if (!N.byPS.has(k)) { N.byPS.set(k, []); if (!N.byP.has(o.p)) N.byP.set(o.p, []); N.byP.get(o.p).push(o.s); }
      N.byPS.get(k).push(o);
    }
    N.byPS.forEach(a => a.sort((x, y) => x.t - y.t));
    // When the same product was found in another chain, its page moved to one shared address: old links and saved lists follow it.
    N.alias = (REAL && REAL.alias) || {};
    let moved = false;
    (S.baskets || []).forEach(b => { const seen = new Map(); b.items = b.items.filter(i => { if (!N.P[i.p] && N.alias[i.p]) { i.p = N.alias[i.p]; moved = true; } const h = seen.get(i.p); if (h) { h.q = Math.min(99, h.q + i.q); moved = true; return false; } seen.set(i.p, i); return true; }); });
    if (moved) N.save();
    N.dropStats();
    N.upcoming = REAL ? REAL.upcoming.filter(o => N.P[o.p]) : [];
    N.held = REAL ? REAL.held : [];
    IDX = null; // the search index is built when it is first needed, or while the page is idle
  };
  N.pid = id => N.P[id] ? id : (N.alias && N.alias[id]) || id;

  /* ---------- offers & statistics ---------- */
  N.usable = s => s && s.ret && s.ret.verification !== 'suspended';
  N.offers = function (pid, o) {
    o = o || {};
    const p = N.P[pid]; if (!p) return [];
    const out = [];
    for (const sid of (N.byP.get(pid) || [])) {
      const st = N.ST[sid];
      // chain-wide catalogue / website prices apply to every district but are never presented as a branch-confirmed price
      if (!N.usable(st) || (o.district && st.district && st.district !== o.district) || (o.type && st.ret.type !== o.type) || (o.retailer && st.r !== o.retailer)) continue;
      if (o.data === 'real' && !st.real) continue;
      if (o.data === 'demo' && st.real) continue;
      if (S.bizAvail[pid + '|' + sid] === false) continue;
      const list = N.byPS.get(pid + '|' + sid), last = list[list.length - 1];
      out.push({ p, s: st, o: last, price: last.price, unit: N.unitPrice(p, last.price), fresh: N.obsFresh(last), n: list.length, inactive: last.expired ? 'expired' : last.outdatedMark ? 'marked' : null });
    }
    return out;
  };
  N.median = a => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  let statCache = new Map();
  N.dropStats = () => { statCache = new Map(); };
  N.stats = function (pid, o) {
    const key = o && Object.keys(o).some(k => o[k]) ? null : pid; // the plain question is asked many times per page
    if (key !== null) { const hit = statCache.get(key); if (hit) return hit; }
    const st = stats(pid, o); if (key !== null) statCache.set(key, st); return st;
  };
  function stats(pid, o) {
    const all = N.offers(pid, o), cur = all.filter(x => x.fresh !== 'outdated'), prices = cur.map(x => x.price);
    const st = { all, cur, outdated: all.length - cur.length, count: cur.length };
    if (cur.length) {
      st.min = Math.min.apply(null, prices); st.max = Math.max.apply(null, prices);
      st.diff = st.max - st.min; st.diffPct = st.min ? (st.diff / st.min) * 100 : 0;
      st.med = N.median(prices); st.avg = prices.reduce((a, b) => a + b, 0) / prices.length;
      st.minUnit = Math.min.apply(null, cur.map(x => x.unit));
      st.best = cur.find(x => x.price === st.min);
    }
    if (all.length) st.latest = Math.max.apply(null, all.map(x => x.o.t));
    st.sources = Array.from(new Set(all.map(x => x.o.est ? 'estimated' : x.o.src)));
    st.real = all.some(x => x.o.real);
    // chains that sell it now, cheapest first (one price per chain)
    const by = new Map(); cur.slice().sort((a, b) => a.price - b.price).forEach(x => { if (!by.has(x.s.r)) by.set(x.s.r, x); });
    st.chains = Array.from(by.values());
    return st;
  }
  N.range30 = function (pid, sid) { // observed min/max for one seller over 30 days (bazaar ranges)
    const l = N.byPS.get(pid + '|' + sid) || [], from = N.NOW - 30 * DAY, v = l.filter(o => o.t >= from).map(o => o.price);
    return v.length ? { lo: Math.min.apply(null, v), hi: Math.max.apply(null, v), n: v.length } : null;
  };
  N.history = function (pid, days, filt) {
    filt = filt || {};
    const from = N.NOW - days * DAY; let first = Infinity; const pts = [];
    for (const sid of (N.byP.get(pid) || [])) {
      const st = N.ST[sid];
      if (!N.usable(st) || (filt.type && st.ret.type !== filt.type) || (filt.district && st.district && st.district !== filt.district) || (filt.retailer && st.r !== filt.retailer)) continue;
      for (const o of N.byPS.get(pid + '|' + sid)) { if (o.t < first) first = o.t; if (o.t >= from) pts.push(o); }
    }
    const bucket = days <= 30 ? DAY : days <= 90 ? 3 * DAY : 7 * DAY, m = new Map();
    for (const o of pts) { const k = Math.floor((o.t - N.TODAY) / bucket); if (!m.has(k)) m.set(k, []); m.get(k).push(o.price); }
    const series = Array.from(m.entries()).sort((a, b) => a[0] - b[0]).map(([k, v]) => ({ t: N.TODAY + k * bucket + bucket / 2, med: N.median(v), lo: Math.min.apply(null, v), hi: Math.max.apply(null, v), n: v.length }));
    const prices = pts.map(o => o.price);
    return {
      series, n: pts.length, first, enough: first <= N.NOW - days * DAY * 0.85 && pts.length >= 4 && series.length >= 3,
      avg: prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : null, hi: prices.length ? Math.max.apply(null, prices) : null, lo: prices.length ? Math.min.apply(null, prices) : null
    };
  };

  /* ---------- provenance labels ---------- */
  N.srcName = src => N.t({ manual: 's.collector', retailer: 's.retailer', community: 's.community', official: 's.official', csv: 's.csv', admin: 's.admin', estimated: 's.estimated',
    official_catalogue: 'sl.catalogue', official_online: 'sl.online', aggregator: 'sl.aggregator', store_verified: 'sl.verified' }[src] || 's.collector');
  // The eight price status labels. Official listings are never shown as store-verified.
  N.statusKey = o => !o ? null : o.est ? 'estimated' : !o.real ? 'demo' : (o.expired || o.outdatedMark) ? 'outdated'
    : ({ official_catalogue: 'catalogue', official_online: 'online', aggregator: 'aggregator', community: 'community', store_verified: 'verified' }[o.src] || 'community');
  N.statusChip = function (o) {
    const k = N.statusKey(o); if (!k) return '';
    const cls = { catalogue: 'official', online: 'official', aggregator: 'aggregator', community: 'community', verified: 'verified', estimated: 'est', outdated: 'outdated', demo: 'demo' }[k];
    return '<span class="chip ' + cls + '" title="' + N.esc(N.t('sl.' + k + '.d')) + '">' + N.esc(N.t('sl.' + k)) + '</span>';
  };
  N.prov = function (o) { // chips: verification + how it was collected + demo flag
    if (!o) return '';
    if (o.real) return '<span class="chips">' + N.statusChip(o) + (o.state === 'approved' ? '<span class="chip plain">' + N.t('rp.approvedBy') + '</span>' : '') + (o.edited ? '<span class="chip plain">' + N.t('rp.corrected') + '</span>' : '') + '</span>';
    let h = '';
    if (o.status === 'verified') h += '<span class="chip verified">' + N.t('s.verified') + '</span>';
    else if (o.status === 'unverified') h += '<span class="chip aging">' + N.t('s.unverified') + '</span>';
    if (o.est) h += '<span class="chip est">' + N.t('s.estimated') + '</span>';
    else if (o.src === 'community') h += '<span class="chip community">' + N.t('s.community') + '</span>';
    else if (o.src === 'retailer') h += '<span class="chip retailer">' + N.t('s.retailer') + '</span>';
    if (o.status === 'demo' || o.demo) h += '<span class="chip demo">' + N.t('s.demo') + '</span>';
    return '<span class="chips">' + h + '</span>';
  };
  N.freshChip = function (t, o) {
    if (o && o.expired) return '<span class="chip outdated" title="' + N.esc(N.t('pr.endedOn', { d: N.isoDate(o.validUntil) })) + '">' + N.t('pr.ended') + '</span>';
    const f = o ? N.obsFresh(o) : N.fresh(t), label = N.t('fr.' + f) + ' · ';
    const when = o && o.dateOnly ? N.date(t) : N.ago(t);
    return '<span class="chip ' + f + '" title="' + N.esc(N.t('s.observed', { t: o ? N.when(o) : N.dt(t) })) + '">' + label + N.esc(when) + '</span>';
  };

  /* ---------- search (EN / RU / UZ Latin / UZ Cyrillic, typo tolerant) ---------- */
  const TRL = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'x', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '', 'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya', 'ў': 'o', 'қ': 'q', 'ғ': 'g', 'ҳ': 'h' };
  const latin = c => (c === 'ı' ? 'i' : c === 'ß' ? 'ss' : c.normalize('NFD')[0]); // Mövenpick, Käserei, Nestlé
  N.norm = s => String(s || '').toLowerCase().replace(/[\u00DF-\u024F]/g, latin).replace(/[ʻʼ’‘'`]/g, '').replace(/[а-яёўқғҳ]/g, c => (TRL[c] == null ? c : TRL[c])).replace(/[^a-z0-9.%]+/g, ' ').trim();
  const toks = s => N.norm(s).replace(/(\d)\.(?=\d)/g, '$1 ').replace(/(\d)(?=[a-z])/g, '$1 ').split(' ').filter(w => w && w !== '.'); // "1.5л" is read like "1,5 л"
  // brand names typed in Cyrillic: most are caught by sound (fold), the rest are listed here
  const SPELL = { 'колгейт': 'colgate', 'спайс': 'spice', 'хаггис хагис хагги': 'huggies', 'фьюз фьюс': 'fuse', 'ти': 'tea', 'санлайт': 'sunlight', 'спрайт': 'sprite', 'нуар': 'noire', 'жиллет жилет джилет джиллет': 'gillette', 'роше': 'rocher', 'эйр': 'air', 'олвейс': 'always', 'глейд': 'glade', 'хайнц хейнц': 'heinz', 'натс': 'nuts', 'хед хэд': 'head', 'шолдерс': 'shoulders', 'мистер': 'mr.', 'мускул': 'muscle', 'сиф': 'cif', 'пантин': 'pantene', 'читос': 'cheetos', 'лейс леис': 'lays', 'мовенпик': 'movenpick',
    'мерси': 'merci', 'сахарный сахарного': 'saxar', 'песок': '', 'фейри фэри': 'fairy',
    'гр грамм грамма граммов gramm grams': 'g', 'литр литра литров litr litre liter': 'l', 'килограмм кило kilogramm kilo': 'kg', 'штук штуки shtuk dona pcs': 'sht' };
  const SKIP = 'и с со в во на для за по из от к у не энд цена цены цену ценник стоимость сколько стоит стоят почем почём где купить куплю дешевле дешевый дешёвый дешевое дешёвое дешево дёшево самый самое самая недорого магазин магазине ташкент ташкенте narxi narx narxlari qancha turadi qayerda arzon eng va bilan uchun price prices cost buy cheap cheapest how much is are the a an of and with for in at tashkent';
  let QMAP = null;
  function qtoks(q) { // query words: spellings fixed, words that name no product dropped (unless nothing else is left)
    if (!QMAP) { QMAP = new Map(); toks(SKIP).forEach(w => QMAP.set(w, '')); Object.keys(SPELL).forEach(k => toks(k).forEach(w => QMAP.set(w, SPELL[k]))); }
    const all = toks(q), out = all.map(w => (QMAP.has(w) ? QMAP.get(w) : w)).filter(Boolean);
    return out.length ? out : all;
  }
  const fold = w => w.replace(/yo/g, 'e').replace(/ks/g, 'x').replace(/ck/g, 'k').replace(/c(?!h)/g, 'k').replace(/q/g, 'k').replace(/w/g, 'v').replace(/ph/g, 'f').replace(/y/g, 'i').replace(/x/g, 'h').replace(/(.)\1+/g, '$1');
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const v = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { let prev = v[0]; v[0] = i; for (let j = 1; j <= b.length; j++) { const tmp = v[j]; v[j] = Math.min(v[j] + 1, v[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = tmp; } }
    return v[b.length];
  }
  let IDX = null, CIDX = [], VOCAB = [], WID = null;
  // words people type that no label contains, and what a short word most often means in a grocery shop
  const KIND_WORDS = { nappies: 'памперсы памперс pampers diapers', 'soft-drink': 'газировка gazli soda', laundry: 'порошок kukun powder', oil: 'подсолнечное oil yog moy', pads: 'тампоны', noodles: 'вермишель', sausage: 'сосиски sosiska', 'toilet-paper': 'бумага qogoz', 'condensed-milk': 'сгущенка сгущёнка' };
  const MEANS = { 'масло yog yogi moy oil': 'oil butter corn-oil', 'порошок kukun powder': 'laundry', 'памперсы памперс pampers diapers': 'nappies', 'паста pasta': 'pasta toothpaste', 'бумага qogoz': 'toilet-paper', 'печенье pechene cookies вафли': 'biscuits', 'конфеты konfet candy': 'sweets candies', 'крупа yorma': 'groats buckwheat semolina',
    'творог tvorog сметана smetana': 'dairy', 'каша botqa porridge': 'porridge', 'орехи yongoq nuts': 'nuts', 'лимонад кола cola газировка limonad': 'soft-drink', 'мясо gosht meat': 'chicken stewed-meat', 'корм': 'pet-food', 'сосиски sosiska': 'sausage', 'тушенка': 'stewed-meat', 'сливки qaymoq cream': 'cream', 'нектар': 'juice', 'сгущенка сгущёнка': 'condensed-milk',
    'яблоко яблоки olma apple apples груша груши nok pear банан бананы banan banana мандарин мандарины mandarin апельсин апельсины apelsin orange лимон limon lemon виноград uzum гранат anor киви манго хурма xurmo': 'fruit', 'помидор помидоры pomidor tomato огурец огурцы bodring cucumber картофель картошка kartoshka морковь sabzi лук piyoz капуста karam': 'vegetable' };
  const all3 = (map, k) => (map[k] || []).join(' ');
  const wordIds = str => { const out = []; for (const w of toks(str)) { let i = WID.get(w); if (i === undefined) { i = VOCAB.length; WID.set(w, i); VOCAB.push(w); } if (!out.includes(i)) out.push(i); } return out; };
  let part = null; // {list, i} while the index is being built in idle time
  function startIndex() {
    VOCAB = []; FOLDED = []; WID = new Map(); part = { list: [], i: 0, src: N.products, cat: new Map() };
    CIDX = N.cats.filter(c => c.parent).map(c => ({ c, t: wordIds(c.name + ' ' + all3(L.CN, c.id) + ' ' + (D.CAT_ALIASES[c.id] || '')) }));
  }
  function indexSome(max) {
    const end = Math.min(part.src.length, part.i + max);
    for (; part.i < end; part.i++) {
      const p = part.src[part.i], c = N.C[p.cat], par = c && c.parent ? N.C[c.parent] : null;
      if (!part.cat.has(p.cat)) part.cat.set(p.cat, wordIds((c ? c.name : '') + ' ' + (par ? par.name : '') + ' ' + all3(L.CN, p.cat) + ' ' + (D.CAT_ALIASES[p.cat] || '')));
      const name = wordIds(p.name + ' ' + (p.nameUz || '') + ' ' + (p.nameEn || '') + ' ' + (p.brand || '') + ' ' + p.variant + ' ' + all3(L.PN, p.id) + ' ' + all3(L.VN, p.variant));
      const type = wordIds((p.real ? (p.rawTitle && p.rawTitle !== p.nameRu ? p.rawTitle : '') + ' ' + (p.typeEn || '') + ' ' + all3(L.TY || {}, p.type) + ' ' + (KIND_WORDS[p.type] || '') : p.a + ' ' + p.fam));
      const alias = type.concat(p.real ? name.filter(i => !type.includes(i)) : []); // names count as descriptive words too, as before
      part.list.push({ p, h: p.real ? [WID.get(toks(p.name)[0])].filter(i => i !== undefined) : [] /* Russian names begin with the noun */, f: [[name, 3], [alias, 2.4], [part.cat.get(p.cat), 1.2]] });
    }
    if (part.i >= part.src.length) { IDX = part.list; part = null; }
  }
  function ensureIndex() { if (IDX) return; if (!part || part.src !== N.products) startIndex(); indexSome(Infinity); }
  N.warmSearch = function () { // called once the page is quiet: small slices, so scrolling and typing stay smooth
    const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 60));
    const step = dl => { if (IDX) return; if (!part || part.src !== N.products) startIndex(); do indexSome(60); while (part && dl.timeRemaining() > 6); if (!IDX) idle(step); };
    idle(step);
  };
  let FOLDED = [];
  function wordScore(q, w, qf, i) {
    if (w === q) return 3; if (/^\d/.test(q)) return w.startsWith(q) ? .8 : 0; // "5 л" is not "500 мл"
    if (w.startsWith(q)) return q.length < 4 && w.length - q.length > 4 ? 1.6 : 2.4;
    const wf = FOLDED[i] === undefined ? (FOLDED[i] = fold(w)) : FOLDED[i];
    if (qf.length >= 3) { if (wf === qf) return 2.6; if (qf.length >= 4 && wf.startsWith(qf)) return 2.4; }
    if (q.length >= 4 && w.includes(q)) return 1.4;
    if (q.length < 4 || w.length < 4) return 0; if (w.length >= 5 && q.startsWith(w)) return 1.2; // "сахарный" finds "сахар"
    const near = (a, b) => { const d = lev(a, b); return d <= 1 || (d === 2 && a.length >= 7 && a[0] === b[0]); };
    return near(q, w) || (qf.length >= 6 && near(qf, wf)) ? 1 : 0;
  }
  const scoreCache = new Map();
  function scores(q) { // word number → how well it matches q
    const k = VOCAB.length + '|' + q; let a = scoreCache.get(k); if (a) return a;
    a = new Float32Array(VOCAB.length); const qf = fold(q); for (let i = 0; i < VOCAB.length; i++) a[i] = wordScore(q, VOCAB[i], qf, i);
    if (scoreCache.size > 60) scoreCache.clear(); scoreCache.set(k, a); return a;
  }
  // "хагг" is not finished yet, but it can only become "хаггис"
  const begunSpelling = q => { const a = scores(q); if (q.length < 3 || a.some(v => v > 0)) return a; for (const [k, v] of QMAP) if (v && k.startsWith(q)) return scores(v); return a; };
  const bestOf = (sc, ids) => { let b = 0; for (let i = 0; i < ids.length; i++) { const v = sc[ids[i]]; if (v > b) b = v; } return b; };
  const collate = new Intl.Collator('ru');
  N.searchScored = function (q) { // [{p, score, name}] — score counts only the query tokens (name match ×3, type ×2.4, category ×1.2)
    const qt = qtoks(q); if (!qt.length) return [];
    ensureIndex();
    const sc = qt.map(begunSpelling), out = [];
    for (const x of IDX) {
      let total = 0, ok = true, name = 0, type = 0, strong = 0, exact = 0;
      for (const s of sc) {
        const nm = bestOf(s, x.f[0][0]), ty = bestOf(s, x.f[1][0]), b = Math.max(nm * 3, ty * 2.4, bestOf(s, x.f[2][0]) * 1.2);
        if (nm) name++; if (ty) type++; if (nm || ty) strong++; if (nm >= 2.4 || ty >= 2.4) exact++;
        if (!b) { ok = false; break; } total += b;
      }
      if (ok) out.push({ p: x.p, h: x.h, score: total + (N.byP.has(x.p.id) ? 0.5 : 0) + (x.p.real ? 0.3 : 0), name, type, strong, exact, n: qt.length });
    }
    out.sort((a, b) => b.score - a.score || collate.compare(a.p.name, b.p.name));
    return out;
  };
  // "молоко" means milk first, then wafers with milk: the kind of product named in the query comes higher, pet food comes last.
  let MEANT = null;
  function kindBonus(qt, half) {
    if (!MEANT) { MEANT = new Map(); Object.keys(MEANS).forEach(k => toks(k).forEach(w => MEANT.set(w, MEANS[k].split(' ')))); }
    const memo = new Map(), Q = new Set(qt), TY = L.TY || {}, meant = !half && qt.filter(w => !/^(\d.*|g|kg|l|ml|sht)$/.test(w)).length < 3 ? qt.map(w => MEANT.get(w)).filter(Boolean) : [], first = qt.length ? scores(qt[0]) : null;
    const kind = p => Math.max(0, ...(TY[p.type] || []).concat(p.typeEn || '').map(lb => { const w = toks(lb); return w.length && w.every(x => Q.has(x)) ? 1.5 + w.length : 0; }), ...meant.map(m => { const i = m.indexOf(p.type); return i < 0 ? 0 : 2.6 - i * .2; }));
    return x => { const p = x.p; if (!p.real || !p.type) return 0; if (!memo.has(p.type)) memo.set(p.type, kind(p)); const k = memo.get(p.type); return k + (x.h.some(i => first[i] > 0 && VOCAB[i].length - qt[0].length <= 2) ? 2 : 0) - (p.cat === 'pet' && !k ? 5 : 0); };
  }
  /* Half-typed words. "мол" is the beginning of "молоко", although "mol" is a whole word in Uzbek names (beef): the kinds of goods whose name begins with
     the typed letters come first. The letters say which language is meant: Cyrillic is read as Russian, Latin as Uzbek, or as English on the English page.
     A finished word is left to the rules above. */
  const CYR = /[а-яўқғҳ]/, UZ_WORDS = /^(yog|moy|kukun|gazli|qogoz|sosiska)$/, rawWords = x => String(x).toLowerCase().replace(/ё/g, 'е').split(/[^a-zа-яўқғҳ0-9‘’ʻʼ']+/).filter(Boolean);
  let KINDS = null, KKEY = '';
  function kinds() {
    const key = S.lang + '|' + N.products.length + '|' + N.obs.length; if (KKEY === key) return KINDS; KKEY = key; const m = new Map(), TY = L.TY || {};
    N.products.forEach(p => {
      if (!p.real || !p.type) return; let k = m.get(p.type);
      if (!k) { const ty = TY[p.type] || [], en = p.typeEn || p.type; m.set(p.type, k = { type: p.type, label: N.ptype(p), raw: rawWords(ty[0] || en), w: { ru: toks(ty[0] || en), uz: toks(ty[1] || en), en: toks(en) }, more: toks(KIND_WORDS[p.type] || ''), n: 0, min: Infinity }); }
      const st = N.stats(p.id); if (st.count) { k.n++; k.min = Math.min(k.min, st.min); }
    });
    return KINDS = [...m.values()];
  }
  function half(q) { // the word being typed and the language it is in
    const qt = qtoks(q), w = qt[qt.length - 1], raw = rawWords(q).pop() || ''; if (!w || w.length < 2 || /^\d/.test(w)) return null;
    return { w, raw, l: CYR.test(raw) ? 'ru' : S.lang === 'ru' ? 'uz' : S.lang, rest: qt.slice(0, -1) };
  }
  const called = (k, h) => (h.l === 'uz' ? k.more : k.more.filter(x => !UZ_WORDS.test(x)));
  // 5: the name of the kind begins with the word, 3: a later word of it does, 3.5: people call it so ("памперсы")
  function at(k, h) {
    const i = h.l === 'ru' ? k.raw.findIndex(x => x.startsWith(h.raw)) : k.w[h.l].findIndex(x => x.startsWith(h.w)); // letter by letter in Russian: "мас" is not "машина"
    return i === 0 ? 5 : i > 0 ? 3 : called(k, h).some(x => x.startsWith(h.w)) ? 3.5 : 0;
  }
  const whole = (k, h) => k.w[h.l].includes(h.w) || (h.l === 'uz' && k.more.includes(h.w));
  function begun(q) {
    const h = half(q); if (!h) return null; const m = new Map();
    for (const k of kinds()) { if (whole(k, h)) return null; const v = at(k, h); if (v) m.set(k.type, v + (POP.includes(k.type) ? .6 : 0)); }
    const known = WID.has(h.w); // a brand typed in full, or a word of another language: names are not looked through
    if (known && !m.size) return null;
    return p => (m.get(p.type) || 0) + (known ? 0 : begins(p, h));
  }
  function begins(p, h) { // "гов": beef first, not porous chocolate ("g‘ovak" in Uzbek)
    if (!p.real) return 0; const i = h.l === 'ru' ? rawWords(p.nameRu || p.name).findIndex(x => x.startsWith(h.raw)) : toks(h.l === 'uz' ? p.nameUz || p.name : p.nameEn || p.name).findIndex(x => x.startsWith(h.w));
    return i === 0 ? 2.5 : i > 0 ? 1.2 : 0;
  }
  // kinds of goods for the search box: "Молоко, 22 товара, от 8 990"
  N.searchKinds = function (q) {
    const h = half(q); if (!h) return [];
    const v = k => at(k, h) + (k.w[h.l].length === 1 && whole(k, h) ? 4 : 0) + (POP.includes(k.type) ? 1 : 0);
    return kinds().filter(k => k.n && at(k, h) && h.rest.every(r => k.w[h.l].some(x => x.startsWith(r)))).sort((a, b) => v(b) - v(a) || b.n - a.n);
  };
  // Is anything that the query names among the products? ("рис": rice flour and rice noodles are not rice)
  N.hasKind = function (q) { const k = kindBonus(qtoks(q)); return N.searchScored(q).some(x => x.p.real && k(x) > 0 && N.stats(x.p.id).count); };
  N.kindOf = q => kindBonus(qtoks(q));
  // On screen, a product sold by several chains comes a little higher: that is what people compare. Products without a current price go last.
  const SIZE = /(\d+(?:[.,]\d+)?)\s*(кг|kg|гр?|gr?|мл|ml|л|l|литр\S*|litr\S*|liter\S*|litre\S*|шт\S*|sht|dona|pcs)(?![a-zа-яё])/i;
  function askedSize(q) { // "вода 5 л" → 5,000 ml
    const m = SIZE.exec(q); if (!m) return null; const v = parseFloat(m[1].replace(',', '.')), u = m[2].toLowerCase();
    return /^(кг|kg)$/.test(u) ? { unit: 'g', qty: v * 1000 } : /^(гр?|gr?)$/.test(u) ? { unit: 'g', qty: v } : /^(мл|ml)$/.test(u) ? { unit: 'ml', qty: v } : /^(шт|sht|dona|pcs)/.test(u) ? { unit: 'pcs', qty: v } : { unit: 'ml', qty: v * 1000 };
  }
  // The results for all the words; if there are none, for the words NARX knows (used = those words)
  N.searchLoose = function (q) {
    const all = N.search(q), w = String(q).trim().split(/\s+/); if (all.length || w.length < 2) return { list: all, used: '' };
    const kept = w.filter(x => N.knownWord(x)), tries = (kept.length && kept.length < w.length ? [kept] : []).concat(w.map((_, i) => w.filter((__, j) => j !== w.length - 1 - i)));
    for (const a of tries) { const list = N.search(a.join(' ')); if (list.length) return { list, used: a.join(' ') }; }
    return { list: [], used: '' };
  };
  N.search = function (q, limit) {
    const size = askedSize(String(q)), fits = p => (!size || p.unit !== size.unit ? 0 : p.qty === size.qty ? 4 : -1.5);
    ensureIndex(); const start = begun(q), kind = kindBonus(qtoks(q), !!start), out = N.searchScored(q).map((x, i) => { const st = N.stats(x.p.id); return { x, i, v: x.score + kind(x) + (start ? start(x.p) : 0) + fits(x.p) + Math.min(2, Math.max(0, st.chains.length - 1)) * .9 - (x.p.real && !st.count ? 4 : 0) }; });
    out.sort((a, b) => b.v - a.v || a.i - b.i);
    return (limit ? out.slice(0, limit) : out).map(o => o.x.p);
  };
  N.knownWord = w => { const t = qtoks(w)[0]; if (!t) return false; ensureIndex(); return scores(t).some(v => v > 0); };
  N.searchCats = q => { const qt = qtoks(q); if (!qt.length) return []; ensureIndex(); const sc = qt.map(scores); return CIDX.filter(x => sc.every(s => bestOf(s, x.t) > 0)).map(x => x.c); };
  const DYM_SKIP = new Set(['dona', 'ta', 'sht', 'pcs', 'pc', 'g', 'gr', 'kg', 'ml', 'l', 'litr', 'pack', 'paket', 'шт', 'гр', 'г', 'кг', 'мл', 'л', 'уп', 'vazn', 'vazni', 'ves', 'вес', 'kun']);
  N.didYouMean = function (q) {
    ensureIndex(); const out = [];
    // A suggestion must be a real near-miss: units and counting words ("dona", "sht"…) are never suggested, one typo is allowed,
    // two only for longer words of about the same length and the same first letter (so "danone" never becomes "dona").
    for (const t of toks(q)) { if (/\d/.test(t)) continue; let best = null, bd = 9; for (const w of VOCAB) { if (w.length < 3 || DYM_SKIP.has(w) || /\d/.test(w)) continue; const d = lev(t, w); if (d < bd) { bd = d; best = w; } }
      if (best && (bd <= 1 && t.length >= 3 || bd === 2 && t.length >= 6 && Math.abs(t.length - best.length) <= 1 && t[0] === best[0])) out.push(best); }
    return out.length ? out.join(' ') : null;
  };
  // Suggested searches: everyday goods that have prices right now, so a suggestion never leads to an empty page
  const POP = ['milk', 'eggs', 'oil', 'rice', 'flour', 'cheese', 'tea', 'buckwheat', 'pasta', 'coffee', 'nappies', 'juice', 'bread', 'chocolate'];
  N.popular = () => {
    if (N.demoOn()) return ['milk', 'rice', 'eggs', 'oil', 'sugar', 'potatoes', 'flour', 'bread'].map(k => N.t('search.q.' + k));
    const have = {}; N.products.forEach(p => { if (p.type && N.byP.has(p.id)) have[p.type] = (have[p.type] || 0) + 1; });
    return POP.filter(k => have[k] >= 3).slice(0, 8).map(k => N.t('search.q.' + k));
  };
  N.remember = q => { q = String(q || '').trim(); if (!q) return; S.history = [q].concat(S.history.filter(x => x.toLowerCase() !== q.toLowerCase())).slice(0, 8); N.save(); };

  /* ---------- basket engine ---------- */
  N.EXAMPLE_BASKET = [['milk-toza-1l', 2], ['eggs-c1-10', 1], ['rice-devzira-1kg', 2], ['oil-sunflower-1l', 1], ['sugar-1kg', 1], ['bread-non', 2]];
  // A first visit starts with one empty list: a cart should hold only what the shopper added. The example lists stay one click away on the Smart Basket page.
  if (!S.baskets || !S.baskets.length) { S.baskets = [{ id: 'b1', name: null, def: 'mine', items: [] }]; S.active = 'b1'; N.save(); }
  N.bname = b => b.name || N.t(b.def === 'mine' ? 'bk.myList' : 'bk.example');
  N.basket = () => S.baskets.find(b => b.id === S.active) || S.baskets[0];
  N.basketItems = () => N.basket().items.map(i => (S.merged[i.p] ? { p: S.merged[i.p], q: i.q } : i)).filter(i => N.P[i.p]);
  N.addToBasket = function (pid, q) {
    const b = N.basket(), it = b.items.find(i => i.p === pid);
    if (it) it.q = Math.min(99, it.q + (q || 1)); else b.items.push({ p: pid, q: q || 1 });
    N.save(); N.badge(true); N.toast(N.t('c.added', { b: N.bname(b) }), 'ok');
  };
  N.badge = function (bump) {
    const n = N.basketItems().reduce((a, i) => a + i.q, 0);
    ['bCount', 'bCount2'].forEach(id => { const e = document.getElementById(id); if (e) { e.textContent = n; e.hidden = !n; if (bump) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } } });
  };
  N.priceAt = function (pid, sid, freshOnly) {
    if (S.bizAvail[pid + '|' + sid] === false) return null;
    const list = N.byPS.get(pid + '|' + sid); if (!list) return null;
    const o = list[list.length - 1];
    if (o.expired || o.outdatedMark) return null; // an ended promotion is not a current price, even when old prices are allowed
    return freshOnly && N.fresh(o.t) === 'outdated' ? null : o;
  };
  N.basketByStore = function (items, opt) {
    return N.stores.filter(s => N.usable(s) && (!opt.area || !s.district || s.district === opt.area)).map(s => {
      let total = 0, have = 0, oldest = Infinity; const missing = [], lines = [];
      for (const it of items) { const o = N.priceAt(it.p, s.id, opt.freshOnly); if (o) { total += o.price * it.q; have++; oldest = Math.min(oldest, o.t); lines.push({ it, o }); } else missing.push(it.p); }
      return { s, total, have, missing, lines, oldest, full: have === items.length };
    }).filter(x => x.have > 0).sort((a, b) => b.have - a.have || a.total - b.total);
  };
  N.optimize = function (items, opt) {
    let cands = N.stores.filter(s => N.usable(s) && (!opt.area || !s.district || s.district === opt.area));
    const extra = opt.trip + (opt.mins / 60) * opt.vot, w = 1 + 2 * (opt.priority / 100);
    const price = {}; cands.forEach(s => { price[s.id] = items.map(it => { const o = N.priceAt(it.p, s.id, opt.freshOnly); return o ? o.price * it.q : null; }); });
    cands = cands.filter(s => price[s.id].some(v => v != null));
    const res = [], max = Math.max(1, Math.min(3, opt.max));
    (function rec(start, combo) {
      if (combo.length) {
        const pick = items.map((it, i) => { let b = null; for (const s of combo) { const v = price[s.id][i]; if (v != null && (!b || v < b.v)) b = { s, v }; } return b; });
        const used = Array.from(new Set(pick.filter(Boolean).map(x => x.s.id)));
        if (used.length === combo.length) {
          const goods = pick.reduce((a, x) => a + (x ? x.v : 0), 0);
          res.push({ combo, pick, goods, cov: pick.filter(Boolean).length, visits: used.length, extraCost: (used.length - 1) * extra, score: goods + (used.length - 1) * extra * w });
        }
      }
      if (combo.length >= max) return;
      for (let i = start; i < cands.length; i++) rec(i + 1, combo.concat([cands[i]]));
    })(0, []);
    const rank = (a, b) => b.cov - a.cov || a.score - b.score;
    return { single: res.filter(r => r.visits === 1).sort(rank)[0] || null, best: res.slice().sort(rank)[0] || null, bestSplit: res.filter(r => r.visits > 1).sort(rank)[0] || null, extra, w, candidates: cands.length };
  };

  /* ---------- brand ---------- */
  N.logo = (h, variant) => window.NARX_BRAND.lockup(h, variant === 'dark' ? 'var(--band)' : ''); // js/brand.js
  N.mark = function (h) {
    const sym = window.NARX_BRAND.symbol({ fg: 'currentColor', cutColor: '__CUT__' }).replace('stroke="__CUT__"', 'style="stroke:var(--logo-cut, var(--bg))"');
    return '<svg class="logo-svg" width="' + h + '" height="' + h + '" viewBox="0 0 64 64" aria-hidden="true">' + sym + '</svg>';
  };

  /* ---------- components ---------- */
  N.icon = function (p, size) {
    size = size || 56;
    if (S.images[p.id]) return '<span class="pimg" style="width:' + size + 'px;height:' + size + 'px"><img src="' + N.esc(S.images[p.id]) + '" alt="" loading="lazy" width="' + size + '" height="' + size + '"></span>';
    // Real products: the retailer's own product photo, shown from the retailer's server (not copied) and credited on the product page.
    // If the photo cannot load (offline, blocked by a page's security policy, removed by the retailer) the NARX drawing takes its place.
    if (hasPhoto(p)) return '<span class="pimg has-ph' + shown(p) + '" data-art="' + N.esc(p.id) + '" style="width:' + size + 'px;height:' + size + 'px"><span class="pim-in">' + photoHtml(p, { alt: N.pname(p) }) + '</span></span>';
    return '<span class="pimg" style="width:' + size + 'px;height:' + size + 'px" role="img" aria-label="' + N.esc(N.t('c.illus', { n: N.pname(p) })) + '">' + small(p, size) + '</span>';
  };
  /* A long name stands in two sizes: its head fills one line, the rest goes into the small line with the pack.
     It is divided where a reader would pause: after the brand, a comma or a closing quote, before "for" and "with"; otherwise after the last word that fits. */
  const PAUSE_AT = /^(?:для|в|во|с|со|на|из|без|for|with|in|without)\s/i, TIE_L = /\s(?:&|и|или|в|во|с|со|на|из|без|для|and|or|with|for|in|of|va|yoki)$/i, TIE_R = /^(?:&|и|или|and|or|va|yoki)\s/i;
  N.fitName = function (a, small, p, packFirst) {
    if (!a || !small || !a.clientWidth) return;
    const full = N.cardName(p), pack = N.pack(p), brand = N.brand(p) || '', b = brand ? full.indexOf(brand) : -1, fits = s => { a.textContent = s; const r = document.createRange(); r.selectNodeContents(a); return r.getBoundingClientRect().width <= a.getBoundingClientRect().width + .08; }; // to a fraction of a pixel, or the browser would still cut the end (the rest is for the slightly turned receipts)
    let head = full, rest = '';
    if (!fits(full)) {
      const at = []; for (let i = full.lastIndexOf(' '); i > 2; i = full.lastIndexOf(' ', i - 1)) if (!TIE_L.test(full.slice(0, i)) && !TIE_R.test(full.slice(i + 1))) at.push(i);
      const whole = s => (s.match(/«/g) || []).length === (s.match(/»/g) || []).length;
      const good = at.filter(i => { const l = full.slice(0, i), r = full.slice(i + 1); return /\s/.test(l) && whole(l) && (/[»,]$/.test(l) || /^«/.test(r) || PAUSE_AT.test(r) || (b >= 0 && i === b + brand.length)); });
      const cut = good.concat(at.filter(i => whole(full.slice(0, i))), at).find(i => fits(full.slice(0, i).replace(/,$/, '')));
      if (cut) { head = full.slice(0, cut).replace(/,$/, ''); rest = full.slice(cut + 1); }
    }
    a.textContent = head; small.textContent = (packFirst ? [pack, rest] : [rest, pack]).filter(Boolean).join(', ');
  };
  // who published a product photo, from its address (for the credit line on product pages)
  // the NARX Telegram bot (answers with the same prices as the site, from data/prices.json)
  N.BOT_URL = 'https://t.me/narxuzb_bot';
  // open photos kept on NARX itself (free licences, the background cut away): photos/<barcode>.webp from Open Food Facts, b<barcode> from Open Beauty Facts,
  // p<barcode> from Open Products Facts, w-<name> from Wikimedia Commons (example photos of fruit and vegetables sold by weight)
  const OPEN = /^photos\/(?:([bp]?)(\d+)|w-([a-z0-9]+))\.webp$/, FACTS = { '': 'Food', b: 'Beauty', p: 'Products' };
  N.photoOpen = url => { const m = OPEN.exec(url || ''); return !m ? null : m[3] ? { w: m[3], by: 'Wikimedia Commons' } : { by: 'Open ' + FACTS[m[1]] + ' Facts', url: 'https://world.open' + FACTS[m[1]].toLowerCase() + 'facts.org/product/' + m[2] }; };
  N.photoBy = url => N.photoOpen(url) ? N.photoOpen(url).by : /magnit\.uz/.test(url || '') ? 'Magnit' : /korzinka\.uz/.test(url || '') ? 'Korzinka' : /makromarket\.uz/.test(url || '') ? 'Makro' : /barakamarket\.uz/.test(url || '') ? 'Baraka Market' : null;
  // A photo comes onto an empty shelf, and one that was already seen in this visit is there at once. The drawing is made only when it is needed:
  // when the photo cannot be loaded, or when it is on the screen and still has not come after a second and a half.
  const frame = el => el.closest('.pic,.pimg'), seen = new Set(window.NARX_FIRST && window.NARX_FIRST.kept ? Array.from(document.querySelectorAll('#app img.ph')).filter(i => i.complete && i.naturalWidth).map(i => i.getAttribute('src')) : []); // js/first.js: what a kept page shows stays there when the page is built
  const small = (p, size) => window.NARX_ART.svg(p, Math.round(size * 0.82)).replace('xMidYMax', 'xMidYMid');
  const shown = (p, o) => (seen.has(N.photoUrl(p.image)) || (o && o.w && seen.has(N.photoUrl(p.image, o.w))) ? ' ph-ok ph-now' : '');
  const drawIn = w => { const p = w && w.dataset.art && N.P[w.dataset.art]; if (p && !w.querySelector(':scope>svg')) w.insertAdjacentHTML('afterbegin', w.classList.contains('pimg') ? small(p, parseInt(w.style.width, 10) || 56) : window.NARX_ART.svg(p, 100)); };
  document.addEventListener('load', e => { const el = e.target; if (el && el.tagName === 'IMG' && el.classList.contains('ph')) { const w = frame(el); if (w) w.classList.add('ph-ok'); says(el, false); seen.add(el.getAttribute('src')); sharper(el); } }, true);
  // the caption on the product page says what is seen: the chain's photo or the NARX drawing
  const says = (el, drawn) => { const b = el.closest('.pp-l'); if (b) b.classList.toggle('ph-out', drawn); };
  let lateT = 0; const since = new WeakMap(), watch = () => { if (!lateT) lateT = setTimeout(() => requestAnimationFrame(() => setTimeout(late, 0)), 500); }; // right after a frame, when the page is laid out anyway
  function late() { // photos that keep the shelf empty for too long
    lateT = 0; const now = performance.now(), H = innerHeight; let more = false;
    document.querySelectorAll('.has-ph:not(.ph-ok):not(.ph-late)').forEach(w => {
      const r = w.getBoundingClientRect(); if (!r.width || r.bottom < -100 || r.top > H + 100) return;
      const t = since.get(w); if (!t) since.set(w, now); if (t && now - t > 1000) { w.classList.add('ph-late'); drawIn(w); says(w, true); } else more = true;
    });
    if (more) watch();
  }
  addEventListener('scroll', watch, { passive: true });
  // a large picture starts with the light copy that is already in the browser's memory, then changes to a sharper one without a blink
  function sharper(el) {
    const u = el.dataset.big; if (!u) return; delete el.dataset.big;
    const i = new Image(); i.referrerPolicy = 'no-referrer'; i.src = u; (i.decode ? i.decode() : new Promise((r, j) => { i.onload = r; i.onerror = j; })).then(() => { if (el.isConnected) el.src = u; }, () => { });
  }
  let phOk = 0, phErr = 0, phNote = false;
  const LIVE = /(^|\.)(narxuz\.org|narxuz\.github\.io)$/.test(location.hostname);
  document.addEventListener('load', e => { const el = e.target; if (el && el.tagName === 'IMG' && el.classList.contains('ph')) phOk++; }, true);
  document.addEventListener('error', e => {
    const el = e.target; if (!el || el.tagName !== 'IMG' || !el.classList.contains('ph')) return;
    // a chain's server sometimes drops a request when a page asks for many pictures at once: ask again a little later, twice at most
    const n = +(el.dataset.n || 0), first = el.dataset.s || (el.dataset.s = el.getAttribute('src'));
    if ((LIVE || phOk) && n < 2) { el.dataset.n = n + 1; setTimeout(() => { if (el.isConnected) el.src = (n && el.dataset.full) || first; }, (n ? 4200 : 1300) + Math.random() * 900); return; }
    if (el.dataset.full && el.getAttribute('src') !== el.dataset.full) { el.src = el.dataset.full; return; } // the light copy is not there: ask for the original
    const w = frame(el), g = el.closest('.vg'); says(el, true); (el.closest('.phb') || el).remove(); if (g) g.classList.remove('wh'); if (w) { w.classList.remove('has-ph', 'ph-ok', 'ph-now', 'wh'); drawIn(w); } phErr++; photoNote();
  }, true);
  // Some hosts (e.g. the Claude artifact preview) block every image from other sites by their security policy. Then no retailer photo
  // can show, so say so once and point to the public site, where the same pages show the photos.
  function photoNote() {
    if (phNote || phOk || phErr < 3 || LIVE) return;
    phNote = true;
    const bar = document.createElement('div'); bar.className = 'ph-note'; bar.setAttribute('role', 'status');
    const fill = () => { bar.innerHTML = '<span>' + N.esc(N.t('img.blocked')) + '</span> <a href="' + N.esc('https://narxuz.org/' + (location.hash || '')) + '" target="_blank" rel="noopener">' + N.esc(N.t('img.open')) + '</a><button type="button" aria-label="' + N.esc(N.t('img.close')) + '">×</button>';
      bar.querySelector('button').onclick = () => { mo.disconnect(); bar.remove(); }; };
    // follows the language switch (the app sets <html lang>)
    const mo = new MutationObserver(fill); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    fill(); document.body.appendChild(bar);
    // it should inform, not sit on top of buttons: fade away by itself after a while
    setTimeout(() => { if (!bar.isConnected) return; bar.classList.add('out'); setTimeout(() => { mo.disconnect(); bar.remove(); }, 450); }, 14000);
  }
  // A picture that fills its frame: the chain's own photo, or the NARX drawing of the pack where there is none.
  N.pic = function (p, o) {
    if (S.images[p.id]) return '<span class="pic own"><img src="' + N.esc(S.images[p.id]) + '" alt="" loading="lazy"></span>';
    if (!hasPhoto(p)) return '<span class="pic">' + window.NARX_ART.svg(p, 100) + '</span>';
    return '<span class="pic has-ph' + (N.onWhite(p) ? ' wh' : '') + shown(p, o) + '" data-art="' + N.esc(p.id) + '">' + photoHtml(p, o) + '</span>';
  };
  // how a photo looks in a shop window: 3 – cut out in a studio, 2 – studio on white, 1 – an open photo taken by hand, 0 – none or a whole scene
  N.photoRank = p => { const o = N.photoOpen(p.image), b = p.image && N.photoBox(p); return !b || b.bg === 'c' ? 0 : o && !o.w ? 1 : b.bg === 't' ? 3 : 2; };
  N.onWhite = p => hasPhoto(p) && (N.photoBox(p) || {}).bg === 'w'; // photographed on white: on a coloured wall the white is let through
  function hasPhoto(p) { return !!(p.real && p.image && /^(?:https:\/\/|photos\/)/.test(p.image)); }
  // Makro keeps its photos as files of 1–2 MB; its own site shows a light copy of the same picture (about 15 KB), and so does NARX
  const MAKRO = /^https:\/\/api\.makromarket\.uz\/media\/product_images\//;
  N.photoUrl = (url, w) => (MAKRO.test(url) ? 'https://makromarket.uz/_next/image?url=' + encodeURIComponent(url) + '&w=' + (w || 384) + '&q=75' : url);
  // p.box says where the pack is inside the photo (left, top, right, bottom in thousandths, then the ground: t transparent, w white, c a scene,
  // g light grey (lifted to white and cut to the pack), k transparent with a thin line around the picture (cut to the pack),
  // and the photo's own width to height if it is not square). The frame is filled by the pack itself, and the pack stands on the bottom edge.
  N.photoBox = function (p) {
    const b = p.box; if (!b) return null;
    const v = i => parseInt(b.substr(i, 2), 36) / 1000, bg = b[8] === 'g' ? 'w' : b[8] === 'k' ? 't' : b[8], cut = b[8] === 'g' ? ' cut lift' : b[8] === 'k' ? ' cut' : '', ar = b[9] === '~' ? +b.slice(10) / 100 : 1;
    if (bg === 'c') return { x: 0, y: 0, w: 1, h: 1, r: ar, bg };
    const x = v(0), y = v(2), w = Math.max(.05, v(4) - x), h = Math.max(.05, v(6) - y);
    return { x, y, w, h, r: w / h * ar, bg, cut };
  };
  function photoHtml(p, o) {
    watch(); o = o || {}; const b = N.photoBox(p), light = N.photoUrl(p.image), big = o.w ? N.photoUrl(p.image, o.w) : light, src = seen.has(big) ? big : light, n = v => +v.toFixed(3), still = window.NARX_FIRST && window.NARX_FIRST.kept; // still: the page was there a moment ago, its photos must not blink
    const img = '<img class="ph" src="' + N.esc(src) + '"' + (src !== p.image ? ' data-full="' + N.esc(p.image) + '"' : '') + (big !== src ? ' data-big="' + N.esc(big) + '"' : '') + ' alt="' + N.esc(o.alt || '') + '"' + (o.eager || seen.has(src) ? '' : ' loading="lazy"') + ' decoding="' + (still && seen.has(src) ? '' : 'a') + 'sync" referrerpolicy="no-referrer"' + (o.eager ? ' fetchpriority="high"' : '') + '>';
    if (!b) return img;
    return '<span class="phb ' + b.bg + (b.cut || '') + '" style="--r:' + n(b.r) + ';--bw:' + n(1 / b.w) + ';--bh:' + n(1 / b.h) + ';--bx:' + n(-b.x / b.w) + ';--by:' + n(-b.y / b.h) + '">' + img + '</span>';
  }
  // Chain colours: a small mark beside the chain's name, everywhere the same.
  N.RCOL = { korzinka: '#E30613', 'korzinka-mahalla': '#F07A1A', makro: '#0B62B8', baraka: '#F0A000', magnit: '#0AA39A' };
  N.rcol = id => N.RCOL[id] || '#3F6B52';
  N.rmark = ret => '<span class="rm" style="--c:' + N.rcol(ret.id) + '">' + N.esc(N.rname(ret)) + '</span>';
  N.price = (n, cls) => '<span class="px ' + (cls || '') + '"><b class="num">' + N.fmt(n) + '</b><small>' + N.t('cur') + '</small></span>';
  // The price tag: one chain, one price. The lowest one is lime and sits higher on the rail.
  N.tag = function (x, low, o) {
    o = o || {};
    const was = x.o.discount && x.o.regular ? '<s class="num">' + N.fmt(x.o.regular) + '</s>' : '';
    const inner = '<span class="tg-s" style="--c:' + N.rcol(x.s.r) + '">' + N.esc(N.rname(x.s.ret)) + '</span><b class="num">' + N.fmt(x.price) + '</b>' + (o.was === false ? '' : was);
    return '<span class="tg' + (low ? ' low' : '') + '">' + inner + '</span>';
  };
  N.tags = (st, o) => '<span class="tgs">' + st.chains.map((x, i) => N.tag(x, i === 0 && st.chains.length > 1 && x.price < st.chains[st.chains.length - 1].price, o)).join('') + '</span>';
  // Product name without the pack size when the size is printed right below it
  const SIZE_END = /,\s*(?:≈\s*)?(?:\d[\d.,]*\s*(?:(?:шт|уп|пак|пакетик(?:ов|а)?|пирамид(?:ок|ки)|pcs|packs?|bags?|dona|paket|qadoq)\.?\s*)?[×xх]\s*|\d+\s*\+\s*)?\d[\d.,]*\s*(?:кг|гр?|мл|л|шт|kg|g|ml|l|pcs|pc|pieces|dona|ta)\.?(?:\s*±\s*\d+\s*(?:г|g))?(?=\s*(?:,|$))|,\s*(?:вес|кг|kg|by weight|per kg|vazn(?:i|ida)?)\s*$/i;
  const SIZE_TAIL = /\s\d[\d.,]*\s*(?:кг|г|мл|л|kg|g|ml|l)\.?$/i; // "…, спрей 290 мл"
  const noSize = n => { let a = n; for (let i = 0; i < 3; i++) { const b = a.replace(SIZE_END, ''); if (b === a) break; a = b; } return (a === n ? a.replace(SIZE_TAIL, '') : a).trim(); }; // "Ferrero Rocher, 16 шт, 200 г" → "Ferrero Rocher": the pack stands beside the name
  const UNIT_TIE = /(\d) (?=(?:см|мм|м|г|кг|мл|л|шт|cm|sm|mm|g|kg|ml|l|pcs|dona)(?![a-zа-яё]))/gi; // "6–9 см" never breaks before the unit
  N.cardName = p => { let n = N.pname(p).replace(UNIT_TIE, '$1\u00a0').replace(/(\d)–(?=\d)/g, '$1\u2060–\u2060'); if (!p.real) return n; if (p.nappySize) n = n.replace(/,\s*(?:размер|size|o‘lcham)\s*\d\b/i, ''); return p.qty || p.perKg ? noSize(n) || n : n; };
  N.shortDate = iso => { const [, m, d] = iso.split('-').map(Number); return d + ' ' + N.mon(m - 1); };
  const ADD_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  N.addBtn = (p, store) => '<button type="button" class="addb" data-add="' + N.esc(p.id) + '"' + (store ? ' data-store="' + N.esc(store) + '"' : '') + ' aria-label="' + N.esc(N.t('c.add') + ': ' + N.pname(p)) + '" title="' + N.esc(N.t('c.add')) + '">' + ADD_SVG + '</button>';
  N.productCard = function (p, o) {
    o = o || {};
    const st = N.stats(p.id, o.filter), u = N.unitInfo(p), b = st.best, multi = st.chains && st.chains.length > 1;
    let price, foot = '';
    if (st.count) {
      price = '<div class="pc-price">' + N.price(st.min) + (b.o.regular && b.o.discount ? '<s class="num">' + N.fmt(b.o.regular) + '</s>' : '') + '</div>';
      const until = b.o.validUntil && b.o.discount ? '<span class="pc-until">' + N.t('pr.until', { d: N.shortDate(b.o.validUntil) }) + '</span>' : '';
      const chip = b.o.real && (b.o.src === 'official_catalogue' || b.o.src === 'official_online') && b.fresh !== 'aging' ? '' : '<span class="chips">' + N.statusChip(b.o) + (b.fresh === 'aging' || !b.o.real ? N.freshChip(b.o.t, b.o) : '') + '</span>';
      foot = multi ? (st.diff > 0 ? '<span class="pc-gap">' + N.t('c.gapTo', { d: '<b class="num">' + N.fmt(st.diff) + '</b>' }) + '</span>' : '') + chip : '<div class="pc-shops">' + N.rmark(b.s.ret) + until + '</div>' + chip;
    } else {
      const up = (N.upcoming || []).filter(x => x.p === p.id)[0];
      price = '<div class="pc-price none">' + N.t(up ? 'c.promoFrom' : 'c.noRecent', up ? { d: N.isoDate(up.validFrom) } : null) + '</div>';
      foot = p.real ? '' : '<span class="chips"><span class="chip demo">' + N.t('sl.demo') + '</span></span>';
    }
    const per = st.count && !u.unknown && !(p.perKg) && isFinite(st.minUnit) && Math.abs(u.div - 1) > .001 ? ' <span class="nowrap num">' + N.fmt(N.unitPrice(p, st.min)) + ' / ' + N.esc(u.label) + '</span>' : '';
    const size = p.real && !p.qty && !p.perKg ? '' : '<span class="nowrap">' + N.esc(N.pack(p)) + '</span>';
    // sold by several chains: every chain with its price, cheapest first
    const cmp = multi ? '<ul class="pc-cmp">' + st.chains.map(x => '<li' + (x.price === st.min && st.diff > 0 ? ' class="low"' : '') + '>' + N.rmark(x.s.ret) + '<b class="num">' + N.fmt(x.price) + '</b></li>').join('') + '</ul>' : '';
    return '<article class="pcard"><div class="pc-pic">' + N.pic(p) + (b && b.o.discount ? '<span class="pc-off num">−' + b.o.discount + '%</span>' : '') + N.cmpBtn(p) + '</div>' + price +
      '<h3><a href="#p-' + N.esc(p.id) + '">' + N.esc(N.cardName(p)) + '</a></h3>' + (size || per ? '<div class="meta">' + size + per + '</div>' : '') + (o.note || '') + cmp + '<div class="pc-foot"><div>' + foot + '</div>' + N.addBtn(p) + '</div></article>';
  };
  N.cmpBtn = (p, wide) => { const on = N.inCompare ? N.inCompare(p.id) : false; return '<button type="button" class="btn sm ' + (wide ? '' : 'icon ') + 'cmpb" data-cmp="' + N.esc(p.id) + '" aria-pressed="' + on + '" aria-label="' + N.esc((wide ? N.t('pp.cmp') : N.t(on ? 'cmp.remove' : 'cmp.add')) + ': ' + N.pname(p)) + '" title="' + N.esc(N.t('cmp.add')) + '"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 4v16M17 4v16M3 8h8M13 16h8"/></svg>' + (wide ? '<span>' + N.t('pp.cmp') + '</span>' : '') + '</button>'; };
  N.noticeHtml = () => '<div class="notice"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><span>' + N.t(N.demoOn() ? 'notice' : 'notice2') + '</span></div>';
  N.demoTag = txt => '<span class="tag-demo">' + (txt || N.t('demo.tag')) + '</span>';
  N.enOnly = key => (S.lang === 'en' ? '' : '<div class="notice lang"><span>' + N.t(key || 'lang.enOnly') + '</span></div>');

  /* modal, confirm, toast */
  let lastFocus = null;
  N.modal = function (html, wide) {
    const m = document.getElementById('modal'), b = document.getElementById('modalBox');
    lastFocus = document.activeElement;
    b.className = 'box' + (wide ? ' wide' : ''); b.innerHTML = html; m.hidden = false;
    requestAnimationFrame(() => m.classList.add('on'));
    const f = b.querySelector('input:not([type=hidden]),select,textarea,button:not([data-close])') || b.querySelector('button'); if (f) setTimeout(() => f.focus(), 30);
    return b;
  };
  N.closeModal = function () { const m = document.getElementById('modal'); if (m.hidden) return; m.classList.remove('on'); m.hidden = true; if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); };
  N.confirm = function (o) { // {title, body, ok, danger} → Promise<boolean>
    return new Promise(res => {
      const b = N.modal('<h3 id="modalTitle">' + N.esc(o.title) + '</h3><p class="muted" style="margin:10px 0 20px">' + N.esc(o.body || '') + '</p><div class="row end"><button class="btn" data-no>' + N.t('c.cancel') + '</button><button class="btn ' + (o.danger ? 'danger-solid' : 'pri') + '" data-yes>' + N.esc(o.ok || N.t('c.confirm')) + '</button></div>');
      b.querySelector('[data-no]').addEventListener('click', () => { N.closeModal(); res(false); });
      b.querySelector('[data-yes]').addEventListener('click', () => { N.closeModal(); res(true); });
    });
  };
  let tt = 0;
  N.toast = function (msg, kind, action) { // action: {label, fn} adds one button (e.g. Undo) and keeps the toast up longer
    const e = document.getElementById('toast'); e.textContent = msg; e.className = 'toast on ' + (kind || '') + (action ? ' act' : '');
    if (action) { const b = document.createElement('button'); b.type = 'button'; b.className = 'toast-btn'; b.textContent = action.label; b.addEventListener('click', () => { clearTimeout(tt); e.className = 'toast'; action.fn(); }); e.appendChild(b); }
    clearTimeout(tt); tt = setTimeout(() => { e.className = 'toast ' + (kind || ''); }, action ? 7000 : 2800);
  };
  N.audit = function (action, detail) { S.audit.unshift({ t: Date.now(), who: 'Demo Admin', action, detail }); S.audit = S.audit.slice(0, 300); N.save(); };

  /* ---------- charts ---------- */
  const observers = [];
  N.clearCharts = () => { while (observers.length) observers.pop().disconnect(); };
  N.lineChart = function (box, cfg) {
    box.innerHTML = '<svg role="img" aria-label="' + N.esc(cfg.label || 'Chart') + '"></svg><div class="tip" hidden></div>';
    const svg = box.querySelector('svg'), tip = box.querySelector('.tip'), all = [];
    cfg.series.forEach(s => s.pts.forEach(p => all.push(p)));
    (cfg.band || []).forEach(p => all.push({ t: p.t, v: p.lo }, { t: p.t, v: p.hi }));
    if (!all.length) { box.innerHTML = '<div class="empty small">' + N.t('chart.noData') + '</div>'; return; }
    const yf = cfg.yFmt || N.fmt;
    let X, Y, W, first = true;
    const draw = () => {
      W = box.clientWidth; const H = box.clientHeight; if (!W || !H) return;
      const narrow = W < 520, pl = narrow ? 8 : 64, pr = 12, pt = 12, pb = 28;
      let t0 = Math.min.apply(null, all.map(p => p.t)), t1 = Math.max.apply(null, all.map(p => p.t)); if (t1 === t0) { t0 -= DAY; t1 += DAY; }
      let v0 = Math.min.apply(null, all.map(p => p.v)), v1 = Math.max.apply(null, all.map(p => p.v));
      const padv = (v1 - v0) * 0.08 || v1 * 0.05 || 1; v0 = Math.max(0, v0 - padv); v1 += padv;
      const raw = (v1 - v0) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / mag, step = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag;
      v0 = Math.floor(v0 / step) * step; v1 = v0 + Math.ceil((v1 - v0) / step) * step;
      const nT = Math.max(1, Math.round((v1 - v0) / step));
      X = t => pl + (t - t0) / (t1 - t0) * (W - pl - pr); Y = v => pt + (1 - (v - v0) / (v1 - v0)) * (H - pt - pb);
      let h = '';
      for (let i = 0; i <= nT; i++) {
        const v = v0 + step * i, y = Y(v);
        h += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" stroke="var(--line)"/>';
        if (!narrow) h += '<text x="' + (pl - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="12" fill="var(--muted)">' + N.esc(yf(v)) + '</text>';
        else if (i === nT || i === 0) h += '<text x="' + (pl + 2) + '" y="' + (y - 4) + '" font-size="11" fill="var(--muted)">' + N.esc(yf(v)) + '</text>';
      }
      const nt = narrow ? 3 : 5;
      for (let i = 0; i < nt; i++) { const t = t0 + (t1 - t0) * (i + 0.5) / nt, d = new Date(t); h += '<text x="' + X(t) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="12" fill="var(--muted)">' + d.getDate() + ' ' + N.mon(d.getMonth()) + ((t1 - t0) > 200 * DAY ? ' ’' + String(d.getFullYear()).slice(2) : '') + '</text>'; }
      if (cfg.band && cfg.band.length > 1) {
        const top = cfg.band.map(p => X(p.t) + ',' + Y(p.hi)).join(' '), bot = cfg.band.slice().reverse().map(p => X(p.t) + ',' + Y(p.lo)).join(' ');
        h += '<polygon class="ch-band" points="' + top + ' ' + bot + '" fill="var(--green)" opacity=".13"/>';
      }
      cfg.series.forEach(s => {
        if (!s.pts.length) return;
        h += '<polyline class="ch-line' + (first ? ' draw' : '') + '" pathLength="1" fill="none" stroke="' + s.color + '" stroke-width="' + (s.w || 2.4) + '" stroke-linejoin="round" stroke-linecap="round"' + (s.dash ? ' stroke-dasharray="4 4"' : '') + ' points="' + s.pts.map(p => X(p.t).toFixed(1) + ',' + Y(p.v).toFixed(1)).join(' ') + '"/>';
        if (s.pts.length < 40 && !s.dash) h += s.pts.map(p => '<circle cx="' + X(p.t) + '" cy="' + Y(p.v) + '" r="2.6" fill="' + s.color + '"/>').join('');
      });
      h += '<line class="hl" x1="0" x2="0" y1="' + pt + '" y2="' + (H - pb) + '" stroke="var(--ink)" opacity="0" stroke-dasharray="3 3"/>';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.innerHTML = h; first = false;
    };
    const ro = new ResizeObserver(draw); ro.observe(box); observers.push(ro); draw();
    const main = cfg.series[0];
    box.addEventListener('pointermove', e => {
      if (!X || !main.pts.length) return;
      const r = box.getBoundingClientRect(), x = e.clientX - r.left;
      let best = main.pts[0], bd = Infinity; for (const p of main.pts) { const d = Math.abs(X(p.t) - x); if (d < bd) { bd = d; best = p; } }
      const hl = svg.querySelector('.hl'); if (hl) { hl.setAttribute('x1', X(best.t)); hl.setAttribute('x2', X(best.t)); hl.setAttribute('opacity', '.5'); }
      tip.hidden = false; tip.textContent = N.date(best.t) + ' · ' + (cfg.tipFmt ? cfg.tipFmt(best) : yf(best.v));
      tip.style.left = Math.min(Math.max(X(best.t) - tip.offsetWidth / 2, 0), W - tip.offsetWidth) + 'px'; tip.style.top = Math.max(0, Y(best.v) - 42) + 'px';
    });
    box.addEventListener('pointerleave', () => { tip.hidden = true; const hl = svg.querySelector('.hl'); if (hl) hl.setAttribute('opacity', '0'); });
  };
  N.bars = function (rows, o) {
    o = o || {};
    const max = o.max || Math.max.apply(null, rows.map(r => r.v).concat([1]));
    return '<div class="bars">' + rows.map(r => '<div class="b"><span>' + N.esc(r.k) + (r.sub ? '<br><span class="tiny muted">' + N.esc(r.sub) + '</span>' : '') + '</span><span class="track"><span class="fill ' + (r.cls || '') + '" style="width:' + Math.max(1.5, (r.v / max) * 100).toFixed(1) + '%"></span></span><span class="v">' + N.esc(r.label != null ? r.label : r.v) + '</span></div>').join('') + '</div>';
  };

  /* CSV */
  N.csvParse = function (text) {
    const rows = []; let row = [], cur = '', q = false;
    text = String(text).replace(/^﻿/, '');
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true; else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(r => r.some(c => c.trim() !== ''));
  };
  N.csvLine = a => a.map(v => { v = v == null ? '' : String(v); if (/^[=+\-@]/.test(v) && isNaN(+v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',');

  /* downloads capability with copy fallback */
  N.downloads = null;
  if (window.claude && window.claude.use) { try { window.claude.use('downloads').then(d => { N.downloads = d; }).catch(() => { }); } catch (e) { } }
  N.saveFile = async function (filename, text) {
    if (N.downloads) {
      try { await N.downloads.save({ filename, data: text }); N.toast(N.t('c.savedFile', { f: filename }), 'ok'); return; }
      catch (e) { try { await N.downloads.save({ filename, data: new Blob([text], { type: 'text/plain' }) }); N.toast(N.t('c.savedFile', { f: filename }), 'ok'); return; } catch (e2) { } }
    }
    N.copy(text, N.t('c.dlFallback'));
  };
  N.copy = async function (text, msg) {
    try { await navigator.clipboard.writeText(text); N.toast(msg || N.t('c.copied'), 'ok'); }
    catch (e) { N.modal('<h3 id="modalTitle">' + N.t('c.copyManT') + '</h3><p class="small muted" style="margin:8px 0 12px">' + N.t('c.copyManD') + '</p><textarea style="min-height:240px;font-family:ui-monospace,monospace;font-size:13px">' + N.esc(text) + '</textarea><div class="row end" style="margin-top:14px"><button class="btn" data-close>' + N.t('c.close') + '</button></div>', true); }
  };

  N.rebuild();
})();
