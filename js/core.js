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

  /* ---------- per-viewer state (stand-in for a database; see About → What needs a backend) ---------- */
  const KEY = 'narx.v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  const S = N.S = Object.assign({
    lang: 'en', district: '', baskets: null, active: null, history: [],
    extraProducts: [], productEdits: {}, merged: {}, images: {}, extraCats: [],
    retailerState: {}, extraRetailers: [], extraStores: [], extraObs: [], obsState: {},
    queue: null, audit: [], regs: [], userRoles: {}, waitlist: [], bizAvail: {}, suggestions: [], adminOk: false,
    realState: {}, realMatches: {}, realBatches: [], realManual: [], realUploads: [], freshCfg: { fresh: 1, recent: 3, aging: 14 },
    opt: { max: 2, area: '', priority: 40, trip: 12000, mins: 25, vot: 0, freshOnly: true }
  }, saved);
  if (!['en', 'ru', 'uz'].includes(S.lang)) S.lang = 'en';
  N.save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } };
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
  N.where = s => !s ? '' : s.real ? N.t({ region: 'ch.regionWide', community: 'ch.communityWhere', aggregator: 'ch.aggWhere', verified: 'ch.verWhere' }[s.scope] || 'ch.chainWide') : N.dn(s.district);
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
      return (p.approx ? '≈ ' : '') + (p.nappySize ? N.t('u.size', { n: p.nappySize }) + ' · ' : '') + one(p);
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
    N.products = (REAL ? REAL.products : []).concat(SH.products).concat(DEMO ? D.PRODUCTS : []).map(p => Object.assign({}, p, S.productEdits[p.id] || {})).concat(S.extraProducts).filter(p => !S.merged[p.id]);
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
    N.upcoming = REAL ? REAL.upcoming.filter(o => N.P[o.p]) : [];
    N.held = REAL ? REAL.held : [];
    buildSearchIndex();
  };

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
  N.stats = function (pid, o) {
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
    return st;
  };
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
  N.norm = s => String(s || '').toLowerCase().replace(/[ʻʼ’‘'`]/g, '').replace(/[а-яёўқғҳ]/g, c => (TRL[c] == null ? c : TRL[c])).replace(/[^a-z0-9.%]+/g, ' ').trim();
  const toks = s => N.norm(s).split(' ').filter(Boolean);
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const v = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { let prev = v[0]; v[0] = i; for (let j = 1; j <= b.length; j++) { const tmp = v[j]; v[j] = Math.min(v[j] + 1, v[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = tmp; } }
    return v[b.length];
  }
  let IDX = [], CIDX = [], VOCAB = [];
  function buildSearchIndex() {
    const all3 = (map, k) => (map[k] || []).join(' ');
    IDX = N.products.map(p => {
      const c = N.C[p.cat], par = c && c.parent ? N.C[c.parent] : null;
      return {
        p, f: [
          [toks(p.name + ' ' + (p.nameUz || '') + ' ' + (p.nameEn || '') + ' ' + (p.brand || '') + ' ' + p.variant + ' ' + all3(L.PN, p.id) + ' ' + all3(L.VN, p.variant)), 3],
          [toks(p.a + ' ' + (p.real ? (p.typeEn || '') + ' ' + all3(L.TY || {}, p.type) : p.fam)), 2.4],
          [toks((c ? c.name : '') + ' ' + (par ? par.name : '') + ' ' + all3(L.CN, p.cat) + ' ' + (D.CAT_ALIASES[p.cat] || '')), 1.2]
        ]
      };
    });
    CIDX = N.cats.filter(c => c.parent).map(c => ({ c, t: toks(c.name + ' ' + all3(L.CN, c.id) + ' ' + (D.CAT_ALIASES[c.id] || '')) }));
    const v = new Set(); IDX.forEach(x => x.f.forEach(([t]) => t.forEach(w => { if (w.length > 2) v.add(w); }))); VOCAB = Array.from(v);
  }
  function tokScore(q, list) {
    let best = 0;
    for (const w of list) {
      let s = 0;
      if (w === q) s = 3; else if (w.startsWith(q)) s = 2.4; else if (q.length >= 3 && w.includes(q)) s = 1.4;
      else if (q.length >= 4 && lev(q, w) <= (q.length >= 7 ? 2 : 1)) s = 1;
      if (s > best) best = s;
    }
    return best;
  }
  N.searchScored = function (q) { // [{p, score, name}] — score counts only the query tokens (name match ×3, type ×2.4, category ×1.2)
    const qt = toks(q); if (!qt.length) return [];
    const out = [];
    for (const x of IDX) {
      let total = 0, ok = true, name = 0, type = 0, strong = 0, exact = 0;
      for (const t of qt) {
        let b = 0; for (const [list, w] of x.f) { const v = tokScore(t, list) * w; if (v > b) b = v; }
        const nm = tokScore(t, x.f[0][0]), ty = tokScore(t, x.f[1][0]);
        if (nm) name++; if (ty) type++; if (nm || ty) strong++; if (nm >= 2.4 || ty >= 2.4) exact++;
        if (!b) { ok = false; break; } total += b;
      }
      if (ok) out.push({ p: x.p, score: total + (N.offers(x.p.id).length ? 0.5 : 0) + (x.p.real ? 0.3 : 0), name, type, strong, exact, n: qt.length });
    }
    out.sort((a, b) => b.score - a.score || a.p.name.localeCompare(b.p.name));
    return out;
  };
  N.search = function (q, limit) { const out = N.searchScored(q); return (limit ? out.slice(0, limit) : out).map(x => x.p); };
  N.knownWord = w => { const t = toks(w)[0]; return !!t && IDX.some(x => x.f.some(([list]) => tokScore(t, list) > 0)); };
  N.searchCats = q => { const qt = toks(q); return qt.length ? CIDX.filter(x => qt.every(t => tokScore(t, x.t) > 0)).map(x => x.c) : []; };
  const DYM_SKIP = new Set(['dona', 'ta', 'sht', 'pcs', 'pc', 'g', 'gr', 'kg', 'ml', 'l', 'litr', 'pack', 'paket', 'шт', 'гр', 'г', 'кг', 'мл', 'л', 'уп', 'vazn', 'vazni', 'ves', 'вес', 'kun']);
  N.didYouMean = function (q) {
    const out = [];
    // A suggestion must be a real near-miss: units and counting words ("dona", "sht"…) are never suggested, one typo is allowed,
    // two only for longer words of about the same length and the same first letter (so "danone" never becomes "dona").
    for (const t of toks(q)) { if (/\d/.test(t)) continue; let best = null, bd = 9; for (const w of VOCAB) { if (DYM_SKIP.has(w) || /\d/.test(w)) continue; const d = lev(t, w); if (d < bd) { bd = d; best = w; } }
      if (best && (bd <= 1 && t.length >= 3 || bd === 2 && t.length >= 6 && Math.abs(t.length - best.length) <= 1 && t[0] === best[0])) out.push(best); }
    return out.length ? out.join(' ') : null;
  };
  N.popular = () => ['milk', 'rice', 'eggs', 'oil', 'sugar', 'potatoes', 'flour', 'bread'].map(k => N.t('search.q.' + k));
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
  N.logo = function (h, variant) { // horizontal lockup; fills follow currentColor so it adapts to light / dark surfaces
    const B = window.NARX_BRAND, cut = variant === 'dark' ? 'var(--band)' : 'var(--logo-cut, var(--bg))';
    const sym = B.symbol({ fg: 'currentColor', cutColor: '__CUT__' }).replace('stroke="__CUT__"', 'style="stroke:' + cut + '"');
    return '<svg class="logo-svg" height="' + h + '" viewBox="0 0 252 64" role="img" aria-label="NARX">' + sym + '<g transform="translate(76 12) scale(1.1)">' + B.wordmark('currentColor') + '</g></svg>';
  };
  N.mark = function (h) {
    const sym = window.NARX_BRAND.symbol({ fg: 'currentColor', cutColor: '__CUT__' }).replace('stroke="__CUT__"', 'style="stroke:var(--logo-cut, var(--bg))"');
    return '<svg class="logo-svg" width="' + h + '" height="' + h + '" viewBox="0 0 64 64" aria-hidden="true">' + sym + '</svg>';
  };

  /* ---------- components ---------- */
  N.icon = function (p, size) {
    size = size || 56;
    if (S.images[p.id]) return '<span class="pimg" style="width:' + size + 'px;height:' + size + 'px"><img src="' + N.esc(S.images[p.id]) + '" alt="" loading="lazy" width="' + size + '" height="' + size + '"></span>';
    // Real products: the retailer's own product photo, shown from the retailer's server (not copied) and credited on the product page.
    // If the photo cannot load (offline, blocked by a page's security policy, removed by the retailer) the illustration underneath stays.
    const art = window.NARX_ART.svg(p, Math.round(size * 0.86));
    if (p.real && p.image && /^https:\/\//.test(p.image)) return '<span class="pimg has-ph" style="width:' + size + 'px;height:' + size + 'px">' + art +
      '<img class="ph" src="' + N.esc(p.image) + '" alt="' + N.esc(N.pname(p)) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="' + size + '" height="' + size + '"></span>';
    return '<span class="pimg" style="width:' + size + 'px;height:' + size + 'px" role="img" aria-label="' + N.esc(N.t('c.illus', { n: N.pname(p) })) + '">' + art + '</span>';
  };
  // who published a product photo, from its address (for the credit line on product pages)
  // the NARX Telegram bot (answers with the same prices as the site, from data/prices.json)
  N.BOT_URL = 'https://t.me/narxuzb_bot';
  N.photoBy = url => /korzinka\.uz/.test(url || '') ? 'Korzinka' : /makromarket\.uz/.test(url || '') ? 'Makro' : /barakamarket\.uz/.test(url || '') ? 'Baraka Market' : null;
  // a photo that fails to load is removed, so the illustration under it shows
  document.addEventListener('load', e => { const el = e.target; if (el && el.tagName === 'IMG' && el.classList.contains('ph') && el.parentNode) el.parentNode.classList.add('ph-ok'); }, true);
  let phOk = 0, phErr = 0, phNote = false;
  document.addEventListener('load', e => { const el = e.target; if (el && el.tagName === 'IMG' && el.classList.contains('ph')) phOk++; }, true);
  document.addEventListener('error', e => { const el = e.target; if (el && el.tagName === 'IMG' && el.classList.contains('ph')) { const w = el.parentNode; el.remove(); if (w) w.classList.remove('has-ph'); phErr++; photoNote(); } }, true);
  // Some hosts (e.g. the Claude artifact preview) block every image from other sites by their security policy. Then no retailer photo
  // can show, so say so once and point to the public site, where the same pages show the photos.
  function photoNote() {
    if (phNote || phOk || phErr < 3 || /(^|\.)(narxuz\.org|narxuz\.github\.io)$/.test(location.hostname)) return;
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
  N.productCard = function (p, o) {
    o = o || {};
    const st = N.stats(p.id, o.filter), u = N.unitInfo(p), b = st.best;
    let priceHtml;
    if (st.count) {
      const disc = b.o.discount ? '<span class="chip promo">−' + b.o.discount + '%</span>' : '';
      const unit = u.unknown ? '<span class="tiny muted">' + N.t('c.unitNA') + '</span>' : '<span class="tiny muted num">' + N.uzs(N.unitPrice(p, st.min)) + ' / ' + N.esc(u.label) + '</span>';
      priceHtml = '<div class="pc-price"><span class="tiny muted">' + N.t(st.count > 1 ? 'c.lowestListed' : 'c.listedAt') + ' <b class="ink">' + N.esc(N.rname(b.s.ret)) + '</b></span>' +
        '<div class="row" style="gap:8px;align-items:baseline"><b class="price num">' + N.uzs(st.min) + '</b>' + (b.o.regular && b.o.discount ? '<s class="tiny muted num">' + N.uzs(b.o.regular) + '</s>' : '') + disc + '</div>' + unit + '</div>';
    } else {
      const up = (N.upcoming || []).filter(x => x.p === p.id)[0];
      priceHtml = '<div class="pc-price"><span class="small muted">' + N.t(up ? 'c.promoFrom' : 'c.noRecent', up ? { d: N.isoDate(up.validFrom) } : null) + '</span>' + (st.outdated ? '<span class="tiny muted">' + N.t('c.outdatedN', { n: st.outdated }) + '</span>' : '') + '</div>';
    }
    const chips = st.count ? '<span class="chips">' + N.statusChip(b.o) + N.freshChip(b.o.t, b.o) + '</span>' : (p.real ? '' : '<span class="chips"><span class="chip demo">' + N.t('sl.demo') + '</span></span>');
    return '<article class="pcard"><div class="pc-top">' + N.icon(p, 64) + '<div class="stack-s" style="flex:1;min-width:0"><h3><a href="#p-' + N.esc(p.id) + '">' + N.esc(N.pname(p)) + '</a></h3>' +
      '<div class="meta">' + N.esc(N.brand(p)) + ' · ' + N.esc(N.pack(p)) + (p.real && p.typeEn ? ' · ' + N.esc(N.ptype(p)) : '') + '</div></div></div>' + priceHtml + chips +
      (st.count > 1 ? '<div class="pc-meta tiny muted"><span>' + N.t('c.storesCompared', { n: N.pl(st.count, 'w.store') }) + '</span></div>' : '') +
      '<div class="foot"><a class="btn sm" href="#p-' + N.esc(p.id) + '">' + N.t(st.count > 1 ? 'c.compare' : 'c.details') + '</a>' + N.cmpBtn(p) + '<button class="btn sm icon" data-add="' + N.esc(p.id) + '" aria-label="' + N.esc(N.t('c.add') + ': ' + N.pname(p)) + '" title="' + N.t('c.add') + '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div></article>';
  };
  N.cmpBtn = (p, wide) => { const on = N.inCompare ? N.inCompare(p.id) : false; return '<button type="button" class="btn sm ' + (wide ? '' : 'icon ') + 'cmpb" data-cmp="' + N.esc(p.id) + '" aria-pressed="' + on + '" aria-label="' + N.esc(N.t(on ? 'cmp.remove' : 'cmp.add') + ': ' + N.pname(p)) + '" title="' + N.esc(N.t('cmp.add')) + '"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 4v16M17 4v16M3 8h8M13 16h8"/></svg>' + (wide ? '<span>' + N.t('cmp.add') + '</span>' : '') + '</button>'; };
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
