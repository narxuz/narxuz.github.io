/* NARX real retailer data. Builds retailers, catalogue channels, products and price observations from the
   verified snapshots in real-data.js with the shared pipeline in parse.js, then layers moderator decisions
   (approve / reject / edit / mark outdated, approved matches, wizard imports, manual entries) saved per browser.
   Nothing here is invented: missing fields stay empty and are shown as "not provided by the source". */
(function () {
  'use strict';
  const P = window.NARX_PARSE, RAW = window.NARX_RAW;
  const R = window.NARX_REAL = {};
  const DAY = 864e5;

  R.RETAILERS = [
    { id: 'korzinka', name: 'Korzinka', group: 'korzinka', type: 'chain', format: 'Supermarket chain', verification: 'none', real: true, website: 'https://korzinka.uz', partner: false },
    { id: 'korzinka-mahalla', name: 'Korzinka Mahalla', group: 'korzinka', type: 'chain', format: 'Korzinka Mahalla', verification: 'none', real: true, website: 'https://korzinka.uz', partner: false, noData: true },
    { id: 'makro', name: 'Makro', group: 'makro', type: 'chain', format: 'Supermarket chain', verification: 'none', real: true, website: 'https://www.makromarket.uz', partner: false },
    { id: 'baraka', name: 'Baraka Market', group: 'baraka', type: 'chain', format: 'Supermarket chain', verification: 'none', real: true, website: 'https://barakamarket.uz', partner: false },
    { id: 'magnit', name: 'Magnit', group: 'magnit', type: 'chain', format: 'Supermarket chain', verification: 'none', real: true, website: 'https://magnit.uz/ru', partner: false }
  ];
  // Channels are where a price was published, not physical shops: no branch, address or district is implied.
  R.STORES = [
    { id: 'kz-cat', r: 'korzinka', branch: 'channel', district: '', scope: 'chain', real: true, verifiedLocation: false, source: 'korzinka' },
    { id: 'kzgo-cat', r: 'korzinka', branch: 'channel', district: '', scope: 'chain', real: true, verifiedLocation: false, source: 'korzinka' },
    { id: 'kz-day', r: 'korzinka', branch: 'channel', district: '', scope: 'chain', real: true, verifiedLocation: false, source: 'korzinka' }, // everyday prices, Tashkent
    { id: 'mk-net', r: 'makro', branch: 'channel', district: '', scope: 'chain', real: true, verifiedLocation: false, source: 'makro' },
    { id: 'mk-tash', r: 'makro', branch: 'channel', district: '', scope: 'region', real: true, verifiedLocation: false, source: 'makro' },
    { id: 'bk-net', r: 'baraka', branch: 'channel', district: '', scope: 'chain', real: true, verifiedLocation: false, source: 'baraka' },
    // magnit.uz publishes the prices of one shop, Magnit Tashkent City
    { id: 'mg-tc', r: 'magnit', branch: 'channel', district: '', scope: 'branch', real: true, verifiedLocation: false, source: 'magnit' },
    { id: 'kzm-ch', r: 'korzinka-mahalla', branch: 'channel', district: '', scope: 'chain', real: true, verifiedLocation: false, source: 'upload' }
  ].concat([['kz', 'korzinka'], ['kzgo', 'korzinka'], ['kzm', 'korzinka-mahalla'], ['mk', 'makro'], ['bk', 'baraka'], ['mg', 'magnit']].flatMap(([k, r]) => [
    // kept apart from official listings: shopper reports, third-party aggregators and in-store checks each have their own channel
    { id: k + '-com', r, branch: 'channel', district: '', scope: 'community', kind: 'community', real: true, verifiedLocation: false },
    { id: k + '-agg', r, branch: 'channel', district: '', scope: 'aggregator', kind: 'aggregator', real: true, verifiedLocation: false },
    { id: k + '-ver', r, branch: 'channel', district: '', scope: 'verified', kind: 'verified', real: true, verifiedLocation: false }
  ])).map(s => Object.assign({ address: null, coords: null }, s));

  // Source rows (js/real-rows.js) are loaded only for the team's tools; visitors get the finished catalogue (js/catalog.js), built from
  // the same rows by the same pipeline (tools/build-catalog.js).
  const rowsOf = k => (RAW[k] && RAW[k].rows) || [], countOf = k => RAW[k] ? RAW[k].meta.count || rowsOf(k).length : 0;
  const BATCH = { korzinka: 'kz-993', kzday: 'kz-day-20261223', makro: 'mk-20261217', baraka: 'bk-20261217', magnit: 'mg-20261222' };
  const LABEL = { korzinka: 'Korzinka catalogue issue 993', kzday: 'Korzinka everyday prices, Tashkent', makro: 'Makro website promotions', baraka: 'Baraka Market discount catalogue', magnit: 'Magnit website, Tashkent City shop' };
  const FROM = { korzinka: 'fromKorzinka', kzday: 'fromKorzinkaDay', makro: 'fromMakro', baraka: 'fromBaraka', magnit: 'fromMagnit' }, SRC = Object.keys(BATCH).filter(k => RAW[k]);
  R.BATCHES = SRC.map(k => ({ id: BATCH[k], retailer: RAW[k].meta.retailer, source: k, sourceType: RAW[k].meta.retailer === 'korzinka' ? 'official_catalogue' : 'official_online', url: RAW[k].meta.url, collectedAt: RAW[k].meta.collectedAt, rows: countOf(k), label: LABEL[k], base: true }));
  R.hasRows = () => rowsOf('korzinka').length > 0;
  R.candidates = function (which) {
    const out = [];
    SRC.filter(k => !which || which === k).forEach(k => rowsOf(k).forEach(r => out.push(Object.assign(P[FROM[k]](r, RAW[k].meta), { batch: BATCH[k] }))));
    return out;
  };
  // reviewed cross-chain matches: 'source|id' → group number
  R.linked = function () { const m = new Map(); (window.NARX_LINKS || []).forEach((g, i) => g.forEach(k => m.set(k, i))); return m; };
  const tsOf = c => {
    if (!c.observedAt) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(c.observedAt)) return P.dayStart(c.observedAt) + 12 * 36e5; // date-only source: shown without a time
    return new Date(c.observedAt).getTime();
  };
  R.tsOf = tsOf;

  // Index of what is already in the database, used by the import wizard to tell matched / new / updated apart.
  R.indexOf = function (items) {
    const bySrc = new Map(), byItem = new Map(), byKey = new Map();
    for (const it of items) {
      if (!it.x || it.state === 'duplicate' || it.state === 'failed') continue;
      bySrc.set(it.c.src + '|' + it.c.srcId, { pid: it.pid, price: it.c.price, old: it.c.old });
      (it.itemKeys || [it.itemKey]).forEach(k => { if (k && !byItem.has(k)) byItem.set(k, it.pid); });
      if (it.exactKey && !byKey.has(it.exactKey)) byKey.set(it.exactKey, { pid: it.pid, groups: new Set([P.group(it.c.retailer)]) });
    }
    return { bySrc, byItem, byKey };
  };

  // Records that depend on today's date: which promotions run, which ended, which have not started.
  function finish(prodList, recs, today) {
    const obs = [], upcoming = [], held = [];
    recs.forEach(o => {
      o.promoStatus = P.promoStatus({ from: o.validFrom, until: o.validUntil }, today);
      o.expired = o.promoStatus === 'expired';
      if (o.state === 'rejected' || o.state === 'review') held.push(o); else if (o.promoStatus === 'upcoming') upcoming.push(o); else obs.push(o);
    });
    // One shop, one price: while a chain's dated offer for a product runs, its everyday price for the same product steps back, and returns when the offer ends.
    const deal = new Set(); obs.forEach(o => { if (o.s === 'kz-cat' && !o.expired) deal.add(o.p); });
    return { products: prodList, obs: obs.filter(o => o.s !== 'kz-day' || !deal.has(o.p)), upcoming, held };
  }
  const own = o => !!o && (Array.isArray(o) ? o.length : Object.keys(o).length) > 0;
  // moderator work saved in this browser (approvals, imports, manual prices) needs the full pipeline
  R.localWork = S => own(S.realBatches) || own(S.realManual) || own(S.realState) || own(S.realMatches);

  // The finished catalogue. Columns are stored one by one: a constant, a dictionary with run lengths, or plain values (tools/build-catalog.js).
  R.unpack = function (t) {
    const n = t.n, out = new Array(n); for (let i = 0; i < n; i++) out[i] = {};
    for (const k in t.c) {
      const c = t.c[k];
      if ('k' in c) { for (let i = 0; i < n; i++) out[i][k] = c.k; }
      else if (c.d) { let i = 0; for (let j = 0; j < c.r.length; j += 2) { const v = c.d[c.r[j]]; for (let e = i + c.r[j + 1]; i < e; i++) out[i][k] = v; } }
      else { const v = c.v; for (let i = 0; i < n; i++) out[i][k] = v[i]; }
    }
    return out;
  };
  function fromCatalog(today) {
    const C = window.NARX_CATALOG, products = R.unpack(C.products), recs = R.unpack(C.offers);
    products.forEach(p => {
      p.name = p.nameRu; if (!p.nameUz) p.nameUz = p.nameRu; if (p.rawTitleUz === 0) p.rawTitleUz = p.nameUz; if (!p.rawTitle) p.rawTitle = p.nameRu;
      if (p.image) p.image = C.img[p.image[0]] + p.image.slice(1);
      p.a = [p.nameRu, p.nameUz, p.rawTitle === p.nameRu ? '' : p.rawTitle, p.brand, p.typeEn].filter(Boolean).join(' ');
    });
    let i = 0;
    products.forEach(p => { for (let e = i + p.offers; i < e; i++) {
      const o = recs[i]; o.p = p.id; if (!o.srcId) o.srcId = p.id.slice(3); if (!o.titleRaw) o.titleRaw = p.rawTitle;
      o.id = o.batch + ':' + o.srcId + '@' + o.s; o.log = []; o.original = null;
    } delete p.offers; });
    return Object.assign(finish(products, recs, today), { res: null, possible: [], aggUnmatched: [], cross: C.cross, report: C.report, alias: C.alias, benchmarks: benchmarks() });
  }
  const benchmarks = () => RAW.xalqsavati.rows.map(([cat, price, unit, retailer]) => ({ cat, price, unit, retailer, flag: price > 200000 && /кг/.test(unit) && /арбуз/i.test(cat) ? 'implausible' : null }));

  // Turn a pipeline result + moderator state into app records.
  R.build = function (S, today) {
    if (window.NARX_CATALOG && !R.hasRows()) return fromCatalog(today);
    const extra = [];
    (S.realBatches || []).forEach(b => (b.cands || []).forEach(c => { if (b.approved && b.approved.includes(c.srcId)) extra.push(c); }));
    (S.realManual || []).forEach(m => { if (m.state === 'approved') extra.push(m.c); });
    extra.forEach(c => { if (c.retailer === 'korzinka-go') c.retailer = 'korzinka'; }); // older saved items
    const res = P.process(R.candidates().concat(extra), { today, linked: R.linked() });
    const state = S.realState || {}, matches = S.realMatches || {};
    // moderator-approved cross-retailer matches: merge product b into a
    const alias = {}, link = {}; Object.keys(matches).forEach(k => { const m = matches[k]; if (m && m.state === 'approved') alias[m.b] = m.a; });
    const pidOf = pid => { let x = pid, n = 0; while (alias[x] && n++ < 5) x = alias[x]; return x; };
    const has = (name, brand) => String(name || '').toLowerCase().includes(String(brand).toLowerCase());
    const products = new Map(), recs = [], RU = window.NARX_NAMES_RU || {}, EN = Object.assign({}, window.NARX_NAMES_EN, window.NARX_NAMES_EN_DAY), UZ = window.NARX_NAMES_UZ || {}, UZC = window.NARX_NAMES_UZC || {};
    const uzq = v => v && v.replace(/([oOgG])['`´ʻʼ’‘](?=[a-zA-Z\s,.»)]|$)/g, '$1‘').replace(/([a-zA-Z])['`´ʻʼ](?=[a-zA-Z])/g, '$1’'); // one kind of apostrophe in Uzbek names
    const latin = v => !!v && /[a-z]{3}/i.test(v);
    // brand names in capitals read as ordinary words ("BORJOMI" → "Borjomi"), quotes follow each language
    const calm = v => v && v.replace(/HEAD\s?&\s?SHOULDERS/g, 'Head & Shoulders').replace(/\bASL BARAKA\b/g, 'Asl Baraka').replace(/\bFRUTONYANYA\b/g, 'FrutoNyanya').replace(/\b[A-Z]{4,}\b/g, w => (/^(ITLV|GOST|ROCS)$/.test(w) ? w : w[0] + w.slice(1).toLowerCase()));
    const quo = (v, a, b) => v && v.replace(/"([^"]+)"/g, a + '$1' + b).replace(/(^|\s)'([^'‘’]{2,40})['‘’](?=[\s,]|$)/g, '$1' + a + '$2' + b);
    for (const it of res.items) {
      if (!it.x || it.state === 'duplicate' || it.state === 'failed') continue;
      const st = state[it.id] || {};
      const c = it.c, x = it.x;
      const pid = pidOf(it.pid);
      // product record (first, approved item defines the product)
      if (!products.has(pid)) {
        const ru = RU[pid] || P.clean(c.titleRu), z = x.size.size || (RU[pid] && !x.size.conflict && P.parseSize(ru)) || null, uzOwn = c.titleUz && c.titleUz !== c.titleRu && latin(c.titleUz);
        products.set(pid, {
          id: pid, real: true, rawTitleUz: uzOwn ? P.clean(c.titleUz) : null, nameRu: ru, nameUz: uzq(UZC[pid] || (UZ[pid] && !uzOwn ? UZ[pid] : P.clean(c.titleUz || c.titleRu))), nameEn: EN[pid] || c.titleEn || null, name: ru, rawTitle: c.titleRu,
          brand: x.brand, cat: x.type ? x.type.cat : 'unsorted', type: x.type ? x.type.type : null, typeEn: x.type ? x.type.en : null, fam: x.type ? x.type.fam : 'box',
          qty: z ? z.qty : null, unit: z ? z.unit : null, perKg: !!(z && z.perKg), count: z && z.count || null, each: z && z.each || null, approx: !!(z && z.approx), nappySize: z && z.size || null,
          variant: '', a: '', barcode: c.barcode || null, image: c.image, ch: 'real',
          sizeFrom: x.size.from, sizeNotes: x.size.notes, sources: [], retailers: []
        });
        if ((x.size.notes || []).includes('case_pack')) { const q = products.get(pid), one = v => v && v.replace(/\d+\s*[×xх*]\s*(?=\d)/i, ''); q.nameRu = one(q.nameRu); q.name = q.nameRu; q.nameUz = one(q.nameUz); q.nameEn = one(q.nameEn); }
      }
      const p = products.get(pid);
      if (!p.sources.includes(c.src)) p.sources.push(c.src);
      if (!p.retailers.includes(c.retailer)) p.retailers.push(c.retailer);
      if (it.pid !== pid || it.matchedBy === 'reviewed_match') { const own0 = (c.src === 'makro' ? 'mk-' : c.src === 'korzinka' ? 'kz-' : c.src === 'baraka' ? 'bk-' : 'mg-') + c.srcId; if (own0 !== pid) link[own0] = pid; }
      // a product found in several chains takes what the first one lacks: a photo, a barcode, a brand, an Uzbek or English name
      if (!p.image && c.image) p.image = c.image;
      if (!p.barcode && c.barcode) p.barcode = c.barcode;
      if (x.brand && x.brand !== p.brand && (!p.brand || (!has(p.nameRu, p.brand) && has(p.nameRu, x.brand)))) p.brand = x.brand; // "Сок ERMAK" in one chain, "Asil" on the pack and in the other
      if (!p.nameEn && c.titleEn) p.nameEn = c.titleEn;
      if (!latin(p.nameUz) && latin(c.titleUz)) { p.nameUz = uzq(P.clean(c.titleUz)); }
      const edited = st.edit || null;
      const price = edited && edited.price != null ? edited.price : c.price;
      const old = edited && 'old' in edited ? edited.old : c.old;
      const promo = old > 0 && price > 0 && old > price;
      const o = {
        id: it.id, p: pid, s: c.store, r: c.retailer, price, cur: 'UZS', t: tsOf(c), real: true, dateOnly: !!c.observedDateOnly,
        src: c.sourceType, srcName: c.src, batch: c.batch, sourceUrl: c.sourceUrl, image: c.image, section: c.section, sectionEn: c.sectionEn, sectionUz: c.sectionUz,
        regular: old > 0 ? old : null, promoPrice: promo ? price : null, discount: promo ? P.discount(old, price) : null, stated: c.stated,
        mechanic: c.mechanic, badge: c.badge || null, conditions: c.conditions || [], loyalty: c.loyalty, region: c.region,
        validFrom: c.validity && c.validity.from || null, validUntil: c.validity && c.validity.until || null, validityBasis: c.validity && c.validity.basis || null,
        issues: x.issues, titleRaw: c.titleRu, titleUzRaw: c.titleUz, srcId: c.srcId,
        state: st.status || (it.state === 'review' ? 'review' : 'auto'), edited: !!edited, matchedBy: it.matchedBy || null, promo: promo,
        original: edited ? { price: c.price, old: c.old } : null, log: st.log || []
      };
      o.outdatedMark = st.status === 'outdated';
      recs.push(o);
    }
    // products that only have held / upcoming records are still listed (so they can be searched), without a live price
    const prodList = Array.from(products.values());
    prodList.forEach(p => { if (p.retailers.length > 1 && P.PRIVATE_LABELS[p.brand]) p.brand = null; }); // the same fruit in two chains is not one chain's own brand
    prodList.forEach(p => { p.nameRu = calm(p.nameRu); p.name = p.nameRu; p.nameUz = calm(quo(p.nameUz, '«', '»')); p.nameEn = calm(quo(p.nameEn, '“', '”')); });
    prodList.forEach(p => { p.a = [p.nameRu, p.nameUz, p.rawTitle === p.nameRu ? '' : p.rawTitle, p.brand, p.typeEn].filter(Boolean).join(' '); });
    // aggregator cross-checks: exact title match within the same retailer only
    const cross = {}, aggUnmatched = [];
    const titleIdx = new Map(); res.items.forEach(it => { if (it.x && it.state !== 'duplicate') titleIdx.set(P.group(it.c.retailer) + '|' + P.norm(it.c.titleRu), it); });
    ['makro', 'korzinka'].forEach(rk => {
      const h = RAW.hopchik[rk]; if (!h) return;
      h.rows.forEach(([title, price, old, pct, range, note]) => {
        const hit = titleIdx.get(rk + '|' + P.norm(title));
        const rec = { source: 'hopchik', retailer: rk, title, price, old, pct, range, note: note || null, url: h.source, collectedAt: h.aggregator_collected_at, observedAt: h.observed_at };
        if (hit) { const pid = pidOf(hit.pid); rec.official = hit.c.price; rec.same = hit.c.price === price; (cross[pid] = cross[pid] || []).push(rec); }
        else aggUnmatched.push(rec);
      });
    });
    return Object.assign(finish(prodList, recs, today), { res, cross, aggUnmatched, benchmarks: benchmarks(), report: res.report, possible: res.possible, alias: Object.assign(link, alias) });
  };

  // Promotion validity text helper
  R.daysLeft = (o, today) => o.validUntil ? Math.round((P.dayStart(o.validUntil) - today) / DAY) : null;
})();
