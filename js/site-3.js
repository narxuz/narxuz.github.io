/* js/real.js */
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
  const BATCH = { korzinka: 'kz-993', kzday: 'kz-day-20261225', makro: 'mk-20261217', baraka: 'bk-20261224', magnit: 'mg-20261225' };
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

;
/* js/staples.js */
/* NARX basic basket: the staple products whose prices are collected in stores, so every store is compared on the same items.
   Each item says exactly what to record:
   - rule 'cheap': the cheapest product on the shelf that matches the spec (any brand); the brand and pack size are written down
                  and stores are compared per unit (per kg, per litre, per piece).
   - rule 'brand': one exact branded product, the same in every store (like-for-like check).
   - rule 'loose': sold by weight; record the price per kg shown on the shelf label.
   u = comparison unit, std = how much of it one basket contains (the basket total uses std × price per unit).
   No prices live here: they come only from in-store checks. */
(function () {
  'use strict';
  const G = [
    ['dairy', ['Dairy and eggs', 'Молочные продукты и яйца', 'Sut mahsulotlari va tuxum']],
    ['grains', ['Bread and grains', 'Хлеб и крупы', 'Non va yorma']],
    ['oil', ['Oil, sugar and salt', 'Масло, сахар и соль', 'Yog‘, shakar va tuz']],
    ['meat', ['Meat and poultry', 'Мясо и птица', 'Go‘sht va parranda']],
    ['veg', ['Vegetables and fruit', 'Овощи и фрукты', 'Sabzavot va mevalar']],
    ['other', ['Drinks and household', 'Напитки и бытовое', 'Ichimliklar va ro‘zg‘or']]
  ];
  // [id, group, rule, unit, std, default pack {q, u}, name [en,ru,uz], spec [en,ru,uz]]
  const L = [
    ['milk', 'dairy', 'cheap', 'l', 1, { q: 1, u: 'l' }, ['Milk', 'Молоко', 'Sut'], ['Pasteurised, 2.5–3.2% fat, pack of 0.9–1 L', 'Пастеризованное, 2,5–3,2%, упаковка 0,9–1 л', 'Pasterizatsiyalangan, 2,5–3,2%, 0,9–1 l qadoq']],
    ['kefir', 'dairy', 'cheap', 'l', 1, { q: 1, u: 'l' }, ['Kefir', 'Кефир', 'Kefir'], ['2.5–3.2% fat, pack of 0.9–1 L', '2,5–3,2%, упаковка 0,9–1 л', '2,5–3,2%, 0,9–1 l qadoq']],
    ['qatiq', 'dairy', 'cheap', 'l', 0.5, { q: 0.5, u: 'l' }, ['Qatiq', 'Катык', 'Qatiq'], ['Any fat level, pack of 0.4–1 L', 'Любой жирности, упаковка 0,4–1 л', 'Istalgan yog‘lilik, 0,4–1 l qadoq']],
    ['smetana', 'dairy', 'cheap', 'kg', 0.4, { q: 400, u: 'g' }, ['Sour cream', 'Сметана', 'Smetana'], ['15–20% fat, pack of 350–500 g', '15–20%, упаковка 350–500 г', '15–20%, 350–500 g qadoq']],
    ['tvorog', 'dairy', 'cheap', 'kg', 0.5, { q: 500, u: 'g' }, ['Cottage cheese', 'Творог', 'Tvorog'], ['5–9% fat, packed', '5–9%, в упаковке', '5–9%, qadoqlangan']],
    ['butter', 'dairy', 'cheap', 'kg', 0.2, { q: 200, u: 'g' }, ['Butter', 'Сливочное масло', 'Sariyog‘'], ['72.5–82.5% fat, real butter (not spread)', '72,5–82,5%, настоящее масло (не спред)', '72,5–82,5%, haqiqiy sariyog‘ (spred emas)']],
    ['cheese', 'dairy', 'cheap', 'kg', 0.3, { q: 1, u: 'kg' }, ['Hard cheese', 'Сыр твёрдый', 'Qattiq pishloq'], ['Rossiyskiy or Gollandskiy type, price per kg', 'Тип «Российский» или «Голландский», цена за кг', '«Rossiyskiy» yoki «Gollandskiy» turi, 1 kg narxi']],
    ['eggs', 'dairy', 'cheap', 'pc', 10, { q: 10, u: 'pc' }, ['Eggs', 'Яйца', 'Tuxum'], ['Chicken eggs, category C1, 10 pcs', 'Куриные, категория С1, 10 шт.', 'Tovuq tuxumi, C1 toifa, 10 dona']],
    ['non', 'grains', 'cheap', 'pc', 2, { q: 1, u: 'pc' }, ['Non (flatbread)', 'Лепёшка (нон)', 'Non'], ['Ordinary round non, price per piece; write the weight if shown', 'Обычная круглая лепёшка, цена за штуку; вес — если указан', 'Oddiy dumaloq non, 1 dona narxi; vazni yozilgan bo‘lsa — yozing']],
    ['bread', 'grains', 'cheap', 'kg', 0.5, { q: 500, u: 'g' }, ['White bread', 'Хлеб белый', 'Oq non (buxanka)'], ['Wheat loaf, 400–700 g', 'Пшеничный батон или буханка, 400–700 г', 'Bug‘doy nonidan buxanka, 400–700 g']],
    ['flour', 'grains', 'cheap', 'kg', 2, { q: 2, u: 'kg' }, ['Wheat flour', 'Мука пшеничная', 'Bug‘doy uni'], ['Top grade (vysshiy sort), pack of 1–5 kg', 'Высший сорт, упаковка 1–5 кг', 'Oliy nav, 1–5 kg qadoq']],
    ['rice-devzira', 'grains', 'cheap', 'kg', 1, { q: 1, u: 'kg' }, ['Devzira rice', 'Рис девзира', 'Devzira guruch'], ['For osh; packed or loose, price per kg', 'Для плова; фасованный или развесной, цена за кг', 'Osh uchun; qadoqlangan yoki tarozida, 1 kg narxi']],
    ['rice', 'grains', 'cheap', 'kg', 1, { q: 1, u: 'kg' }, ['Rice (regular)', 'Рис обычный', 'Guruch (oddiy)'], ['Lazer, Alanga or similar round-grain rice, price per kg', 'Лазер, Аланга или похожий круглый рис, цена за кг', 'Lazer, Alanga yoki shunga o‘xshash guruch, 1 kg narxi']],
    ['buckwheat', 'grains', 'cheap', 'kg', 0.9, { q: 900, u: 'g' }, ['Buckwheat', 'Гречка', 'Grechka'], ['Whole kernel (yadritsa), pack of 0.8–1 kg', 'Ядрица, упаковка 0,8–1 кг', 'Yadritsa, 0,8–1 kg qadoq']],
    ['pasta', 'grains', 'cheap', 'kg', 0.4, { q: 400, u: 'g' }, ['Pasta', 'Макароны', 'Makaron'], ['Spaghetti, horns or similar, pack of 400 g – 1 kg', 'Спагетти, рожки и т. п., упаковка 400 г – 1 кг', 'Spagetti, shoxcha va h.k., 400 g – 1 kg qadoq']],
    ['oats', 'grains', 'cheap', 'kg', 0.4, { q: 400, u: 'g' }, ['Oat flakes', 'Овсяные хлопья', 'Suli yormasi'], ['Rolled oats (Gerkules type), pack of 350 g – 1 kg', 'Типа «Геркулес», упаковка 350 г – 1 кг', '«Gerkules» turi, 350 g – 1 kg qadoq']],
    ['mosh', 'grains', 'cheap', 'kg', 0.5, { q: 1, u: 'kg' }, ['Mung beans (mosh)', 'Маш', 'Mosh'], ['Packed or loose, price per kg', 'Фасованный или развесной, цена за кг', 'Qadoqlangan yoki tarozida, 1 kg narxi']],
    ['nokhat', 'grains', 'cheap', 'kg', 0.5, { q: 1, u: 'kg' }, ['Chickpeas (nokhat)', 'Нут (нохат)', 'No‘xat'], ['Packed or loose, price per kg', 'Фасованный или развесной, цена за кг', 'Qadoqlangan yoki tarozida, 1 kg narxi']],
    ['oil-sun', 'oil', 'cheap', 'l', 1, { q: 1, u: 'l' }, ['Sunflower oil', 'Подсолнечное масло', 'Kungaboqar yog‘i'], ['Refined, bottle of 0.9–5 L', 'Рафинированное, бутылка 0,9–5 л', 'Tozalangan, 0,9–5 l shisha']],
    ['oil-cotton', 'oil', 'cheap', 'l', 1, { q: 1, u: 'l' }, ['Cottonseed oil', 'Хлопковое масло', 'Paxta yog‘i'], ['Bottle of 0.9–5 L, or bulk per litre', 'Бутылка 0,9–5 л или на розлив за литр', '0,9–5 l shisha yoki quyma 1 litr narxi']],
    ['sugar', 'oil', 'cheap', 'kg', 1, { q: 1, u: 'kg' }, ['Sugar', 'Сахар', 'Shakar'], ['White granulated, packed or loose, price per kg', 'Белый песок, фасованный или развесной, цена за кг', 'Oq qum shakar, qadoqlangan yoki tarozida, 1 kg narxi']],
    ['salt', 'oil', 'cheap', 'kg', 1, { q: 1, u: 'kg' }, ['Iodised salt', 'Соль йодированная', 'Yodlangan tuz'], ['Pack of 0.5–1 kg', 'Упаковка 0,5–1 кг', '0,5–1 kg qadoq']],
    ['beef', 'meat', 'loose', 'kg', 1, { q: 1, u: 'kg' }, ['Beef', 'Говядина', 'Mol go‘shti'], ['On the bone, price per kg', 'С костью, цена за кг', 'Suyakli, 1 kg narxi']],
    ['lamb', 'meat', 'loose', 'kg', 1, { q: 1, u: 'kg' }, ['Lamb', 'Баранина', 'Qo‘y go‘shti'], ['On the bone, price per kg', 'С костью, цена за кг', 'Suyakli, 1 kg narxi']],
    ['chicken-whole', 'meat', 'cheap', 'kg', 1.5, { q: 1, u: 'kg' }, ['Whole chicken', 'Курица целая (тушка)', 'Butun tovuq'], ['Chilled or frozen, price per kg', 'Охлаждённая или замороженная, цена за кг', 'Sovutilgan yoki muzlatilgan, 1 kg narxi']],
    ['chicken-legs', 'meat', 'cheap', 'kg', 1, { q: 1, u: 'kg' }, ['Chicken legs', 'Окорочка куриные', 'Tovuq son qismi'], ['Leg quarters, chilled or frozen, price per kg', 'Окорочка, охлаждённые или замороженные, цена за кг', 'Son qismi, sovutilgan yoki muzlatilgan, 1 kg narxi']],
    ['chicken-breast', 'meat', 'cheap', 'kg', 0.5, { q: 1, u: 'kg' }, ['Chicken breast', 'Куриная грудка', 'Tovuq to‘shi'], ['Fillet or on the bone (write which), price per kg', 'Филе или на кости (укажите), цена за кг', 'Fileli yoki suyakli (qaysiligini yozing), 1 kg narxi']],
    ['sausage', 'meat', 'cheap', 'kg', 0.5, { q: 500, u: 'g' }, ['Boiled sausage', 'Колбаса варёная', 'Qaynatilgan kolbasa'], ['Doktorskaya type, beef or chicken, price per kg', 'Типа «Докторской», говяжья или куриная, цена за кг', '«Doktorskaya» turi, mol yoki tovuq go‘shtidan, 1 kg narxi']],
    ['potato', 'veg', 'loose', 'kg', 2, { q: 1, u: 'kg' }, ['Potatoes', 'Картофель', 'Kartoshka'], ['Loose, price per kg', 'Развесной, цена за кг', 'Tarozida, 1 kg narxi']],
    ['onion', 'veg', 'loose', 'kg', 1, { q: 1, u: 'kg' }, ['Onions', 'Лук репчатый', 'Piyoz'], ['Yellow onions, loose, price per kg', 'Жёлтый, развесной, цена за кг', 'Sariq piyoz, tarozida, 1 kg narxi']],
    ['carrot', 'veg', 'loose', 'kg', 1, { q: 1, u: 'kg' }, ['Carrots', 'Морковь', 'Sabzi'], ['Yellow or red, loose, price per kg (write which)', 'Жёлтая или красная, развесная, цена за кг (укажите)', 'Sariq yoki qizil, tarozida, 1 kg narxi (qaysiligini yozing)']],
    ['tomato', 'veg', 'loose', 'kg', 1, { q: 1, u: 'kg' }, ['Tomatoes', 'Помидоры', 'Pomidor'], ['Ordinary red, loose, price per kg', 'Обычные красные, развесные, цена за кг', 'Oddiy qizil, tarozida, 1 kg narxi']],
    ['cucumber', 'veg', 'loose', 'kg', 1, { q: 1, u: 'kg' }, ['Cucumbers', 'Огурцы', 'Bodring'], ['Ordinary, loose, price per kg', 'Обычные, развесные, цена за кг', 'Oddiy, tarozida, 1 kg narxi']],
    ['cabbage', 'veg', 'loose', 'kg', 1, { q: 1, u: 'kg' }, ['Cabbage', 'Капуста', 'Karam'], ['White cabbage, price per kg', 'Белокочанная, цена за кг', 'Oq karam, 1 kg narxi']],
    ['apple', 'veg', 'loose', 'kg', 1, { q: 1, u: 'kg' }, ['Apples', 'Яблоки', 'Olma'], ['Cheapest variety on display, price per kg (write the variety)', 'Самый дешёвый сорт на витрине, цена за кг (укажите сорт)', 'Vitrinadagi eng arzon nav, 1 kg narxi (navini yozing)']],
    ['banana', 'veg', 'loose', 'kg', 1, { q: 1, u: 'kg' }, ['Bananas', 'Бананы', 'Banan'], ['Price per kg', 'Цена за кг', '1 kg narxi']],
    ['lemon', 'veg', 'loose', 'kg', 0.5, { q: 1, u: 'kg' }, ['Lemons', 'Лимоны', 'Limon'], ['Price per kg', 'Цена за кг', '1 kg narxi']],
    ['tea-black', 'other', 'cheap', 'kg', 0.25, { q: 250, u: 'g' }, ['Black tea', 'Чай чёрный', 'Qora choy'], ['Loose leaf, pack of 100–500 g', 'Листовой, упаковка 100–500 г', 'Bargli, 100–500 g qadoq']],
    ['tea-green', 'other', 'cheap', 'kg', 0.1, { q: 100, u: 'g' }, ['Green tea (ko‘k choy)', 'Зелёный чай (кук чой)', 'Ko‘k choy'], ['Loose leaf, e.g. No. 95 or 110, pack of 80–250 g', 'Листовой, например № 95 или 110, упаковка 80–250 г', 'Bargli, masalan 95 yoki 110-raqam, 80–250 g qadoq']],
    ['tomato-paste', 'other', 'cheap', 'kg', 0.5, { q: 500, u: 'g' }, ['Tomato paste', 'Томатная паста', 'Tomat pastasi'], ['Jar or tin of 380–800 g', 'Банка 380–800 г', '380–800 g banka']],
    ['mayo', 'other', 'cheap', 'kg', 0.4, { q: 400, u: 'g' }, ['Mayonnaise', 'Майонез', 'Mayonez'], ['67% or similar, pack of 350–800 g', '67% или похожий, упаковка 350–800 г', '67% yoki shunga o‘xshash, 350–800 g qadoq']],
    ['water', 'other', 'cheap', 'l', 1.5, { q: 1.5, u: 'l' }, ['Drinking water', 'Питьевая вода', 'Ichimlik suvi'], ['Still, bottle of 1–1.5 L', 'Негазированная, бутылка 1–1,5 л', 'Gazsiz, 1–1,5 l shisha']],
    ['cola', 'other', 'brand', 'l', 1.5, { q: 1.5, u: 'l' }, ['Coca-Cola 1.5 L', 'Coca-Cola 1,5 л', 'Coca-Cola 1,5 l'], ['Exactly Coca-Cola Original, 1.5 L plastic bottle', 'Именно Coca-Cola Original, пластиковая бутылка 1,5 л', 'Aynan Coca-Cola Original, 1,5 l plastik shisha']],
    ['toilet-paper', 'other', 'cheap', 'pc', 4, { q: 4, u: 'pc' }, ['Toilet paper', 'Туалетная бумага', 'Hojatxona qog‘ozi'], ['Pack of 4–12 rolls; write the number of rolls', 'Упаковка 4–12 рулонов; укажите число рулонов', '4–12 rulonli qadoq; rulonlar sonini yozing']],
    ['dish-soap', 'other', 'cheap', 'l', 0.5, { q: 500, u: 'ml' }, ['Dish soap', 'Средство для посуды', 'Idish yuvish vositasi'], ['Liquid, bottle of 400 ml – 1 L', 'Жидкое, бутылка 400 мл – 1 л', 'Suyuq, 400 ml – 1 l shisha']],
    ['detergent', 'other', 'cheap', 'kg', 1, { q: 1, u: 'kg' }, ['Laundry powder', 'Стиральный порошок', 'Kir yuvish kukuni'], ['Automatic machine, pack of 0.4–3 kg', 'Для автомата, упаковка 0,4–3 кг', 'Avtomat uchun, 0,4–3 kg qadoq']]
  ];
  const items = L.map(([id, g, rule, u, std, pack, name, spec]) => ({ id, g, rule, u, std, pack, name, spec }));
  window.NARX_STAPLES = {
    groups: G.map(([id, name]) => ({ id, name })),
    items,
    byId: Object.fromEntries(items.map(x => [x.id, x])),
    // amount of the comparison unit in one pack: 400 g -> 0.4 kg, 1.5 l -> 1.5 l, 10 pc -> 10 pc
    toUnit(q, u, target) {
      q = +q; if (!(q > 0)) return null;
      const f = { g: ['kg', 0.001], kg: ['kg', 1], ml: ['l', 0.001], l: ['l', 1], pc: ['pc', 1] }[u];
      if (!f || f[0] !== target) return null;
      return q * f[1];
    }
  };
})();

;
/* js/shelf-data.js */
/* Shelf prices published with the site: generated on the "Price check" page (For the NARX team → Download for the website).
   Each visit is one store check by the NARX team. Empty until the first visit is published. */
window.NARX_SHELF_SEED = { "visits": [] };

;
/* js/stat-data.js */
/* Official statistics: average prices of selected goods at markets and in shops, Uzbekistan (whole country).
   Source: Statistics Agency of Uzbekistan, SIAT dataset 1.11.03.0001 "Динамика средних цен на отдельные товары на рынках и в магазинах",
   https://siat.stat.uz/data/1308/ — updated 16 Dec 2026, latest month November 2026 (checked 22 Dec 2026). Values copied as published (sum, per kg unless stated).
   These are national averages, not the price in any particular bazaar or shop; NARX never uses them as a store price or in comparisons. */
window.NARX_STAT = {
  source: 'Statistics Agency of Uzbekistan (SIAT 1.11.03.0001)',
  url: 'https://siat.stat.uz/data/1308/?lang=ru',
  updated: '2026-12-16', month: '2026-11',
  // [id, name en, name ru, name uz, unit ('kg' | 'l' | '10pc'), Oct 2026, Nov 2026]
  rows: [
    ['potatoes', 'Potatoes', 'Картофель', 'Kartoshka', 'kg', 5302.6, 5676.1],
    ['onions', 'Onions', 'Лук репчатый', 'Piyoz', 'kg', 2965.4, 4147.6],
    ['carrots', 'Carrots', 'Морковь', 'Sabzi', 'kg', 5846.3, 4939.6],
    ['cabbage', 'Cabbage', 'Капуста', 'Karam', 'kg', 4312.2, 4539.8],
    ['tomatoes', 'Tomatoes', 'Помидоры', 'Pomidor', 'kg', 10461.7, 15898.8],
    ['cucumbers', 'Cucumbers', 'Огурцы', 'Bodring', 'kg', 9111.6, 14177.8],
    ['peppers', 'Bell peppers', 'Перец болгарский', 'Bulg‘or qalampiri', 'kg', 10023.7, 13906.3],
    ['eggplant', 'Aubergines', 'Баклажаны', 'Baqlajon', 'kg', 6571.7, 9194.6],
    ['garlic', 'Garlic', 'Чеснок', 'Sarimsoq', 'kg', 17572.4, 18230.3],
    ['pumpkin', 'Pumpkin', 'Тыква', 'Qovoq', 'kg', 4510.5, 4415.3],
    ['apples', 'Apples', 'Яблоки', 'Olma', 'kg', 13160.4, 13309.5],
    ['pears', 'Pears', 'Груши', 'Nok', 'kg', 19672.0, 19684.4],
    ['grapes', 'Grapes', 'Виноград', 'Uzum', 'kg', 13831.6, 16163.5],
    ['lemons', 'Lemons', 'Лимоны', 'Limon', 'kg', 38581.5, 31765.8],
    ['melon', 'Melon', 'Дыня', 'Qovun', 'kg', 4633.7, 5189.3],
    ['watermelon', 'Watermelon', 'Арбуз', 'Tarvuz', 'kg', 3077.9, 3846.6],
    ['raisins', 'Raisins', 'Кишмиш', 'Mayiz (kishmish)', 'kg', 59482.1, 59689.3],
    ['beef', 'Beef', 'Говядина', 'Mol go‘shti', 'kg', 129339.9, 130255.2],
    ['mutton', 'Mutton', 'Баранина', 'Qo‘y go‘shti', 'kg', 139822.3, 140695.0],
    ['poultry', 'Poultry', 'Мясо птицы', 'Parranda go‘shti', 'kg', 34693.0, 34852.7],
    ['fish', 'Fish (all kinds)', 'Рыба всякая', 'Baliq (har xil)', 'kg', 45888.9, 43899.9],
    ['milk', 'Fresh milk', 'Молоко свежее', 'Yangi sut', 'l', 8109.6, 8296.0],
    ['eggs', 'Eggs', 'Яйца', 'Tuxum', '10pc', 14101.2, 14653.6],
    ['butter', 'Butter', 'Масло сливочное', 'Sariyog‘', 'kg', 90464.8, 91320.1],
    ['sunflower-oil', 'Sunflower oil', 'Масло подсолнечное', 'Kungaboqar yog‘i', 'l', 22004.9, 22093.2],
    ['cotton-oil', 'Cottonseed oil', 'Масло хлопковое', 'Paxta yog‘i', 'l', 20626.4, 20698.6],
    ['rice', 'Rice', 'Рис', 'Guruch', 'kg', 16003.1, 16020.4],
    ['flour-top', 'Wheat flour, top grade', 'Мука пшеничная высшего сорта', 'Bug‘doy uni, oliy nav', 'kg', 9960.9, 10010.6],
    ['flour-first', 'Wheat flour, first grade', 'Мука пшеничная первого сорта', 'Bug‘doy uni, birinchi nav', 'kg', 6630.3, 6588.2],
    ['bread', 'Wheat bread (first-grade flour)', 'Хлеб пшеничный из муки 1-го сорта', 'Bug‘doy noni (1-nav un)', 'kg', 6313.0, 6366.9],
    ['sugar', 'Sugar', 'Сахар песок', 'Shakar', 'kg', 12660.2, 12457.5],
    ['beans', 'Beans', 'Фасоль', 'Loviya', 'kg', 19312.8, 19667.9],
    ['peas', 'Peas', 'Горох', 'No‘xat', 'kg', 21367.5, 21536.1],
    ['mung', 'Mung beans', 'Маш', 'Mosh', 'kg', 20186.8, 19894.7]
  ]
};

;
/* js/shelf.js */
/* NARX in-store price checks ("shelf prices"). Turns the store visits imported from the collection form (S.shelf.visits)
   into retailers, branch stores, products and price observations for the shared catalogue.
   Rules: a price exists only where someone wrote it down in a store; an item marked "not on the shelf" has no price;
   the same item + brand + pack size is one product in every store, so those compare like-for-like. */
(function () {
  'use strict';
  const ST = () => window.NARX_STAPLES;
  const CAT = { milk: 'dairy', kefir: 'dairy', qatiq: 'dairy', smetana: 'dairy', tvorog: 'dairy', butter: 'dairy', cheese: 'dairy', eggs: 'eggs', non: 'bakery', bread: 'bakery', flour: 'flour',
    'rice-devzira': 'grains', rice: 'grains', buckwheat: 'grains', oats: 'grains', mosh: 'grains', nokhat: 'grains', pasta: 'pasta', 'oil-sun': 'oil', 'oil-cotton': 'oil', sugar: 'sugar-salt', salt: 'sugar-salt',
    beef: 'meat', lamb: 'meat', 'chicken-whole': 'meat', 'chicken-legs': 'meat', 'chicken-breast': 'meat', sausage: 'meat', potato: 'vegetables', onion: 'vegetables', carrot: 'vegetables', tomato: 'vegetables',
    cucumber: 'vegetables', cabbage: 'vegetables', apple: 'fruits', banana: 'fruits', lemon: 'fruits', 'tea-black': 'tea', 'tea-green': 'tea', 'tomato-paste': 'sauces', mayo: 'sauces', water: 'water',
    cola: 'soft-drinks', 'toilet-paper': 'paper', 'dish-soap': 'cleaning', detergent: 'laundry' };
  const FAM = { milk: 'milk', kefir: 'kefir', qatiq: 'qatiq', smetana: 'yogurt', tvorog: 'yogurt', butter: 'cheese', cheese: 'cheese', eggs: 'eggs', non: 'bread', bread: 'bread', flour: 'flour',
    'rice-devzira': 'rice', rice: 'rice', buckwheat: 'buckwheat', oats: 'buckwheat', mosh: 'buckwheat', nokhat: 'buckwheat', 'oil-sun': 'oil', 'oil-cotton': 'oil', sugar: 'sugar', salt: 'salt',
    beef: 'beef', lamb: 'beef', 'chicken-whole': 'beef', 'chicken-legs': 'beef', 'chicken-breast': 'beef', sausage: 'beef', potato: 'potato', onion: 'potato', carrot: 'potato', tomato: 'apple', cucumber: 'potato',
    cabbage: 'potato', apple: 'apple', banana: 'apple', lemon: 'apple', 'tea-black': 'tea', 'tea-green': 'tea', 'tomato-paste': 'sauce', mayo: 'sauce', water: 'water', cola: 'soda', 'dish-soap': 'dish', detergent: 'laundry' };
  // the store finder names districts by their Uzbek ids; the rest of NARX uses these names
  const DIST = { chilonzor: 'Chilanzar', yunusobod: 'Yunusabad', mirobod: 'Mirabad', shayxontohur: 'Shaykhantakhur', yakkasaroy: 'Yakkasaray', sergeli: 'Sergeli', 'mirzo-ulugbek': 'Mirzo Ulugbek',
    uchtepa: 'Uchtepa', yashnobod: 'Yashnabad', olmazor: 'Almazar', bektemir: 'Bektemir', yangihayot: 'Yangihayot' };
  const CHAINS = { korzinka: 'Korzinka', makro: 'Makro', havas: 'Havas', magnit: 'Magnit' };
  const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9Ѐ-ӿ]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'x';
  // pack in the catalogue's units: grams, millilitres or pieces
  function packOf(e) {
    const q = +e.q; if (!(q > 0)) return null;
    if (e.u === 'kg') return { qty: Math.round(q * 1000), unit: 'g' };
    if (e.u === 'l') return { qty: Math.round(q * 1000), unit: 'ml' };
    if (e.u === 'g' || e.u === 'ml') return { qty: Math.round(q), unit: e.u };
    if (e.u === 'pc') return { qty: Math.round(q), unit: 'pcs' };
    return null;
  }
  // checks one entry: returns problems (blocking) and warnings (shown to the reviewer)
  function check(e) {
    const it = ST().byId[e.item], err = [], warn = [];
    if (!it) err.push('item');
    if (e.missing) return { err, warn };
    if (!(+e.price > 0)) err.push('price');
    else if (+e.price < 100 || +e.price > 5e6) warn.push('priceRange');
    if (e.promo && !(+e.regular > +e.price)) warn.push('regular');
    if (!e.perKg && !packOf(e)) err.push('size');
    if (it && !e.perKg && packOf(e)) {
      const amt = ST().toUnit(e.q, e.u, it.u);
      if (amt == null) err.push('unit');
      else if (+e.price > 0) { const pu = +e.price / amt; if (it.u === 'kg' && (pu < 500 || pu > 1e6)) warn.push('unitPrice'); if (it.u === 'l' && (pu < 300 || pu > 3e5)) warn.push('unitPrice'); }
    }
    return { err, warn };
  }
  function build(S) {
    // visits published with the site (js/shelf-data.js) plus visits added on this device; a local copy of the same visit wins
    const local = (S.shelf && S.shelf.visits) || [], removed = new Set((S.shelf && S.shelf.removed) || []);
    const seed = ((window.NARX_SHELF_SEED && window.NARX_SHELF_SEED.visits) || []).filter(v => v && !removed.has(v.id) && !local.some(x => x.id === v.id));
    const visits = seed.map(v => Object.assign({ seeded: true }, v)).concat(local);
    const retailers = new Map(), stores = new Map(), products = new Map(), obs = [];
    for (const v of visits) {
      if (v.hidden) continue;
      let rid;
      const LI = ({ en: 0, ru: 1, uz: 2 })[S.lang] || 0, pick = x => Array.isArray(x) ? (x[LI] || x[0] || '') : (x || '');
      if (CHAINS[v.chain]) { rid = v.retailer && (v.retailer === v.chain || v.retailer === 'korzinka-mahalla') ? v.retailer : v.chain; if (v.chain === 'havas') retailers.set('havas', { id: 'havas', name: 'Havas', group: 'havas', type: 'chain', format: 'Supermarket chain', verification: 'none', real: true, website: 'https://havasfood.uz', partner: false }); }
      else {
        const ty = v.chain === 'bazaar' ? 'bazaar' : 'independent';
        rid = (ty === 'bazaar' ? 'bz-' : 'sh-') + slug(v.place);
        retailers.set(rid, { id: rid, name: String(v.place || '').slice(0, 60), type: ty, format: ty === 'bazaar' ? 'Bazaar' : 'Shop', verification: 'none', real: true, partner: false, shelfOnly: true });
      }
      const sid = 'shelf-' + (v.branchId ? slug(v.branchId) : rid + '-' + slug(v.district || 'x'));
      if (!stores.has(sid)) stores.set(sid, {
        id: sid, r: rid, branch: String(pick(v.branchName) || v.place || '').replace(/^Korzinka( Mahalla)? — |^Корзинка( Махалля)? — /, '').slice(0, 90), district: DIST[v.district] || v.districtName || '', address: pick(v.address) || null,
        coords: v.coords && isFinite(v.coords[0]) ? v.coords : null, real: true, verifiedLocation: !!v.locVerified, scope: 'branch', kind: 'shelf', source: 'shelf', locId: v.branchId || null
      });
      for (const e of v.entries || []) {
        const it = ST().byId[e.item]; if (!it || e.missing) continue;
        if (check(e).err.length) continue;
        const pk = e.perKg ? null : packOf(e);
        const brand = String(e.brand || '').trim().slice(0, 40);
        const pid = 'st-' + it.id + '-' + slug(brand || 'nobrand') + '-' + (e.perKg ? 'kg' : pk.qty + pk.unit);
        if (!products.has(pid)) {
          const nm = (L) => it.name[L] + (brand ? ' ' + brand : '');
          products.set(pid, {
            id: pid, real: true, staple: it.id, nameEn: nm(0), nameRu: nm(1), nameUz: nm(2), name: nm(1), brand: brand || null, cat: CAT[it.id] || 'groceries', type: it.id === 'eggs' ? 'eggs' : it.id === 'toilet-paper' ? 'toilet-paper' : it.id,
            fam: FAM[it.id] || 'box', qty: pk ? pk.qty : null, unit: pk ? pk.unit : null, perKg: !!e.perKg, variant: '', a: [it.name.join(' '), brand].join(' '), ch: 'real', sources: ['shelf'], retailers: [], image: null
          });
        }
        const p = products.get(pid); if (!p.retailers.includes(rid)) p.retailers.push(rid);
        const promo = !!e.promo && +e.regular > +e.price;
        obs.push({
          id: 'sh-' + v.id + '-' + e.item, p: pid, s: sid, r: rid, price: +e.price, cur: 'UZS', t: +e.at || +v.at, real: true, src: 'store_verified', srcName: 'shelf',
          regular: promo ? +e.regular : null, promoPrice: promo ? +e.price : null, discount: promo ? Math.round((1 - e.price / e.regular) * 100) : null, promo,
          visit: v.id, collector: v.collector || null, note: e.note || null, photo: !!e.photo, state: 'auto', conditions: [], log: []
        });
      }
    }
    return { retailers: Array.from(retailers.values()), stores: Array.from(stores.values()), products: Array.from(products.values()), obs };
  }
  // every visit NARX shows now: published ones and this device's own
  const allVisits = S => { const local = (S.shelf && S.shelf.visits) || [], removed = new Set((S.shelf && S.shelf.removed) || []);
    return ((window.NARX_SHELF_SEED && window.NARX_SHELF_SEED.visits) || []).filter(v => v && !removed.has(v.id) && !local.some(x => x.id === v.id)).map(v => Object.assign({ seeded: true }, v)).concat(local); };
  window.NARX_SHELF = { build, check, packOf, CHAINS, DIST, slug, allVisits };
})();

;
/* js/core.js */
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

;
/* js/content.js */
/* NARX approved company information: FAQ, contact and coverage facts (EN / RU / UZ).
   Single source for the FAQ page, the assistant and structured data. Only verified facts belong here. */
(function () {
  'use strict';
  const N = window.NARX;
  const C = N.CONTENT = {};
  C.email = 'abduhakimhakimov5@gmail.com';
  C.founder = 'Abduxakim Xakimov';
  C.sites = { korzinka: 'https://www.korzinka.uz/', 'korzinka-mahalla': 'https://www.korzinka.uz/', makro: 'https://www.makromarket.uz/', baraka: 'https://barakamarket.uz/', magnit: 'https://magnit.uz/' };
  C.sources = { korzinka: 'https://www.korzinka.uz/ru/catalog/', makro: 'https://www.makromarket.uz/catalog', baraka: 'https://barakamarket.uz/discounts', magnit: 'https://magnit.uz/ru/catalog' };

  // id, keywords (EN|RU|UZ, matched on lower-cased text), question [en, ru, uz], answer [en, ru, uz]
  C.FAQ = [
    { id: 'what', kw: /what is narx|what'?s narx|whats narx|what does narx do|tell me about narx|about narx|что такое narx|что такое нарх|чем занимается narx|о narx|narx nima|narx haqida|нарх нима/,
      q: ['What is NARX?', 'Что такое NARX?', 'NARX nima?'],
      a: ['NARX is a grocery price comparison service for Tashkent. It shows real prices published by Korzinka, Makro, Baraka Market and Magnit, each with its source, collection date and price per kg or litre, so you can see where a product costs less. NARX does not sell anything.',
        'NARX — сервис сравнения цен на продукты в Ташкенте. Он показывает реальные цены, которые опубликовали Korzinka, Makro, Baraka Market и Magnit, с источником, датой сбора и ценой за кг или литр, чтобы было видно, где товар дешевле. NARX ничего не продаёт.',
        'NARX — Toshkentdagi oziq-ovqat narxlarini solishtirish xizmati. U Korzinka, Makro, Baraka Market va Magnit e’lon qilgan haqiqiy narxlarni manbasi, yig‘ilgan sanasi va kg yoki litr narxi bilan ko‘rsatadi, shunda mahsulot qayerda arzonligini ko‘rasiz. NARX hech narsa sotmaydi.'] },
    { id: 'buy', kw: /buy (it )?(here|on narx|from (you|narx)|online)|place an order|can i order|order (it|online|from)|checkout|купить (у вас|на сайте|через narx|онлайн)|заказать|оформить заказ|можно ли купить|sotib ol(sam|ish mumkin)|buyurtma|narxdan sotib|сотиб ол|буюртма/,
      q: ['Can I buy products on NARX?', 'Можно ли купить товары на NARX?', 'NARX orqali mahsulot sotib olsa bo‘ladimi?'],
      a: ['No. NARX does not sell products, take orders, deliver or accept payments. It shows which retailer lists a product and at what price. You buy in the retailer’s store or through the retailer’s own channels.',
        'Нет. NARX не продаёт товары, не принимает заказы, не доставляет и не принимает оплату. Он показывает, в какой сети есть товар и по какой цене. Покупка — в магазине сети или через её собственные каналы.',
        'Yo‘q. NARX mahsulot sotmaydi, buyurtma qabul qilmaydi, yetkazib bermaydi va to‘lov qabul qilmaydi. U mahsulot qaysi tarmoqda va qanday narxda ekanini ko‘rsatadi. Xarid tarmoq do‘konida yoki uning o‘z kanallari orqali amalga oshiriladi.'] },
    { id: 'policies', kw: /deliver|shipping|courier|payment|pay with|pay by|pay in cash|cash on|warrant|(^|[^a-z])return(s|ed|ing)?([^a-z]|$)|refund|exchange (it|a product)|доставк|курьер|оплат|наличн|гарантия|гарантию|гарантийн|возврат|вернуть товар|обмен|yetkaz|to‘lov|to'lov|tolov|to'la(sh|y|sam)|tolash|pul to'|naqd|kafolat|qaytar|алмаштир|етказ|тўлов|кафолат|қайтар/,
      q: ['Delivery, payment, returns and warranty?', 'Доставка, оплата, возврат и гарантия?', 'Yetkazib berish, to‘lov, qaytarish va kafolat?'],
      a: ['NARX does not sell or deliver, so it has no delivery, payment, return or warranty policy of its own. NARX also holds no verified information about these policies at the chains it shows. Please check the retailer’s own website or ask the store directly.',
        'NARX ничего не продаёт и не доставляет, поэтому своих правил доставки, оплаты, возврата и гарантии у него нет. Проверенной информации о таких правилах самих сетей у NARX тоже нет. Уточните на сайте сети или в магазине.',
        'NARX hech narsa sotmaydi va yetkazib bermaydi, shuning uchun uning o‘z yetkazib berish, to‘lov, qaytarish yoki kafolat qoidalari yo‘q. Tarmoqlarning bu qoidalari haqida ham NARX’da tasdiqlangan ma’lumot yo‘q. Iltimos, tarmoqning o‘z saytida yoki do‘konning o‘zida aniqlang.'] },
    { id: 'sources', kw: /where (do|does) (the |your )?(prices?|data) come|where.*(prices?|data).*from|source of (the )?(prices|data)|data source|how do you (get|collect)|откуда (цены|данные|вы берёте|вы берете|берете|берутся)|источник (цен|данных)|как (вы )?собира|narxlar qayerdan|ma’lumot qayerdan|ma'lumot qayerdan|manba|qanday yig‘|qanday yig'|нархлар қаердан|манба/,
      q: ['Where do the prices come from?', 'Откуда берутся цены?', 'Narxlar qayerdan olinadi?'],
      a: ['Korzinka prices come from the official Korzinka catalogue (issue valid 16 Dec 2026 – 5 Jan 2027, weekly deals 24 Dec – 6 Jan), as Korzinka updated it on 24 Dec 2026, and from its everyday price lists for Tashkent; checked on 25 Dec 2026. Makro prices come from the promotions on makromarket.uz (valid 17–30 Dec 2026, a few items to 31 Dec), checked again on 25 Dec 2026. Baraka Market prices come from its discount catalogue on barakamarket.uz, checked on 25 Dec 2026; the catalogue lists no dates per item, and Baraka’s promotions page announces Baraka TOP №51 for 24 Dec 2026 – 6 Jan 2027. Magnit prices come from magnit.uz, checked on 25 Dec 2026: the site shows the regular prices and offers of the Magnit Tashkent City shop, and prices in other Magnit shops may differ. Hopchik and Xalq Savati are used only as labelled third-party cross-checks, never as a store’s price.',
        'Цены Korzinka — из официального каталога Korzinka (выпуск действует 16 дек 2026 – 5 янв 2027, акции недели 24 дек – 6 янв) в том виде, как Korzinka обновила его 24 дек 2026, и из её списков цен на каждый день для Ташкента; проверены 25 дек 2026. Цены Makro — из акций на makromarket.uz (17–30 дек 2026, несколько товаров — до 31 дек), повторно проверены 25 дек 2026. Цены Baraka Market — из каталога скидок на barakamarket.uz, проверены 25 дек 2026; даты по товарам в каталоге не указаны, а на странице акций Baraka объявляет Baraka TOP №51 на 24 дек 2026 – 6 янв 2027. Цены Magnit — с сайта magnit.uz, проверены 25 дек 2026: на нём указаны обычные цены и акции магазина Magnit Tashkent City, в других магазинах Magnit цены могут отличаться. Hopchik и Xalq Savati используются только как помеченная сторонняя сверка и никогда не выдаются за цену магазина.',
        'Korzinka narxlari rasmiy Korzinka katalogidan (soni 16 dek 2026 – 5 yan 2027 amal qiladi, hafta aksiyalari 24 dek – 6 yan), Korzinka uni 24 dek 2026 da yangilagan holatda, hamda uning Toshkent uchun kundalik narxlar ro‘yxatlaridan olinadi; 25 dek 2026 da tekshirilgan. Makro narxlari makromarket.uz’dagi aksiyalardan (17–30 dek 2026, ayrim mahsulotlar 31 dekgacha), 25 dek 2026 da qayta tekshirilgan. Baraka Market narxlari barakamarket.uz’dagi chegirmalar katalogidan, 25 dek 2026 da tekshirilgan; katalogda mahsulotlar bo‘yicha sanalar ko‘rsatilmagan, Baraka aksiyalar sahifasida Baraka TOP №51 ni 24 dek 2026 – 6 yan 2027 uchun e’lon qilgan. Magnit narxlari magnit.uz saytidan, 25 dek 2026 da tekshirilgan: saytda Magnit Tashkent City do‘konining oddiy narxlari va aksiyalari ko‘rsatilgan, boshqa Magnit do‘konlarida narx farq qilishi mumkin. Hopchik va Xalq Savati faqat belgilangan uchinchi tomon tekshiruvi sifatida ishlatiladi, hech qachon do‘kon narxi sifatida ko‘rsatilmaydi.'] },
    { id: 'accuracy', kw: /accurate|reliable|trust|guarantee.*price|price.*guarantee|same in (my|every) (store|shop|branch)|точн|достоверн|можно ли доверять|в любом магазине|во всех магазинах|aniqmi|ishonch|hamma do‘konda|hamma do'konda|аниқ|ишонч/,
      q: ['Is the price the same in every store?', 'Цена одинаковая во всех магазинах?', 'Narx hamma do‘konda bir xilmi?'],
      a: ['Not necessarily. Korzinka, Makro and Baraka Market prices on NARX are chain-wide catalogue or website prices, and Magnit prices are those of its Tashkent City shop. They are not confirmed at each branch, promotional stock may be limited, and a shop’s shelf price can differ. NARX never marks these prices as store-verified.',
        'Не обязательно. Цены Korzinka, Makro и Baraka Market на NARX — это цены из каталога или с сайта для всей сети, а цены Magnit — цены его магазина Tashkent City. Они не подтверждены в каждом филиале, акционный товар может быть ограничен, а цена на полке может отличаться. NARX не помечает их как проверенные в магазине.',
        'Shart emas. NARX’dagi Korzinka, Makro va Baraka Market narxlari butun tarmoq uchun katalog yoki sayt narxlari, Magnit narxlari esa uning Tashkent City do‘koni narxlari. Ular har bir filialda tasdiqlanmagan, aksiya mahsuloti cheklangan bo‘lishi mumkin va peshtaxtadagi narx farq qilishi mumkin. NARX ularni do‘konda tasdiqlangan deb belgilamaydi.'] },
    { id: 'fresh', kw: /how (old|current|fresh|up to date)|updated|update|when (were|was).*(collect|updat)|fresh|outdated|stale|обновл|свеж|актуальн|устарел|когда (собра|обнов)|yangilan|yangimi|eskirgan|qachon yig‘|qachon yig'|янгилан|эскир/,
      q: ['How current are the prices?', 'Насколько актуальны цены?', 'Narxlar qanchalik yangi?'],
      a: ['Every price shows when it was collected. NARX labels prices Fresh (up to 1 day old), Recent (up to 3 days), Aging (up to 14 days) and Outdated (older). Outdated prices and ended promotions are never shown as current. Promotion end dates are never extended.',
        'У каждой цены указано, когда она собрана. NARX помечает цены: «Свежая» (до 1 дня), «Недавняя» (до 3 дней), «Стареет» (до 14 дней) и «Устарела» (старше). Устаревшие цены и закончившиеся акции никогда не показываются как текущие. Даты окончания акций не продлеваются.',
        'Har bir narxda u qachon yig‘ilgani ko‘rsatiladi. NARX narxlarni «Yangi» (1 kungacha), «Yaqinda» (3 kungacha), «Eskirmoqda» (14 kungacha) va «Eskirgan» (undan eski) deb belgilaydi. Eskirgan narxlar va tugagan aksiyalar hech qachon joriy deb ko‘rsatilmaydi. Aksiya tugash sanasi uzaytirilmaydi.'] },
    { id: 'discount', kw: /how (is|are) (the )?discounts? calculated|how (do|does) (the )?discounts? work|discounts? work|discount calculat|как работают скидки|how.*percent|как (считается|рассчитывается) скидк|откуда процент|chegirma qanday hisob|чегирма қандай/,
      q: ['How are discounts calculated?', 'Как считается скидка?', 'Chegirma qanday hisoblanadi?'],
      a: ['A discount is shown only when the retailer published both the regular and the promotional price: (1 − promotional ÷ regular) × 100, rounded down. Multi-buy offers such as “third one free” are shown as the offer, without a percentage.',
        'Скидка показывается только если сеть опубликовала и обычную, и акционную цену: (1 − акционная ÷ обычная) × 100, с округлением вниз. Акции вида «третий бесплатно» показываются как условие, без процента.',
        'Chegirma faqat tarmoq oddiy narx va aksiya narxini birga e’lon qilganda ko‘rsatiladi: (1 − aksiya narxi ÷ oddiy narx) × 100, pastga yaxlitlanadi. «Uchinchisi bepul» kabi aksiyalar foizsiz, shart sifatida ko‘rsatiladi.'] },
    { id: 'unit', kw: /unit price|price per (kg|kilo|litre|liter)|what does per kg mean|цена за (кг|килограмм|литр|единицу)|что значит за кг|birlik narx|kg narxi|kilogramm narxi|бирлик нарх/,
      q: ['What is the unit price?', 'Что такое цена за единицу?', 'Birlik narxi nima?'],
      a: ['Unit price is the shelf price divided by the pack size: per kg, per litre, per 10 eggs, per roll or per piece. It lets you compare different pack sizes fairly. Products whose size the retailer did not publish get no unit price.',
        'Цена за единицу — это цена на полке, делённая на размер упаковки: за кг, за литр, за 10 яиц, за рулон или за штуку. Так честно сравниваются разные упаковки. Если сеть не указала размер, цена за единицу не показывается.',
        'Birlik narxi — peshtaxta narxining qadoq hajmiga bo‘linmasi: kg, litr, 10 ta tuxum, rulon yoki dona uchun. Bu turli qadoqlarni adolatli solishtirishga yordam beradi. Tarmoq hajmini ko‘rsatmagan mahsulotlar uchun birlik narxi berilmaydi.'] },
    { id: 'mahalla', kw: /mahalla|махалл/,
      q: ['Why are there no Korzinka Mahalla prices?', 'Почему нет цен Korzinka Mahalla?', 'Nega Korzinka Mahalla narxlari yo‘q?'],
      a: ['Korzinka has not published prices for its Mahalla format in the sources NARX uses, so NARX shows none. NARX never copies prices from Korzinka supermarkets or Korzinka’s delivery app to Mahalla.',
        'В источниках, которые использует NARX, Korzinka не публикует цены формата Mahalla, поэтому NARX их не показывает. NARX никогда не переносит цены супермаркетов Korzinka или приложения доставки Korzinka на Mahalla.',
        'NARX foydalanadigan manbalarda Korzinka Mahalla formati narxlarini e’lon qilmagan, shuning uchun NARX ularni ko‘rsatmaydi. NARX Korzinka supermarketlari yoki Korzinka yetkazib berish ilovasi narxlarini Mahalla’ga ko‘chirmaydi.'] },
    { id: 'basket', kw: /smart basket|how (does|do) (the )?basket|what is (the |a )?basket|^(the )?basket\??$|shopping list|что такое корзина|^корзина\??$|^savat\??$|savat nima|умная корзина|как работает корзина|список покупок|aqlli savat|savat qanday|xarid ro‘yxati|xarid ro'yxati|ақлли сават/,
      q: ['How does Smart Basket work?', 'Как работает Умная корзина?', 'Aqlli savat qanday ishlaydi?'],
      a: ['Add products to a list and NARX totals it for each store using current prices only. If a store does not list some items, its total is marked incomplete and is never presented as a full basket price. Your lists are saved in this browser and, when NARX is opened on claude.ai while signed in, privately in that account. The side cart and the Smart Basket page show the same active list.',
        'Добавьте товары в список, и NARX посчитает сумму по каждому магазину только по текущим ценам. Если в магазине нет части товаров, сумма помечается как неполная и никогда не выдаётся за цену всей корзины. Списки хранятся в этом браузере, а если NARX открыт на claude.ai со входом в аккаунт — ещё и приватно в этом аккаунте. Боковая корзина и страница Умной корзины показывают один и тот же активный список.',
        'Mahsulotlarni ro‘yxatga qo‘shing, NARX har bir do‘kon bo‘yicha faqat joriy narxlar asosida jamini hisoblaydi. Do‘konda ba’zi mahsulotlar bo‘lmasa, jami to‘liq emas deb belgilanadi va hech qachon butun savat narxi sifatida ko‘rsatilmaydi. Ro‘yxatlaringiz shu brauzerda, NARX claude.ai’da hisobga kirib ochilganda esa o‘sha hisobda ham maxfiy saqlanadi. Yon savat va Aqlli savat sahifasi bitta faol ro‘yxatni ko‘rsatadi.'] },
    { id: 'report', kw: /wrong price|incorrect price|report (a )?price|price is wrong|неверн(ая|ую) цен|ошибк(а|у) в цене|сообщить о цене|noto‘g‘ri narx|noto'g'ri narx|narx xato|нотўғри нарх/,
      q: ['I found a wrong price. What do I do?', 'Я нашёл неверную цену. Что делать?', 'Noto‘g‘ri narx topdim. Nima qilay?'],
      a: ['Open the product and press “Report a price”. Reports go to moderation and never replace an official retailer price automatically. In this prototype a report is saved only in your browser; to reach the team, email ' + 'abduhakimhakimov5@gmail.com.',
        'Откройте товар и нажмите «Сообщить о цене». Сообщения проходят модерацию и никогда автоматически не заменяют официальную цену сети. В этом прототипе сообщение сохраняется только в вашем браузере; чтобы связаться с командой, напишите на abduhakimhakimov5@gmail.com.',
        'Mahsulotni oching va «Narx haqida xabar berish» tugmasini bosing. Xabarlar moderatsiyadan o‘tadi va tarmoqning rasmiy narxini hech qachon avtomatik almashtirmaydi. Bu prototipda xabar faqat brauzeringizda saqlanadi; jamoa bilan bog‘lanish uchun abduhakimhakimov5@gmail.com manziliga yozing.'] },
    { id: 'business', kw: /my (own )?(store|shop|business)|list my|add my (store|shop)|for business|retailer account|мой магазин|разместить (магазин|цены)|для бизнеса|бизнес|do‘konim|do'konim|biznes|tadbirkor|до‘коним|бизнес/,
      q: ['I own a store. How can I join?', 'У меня магазин. Как подключиться?', 'Do‘konim bor. Qanday qo‘shilaman?'],
      a: ['Open For Businesses and use “Register your business”. In this prototype the registration is saved only in your browser and does not reach the team, so please also email abduhakimhakimov5@gmail.com. Business services are planned; none are live or charged today.',
        'Откройте раздел «Для бизнеса» и нажмите «Зарегистрировать бизнес». В этом прототипе регистрация сохраняется только в вашем браузере и не доходит до команды, поэтому напишите также на abduhakimhakimov5@gmail.com. Сервисы для бизнеса запланированы; сейчас ни один не работает и не платный.',
        '«Biznes uchun» bo‘limini oching va «Biznesni ro‘yxatdan o‘tkazish» tugmasini bosing. Bu prototipda ro‘yxatdan o‘tish faqat brauzeringizda saqlanadi va jamoaga yetib bormaydi, shuning uchun abduhakimhakimov5@gmail.com manziliga ham yozing. Biznes xizmatlari rejalashtirilgan; hozircha hech biri ishlamaydi va pullik emas.'] },
    { id: 'free', kw: /is (it|narx) free|cost (anything|money)|subscription|price of (the )?(app|service)|бесплатн|платн|подписк|bepulmi|pullikmi|obuna|бепул/,
      q: ['Is NARX free?', 'NARX бесплатный?', 'NARX bepulmi?'],
      a: ['Yes, for shoppers. Business services are planned for later; none are live or charged today.',
        'Да, для покупателей. Сервисы для бизнеса запланированы на будущее; сейчас ни один не работает и не платный.',
        'Ha, xaridorlar uchun. Biznes xizmatlari keyinroq rejalashtirilgan; hozircha hech biri ishlamaydi va pullik emas.'] },
    { id: 'cities', kw: /samarkand|samarqand|bukhara|buxoro|andijan|andijon|fergana|farg‘ona|farg'ona|namangan|other cit|which cit|regions|самарканд|бухар|андижан|фергана|наманган|другие город|в каких город|регион|boshqa shahar|qaysi shahar|viloyat|вилоят/,
      q: ['Which cities does NARX cover?', 'Какие города охватывает NARX?', 'NARX qaysi shaharlarni qamraydi?'],
      a: ['Tashkent only for now. Samarkand, Bukhara, Andijan, Fergana and Namangan are planned but not covered yet. Makro prices are published for Tashkent and the region; Korzinka catalogue prices are chain-wide; Magnit prices are for its Tashkent City shop.',
        'Пока только Ташкент. Самарканд, Бухара, Андижан, Фергана и Наманган запланированы, но пока не охвачены. Цены Makro опубликованы для Ташкента и области; цены каталога Korzinka — для всей сети, цены Magnit — для магазина Tashkent City.',
        'Hozircha faqat Toshkent. Samarqand, Buxoro, Andijon, Farg‘ona va Namangan rejalashtirilgan, lekin hali qamrab olinmagan. Makro narxlari Toshkent va viloyat uchun e’lon qilingan; Korzinka katalog narxlari butun tarmoq uchun, Magnit narxlari Tashkent City do‘koni uchun.'] },
    { id: 'partner', kw: /partner|official (site|app) of|affiliat|sponsor|партн[её]р|официальный сайт (korzinka|makro|корзинк|макро)|hamkor|ҳамкор|ҳамкорлик/,
      q: ['Is NARX a partner of Korzinka, Makro, Baraka Market or Magnit?', 'NARX — партнёр Korzinka, Makro, Baraka Market или Magnit?', 'NARX Korzinka, Makro, Baraka Market yoki Magnit’ning hamkorimi?'],
      a: ['No. NARX has no partnership with any retailer. It shows prices the retailers published themselves, with a link to the source.',
        'Нет. У NARX нет партнёрства ни с одной сетью. Он показывает цены, которые сети опубликовали сами, со ссылкой на источник.',
        'Yo‘q. NARX’ning hech qaysi tarmoq bilan hamkorligi yo‘q. U tarmoqlar o‘zlari e’lon qilgan narxlarni manba havolasi bilan ko‘rsatadi.'] },
    { id: 'privacy', kw: /privacy|my data|personal data|cookies|account|sign in|log in|register an account|конфиденциальн|мои данные|персональн|аккаунт|войти|регистрац(ия|ию) аккаунт|maxfiylik|shaxsiy ma’lumot|shaxsiy ma'lumot|akkaunt|kirish|махфийлик/,
      q: ['Do I need an account? What data is stored?', 'Нужен ли аккаунт? Какие данные хранятся?', 'Akkaunt kerakmi? Qanday ma’lumot saqlanadi?'],
      a: ['No account is needed and NARX has no sign-in of its own yet. Your language, area and price reports are stored only in this browser. Shopping lists are stored in this browser too and, if you open NARX on claude.ai while signed in, also privately in that account so they follow you to other devices; nobody else can read them. You can export or delete your data on the “Your NARX” page.',
        'Аккаунт не нужен, собственного входа у NARX пока нет. Язык, район и сообщения о ценах хранятся только в этом браузере. Списки покупок тоже хранятся в браузере, а если открыть NARX на claude.ai со входом в аккаунт — ещё и приватно в этом аккаунте, чтобы они были доступны на других устройствах; никто другой их не видит. Выгрузить или удалить данные можно на странице «Ваш NARX».',
        'Akkaunt kerak emas, NARXning o‘z kirish tizimi hali yo‘q. Til, hudud va narx xabarlaringiz faqat shu brauzerda saqlanadi. Xarid ro‘yxatlari ham brauzerda saqlanadi, NARX claude.ai’da hisobga kirib ochilsa esa boshqa qurilmalarda ham chiqishi uchun o‘sha hisobda maxfiy saqlanadi; ularni boshqa hech kim ko‘rmaydi. Ma’lumotlarni «Sizning NARX» sahifasida yuklab olish yoki o‘chirish mumkin.'] },
    { id: 'team', kw: /founder|founded|co-?founder|основал|основали|who (made|created|built|is behind|runs|owns)|team behind|behind narx|основател|кто (создал|сделал|стоит за|делает|владеет)|команд[аеу] narx|asoschi|kim yaratgan|kim tuzgan|kim ochgan|jamoa|асосчи/,
      q: ['Who is behind NARX?', 'Кто стоит за NARX?', 'NARX ortida kim turibdi?'],
      a: ['Abduxakim Xakimov is the founder of NARX. He is building it to make grocery prices in Uzbekistan more transparent, accessible and comparable. You can reach him at abduhakimhakimov5@gmail.com.',
        'Абдухаким Хакимов — основатель NARX. Он развивает проект, чтобы цены на продукты в Узбекистане стали прозрачнее, доступнее и сопоставимее. Связаться с ним: abduhakimhakimov5@gmail.com.',
        'Abduxakim Xakimov — NARX asoschisi. U O‘zbekistonda oziq-ovqat narxlarini yanada shaffof, qulay va solishtiriladigan qilish uchun NARX’ni yaratmoqda. U bilan bog‘lanish: abduhakimhakimov5@gmail.com.'] },
    { id: 'contact', kw: /contact|e-?mail|(^|[^a-z])phone|telegram|reach (you|the team)|talk to (a )?(human|person|someone)|real person|representative|support|operator|связаться|контакт|почт|телефон|телеграм|поговорить с (человеком|оператором)|оператор|поддержк|bog‘lan|bog'lan|aloqa|telefon|operator|odam bilan|xodim|боғлан|алоқа/,
      q: ['How can I contact NARX?', 'Как связаться с NARX?', 'NARX bilan qanday bog‘lanish mumkin?'],
      a: ['Email abduhakimhakimov5@gmail.com (Abduxakim Xakimov, Founder). Email is the contact channel for questions; prices are also available in the Telegram bot @narxuzb_bot. There is no phone line yet.',
        'Пишите на abduhakimhakimov5@gmail.com (Абдухаким Хакимов, основатель). Это канал связи для вопросов; цены также есть в Telegram-боте @narxuzb_bot. Телефона пока нет.',
        'abduhakimhakimov5@gmail.com manziliga yozing (Abduxakim Xakimov, asoschi). Bu savollar uchun aloqa kanali; narxlar Telegram-bot @narxuzb_bot’da ham bor. Telefon hali yo‘q.'] },
    { id: 'stock', kw: /in stock|availab|sold out|stock level|в наличии|наличи|закончил(ся|ась)|остатк|mavjudmi|bormi|tugaganmi|қолдиқ|мавжуд/,
      q: ['Does NARX show whether a product is in stock?', 'Показывает ли NARX наличие товара?', 'NARX mahsulot borligini ko‘rsatadimi?'],
      a: ['No. NARX does not track stock. A listing means the retailer published a price for the product; Korzinka’s catalogue notes that promotional quantities are limited. Please check with the store.',
        'Нет. NARX не отслеживает наличие. Если товар есть в списке, значит сеть опубликовала на него цену; в каталоге Korzinka указано, что количество акционного товара ограничено. Уточняйте в магазине.',
        'Yo‘q. NARX qoldiqni kuzatmaydi. Ro‘yxatda bo‘lishi tarmoq mahsulotga narx e’lon qilganini bildiradi; Korzinka katalogida aksiya mahsuloti miqdori cheklanganligi aytilgan. Iltimos, do‘kondan aniqlang.'] },
    { id: 'hours', kw: /opening hours|open (now|today|until)|working hours|address|nearest|near me|which branch|location of|часы работы|работает ли|до скольки|адрес|ближайш|рядом со мной|филиал|ish vaqti|manzil|eng yaqin|filial|qachongacha ishlaydi|манзил|филиал/,
      q: ['Store addresses and opening hours?', 'Адреса и часы работы магазинов?', 'Do‘kon manzillari va ish vaqti?'],
      a: ['The NARX store map shows grocery store addresses only where there is a source: the retailer’s own store list or OpenStreetMap community data, and each store is labelled accordingly. Opening hours and phone numbers appear only when the retailer publishes them; otherwise please check the retailer’s website. Demo stores used in price examples are fictional and are not on the map.',
        'Карта магазинов NARX показывает адреса только при наличии источника: собственного списка магазинов сети или данных OpenStreetMap, и у каждого магазина это указано. Часы работы и телефоны есть, только если их публикует сама сеть; в остальных случаях смотрите сайт сети. Демо-магазины из примеров цен вымышлены и на карте не показаны.',
        'NARX do‘konlar xaritasi manzillarni faqat manba bo‘lganda ko‘rsatadi: tarmoqning o‘z do‘konlar ro‘yxati yoki OpenStreetMap jamoatchilik ma’lumotlari, har bir do‘konda bu ko‘rsatilgan. Ish vaqti va telefon faqat tarmoqning o‘zi e’lon qilganda chiqadi; aks holda tarmoq saytini ko‘ring. Narx misollaridagi demo do‘konlar o‘ylab topilgan va xaritada yo‘q.'] },
    { id: 'loyalty', kw: /loyalty|bonus card|club card|карт(а|ы|у) лояльн|бонусн(ая|ую) карт|клубн(ая|ую) карт|скидочн(ая|ую) карт|bonus karta|chegirma kartasi|klub kartasi|бонус карта/,
      q: ['Do I need a loyalty card for these prices?', 'Нужна ли карта лояльности для этих цен?', 'Bu narxlar uchun bonus karta kerakmi?'],
      a: ['The sources NARX used state no loyalty-card condition for these prices. NARX shows the conditions the retailer published (for example limited quantity or a multi-buy offer) on each product page.',
        'В источниках, которые использовал NARX, условия карты лояльности для этих цен не указаны. Условия, опубликованные сетью (например, ограниченное количество или «несколько штук по акции»), показаны на странице товара.',
        'NARX foydalangan manbalarda bu narxlar uchun bonus karta sharti ko‘rsatilmagan. Tarmoq e’lon qilgan shartlar (masalan, cheklangan miqdor yoki bir nechta dona aksiyasi) mahsulot sahifasida ko‘rsatiladi.'] },
    { id: 'assistant', kw: /who are you|what are you|are you (a )?(bot|ai|human|robot)|what can you do|how can you help|кто ты|что ты (умеешь|можешь)|ты (бот|робот|человек)|чем (ты )?можешь помочь|sen kimsan|siz kimsiz|nima qila olasiz|nima qila olasan|qanday yordam|сиз кимсиз|нима қила/,
      q: ['What can the NARX assistant do?', 'Что умеет помощник NARX?', 'NARX yordamchisi nima qila oladi?'],
      a: ['I answer from NARX data only: prices and promotions from Korzinka, Makro, Baraka Market and Magnit, unit prices, comparisons, budget picks, how NARX collects data, and how to use the site. I can’t place orders, and when something isn’t in NARX data I say so and point you to the team.',
        'Я отвечаю только по данным NARX: цены и акции Korzinka, Makro, Baraka Market и Magnit, цена за единицу, сравнения, подбор под бюджет, как NARX собирает данные и как пользоваться сайтом. Я не оформляю заказы, а если информации нет в данных NARX, так и скажу и подскажу, как связаться с командой.',
        'Men faqat NARX ma’lumotlari asosida javob beraman: Korzinka, Makro, Baraka Market va Magnit narxlari va aksiyalari, birlik narxi, solishtirish, byudjetga mos tanlov, NARX ma’lumotni qanday yig‘ishi va saytdan foydalanish. Buyurtma bera olmayman; ma’lumot NARX’da bo‘lmasa, shuni aytaman va jamoa bilan bog‘lanishni taklif qilaman.'] }
  ];
  // On claude.ai a signed-in visitor's lists are also kept in that account; on narxuz.org they live only in the browser, so the answers there say just that.
  if (!/claude/.test(location.hostname)) {
    const CUT = [
      [' and, when NARX is opened on claude.ai while signed in, privately in that account', ''],
      [', а если NARX открыт на claude.ai со входом в аккаунт — ещё и приватно в этом аккаунте', ''],
      ['shu brauzerda, NARX claude.ai’da hisobga kirib ochilganda esa o‘sha hisobda ham maxfiy saqlanadi', 'shu brauzerda saqlanadi'],
      [' too and, if you open NARX on claude.ai while signed in, also privately in that account so they follow you to other devices; nobody else can read them', ' too; nobody else can read them'],
      [', а если открыть NARX на claude.ai со входом в аккаунт — ещё и приватно в этом аккаунте, чтобы они были доступны на других устройствах; никто другой их не видит', '; никто другой их не видит'],
      [', NARX claude.ai’da hisobga kirib ochilsa esa boshqa qurilmalarda ham chiqishi uchun o‘sha hisobda maxfiy saqlanadi; ularni boshqa hech kim ko‘rmaydi', '; ularni boshqa hech kim ko‘rmaydi']
    ];
    C.FAQ.forEach(f => { f.a = f.a.map(x => CUT.reduce((v, [a, b]) => v.split(a).join(b), x)); });
  }
  C.faq = id => C.FAQ.find(f => f.id === id);
})();

;
/* js/pages.js */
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
  function work(id) { // one piece at a time, and none while the camera of the opening screen moves
    if (!queue || id !== turn) return; const O = window.NARX_OPEN; if (O && O.busy()) { setTimeout(() => work(id), 60); return; }
    const f = queue.shift(); if (f) f(); if (queue && queue.length) soon(() => work(id)); else queue = null;
  }
  const put = f => { if (N.whole) { f(); return; } if (queue) { queue.push(f); return; } queue = [f]; const id = ++turn; soon(() => work(id)); };
  N.later = f => { if (queue) queue.push(f); else f(); };
  N.finish = () => { while (queue && queue.length) queue.shift()(); queue = null; };
  N.trickle = (host, list, make, step) => { const run = host._run = (host._run || 0) + 1; for (let i = 0; i < list.length; i += step) put(() => { if (host.isConnected && host._run === run) host.insertAdjacentHTML('beforeend', make(list.slice(i, i + step))); }); };
  addEventListener('beforeprint', () => N.finish());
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
    N.setLd({ '@context': 'https://schema.org', '@type': 'Product', name: p.name + ', ' + N.packEn(p), brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined, category: N.C[p.cat] ? N.C[p.cat].name : undefined, description: window.NARX_DATA.DESCRIPTIONS[p.fam] || '', image: 'brand/og-image.jpg' });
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

;
/* js/realpages.js */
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

;
/* js/priceline.js */
/* NARX price line: the prices of one product hang on a real scale, one tag per chain.
   Every dot stands at its exact price; tags hang on strings and step aside when prices are close, so the string always shows the true place.
   When the product changes, the same tags slide to their new places and swing a little; with "reduce motion" they simply appear there. */
(function () {
  'use strict';
  const N = window.NARX, esc = N.esc, t = N.t, NS = 'http://www.w3.org/2000/svg';
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const mk = (tag, cls) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); return e; };
  const put = (e, o) => { for (const k in o) e.setAttribute(k, typeof o[k] === 'number' ? Math.round(o[k] * 10) / 10 : o[k]); };

  // the prices of a product, cheapest first, as the line needs them
  const rows = st => st.chains.map(x => ({ r: x.key || x.s.r, name: x.label || N.rname(x.s.ret), col: x.col || N.rcol(x.s.r), price: x.price, x }));
  // one chain with a discount: the price of the offer and the usual price hang on the same line
  N.wasNow = x => ({ chains: [x, { key: 'usual', label: t('pp.usual'), col: '#93A39A', price: x.o.regular, usual: true, s: x.s, o: {} }] });
  // the same facts in words, for screen readers
  N.plText = st => rows(st).map(x => x.name + ': ' + N.fmt(x.price) + ' ' + t('cur')).join(', ');
  N.plHtml = (st, cls) => '<div class="pl ' + (cls || '') + '"><p class="sr" data-pl-t>' + esc(N.plText(st)) + '</p><div class="pl-b" aria-hidden="true"><svg class="pl-s" width="100%" height="100%"></svg></div></div>';

  const STEPS = [1, 2, 2.5, 5, 10];
  function ticks(lo, hi, most) {
    const raw = (hi - lo) / Math.max(1, most), p = Math.pow(10, Math.floor(Math.log10(raw))), st = STEPS.map(s => s * p).find(s => (hi - lo) / s <= most) || 10 * p, out = [];
    for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-6; v += st) out.push(Math.round(v));
    return out;
  }
  // tags keep their order and never overlap: neighbours that are too close share the shift between them
  function dodge(want, w, gap, W) {
    const n = want.length, S = [0]; for (let i = 1; i < n; i++) S[i] = S[i - 1] + (w[i - 1] + w[i]) / 2 + gap;
    const bl = [];
    want.forEach((x, i) => { bl.push({ s: x - S[i], n: 1 }); while (bl.length > 1 && bl[bl.length - 2].s / bl[bl.length - 2].n > bl[bl.length - 1].s / bl[bl.length - 1].n) { const b = bl.pop(); bl[bl.length - 1].s += b.s; bl[bl.length - 1].n += b.n; } });
    const c = []; bl.forEach(b => { for (let i = 0; i < b.n; i++) c.push(b.s / b.n + S[c.length]); });
    for (let i = 0; i < n; i++) c[i] = Math.max(c[i], i ? c[i - 1] + (w[i - 1] + w[i]) / 2 + gap : w[0] / 2);
    if (c[n - 1] > W - w[n - 1] / 2) { c[n - 1] = W - w[n - 1] / 2; for (let i = n - 2; i >= 0; i--) c[i] = Math.min(c[i], c[i + 1] - (w[i] + w[i + 1]) / 2 - gap); }
    return c;
  }

  // o.hold: the line stands without its tags until enter() hangs them up. o.extra(chain): more lines on a tag (old price, price per kilo, last day); the line grows as tall as it needs. o.span: [from, to] keeps the scale still, o.onplan(G) hears where the scale stands
  N.mountPL = function (host, st0, o0) {
    const extra = o0 && o0.extra; let span0 = o0 && o0.span, drawn = '', held = !!(o0 && o0.hold);
    const box = host.querySelector('.pl-b'), svg = host.querySelector('.pl-s'), say = host.querySelector('[data-pl-t]');
    const gT = mk('g', 'pl-t'), wire = mk('line', 'pl-w'), gap = mk('line', 'pl-g'), gS = mk('g', 'pl-str'), gD = mk('g', 'pl-d');
    svg.replaceChildren(gT, wire, gap, gS, gD);
    const T = {}; let raf = 0, last = 0, cur = null, on = [], G = null;

    function tag(r, x) {
      if (T[r]) return T[r];
      const el = document.createElement('div'); el.className = 'pl-tag' + (x.x.key ? ' ' + x.x.key : ''); el.innerHTML = '<span class="tg-s" style="--c:' + x.col + '">' + esc(x.name) + '</span><b class="num"></b>' + (extra ? '<div class="pl-x"></div>' : ''); box.appendChild(el);
      const str = mk('line'), dot = mk('circle'); dot.style.setProperty('--c', x.col); gS.appendChild(str); gD.appendChild(dot);
      return (T[r] = { r, el, b: el.querySelector('b'), more: el.querySelector('.pl-x'), str, dot, x: 0, c: 0, y: 0, a: 0, o: 0, vx: 0, vc: 0, vy: 0, va: 0, live: false, shown: null });
    }
    // the size a tag will have once its text has grown or shrunk: measured on a hidden copy, because the visible tag is still changing
    const sizer = document.createElement('div'); sizer.style.visibility = 'hidden';
    function size(g, price) {
      sizer.className = g.el.className + ' pl-mz'; sizer.innerHTML = g.el.innerHTML; sizer.querySelector('b').textContent = N.fmt(price); box.appendChild(sizer); g.w = sizer.offsetWidth; g.h = sizer.offsetHeight; sizer.remove();
    }
    // where everything must end up for these prices and this width
    function plan(list) {
      const W = box.clientWidth, small = W < 520, y0 = small ? 30 : 34, L = small ? [26, 36] : [30, 42];
      host.classList.toggle('sm', small); host.classList.remove('xs');
      list.forEach((x, i) => { const g = tag(x.r, x); g.el.classList.toggle('low', i === 0 && list.length > 1 && x.price < list[list.length - 1].price); if (extra) g.more.innerHTML = extra(x.x); g.el.style.display = ''; size(g, x.price); });
      // three tags that do not fit side by side on a narrow phone get smaller type
      if (list.reduce((s, x) => s + T[x.r].w + 6, 0) > W * .97) { host.classList.add('xs'); list.forEach(x => size(T[x.r], x.price)); }
      const w = list.map(x => T[x.r].w), n = list.length, min = list[0].price, max = list[n - 1].price, e = 10;
      const a = w[0] / 2 + 4, b = W - w[n - 1] / 2 - 4, need = min * .25, span = max - min;
      // the scale is at least a quarter of the lowest price wide: a tiny difference must also look tiny
      const f = Math.min(1, span / need), mw = Math.max.apply(null, w), pa = span0 ? mw / 2 + 4 : n < 2 || !span ? W / 2 : a + (b - a) * (1 - f) / 2, k = span0 ? (span0[1] - span0[0]) / Math.max(1, W - mw - 8) : Math.max(span, need) / Math.max(1, b - a), v0 = span0 ? span0[0] : min;
      const val = px => v0 + (px - pa) * k, X = v => pa + (v - v0) / k, lo = Math.max(0, val(e)), hi = val(W - e);
      const want = list.map(x => X(x.price)), c = dodge(want, w, small ? 6 : 10, W);
      if (extra) box.style.height = Math.ceil(Math.max.apply(null, list.map((x, i) => y0 + (i === 0 && n > 1 ? L[0] : L[1]) + T[x.r].h)) + 16) + 'px';
      return { W, y0, e, small, lo, hi, X, tk: ticks(lo, hi, Math.max(2, Math.floor(W / (small ? 92 : 118)))), to: list.map((x, i) => ({ r: x.r, price: x.price, x: want[i], c: c[i], y: y0 + (i === 0 && n > 1 ? L[0] : L[1]) })) };
    }
    function drawScale() {
      const key = [G.W, G.y0, G.lo, G.hi].map(v => Math.round(v * 10)).join(); if (key === drawn) return; drawn = key;
      put(wire, { x1: G.e, x2: G.W - G.e, y1: G.y0, y2: G.y0 });
      const old = gT.lastElementChild, g = mk('g');
      G.tk.forEach(v => { const x = G.X(v); if (x < G.e + 4 || x > G.W - G.e - 4) return; const l = mk('line'); put(l, { x1: x, x2: x, y1: G.y0 - 6, y2: G.y0 }); const s = mk('text'); s.textContent = N.fmt(v); const half = s.textContent.length * 3.3; put(s, { x: Math.min(G.W - half - 2, Math.max(half + 2, x)), y: G.y0 - 13, 'text-anchor': 'middle' }); g.append(l, s); });
      if (old) { old.setAttribute('class', 'out'); setTimeout(() => old.remove(), 260); } gT.appendChild(g);
    }
    function paint() {
      let a = null, z = null;
      Object.values(T).forEach(g => {
        if (!g.live && g.o < .02) { g.el.style.display = 'none'; g.str.style.opacity = g.dot.style.opacity = 0; return; }
        const y = g.y; g.el.style.transform = 'translate(' + (g.c - g.w / 2).toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + g.a.toFixed(2) + 'deg)'; g.el.style.opacity = g.o.toFixed(2);
        put(g.str, { x1: g.x, y1: G.y0, x2: g.c, y2: y + 7 }); put(g.dot, { cx: g.x, cy: G.y0, r: g.el.classList.contains('low') ? 7.5 : 6 }); g.str.style.opacity = g.dot.style.opacity = g.o.toFixed(2);
      });
      if (on.length > 1) { a = T[on[0]].x; z = T[on[on.length - 1]].x; }
      put(gap, { x1: a == null ? 0 : a, x2: z == null ? 0 : z, y1: G.y0, y2: G.y0 }); gap.style.opacity = a == null ? 0 : 1;
    }
    function snap() { if (held) { Object.values(T).forEach(g => { g.live = false; g.o = 0; g.el.style.display = 'none'; g.str.style.opacity = g.dot.style.opacity = 0; }); gap.style.opacity = 0; return; } G.to.forEach(q => { const g = T[q.r]; Object.assign(g, { x: q.x, c: q.c, y: q.y, a: 0, o: 1, vx: 0, vc: 0, vy: 0, va: 0, shown: q.price }); g.b.textContent = N.fmt(q.price); }); Object.values(T).forEach(g => { if (!g.live) g.o = 0; }); paint(); }
    function step(now) {
      const dt = Math.min(.032, (now - last) / 1000 || .016); last = now; let busy = false;
      for (let s = 0; s < 2; s++) { const h = dt / 2;
        Object.values(T).forEach(g => {
          const q = g.q; if (!q) return; if (now < g.at) { busy = true; return; }
          const sp = (p, v, to, k, d) => { g[v] += ((to - g[p]) * k - g[v] * d) * h; g[p] += g[v] * h; };
          sp('x', 'vx', q.x, 170, 22); sp('c', 'vc', q.c, 130, 17); sp('y', 'vy', g.live ? q.y : G.y0 - 14, 190, 19);
          g.va += ((Math.max(-13, Math.min(13, -g.vc * .022)) - g.a) * 120 - g.va * 7) * h; g.a += g.va * h;
          g.o += ((g.live ? 1 : 0) - g.o) * Math.min(1, h * (g.live ? 14 : 18));
          if (Math.abs(g.vx) + Math.abs(g.vc) + Math.abs(g.vy) > 1.5 || Math.abs(g.va) > .6 || Math.abs(g.a) > .08 || Math.abs((g.live ? 1 : 0) - g.o) > .02) busy = true;
        }); }
      // the number runs from the old price to the new one, then shows the exact price
      G.to.forEach(q => { const g = T[q.r]; if (g.from == null) return; const p = Math.min(1, (now - g.t0) / 460); if (p < 1) { busy = true; g.b.textContent = N.fmt(Math.round((g.from + (q.price - g.from) * (1 - Math.pow(1 - p, 3))) / 10) * 10); } else { g.b.textContent = N.fmt(q.price); g.from = null; } });
      if (busy) { paint(); raf = requestAnimationFrame(step); } else { raf = 0; snap(); }
    }
    function set(st, o) {
      o = o || {}; if (o.span) span0 = o.span; const list = rows(st), move = !o.still && !calm() && !document.hidden; cur = st; on = list.map(x => x.r);
      if (say) say.textContent = N.plText(st);
      G = plan(list); if (o0 && o0.onplan) o0.onplan(G); const now = performance.now();
      Object.values(T).forEach(g => { const i = G.to.findIndex(q => q.r === g.r); g.was = g.live; g.live = i >= 0; });
      G.to.forEach((q, i) => {
        const g = T[q.r];
        if (move && !g.was) { Object.assign(g, { x: q.x, c: q.c, y: G.y0 - 10, o: 0, a: i % 2 ? 9 : -9, vx: 0, vc: 0, vy: 0, va: 0, at: now + (o.delay || 0) + i * 90, from: null }); g.b.textContent = N.fmt(q.price); }
        else if (move) { g.at = now; if (o.direct === q.r) { g.x = q.x; g.vx = 0; g.from = null; g.b.textContent = N.fmt(q.price); } else if (g.shown !== q.price) { g.from = g.shown; g.t0 = now; } } // the tag under the visitor's finger follows it at once
        g.q = q; g.shown = q.price; g.el.style.width = '';
      });
      drawScale(); cancelAnimationFrame(raf); raf = 0;
      if (move && !held) { last = now; paint(); raf = requestAnimationFrame(step); } else snap();
    }
    function enter(delay) { if (!held) return; held = false; if (!cur || !box.isConnected) return; Object.values(T).forEach(g => { g.live = false; g.o = 0; }); set(cur, { delay }); }
    set(st0, { still: true });
    let W0 = box.clientWidth;
    const ro = window.ResizeObserver ? new ResizeObserver(() => { if (!box.isConnected) { ro.disconnect(); return; } if (Math.abs(box.clientWidth - W0) < 1) return; W0 = box.clientWidth; if (cur) set(cur, { still: true }); }) : null; if (ro) ro.observe(box);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (box.isConnected && !raf) set(cur, { still: true }); });
    return { set, enter, el: host };
  };

  /* ---------- where this price stands among all goods of the same kind ----------
     One dot per product at its price per kilo, litre or piece; the product of the page is the lime one. */
  function kin(p) {
    const u = N.unitInfo(p); if (u.unknown || !p.type) return null;
    const L = N.products.filter(x => x.real && x.type === p.type).map(x => ({ x, s: N.stats(x.id), u: N.unitInfo(x) })).filter(z => z.s.count && z.u.label === u.label && isFinite(z.s.minUnit) && z.s.minUnit > 0).map(z => ({ p: z.x, v: z.s.minUnit, price: z.s.min, r: z.s.best.s.r })).sort((a, b) => a.v - b.v);
    const me = L.find(z => z.p.id === p.id); if (!me || L.length < 6) return null;
    return { L, me, u, below: L.filter(z => z.v < me.v - .5).length };
  }
  const unitWord = l => (l === t('u.kg') ? t('kl.kg') : l === t('u.L') ? t('kl.l') : l === t('u.piece') ? t('kl.pc') : l);
  N.kindHtml = function (p) {
    const k = kin(p); if (!k) return ''; const n = k.L.length, chains = ['korzinka', 'makro', 'baraka', 'magnit'].filter(r => k.L.some(z => z.r === r));
    return '<section class="kl" aria-labelledby="klT"><div class="kl-h"><h2 id="klT">' + t('kl.title', { k: esc(N.ptype(p)), u: esc(unitWord(k.u.label)) }) + '</h2><p>' + (k.below ? t('kl.below', { a: '<b>' + N.pl(k.below, 'w.product') + '</b>', n: '<b class="num">' + N.fmt(n) + '</b>' }) : t('kl.best', { n: N.fmt(n) })) + '</p></div>' +
      '<div class="kl-b" data-kl="' + esc(p.id) + '" data-nosnow aria-hidden="true"><svg width="100%"></svg></div><p class="kl-l">' + chains.map(r => '<span class="rm" style="--c:' + N.rcol(r) + '">' + esc(N.rname(N.R[r])) + '</span>').join('') + '<span class="kl-me">' + t('kl.this') + '</span></p></section>';
  };
  N.mountKind = function (p) {
    const box = document.querySelector('[data-kl]'), k = box && kin(p); if (!k) return; const svg = box.firstElementChild;
    let dots = [], tip = null;
    function draw() {
      const W = box.clientWidth, small = W < 560, r = small ? 4.6 : 6, gap = r * 2 + 1.4, m = r + 6, v = k.L.map(z => z.v), n = v.length, p96 = v[Math.min(n - 1, Math.floor((n - 1) * .95))], cut = v[n - 1] > p96 * 1.45 ? Math.max(p96, k.me.v) * 1.04 : v[n - 1], lo = Math.max(0, v[0] - (cut - v[0]) * .02), X = q => m + (q - lo) / Math.max(1, cut - lo) * (W - 2 * m);
      const out = k.L.filter(z => z.v > cut), list = k.L.filter(z => z.v <= cut); dots = [];
      list.forEach(z => { const x = X(z.v); let y = 0; for (let i = 0; i < 80; i++) { y = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * gap * .5; if (!dots.some(d => Math.abs(d.x - x) < gap && Math.hypot(d.x - x, d.y - y) < gap)) break; } dots.push({ x, y, z }); });
      const me = dots.find(d => d.z === k.me), top = Math.max(r + 2, Math.max.apply(null, dots.map(d => -d.y)) + r + 2), bot = Math.max(r + 2, Math.max.apply(null, dots.map(d => d.y)) + r + 2), flag = 58, y0 = flag + top, H = Math.ceil(y0 + bot + 34);
      svg.setAttribute('height', H); svg.replaceChildren();
      const axis = y0 + bot + 8, ax = mk('line', 'kl-ax'); put(ax, { x1: 0, x2: W, y1: axis, y2: axis }); svg.append(ax);
      ticks(lo, cut, Math.max(2, Math.floor(W / (small ? 92 : 130)))).forEach(q => { const x = X(q), l = mk('line', 'kl-tk'), s = mk('text'); put(l, { x1: x, x2: x, y1: axis, y2: axis + 5 }); s.textContent = N.fmt(q); const half = s.textContent.length * 3.5; if (x - half < 0 || x + half > W - (out.length ? 96 : 0)) return; put(s, { x, y: axis + 20, 'text-anchor': 'middle' }); svg.append(l, s); });
      if (out.length) { const s = mk('text', 'kl-out'); s.textContent = t('kl.out', { n: out.length }); put(s, { x: W - 2, y: axis + 20, 'text-anchor': 'end' }); svg.append(s); }
      dots.forEach(d => { d.y += y0; if (d === me) return; const c = mk('circle'); c.style.setProperty('--c', N.rcol(d.z.r)); put(c, { cx: d.x, cy: d.y, r }); d.el = c; svg.append(c); });
      const ln = mk('line', 'kl-st'), c = mk('circle', 'me'); put(ln, { x1: me.x, x2: me.x, y1: 44, y2: me.y - r - 3 }); put(c, { cx: me.x, cy: me.y, r: r + 4 }); svg.append(ln, c);
      if (!tag) { tag = document.createElement('div'); tag.className = 'kl-tag'; tag.innerHTML = '<b class="num">' + N.fmt(k.me.v) + '</b><small>' + t('cur') + ' / ' + esc(k.u.label) + '</small>'; box.append(tag); }
      tag.style.left = Math.min(W - tag.offsetWidth / 2, Math.max(tag.offsetWidth / 2, me.x)) + 'px';
    }
    let tag = null; draw();
    const near = e => { const b = svg.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null, bd = 26; dots.forEach(d => { const q = Math.hypot(d.x - x, d.y - y); if (q < bd) { bd = q; best = d; } }); return best; };
    let on = null; const mark = d => { if (on && on.el) on.el.classList.remove('hov'); on = d; if (d && d.el) d.el.classList.add('hov'); };
    const hide = () => { mark(null); if (tip) tip.hidden = true; box.style.cursor = ''; };
    const show = d => { mark(d); if (!tip) { tip = document.createElement('div'); tip.className = 'an-tip kl-tip'; box.append(tip); } const z = d.z; tip.innerHTML = '<b>' + esc(N.pname(z.p)) + '</b><span>' + N.fmt(z.v) + ' ' + t('cur') + ' / ' + esc(k.u.label) + ', ' + esc(N.rname(N.R[z.r])) + '</span>'; tip.hidden = false; const b = svg.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, b.left + d.x - w / 2)) + 'px'; tip.style.top = Math.max(76, b.top + d.y - tip.offsetHeight - 14) + 'px'; box.style.cursor = d.z === k.me ? '' : 'pointer'; };
    box.addEventListener('pointermove', e => { const d = near(e); if (d) { if (d !== on) show(d); } else hide(); }); box.addEventListener('pointerleave', hide); addEventListener('scroll', hide, { passive: true, once: true });
    // a mouse opens the product at once; on a touch screen the first touch names it, the second opens it
    let last = null; box.addEventListener('click', e => { const d = near(e); if (!d || d.z === k.me) return; if (e.pointerType === 'touch' && last !== d) { last = d; show(d); return; } location.hash = 'p-' + d.z.p.id; });
    if (window.ResizeObserver) { let w = box.clientWidth; const ro = new ResizeObserver(() => { if (!box.isConnected) { ro.disconnect(); return; } if (Math.abs(box.clientWidth - w) > 1) { w = box.clientWidth; hide(); draw(); } }); ro.observe(box); }
  };
})();

;
/* js/vitrine.js */
/* NARX shop window: the goods that several chains sell stand on one lit shelf. The middle one is chosen, and its prices hang below on the price line.
   Arrows, keys, a swipe or a click on a neighbour change the product. Until the visitor touches it, the window moves on by itself every few seconds. */
(function () {
  'use strict';
  const N = window.NARX, esc = N.esc, t = N.t;
  const KEPT = (window.NARX_FIRST && window.NARX_FIRST.kept) || {}, V = { i: KEPT.vi || 0, auto: KEPT.auto !== false }; // the place is kept while the visitor walks through the site, and when the page is loaded again
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const ICON = { l: 'm15 5-7 7 7 7', r: 'm9 5 7 7-7 7' };
  const svg = (d, w) => '<svg width="' + (w || 20) + '" height="' + (w || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  const PAUSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>', PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
  const LAMP = N.LAMP = '<svg class="vit-lamp" viewBox="0 0 150 64" aria-hidden="true"><path d="M75 0V14" stroke="#1B2A24" stroke-width="3"/><path d="M66 13H84L88 22H62Z" fill="#24463B"/><path d="M62 22H88C108 27 122 38 128 52H22C28 38 42 27 62 22Z" fill="url(#vlA)"/><path d="M22 52H128V55H22Z" fill="#0F2720"/><ellipse cx="75" cy="55" rx="46" ry="5.4" fill="#FFF9DE"/><path d="M50 27C39 32 31 40 28 49" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/><defs><linearGradient id="vlA" x1="0" x2="1"><stop stop-color="#2F6351"/><stop offset=".45" stop-color="#1D4639"/><stop offset="1" stop-color="#0F2B23"/></linearGradient></defs></svg>';

  // how wide the pack is for its height: from the measured photo, or about half for a drawing
  const ratio = p => { const b = N.photoBox(p); return b ? b.r : .62; };
  const words = x => { const c = x.st.chains, a = c[0], z = c[c.length - 1]; return t('vt.diff', { a: esc(N.rname(a.s.ret)), b: esc(N.rname(z.s.ret)), d: '<b class="num">' + N.fmt(z.price - a.price) + '</b>' }); };
  const fitName = (tx, p) => N.fitName(tx.querySelector('.vit-n a'), tx.querySelector('.vit-s'), p);
  const info = x => '<h2 class="vit-n"><a href="#p-' + esc(x.p.id) + '">' + esc(N.cardName(x.p)) + '</a></h2><p class="vit-s">' + esc(N.pack(x.p)) + '</p><p class="vit-g">' + words(x) + '</p>';

  N.vitrineHtml = function (list, foot) {
    const n = list.length; if (!n) return ''; V.i = ((V.i % n) + n) % n; const x = list[V.i];
    const good = (g, i) => { const d = Math.min((i - V.i + n) % n, (V.i - i + n) % n); return '<a class="vg' + (N.onWhite(g.p) ? ' wh' : '') + '" href="#p-' + esc(g.p.id) + '" data-i="' + i + '" draggable="false" aria-label="' + esc(N.cardName(g.p) + ', ' + N.pack(g.p) + '. ' + N.plText(g.st)) + '">' + N.pic(g.p, { w: 640, eager: d < 3 }) + '</a>'; };
    return '<div class="vit" id="vit" data-nosnow><div class="vit-room">' + LAMP +
      '<div class="vit-st" id="vitSt" role="group" aria-roledescription="' + esc(t('vt.role')) + '" aria-label="' + esc(t('h.shelfL')) + '">' + list.map(good).join('') + '</div>' +
      '<button type="button" class="vit-ar l" data-v="-1" aria-label="' + esc(t('vt.prev')) + '">' + svg(ICON.l) + '</button><button type="button" class="vit-ar r" data-v="1" aria-label="' + esc(t('vt.next')) + '">' + svg(ICON.r) + '</button></div><i class="vit-aw" aria-hidden="true"></i>' +
      '<div class="vit-ledge" aria-hidden="true"></div>' +
      '<div class="vit-info"><div class="vit-l"><div class="vit-tx" id="vitTx">' + info(x) + '</div><div class="vit-bt"><button type="button" class="vit-b" id="vitAdd" data-add="' + esc(x.p.id) + '">' + svg('M12 5v14M5 12h14', 17) + '<span>' + t('vt.add') + '</span></button><button type="button" class="vit-b sq" id="vitPlay" aria-label="' + esc(t(V.auto ? 'vt.pause' : 'vt.play')) + '">' + (V.auto ? PAUSE : PLAY) + '</button><span class="vit-c num" id="vitC">' + t('vt.of', { i: V.i + 1, n }) + '</span></div></div>' +
      '<div class="vit-r" id="vitPl">' + N.plHtml(x.st) + '</div></div>' + (foot || '') + '</div>';
  };

  N.mountVitrine = function (list) {
    const root = document.getElementById('vit'); if (!root) return;
    const st = document.getElementById('vitSt'), tx = document.getElementById('vitTx'), add = document.getElementById('vitAdd'), play = document.getElementById('vitPlay'), cnt = document.getElementById('vitC');
    const goods = Array.from(st.children), n = goods.length, O = window.NARX_OPEN, late = !!(O && O.active), line = N.mountPL(document.getElementById('vitPl').firstElementChild, list[V.i].st, late ? { hold: true } : null);
    const R = list.map(x => ratio(x.p)), SC = [1, .66, .55, .48, .44, .42, .4];
    let W = 0, H = 0, timer = 0, seen = true, hold = false, drag = null;

    // the shelf for a chosen product: equal gaps between the packs, whatever their width
    function shelf(a) {
      const gap = W < 560 ? 16 : 34, box = H * 1.12, wide = i => Math.min(box, H * R[i]), out = new Array(n), half = Math.floor(n / 2);
      out[a] = { x: 0, s: 1, d: 0 };
      for (const dir of [1, -1]) { let edge = wide(a) / 2; for (let k = 1; k <= (dir > 0 ? half : n - 1 - half); k++) { const i = ((a + dir * k) % n + n) % n, s = SC[Math.min(k, SC.length - 1)], w = wide(i) * s; const x = edge + gap * (k === 1 ? 1.25 : 1) + w / 2; out[i] = { x: dir * x, s, d: k }; edge = x + w / 2; } }
      return out;
    }
    function place(shift) {
      const s = shift || 0, a0 = V.i, A = shelf(a0), B = s ? shelf(((a0 + (s > 0 ? 1 : -1)) % n + n) % n) : null, f = Math.abs(s);
      goods.forEach((g, i) => {
        let { x, s: k, d } = A[i]; if (B) { const q = B[i]; if (Math.abs(q.x - x) > W) { if (f > .5) { x = q.x; k = q.s; } } else { x += (q.x - x) * f; k += (q.s - k) * f; } }
        const vis = Math.abs(x) - H * k * .56 < W / 2 + 10;
        g.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) scale(' + k.toFixed(4) + ')'; g.style.opacity = vis ? 1 : 0; g.style.visibility = vis ? '' : 'hidden'; g.style.zIndex = 20 - d;
        g.classList.toggle('on', i === a0); g.tabIndex = i === a0 ? 0 : -1; if (i === a0) g.setAttribute('aria-current', 'true'); else g.removeAttribute('aria-current');
      });
    }
    function measure() { W = st.clientWidth; H = goods[0].offsetHeight || 200; }
    function show(i, byHand) {
      const k = ((i % n) + n) % n; if (k === V.i) { place(); return; } V.i = k; const x = list[k];
      st.classList.remove('still'); place(); line.set(x.st);
      if (byHand) tx.setAttribute('aria-live', 'polite'); else tx.removeAttribute('aria-live');
      tx.classList.add('out'); setTimeout(() => { tx.innerHTML = info(x); fitName(tx, x.p); tx.classList.remove('out'); }, calm() ? 0 : 140);
      add.dataset.add = x.p.id; cnt.textContent = t('vt.of', { i: k + 1, n });
    }
    const next = (d, hand) => { if (hand) stop(); show(V.i + d, hand); };
    function tick() { clearTimeout(timer); if (V.auto && !calm()) timer = setTimeout(() => { if (!root.isConnected) return; if (seen && !hold && !document.hidden && !drag && !document.body.classList.contains('intro-on')) next(1); tick(); }, 5200); }
    if (late) O.onopen.push(() => { if (root.isConnected) line.enter(60); tick(); }); // after the opening the prices are hung up; the first change comes a full pause later
    function stop() { if (!V.auto) return; V.auto = false; clearTimeout(timer); play.innerHTML = PLAY; play.setAttribute('aria-label', t('vt.play')); }
    function start() { V.auto = true; play.innerHTML = PAUSE; play.setAttribute('aria-label', t('vt.pause')); tick(); }

    root.querySelectorAll('.vit-ar').forEach(b => b.addEventListener('click', () => next(+b.dataset.v, true)));
    play.addEventListener('click', () => { if (V.auto) stop(); else { start(); next(1); } });
    if (calm()) play.hidden = true;
    st.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); next(d, true); goods[V.i].focus({ preventScroll: true }); });
    // the chosen product opens its page, a neighbour comes to the middle
    st.addEventListener('click', e => { const g = e.target.closest('.vg'); if (!g) return; if (drag && drag.moved) { e.preventDefault(); return; } const i = +g.dataset.i; if (i !== V.i) { e.preventDefault(); stop(); show(i, true); } });
    st.addEventListener('dragstart', e => e.preventDefault());
    st.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, moved: false, id: e.pointerId }; });
    const unit = () => Math.max(120, Math.min(W * .3, 260));
    addEventListener('pointermove', onMove, { passive: true }); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
    function onMove(e) {
      if (!root.isConnected) return off(); if (!drag || drag.done || e.pointerId !== drag.id) return; drag.dx = e.clientX - drag.x;
      if (!drag.moved) { if (Math.abs(drag.dx) < 8) return; if (Math.abs(e.clientY - drag.y) > Math.abs(drag.dx) * 1.2) { drag = null; return; } drag.moved = true; stop(); st.classList.add('still'); }
      let f = -drag.dx / unit(); while (f > 1) { f -= 1; V.i = (V.i + 1) % n; drag.x -= unit(); drag.sw = true; } while (f < -1) { f += 1; V.i = (V.i - 1 + n) % n; drag.x += unit(); drag.sw = true; } place(f);
    }
    function onUp(e) {
      if (!drag || drag.done || (e.pointerId !== drag.id)) return; if (!drag.moved) { drag = null; return; }
      const f = -(e.clientX - drag.x) / unit(), v = -(e.clientX - drag.x) / Math.max(30, e.timeStamp - drag.t), go = e.type === 'pointercancel' ? 0 : f > .28 || (v > .35 && f > .05) ? 1 : f < -.28 || (v < -.35 && f < -.05) ? -1 : 0, sw = drag.sw, at = V.i;
      drag.done = true; st.classList.remove('still'); if (go) show(at + go, true); else { place(); if (sw) { const k = V.i; V.i = -1; show(k, true); } } setTimeout(() => { drag = null; }, 30);
    }
    function off() { removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); }
    root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = true; }); root.addEventListener('pointerleave', () => { hold = false; });
    root.addEventListener('focusin', () => { hold = true; }); root.addEventListener('focusout', () => { hold = false; });
    if (window.IntersectionObserver) new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; }, { threshold: .35 }).observe(root);
    const re = () => { if (!root.isConnected) return; fitName(tx, list[V.i].p); const w = st.clientWidth, h = goods[0].offsetHeight; if (Math.abs(w - W) < 1 && Math.abs(h - H) < 1) return; measure(); st.classList.add('still'); place(); };
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (!root.isConnected) { ro.disconnect(); return; } re(); }); ro.observe(st); }
    fitName(tx, list[V.i].p); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (root.isConnected) fitName(tx, list[V.i].p); });
    measure(); st.classList.add('still'); place(); requestAnimationFrame(() => requestAnimationFrame(() => st.classList.remove('still'))); tick();
    V.api = { next: d => next(d, true), show: i => { stop(); show(i, true); }, state: () => V, line };
    N.vitrine = V.api;
  };
})();

;
/* js/receipts.js */
/* NARX two receipts: the same goods added up in two chains, side by side. Every product both chains sell is counted; the paper lists a few of them
   (picked by a fixed shuffle across kinds, never by price) and the totals are always for all of them. */
(function () {
  'use strict';
  const N = window.NARX, esc = N.esc, t = N.t;
  const ORDER = ['korzinka', 'makro', 'baraka', 'magnit'], RC = N.own('receipts', { pair: null, from: 0, printed: false }), LINES = 6;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* every pair of chains with its common goods and their prices, the pair with the most goods first */
  N.chainPairs = function (least) {
    const m = {};
    N.products.forEach(p => {
      if (!p.real) return; const c = N.stats(p.id).chains; if (!c || c.length < 2) return; const by = {}; c.forEach(x => { by[x.s.r] = x.price; });
      const ids = ORDER.filter(r => by[r] != null); for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const k = ids[i] + '~' + ids[j]; (m[k] = m[k] || { k, a: ids[i], b: ids[j], rows: [] }).rows.push({ p, a: by[ids[i]], b: by[ids[j]] }); }
    });
    return Object.values(m).filter(x => x.rows.length >= (least || 1)).sort((x, y) => y.rows.length - x.rows.length);
  };
  // a fixed order that has nothing to do with prices: one product of every kind, then the next of every kind, and so on
  function mixed(rows) {
    const kinds = {}; rows.slice().sort((x, y) => hash(x.p.id) - hash(y.p.id)).forEach(r => { (kinds[r.p.type] = kinds[r.p.type] || []).push(r); });
    const q = Object.keys(kinds).sort((x, y) => hash(x) - hash(y)).map(k => kinds[k]), out = []; for (let i = 0; out.length < rows.length; i++) q.forEach(l => { if (l[i]) out.push(l[i]); });
    return out;
  }
  const name = r => N.rname(N.R[r]), dot = r => '<span class="rm" style="--c:' + N.rcol(r) + '">' + esc(name(r)) + '</span>';
  const today = () => { const m = N.obs.reduce((a, o) => (o.real && o.t > a ? o.t : a), 0), d = new Date(m); return d.getDate() + ' ' + N.mon(d.getMonth()) + ' ' + d.getFullYear(); };

  function papers(x) {
    const all = mixed(x.rows), n = all.length, some = Array.from({ length: Math.min(LINES, n) }, (_, i) => all[(RC.from + i) % n]), rest = n - some.length;
    const sum = (l, k) => l.reduce((s, r) => s + r[k], 0), A = sum(all, 'a'), B = sum(all, 'b'), ra = sum(all.filter(r => !some.includes(r)), 'a'), rb = sum(all.filter(r => !some.includes(r)), 'b');
    const link = r => '<a href="#p-' + esc(r.p.id) + '">' + esc(N.cardName(r.p)) + '</a><small>' + esc(N.pack(r.p)) + '</small>';
    const paper = (k, id, total, other, rs) => '<article class="rcp' + (total < other ? ' win' : '') + '" style="--c:' + N.rcol(id) + '"><header><h3>' + esc(name(id)) + '</h3><span>' + esc(today()) + '</span></header><ul>' +
      some.map(r => '<li' + (r[k] < r[k === 'a' ? 'b' : 'a'] ? ' class="low"' : '') + '><span class="rcp-p">' + link(r) + '</span><b class="num">' + N.fmt(r[k]) + '</b></li>').join('') + '</ul>' +
      (rest ? '<p class="rcp-m"><span>' + t('rc.more', { n: N.pl(rest, 'w.product') }) + '</span><b class="num">' + N.fmt(rs) + '</b></p>' : '') +
      '<p class="rcp-t"><span>' + t('rc.total', { n: N.pl(n, 'w.product') }) + '</span><b class="num">' + N.fmt(total) + '</b></p><p class="rcp-f">' + t('rc.calc') + '</p></article>';
    // on a phone both chains share one paper
    const one = '<table class="rcp rcp-1"><thead><tr><th scope="col"><span class="sr">' + t('c.product') + '</span></th><th scope="col">' + dot(x.a) + '</th><th scope="col">' + dot(x.b) + '</th></tr></thead><tbody>' +
      some.map(r => '<tr><td class="rcp-p">' + link(r) + '</td><td' + (r.a < r.b ? ' class="low"' : '') + '><b class="num">' + N.fmt(r.a) + '</b></td><td' + (r.b < r.a ? ' class="low"' : '') + '><b class="num">' + N.fmt(r.b) + '</b></td></tr>').join('') +
      (rest ? '<tr class="rcp-m"><td>' + t('rc.more', { n: N.pl(rest, 'w.product') }) + '</td><td><b class="num">' + N.fmt(ra) + '</b></td><td><b class="num">' + N.fmt(rb) + '</b></td></tr>' : '') +
      '</tbody><tfoot><tr><td colspan="3" class="rcp-s"><span>' + t('rc.total', { n: N.pl(n, 'w.product') }) + '</span><div>' + [[x.a, A, B], [x.b, B, A]].map(q => '<p' + (q[1] < q[2] ? ' class="low"' : '') + '>' + dot(q[0]) + '<b class="num">' + N.fmt(q[1]) + '</b></p>').join('') + '</div></td></tr><tr><td colspan="3" class="rcp-f">' + t('rc.calc') + ', ' + esc(today()) + '</td></tr></tfoot></table>';
    return '<div class="rc-two">' + paper('a', x.a, A, B, ra) + paper('b', x.b, B, A, rb) + '</div>' + one;
  }
  function verdict(x) {
    const A = x.rows.reduce((s, r) => s + r.a, 0), B = x.rows.reduce((s, r) => s + r.b, 0), low = A <= B ? 'a' : 'b', wins = x.rows.filter(r => r[low] < r[low === 'a' ? 'b' : 'a']).length, n = N.pl(x.rows.length, 'w.product');
    return '<p class="rc-d"><b class="num">' + N.fmt(Math.abs(A - B)) + '</b> <span>' + t('rc.diff', { n }) + '</span></p><p class="rc-w">' + t('rc.wins', { a: esc(name(x[low])), x: N.fmt(wins), n: N.fmt(x.rows.length) }) + '</p>';
  }

  N.receiptsHtml = function () {
    const P = N.chainPairs(5); if (!P.length) return ''; const x = P.find(q => q.k === RC.pair) || P[0]; RC.pair = x.k;
    return '<section class="band rcband" id="same" aria-labelledby="rcT"><div class="wrap rc"><div class="rc-l"><h2 id="rcT">' + t('rc.title') + '</h2><p class="muted lead">' + t('rc.sub') + '</p>' +
      '<div class="rc-ch" role="group" aria-label="' + esc(t('rc.pick')) + '">' + P.map(q => '<button type="button" data-rc="' + q.k + '" aria-pressed="' + (q.k === x.k) + '">' + dot(q.a) + dot(q.b) + '<small class="num">' + q.rows.length + '</small></button>').join('') + '</div>' +
      '<div id="rcV">' + verdict(x) + '</div><div class="row rc-a"><a class="btn pri" id="rcAll" href="#where-' + x.k + '">' + t('rc.all', { n: x.rows.length }) + '</a><button type="button" class="btn" id="rcNext">' + t('rc.other') + '</button></div>' +
      '<p class="tiny muted rc-n">' + t('mx.note') + '</p></div><div class="rc-r" id="rcBox" data-nosnow>' + papers(x) + '</div></div></section>';
  };
  N.mountReceipts = function () {
    const box = document.getElementById('rcBox'); if (!box) return; const sec = document.getElementById('same'), P = N.chainPairs(5), cur = () => P.find(q => q.k === RC.pair) || P[0];
    const print = () => { box.classList.remove('print'); void box.offsetWidth; box.classList.add('print'); RC.printed = true; };
    // a long name goes on in the small line, so nothing is cut
    const names = () => box.querySelectorAll('.rcp-p').forEach(c => { const a = c.querySelector('a'); N.fitName(a, c.querySelector('small'), N.P[a.getAttribute('href').slice(3)], true); });
    const draw = words => { const x = cur(); box.innerHTML = papers(x); names(); if (words) document.getElementById('rcV').innerHTML = verdict(x); const a = document.getElementById('rcAll'); a.href = '#where-' + x.k; a.textContent = t('rc.all', { n: x.rows.length }); const nx = document.getElementById('rcNext'); nx.hidden = x.rows.length <= LINES; print(); };
    sec.querySelector('.rc-ch').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.rc === RC.pair) return; RC.pair = b.dataset.rc; RC.from = 0; sec.querySelectorAll('.rc-ch button').forEach(q => q.setAttribute('aria-pressed', String(q === b))); draw(true); });
    document.getElementById('rcNext').addEventListener('click', () => { RC.from = (RC.from + LINES) % cur().rows.length; draw(); });
    names(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (box.isConnected) names(); });
    let w0 = box.clientWidth; if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (!box.isConnected) { ro.disconnect(); return; } if (Math.abs(box.clientWidth - w0) < 1) return; w0 = box.clientWidth; names(); }); ro.observe(box); }
    // the receipts are printed once, when they first come into view; on a page that was loaded again they are there already
    if (RC.printed && window.NARX_FIRST && window.NARX_FIRST.kept) return; RC.printed = false;
    if (window.IntersectionObserver && !document.hidden) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); if (box.getBoundingClientRect().top > 80) print(); } }, { threshold: .12 }); io.observe(box); }
  };
})();

;
/* js/bento.js */
/* NARX tools on the home page: the map of shops at night, a question and its real answer, the Telegram bot, the whole basket, analytics. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, t = N.t;
  const PLANE = '<svg class="bt-plane" viewBox="0 0 120 104" aria-hidden="true" focusable="false"><path d="M4 47 114 4 96 98 60 71 42 90 38 62Z" fill="#fff"/><path d="M38 62 96 20 52 66 42 90Z" fill="#BFE3F7"/><path d="M4 47 114 4 38 62Z" fill="#fff"/><path d="M52 66 60 71 42 90Z" fill="#8FCBEC"/></svg>';
  const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const low1 = s => (S.lang === 'ru' && /^[А-ЯЁ][а-яё]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

  // a real question with a real answer: a product of every day that several chains sell
  function sample() {
    const same = N.sameGoods(), KIND = ['milk', 'tea', 'coffee', 'chocolate', 'water', 'juice', 'pasta'];
    for (const k of KIND) { const x = same.find(q => q.p.type === k); if (x) return x; } return same[0];
  }
  function chat() {
    const x = sample(); if (!x) return ''; const q = t('bt.q', { p: low1(N.cardName(x.p)) }), c = x.st.chains;
    return '<div class="bt-chat"><button type="button" class="bt-me" data-ask="' + esc(q) + '">' + esc(q) + '</button><div class="bt-it"><p>' + t('bt.a', { r: '<b>' + esc(N.rname(c[0].s.ret)) + '</b>' }) + '</p><ul>' +
      c.map((o, i) => '<li' + (i ? '' : ' class="low"') + '>' + N.rmark(o.s.ret) + '<b class="num">' + N.fmt(o.price) + ' ' + t('cur') + '</b></li>').join('') + '</ul></div></div>';
  }
  // three plain facts about today's prices
  function facts() {
    const cur = N.obs.filter(o => o.real && N.obsFresh(o) !== 'outdated'), d = cur.filter(o => o.discount > 0).map(o => o.discount);
    return '<dl class="rs">' + [[N.fmt(cur.length), 'home.rs1'], [d.length ? Math.round(N.median(d)) + '%' : '—', 'home.rs2'], [d.length ? Math.max.apply(null, d) + '%' : '—', 'home.rs3']].map(([v, k]) => '<div><dt>' + t(k) + '</dt><dd class="num">' + v + '</dd></div>').join('') + '</dl>';
  }
  // how much dearer the same product usually is in the dearest chain (the middle one of all shared goods)
  const usualGap = N.usualGap = () => { const v = N.products.filter(p => p.real).map(p => N.stats(p.id)).filter(s => s.chains && s.chains.length > 1).map(s => (s.chains[s.chains.length - 1].price / s.chains[0].price - 1) * 100); return v.length ? Math.round(N.median(v)) : null; };

  N.bentoHtml = function () {
    const tips = (N.assistant ? N.assistant.T.chips[{ en: 0, ru: 1, uz: 2 }[S.lang] || 0] : []).slice(0, 3), gap = usualGap();
    return `<section class="band btband" aria-labelledby="btT"><div class="wrap"><div class="sh"><h2 id="btT">${t('bt.title')}</h2><p>${t('bt.sub')}</p></div>
<div class="bt">
  <div class="bt-c bt-map" id="locTeaser" data-nosnow>${N.locTeaserHtml ? N.locTeaserHtml() : ''}</div>
  <div class="bt-c bt-ask" data-nosnow><h3 class="fxh" id="askT">${t('ask.title')}</h3>${chat()}<div class="bt-tips" role="group" aria-label="${esc(t('ask.try'))}">${tips.map(q => '<button type="button" class="pill" data-ask="' + esc(q) + '">' + esc(q) + '</button>').join('')}</div><button type="button" class="btn pri" data-ask="">${t('ask.cta')}</button></div>
  <a class="bt-c bt-tg" href="${N.BOT_URL}" target="_blank" rel="noopener" data-nosnow>${PLANE}<h3 class="fxh">${t('tg.open')}</h3><p>${t('bt.tgD')}</p><span class="bt-go">@narxuzb_bot ${ARROW}</span></a>
  <div class="bt-c bt-bk" data-nosnow><div class="stack-m"><h3 class="fxh" id="bkT">${t('home.basketT')}</h3><p class="muted">${t('home.basketD')}</p><a class="btn pri" href="#basket">${t('home.basketCta')}</a></div>${N.staplesTeaserHtml ? N.staplesTeaserHtml() : ''}</div>
  <div class="bt-c bt-an" data-nosnow><b class="bt-n num">${gap == null ? '' : gap + '%'}</b><h3>${gap == null ? t('nav.insights') : t('bt.gap')}</h3>${facts()}<p class="tiny">${t('home.rsN')}</p><a class="btn" href="#insights">${t('home.insCta')}</a></div>
</div>
<div class="bt-low"><div><h3 class="fxh">${t('biz.title')}</h3><p class="muted">${t('biz.sub')} ${t('biz.realD')}</p><a class="btn sm" href="#business">${t('biz.cta')}</a></div>
  <div><h3 class="fxh">${t('home.coT')}</h3><p class="muted">${t('home.coD')}</p><ol class="bt-city"><li class="on">${t('home.coNow')}</li>${window.NARX_DATA.CITIES_PLANNED.map((c, i) => '<li>' + (i ? '' : '<small>' + t('home.coPlanned') + '</small> ') + esc(N.dn(c)) + '</li>').join('')}</ol></div></div>
<div class="bt-note">${N.noticeHtml()}</div></div></section>`;
  };
})();

;
/* js/home.js */
/* NARX home page: the lit shelf with one product and its prices in several chains, the "where it is cheaper" table, discounts, aisles,
   everyday goods, and the tools. Everything on it comes from today's real prices. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, R = N.routes, esc = N.esc, t = N.t, P = window.NARX_PARSE;
  const app = () => document.getElementById('app');

  /* products sold by two or more chains at different prices, the most telling first */
  N.sameGoods = function () {
    return N.products.filter(p => p.real).map(p => ({ p, st: N.stats(p.id) })).filter(x => x.st.chains && x.st.chains.length > 1 && x.st.diff > 0)
      .sort((a, b) => b.st.chains.length - a.st.chains.length || b.st.diffPct - a.st.diffPct);
  };
  const QUIET = new Set(['pads', 'tampons', 'wipes', 'cleaner', 'pet-food', 'cat-food']); // compared below, but not the first thing a visitor sees
  const EDIBLE = new Set(['dairy', 'cheese', 'soft-drinks', 'juice', 'water', 'tea', 'coffee', 'pasta', 'grains', 'cereal', 'sweets', 'biscuits', 'snacks', 'fruits', 'vegetables', 'oil', 'flour', 'sauces', 'bakery']);
  // the shop window: goods with a clean photo of the pack, neighbours from different aisles, something to eat or drink in the middle
  function shelfOrder(list) {
    const pool = list.filter(x => x.p.image && !QUIET.has(x.p.type) && /^[tw]$/.test((N.photoBox(x.p) || {}).bg || '')), out = [];
    const take = i => out.push(pool.splice(i, 1)[0]); const lead = pool.findIndex(x => EDIBLE.has(x.p.cat)); if (lead >= 0) take(lead);
    while (pool.length && out.length < 14) { const near = new Set(out.slice(-3).map(x => x.p.cat)), names = new Set(out.map(x => N.brand(x.p) + x.p.type)); let i = pool.findIndex(x => !near.has(x.p.cat) && !names.has(N.brand(x.p) + x.p.type)); if (i < 0) i = pool.findIndex(x => !near.has(x.p.cat)); if (i < 0) i = 0; take(i); }
    return out;
  }
  N.windowGoods = () => shelfOrder(N.sameGoods());
  // the table goes on with other goods: first those sold by three chains, then neighbours from different aisles, and at the end what already stands on the shelf
  function tableOrder(list, onShelf) {
    const rest = list.filter(x => !onShelf.includes(x)), out = rest.filter(x => x.st.chains.length > 2), pool = rest.filter(x => x.st.chains.length < 3);
    while (pool.length) { const near = new Set(out.slice(-3).map(x => x.p.cat)); let i = pool.findIndex(x => !near.has(x.p.cat)); if (i < 0) i = 0; out.push(pool.splice(i, 1)[0]); }
    return out.concat(onShelf);
  }
  /* "where it is cheaper": one column per chain */
  const COLS = ['korzinka', 'makro', 'baraka', 'magnit'];
  function mxRow(x) {
    const by = {}; x.st.chains.forEach(c => { by[c.s.r] = c; });
    const cell = r => { const c = by[r]; if (!c) return '<td class="no"><span class="na" aria-label="' + esc(t('mx.na')) + '">—</span></td>'; const low = c.price === x.st.min; return '<td><span class="mx-v' + (low ? ' low' : '') + '">' + N.rmark(c.s.ret) + '<b class="num">' + N.fmt(c.price) + '</b>' + (c.o.discount && c.o.regular ? '<s class="num">' + N.fmt(c.o.regular) + '</s>' : '') + '</span></td>'; };
    return '<tr><td><a class="mx-p" href="#p-' + esc(x.p.id) + '"><span class="mx-i">' + N.pic(x.p) + '</span><span><b>' + esc(N.cardName(x.p)) + '</b><small>' + esc(N.pack(x.p)) + '</small></span></a></td>' + COLS.map(cell).join('') +
      '<td class="mx-d"><b class="num">' + N.fmt(x.st.diff) + '</b><small class="num">+' + Math.round(x.st.diffPct) + '%</small></td><td class="go">' + N.addBtn(x.p) + '</td></tr>';
  }
  N.matrixHtml = (list, n) => '<table class="mx"><thead><tr><th>' + t('c.product') + '</th>' + COLS.map(r => '<th>' + esc(N.rname(N.R[r])) + '</th>').join('') + '<th>' + t('mx.diff') + '</th><th class="go"><span class="sr">' + t('c.add') + '</span></th></tr></thead><tbody>' + list.slice(0, n).map(mxRow).join('') + '</tbody></table>';

  /* discounts */
  const DF = N.own('deals', { mode: 'big', ret: '' });
  function deals() {
    const out = [];
    N.products.forEach(p => {
      if (!p.real) return;
      const st = N.stats(p.id); st.cur.forEach(x => { if (x.o.discount && (!DF.ret || x.s.r === DF.ret) && (DF.mode === 'big' || (x.o.validUntil && x.o.promoStatus === 'active'))) out.push({ p, x }); });
    });
    const seen = new Set();
    out.sort((a, b) => (DF.mode === 'soon' ? P.dayStart(a.x.o.validUntil) - P.dayStart(b.x.o.validUntil) : 0) || b.x.o.discount - a.x.o.discount || a.x.price - b.x.price);
    // one brand should not fill the flyer: one offer of a brand among the first ones
    const first = [], rest = [], brands = {};
    out.forEach(d => { if (seen.has(d.p.id)) return; seen.add(d.p.id); const k = d.p.brand || d.p.id; brands[k] = (brands[k] || 0) + 1; (brands[k] < 2 ? first : rest).push(d); });
    return first.concat(rest);
  }
  const small = () => window.matchMedia && matchMedia('(max-width:1000px)').matches;
  // the flyer: the first offer is large, the others stand around it
  const offer = (d, i) => {
    const p = d.p, o = d.x.o, u = N.unitInfo(p), per = !u.unknown && !p.perKg && Math.abs(u.div - 1) > .001 ? N.fmt(N.unitPrice(p, d.x.price)) + ' / ' + esc(u.label) : '';
    return '<article class="fl-t' + (i ? '' : ' big') + '"><b class="fl-off num">−' + o.discount + '%</b><div class="fl-pic">' + N.pic(p, i ? null : { w: 640 }) + '</div><div class="fl-b"><div class="fl-p">' + N.price(d.x.price) + '<s class="num">' + N.fmt(o.regular) + '</s></div>' +
      '<h3><a href="#p-' + esc(p.id) + '">' + esc(N.cardName(p)) + '</a></h3><p class="fl-m">' + (p.qty || p.perKg ? '<span class="nowrap">' + esc(N.pack(p)) + '</span>' : '') + (per ? '<span class="nowrap num">' + per + '</span>' : '') + '</p><p class="fl-s">' + N.rmark(d.x.s.ret) + (o.validUntil ? '<span class="nowrap">' + t('pr.until', { d: N.shortDate(o.validUntil) }) + '</span>' : '') + '</p></div>' + N.addBtn(p) + '</article>';
  };
  const dealCards = () => { const d = deals().slice(0, small() ? 7 : 9); return d.length ? d.map(offer).join('') : '<p class="fl-none">' + t('dl.none') + '</p>'; };

  const AISLES = ['dairy', 'fruits', 'tea', 'coffee', 'pasta', 'sweets', 'juice', 'snacks', 'water', 'sausages', 'baby-food', 'cleaning'];

  const CHEV = d => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (d < 0 ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7') + '"/></svg>';

  // the headline is the sign above the shop: on a wide screen it is exactly as long as the window under it (the numbers are the length of the line in ems)
  const FIT = { en: 15.93, ru: 17.48, uz: 15.54, uzc: 16.36 }, sign = () => (N.cyr && N.cyr() ? N.toCyr(t('h.title')) : t('h.title')); // in Cyrillic at once: the page around it is turned into Cyrillic a moment later (js/launch.js)
  function fitSign() {
    const h = document.getElementById('heroT'); if (!h || !window.matchMedia || !matchMedia('(min-width:1001px)').matches) return;
    const r = document.createRange(); r.selectNodeContents(h); const z = h.getBoundingClientRect().width / h.offsetWidth || 1, w = r.getBoundingClientRect().width / z, f = parseFloat(getComputedStyle(h).fontSize); // z: under the opening screen the whole page is a little smaller
    if (w > 100 && f > 10) h.style.setProperty('--fit', (w / f + .04).toFixed(2));
  }

  R.home = function () {
    const order = shelfOrder(N.sameGoods());
    const shared = N.products.filter(p => p.real && N.stats(p.id).chains.length > 1).length, total = N.products.filter(p => p.real && N.stats(p.id).count).length, offs = N.obs.filter(o => o.real && o.discount && !o.expired), dealsN = offs.length, topOff = offs.reduce((a, o) => Math.max(a, o.discount), 0);
    const basics = N.realStaples ? N.realStaples() : [];
    N.view(`
<section class="hero" aria-labelledby="heroT"><div class="wrap">
  <h1 id="heroT" style="--fit:${FIT[S.lang === 'uz' && S.script === 'cyrl' ? 'uzc' : S.lang] || 17.7}">${sign().match(/[^.]+\.?/g).map(x => x.trim()).map(x => '<span>' + esc(x) + '</span>').join(' ')}</h1>
  <div class="hg"><p class="sub">${esc(t(small() ? 'h.subS' : 'h.sub', { n: N.fmt(total) }))}</p>${N.searchBoxHtml('heroSearch', '', true)}<div class="quick">${N.popular().slice(0, 6).map(q => '<a class="pill" href="#compare" data-q="' + esc(q) + '">' + esc(q) + '</a>').join('')}</div></div>
  ${N.vitrineHtml(order, '<div class="vit-f"><span>' + t('h.checked', { d: esc(checked()) }) + '. ' + t('h.shelfN', { n: N.fmt(shared) }) + '</span><a href="#where">' + t('h.all') + '</a></div>')}
</div></section>
<!--later-->
${N.receiptsHtml()}
<!--later-->
<section class="flyer" aria-labelledby="rlT"><div class="wrap">
  <div class="fl-h"><h2 id="rlT">${t('dl.upTo', { p: '<span class="nowrap num">−' + topOff + '%</span>' })}</h2><p>${t('dl.sub', { n: N.fmt(dealsN) })}</p></div>
  <div class="flt" id="dlF">${[['big', 'dl.big'], ['soon', 'dl.soon']].map(([k, l]) => '<button type="button" class="fch pl" data-dm="' + k + '" aria-pressed="' + (DF.mode === k) + '">' + t(l) + '</button>').join('')}<span class="gapx"></span>
    <button type="button" class="fch pl" data-dr="" aria-pressed="${!DF.ret}">${t('dl.anyRet')}</button>${COLS.filter(r => N.obs.some(o => o.r === r && o.discount && !o.expired)).map(r => '<button type="button" class="fch" style="--c:' + N.rcol(r) + '" data-dr="' + r + '" aria-pressed="' + (DF.ret === r) + '">' + esc(N.rname(N.R[r])) + '</button>').join('')}</div>
  <div class="fl" id="dlG" aria-live="polite">${dealCards()}</div>
  <p class="fl-all"><a class="btn dark" href="#products" id="esAll">${t('dl.all')}</a></p>
</div></section>
<!--later-->
<section class="band" aria-labelledby="aiT"><div class="wrap">
  <div class="sh"><h2 id="aiT">${t('ai.title')}</h2><p>${t('ai.sub', { n: N.fmt(total) })} <a href="#categories">${t('ai.all')}</a></p></div>
  <div class="aisles">${AISLES.map(N.aisle).join('')}</div>
</div></section>
<!--later-->
${basics.length ? `<section class="band" style="padding-top:0" aria-labelledby="popT"><div class="wrap">
  <div class="sh"><h2 id="popT">${t('bs.title')}</h2><div class="row between" style="flex-wrap:nowrap;align-items:flex-end"><p>${t('bs.sub')}</p><span class="strip-nav"><button type="button" class="btn" data-strip="-1" aria-label="${t('home.prev')}">${CHEV(-1)}</button><button type="button" class="btn" data-strip="1" aria-label="${t('home.next')}">${CHEV(1)}</button></span></div></div>
  <div class="strip" id="popStrip" tabindex="0" aria-label="${esc(t('bs.title'))}">${basics.map(p => N.productCard(p)).join('')}</div>
</div></section>` : ''}
<!--later-->
${N.bentoHtml()}`);

    N.bindSearch(document.getElementById('heroSearch'));
    N.mountVitrine(order);
    let lettered = false; try { lettered = document.fonts.check('800 40px FiraX', sign()); } catch (e) { } // measured at once when the letters are there, so that the headline never changes its size on the screen
    if (lettered) fitSign(); else if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(fitSign));
    N.later(() => {
    N.mountReceipts();
    document.getElementById('dlF').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.dm) DF.mode = b.dataset.dm; else DF.ret = b.dataset.dr;
      document.querySelectorAll('#dlF button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.dm ? x.dataset.dm === DF.mode : x.dataset.dr === DF.ret)));
      document.getElementById('dlG').innerHTML = dealCards();
    });
    const strip = document.getElementById('popStrip');
    if (strip) {
      app().querySelectorAll('[data-strip]').forEach(b => b.addEventListener('click', () => strip.scrollBy({ left: +b.dataset.strip * strip.clientWidth * 0.8, behavior: 'smooth' })));
      strip.addEventListener('keydown', e => { if (e.target === strip && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); strip.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 222, behavior: 'smooth' }); } });
    }
    });
  };
  // the day the prices were last compared with the chains' own pages
  const checked = () => { const m = N.obs.reduce((a, o) => o.real && o.t > a ? o.t : a, 0), d = new Date(m); return d.getDate() + ' ' + N.mon(d.getMonth()); };
  /* #where: every product that several chains sell, with the price of each chain. #where-korzinka~magnit keeps the common goods of two chains. */
  R.where = function (param) {
    const pairs = N.chainPairs(1), all = N.products.filter(p => p.real).map(p => ({ p, st: N.stats(p.id) })).filter(x => x.st.chains && x.st.chains.length > 1).sort((a, b) => b.st.chains.length - a.st.chains.length || b.st.diffPct - a.st.diffPct);
    const cur = pairs.find(q => q.k === param) || null, has = cur ? new Set(cur.rows.map(r => r.p.id)) : null, list = tableOrder(has ? all.filter(x => has.has(x.p.id)) : all, []);
    let shown = small() ? 12 : 20;
    const dot = r => '<span class="rm" style="--c:' + N.rcol(r) + '">' + esc(N.rname(N.R[r])) + '</span>';
    N.view(`<div class="wrap page-head">${N.crumbs([['#products', t('pl.all')], ['', t('nav.where')]])}<h1>${t('mx.title')}</h1><p class="lst-sub">${t('mx.sub')}</p>
  <nav class="rc-ch wh-ch" aria-label="${esc(t('rc.pick'))}"><a href="#where"${cur ? '' : ' aria-current="page"'}><span class="rm all">${t('dl.anyRet')}</span><small class="num">${all.length}</small></a>${pairs.map(q => '<a href="#where-' + q.k + '"' + (q === cur ? ' aria-current="page"' : '') + '>' + dot(q.a) + dot(q.b) + '<small class="num">' + q.rows.length + '</small></a>').join('')}</nav></div>
<div class="wrap" style="padding-bottom:72px"><div id="mxBox">${N.matrixHtml(list, shown)}</div>
  <div class="mx-more">${list.length > shown ? '<button type="button" class="btn pri" id="mxMore">' + t('mx.more', { n: Math.min(20, list.length - shown) }) + '</button>' : ''}<p class="small muted" style="flex:1 1 320px;max-width:76ch">${t('mx.note')}</p></div></div>`);
    const more = document.getElementById('mxMore');
    if (more) more.addEventListener('click', () => {
      const from = shown; shown = Math.min(list.length, shown + 20); document.querySelector('#mxBox tbody').insertAdjacentHTML('beforeend', list.slice(from, shown).map(mxRow).join(''));
      if (shown >= list.length) more.remove(); else more.textContent = t('mx.more', { n: Math.min(20, list.length - shown) });
    });
  };
})();

;
/* js/shelves.js */
/* NARX catalogue: all products, one aisle, search results and the list of aisles. The first three are one page with different openings:
   aisles on the left, chain and kind chips above, cards on the right. Filters act at once, only the list is redrawn. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, R = N.routes, esc = N.esc, t = N.t;
  const app = () => document.getElementById('app');
  const STEP = 36, COLS = ['korzinka', 'makro', 'baraka', 'magnit'];
  const DEF = { q: '', cat: '', type: '', ret: '', multi: false, data: 'real', promo: '', sort: '', n: STEP };
  const F = N.productsFilter = N.own('list', Object.assign({}, DEF)); // all products and the aisles
  const Q = N.own('found', Object.assign({}, DEF));                    // search results keep their own filters
  N.openProducts = function (f) {
    Object.assign(F, DEF, f || {}); const to = F.cat ? 'cat-' + F.cat : 'products';
    if (location.hash === '#' + to) N.go(); else location.hash = to;
  };
  // links such as "see the prices of this chain" set the filter first, then open the page
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-ret]'); if (a) Object.assign(F, DEF, { ret: a.dataset.ret }); });
  document.addEventListener('click', e => { if (e.target && e.target.id === 'esAll') Object.assign(F, DEF, { promo: 'active', sort: 'discount' }); }, true);

  const inCat = (p, id) => p.cat === id || (N.C[p.cat] && N.C[p.cat].parent === id);
  const inData = f => !N.demoOn() || f.data === 'real' ? p => p.real : f.data === 'demo' ? p => !p.real : () => true;
  const priced = p => N.stats(p.id).count > 0;
  const tally = (list, key) => { const m = new Map(); list.forEach(x => { const k = key(x); if (k) m.set(k, (m.get(k) || 0) + 1); }); return m; };
  const onSale = st => st.cur.some(x => x.o.discount || x.o.mechanic);

  const SORT = {
    // several chains first, then goods that can be shown with a real photo, then the bigger discount
    best: (a, b) => b.st.chains.length - a.st.chains.length || (b.st.diffPct || 0) - (a.st.diffPct || 0) || !!b.p.image - !!a.p.image || off(b) - off(a) || a.st.min - b.st.min,
    price: (a, b) => a.st.min - b.st.min, unit: (a, b) => uv(a) - uv(b), discount: (a, b) => off(b) - off(a) || a.st.min - b.st.min,
    gap: (a, b) => (b.st.diff || 0) - (a.st.diff || 0) || a.st.min - b.st.min, name: (a, b) => N.pname(a.p).localeCompare(N.pname(b.p))
  };
  // the first screens show different goods: a kind does not come back until three others have stood between
  function spread(rows, n) {
    const pool = rows.slice(0, n * 3), out = [];
    while (pool.length && out.length < n) { const last = out.slice(-3).map(r => r.p.type); let i = pool.findIndex(r => !last.includes(r.p.type)); if (i < 0) i = 0; out.push(pool.splice(i, 1)[0]); }
    return out.concat(pool, rows.slice(n * 3));
  }
  const off = r => (r.off == null ? (r.off = Math.max(0, ...r.st.cur.map(x => x.o.discount || 0))) : r.off), uv = r => (isFinite(r.st.minUnit) ? r.st.minUnit : 9e15);

  function select(f, q) { // → everything the page needs: the rows and the numbers on the chips
    const found = q ? N.searchLoose(q) : null, base = (found ? found.list : N.products).filter(inData(f)), cats = tally(base.filter(priced), p => p.cat);
    const A = f.cat ? base.filter(p => inCat(p, f.cat)) : base, types = tally(A.filter(priced), p => p.type);
    const B = f.type ? A.filter(p => p.type === f.type) : A;
    const rows0 = B.map(p => ({ p, st: N.stats(p.id) })), chains = new Map(); let multi = 0, sale = 0;
    rows0.forEach(r => { if (!r.st.count) return; r.st.chains.forEach(c => chains.set(c.s.r, (chains.get(c.s.r) || 0) + 1)); if (r.st.chains.length > 1) multi++; if (onSale(r.st)) sale++; });
    const up = new Set((N.upcoming || []).map(o => o.p)), soon = rows0.filter(r => up.has(r.p.id)).length;
    let rows = rows0;
    if (f.ret) rows = rows.map(r => ({ p: r.p, st: N.stats(r.p.id, { retailer: f.ret }) })).filter(r => r.st.count);
    if (f.multi) rows = rows.filter(r => N.stats(r.p.id).chains.length > 1);
    if (f.promo === 'active') rows = rows.filter(r => r.st.count && onSale(r.st)); else if (f.promo === 'upcoming') rows = rows.filter(r => up.has(r.p.id)); else if (f.promo === 'ended') rows = rows.filter(r => r.st.all.some(x => x.inactive === 'expired'));
    const mode = f.sort || (q ? 'rel' : f.type ? 'unit' : 'best');
    if (mode !== 'rel') { const have = rows.filter(r => r.st.count), none = rows.filter(r => !r.st.count); have.sort(SORT[mode] || SORT.best); const top = Math.max(0, ...tally(have, r => r.p.type).values()) / (have.length || 1); const ph = have.filter(r => r.p.image), dr = have.filter(r => !r.p.image); rows = (mode === 'best' && !f.type && top < .6 ? spread(ph, STEP).concat(spread(dr, STEP)) : have).concat(none); }
    return { base, cats, types, chains, multi, sale, soon, rows, mode, used: found ? found.used : '' };
  }

  /* ---------- pieces ---------- */
  const tops = () => N.cats.filter(c => !c.parent);
  function nav(f, d, search) { // aisles with the number of products; in search they narrow the results
    const link = (id, label, n) => search ? '<button type="button" data-gcat="' + id + '" aria-pressed="' + (f.cat === id) + '">' + esc(label) + '<small class="num">' + N.fmt(n) + '</small></button>'
      : '<a href="#' + (id ? 'cat-' + id : 'products') + '"' + (f.cat === id ? ' aria-current="page"' : '') + '>' + esc(label) + '<small class="num">' + N.fmt(n) + '</small></a>';
    const total = Array.from(d.cats.values()).reduce((a, b) => a + b, 0);
    return link('', t('pl.all'), total) + tops().map(tc => {
      const subs = N.cats.filter(c => c.parent === tc.id && d.cats.get(c.id)); if (!subs.length) return '';
      return '<b class="cn-h">' + esc(N.cname(tc.id)) + '</b>' + subs.map(c => link(c.id, N.cname(c.id), d.cats.get(c.id))).join('');
    }).join('');
  }
  const catSelect = (f, d) => '<option value="">' + t('pl.all') + '</option>' + tops().map(tc => {
    const subs = N.cats.filter(c => c.parent === tc.id && (d.cats.get(c.id) || c.id === f.cat)); if (!subs.length) return '';
    return '<optgroup label="' + esc(N.cname(tc.id)) + '">' + subs.map(c => '<option value="' + c.id + '"' + (f.cat === c.id ? ' selected' : '') + '>' + esc(N.cname(c.id)) + ' · ' + N.fmt(d.cats.get(c.id) || 0) + '</option>').join('') + '</optgroup>';
  }).join('');
  const chip = (attr, label, on, n, col) => '<button type="button" class="fch' + (col ? '' : ' pl') + '"' + (col ? ' style="--c:' + col + '"' : '') + ' ' + attr + ' aria-pressed="' + on + '">' + esc(label) + (n != null ? ' <small class="num">' + N.fmt(n) + '</small>' : '') + '</button>';
  function chips(f, d) {
    const rets = COLS.filter(r => N.R[r] && (d.chains.get(r) || f.ret === r)).concat(Array.from(d.chains.keys()).filter(r => !COLS.includes(r)));
    const kinds = Array.from(d.types.entries()).filter(([k, n]) => n > 1 || k === f.type).sort((a, b) => b[1] - a[1]);
    const label = k => { const p = N.products.find(x => x.type === k); return p ? N.ptype(p) : k; };
    const dirty = f.ret || f.type || f.multi || f.promo;
    return (f.cat || Q === f && Q.q0 || f.q.trim() ? (kinds.length > 1 ? '<div class="flt kinds" role="group" aria-label="' + esc(t('pl.kinds')) + '">' + kinds.slice(0, f.cat ? 12 : 8).map(([k, n]) => chip('data-k="' + esc(k) + '"', label(k), f.type === k, n)).join('') + '</div>' : '') : '') +
      '<div class="flt" role="group" aria-label="' + esc(t('pl.chains')) + '">' + rets.map(r => chip('data-r="' + esc(r) + '"', N.rname(N.R[r]), f.ret === r, d.chains.get(r) || 0, N.rcol(r))).join('') +
      (d.multi ? chip('data-m', t('pl.inTwo'), f.multi, d.multi) : '') + (d.sale ? chip('data-s', t('pl.onSale'), f.promo === 'active', d.sale) : '') + (d.soon ? chip('data-u', t('pl.soon'), f.promo === 'upcoming', d.soon) : '') +
      (dirty ? '<button type="button" class="fch pl clr" data-x>' + esc(t('pl.reset')) + '</button>' : '') + '</div>';
  }
  const cards = (rows, f) => rows.map(r => N.productCard(r.p, f.ret ? { filter: { retailer: f.ret } } : null)).join('');

  function empty(f, q) {
    const dym = q ? N.didYouMean(q) : null, filtered = f.ret || f.type || f.multi || f.promo || (q && f.cat);
    return '<div class="none"><h2>' + (q ? t('cp.noneFor', { q: esc(q) }) : t('pl.none')) + '</h2><p class="muted">' + (dym ? t('cp.dym') + ' <button type="button" class="pill" data-q="' + esc(dym) + '">' + esc(dym) + '</button>? ' : '') + (q ? t('cp.tryHint') : t('pl.noneD')) + '</p>' +
      '<div class="row">' + (filtered ? '<button type="button" class="btn pri" id="plReset" data-x>' + t('pl.reset') + '</button>' : '') + N.popular().slice(0, 6).map(x => '<button type="button" class="pill" data-q="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>' +
      (q ? '<p><button type="button" class="lnk" data-report-missing>' + t('cp.suggest') + '</button></p>' : '') + '</div>';
  }

  /* ---------- the page ---------- */
  function page(f, o) { // o: {head, q, search}
    let d = select(f, o.q); const average = o.q && N.assistant && N.assistant.officialAverage ? N.assistant.officialAverage(S.lang, o.q) : '';
    const sorts = (o.q ? [['', 'cp.rel']] : [['', 'so.best']]).concat([['price', 'so.price'], ['unit', 'so.unit'], ['discount', 'so.discount'], ['gap', 'so.gap'], ['name', 'so.name']]);
    N.view(`<div class="wrap page-head lst-head">${o.head}</div>
<div class="wrap lst${o.search ? ' is-q' : ''}">
<nav class="cat-nav" id="catNav" aria-label="${esc(t('nav.aisles'))}">${nav(f, d, o.search)}</nav>
<div class="lst-m">
  <div class="lst-bar">${o.search ? '' : '<label class="lst-q"><span class="sr">' + t('pl.search') + '</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="plQ" type="search" autocomplete="off" value="' + esc(f.q) + '" placeholder="' + esc(f.cat ? t('pl.qIn', { c: N.cname(f.cat) }) : t('hdr.searchPh')) + '"></label>'}
    <label class="lst-c"><span class="sr">${t('nav.aisles')}</span><select id="plC">${catSelect(f, d)}</select></label>
    ${N.demoOn() ? '<label class="lst-s"><span class="sr">' + t('pl.data') + '</span><select id="plD">' + [['real', 'pl.dReal'], ['all', 'pl.dAll'], ['demo', 'pl.dDemo']].map(([v, l]) => '<option value="' + v + '"' + (f.data === v ? ' selected' : '') + '>' + t(l) + '</option>').join('') + '</select></label>' : ''}</div>
  ${average ? '<div class="lst-stat">' + average + '</div>' : ''}<div id="plF"></div>
  <div class="lst-nr"><p class="lst-n" id="plN" aria-live="polite"></p><label class="lst-s"><span>${t('cp.sort')}</span><select id="plS" aria-label="${esc(t('cp.sort'))}">${sorts.map(([v, l]) => '<option value="' + v + '"' + (f.sort === v ? ' selected' : '') + '>' + t(l) + '</option>').join('')}</select></label></div>
  <div id="plG"></div>
</div></div>
<div class="wrap" style="margin-top:44px;padding-bottom:64px">${N.noticeHtml()}</div>`, o.keep);
    const el = id => document.getElementById(id);
    const more = () => { const left = d.rows.length - f.n; return left > 0 ? '<p class="lst-more"><button type="button" class="btn" id="plMore">' + t('pl.more', { n: Math.min(STEP, left) }) + '</button></p>' : ''; };
    function draw() {
      const keep = el('plF').querySelector('.flt:last-child'), x = keep ? keep.scrollLeft : 0, k = el('plF').querySelector('.kinds'), kx = k ? k.scrollLeft : 0;
      el('plF').innerHTML = chips(f, d);
      const a = el('plF').querySelector('.flt:last-child'), b = el('plF').querySelector('.kinds'); if (a) a.scrollLeft = x; if (b) b.scrollLeft = kx;
      const np = f.promo === 'upcoming' ? 0 : d.rows.filter(r => !r.st.count).length; // the headline counts what can be bought now
      el('plN').innerHTML = (d.used ? '<b class="lst-near">' + t('cp.near', { q: esc(d.used) }) + '</b>' : '') + N.pl(d.rows.length - np, 'w.product') + (np ? ' <span>' + t('pl.noNow', { n: N.fmt(np) }) + '</span>' : '') + (f.type && d.mode === 'unit' ? '. ' + t('pl.byUnit') : '');
      const first = N.whole ? f.n : Math.min(f.n, innerWidth < 700 ? 6 : 12); // the first rows stand at once, the others follow
      el('plG').innerHTML = d.rows.length ? '<div class="pgrid">' + cards(d.rows.slice(0, first), f) + '</div>' + more() : empty(f, o.q || f.q.trim());
      if (d.rows.length > first && f.n > first) N.trickle(el('plG').firstElementChild, d.rows.slice(first, f.n), r => cards(r, f), innerWidth < 700 ? 6 : 8);
    }
    const again = () => { if (!el('plG')) return; d = select(f, o.q || f.q.trim()); draw(); if (o.search) el('catNav').innerHTML = nav(f, d, true); };
    if (f.q.trim() && !o.q) d = select(f, f.q.trim());
    draw();
    const set = x => { Object.assign(f, { n: STEP }, x); again(); };
    el('plF').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const v = b.dataset;
      if (v.k != null) set({ type: f.type === v.k ? '' : v.k }); else if (v.r != null) set({ ret: f.ret === v.r ? '' : v.r });
      else if (v.m != null) set({ multi: !f.multi }); else if (v.s != null) set({ promo: f.promo === 'active' ? '' : 'active' }); else if (v.u != null) set({ promo: f.promo === 'upcoming' ? '' : 'upcoming' });
      else if (v.x != null) set({ type: '', ret: '', multi: false, promo: '' });
      const sel = v.k != null ? '[data-k="' + CSS.escape(v.k) + '"]' : v.r != null ? '[data-r="' + CSS.escape(v.r) + '"]' : v.m != null ? '[data-m]' : v.s != null ? '[data-s]' : v.u != null ? '[data-u]' : 'button';
      const nb = el('plF').querySelector(sel); if (nb) nb.focus({ preventScroll: true });
    });
    el('plG').addEventListener('click', e => {
      if (e.target.closest('#plMore')) { const from = f.n; f.n += STEP; N.finish(); N.trickle(el('plG').querySelector('.pgrid'), d.rows.slice(from, f.n), r => cards(r, f), 8); el('plG').querySelector('.lst-more').outerHTML = more(); return; }
      if (e.target.closest('[data-x]')) { set({ type: '', ret: '', multi: false, promo: '', cat: o.search ? '' : f.cat, q: '' }); if (el('plQ')) el('plQ').value = ''; return; }
      const q = e.target.closest('button[data-q]'); if (q) { N.setQ(q.dataset.q); N.remember(q.dataset.q); if (location.hash === '#compare') R.compare(); else location.hash = 'compare'; return; }
      if (e.target.closest('[data-report-missing]')) suggest(o.q);
    });
    el('plS').addEventListener('change', e => set({ sort: e.target.value }));
    el('plC').addEventListener('change', e => { if (o.search) set({ cat: e.target.value, type: '' }); else location.hash = e.target.value ? 'cat-' + e.target.value : 'products'; });
    if (el('plD')) el('plD').addEventListener('change', e => { Object.assign(f, { data: e.target.value, ret: '', type: '' }); N.go(); });
    if (o.search) el('catNav').addEventListener('click', e => { const b = e.target.closest('[data-gcat]'); if (b) { set({ cat: b.dataset.gcat, type: '' }); el('plC').value = f.cat; } });
    if (el('plQ')) { let tm; el('plQ').addEventListener('input', e => { clearTimeout(tm); tm = setTimeout(() => set({ q: e.target.value }), 180); }); }
  }
  const crumbs = list => '<div class="crumbs"><a href="#home">' + t('nav.home') + '</a>' + list.map(([h, l]) => ' / ' + (h ? '<a href="' + h + '">' + esc(l) + '</a>' : esc(l))).join('') + '</div>';
  N.crumbs = crumbs;
  // three goods of the aisle standing beside its name
  function sample(id) {
    const seen = new Set(), out = [], src = N.products.filter(p => p.real && inCat(p, id) && priced(p)).sort((a, b) => N.photoRank(b) - N.photoRank(a)); // goods cut out of their background come first
    for (const want of [1, 0]) for (const p of src) { if (out.length > 2) break; if (seen.has(p.type) && want) continue; if (out.includes(p)) continue; seen.add(p.type); out.push(p); }
    return out.length > 2 ? '<div class="lst-shelf" aria-hidden="true">' + out.map(p => '<span>' + N.pic(p) + '</span>').join('') + '</div>' : '';
  }

  R.products = function () {
    if (F.cat) Object.assign(F, { cat: '', type: '', n: STEP });
    const n = N.products.filter(p => p.real && priced(p)).length;
    page(F, { head: crumbs([['', t('nav.products')]]) + '<h1>' + t('pl.title') + '</h1><p class="lst-sub">' + t('pl.four', { n: N.fmt(n) }) + '</p>' });
  };
  R.cat = function (id) {
    const c = N.C[id]; if (!c) return R.notFound();
    if (F.cat !== id) Object.assign(F, { cat: id, type: '', q: '', n: STEP });
    const n = N.products.filter(p => inData(F)(p) && inCat(p, id) && priced(p)).length;
    document.title = N.cname(id) + ' · NARX'; N.setMeta(N.cname(id) + ': ' + t('pl.four', { n: N.fmt(n) }));
    page(F, { head: '<div class="lst-t">' + '<div>' + crumbs([['#categories', t('ct.title')]].concat(c.parent ? [['#cat-' + c.parent, N.cname(c.parent)]] : []).concat([['', N.cname(id)]])) + '<h1>' + esc(N.cname(id)) + '</h1><p class="lst-sub">' + t('pl.four', { n: N.fmt(n) }) + '</p></div>' + sample(id) + '</div>' });
  };
  R.compare = function () {
    const q = N.q.trim(); if (Q.q0 !== q) { Object.assign(Q, DEF, { q0: q }); }
    const cats = q ? N.searchCats(q).slice(0, 4) : [];
    const tags = (S.history.length ? S.history.slice(0, 6) : N.popular().slice(0, 8));
    page(Q, {
      q, search: true, keep: false, head: crumbs([['', q ? t('nav.search') : t('cp.title')]]) + '<h1>' + (q ? t('cp.results', { q: esc(q) }) : t('cp.title')) + '</h1>' +
        '<div class="lst-search">' + N.searchBoxHtml('cmpSearch', q) + '<div class="row"><span class="small muted">' + t(S.history.length ? 'c.recent' : 'c.popular') + ':</span>' + tags.map(x => '<button type="button" class="pill" data-q="' + esc(x) + '">' + esc(x) + '</button>').join('') + (q ? '<button type="button" class="pill" data-q="">' + t('cp.clear') + '</button>' : '') + '</div>' +
        (cats.length ? '<p class="small">' + t('cp.matchCats') + ' ' + cats.map(c => '<a href="#cat-' + c.id + '">' + esc(N.cname(c.id)) + '</a>').join(', ') + '</p>' : '') + '</div>'
    });
    const box = document.getElementById('cmpSearch'); N.bindSearch(box);
    if (N.focusSearch) { N.focusSearch = false; box.focus({ preventScroll: true }); }
    app().querySelector('.lst-head').addEventListener('click', e => { const b = e.target.closest('button[data-q]'); if (!b) return; N.setQ(b.dataset.q); if (b.dataset.q) N.remember(b.dataset.q); R.compare(); });
  };
  function suggest(q) {
    const bx = N.modal('<h3 id="modalTitle">' + t('sg.title') + '</h3><p class="small muted" style="margin:8px 0 14px">' + t('sg.intro') + '</p><form id="missF" class="stack-m"><label class="f"><span>' + t('sg.name') + '</span><input type="text" id="sgN" required value="' + esc(q || '') + '"></label><label class="f"><span>' + t('sg.brand') + '</span><input type="text" id="sgB"></label><div class="row end"><button type="button" class="btn" data-close>' + t('c.cancel') + '</button><button class="btn pri">' + t('sg.send') + '</button></div></form>');
    bx.querySelector('#missF').addEventListener('submit', e => { e.preventDefault(); const n = bx.querySelector('#sgN').value.trim(); if (!n) return; S.suggestions.unshift({ name: n, detail: bx.querySelector('#sgB').value.trim(), t: Date.now() }); N.save(); N.closeModal(); N.toast(t('sg.ok'), 'ok'); });
  }

  /* ---------- aisles ---------- */
  // what stands on the sign of each aisle: [drawing, words that choose its colour]
  const SIGN = {
    dairy: ['milk', 'молоко'], cheese: ['cheese', 'сыр'], eggs: ['eggs', 'яйца'], meat: ['meat', ''], sausages: ['sausage', ''], fish: ['fish', ''], bakery: ['bread', 'хлеб'], fruits: ['fruit', 'яблоки'], vegetables: ['vegetable', 'помидоры'], grains: ['buckwheat', ''], flour: ['flour', 'мука'], pasta: ['pasta', ''],
    oil: ['oil', ''], 'sugar-salt': ['sugar', ''], cereal: ['porridge', 'каша клубника'], sauces: ['ketchup', 'кетчуп'], canned: ['pickles', 'огурцы'], sweets: ['chocolate', 'шоколад молочный'], biscuits: ['biscuits', 'печенье шоколад'], snacks: ['chips', 'чипсы сыр'], frozen: ['ice-cream', 'мороженое шоколад'], ready: ['ready', ''],
    water: ['water', ''], juice: ['juice', 'сок апельсиновый'], tea: ['tea', 'чай чёрный'], coffee: ['coffee', 'кофе'], 'soft-drinks': ['soft-drink', 'лимонад груша'], cleaning: ['cleaner', 'гель лимон'], laundry: ['laundry', 'стиральный порошок'], hygiene: ['toothpaste', 'зубная паста мята'], paper: ['toilet-paper', ''], cosmetics: ['shampoo', 'шампунь алоэ'], pet: ['pet-food', ''],
    'baby-food': ['baby-food', 'пюре яблоко'], diapers: ['nappies', '']
  };
  // the face of an aisle: a real product of it, first one whose photo is cut out of its background; the drawing stays where there is no photo
  const FACES = {};
  function face(cat) {
    if (FACES[cat] && FACES[cat].of === N.products) return FACES[cat].p;
    const sign = SIGN[cat] && SIGN[cat][0], list = N.products.filter(p => p.real && p.cat === cat && p.image && priced(p)).map(p => ({ p, b: N.photoBox(p) })).filter(x => x.b && x.b.bg !== 'c' && x.b.r > .2 && x.b.r < 1.8);
    list.sort((a, b) => N.photoRank(b.p) - N.photoRank(a.p) || (b.p.type === sign) - (a.p.type === sign) || N.stats(b.p.id).chains.length - N.stats(a.p.id).chains.length || Math.abs(a.b.r - .8) - Math.abs(b.b.r - .8));
    FACES[cat] = { of: N.products, p: list.length ? list[0].p : null }; return FACES[cat].p;
  }
  N.aisle = function (cat) {
    const n = N.products.filter(p => p.cat === cat && (!p.real || priced(p))).length; if (!n) return '';
    const live = face(cat), s = SIGN[cat], one = s ? { id: 'aisle-' + cat, name: cat, real: true, type: s[0], nameRu: s[1], unit: 'ml', qty: 1000 } : N.products.find(p => p.cat === cat);
    return '<a class="aisle" href="#cat-' + esc(cat) + '"><b>' + esc(N.cname(cat)) + '</b><small>' + N.pl(n, 'w.product') + '</small>' + (live ? N.pic(live) : '<span class="pic">' + window.NARX_ART.svg(one, 100) + '</span>') + '</a>';
  };
  R.categories = function () {
    const total = N.products.filter(p => p.real && priced(p)).length;
    N.view('<div class="wrap page-head">' + crumbs([['', t('ct.title')]]) + '<h1>' + t('ct.title') + '</h1><p class="lst-sub">' + t('ai.sub', { n: N.fmt(total) }) + '</p></div><div class="wrap ai-page">' +
      tops().map(tc => { const h = N.cats.filter(c => c.parent === tc.id).map(c => N.aisle(c.id)).join(''); return h ? '<section aria-labelledby="ai-' + tc.id + '"><h2 id="ai-' + tc.id + '"><a href="#cat-' + tc.id + '">' + esc(N.cname(tc.id)) + '</a></h2><div class="aisles">' + h + '</div></section>' : ''; }).join('') + '</div>');
  };
})();

;
/* js/pages-more.js */
/* Your NARX, FAQ, Contact and product comparison pages (EN / RU / UZ). About and For business are in inner.js. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, R = N.routes, esc = N.esc, t = N.t, C = N.CONTENT;
  const LI = () => ({ en: 0, ru: 1, uz: 2 })[S.lang] || 0;
  const crumbs = label => '<div class="crumbs"><a href="#home">' + t('nav.home') + '</a> / ' + esc(label) + '</div>';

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
@media(max-width:760px){.vs,.vs thead,.vs tbody{display:block}.vs tr{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));column-gap:18px;border-bottom:1px solid var(--line)}.vs.n3 tr{column-gap:10px}.vs th,.vs td{border:0;padding:3px 0 12px;font-size:14px}.vs tbody th{grid-column:1/-1;width:auto;padding:10px 0 0;font-size:13px}.vs thead th:first-child{display:none}.vs h3{font-size:14.5px}.vs-p{padding:9px 9px 0}.vs .px b{font-size:26px}.vs .pc-cmp li{padding:5px 0}.vs.n3 .px{flex-wrap:wrap}.vs.n3 .px b{font-size:24px}.vs.n3 td .btn{padding-inline:6px}.vs.n3 td [data-cmp]{font-size:0}.vs.n3 td [data-cmp]::before{content:"×";font-size:22px;line-height:1}.vs.n3 .pc-cmp li{display:grid;justify-items:start;gap:3px}.vs.n3 .pc-cmp .low b{margin-left:-4px}.vs td .row{flex-direction:column;align-items:stretch}.vs td .btn{min-height:42px;white-space:normal;line-height:1.15}}@media(min-width:761px) and (max-width:1000px){.vs .pc-cmp .rm{white-space:normal;line-height:1.12}}@media(max-width:360px){.vs.n3 h3{font-size:13px}}</style>
<div class="wrap page-head">${crumbs(t('cmp.title'))}<h1>${t('cmp.title')}</h1><p class="lst-sub">${winner ? esc(t('cmp.verdictUnit', { a: N.pname(winner.p), u: winner.u.label })) : t('cmp.lead')}</p></div>
<div class="wrap" style="padding-bottom:72px"><table class="vs n${rows.length}" style="--n:${rows.length}"><thead><tr><th scope="col"><span class="sr">${t('c.product')}</span></th>${rows.map(r => '<th scope="col"><span class="vs-p">' + N.pic(r.p) + '</span><h3><a href="#p-' + esc(r.p.id) + '">' + esc(N.cardName(r.p)) + '</a></h3>' + (isWin(r) ? '<span class="best">' + esc(t('cmp.best', { u: r.u.label })) + '</span>' : '') + '</th>').join('')}</tr></thead><tbody>
${line(t('cmp.size'), r => esc(N.pack(r.p)))}
${line(t('cmp.price'), r => r.b ? N.price(r.b.price) + (r.b.o.discount ? ' <span class="small muted nowrap">−' + r.b.o.discount + '%</span>' : '') : '<span class="muted">' + t('cmp.none') + '</span>')}
${line(t('cmp.unit'), r => isFinite(r.up) ? '<b class="num">' + N.uzs(r.up) + '</b> / ' + esc(r.u.label) : '<span class="muted">' + t('c.unitNA') + '</span>')}
${line(t('cmp.regular'), r => r.b && r.b.o.regular > r.b.price ? '<s class="num">' + N.uzs(r.b.o.regular) + '</s>' : '—')}
${line(t('cmp.where'), r => r.b ? '<ul class="pc-cmp">' + r.st.chains.map(x => '<li' + (r.st.chains.length > 1 && x.price === r.st.min && r.st.diff > 0 ? ' class="low"' : '') + '>' + N.rmark(x.s.ret) + '<b class="num">' + N.fmt(x.price) + '</b></li>').join('') + '</ul>' : '—')}
${line(t('cmp.valid'), r => r.b && r.b.o.validUntil ? (r.b.o.validFrom ? esc(N.period(r.b.o.validFrom, r.b.o.validUntil)) : t('pr.until', { d: esc(N.isoDate(r.b.o.validUntil)) })) : r.b && r.b.o.validityBasis === 'regular' ? '<span class="muted">' + t('pr.regularNow') + '</span>' : '—')}
${line(t('cmp.status'), r => r.b ? '<div class="srcl">' + (r.p.real ? N.srcLines(r.b.o) : N.statusChip(r.b.o) + ' ' + N.freshChip(r.b.o.t, r.b.o)) + '</div>' : (r.p.real ? '—' : '<span class="chip demo">' + t('sl.demo') + '</span>'))}
<tr><th scope="row"><span class="sr">${t('c.add')}</span></th>${rows.map(r => '<td><div class="row" style="gap:6px"><button class="btn sm" data-add="' + esc(r.p.id) + '">' + t('c.add') + '</button><button class="btn sm ghost" data-cmp="' + esc(r.p.id) + '" aria-pressed="true" aria-label="' + esc(t('cmp.remove') + ': ' + N.pname(r.p)) + '">' + t('cmp.remove') + '</button></div></td>').join('')}</tr>
</tbody></table>
${winner ? '' : '<p style="margin-top:16px;font-size:16px"><b>' + esc(t('cmp.verdictMixed')) + '</b></p>'}
${!winner ? labels.map(lb => { const g = rows.filter(r => isFinite(r.up) && r.u.label === lb); if (g.length < 2) return ''; const w = g.reduce((a, b) => (b.up < a.up ? b : a)); return '<p style="margin-top:6px">' + esc(t('cmp.verdictUnit', { a: N.pname(w.p), u: lb })) + '</p>'; }).join('') : ''}
${winner ? '<p class="small muted" style="margin-top:12px">' + t('cmp.lead') + '</p>' : ''}
<p style="margin-top:14px"><button class="btn" data-ask="${esc(ps.map(p => N.pname(p)).slice(0, 2).join(S.lang === 'ru' ? ' или ' : S.lang === 'uz' ? ' yoki ' : ' or '))}">${t('cmp.ask')}</button></p></div>`;
    N.view(html); tray();
  };

  /* ---------- Your NARX ---------- */
  R.account = function () {
    const mine = (S.queue || []).filter(q => q.user === 'you');
    N.view(`<div class="wrap page-head">${crumbs(t('nav.account'))}<h1>${t('acc.title')}</h1><p class="lst-sub">${t('acc2.lead')}</p></div>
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
    N.view(`<div class="wrap fq"><header class="page-head">${crumbs(t('nav.faq'))}<h1>${t('faq.title')}</h1><p class="lst-sub">${t('faq.lead')}</p></header>
<div class="fq-r">${C.FAQ.filter(f => f.id !== 'assistant').map(f => '<details class="qa" id="faq-' + f.id + '"><summary><h2>' + esc(f.q[i]) + '</h2></summary><p>' + esc(f.a[i]).replace(esc(C.email), '<a href="mailto:' + C.email + '">' + C.email + '</a>') + '</p></details>').join('')}</div>
<div class="fq-m"><h2>${t('faq.more')}</h2><p class="muted">${t('faq.moreD')}</p><div class="row"><button type="button" class="btn pri" data-ask="">${t('nav.ask')}</button><a class="btn" href="#contact">${t('nav.contact')}</a></div></div></div>`);
    N.setLd({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: S.lang, mainEntity: C.FAQ.map(f => ({ '@type': 'Question', name: f.q[i], acceptedAnswer: { '@type': 'Answer', text: f.a[i] } })) });
  };

  /* ---------- Contact ---------- */
  R.contact = function () {
    const topics = ['ct2.t1', 'ct2.t2', 'ct2.t3', 'ct2.t4', 'ct2.t5'];
    N.view(`<div class="wrap letter"><div class="lt-l"><header class="page-head">${crumbs(t('nav.contact'))}<h1>${t('ct2.title')}</h1><p class="lst-sub">${t('ct2.lead')}</p></header>
<section aria-labelledby="c1"><h2 id="c1" class="sr">${t('ct2.email')}</h2>
  <p class="ct-mail"><a href="mailto:${C.email}">${C.email.replace('@', '@<wbr>')}</a></p><p class="muted">${t('ct2.who')}<br>${t('ct2.city')}</p>
  <div class="row"><button type="button" class="btn" id="ctCopy">${t('ct2.copy')}</button><a class="btn" href="mailto:${C.email}">${t('ct2.open')}</a></div>
  <p class="lt-n">${t('ct2.channels')}</p>
  <p class="lt-n">${t('ct2.ask')} <button type="button" class="lnk" data-ask="">${t('nav.ask')}</button></p></section></div>
<section class="rcp lt-p" aria-labelledby="c2" data-nosnow style="--c:#0F3D2E"><h2 id="c2">${t('ct2.formT')}</h2><p class="lt-d">${t('ct2.formD')}</p>
  <form id="ctF" class="stack-m" novalidate>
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

;
/* js/inner.js */
/* NARX story pages: "About" and "For business". They use the same things as the shop window: the lit shelf, tags on strings, paper, the price line.
   Every number on them is counted from today's published prices. */
(function () {
  'use strict';
  const N = window.NARX, R = N.routes, esc = N.esc, t = N.t;
  const keys = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1));
  const ic = (d, w) => '<svg width="' + (w || 20) + '" height="' + (w || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  const ARROW = ic('M5 12h14M13 6l6 6-6 6', 26), TICK = ic('m4 12.5 5 5L20 6.5', 18);
  const priced = () => N.products.filter(p => p.real && N.stats(p.id).count).length;

  /* ---------- the same product in two pack sizes: the small pack costs less on the shelf, but more per kilo or litre ---------- */
  const bare = p => (p.nameRu || p.name).toLowerCase().replace(/,?\s*[\d.,]+\s*(?:мл|л|г|кг|шт\.?)$/, ''); // the name without the size at its end
  N.trapPairs = function () {
    const by = {}, out = [];
    N.products.forEach(p => {
      if (!p.real || p.perKg || !p.qty) return; const u = N.unitInfo(p); if (u.unknown) return;
      (N.stats(p.id).cur || []).forEach(x => { const k = [x.s.id, p.type, bare(p), u.label].join('|'); (by[k] = by[k] || []).push({ p, u, x, price: x.price, up: N.unitPrice(p, x.price) }); });
    });
    Object.values(by).forEach(l => l.forEach(a => l.forEach(b => { if (a.p.qty < b.p.qty && a.price < b.price && a.up > b.up * 1.1 && b.p.qty / a.p.qty < 8) out.push({ a, b, gap: Math.round((a.up / b.up - 1) * 100) }); })));
    const pic = z => Math.min(2, N.photoRank(z.p)), eat = z => (/^(juice|water|soft-drinks|tea|coffee|dairy|sweets|canned|sauces|pasta|grains|snacks|biscuits)$/.test(z.p.cat) ? 1 : 0);
    const seen = new Set();
    return out.sort((x, y) => pic(y.a) + pic(y.b) - pic(x.a) - pic(x.b) || eat(y.a) - eat(x.a) || y.gap - x.gap || (x.a.p.id < y.a.p.id ? -1 : 1)).filter(q => { const k = q.a.p.type; if (seen.has(k)) return false; seen.add(k); return true; });
  };
  const UW = l => (l === t('u.kg') ? 'kg' : l === t('u.L') ? 'l' : 'pc');
  function trap(i) {
    const L = N.trapPairs().slice(0, 4), q = L.length && L[i % L.length]; if (!q) return ''; const { a, b } = q, k = Math.max(.58, Math.min(.88, Math.cbrt(a.p.qty / b.p.qty))), uw = t('ab2.' + UW(a.u.label)), per = t('ab2.per', { u: t('kl.' + UW(a.u.label)) });
    const good = (z, h) => '<a class="tp-g" style="--h:' + h.toFixed(3) + '" href="#p-' + esc(z.p.id) + '" aria-label="' + esc(N.cardName(z.p) + ', ' + N.pack(z.p)) + '">' + N.pic(z.p, { w: 640 }) + '</a>';
    return '<figure class="trap" data-nosnow><div class="vit-room tp-room">' + (N.LAMP || '') + '<div class="tp-gs">' + good(a, k) + good(b, 1) + '</div></div><div class="vit-ledge" aria-hidden="true"></div><div class="tp-in">' +
      '<p class="tp-n"><b>' + esc(N.cardName(b.p)) + '</b>' + N.rmark(b.x.s.ret) + '</p>' +
      '<table><thead><tr><th scope="col"><span class="sr">' + t('c.product') + '</span></th><th scope="col">' + esc(N.pack(a.p)) + '</th><th scope="col">' + esc(N.pack(b.p)) + '</th></tr></thead><tbody>' +
      '<tr><th scope="row">' + t('ab2.shelf') + '</th><td><b class="num">' + N.fmt(a.price) + '</b></td><td><b class="num">' + N.fmt(b.price) + '</b></td></tr>' +
      '<tr><th scope="row">' + esc(per) + '</th><td><b class="num">' + N.fmt(a.up) + '</b></td><td class="low"><b class="num">' + N.fmt(b.up) + '</b></td></tr></tbody></table>' +
      '<figcaption>' + t('ab2.trap', { u: uw, g: q.gap }) + '</figcaption>' + (L.length > 1 ? '<button type="button" class="tp-next" data-trap="' + ((i + 1) % L.length) + '">' + t('ab2.next') + '</button>' : '') + '</div></figure>';
  }

  /* ---------- About ---------- */
  R.about = function (param) {
    const B = window.NARX_BRAND, same = N.products.filter(p => p.real && (N.stats(p.id).chains || []).length > 1).length, gap = N.usualGap ? N.usualGap() : null, w = n => N.pl(n, 'w.product');
    const ask = [['#products', t('ab2.a1', { n: w(priced()) })], ['#where', t('ab2.a2', { n: w(same) })], ['#basket', t('ab2.a3')], ['#insights', gap == null ? '' : t('ab2.a4', { p: gap })], ['', t('ab2.a5')]];
    const row = (k, i) => { const [h, a] = ask[i], in_ = '<b>' + esc(t(k)) + '</b><span>' + esc(a) + '</span>'; return '<li>' + (h ? '<a href="' + h + '">' + in_ + ARROW + '</a>' : '<div>' + in_ + '</div>') + '</li>'; };
    N.view(`<section class="nite ab-hero"><div class="wrap ab-hg"><div>${N.crumbs([['', t('nav.about')]])}<h1>${t('ab.h1')}</h1><p class="ab-lead">${t('ab.lead')}</p>
<div class="row ab-ha"><a class="btn lime" href="#products">${t('ab2.start')}</a><a class="btn" href="#methodology">${t('ab.dataMore')}</a></div></div>
<div class="ab-tw" aria-hidden="true"><div class="ab-tag"><i class="ab-str"></i><b>narx</b><span>${t('ab2.tag')}</span><em>${t('ab2.strip')}</em></div></div></div></section>
<section class="band ab-prob" aria-labelledby="abP"><div class="wrap ab-pg"><div class="ab-pl"><h2 id="abP">${t('ab.probT')}</h2><ul>${keys('ab.p', 5).map(k => '<li><h3 class="fxh">' + esc(t(k)) + '</h3><p>' + esc(t(k + 'd')) + '</p></li>').join('')}</ul></div><div class="ab-pr" id="abTrap">${trap(0)}</div></div></section>
<section class="ab-ask" aria-labelledby="abQ"><div class="wrap"><h2 id="abQ">${t('ab.qT')}</h2><ul>${keys('ab.q', 5).map(row).join('')}</ul></div></section>
<section class="band" aria-labelledby="abW"><div class="wrap"><h2 id="abW">${t('ab.whoT')}</h2><ul class="ab-who">${keys('ab.w', 5).map(k => '<li><h3>' + esc(t(k)) + '</h3><p>' + esc(t(k + 'd')) + '</p></li>').join('')}</ul></div></section>
<section class="nite ab-data" id="data" aria-labelledby="abD"><div class="wrap"><div class="ab-dh"><h2 id="abD">${t('ab.dataT')}</h2><a class="btn" href="#methodology">${t('ab.dataMore')}</a></div><div class="ab-wire">${keys('ab.d', 3).map(k => '<article data-nosnow><h3>' + esc(t(k)) + '</h3><p>' + esc(t(k + 'd')) + '</p></article>').join('')}</div></div></section>
<section class="band" aria-labelledby="abT"><div class="wrap ab-tg"><div class="ab-tl"><h2 id="abT">${t('ab.trustT')}</h2><p class="muted">${t('ab2.trust')}</p><a class="btn pri" href="#feedback">${t('ab2.report')}</a></div>
<div class="rcp ab-rules" data-nosnow style="--c:#0F3D2E"><div class="ab-rh">${B.horizontal({ fg: '#16211B', cutColor: '#FEFEFB', word: '#16211B' })}</div><ol>${keys('ab.t', 10).map(k => '<li>' + TICK + '<span>' + esc(t(k)) + '</span></li>').join('')}</ol></div></div></section>
<section class="band ab-way" aria-labelledby="abR"><div class="wrap"><h2 id="abR">${t('ab.rmT')}</h2><ol class="ab-road">${keys('ab.r', 4).map((k, i) => '<li' + (i ? '' : ' class="now"') + '><small>' + t(i ? 'ab.next' : 'ab.now') + '</small><h3 class="fxh">' + esc(t(k)) + '</h3><p>' + esc(t(k + 'd')) + '</p></li>').join('')}</ol>
<div class="ab-bm"><div><h2 id="abB">${t('ab.bmT')}</h2><p class="muted">${t('ab.bmD')}</p></div><div><p class="ab-pn">${t('bz.planned')}</p><ul>${keys('ab.b', 4).map(k => '<li>' + esc(t(k)) + '</li>').join('')}</ul></div></div></div></section>
<section class="band ab-brand" id="brand" aria-labelledby="abBr"><div class="wrap"><div class="sh"><h2 id="abBr">${t('ab.brandT')}</h2><p>${t('ab.brandD')}</p></div>
<div class="ab-bt"><figure style="background:#F7F5EF;color:#0F3D2E">${B.horizontal({})}<figcaption>${t('ab.brand1')}</figcaption></figure><figure style="background:#0F3D2E;color:#AFC4B7">${B.horizontal({ fg: '#F7F5EF', cutColor: '#0F3D2E', word: '#F7F5EF' })}<figcaption>${t('ab.brand2')}</figcaption></figure>
<figure style="background:#fff;color:#191C1A">${B.horizontal({ fg: '#191C1A', accent: '#191C1A', cutColor: '#fff', word: '#191C1A' })}<figcaption>${t('ab.brand3')}</figcaption></figure><figure style="background:#EFECE3;color:#191C1A"><span class="ab-ic">${[32, 56, 96].map(s => B.appIcon({}).replace('<svg', '<svg width="' + s + '" height="' + s + '"')).join('')}</span><figcaption>${t('ab.brand4')}</figcaption></figure></div>
<div class="ab-end"><div><h2 id="abC">${t('ab.contactT')}</h2><p class="muted">${t('ab.contactD')}</p></div><div class="row"><a class="btn pri" href="#contact">${t('nav.contact')}</a><a class="btn" href="#faq">${t('nav.faq')}</a></div></div></div></section>`);
    const box = document.getElementById('abTrap');
    box.addEventListener('click', e => { const b = e.target.closest('[data-trap]'); if (!b) return; box.innerHTML = trap(+b.dataset.trap); const n = box.querySelector('[data-trap]'); if (n) n.focus({ preventScroll: true }); });
    if (param) { const el = document.getElementById(param); if (el) el.scrollIntoView(); }
  };

  /* ---------- For business: a shop owner moves a price along the line and sees where it stands among the chains ---------- */
  const uz = n => N.t('cur') && N.fmt(n), nm = c => esc(N.rname(c.s.ret));
  function goods() { return (N.windowGoods ? N.windowGoods() : []).filter(x => x.st.chains.length > 2).slice(0, 4); }
  // a round step and a scale a little wider than the chains' own prices
  function scale(st) { const lo = st.min, hi = st.chains[st.chains.length - 1].price, step = [10, 50, 100, 500, 1000].find(s => (hi - lo) / s < 260) || 5000, pad = Math.max(step * 4, (hi - lo) * .2); return { lo: Math.floor((lo - pad) / step) * step, hi: Math.ceil((hi + pad) / step) * step, step }; }
  function place(st, v) {
    const c = st.chains, a = c[0], z = c[c.length - 1], d = uz(Math.abs(v - a.price)), eq = c.find(x => x.price === v), bd = '<b class="num">' + d + '</b>';
    if (eq) return eq.price === a.price ? t('bz3.sameLow', { a: nm(eq) }) : t('bz3.same', { a: nm(eq), d: bd });
    if (v < a.price) return t('bz3.low', { a: nm(a), d: bd });
    if (v > z.price) return t('bz3.high', { a: nm(a), d: bd });
    const i = c.findIndex(x => x.price > v); return t('bz3.mid', { a: nm(c[i - 1]), b: nm(c[i]), d: bd });
  }
  const mine = (st, v) => ({ chains: st.chains.concat([{ key: 'you', label: t('bz3.you'), col: '#fff', price: v, s: st.chains[0].s, o: {} }]).sort((a, b) => a.price - b.price || (a.key ? 1 : -1)) });
  const TRY = { i: 0 };
  function tryHtml(L) {
    if (!L.length) return ''; const day = new Date(Math.max.apply(null, N.obs.filter(o => o.real).map(o => o.t || 0)));
    return '<div class="bz-try" data-nosnow><div class="bz-th"><h2>' + t('bz3.try') + '</h2><div class="bz-pk" role="group" aria-label="' + esc(t('bz3.pick')) + '">' + L.map((x, i) => '<button type="button" data-try="' + i + '" aria-pressed="' + (i === TRY.i) + '" aria-label="' + esc(N.cardName(x.p) + ', ' + N.pack(x.p)) + '">' + N.pic(x.p) + '</button>').join('') + '</div></div>' +
      '<div class="bz-tb"><div class="bz-w"><div class="vit-room">' + (N.LAMP || '') + '<div class="bz-g" id="bzG"></div></div><div class="vit-ledge" aria-hidden="true"></div></div>' +
      '<div class="bz-r"><p class="bz-n"><b id="bzN"></b> <span id="bzQ"></span></p><div class="bz-lw" id="bzW"><div id="bzL"></div><input type="range" id="bzV" aria-label="' + esc(t('bz3.price')) + '"></div><p class="bz-say" id="bzS"></p><p class="bz-hint">' + t('bz3.hint') + '</p></div></div>' +
      '<p class="bz-note">' + t('bz3.note', { d: day.getDate() + ' ' + N.mon(day.getMonth()) }) + '</p></div>';
  }
  function mountTry(L) {
    const g = id => document.getElementById(id), inp = g('bzV'); if (!inp) return; let line = null, x = null, sc = null;
    const say = v => { g('bzS').innerHTML = place(x.st, v); inp.setAttribute('aria-valuetext', uz(v) + ' ' + t('cur') + '. ' + g('bzS').textContent); };
    // the handle of the slider is the shop's dot on the line: both use one scale
    const TH = 28, onplan = G => { const a = G.X(sc.lo), b = G.X(sc.hi), w = g('bzW').style; w.setProperty('--x', (a - TH / 2).toFixed(1) + 'px'); w.setProperty('--w', (b - a + TH).toFixed(1) + 'px'); w.setProperty('--y', G.y0 + 'px'); };
    const near = v => { const c = x.st.chains.find(q => Math.abs(q.price - v) < sc.step * .75); return c ? c.price : v; }; // a price right beside a chain's price is that price
    function pick(i) {
      TRY.i = i; x = L[i]; sc = scale(x.st); const c = x.st.chains, v0 = Math.round((c[0].price + c[1].price) / 2 / sc.step) * sc.step;
      g('bzG').innerHTML = N.pic(x.p, { w: 640, eager: true }); g('bzN').textContent = N.cardName(x.p); g('bzQ').textContent = N.pack(x.p);
      Object.assign(inp, { min: sc.lo, max: sc.hi, step: sc.step }); inp.value = v0;
      if (!line) { g('bzL').innerHTML = N.plHtml(mine(x.st, v0)); line = N.mountPL(g('bzL').firstElementChild, mine(x.st, v0), { span: [sc.lo, sc.hi], onplan }); } else line.set(mine(x.st, v0), { span: [sc.lo, sc.hi] });
      say(v0);
    }
    document.querySelector('.bz-pk').addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (!b || +b.dataset.try === TRY.i) return; document.querySelectorAll('.bz-pk button').forEach(q => q.setAttribute('aria-pressed', String(q === b))); pick(+b.dataset.try); });
    inp.addEventListener('input', () => { const v = near(+inp.value); line.set(mine(x.st, v), { direct: 'you' }); say(v); });
    pick(Math.min(TRY.i, L.length - 1));
  }
  R.business = function (param) {
    if ((param === 'join' || param === 'dashboard') && !N.team()) return N.view(`<div class="wrap page-head">${N.crumbs([['#business', t('nav.business')], ['', t('bz.soonT')]])}<h1>${t('bz.soonT')}</h1><p class="lst-sub">${t('bz.soonD')}</p><p class="row" style="gap:8px;margin:24px 0 72px"><a class="btn pri" href="#feedback">${t('bz.contactCta')}</a><a class="btn" href="#business">${t('nav.business')}</a></p></div>`);
    if (param === 'join') return R.bizJoin();
    if (param === 'dashboard') return R.bizDash();
    const cur = N.obs.filter(o => o.real && N.obsFresh(o) !== 'outdated'), day = new Date(Math.max.apply(null, cur.map(o => o.t || 0).concat([0])) || N.TODAY), L = goods();
    const facts = [[N.fmt(new Set(cur.map(o => o.p)).size), t('bz2.prods')], [String(new Set(cur.map(o => /^korzinka/.test(o.r) ? 'korzinka' : o.r)).size), t('bz2.chains')], [String(day.getDate()), t('bz2.when')]];
    const side = (h, d, l) => '<div><h2>' + t(h) + '</h2><p class="muted">' + t(d) + '</p><ul>' + l.map(k => '<li>' + TICK + '<span>' + t(k) + '</span></li>').join('') + '</ul></div>';
    N.view(`<section class="nite bz-hero"><div class="wrap">${N.crumbs([['', t('nav.business')]])}<div class="bz-hg"><div><h1>${t('bz.h')}</h1><p class="ab-lead">${t('bz.hsub')}</p>
<div class="row ab-ha">${N.team() ? `<a class="btn lime" href="#business-join">${t('bz.register')}</a><a class="btn" href="#business-dashboard">${t('bz.openDash')}</a>` : `<a class="btn lime" href="#feedback">${t('bz.contactCta')}</a><a class="btn" href="#methodology">${t('ab.dataMore')}</a>`}</div></div>
<div class="bz-now"><p class="bz-nt">${t('bz3.now')}</p><dl>${facts.map(([v, k]) => '<div><dd class="num">' + v + '</dd><dt>' + esc(k) + '</dt></div>').join('')}</dl></div></div>${tryHtml(L)}</div></section>
<section class="band"><div class="wrap bz-two">${side('bz.smallT', 'bz.smallD', ['bz.s1', 'bz.s2', 'bz.s3', 'bz.s4'])}${side('bz.bigT', 'bz.bigD', ['bz.b1', 'bz.b2', 'bz.b3', 'bz.b4'])}</div></section>
<section class="band bz-how" aria-labelledby="bzH"><div class="wrap"><h2 id="bzH">${t(N.team() ? 'bz.howT' : 'bz.howSoonT')}</h2><ol>${[1, 2, 3].map(i => '<li><b class="num">' + i + '</b><h3 class="fxh">' + esc(t('bz.h' + i).replace(/^\d\s*·\s*/, '')) + '</h3><p>' + t('bz.h' + i + 'd') + '</p></li>').join('')}</ol></div></section>
<section class="band bz-plan"><div class="wrap bz-pg"><div><h2>${t('bz.premT')}</h2><p class="muted">${t(N.team() ? 'bz.premNote' : 'bz.premNote2')}</p><ul>${[1, 2, 3, 4, 5].map(i => '<li><h3>' + t('bz.p' + i) + '</h3><p>' + t('bz.p' + i + 'd') + '</p></li>').join('')}</ul></div>
<div class="rcp ab-rules" data-nosnow style="--c:#0F3D2E"><h2 class="bz-rt">${t('bz.rulesT')}</h2><ol>${['bz.r1', 'bz.r2', 'bz.r3', 'bz.r4'].map(k => '<li>' + TICK + '<span>' + t(k) + '</span></li>').join('')}</ol></div></div></section>
<section class="bz-end"><div class="wrap"><div class="nite bz-ec" data-nosnow><div><h2>${t(N.team() ? 'bz.already' : 'bz.soonT')}</h2><p>${t(N.team() ? 'bz.alreadyD' : 'bz.soonD')}</p><p class="bz-en">${t('bz2.notifyD')}</p></div><div class="row">${N.team() ? `<a class="btn lime" href="#business-dashboard">${t('bz.openShort')}</a>` : `<a class="btn lime" href="#feedback">${t('bz.contactCta')}</a>`}<a class="btn" href="#contact">${t('bz2.write')}</a></div></div></div></section>`);
    mountTry(L);
  };
})();

;
/* js/basket.js */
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

;
/* js/locator.js */
/* NARX store locator: real grocery store locations on an interactive map with a synchronised list.
   Locations come from js/stores-data.js (window.NARX_LOC), kept separate from price data. The map is drawn in SVG
   from map geometry shipped with the page, because the hosting page cannot load map tiles or the Google Maps script. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, R = N.routes, esc = N.esc, t = N.t;
  const EMPTY = { stores: [], districts: [], lines: [], meta: {} };
  let prepped = null;
  /* stores-data.js keeps values shared by a whole source in meta.defaults; expand them once. */
  function prep(L) {
    const D = (L.meta && L.meta.defaults) || {};
    L.stores.forEach(s => { const d = D[s.src]; if (d) Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; }); if (s.verified === undefined) s.verified = true; s.pin = typeof s.lat === 'number' && typeof s.lng === 'number'; });
    L.byId = new Map(L.stores.map(s => [s.id, s])); L.areaById = new Map((L.districts || []).map(d => [d.id, d]));
  }
  const LOC = () => { const L = window.NARX_LOC; if (!L || !L.stores) return EMPTY; if (prepped !== L) { prep(L); prepped = L; } return L; };
  const BRANDS = {
    korzinka: { name: 'Korzinka', color: '#E30613', prices: 'korzinka' }, 'korzinka-mahalla': { name: 'Korzinka Mahalla', color: '#F07A1A', prices: null },
    makro: { name: 'Makro', color: '#0B62B8', prices: 'makro' }, magnit: { name: 'Magnit', color: '#0AA39A', prices: 'magnit' },
    havas: { name: 'Havas', color: '#6A2C91', prices: null }, other: { name: '', color: '#3F6B52', prices: null }
  };
  N.LOC_BRANDS = BRANDS;
  const F = { q: '', brands: new Set(), verified: false, district: '', sel: null, me: null, meSrc: null, view: 'map', pick: false, sort: 'name' };
  const brandOf = s => BRANDS[s.brand] || BRANDS.other;
  const brandName = s => s.brand === 'other' || !BRANDS[s.brand] ? (s.brandName || s.name) : BRANDS[s.brand].name;
  const LI = () => ({ en: 0, ru: 1, uz: 2 })[S.lang] || 0;
  const dname = d => (d && d.name ? d.name[LI()] || d.name[0] : '');
  const distOf = id => (id && LOC().areaById ? LOC().areaById.get(id) : null);
  const tx = v => Array.isArray(v) ? (v[LI()] || v[0] || v[1] || v[2] || '') : (v || '');
  // Some official store lists publish names and addresses in Russian only (most Havas stores, some Makro).
  // In English and Uzbek they are shown in Latin letters: common words translated, the rest transliterated letter by letter.
  const LAT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o‘', қ: 'q', ғ: 'g‘', ҳ: 'h' };
  const CY = 'А-Яа-яЁё';
  // whole words only: the letter before a match is looked at by swap() (a look back inside the expression is not understood by iPhones older than iOS 16.4)
  const w = re => new RegExp('(?:' + re + ')(?![' + CY + '])', 'gi'), CYR = new RegExp('[' + CY + ']');
  const swap = (s, re, to) => { let o = '', at = 0, m; re.lastIndex = 0; while ((m = re.exec(s))) { if (m.index && CYR.test(s[m.index - 1])) { re.lastIndex = m.index + 1; continue; } o += s.slice(at, m.index) + (typeof to === 'function' ? to(...m) : to); at = m.index + m[0].length; if (!m[0]) re.lastIndex++; } return o + s.slice(at); };
  const adjDist = (m, a) => a.replace(/ий$/, 'и');
  const WORDS = {
    en: [[w('Ташкентская\\s+обл(?:асть|\\.)?'), 'Tashkent Region'], [w('(?:город|г\\.)\\s*Ташкент(?:а)?'), 'Tashkent'], [w('([' + CY + '-]+?)ская\\s+обл(?:асть|\\.)?'), (m, a) => a + 'skaya Region'],
      [w('([' + CY + '-]+?)ский\\s+(?:р-н|район)\\.?'), (m, a) => adjDist(m, a) + ' district'], [w('(?:р-н|район)\\.?'), 'district'], [w('г\\.\\s*|город\\s+'), ''], [w('массив'), 'massif'], [w('микрорайон|мкр\\.?'), 'microdistrict'],
      [w('кв(?:артал|\\.)'), 'block'], [w('ул(?:ица|\\.)?'), 'st.'], [w('пр(?:оспект|-т|\\.)'), 'ave.'], [w('пер(?:еулок|\\.)'), 'lane'], [w('дом|д\\.'), ''], [w('МСГ|МФЙ|махалля'), 'MFY'], [w('рынок|рынка'), 'market'],
      [w('ТЦ'), 'mall'], [w('продуктовый\\s+магазин|магазин\\s+продуктов'), 'grocery shop'], [w('магазин'), 'shop']],
    uz: [[w('Ташкентская\\s+обл(?:асть|\\.)?'), 'Toshkent viloyati'], [w('(?:город|г\\.)\\s*Ташкент(?:а)?'), 'Toshkent'], [w('([' + CY + '-]+?)ская\\s+обл(?:асть|\\.)?'), (m, a) => a + ' viloyati'],
      [w('([' + CY + '-]+?)ский\\s+(?:р-н|район)\\.?'), (m, a) => adjDist(m, a) + ' tumani'], [w('(?:р-н|район)\\.?'), 'tumani'], [w('г\\.\\s*|город\\s+'), ''], [w('массив'), 'mavzesi'], [w('микрорайон|мкр\\.?'), 'mavzesi'],
      [w('кв(?:артал|\\.)'), 'kvartal'], [w('ул(?:ица|\\.)?'), 'ko‘ch.'], [w('пр(?:оспект|-т|\\.)'), 'shoh ko‘ch.'], [w('пер(?:еулок|\\.)'), 'tor ko‘ch.'], [w('дом|д\\.'), ''], [w('МСГ|МФЙ|махалля'), 'MFY'], [w('рынок|рынка'), 'bozori'],
      [w('ТЦ'), 'SM'], [w('продуктовый\\s+магазин|магазин\\s+продуктов'), 'oziq-ovqat do‘koni'], [w('магазин'), 'do‘kon']]
  };
  function lat(str) { let o = ''; for (const ch of str) { const lo = ch.toLowerCase(), v = LAT[lo]; o += v == null ? ch : (ch !== lo ? (v.charAt(0).toUpperCase() + v.slice(1)) : v); } return o; }
  function latin(str) {
    if (!/[А-Яа-яЁёЎўҚқҒғҲҳ]/.test(str) || S.lang === 'ru') return str;
    let s = String(str).replace(/[аеорсухАВЕКМНОРСТХ]/g, (c, i, all) => (/[A-Za-z]/.test((all[i - 1] || '') + (all[i + 1] || '')) ? 'aeopcyxABEKMHOPCTX'['аеорсухАВЕКМНОРСТХ'.indexOf(c)] : c)); // Cyrillic look-alike letters inside Latin words
    if (!/[А-Яа-яЁё]/.test(s)) return s;
    (WORDS[S.lang] || WORDS.en).forEach(([re, to]) => { s = swap(s, re, to); });
    return lat(s).replace(/\.{2,}/g, '.').replace(/\.(?=[A-Za-z])/g, '. ').replace(/,(?=\S)/g, ', ').replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/\s{2,}/g, ' ').trim();
  }
  N.latin = latin;
  const sname = s => latin(tx(s.name)), saddr = s => latin(tx(s.address));
  N.locName = sname; N.locAddr = saddr;
  const inArea = s => { if (!F.district) return true; if (s.district === F.district) return true; const d = distOf(s.district); return !!(d && d.parent === F.district); };

  /* ---------- geometry ---------- */
  const R_E = 6371.0088;
  const rad = x => x * Math.PI / 180;
  N.haversine = (a, b) => { const dLat = rad(b[0] - a[0]), dLng = rad(b[1] - a[1]); const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2; return 2 * R_E * Math.asin(Math.min(1, Math.sqrt(h))); };
  const fmtKm = km => km < 1 ? t('loc.m', { n: N.fmt(Math.round(km * 1000 / 10) * 10) }) : t('loc.km', { n: (Math.round(km * 10) / 10).toLocaleString(S.lang === 'en' ? 'en' : S.lang === 'ru' ? 'ru' : 'uz') });
  function inPoly(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [yi, xi] = poly[i], [yj, xj] = poly[j]; if (((yi > pt[0]) !== (yj > pt[0])) && (pt[1] < (xj - xi) * (pt[0] - yi) / (yj - yi) + xi)) c = !c; } return c; }
  N.districtAt = pt => { const d = LOC().districts.find(x => (x.polys || [x.poly]).some(p => p && inPoly(pt, p))); return d ? d.id : null; };

  /* ---------- filtering ---------- */
  const norm = s => N.norm(s || '');
  function list() {
    const q = norm(F.q).split(' ').filter(Boolean);
    let out = LOC().stores.filter(s => (!F.brands.size || F.brands.has(BRANDS[s.brand] ? s.brand : 'other')) && (!F.verified || s.verified) && inArea(s));
    if (q.length) out = out.filter(s => { if (!s._hay) { const d = distOf(s.district), p = d && distOf(d.parent); s._hay = norm([].concat(s.name, s.address, brandName(s), d ? d.name : [], p ? p.name : []).filter(Boolean).join(' ')); } return q.every(w => s._hay.includes(w)); });
    if (F.me) { out.forEach(s => { s._d = s.pin ? N.haversine(F.me, [s.lat, s.lng]) : null; }); out.sort((a, b) => (a._d == null) - (b._d == null) || a._d - b._d); }
    else { const ord = Object.keys(BRANDS), key = x => sname(x).replace(/^[\s"'«“]+/, '').replace(/\s*[-–—]\s*/g, ' '); out.sort((a, b) => (b.verified - a.verified) || ord.indexOf(BRANDS[a.brand] ? a.brand : 'other') - ord.indexOf(BRANDS[b.brand] ? b.brand : 'other') || key(a).localeCompare(key(b))); }
    return out;
  }

  /* ---------- map ---------- */
  const M = { cx: 0, cy: 0, k: 1, W: 800, H: 600, lat0: 41.31, el: null, svg: null, raf: 0 };
  const KMIN = 0.03, KMAX = 80, KCITY = 1.6; // KCITY: zoom at which Tashkent district names replace region names
  const proj = (lat, lng) => [(lng - 69.24) * Math.cos(rad(M.lat0)) * 1000, -(lat - M.lat0) * 1000];
  const unproj = (x, y) => [M.lat0 - y / 1000, 69.24 + x / 1000 / Math.cos(rad(M.lat0))];
  const toScreen = (x, y) => [(x - M.cx) * M.k + M.W / 2, (y - M.cy) * M.k + M.H / 2];
  const toWorld = (sx, sy) => [(sx - M.W / 2) / M.k + M.cx, (sy - M.H / 2) / M.k + M.cy];
  function fitTo(pts, pad) {
    if (!pts.length) return;
    const xs = pts.map(p => proj(p[0], p[1])); let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    xs.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    M.cx = (x0 + x1) / 2; M.cy = (y0 + y1) / 2; const w = Math.max(x1 - x0, 2), h = Math.max(y1 - y0, 2);
    M.k = Math.min(60, Math.max(KMIN, Math.min((M.W - (pad || 60)) / w, (M.H - (pad || 60)) / h)));
  }
  const pathOf = pts => pts.map((p, i) => { const [x, y] = proj(p[0], p[1]); return (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); }).join('');
  let baseSvg = null;
  function buildBase() {
    const L = LOC();
    const ar = kind => (L.districts || []).filter(d => (d.kind || 'district') === kind).map(d => (d.polys || [d.poly]).filter(Boolean).map(p => '<path class="' + (kind === 'region' ? 'lm-r' : 'lm-d') + '" d="' + pathOf(p) + 'Z"/>').join('')).join('');
    const ds = ar('region') + ar('district');
    const ln = (L.lines || []).map(l => '<path class="lm-' + esc(l.kind) + '" d="' + pathOf(l.pts) + '"/>').join('');
    baseSvg = '<g class="lm-base">' + ds + ln + '</g>';
  }
  // dark or white figures, whichever reads better on a chain's colour
  const inkOn = hex => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4))), l = .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; return 1.05 / (l + .05) >= 4.5 ? '#fff' : '#12201A'; };
  function clusterize(stores) {
    const cell = 58 / M.k, out = new Map();
    stores.forEach(s => { const [x, y] = proj(s.lat, s.lng); const k = M.k >= 9 ? s.id : Math.floor(x / cell) + ':' + Math.floor(y / cell); if (!out.has(k)) out.set(k, []); out.get(k).push(s); });
    return Array.from(out.values());
  }
  function drawMap() {
    if (!M.svg) return;
    const L = LOC(), stores = list().filter(s => s.pin);
    if (!baseSvg) buildBase();
    const tf = 'translate(' + (M.W / 2 - M.cx * M.k) + ' ' + (M.H / 2 - M.cy * M.k) + ') scale(' + M.k + ')';
    const city = M.k >= KCITY;
    const labels = (L.districts || []).map(d => { if (!d.label) return ''; const kind = d.kind || 'district'; if (kind === 'district' ? !city : (city || d.id === 'UZ-TK' && M.k < 0.6)) return ''; const [sx, sy] = toScreen.apply(null, proj(d.label[0], d.label[1])); if (sx < -80 || sy < -20 || sx > M.W + 80 || sy > M.H + 20) return ''; return '<text class="lm-dl' + (kind === 'region' ? ' rg' : '') + '" x="' + sx.toFixed(1) + '" y="' + sy.toFixed(1) + '">' + esc(dname(d)) + '</text>'; }).join('');
    const groups = clusterize(stores);
    const pins = groups.map(g => {
      if (g.length > 1) { const lat = g.reduce((a, s) => a + s.lat, 0) / g.length, lng = g.reduce((a, s) => a + s.lng, 0) / g.length; const [sx, sy] = toScreen.apply(null, proj(lat, lng)); const r = Math.min(24, 13 + Math.sqrt(g.length) * 1.7);
        const cols = Array.from(new Set(g.map(s => brandOf(s).color))), one = cols.length === 1;
        return '<g class="lm-cl' + (one ? ' one" style="--c:' + cols[0] + ';--t:' + inkOn(cols[0]) : '') + '" data-cl="' + g.map(s => s.id).join(',') + '" transform="translate(' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')" role="button" tabindex="-1" aria-label="' + esc(t('loc.cluster', { n: g.length })) + '"><circle class="hl" r="' + (r + 6).toFixed(1) + '"/><circle class="cr" r="' + r.toFixed(1) + '"/><text dy="4.5">' + g.length + '</text></g>'; }
      const s = g[0], [sx, sy] = toScreen.apply(null, proj(s.lat, s.lng)), b = brandOf(s), on = F.sel === s.id;
      const lab = M.k >= 14 || on ? '<text class="lm-lb' + (on ? ' on' : '') + '" x="14" y="-18">' + esc(sname(s)) + '</text>' : '';
      return '<g class="lm-pin' + (on ? ' on' : '') + (s.verified ? '' : ' unv') + '" data-sid="' + esc(s.id) + '" transform="translate(' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')" role="button" tabindex="-1" aria-label="' + esc(sname(s) + ', ' + saddr(s)) + '">' +
        '<path d="M0 0c-6-8-11-12.5-11-19a11 11 0 0 1 22 0c0 6.5-5 11-11 19z" fill="' + b.color + '" stroke="#fff" stroke-width="2"/><circle cy="-19" r="4.2" fill="#fff"/>' + lab + '</g>';
    }).join('');
    const me = F.me ? (() => { const [sx, sy] = toScreen.apply(null, proj(F.me[0], F.me[1])); return '<g class="lm-me" transform="translate(' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')"><circle r="16" class="halo"/><circle r="7"/></g>'; })() : '';
    M.svg.innerHTML = '<rect class="lm-bg" x="0" y="0" width="' + M.W + '" height="' + M.H + '"/><g transform="' + tf + '" style="--k:' + M.k + '">' + baseSvg + '</g>' + labels + me + pins;
    const sc = scaleBar(); const sb = M.el.querySelector('.lm-scale'); if (sb) sb.innerHTML = sc;
    const cnt = M.el.querySelector('.lm-count'); if (cnt) cnt.textContent = t('loc.shown', { n: stores.length });
  }
  function scaleBar() {
    const a = unproj.apply(null, toWorld(0, M.H - 20)), b = unproj.apply(null, toWorld(100, M.H - 20)), km100 = N.haversine(a, b);
    const nice = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].find(v => v >= km100 * 0.6) || 500, px = 100 * nice / km100;
    return '<span style="width:' + px.toFixed(0) + 'px"></span>' + (nice < 1 ? N.fmt(nice * 1000) + ' ' + t('loc.mUnit') : nice + ' ' + t('loc.kmUnit'));
  }
  function animateTo(lat, lng, k) {
    const [tx, ty] = proj(lat, lng), sx = M.cx, sy = M.cy, sk = M.k, tk = k || Math.max(M.k, 16), t0 = performance.now(), dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420;
    cancelAnimationFrame(M.raf);
    const step = now => { const p = dur ? Math.min(1, (now - t0) / dur) : 1, e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2; M.cx = sx + (tx - sx) * e; M.cy = sy + (ty - sy) * e; M.k = sk + (tk - sk) * e; drawMap(); if (p < 1) M.raf = requestAnimationFrame(step); };
    M.raf = requestAnimationFrame(step);
  }
  function zoomAt(f, sx, sy) {
    const [wx, wy] = toWorld(sx, sy); M.k = Math.min(KMAX, Math.max(KMIN, M.k * f)); const [nx, ny] = toWorld(sx, sy); M.cx += wx - nx; M.cy += wy - ny; drawMap();
  }
  function bindMap() {
    const el = M.el, svg = M.svg;
    const size = () => { const r = el.getBoundingClientRect(); M.W = Math.max(200, r.width); M.H = Math.max(200, r.height); svg.setAttribute('viewBox', '0 0 ' + M.W + ' ' + M.H); drawMap(); };
    const ro = new ResizeObserver(size); ro.observe(el); M.ro = ro;
    const pts = new Map(); let drag = null, moved = false, pinch = null;
    const pos = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    svg.addEventListener('pointerdown', e => { try { svg.setPointerCapture(e.pointerId); } catch (x) { } const [ox, oy] = pos(e); pts.set(e.pointerId, [ox, oy]); moved = false; if (pts.size === 1) drag = { x: ox, y: oy, cx: M.cx, cy: M.cy }; if (pts.size === 2) { const [a, b] = Array.from(pts.values()); pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: M.k }; drag = null; } });
    svg.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const [ox, oy] = pos(e); pts.set(e.pointerId, [ox, oy]);
      if (pinch && pts.size === 2) { const [a, b] = Array.from(pts.values()), d = Math.hypot(a[0] - b[0], a[1] - b[1]); const f = (pinch.k * d / pinch.d) / M.k; zoomAt(f, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); moved = true; return; }
      if (drag) { const dx = ox - drag.x, dy = oy - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true; M.cx = drag.cx - dx / M.k; M.cy = drag.cy - dy / M.k; drawMap(); } });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { const wasDrag = moved; drag = null; if (!wasDrag) clickAt(e); } };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', e => { pts.delete(e.pointerId); drag = null; pinch = null; });
    svg.addEventListener('wheel', e => { e.preventDefault(); const [ox, oy] = pos(e); zoomAt(Math.exp(-e.deltaY * 0.0018), ox, oy); }, { passive: false });
    el.addEventListener('keydown', e => { const st = 60 / M.k; const k = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
      if (k) { e.preventDefault(); M.cx += k[0]; M.cy += k[1]; drawMap(); } else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomAt(1.4, M.W / 2, M.H / 2); } else if (e.key === '-') { e.preventDefault(); zoomAt(1 / 1.4, M.W / 2, M.H / 2); } });
    el.querySelector('[data-z=in]').addEventListener('click', () => zoomAt(1.5, M.W / 2, M.H / 2));
    el.querySelector('[data-z=out]').addEventListener('click', () => zoomAt(1 / 1.5, M.W / 2, M.H / 2));
    el.querySelector('[data-z=fit]').addEventListener('click', () => { fitTo(list().filter(s => s.pin).map(s => [s.lat, s.lng]).concat(F.me ? [F.me] : [])); drawMap(); });
    function clickAt(e) {
      const tgt = document.elementFromPoint(e.clientX, e.clientY), pin = tgt && tgt.closest('[data-sid]'), cl = tgt && tgt.closest('[data-cl]');
      if (pin) { select(pin.dataset.sid, { fromMap: true }); return; }
      if (cl) { const ids = cl.dataset.cl.split(','), ss = ids.map(id => LOC().byId.get(id)).filter(Boolean); const k0 = M.k; fitTo(ss.map(s => [s.lat, s.lng]), 120); if (M.k <= k0 * 1.2) M.k = Math.min(KMAX, k0 * 2.2); drawMap(); return; }
      if (F.pick) { const [ox, oy] = pos(e), ll = unproj.apply(null, toWorld(ox, oy)); setMe(ll, 'map'); F.pick = false; el.classList.remove('picking'); }
    }
  }

  /* ---------- selection, list, card ---------- */
  const fmtHours = h => { if (!h) return ''; if (h === '24h') return t('loc.h24'); const m = /^(\d\d:\d\d)-(\d\d:\d\d)$/.exec(h); return m ? t('loc.daily', { h: m[1] + '–' + m[2] }) : h; };
  const gmLink = s => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.pin ? s.lat.toFixed(6) + ',' + s.lng.toFixed(6) : [brandName(s), saddr(s) || sname(s)].join(', '));
  function cardHtml(s) {
    const b = brandOf(s), d = distOf(s.district), pr = BRANDS[s.brand] && BRANDS[s.brand].prices;
    const note = s.issue ? t('loc.issue.' + s.issue) : (s.verified ? '' : t('loc.unvNote'));
    return '<div class="lc-head"><span class="lc-dot" style="background:' + b.color + '"></span><div><h3>' + esc(sname(s)) + '</h3><div class="tiny muted">' + esc(brandName(s)) + (d ? ' · ' + esc(dname(d)) : '') + '</div></div>' +
      '<button type="button" class="as-ib lc-x" data-close-card aria-label="' + esc(t('loc.closeCard')) + '">×</button></div>' +
      '<div class="lc-badges">' + (s.verified ? '<span class="chip official">' + t('loc.verified') + '</span>' : '<span class="chip warn">' + t('loc.unverified') + '</span>') + (s.status ? '<span class="chip warn">' + t('loc.st.' + s.status) + '</span>' : '') + (!s.pin ? '<span class="chip plain">' + t('loc.noPinChip') + '</span>' : '') + (F.me && s._d != null ? '<span class="chip plain">' + esc(t('loc.away', { d: fmtKm(s._d) })) + '</span>' : '') + '</div>' +
      '<dl class="lc-dl"><dt>' + t('loc.address') + '</dt><dd>' + (saddr(s) ? esc(saddr(s)) : '<span class="muted">' + t('loc.noAddress') + '</span>') + '</dd>' +
      '<dt>' + t('loc.hours') + '</dt><dd>' + (s.hours ? esc(fmtHours(s.hours)) + (s.hoursSrc ? ' <span class="tiny muted">(' + esc(t('loc.src.' + s.hoursSrc)) + ')</span>' : '') : '<span class="muted">' + t('loc.notVerified') + '</span>') + '</dd>' +
      '<dt>' + t('loc.phone') + '</dt><dd>' + (s.phone ? '<a href="tel:' + esc(s.phone.replace(/[^\d+]/g, '')) + '">' + esc(s.phone) + '</a>' + (s.phoneKind === 'chain' ? ' <span class="tiny muted">(' + t('loc.phoneChain') + ')</span>' : '') : '<span class="muted">' + t('loc.noPhone') + '</span>') + '</dd>' +
      '<dt>' + t('loc.source') + '</dt><dd>' + esc(t('loc.src.' + s.source)) + (s.sourceUrl ? ' · <a href="' + esc(s.sourceUrl) + '" target="_blank" rel="noopener">' + t('loc.sourceLink') + '</a>' : '') + (s.checked ? '<br><span class="tiny muted">' + esc(t('loc.checked', { d: N.isoDate(s.checked) })) + '</span>' : '') + '</dd></dl>' +
      (note ? '<p class="tiny lc-note">' + note + '</p>' : '') +
      '<div class="row" style="gap:8px"><a class="btn pri sm" href="' + gmLink(s) + '" target="_blank" rel="noopener">' + t(s.pin ? 'loc.gmaps' : 'loc.gmapsSearch') + '</a>' + (pr ? '<a class="btn sm" href="#products" data-loc-prices="' + esc(pr) + '">' + t('loc.prices') + '</a>' : '') + '</div>' +
      '<p class="tiny muted" style="margin-top:8px">' + (pr ? t(s.brand !== 'magnit' ? 'loc.priceNote' : s.id === 'mg-tc' ? 'loc.priceNoteTc' : 'loc.priceNoteMg') : t('loc.noPrices')) + '</p>';
  }
  function rowHtml(s) {
    const b = brandOf(s), d = distOf(s.district);
    return '<li><button type="button" class="lr' + (F.sel === s.id ? ' on' : '') + '" data-pick="' + esc(s.id) + '" aria-pressed="' + (F.sel === s.id) + '"><span class="lr-dot" style="background:' + b.color + '"></span><span class="lr-b"><b>' + esc(sname(s)) + '</b><span class="tiny muted">' + esc([saddr(s), d ? dname(d) : null].filter(Boolean).join(' · ') || t('loc.noAddress')) + '</span>' +
      '<span class="lr-m">' + (s.verified ? '<span class="tiny lr-v">' + t('loc.verified') + '</span>' : '<span class="tiny lr-u">' + t('loc.unverified') + '</span>') + (s.status ? '<span class="tiny lr-u">' + t('loc.st.' + s.status) + '</span>' : '') + (!s.pin ? '<span class="tiny muted">' + t('loc.noPinChip') + '</span>' : '') + '</span></span>' + (F.me && s._d != null ? '<span class="lr-d num">' + esc(fmtKm(s._d)) + '</span>' : '') + '</button></li>';
  }
  function renderList() {
    const ul = document.getElementById('locList'); if (!ul) return;
    const ls = list(); const max = 400;
    ul.innerHTML = ls.length ? ls.slice(0, max).map(rowHtml).join('') : '<li class="empty"><h3>' + t('loc.none') + '</h3><p class="muted small">' + t('loc.noneD') + '</p></li>';
    const c = document.getElementById('locCount'); if (c) c.textContent = t('loc.count', { n: ls.length });
  }
  function renderCard() {
    const box = document.getElementById('locCard'); if (!box) return;
    const s = LOC().byId && LOC().byId.get(F.sel);
    if (!s) { box.hidden = true; box.innerHTML = ''; return; }
    if (F.me && s.pin) s._d = N.haversine(F.me, [s.lat, s.lng]);
    box.hidden = false; box.innerHTML = cardHtml(s);
  }
  function select(id, o) {
    o = o || {}; F.sel = id; const s = LOC().byId && LOC().byId.get(id); if (!s) return;
    try { history.replaceState(null, '', '#stores-' + id); } catch (e) { }
    renderList(); renderCard();
    if (!o.fromMap && s.pin) animateTo(s.lat, s.lng, Math.max(M.k, 18)); else drawMap();
    const row = document.querySelector('[data-pick="' + CSS.escape(id) + '"]'); if (row && o.fromMap) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (F.view === 'list' && window.matchMedia('(max-width: 860px)').matches) setView('map');
  }
  function setMe(ll, src) {
    F.me = ll; F.meSrc = src; renderList(); renderCard();
    const near = list().filter(s => s.pin).slice(0, 5).map(s => [s.lat, s.lng]); fitTo(near.concat([ll]), 90); if (M.k < 6) M.k = 6; drawMap();
    const st = document.getElementById('locMeSt'); if (st) st.textContent = src === 'gps' ? t('loc.meGps') : t('loc.meMap');
  }
  function setView(v) { F.view = v; const w = document.querySelector('.loc'); if (w) w.dataset.view = v; document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v))); if (v === 'map') requestAnimationFrame(() => drawMap()); }

  /* ---------- page ---------- */
  function areaOptions(L) {
    const has = new Set(L.stores.map(s => s.district)), opt = d => '<option value="' + esc(d.id) + '"' + (F.district === d.id ? ' selected' : '') + '>' + esc(dname(d)) + '</option>';
    const by = kind => (L.districts || []).filter(d => (d.kind || 'district') === kind && (has.has(d.id) || kind === 'region' && L.districts.some(x => x.parent === d.id && has.has(x.id)))).sort((a, b) => (b.id === 'UZ-TK') - (a.id === 'UZ-TK') || dname(a).localeCompare(dname(b)));
    const rg = by('region'), ds = by('district');
    return (rg.length ? '<optgroup label="' + esc(t('loc.regionsG')) + '">' + rg.map(opt).join('') + '</optgroup>' : '') + (ds.length ? '<optgroup label="' + esc(t('loc.tashDistrictsG')) + '">' + ds.map(opt).join('') + '</optgroup>' : '');
  }
  /* Tashkent first: the opening view shows the capital, the fit button shows everything that matches. */
  const tashkentPts = stores => stores.filter(s => s.pin && (s.district === 'UZ-TK' || (distOf(s.district) || {}).parent === 'UZ-TK')).map(s => [s.lat, s.lng]);
  R.stores = function (param) {
    const L = LOC(), stores = L.stores;
    document.title = t('loc.title') + ' · NARX';
    const brands = Object.keys(BRANDS).filter(k => stores.some(s => (BRANDS[s.brand] ? s.brand : 'other') === k));
    const counts = k => stores.filter(s => (BRANDS[s.brand] ? s.brand : 'other') === k).length;
    const ver = stores.filter(s => s.verified).length;
    N.view(`<div class="wrap page-head loc-head">${N.crumbs([['', t('nav.stores')]])}
<h1>${t('loc.title')}</h1>
<p class="lst-sub">${stores.length ? t('loc.lead', { n: N.fmt(stores.length), v: N.fmt(ver), c: esc(L.meta.area ? L.meta.area[LI()] : '') }) : t('loc.empty')}</p></div>
<div class="wrap loc" data-view="${F.view}">
<div class="loc-tools">
  <label class="loc-search"><span class="sr">${t('loc.searchL')}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="locQ" type="search" autocomplete="off" placeholder="${esc(t('loc.searchPh'))}" value="${esc(F.q)}"></label>
  <div class="loc-chips" role="group" aria-label="${esc(t('loc.brandsL'))}">${brands.map(k => '<button type="button" class="loc-chip" data-brand="' + k + '" aria-pressed="' + F.brands.has(k) + '"><span style="background:' + BRANDS[k].color + '"></span>' + esc(k === 'other' ? t('loc.other') : BRANDS[k].name) + ' <span class="tiny muted">' + counts(k) + '</span></button>').join('')}</div>
  <div class="loc-row">
    <label class="f sm"><span class="sr">${t('loc.districtL')}</span><select id="locD"><option value="">${t('loc.allDistricts')}</option>${areaOptions(L)}</select></label>
    <label class="loc-tg"><input type="checkbox" id="locV"${F.verified ? ' checked' : ''}> ${t('loc.onlyVerified')}</label>
    <button type="button" class="btn sm" id="locMe"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8"/></svg> ${t('loc.nearMe')}</button>
    <button type="button" class="btn sm ghost" id="locPick">${t('loc.pick')}</button>
  </div>
  <p class="tiny muted" id="locMeSt" role="status">${F.me ? (F.meSrc === 'gps' ? t('loc.meGps') : t('loc.meMap')) : ''}</p>
  <div class="seg loc-vt" role="group" aria-label="${esc(t('loc.viewL'))}"><button type="button" data-view="map" aria-pressed="${F.view === 'map'}">${t('loc.map')}</button><button type="button" data-view="list" aria-pressed="${F.view === 'list'}">${t('loc.list')}</button></div>
</div>
<aside class="loc-side" aria-label="${esc(t('loc.listL'))}"><div class="loc-lh"><b id="locCount"></b>${F.me ? '<span class="tiny muted">' + t('loc.byDistance') + '</span>' : ''}</div><ul class="loc-list" id="locList"></ul></aside>
<div class="loc-map" id="locMap" tabindex="0" aria-label="${esc(t('loc.mapL'))}" aria-describedby="locMapHelp">
  <svg id="locSvg" role="group" aria-label="${esc(t('loc.mapL'))}"></svg>
  <div class="lm-ctl"><button type="button" data-z="in" aria-label="${esc(t('loc.zin'))}">+</button><button type="button" data-z="out" aria-label="${esc(t('loc.zout'))}">−</button><button type="button" data-z="fit" aria-label="${esc(t('loc.zfit'))}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
  <div class="lm-scale" aria-hidden="true"></div><div class="lm-count tiny" aria-hidden="true"></div>
  <p class="sr" id="locMapHelp">${t('loc.mapHelp')}</p>
  <div class="lm-attr tiny">${esc(L.meta.attribution || '')}</div>
  <section class="loc-card card" id="locCard" hidden aria-live="polite"></section>
</div>
</div>
<!--later-->
<div class="wrap loc-more"><p class="loc-sep">${t('loc.sepNote')}</p>${N.realRetailersHtml ? N.realRetailersHtml() : ''}
<section class="loc-src" aria-labelledby="locSrcT"><h2 id="locSrcT">${t('loc.srcT')}</h2><ul>${(L.meta.sources || []).map(s => '<li>' + esc(s.name[LI()] || s.name[0]) + (s.url ? ' — <a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + '</a>' : '') + (s.date ? ' <span class="muted">(' + esc(t('loc.collected', { d: N.isoDate(s.date) })) + ')</span>' : '') + '</li>').join('')}</ul></section></div>`, 'parts');
    M.el = document.getElementById('locMap'); M.svg = document.getElementById('locSvg'); baseSvg = null;
    if (param && L.byId && L.byId.has(param)) F.sel = param;
    const r = M.el.getBoundingClientRect(); M.W = r.width || 800; M.H = r.height || 600;
    const startPts = F.district ? list().filter(s => s.pin).map(s => [s.lat, s.lng]) : tashkentPts(stores);
    fitTo(startPts.length ? startPts : stores.filter(s => s.pin).map(s => [s.lat, s.lng]));
    bindMap(); renderList(); renderCard();
    if (F.sel) { const s = L.byId.get(F.sel); if (s && s.pin) { const [x, y] = proj(s.lat, s.lng); M.cx = x; M.cy = y; M.k = Math.max(M.k, 16); } }
    drawMap();
    const rerender = () => { renderList(); drawMap(); };
    let qt = 0;
    document.getElementById('locQ').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { F.q = e.target.value; rerender(); const ls = list().filter(s => s.pin); if (F.q && ls.length && ls.length <= 60) { fitTo(ls.map(s => [s.lat, s.lng]), 80); drawMap(); } }, 120); });
    document.querySelectorAll('[data-brand]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.brand; if (F.brands.has(k)) F.brands.delete(k); else F.brands.add(k); b.setAttribute('aria-pressed', String(F.brands.has(k))); rerender(); }));
    document.getElementById('locD').addEventListener('change', e => { F.district = e.target.value; rerender(); const ls = list().filter(s => s.pin); if (ls.length) { fitTo(ls.map(s => [s.lat, s.lng]), 80); drawMap(); } });
    document.getElementById('locV').addEventListener('change', e => { F.verified = e.target.checked; rerender(); });
    document.getElementById('locList').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) select(b.dataset.pick); });
    document.getElementById('locCard').addEventListener('click', e => {
      if (e.target.closest('[data-close-card]')) { F.sel = null; try { history.replaceState(null, '', '#stores'); } catch (x) { } renderCard(); renderList(); drawMap(); }
      const pr = e.target.closest('[data-loc-prices]'); if (pr && N.openProducts) { e.preventDefault(); N.openProducts({ ret: pr.dataset.locPrices }); }
    });
    document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
    document.getElementById('locPick').addEventListener('click', () => { F.pick = true; M.el.classList.add('picking'); setView('map'); document.getElementById('locMeSt').textContent = t('loc.pickNow'); M.el.focus({ preventScroll: true }); });
    document.getElementById('locMe').addEventListener('click', () => {
      const st = document.getElementById('locMeSt');
      if (!navigator.geolocation) { st.textContent = t('loc.geoNo'); return; }
      st.textContent = t('loc.geoAsk');
      try {
        navigator.geolocation.getCurrentPosition(p => setMe([p.coords.latitude, p.coords.longitude], 'gps'), err => { st.textContent = (err && err.code === 1 ? t('loc.geoDenied') : t('loc.geoFail')) + ' ' + t('loc.geoAlt'); }, { enableHighAccuracy: false, timeout: 9000, maximumAge: 300000 });
      } catch (e) { st.textContent = t('loc.geoFail') + ' ' + t('loc.geoAlt'); }
    });
  };
  /* Small static preview for the home page: Tashkent district outlines and one dot per Tashkent store, no interaction. */
  N.locMini = function (w, h) {
    const L = LOC(); if (!L.stores.length) return '';
    const inCity = s => s.pin && (s.district === 'UZ-TK' || (distOf(s.district) || {}).parent === 'UZ-TK');
    const shapes = []; L.districts.filter(d => d.kind === 'district' || d.id === 'UZ-TK').forEach(d => (d.polys || [d.poly]).forEach(p => p && shapes.push(p)));
    const city = L.stores.filter(inCity);
    const pts = (shapes.length ? [].concat.apply([], shapes) : city.map(s => [s.lat, s.lng])).map(p => proj(p[0], p[1]));
    if (!pts.length) return '';
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    const k = Math.min((w - 16) / Math.max(1, x1 - x0), (h - 16) / Math.max(1, y1 - y0)), ox = (w - (x1 - x0) * k) / 2, oy = (h - (y1 - y0) * k) / 2;
    const sc = (lat, lng) => { const [x, y] = proj(lat, lng); return [(ox + (x - x0) * k).toFixed(1), (oy + (y - y0) * k).toFixed(1)]; };
    const dpath = shapes.map(p => p.map((q, i) => (i ? 'L' : 'M') + sc(q[0], q[1]).join(' ')).join('') + 'Z').join('');
    const order = city.slice().sort((a, b) => (a.verified === b.verified ? 0 : a.verified ? 1 : -1));
    return '<svg class="lmini" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(t('home.locMap', { n: city.length })) + '">' + (dpath ? '<path class="lmini-d" d="' + dpath + '"/>' : '') + '<g class="lmini-p">' +
      order.map(s => { const [x, y] = sc(s.lat, s.lng); return '<circle cx="' + x + '" cy="' + y + '" r="' + (s.verified ? 3 : 2.4) + '" fill="' + brandOf(s).color + '"' + (s.verified ? '' : ' fill-opacity=".5"') + '/>'; }).join('') + '</g></svg>';
  };
  /* Lookup used by the assistant: brand and area are read from the question; never guesses a location. */
  N.locFind = function (text, o) {
    const L = LOC(); if (!L.stores.length) return null; o = o || {};
    const q = ' ' + norm(text) + ' ';
    let brand = o.brand || null;
    if (!brand) brand = /mahall/.test(q) ? 'korzinka-mahalla' : /korzink/.test(q) ? 'korzinka' : /\bmakro/.test(q) ? 'makro' : /\bmagnit/.test(q) ? 'magnit' : /\bxavas|\bhavas|\bkhavas/.test(q) ? 'havas' : null;
    const stem = w => w.slice(0, Math.max(4, w.length - 2));
    const key = n => { const ws = norm(n).split(' ').filter(Boolean); return ws[0] && ws[0].length <= 5 && ws[1] ? ws[0] + ' ' + ws[1] : ws[0] || ''; };
    const hit = x => x.name.some(n => { const w = key(n); return w.length >= 4 && q.includes(' ' + stem(w)); });
    const areas = L.districts || [], regionWord = /regi|oblast|viloyat|vil\b|област|вилоят/.test(q);
    const d = o.district ? areas.find(x => x.id === o.district || x.name.some(n => norm(n) === norm(o.district) || key(n) === key(o.district))) :
      (areas.filter(x => x.kind !== 'region').find(hit) || (regionWord && /tashk|toshk/.test(q) ? areas.find(x => x.id === 'UZ-TO') : null) || areas.filter(x => x.kind === 'region' && x.id !== 'UZ-TO').find(hit) || null);
    const okB = s => !brand || s.brand === brand || (brand === 'korzinka' && /^korzinka/.test(s.brand));
    const okA = s => !d || s.district === d.id || (distOf(s.district) || {}).parent === d.id;
    const ss = L.stores.filter(s => okB(s) && okA(s)).sort((a, b) => (b.verified - a.verified) || sname(a).localeCompare(sname(b)));
    return { brand, brandName: brand ? (BRANDS[brand] || BRANDS.other).name : null, district: d ? d.id : null, districtName: d ? dname(d) : null, total: ss.length, stores: ss.slice(0, o.limit || 5) };
  };
  N.locLoaded = () => !!(window.NARX_LOC && window.NARX_LOC.stores && window.NARX_LOC.stores.length);
  /* Home-page teaser; rendered again once js/stores-data.js has loaded (it loads after the page, not before). */
  N.locTeaserHtml = function () {
    const ok = N.locLoaded(), ls = N.locStats(), L = LOC();
    const tash = L.stores.filter(s => s.district === 'UZ-TK' || (distOf(s.district) || {}).parent === 'UZ-TK').length;
    const chips = Object.keys(ls.by).sort((x, y) => (x === 'other') - (y === 'other') || ls.by[y] - ls.by[x]).map(b => '<a class="loc-chip" href="#stores"><span aria-hidden="true" style="background:' + (BRANDS[b] || BRANDS.other).color + '"></span>' + esc(b === 'other' ? t('loc.other') : BRANDS[b].name) + ' <b>' + N.fmt(ls.by[b]) + '</b></a>').join('');
    return '<a class="bt-mapbg" href="#stores" tabindex="-1" aria-hidden="true">' + (ok ? N.locMini(560, 520) : '') + '</a><div class="bt-mt"><h3 class="fxh" id="stT">' + t('home.locT') + '</h3><p>' +
      (ok ? t('home.locSub', { n: N.fmt(ls.n), t: N.fmt(tash), v: N.fmt(ls.verified) }) : t('loc.loading')) + '</p>' + (chips ? '<div class="bt-chips">' + chips + '</div>' : '') + '<a class="btn" href="#stores">' + t('home.locCta') + '</a><p class="tiny">' + t('loc.sepNote') + '</p></div>';
  };
  N.locBrandName = s => brandName(s);
  N.locDistrictName = id => dname(distOf(id));
  N.locStats = () => { const s = LOC().stores, by = {}; s.forEach(x => { const b = BRANDS[x.brand] && x.brand !== 'other' ? x.brand : 'other'; by[b] = (by[b] || 0) + 1; }); return { n: s.length, verified: s.filter(x => x.verified).length, brands: Object.keys(by), by }; };
})();

;
/* js/cart.js */
/* NARX side cart. It is a view of the ACTIVE shopping list, the same S.baskets data the Smart Basket page,
   the assistant and account sync use; there is no second cart. Desktop: a panel from the right. Phones: a bottom sheet.
   All shopping-list changes go through the functions below, so every view stays in step. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, t = N.t;
  const MAXQ = 99;
  const C = N.cart = { isOpen: false, hl: null, undo: null };
  let undoTimer = 0, lastFocus = null, root = null, panel = null;
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = () => window.matchMedia && matchMedia('(max-width: 640px)').matches;
  const onBasketPage = () => /^#basket(?:$|-)/.test(location.hash || '');
  const touch = b => { if (b) b.updated = Date.now(); };

  /* ---------- shopping-list operations (one implementation for every view) ---------- */
  N.basketChanged = function (origin) {
    N.save(); N.badge(origin === 'add');
    if (C.isOpen) render();
    if (origin !== 'page' && onBasketPage() && N.routes.basket) N.routes.basket();
    if (N.sync && origin !== 'sync') N.sync.changed();
  };
  N.addToBasket = function (pid, q, o) {
    o = o || {};
    const p = N.P[pid]; if (!p) return false;
    const b = N.basket();
    let it = b.items.find(i => i.p === pid); // same product id = same brand, size and variant; different ones never merge
    const again = !!it;
    if (it) it.q = Math.min(MAXQ, it.q + (q || 1));
    else { it = { p: pid, q: Math.min(MAXQ, q || 1), at: Date.now() }; b.items.push(it); }
    if (o.store && N.ST[o.store]) it.s = o.store; // added from one store's row: that store's price is the one shown
    touch(b); C.hl = pid;
    N.basketChanged(o.origin === 'page' ? 'page' : 'add');
    announce(again ? t('cart.addedMore', { x: N.pname(p), q: it.q }) : t('cart.added', { x: N.pname(p) }));
    if (o.quiet) return true;
    if (o.origin === 'page' || onBasketPage()) { N.toast(t('c.added', { b: N.bname(b) }), 'ok'); return true; }
    confirmAnim(o.from, p, () => C.open({ from: o.from }));
    return true;
  };
  N.setQty = function (pid, q, origin) {
    const b = N.basket(), it = b.items.find(i => i.p === pid); if (!it) return;
    const v = Math.max(1, Math.min(MAXQ, Math.round(q) || 1)); if (v === it.q) return;
    it.q = v; touch(b); N.basketChanged(origin || 'cart');
  };
  N.setItemStore = function (pid, sid, origin) {
    const b = N.basket(), it = b.items.find(i => i.p === pid); if (!it) return;
    if (sid && N.ST[sid]) it.s = sid; else delete it.s;
    touch(b); N.basketChanged(origin || 'cart');
  };
  const keepUndo = u => { C.undo = u; clearTimeout(undoTimer); undoTimer = setTimeout(() => { C.undo = null; if (C.isOpen) render(); }, 12000); };
  N.removeItem = function (pid, origin) {
    const b = N.basket(), idx = b.items.findIndex(i => i.p === pid); if (idx < 0) return null;
    const item = b.items.splice(idx, 1)[0]; touch(b);
    keepUndo({ bid: b.id, rows: [{ item, idx }], label: t('c.removed', { x: N.P[pid] ? N.pname(N.P[pid]) : pid }) });
    N.basketChanged(origin || 'cart');
    return item;
  };
  N.clearBasket = function (origin) {
    const b = N.basket(); if (!b.items.length) return;
    keepUndo({ bid: b.id, rows: b.items.map((item, idx) => ({ item, idx })), label: t('cart.cleared') });
    b.items = []; touch(b); N.basketChanged(origin || 'cart');
  };
  N.undoRemove = function () {
    const u = C.undo; if (!u) return false;
    C.undo = null; clearTimeout(undoTimer);
    const b = S.baskets.find(x => x.id === u.bid); if (!b) return false;
    u.rows.forEach(({ item, idx }) => { const ex = b.items.find(i => i.p === item.p); if (ex) ex.q = Math.min(MAXQ, Math.max(ex.q, item.q)); else b.items.splice(Math.min(idx, b.items.length), 0, item); });
    touch(b); N.basketChanged('undo'); announce(t('cart.restored'));
    return true;
  };
  N.setActiveList = function (id, origin) {
    if (!S.baskets.some(b => b.id === id) || S.active === id) return;
    S.active = id; N.basketChanged(origin || 'cart'); announce(t('cart.listSwitched', { b: N.bname(N.basket()) }));
  };
  N.newList = function (name, origin) {
    const id = N.uid('b'); S.baskets.push({ id, name, items: [], updated: Date.now() }); S.active = id; N.basketChanged(origin || 'cart'); return id;
  };

  /* ---------- the price each cart line shows ---------- */
  // Current offers only (an ended promotion or an outdated observation is never a current price).
  // Default: the lowest current offer, with its retailer named. A store the shopper picked wins while it has a current price.
  N.cartLine = function (it) {
    const cur = N.offers(it.p, { district: S.opt.area || '' }).filter(x => x.fresh !== 'outdated').sort((a, b) => a.price - b.price || b.o.t - a.o.t);
    if (!cur.length) return { cur, x: null };
    let x = it.s ? cur.find(z => z.s.id === it.s) : null;
    const pinned = !!x, lost = !!it.s && !x;
    if (!x) x = cur[0];
    return { cur, x, pinned, lost };
  };
  N.cartSummary = function (items) {
    let total = 0, units = 0, missing = 0, oldest = Infinity, newest = 0, demo = 0;
    const stores = new Set(), rets = [];
    for (const it of items) {
      units += it.q;
      const l = N.cartLine(it); if (!l.x) { missing++; continue; }
      total += l.x.price * it.q; stores.add(l.x.s.id);
      const rn = N.rname(l.x.s.ret); if (!rets.includes(rn)) rets.push(rn);
      oldest = Math.min(oldest, l.x.o.t); newest = Math.max(newest, l.x.o.t);
      if (!l.x.o.real) demo++;
    }
    return { total, units, missing, priced: items.length - missing, products: items.length, stores: stores.size, rets, oldest: isFinite(oldest) ? oldest : null, newest: newest || null, demo };
  };

  /* ---------- markup ---------- */
  const X_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const BIN_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M9 7V4.8c0-.4.4-.8.8-.8h4.4c.4 0 .8.4.8.8V7M6.5 7l.9 12.2c.1.9.8 1.6 1.7 1.6h5.8c.9 0 1.6-.7 1.7-1.6L17.5 7"/></svg>';
  const CART_SVG = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9h18l-2.2 10.2a1.5 1.5 0 0 1-1.5 1.2H6.7a1.5 1.5 0 0 1-1.5-1.2z"/><path d="M8 9l3-5M16 9l-3-5"/></svg>';
  // an ordinary published price says its source in words; a label appears only when a price needs attention (ageing, estimated, demo)
  const ordinary = o => o.real && /^official/.test(o.src) && !/aging|outdated/.test(N.obsFresh(o));
  function lineHtml(it) {
    const p = N.P[it.p], l = N.cartLine(it), name = N.pname(p), hl = C.hl === p.id, many = l.cur.length > 1;
    let src;
    if (l.x) {
      const why = l.pinned ? t('cart.yourPick') : many ? t('cart.lowestOf', { n: l.cur.length }) : t('cart.onlyOffer');
      src = '<div class="ci-src"><span class="ci-store rm" style="--c:' + N.rcol(l.x.s.r) + '"><b>' + esc(N.rname(l.x.s.ret)) + '</b></span><b class="ci-p num' + (many && l.x.price === l.cur[0].price ? ' low' : '') + '">' + N.fmt(l.x.price) + '</b></div>' +
        '<p class="ci-br">' + esc(N.branch(l.x.s)) + '</p>' + (ordinary(l.x.o) ? '' : '<p class="chips">' + N.statusChip(l.x.o) + N.freshChip(l.x.o.t, l.x.o) + '</p>') +
        '<p class="ci-why' + (many && !l.pinned ? ' sr' : '') + '">' + esc(why) + '</p>' + (l.lost ? '<p class="ci-warn">' + esc(t('cart.lost')) + '</p>' : '') +
        (many ? '<label class="ci-pick"><span class="sr">' + esc(t('cart.srcLabel', { x: name })) + '</span><select data-src="' + esc(p.id) + '" data-k="src:' + esc(p.id) + '"><option value="">' + esc(t('cart.srcAuto')) + '</option>' +
          l.cur.map(z => '<option value="' + esc(z.s.id) + '"' + (l.pinned && z.s.id === l.x.s.id ? ' selected' : '') + '>' + esc(N.rname(z.s.ret) + ' · ' + N.branch(z.s) + ' — ' + N.uzs(z.price)) + '</option>').join('') + '</select></label>' : '');
    } else src = '<p class="ci-na">' + esc(t('cart.unavailable')) + '</p><p class="ci-br">' + esc(t('cart.unavailD')) + '</p>';
    return '<li class="ci' + (hl ? ' hl' : '') + '" data-line="' + esc(p.id) + '">' +
      '<a class="ci-img bk-i" href="#p-' + esc(p.id) + '" tabindex="-1" aria-hidden="true">' + N.pic(p) + '</a>' +
      '<div class="ci-main">' + (hl ? '<span class="ci-new">' + esc(t('cart.justAdded')) + '</span>' : '') + '<a class="ci-name" href="#p-' + esc(p.id) + '">' + esc(N.cardName(p)) + '</a><span class="ci-meta">' + esc(N.pack(p)) + '</span>' + src + '</div>' +
      '<button type="button" class="ci-rm" data-rm-line="' + esc(p.id) + '" data-k="rm:' + esc(p.id) + '" aria-label="' + esc(t('cart.remove', { x: name })) + '" title="' + esc(t('bk.remove')) + '">' + BIN_SVG + '</button>' +
      '<div class="ci-foot"><span class="ci-qty" role="group" aria-label="' + esc(t('bk.qty', { p: name })) + '"><button type="button" data-dec-line="' + esc(p.id) + '" data-k="dec:' + esc(p.id) + '" aria-label="' + esc(t('bk.dec') + ': ' + name) + '"' + (it.q <= 1 ? ' disabled' : '') + '>−</button>' +
      '<output class="num" aria-live="polite">' + it.q + '</output><button type="button" data-inc-line="' + esc(p.id) + '" data-k="inc:' + esc(p.id) + '" aria-label="' + esc(t('bk.inc') + ': ' + name) + '"' + (it.q >= MAXQ ? ' disabled' : '') + '>+</button></span>' +
      '<span class="ci-sub"><span class="sr">' + esc(t('cart.subtotal')) + '</span><b class="num">' + (l.x ? N.fmt(l.x.price * it.q) : '—') + '</b>' + (l.x ? '<small class="num">' + (it.q > 1 ? it.q + ' × ' + N.fmt(l.x.price) : t('cur')) + '</small>' : '') + '</span></div></li>';
  }
  const syncLine = () => { const st = N.sync ? N.sync.state : 'local'; return '<span class="cart-sync ' + st + '" data-sync>' + esc(t({ on: 'sync.on', busy: 'sync.busy', err: 'sync.err' }[st] || 'sync.local')) + '</span>'; };
  function bodyHtml() {
    const b = N.basket(), items = N.basketItems(), sm = N.cartSummary(items);
    const head = '<div class="cart-h"><div class="cart-grab" aria-hidden="true"></div><div class="cart-ht"><h2 id="cartT" tabindex="-1">' + esc(t('cart.title')) + '</h2>' +
      '<p class="tiny muted">' + (items.length ? esc(t('cart.sub', { p: N.pl(sm.products, 'cart.wProd'), u: N.pl(sm.units, 'cart.wUnit') })) : esc(t('cart.empty'))) + '</p></div>' +
      '<button type="button" class="cart-x" data-cart-close data-k="close" aria-label="' + esc(t('cart.close')) + '">' + X_SVG + '</button></div>' +
      '<div class="cart-lists"><label class="sr" for="cartList">' + esc(t('cart.list')) + '</label><select id="cartList" data-k="list">' + S.baskets.map(x => '<option value="' + esc(x.id) + '"' + (x.id === b.id ? ' selected' : '') + '>' + esc(N.bname(x)) + ' (' + x.items.length + ')</option>').join('') + '</select>' +
      '<button type="button" class="btn sm ghost" id="cartNew" data-k="new">' + esc(t('cart.newList')) + '</button></div>';
    const undo = C.undo ? '<div class="cart-undo" role="status"><span>' + esc(C.undo.label) + '</span><button type="button" class="lnk" id="cartUndo" data-k="undo">' + esc(t('cart.undo')) + '</button></div>' : '';
    let main;
    if (!items.length) {
      main = '<div class="cart-empty">' + (N.basketArt ? N.basketArt() : CART_SVG) + '<h3>' + esc(t('cart.empty')) + '</h3><p class="small muted">' + esc(t('cart.emptyD', { b: N.bname(b) })) + '</p>' +
        '<div class="row" style="justify-content:center;gap:8px"><a class="btn sm pri" href="#products" data-k="browse">' + esc(t('cart.browse')) + '</a>' + (N.realExampleBasket && N.realExampleBasket().length ? '<button type="button" class="btn sm" id="cartExample" data-k="ex">' + esc(t('bk.loadReal')) + '</button>' : '') + '</div></div>';
    } else {
      const ordered = items.slice();
      main = '<ul class="cart-items" aria-label="' + esc(N.bname(b)) + '">' + ordered.map(lineHtml).join('') + '</ul>' +
        '<div class="cart-tools"><button type="button" class="lnk danger" id="cartClear" data-k="clear">' + esc(t('cart.clear')) + '</button>' + syncLine() + '</div>';
    }
    const fr = sm.oldest ? (N.date(sm.oldest) === N.date(sm.newest) ? N.date(sm.oldest) : N.date(sm.oldest) + ' – ' + N.date(sm.newest)) : '—';
    const foot = '<div class="cart-f' + (items.length ? ' nite' : '') + '">' + (items.length ? '<dl class="cart-sum">' +
      (sm.missing ? '<div class="warn"><dt>' + esc(t('cart.missing')) + '</dt><dd><b class="num">' + sm.missing + '</b> <span>' + esc(t('cart.missingNote')) + '</span></dd></div>' : '') +
      '<div class="tot"><dt>' + esc(t('cart.total')) + '</dt><dd class="num">' + (sm.priced ? N.fmt(sm.total) + ' <small>' + t('cur') + '</small>' : '—') + '</dd></div></dl>' +
      (sm.priced ? '<p class="cart-note">' + esc(sm.stores > 1 ? t('cart.totalMulti', { n: sm.stores, r: sm.rets.join(', ') }) : t('cart.totalOne', { r: sm.rets[0] || '' })) + (sm.demo ? ' ' + esc(t('cart.demoN', { n: sm.demo })) : '') + (S.opt.area ? ' ' + esc(t('cart.areaN', { d: N.dn(S.opt.area) })) : '') + ' ' + esc(t('cart.fresh') + ' ' + fr) + '.</p>' : '') : '') +
      '<div class="cart-acts">' + (items.length ? '<a class="btn lime" href="#basket" id="cartCompare" data-k="cmp">' + esc(t('cart.compare')) + '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>' : '') +
      '<button type="button" class="btn' + (items.length ? '' : ' ghost') + '" data-cart-close data-k="cont">' + esc(t('cart.continue')) + '</button></div></div>';
    return head + '<div class="cart-b" id="cartB">' + undo + main + '</div>' + foot;
  }

  /* ---------- render, open, close ---------- */
  function ensure() {
    if (root) return;
    root = document.createElement('div'); root.className = 'cart-root'; root.hidden = true;
    root.innerHTML = '<div class="cart-scrim" data-cart-close></div><aside class="cart" id="cart" role="dialog" aria-modal="true" aria-labelledby="cartT" tabindex="-1"></aside><div class="sr" id="cartLive" aria-live="polite"></div>';
    document.body.appendChild(root);
    panel = root.querySelector('.cart');
    wire();
  }
  let liveTimer = 0;
  function announce(msg) { ensure(); const l = document.getElementById('cartLive'); clearTimeout(liveTimer); l.textContent = ''; liveTimer = setTimeout(() => { l.textContent = msg; }, 60); }
  function render() {
    if (!panel) return;
    const ae = document.activeElement, key = ae && panel.contains(ae) ? ae.getAttribute('data-k') || (ae.id === 'cartT' ? 'title' : null) : null;
    const body = panel.querySelector('.cart-b'), top = body ? body.scrollTop : 0;
    panel.innerHTML = bodyHtml();
    const nb = panel.querySelector('.cart-b'); if (nb) nb.scrollTop = top;
    if (key) { const f = key === 'title' ? panel.querySelector('#cartT') : panel.querySelector('[data-k="' + CSS.escape(key) + '"]'); if (f && !f.disabled) f.focus({ preventScroll: true }); else panel.querySelector('#cartT').focus({ preventScroll: true }); }
  }
  C.render = render;
  C.open = function (o) {
    o = o || {};
    ensure();
    if (!C.isOpen) lastFocus = o.from && document.contains(o.from) ? o.from : document.activeElement;
    render();
    if (!C.isOpen) {
      C.isOpen = true; root.hidden = false; root.classList.toggle('sheet', phone());
      document.documentElement.classList.add('cart-open');
      void root.offsetWidth; root.classList.add('on');
      const btn = document.getElementById('cartBtn'); if (btn) btn.setAttribute('aria-expanded', 'true');
    }
    const hl = C.hl && panel.querySelector('[data-line="' + CSS.escape(C.hl) + '"]');
    if (hl) setTimeout(() => hl.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }), 120);
    setTimeout(() => { const h = panel.querySelector('#cartT'); if (h && C.isOpen && !panel.contains(document.activeElement)) h.focus({ preventScroll: true }); }, 40);
    setTimeout(() => { C.hl = null; const e = panel.querySelector('.ci.hl'); if (e) e.classList.remove('hl'); }, 2400);
  };
  C.close = function (o) {
    o = o || {};
    if (!C.isOpen) return;
    C.isOpen = false; root.classList.remove('on'); panel.style.transform = '';
    document.documentElement.classList.remove('cart-open');
    const btn = document.getElementById('cartBtn'); if (btn) btn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!C.isOpen) root.hidden = true; }, reduceMotion() ? 0 : 260);
    if (!o.noFocus) { const f = lastFocus && document.contains(lastFocus) && lastFocus.offsetParent !== null ? lastFocus : document.getElementById('cartBtn'); if (f && f.focus) f.focus({ preventScroll: true }); }
    lastFocus = null;
  };
  C.toggle = o => (C.isOpen ? C.close() : C.open(o));

  function wire() {
    root.addEventListener('click', e => {
      const tg = e.target;
      if (tg.closest('[data-cart-close]')) { e.preventDefault(); C.close(); return; }
      const inc = tg.closest('[data-inc-line]'); if (inc) { const it = N.basket().items.find(i => i.p === inc.dataset.incLine); if (it) N.setQty(it.p, it.q + 1); return; }
      const dec = tg.closest('[data-dec-line]'); if (dec) { const it = N.basket().items.find(i => i.p === dec.dataset.decLine); if (it) N.setQty(it.p, it.q - 1); return; }
      const rm = tg.closest('[data-rm-line]'); if (rm) {
        const li = rm.closest('.ci'), pid = rm.dataset.rmLine;
        const go = () => { N.removeItem(pid); const u = panel.querySelector('#cartUndo'); if (u) u.focus({ preventScroll: true }); };
        if (li && !reduceMotion()) { li.classList.add('out'); setTimeout(go, 180); } else go();
        return;
      }
      if (tg.closest('#cartUndo')) { N.undoRemove(); const h = panel.querySelector('#cartT'); if (h) h.focus({ preventScroll: true }); return; }
      if (tg.closest('#cartClear')) {
        const b = N.basket();
        N.confirm({ title: t('cart.clearT', { b: N.bname(b) }), body: t('cart.clearD', { n: b.items.length }), ok: t('cart.clear'), danger: true }).then(ok => {
          if (ok) N.clearBasket();
          setTimeout(() => { if (!C.isOpen) return; const f = panel.querySelector('#cartUndo') || panel.querySelector('#cartT'); if (f) f.focus({ preventScroll: true }); }, 0);
        });
        return;
      }
      if (tg.closest('#cartNew')) { N.nameDialog(t('dlg.newT'), t('bk.listN', { n: S.baskets.length + 1 }), name => { N.newList(name); setTimeout(() => { const s = panel.querySelector('#cartList'); if (s) s.focus(); }, 0); }); return; }
      if (tg.closest('#cartExample')) { const list = N.realExampleBasket(); const b = N.basket(); list.forEach(([p, q]) => { if (!b.items.some(i => i.p === p)) b.items.push({ p, q, at: Date.now() }); }); touch(b); N.basketChanged('cart'); return; }
      if (tg.closest('#cartCompare')) { e.preventDefault(); C.close({ noFocus: true }); if (onBasketPage()) { const el = document.getElementById('bcT'); if (el) el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' }); } else location.hash = 'basket'; return; }
      const a = tg.closest('a[href^="#"]'); if (a) C.close({ noFocus: true }); // a product link or "Browse products": go there with the cart closed
    });
    root.addEventListener('change', e => {
      if (e.target.id === 'cartList') N.setActiveList(e.target.value);
      else if (e.target.dataset.src != null) N.setItemStore(e.target.dataset.src, e.target.value);
    });
    // phones: drag the sheet down by its header to dismiss it
    let y0 = null, dy = 0;
    root.addEventListener('touchstart', e => { if (!root.classList.contains('sheet') || !e.target.closest('.cart-h')) return; y0 = e.touches[0].clientY; dy = 0; panel.style.transition = 'none'; }, { passive: true });
    root.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); panel.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    root.addEventListener('touchend', () => { if (y0 == null) return; y0 = null; panel.style.transition = ''; if (dy > 90) C.close(); else panel.style.transform = ''; });
  }
  // Escape closes the cart (a confirmation dialog opened from the cart closes first); Tab stays inside while it is open.
  window.addEventListener('keydown', e => {
    if (!C.isOpen) return;
    const m = document.getElementById('modal'); if (m && !m.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); C.close(); return; }
    if (e.key === '/') { e.stopPropagation(); return; } // the search shortcut would jump behind the open cart
    if (e.key === 'Tab') {
      const f = Array.from(panel.querySelectorAll('a[href]:not([tabindex="-1"]),button:not([disabled]),select,input')).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (!panel.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, true);
  window.addEventListener('hashchange', () => { if (C.isOpen) C.close({ noFocus: true }); });
  window.addEventListener('resize', () => { if (C.isOpen && root) root.classList.toggle('sheet', phone()); });

  /* ---------- "added" feedback: desktop flies the product to the cart icon; phones pulse the button ---------- */
  function target() {
    const b = document.getElementById('cartBtn');
    if (b && b.offsetParent !== null) return b;
    const tb = document.getElementById('bCount2'); return tb && tb.parentElement && tb.parentElement.offsetParent !== null ? tb.parentElement : null;
  }
  function confirmAnim(from, p, done) {
    const tgt = target();
    if (reduceMotion() || !from || !from.getBoundingClientRect || !document.contains(from) || !tgt) { done(); return; }
    const a = from.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > innerHeight) { done(); return; }
    if (phone()) { // a short check-mark pop on the button, the badge bumps, then the sheet slides up
      from.classList.remove('add-pop'); void from.offsetWidth; from.classList.add('add-pop');
      setTimeout(() => { from.classList.remove('add-pop'); done(); }, 380);
      return;
    }
    const b = tgt.getBoundingClientRect();
    const el = document.createElement('div'); el.className = 'cart-fly'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = N.icon ? N.icon(p, 40) : '';
    el.style.left = (a.left + a.width / 2 - 24) + 'px'; el.style.top = (a.top + a.height / 2 - 24) + 'px';
    document.body.appendChild(el);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    if (!el.animate) { el.remove(); done(); return; }
    const anim = el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx * 0.55 + 'px,' + (dy * 0.55 - 70) + 'px) scale(.8)', opacity: 1, offset: 0.55 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.28)', opacity: 0.3 }
    ], { duration: 520, easing: 'cubic-bezier(.45,0,.25,1)' });
    let fin = false; const end = () => { if (fin) return; fin = true; el.remove(); N.badge(true); done(); };
    anim.onfinish = end; setTimeout(end, 800);
  }

  /* ---------- header badge + button ---------- */
  N.badge = function (bump) {
    const n = N.basketItems().reduce((a, i) => a + i.q, 0);
    ['bCount', 'bCount2'].forEach(id => { const e = document.getElementById(id); if (e) { e.textContent = n; e.hidden = !n; if (bump) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } } });
    const btn = document.getElementById('cartBtn'); if (btn) btn.setAttribute('aria-label', n ? t('cart.open', { n }) : t('cart.openEmpty'));
  };
  document.addEventListener('click', e => { const b = e.target.closest('#cartBtn'); if (b) { e.preventDefault(); C.toggle({ from: b }); } });
  ensure();
})();

;
/* js/sync.js */
/* Shopping-list sync.
   Without sign-in: lists live only in this browser (localStorage), as before.
   When NARX runs on claude.ai for a signed-in viewer, the artifact platform offers a private per-person store
   (the `db` capability, path data/users/<viewer id>/…, unreadable by anyone else, the owner included).
   On first contact the browser's lists and the account's lists are merged: lists are matched by id, products by product id,
   and a product on both sides keeps the larger quantity, so nothing is lost and nothing is doubled. After that every change
   is written to the account, and changes made on another device arrive live. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, t = N.t;
  const SY = N.sync = { state: 'local', changed: () => { } };
  if (!S.deviceId) { S.deviceId = N.uid('d'); N.save(); }
  let ref = null, ready = false, writing = false, again = false, timer = 0, lastSig = '', tomb = [];
  const KEYS = { local: 'sync.local', on: 'sync.on', busy: 'sync.busy', err: 'sync.err' }, DESC = { local: 'sync.offD', on: 'sync.onD', busy: 'sync.onD', err: 'sync.errD' };

  function set(st) {
    SY.state = st;
    document.querySelectorAll('[data-sync]').forEach(e => { e.textContent = t(KEYS[st]); e.className = e.className.replace(/\b(local|on|busy|err)\b/g, '').trim() + ' ' + st; });
    document.querySelectorAll('[data-sync-d]').forEach(e => { e.textContent = t(DESC[st]); });
  }
  SY.label = () => t(KEYS[SY.state]);
  SY.desc = () => t(DESC[SY.state]);

  // only plain, bounded values leave the page (the stored body must be plain JSON)
  const str = (v, n) => (typeof v === 'string' && v.length <= n ? v : null);
  function clean(b) {
    const o = { id: String(b.id).slice(0, 60), name: b.name == null ? null : String(b.name).slice(0, 40), updated: +b.updated || 0, items: [] };
    if (b.def === 'mine') o.def = 'mine';
    const seen = new Set();
    (Array.isArray(b.items) ? b.items : []).forEach(i => {
      const p = i && str(i.p, 120); if (!p || seen.has(p) || o.items.length >= 300) return; seen.add(p);
      const it = { p, q: Math.max(1, Math.min(99, Math.round(+i.q) || 1)) };
      const s = str(i.s, 120); if (s) it.s = s; if (+i.at) it.at = +i.at;
      o.items.push(it);
    });
    return o;
  }
  const sig = lists => JSON.stringify(lists.map(clean));
  function merge(local, remote) {
    const gone = new Set(tomb), out = new Map();
    remote.filter(b => b && b.id != null && !gone.has(String(b.id))).forEach(b => out.set(String(b.id), clean(b)));
    local.filter(b => !gone.has(String(b.id))).forEach(b => {
      const l = clean(b), r = out.get(l.id);
      if (!r) { out.set(l.id, l); return; }
      const newer = l.updated >= r.updated ? l : r, older = newer === l ? r : l, items = newer.items.map(i => Object.assign({}, i));
      older.items.forEach(i => { const ex = items.find(x => x.p === i.p); if (ex) ex.q = Math.max(ex.q, i.q); else items.push(Object.assign({}, i)); });
      out.set(l.id, Object.assign({}, newer, { items, updated: Math.max(l.updated, r.updated) }));
    });
    let lists = Array.from(out.values());
    // an untouched empty starter list on this browser is not worth keeping next to the account's own lists
    if (lists.length > 1) lists = lists.filter(b => !(b.def === 'mine' && !b.items.length && !b.name && lists.some(x => x !== b && x.items.length)));
    return lists;
  }
  function adopt(lists) {
    S.baskets = lists.length ? lists : [{ id: 'b1', name: null, def: 'mine', items: [] }];
    if (!S.baskets.some(b => b.id === S.active)) S.active = S.baskets[0].id;
  }
  const body = () => ({ v: 1, device: S.deviceId, at: Date.now(), lists: S.baskets.map(clean), deleted: tomb.slice(-60) });

  async function push(retry) {
    if (!ready || !ref) return;
    if (writing) { again = true; return; }
    tomb = Array.from(new Set(tomb.concat(S.deletedLists || []))).slice(-60);
    const b = body(), s = JSON.stringify([b.lists, b.deleted]);
    if (s === lastSig) { set('on'); return; }
    writing = true; set('busy');
    try { await ref.set(b); lastSig = s; set('on'); }
    catch (e) {
      writing = false;
      // a viewer who may only look (a public link, view-only sharing) has no private store to write: stay on browser storage, quietly
      if (e && (e.code === 'invalid_argument' || e.code === 'not_granted' || e.code === 'capability_disabled' || e.code === 'revoked')) { ready = false; ref = null; set('local'); return; }
      if (!retry && e && (e.code === 'unavailable' || !e.code)) { setTimeout(() => push(true), 800 + Math.random() * 1200); return; }
      set('err'); return;
    }
    writing = false;
    if (again) { again = false; push(); }
  }
  SY.erase = async function () { if (!ref) return; ready = false; clearTimeout(timer); try { await ref.delete(); } catch (e) { } }; // "delete my data" removes the account copy too
  SY.changed = function () { if (!ready) return; clearTimeout(timer); timer = setTimeout(() => { timer = 0; push(); }, 700); };

  function first(snap) {
    const d = snap.exists ? snap.data() : null;
    const remote = d && Array.isArray(d.lists) ? d.lists : [];
    tomb = Array.from(new Set([].concat(d && Array.isArray(d.deleted) ? d.deleted : [], S.deletedLists || []).map(String))).slice(-60);
    const before = sig(S.baskets), hadLocal = S.baskets.some(b => b.items.length), hadRemote = remote.some(b => b && Array.isArray(b.items) && b.items.length);
    adopt(merge(S.baskets, remote));
    lastSig = d ? JSON.stringify([remote.map(clean), (d.deleted || []).map(String).slice(-60)]) : '';
    ready = true;
    if (sig(S.baskets) !== before) N.basketChanged('sync');
    if (hadLocal && hadRemote && sig(S.baskets) !== sig(remote)) N.toast(t('sync.merged'), 'ok');
    push();
  }
  function later(snap) {
    if (!snap.exists || (snap.metadata && snap.metadata.hasPendingWrites)) return;
    const d = snap.data(); if (!d || d.device === S.deviceId || !Array.isArray(d.lists)) return;
    const s = JSON.stringify([d.lists.map(clean), (Array.isArray(d.deleted) ? d.deleted : []).map(String).slice(-60)]);
    if (s === lastSig) return;
    tomb = Array.from(new Set(tomb.concat((d.deleted || []).map(String)))).slice(-60);
    const dirty = writing || !!timer;
    adopt(dirty ? merge(S.baskets, d.lists) : merge([], d.lists)); // another device changed the lists: take its version (merged if we have unsaved changes)
    lastSig = s;
    N.basketChanged('sync');
    if (dirty) SY.changed(); else set('on');
  }

  async function start() {
    const cl = window.claude;
    if (!cl || typeof cl.use !== 'function') return; // opened outside claude.ai: browser storage only
    let db = null, user = null;
    try { [db, user] = await Promise.all([cl.use('db'), cl.use('user')]); } catch (e) { return; }
    if (!db || !user) return;
    let id = null; try { id = await user.id(); } catch (e) { id = null; }
    if (!id) return; // not signed in, or no private store for this viewer
    try { ref = db.collection('data/users/' + id).doc('narx-lists'); } catch (e) { return; }
    set('busy');
    const to = setTimeout(() => { if (!ready) set('err'); }, 10000);
    ref.onSnapshot(snap => {
      if (!ready) { if (snap.metadata && snap.metadata.fromCache) return; clearTimeout(to); first(snap); return; }
      later(snap);
    }, () => { clearTimeout(to); set('err'); });
  }
  // the platform answers after the page's first run; nothing waits on it
  setTimeout(start, 0);
})();

;
/* js/collect.js */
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
    const rows = ST.rows.map(r => ({ n: r[L], p: r[6], u: unit(r[4]), d: Math.round((r[6] - r[5]) / r[5] * 1000) / 10 })).sort((a, b) => b.d - a.d), top = Math.max.apply(null, rows.map(r => Math.abs(r.d)).concat([1]));
    const pc = d => (d > 0 ? '+' : d < 0 ? '−' : '') + String(Math.abs(d)).replace('.', S.lang === 'en' ? '.' : ',') + '%', say = l => l.map(r => '<b>' + esc(r.n) + ' ' + pc(r.d) + '</b>').join(', ');
    return '<section class="st-av" aria-labelledby="statT"><div class="sh"><h2 id="statT">' + t('stx.title', { m: esc(month(ST.month)) }) + '</h2><p>' + t('stx.lead') + '</p></div>' +
      '<p class="st-say">' + t('stx2.up', { x: say(rows.slice(0, 3)) }) + '. ' + t('stx2.down', { x: say(rows.slice(-3).reverse()) }) + '.</p>' +
      '<table class="st-avg"><thead><tr><th>' + t('sb.item') + '</th><th>' + esc(month(ST.month)) + '</th><th>' + t('stx.change') + '</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r.n) + '</th><td><b class="num">' + N.fmt(Math.round(r.p)) + '</b> <small>' + t('cur') + ' ' + r.u + '</small></td><td class="' + (r.d > 0 ? 'up' : 'dn') + '" style="--v:' + (Math.abs(r.d) / top).toFixed(3) + '"><i aria-hidden="true"></i><span class="num">' + pc(r.d) + '</span></td></tr>').join('') +
      '</tbody></table><p class="st-src">' + t('stx.src', { s: t('stx.agency'), d: N.isoDate ? esc(N.isoDate(ST.updated)) : esc(ST.updated) }) + ' <a href="' + esc(ST.url) + '" target="_blank" rel="noopener">siat.stat.uz</a></p></section>' +
      '<section class="st-bz" aria-labelledby="bzNoteT"><h2 id="bzNoteT">' + t('stx.bzT') + '</h2><div><p>' + t('stx.bzD') + '</p><p><a class="btn" href="#collect">' + t('sb.toCollect') + '</a></p></div></section>';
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
      body = '<section class="st-bz"><h2>' + t('sb.emptyT') + '</h2><div><p>' + t('sb.emptyD') + '</p><p><a class="btn pri" href="#collect">' + t('sb.toCollect') + '</a></p></div></section>';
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
    N.view(`<div class="wrap page-head">${N.crumbs([['', t('sb.title')]])}<h1>${t('sb.title')}</h1><p class="lst-sub">${t('sb.lead', { n: SP.items.length })}</p></div>
<div class="wrap st">${body}
${stores.length ? '' : N.statHtml()}
<section class="st-all" aria-labelledby="stList"><div class="sh"><h2 id="stList">${t('sb.listT', { n: SP.items.length })}</h2><p>${t('sb.listD')}</p></div>
<div class="st-g3">${groups.map(g => '<div><h3 class="fxh">' + esc(tx(g.name)) + '</h3><ul>' + SP.items.filter(it => it.g === g.id).map(it => '<li><b>' + esc(tx(it.name)) + '</b><span>' + esc(tx(it.spec)) + '</span>' + (it.rule === 'brand' ? '<span class="chip plain">' + t('cl.ruleBrand') + '</span>' : '') + '</li>').join('') + '</ul></div>').join('')}</div>
</section>
${stores.length ? N.statHtml() : ''}
<p class="st-src"><a href="#collect">${t('sb.teamLink')}</a></p>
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
    L3.forEach(l => { S.lang = l; pids.forEach(id => { const p = N.P[id]; (names[id] = names[id] || []).push(N.cardName(p).replace(/\u2060/g, '').replace(/\u00a0/g, ' ')); (packs[id] = packs[id] || []).push(N.pack(p)); }); });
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
.cl-gh{margin:18px 0 6px;color:var(--muted);text-transform:none}.cl-items,.cl-hist{list-style:none;margin:0;padding:0;display:grid;gap:8px}.cl-item{border:1px solid var(--line);border-radius:14px;background:var(--surface)}.cl-item.done{border-color:var(--green)}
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

;
/* js/launch.js */
/* Launch basics: Terms of use, Privacy, Feedback pages; the Uzbek Cyrillic script option; the admin demo-data switch. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, t = N.t, R = N.routes;
  const EMAIL = 'abduhakimhakimov5@gmail.com';
  const UPDATED = Date.UTC(2026, 11, 11);

  /* ---------- legal pages ---------- */
  function legal(kind) {
    const mail = x => esc(x).replace(/\{email\}/g, '<a href="mailto:' + EMAIL + '">' + EMAIL + '</a>'), pub = !/claude/.test(location.hostname); // the paragraph about claude.ai is only true there
    const parts = t(kind === 'terms' ? 'lg.termsS' : 'lg.privS').split('\n\n').map(b => b.split('\n')).filter(([h]) => !(pub && /claude\.ai/.test(h)))
      .map(([h, ...p]) => [esc(h), p.map(x => (x.startsWith('• ') ? '<li>' + mail(x.slice(2)) + '</li>' : '<p>' + mail(x) + '</p>')).join('').replace(/(<li>.*?<\/li>)+/g, m => '<ul class="mt-l">' + m + '</ul>')]);
    const title = t(kind === 'terms' ? 'lg.termsT' : 'lg.privT');
    N.docPage('<div class="wrap page-head">' + N.crumbs([['', title]]) + '<h1 style="max-width:22ch">' + title + '</h1><p class="lst-sub">' + t('lg.updated', { d: N.date(UPDATED) }) + '. ' + t('lg.review') + '</p></div>', parts,
      '<p class="lg-n"><a href="#' + (kind === 'terms' ? 'privacy' : 'terms') + '">' + t(kind === 'terms' ? 'lg.privT' : 'lg.termsT') + '</a> <a href="#methodology">' + t('foot.data') + '</a></p>');
  }
  R.terms = () => legal('terms');
  R.privacy = () => legal('privacy');

  /* ---------- feedback (no server yet: the message goes from the visitor's own email app) ---------- */
  let lastPage = '#home';
  window.addEventListener('hashchange', e => { const from = (e.oldURL.split('#')[1] || 'home'); if (!/^feedback/.test(from)) lastPage = '#' + from; });
  R.feedback = function () {
    const kinds = ['bug', 'price', 'idea', 'other'];
    N.view(`<div class="wrap letter fb"><div class="lt-l"><header class="page-head">${N.crumbs([['', t('nav.feedback')]])}<h1>${t('fb.title')}</h1><p class="lst-sub">${t('fb.lead')}</p></header><p class="lt-n">${t('fb.how', { e: '<a href="mailto:' + EMAIL + '">' + EMAIL.replace('@', '@<wbr>') + '</a>' })}</p></div>
<form id="fbF" class="rcp lt-p stack-m" data-nosnow style="--c:#0F3D2E" novalidate>
<label class="fld"><span>${t('fb.kind')}</span><select id="fbK">${kinds.map(k => '<option value="' + k + '">' + t('fb.k.' + k) + '</option>').join('')}</select></label>
<label class="fld"><span>${t('fb.msg')}</span><textarea id="fbM" maxlength="2000" placeholder="${esc(t('fb.msgPh'))}" required></textarea></label>
<label class="fld"><span>${t('fb.page')}</span><input id="fbP" type="text" value="${esc(lastPage)}" maxlength="120"></label>
<label class="fld"><span>${t('fb.contact')} <span class="tiny muted">(${t('cl.optional')})</span></span><input id="fbC" type="text" maxlength="80" autocomplete="email" placeholder="${esc(t('fb.contactPh'))}"></label>
<p class="err" id="fbE" role="alert" style="color:var(--bad);font-weight:600"></p>
<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" type="submit">${t('fb.send')}</button><button class="btn" type="button" id="fbCopy">${t('fb.copy')}</button></div></form></div>`);
    const f = document.getElementById('fbF'), m = document.getElementById('fbM');
    const text = () => t('fb.k.' + document.getElementById('fbK').value) + '\n\n' + m.value.trim() + '\n\n' + t('fb.page') + ': ' + document.getElementById('fbP').value + '\n' + t('fb.contact') + ': ' + (document.getElementById('fbC').value || '—') + '\nNARX · ' + S.lang + ' · ' + navigator.userAgent.slice(0, 120);
    const ok = () => { if (!m.value.trim()) { document.getElementById('fbE').textContent = t('fb.eEmpty'); m.focus(); return false; } document.getElementById('fbE').textContent = ''; return true; };
    f.addEventListener('submit', e => { e.preventDefault(); if (!ok()) return; location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('NARX: ' + t('fb.k.' + document.getElementById('fbK').value)) + '&body=' + encodeURIComponent(text()); N.toast(t('fb.opened'), 'ok'); });
    document.getElementById('fbCopy').addEventListener('click', () => { if (ok()) N.copy(text(), t('fb.copied', { e: EMAIL })); });
  };

  /* ---------- Uzbek in Cyrillic script: the Uzbek interface, transliterated on screen ---------- */
  // Brand and store names, numbers, links and e-mail addresses stay as they are.
  const KEEP = new Set(['korzinka', 'makro', 'havas', 'baraka', 'market', 'magnit', 'tashkent', 'city', 'mahalla', 'go', 'coca-cola', 'claude.ai', 'claude', 'openstreetmap', 'github', 'telegram', 'uzs', 'csv', 'json', 'pdf', 'ai', 'faq']);
  let brands = null, phrases = null;
  // One-word brands, and the longer words of brands like "Ahmad Tea"; short words ("365 kun", "Altin Dan") are kept only inside the whole name
  const brandSet = () => {
    if (!brands) {
      brands = new Set(); const multi = new Set();
      N.products.forEach(p => { if (!p.brand) return; const w = String(p.brand).toLowerCase().split(/\s+/); if (w.length === 1) brands.add(w[0]); else { multi.add(p.brand); w.forEach(x => { if (x.length > 4) brands.add(x); }); } });
      ['salom', 'family', 'rich', 'mega', 'today', 'saber'].forEach(w => brands.delete(w));
      phrases = multi.size ? new RegExp('(' + Array.from(multi).sort((a, b) => b.length - a.length).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-z])', 'i') : null;
    }
    return brands;
  };
  const MAP = [["o‘", 'ў'], ["o'", 'ў'], ['oʻ', 'ў'], ['o`', 'ў'], ["g‘", 'ғ'], ["g'", 'ғ'], ['gʻ', 'ғ'], ['g`', 'ғ'], ['sh', 'ш'], ['ch', 'ч'], ['yo', 'ё'], ['yu', 'ю'], ['ya', 'я'], ['ye', 'е'],
    ['a', 'а'], ['b', 'б'], ['d', 'д'], ['e', 'е'], ['f', 'ф'], ['g', 'г'], ['h', 'ҳ'], ['i', 'и'], ['j', 'ж'], ['k', 'к'], ['l', 'л'], ['m', 'м'], ['n', 'н'], ['o', 'о'], ['p', 'п'], ['q', 'қ'], ['r', 'р'], ['s', 'с'], ['t', 'т'], ['u', 'у'], ['v', 'в'], ['x', 'х'], ['y', 'й'], ['z', 'з'], ['ʼ', 'ъ'], ['’', 'ъ'], ['c', 'с'], ['w', 'в']];
  function word(w) {
    const lw = w.toLowerCase();
    if (!/[a-z]/i.test(w) || KEEP.has(lw) || brandSet().has(lw) || /^[A-Z0-9]{2,4}$/.test(w) || /[@/]|\.(uz|com|ai|org|me|ru|net|html|json)\b/.test(w)) return w;
    const cp = w.match(/^([A-Z]{2,4})([a-z]+)$/); if (cp) return cp[1] + word(cp[2]); // NARXning
    for (const b of ['korzinka', 'makro', 'havas', 'baraka', 'magnit']) if (lw.startsWith(b) && lw.length > b.length && /^[a-z]+$/.test(lw.slice(b.length))) return w.slice(0, b.length) + word(w.slice(b.length)); // Korzinkada
    let out = '', i = 0;
    while (i < w.length) {
      let hit = null;
      for (const [a, b] of MAP) if (lw.startsWith(a, i)) { hit = [a, b]; break; }
      if (!hit) { out += w[i]; i++; continue; }
      let b = hit[1];
      if (hit[0] === 'e' && i === 0) b = 'э'; // word-initial e
      const up = w[i] !== lw[i];
      out += up ? (w.slice(i, i + hit[0].length) === w.slice(i, i + hit[0].length).toUpperCase() && hit[0].length > 1 && w.length > 1 && w === w.toUpperCase() ? b.toUpperCase() : b[0].toUpperCase() + b.slice(1)) : b;
      i += hit[0].length;
    }
    return out;
  }
  const keepWord = w => KEEP.has(w.toLowerCase()) || brandSet().has(w.toLowerCase()) || /^[A-Z0-9]{2,4}$/.test(w);
  const toCyr1 = s => s.replace(/[A-Za-zʼ’‘'`]+(?:[-.][A-Za-z]+)*/g, m => {
    if (/^['‘’`ʼ]+$/.test(m)) return m;
    const bs = m.match(/^([A-Za-z-]+)['’ʼ‘`]([a-z]+)$/); // NARX’dan, Korzinka’ning: brand stays Latin, the Uzbek ending is transliterated
    if (bs && keepWord(bs[1])) return bs[1] + word(bs[2]);
    return word(m);
  });
  N.toCyr = s => { brandSet(); s = String(s); return phrases ? s.split(phrases).map((x, i) => (i % 2 ? x : toCyr1(x))).join('') : toCyr1(s); };
  const done = new WeakMap();
  function cyrNode(n) {
    if (n.nodeType === 3) { const v = n.nodeValue; if (v && /[A-Za-z]/.test(v) && done.get(n) !== v) { const c = N.toCyr(v); done.set(n, c); if (c !== v) n.nodeValue = c; } return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|CODE|PRE|SVG|svg)$/.test(n.nodeName) || n.closest('[data-keep-latin],.logo,[data-logo]')) return;
    ['placeholder', 'aria-label', 'title', 'alt'].forEach(a => { const v = n.getAttribute && n.getAttribute(a); if (v && /[A-Za-z]/.test(v)) { const c = N.toCyr(v); if (c !== v) n.setAttribute(a, c); } });
    if (n.nodeName === 'INPUT' || n.nodeName === 'TEXTAREA') return; // what people type is left alone
    for (let c = n.firstChild; c; c = c.nextSibling) cyrNode(c);
  }
  let mo = null;
  N.cyr = () => S.lang === 'uz' && S.script === 'cyrl';
  function applyCyr() {
    if (mo) { mo.disconnect(); mo = null; }
    if (!N.cyr()) return;
    document.documentElement.lang = 'uz-Cyrl';
    cyrNode(document.body);
    mo = new MutationObserver(list => { mo.disconnect(); list.forEach(r => { if (r.type === 'characterData') cyrNode(r.target); else if (r.type === 'attributes') cyrNode(r.target); else r.addedNodes.forEach(cyrNode); }); mo.observe(document.body, OPTS); });
    const OPTS = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title', 'alt'] };
    mo.observe(document.body, OPTS);
  }
  N.applyCyr = applyCyr;
  // the language menu gets a fourth choice, "ЎЗ" (Uzbek, Cyrillic): the Uzbek texts, shown in Cyrillic
  const sel = document.getElementById('langSel');
  if (sel && !sel.querySelector('option[value="uzc"]')) { const o = document.createElement('option'); o.value = 'uzc'; o.textContent = 'ЎЗ'; o.setAttribute('data-keep-latin', ''); sel.appendChild(o); }
  const setLang0 = () => N.setLang; // app.js defines setLang after this file loads; wrap it lazily
  document.addEventListener('change', e => {
    if (e.target.id !== 'langSel') return;
    const v = e.target.value;
    e.stopImmediatePropagation();
    if (v === 'uzc') { S.script = 'cyrl'; setLang0()('uz'); }
    else { const was = N.cyr(); S.script = 'latn'; setLang0()(v); if (was) location.reload(); }
    e.target.value = N.cyr() ? 'uzc' : S.lang;
    applyCyr();
  }, true);
  window.addEventListener('load', () => { if (sel) sel.value = N.cyr() ? 'uzc' : S.lang; applyCyr(); });

  /* ---------- team mode: admin and business tools in menus on this device ---------- */
  const teamClass = () => document.documentElement.classList.toggle('team', N.team());
  teamClass();
  if (/[?&]team=[01]\b/.test(location.search)) N.save(); // ?team=1 / ?team=0 is remembered on this device
  document.addEventListener('click', e => {
    if (!e.target.closest('#clTeamMode')) return;
    S.opt.team = !(S.opt && S.opt.team); N.save(); teamClass(); N.go();
  });

  /* ---------- admin: demo data switch ---------- */
  document.addEventListener('click', e => {
    if (!e.target.closest('#admDemo')) return;
    S.opt.demo = !N.demoOn(); N.rebuild(); N.save(); teamClass(); N.go();
    const st = document.getElementById('demoStrip'); if (st) { st.dataset.i18n = 'demo.banner2'; st.textContent = t('demo.banner2'); st.hidden = !N.demoOn(); } N.toast(S.opt.demo ? 'Demo data shown in this browser' : 'Demo data hidden', 'ok');
  });
})();

;
/* js/assistant.js */
/* NARX assistant — answers only from NARX data (products, current offers, FAQ, coverage facts).
   Local engine: multilingual intent + product extraction with conversation context. Never invents prices,
   stock, delivery, payment, warranty or contact details; says so and offers the team's email instead.
   Optional Claude layer (artifact "sample" capability) for questions the local engine cannot parse; it can
   only read NARX data through the same tool functions. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, C = N.CONTENT;
  const A = N.assistant = {};
  const LI = { en: 0, ru: 1, uz: 2 };
  const withLang = (l, fn) => { const prev = S.lang; S.lang = l; try { return fn(); } finally { S.lang = prev; } };

  /* ---------------- strings ---------------- */
  const T = {
    hello: ['Hi! I’m the NARX assistant. Ask me about grocery prices at Korzinka, Makro, Baraka Market and Magnit, compare products, or find deals within your budget.', 'Здравствуйте! Я помощник NARX. Спросите о ценах на продукты в Korzinka, Makro, Baraka Market и Magnit, сравните товары или подберите акции под ваш бюджет.', 'Salom! Men NARX yordamchisiman. Korzinka, Makro, Baraka Market va Magnit’dagi oziq-ovqat narxlari haqida so‘rang, mahsulotlarni solishtiring yoki byudjetingizga mos aksiyalarni toping.'],
    statAvg: ['Average price in Uzbekistan at markets and in shops, {m} (Statistics Agency):', 'Средняя цена по Узбекистану на рынках и в магазинах, {m} (Агентство статистики):', 'O‘zbekiston bo‘yicha bozor va do‘konlardagi o‘rtacha narx, {m} (Statistika agentligi):'],
    statPrev: ['previous month', 'месяц назад', 'oldingi oy'],
    statNote: ['This is a national average, not the price at a particular bazaar or shop. NARX does not collect Tashkent bazaar prices yet.', 'Это средняя цена по всей стране, а не цена конкретного базара или магазина. Цены базаров Ташкента NARX пока не собирает.', 'Bu butun mamlakat bo‘yicha o‘rtacha narx, aniq bozor yoki do‘kon narxi emas. NARX hozircha Toshkent bozorlari narxlarini yig‘mayapti.'],
    statLine: ['National average ({m}): {v}', 'Средняя по стране ({m}): {v}', 'Mamlakat bo‘yicha o‘rtacha ({m}): {v}'],
    statNoShop: ['No chain on NARX publishes a price for “{q}” right now.', 'Ни одна сеть из NARX сейчас не публикует цену на «{q}».', 'NARX’dagi hech bir tarmoq hozir «{q}» narxini e’lon qilmagan.'],
    chains: ['NARX compares the prices of {n} chains: {list}. That is {t} products with a current price, and {m} of them are sold by two or more chains, so you can see where the same product costs less.', 'NARX сравнивает цены сетей ({n}): {list}. Всего {t} товаров с текущей ценой, из них {m} продаются сразу в двух и более сетях — по ним видно, где дешевле.', 'NARX {n} ta tarmoq narxlarini solishtiradi: {list}. Hozirgi narxi bor mahsulotlar {t} ta, ulardan {m} tasi ikki va undan ortiq tarmoqda sotiladi — qayerda arzonligi shulardan ko‘rinadi.'],
    statAll: ['See all official averages', 'Все официальные средние цены', 'Barcha rasmiy o‘rtacha narxlar'],
    bye: ['Goodbye! Prices change every week — come back any time.', 'До встречи! Цены меняются каждую неделю — заходите ещё.', 'Xayr! Narxlar har hafta o‘zgaradi — yana kiring.'],
    havas: ['Havas: {n} stores are on the NARX store map (locations from the chain’s own published list). NARX does not have Havas prices yet — there is no verified public price source we use, so I won’t guess them. NARX is not a Havas partner.', 'Havas: на карте магазинов NARX {n} точек (адреса из опубликованного списка сети). Цен Havas в NARX пока нет — проверенного открытого источника цен у нас нет, поэтому гадать не буду. NARX не является партнёром Havas.', 'Havas: NARX do‘konlar xaritasida {n} ta nuqta (manzillar tarmoq e’lon qilgan ro‘yxatdan). NARXda hozircha Havas narxlari yo‘q — tekshirilgan ochiq narx manbasi yo‘q, shuning uchun taxmin qilmayman. NARX Havas hamkori emas.'],
    havasMap: ['Open Havas stores on the map', 'Открыть магазины Havas на карте', 'Havas do‘konlarini xaritada ochish'],
    thanks: ['You’re welcome! Anything else I can look up?', 'Пожалуйста! Что-нибудь ещё подсказать?', 'Arzimaydi! Yana nimadir topib beraymi?'],
    notFound: ['I couldn’t find “{q}” in NARX data.', 'Не нашёл «{q}» в данных NARX.', 'NARX ma’lumotlarida «{q}» topilmadi.'],
    coverage: ['NARX has the promotional prices of Korzinka, Makro and Baraka Market and the prices of the Magnit Tashkent City shop. Some everyday items, such as rice, fresh meat, potatoes and onions, don’t have a real price yet.', 'Сейчас у NARX есть акционные цены Korzinka, Makro и Baraka Market и цены магазина Magnit Tashkent City. На некоторые продукты, например рис, свежее мясо, картофель и лук, реальной цены пока нет.', 'Hozircha NARX’da Korzinka, Makro va Baraka Market’ning aksiya narxlari hamda Magnit Tashkent City do‘konining narxlari bor. Ayrim mahsulotlarning, masalan guruch, yangi go‘sht, kartoshka va piyozning haqiqiy narxi hali yo‘q.'],
    didYouMean: ['Did you mean “{q}”?', 'Возможно, вы имели в виду «{q}»?', '«{q}» demoqchimisiz?'],
    searchedFor: ['No exact match for “{full}”, so these are results for “{q}”.', 'Точного совпадения для «{full}» нет, поэтому показываю результаты по «{q}».', '«{full}» bo‘yicha aniq moslik yo‘q, shuning uchun «{q}» bo‘yicha natijalar.'],
    notAt: ['Not listed at {r} in NARX data. Here is where it is listed:', 'В данных NARX у {r} этого товара нет. Вот где он есть:', 'NARX ma’lumotlarida {r} da bu mahsulot yo‘q. U quyidagi joylarda bor:'],
    notAtList: ['No current offers for “{q}” at {r}. Other retailers:', 'У {r} нет текущих предложений по «{q}». В других сетях:', '{r} da «{q}» bo‘yicha joriy takliflar yo‘q. Boshqa tarmoqlarda:'],
    demoOnly: ['NARX has no verified price for {name}. The price shown for it on NARX is illustrative demo data, not a real price.', 'У NARX нет проверенной цены на {name}. Цена на сайте — иллюстративные демо-данные, а не реальная цена.', 'NARX’da {name} uchun tasdiqlangan narx yo‘q. Saytdagi narx — namunaviy demo ma’lumot, haqiqiy narx emas.'],
    onlyOne: ['Only {r} lists it in NARX data.', 'В данных NARX его продаёт только {r}.', 'NARX ma’lumotlarida uni faqat {r} sotadi.'],
    nRetailers: ['{n} listings; the lowest is {p} at {r}.', 'Предложений: {n}; самое низкое — {p} в {r}.', 'Takliflar: {n}; eng pasti — {p}, {r}.'],
    upcoming: ['From {d}, {r} will list it at {p}. That is not a current price yet.', 'С {d} {r} будет продавать его за {p}. Это ещё не текущая цена.', '{d} dan {r} uni {p} ga sotadi. Bu hali joriy narx emas.'],
    noCurrent: ['There is no current price for {name}. The last one, {p} at {r} (collected {d}), {why}, so NARX does not treat it as current.', 'Текущей цены на {name} нет. Последняя — {p} в {r} (собрана {d}) — {why}, поэтому NARX не считает её текущей.', '{name} uchun joriy narx yo‘q. Oxirgisi — {p}, {r} ({d} da yig‘ilgan) — {why}, shuning uchun NARX uni joriy deb hisoblamaydi.'],
    whyEnded: ['belongs to a promotion that ended on {d}', 'относится к акции, закончившейся {d}', '{d} da tugagan aksiyaga tegishli'],
    whyOld: ['is outdated', 'устарела', 'eskirgan'],
    shopNote: ['This is the price of the Magnit Tashkent City shop from the chain’s website; other Magnit shops may differ.', 'Это цена магазина Magnit Tashkent City с сайта сети; в других магазинах Magnit она может отличаться.', 'Bu Magnit Tashkent City do‘konining tarmoq saytidagi narxi; boshqa Magnit do‘konlarida farq qilishi mumkin.'],
    mixNote: ['Prices are published by the chains themselves: Magnit’s for its Tashkent City shop, the others for the whole chain. The price and stock in a particular shop may differ.', 'Цены опубликовали сами сети: у Magnit это цена магазина Tashkent City, у остальных — цена для всей сети. В конкретном магазине цена и наличие могут отличаться.', 'Narxlarni tarmoqlarning o‘zi e’lon qilgan: Magnit’da bu Tashkent City do‘koni narxi, qolganlarida butun tarmoq narxi. Muayyan do‘konda narx va qoldiq farq qilishi mumkin.'],
    chainNote: ['Chain-wide price published by the retailer; not confirmed at each branch, and promotional stock may be limited.', 'Цена для всей сети, опубликованная самой сетью; не подтверждена в каждом филиале, акционный товар может быть ограничен.', 'Tarmoqning o‘zi e’lon qilgan butun tarmoq narxi; har bir filialda tasdiqlanmagan, aksiya mahsuloti cheklangan bo‘lishi mumkin.'],
    many: ['I found {n} products for “{q}”. Lowest price per {u} right now:', 'По запросу «{q}» нашлось товаров: {n}. Самые низкие цены за {u} сейчас:', '«{q}» bo‘yicha {n} ta mahsulot topildi. Hozir {u} uchun eng past narxlar:'],
    manyPack: ['I found {n} products for “{q}”. Lowest pack prices right now:', 'По запросу «{q}» нашлось товаров: {n}. Самые низкие цены за упаковку сейчас:', '«{q}» bo‘yicha {n} ta mahsulot topildi. Hozir qadoq bo‘yicha eng past narxlar:'],
    few: ['Here’s what NARX has for “{q}”:', 'Вот что есть в NARX по запросу «{q}»:', 'NARX’da «{q}» bo‘yicha:'],
    seeAll: ['See all {n} results', 'Все результаты ({n})', 'Barcha natijalar ({n})'],
    open: ['Open product page', 'Открыть страницу товара', 'Mahsulot sahifasini ochish'],
    cmpUnit: ['{a} is cheaper per {u}: {ua} vs {ub} ({pct}% less).', '{a} дешевле за {u}: {ua} против {ub} (на {pct}% меньше).', '{a} {u} uchun arzonroq: {ua} va {ub} ({pct}% kam).'],
    cmpEqual: ['Both cost the same per {u}.', 'Оба стоят одинаково за {u}.', 'Ikkalasi ham {u} uchun bir xil narxda.'],
    cmpPack: ['{a} has the lower pack price ({pa} vs {pb}).', 'У {a} ниже цена за упаковку ({pa} против {pb}).', '{a} qadoq narxi pastroq ({pa} va {pb}).'],
    cmpUnits: ['They’re sold in different units, so a per-unit comparison isn’t possible.', 'Они продаются в разных единицах, поэтому сравнить цену за единицу нельзя.', 'Ular turli birliklarda sotiladi, shuning uchun birlik narxini solishtirib bo‘lmaydi.'],
    cmpNote: ['These are different products, so treat this as a guide rather than a like-for-like saving.', 'Это разные товары, поэтому это ориентир, а не экономия на одном и том же товаре.', 'Bular turli mahsulotlar, shuning uchun bu bir xil mahsulotdagi tejash emas, balki yo‘l-yo‘riq.'],
    cmpNeed: ['Tell me two products to compare, for example “Danone 270 g or 670 g”.', 'Назовите два товара для сравнения, например «Danone 270 г или 670 г».', 'Solishtirish uchun ikkita mahsulot ayting, masalan «Danone 270 g yoki 670 g».'],
    cmpMissing: ['I couldn’t find a current price for “{q}”, so I can’t compare it.', 'Не нашёл текущую цену для «{q}», поэтому сравнить не получится.', '«{q}» uchun joriy narx topilmadi, shuning uchun solishtira olmayman.'],
    budget: ['Under {b} for “{q}”, lowest price per {u} first:', '«{q}» до {b}, сначала самые низкие цены за {u}:', '«{q}» {b} gacha, avval {u} uchun eng past narxlar:'],
    budgetPack: ['Under {b} for “{q}”, cheapest first:', '«{q}» до {b}, сначала самые дешёвые:', '«{q}» {b} gacha, avval eng arzonlari:'],
    budgetNone: ['Nothing current for “{q}” costs {b} or less. The cheapest is {name} at {p}.', 'Среди текущих цен на «{q}» нет ничего до {b}. Самое дешёвое — {name} за {p}.', '«{q}» bo‘yicha {b} yoki undan arzon joriy narx yo‘q. Eng arzoni — {name}, {p}.'],
    budgetAsk: ['What would you like to buy for {b} or less? For example yogurt, chocolate or washing powder.', 'Что вы хотите купить до {b}? Например, йогурт, шоколад или стиральный порошок.', '{b} gacha nima sotib olmoqchisiz? Masalan, yogurt, shokolad yoki kir yuvish kukuni.'],
    deals: ['Biggest current discounts{s}:', 'Самые большие текущие скидки{s}:', 'Eng katta joriy chegirmalar{s}:'],
    dealsAt: [' at {r}', ' в {r}', ' ({r})'],
    dealsMin: [' — {n}% off or more', ' — от {n}% и больше', ' — {n}% va undan ko‘p'],
    dealsFor: [' for “{q}”', ' на «{q}»', ' — «{q}»'],
    dealsNone: ['No current discounts found{s}.', 'Текущих скидок{s} не нашлось.', 'Joriy chegirmalar{s} topilmadi.'],
    validity: ['{name} at {r}: valid {f} – {u}.', '{name} в {r}: действует {f} – {u}.', '{name}, {r}: {f} – {u} amal qiladi.'],
    endsToday: ['Today is the last day.', 'Сегодня последний день.', 'Bugun oxirgi kun.'],
    daysLeft: ['{n} days left.', 'Осталось дней: {n}.', '{n} kun qoldi.'],
    validTill: ['{name} at {r}: valid until {u}.', '{name} в {r}: действует до {u}.', '{name}, {r}: {u} gacha amal qiladi.'],
    validReg: ['{name} at {r}: this is a regular price, not a promotion, so it has no end date.', '{name} в {r}: это обычная цена, а не акция, поэтому даты окончания нет.', '{name}, {r}: bu aksiya emas, oddiy narx, shuning uchun tugash sanasi yo‘q.'],
    validNo: ['{name} at {r}.', '{name} в {r}.', '{name}, {r}.'],
    datesNA: ['dates not published per item', 'сроки по товарам не указаны', 'mahsulotlar bo‘yicha sanalar ko‘rsatilmagan'],
    noDates: ['The retailer published no promotion dates for this listing.', 'Сеть не указала сроки акции для этого предложения.', 'Tarmoq bu taklif uchun aksiya muddatini ko‘rsatmagan.'],
    added: ['Added {name} to your list “{l}”.', 'Добавил {name} в список «{l}».', '{name} «{l}» ro‘yxatiga qo‘shildi.'],
    addWhich: ['Which product should I add? Tell me its name.', 'Какой товар добавить? Назовите его.', 'Qaysi mahsulotni qo‘shay? Nomini ayting.'],
    openBasket: ['Open Smart Basket', 'Открыть Умную корзину', 'Aqlli savatni ochish'],
    basketSum: ['Your list “{l}” has {n} products.', 'В списке «{l}» товаров: {n}.', '«{l}» ro‘yxatida {n} ta mahsulot bor.'],
    basketStore: ['{s}: {t} for {h} of {n} products', '{s}: {t} за {h} из {n} товаров', '{s}: {n} tadan {h} ta mahsulot uchun {t}'],
    basketIncomplete: ['No store has every item, so none of these totals is a complete basket price.', 'Ни в одном магазине нет всех товаров, поэтому ни одна сумма не является ценой полной корзины.', 'Hech bir do‘konda barcha mahsulotlar yo‘q, shuning uchun bu summalarning hech biri to‘liq savat narxi emas.'],
    basketFull: ['{s} has every item: {t}.', 'В {s} есть все товары: {t}.', '{s} da barcha mahsulotlar bor: {t}.'],
    basketEmpty: ['Your list is empty. Ask me about a product and I can add it.', 'Список пуст. Спросите о товаре, и я его добавлю.', 'Ro‘yxat bo‘sh. Mahsulot haqida so‘rang, men uni qo‘shaman.'],
    retailer: ['{r}: {n} products with current prices from {src} ({per}), collected {d}.', '{r}: товаров с текущими ценами — {n}, источник — {src} ({per}), собрано {d}.', '{r}: joriy narxli {n} ta mahsulot, manba — {src} ({per}), {d} da yig‘ilgan.'],
    srcKz: ['the official Korzinka catalogue, issue 993', 'официальный каталог Korzinka, выпуск 993', 'rasmiy Korzinka katalogi, 993-son'],
    srcMk: ['the promotions on makromarket.uz', 'акции на makromarket.uz', 'makromarket.uz’dagi aksiyalar'],
    srcBk: ['the discount catalogue on barakamarket.uz', 'каталог скидок на barakamarket.uz', 'barakamarket.uz’dagi chegirmalar katalogi'],
    srcMg: ['the website magnit.uz (prices of the Magnit Tashkent City shop)', 'сайт magnit.uz (цены магазина Magnit Tashkent City)', 'magnit.uz sayti (Magnit Tashkent City do‘koni narxlari)'],
    goNote: ['{n} of the Korzinka listings are valid only for online delivery orders in Korzinka’s app, not in stores.', 'Из них {n} действуют только при заказе с доставкой в приложении Korzinka, не в магазинах.', 'Ulardan {n} tasi faqat Korzinka ilovasida yetkazib berish bilan buyurtma qilinganda amal qiladi, do‘konlarda emas.'],
    noPartner: ['NARX has no partnership with any retailer.', 'У NARX нет партнёрства ни с одной сетью.', 'NARX’ning hech qaysi tarmoq bilan hamkorligi yo‘q.'],
    policyIntro: ['About the product itself, here is what NARX knows:', 'По самому товару в NARX есть вот что:', 'Mahsulotning o‘zi bo‘yicha NARX’da quyidagilar bor:'],
    unknown: ['I can’t verify that from NARX data, so I won’t guess. I can help with prices, promotions, comparisons, budget picks and how NARX works.', 'Не могу проверить это по данным NARX, поэтому гадать не буду. Могу помочь с ценами, акциями, сравнениями, подбором под бюджет и тем, как работает NARX.', 'Buni NARX ma’lumotlari asosida tekshira olmayman, shuning uchun taxmin qilmayman. Narxlar, aksiyalar, solishtirish, byudjetga mos tanlov va NARX qanday ishlashi bo‘yicha yordam bera olaman.'],
    locNear: ['I can’t see your location here. On the store map, press “Find stores near me” or set your location on the map to sort stores by distance.', 'Я не вижу ваше местоположение. На карте магазинов нажмите «Найти магазины рядом» или отметьте себя на карте — список отсортируется по расстоянию.', 'Men joylashuvingizni ko‘rmayman. Do‘konlar xaritasida «Yaqin atrofdagi do‘konlar»ni bosing yoki xaritada joyingizni belgilang — ro‘yxat masofa bo‘yicha saralanadi.'],
    locFound: ['Store locations on the NARX map{w}: {n}. For example:', 'Магазины на карте NARX{w}: {n}. Например:', 'NARX xaritasidagi do‘konlar{w}: {n} ta. Masalan:'],
    locNone: ['There are no stores on the NARX map{w}. I can’t verify other locations; please check the retailer’s website.', 'На карте NARX нет магазинов{w}. Другие адреса я проверить не могу — посмотрите на сайте сети.', 'NARX xaritasida do‘kon yo‘q{w}. Boshqa manzillarni tekshira olmayman — tarmoq saytini ko‘ring.'],
    locIn: [' in {d}', ' — {d}', ' — {d}'],
    loc24Found: ['According to the retailers’ own store lists, {n} of {m} stores on the NARX map{w} are open 24 hours:', 'По собственным спискам сетей круглосуточно работают {n} из {m} магазинов на карте NARX{w}:', 'Tarmoqlarning o‘z ro‘yxatlariga ko‘ra, NARX xaritasidagi {m} ta do‘kondan{w} {n} tasi kecha-kunduz ishlaydi:'],
    loc24None: ['None of the {m} stores on the NARX map{w} is listed as open 24 hours by the retailer. I can’t verify night hours beyond that list.', 'Ни один из {m} магазинов на карте NARX{w} не указан сетью как круглосуточный. Проверить ночные часы сверх этого списка я не могу.', 'NARX xaritasidagi {m} ta do‘kondan{w} birortasi ham tarmoq tomonidan kecha-kunduz ishlaydi deb ko‘rsatilmagan. Bundan tashqari tungi ish vaqtini tekshira olmayman.'],
    locSum: ['The NARX store map has {n} grocery store locations across Uzbekistan: {list}. Tell me a chain or a district (for example “Korzinka in Chilanzar”) and I’ll list them.', 'На карте магазинов NARX {n} продуктовых магазинов по Узбекистану: {list}. Назовите сеть или район (например, «Korzinka в Чиланзаре»), и я их перечислю.', 'NARX do‘konlar xaritasida O‘zbekiston bo‘ylab {n} ta oziq-ovqat do‘koni bor: {list}. Tarmoq yoki tumanni ayting (masalan, «Chilonzordagi Korzinka»), men ularni sanab beraman.'], locOf: [' ({b})', ' ({b})', ' ({b})'],
    locHours: ['Opening hours and phone numbers are shown only when the retailer publishes them. A store on the map does not mean NARX has its prices.', 'Часы работы и телефоны показаны, только если их публикует сама сеть. Наличие магазина на карте не означает, что у NARX есть его цены.', 'Ish vaqti va telefon faqat tarmoqning o‘zi e’lon qilganda ko‘rsatiladi. Do‘kon xaritada bo‘lishi NARX’da uning narxlari borligini anglatmaydi.'],
    locOpen: ['Open the store map', 'Открыть карту магазинов', 'Do‘konlar xaritasini ochish'], locV: ['listed by the retailer', 'указан сетью', 'tarmoq ko‘rsatgan'], locU: ['unverified', 'не проверен', 'tasdiqlanmagan'], locHrs: ['hours {h}', 'часы {h}', 'ish vaqti {h}'], loc24: ['24 hours', 'круглосуточно', 'kecha-kunduz'],
    handoff: ['To reach a person on the NARX team, email {e}.', 'Чтобы связаться с командой NARX, напишите на {e}.', 'NARX jamoasi bilan bog‘lanish uchun {e} manziliga yozing.'],
    copyEmail: ['Copy email', 'Скопировать email', 'Emailni nusxalash'],
    cheaperAlt: ['Similar products that cost less per {u} than {name}:', 'Похожие товары дешевле за {u}, чем {name}:', '{u} uchun {name} dan arzonroq o‘xshash mahsulotlar:'],
    cheapestAlready: ['{name} is already the lowest price per {u} among similar products in NARX.', '{name} — уже самая низкая цена за {u} среди похожих товаров в NARX.', '{name} — NARX’dagi o‘xshash mahsulotlar orasida {u} uchun eng past narx.'],
    otherSizes: ['Other sizes of {b}:', 'Другие размеры {b}:', '{b} ning boshqa hajmlari:'],
    noOtherSizes: ['NARX has no other size of this product.', 'Других размеров этого товара в NARX нет.', 'NARX’da bu mahsulotning boshqa hajmi yo‘q.'],
    howBuy: ['NARX shows prices; you buy at the store. A quick way to plan: 1) find the product here and check its price, dates and retailer; 2) add it to Smart Basket to compare totals by store; 3) buy in the store or through the retailer’s own channels, checking the shelf price.', 'NARX показывает цены, а покупка — в магазине. Как спланировать: 1) найдите товар здесь и проверьте цену, сроки и сеть; 2) добавьте его в Умную корзину, чтобы сравнить суммы по магазинам; 3) купите в магазине или через каналы самой сети, сверив цену на полке.', 'NARX narxlarni ko‘rsatadi, xarid esa do‘konda bo‘ladi. Rejalashtirish: 1) mahsulotni shu yerda toping, narxi, muddati va tarmog‘ini tekshiring; 2) do‘konlar bo‘yicha jamini solishtirish uchun Aqlli savatga qo‘shing; 3) do‘konda yoki tarmoqning o‘z kanallari orqali, peshtaxta narxini tekshirib xarid qiling.'],
    catList: ['NARX has {n} products in {c}. Lowest prices per {u}:', 'В категории «{c}» товаров: {n}. Самые низкие цены за {u}:', '«{c}» toifasida {n} ta mahsulot. {u} uchun eng past narxlar:'],
    outdatedData: ['Note: these prices were collected on {d} and are now outdated.', 'Важно: эти цены собраны {d} и уже устарели.', 'Diqqat: bu narxlar {d} da yig‘ilgan va eskirgan.'],
    claudeNote: ['Answered by Claude using NARX data', 'Ответ Claude по данным NARX', 'Claude javobi, NARX ma’lumotlari asosida'],
    // UI
    ui_launch: ['Ask NARX', 'Спросить NARX', 'NARX’dan so‘rash'],
    ui_title: ['NARX assistant', 'Помощник NARX', 'NARX yordamchisi'],
    ui_sub: ['Answers from NARX price data only', 'Отвечает только по данным NARX', 'Faqat NARX ma’lumotlari asosida'],
    ui_ph: ['Ask about a product, price or deal…', 'Спросите о товаре, цене или акции…', 'Mahsulot, narx yoki aksiya haqida so‘rang…'],
    ui_send: ['Send', 'Отправить', 'Yuborish'],
    ui_close: ['Close assistant', 'Закрыть помощника', 'Yordamchini yopish'],
    ui_clear: ['New chat', 'Новый чат', 'Yangi suhbat'],
    ui_note: ['Can’t place orders. Real prices: Korzinka, Makro, Baraka Market and Magnit, checked 25 Dec 2026.', 'Не оформляет заказы. Реальные цены: Korzinka, Makro, Baraka Market и Magnit, проверены 25 дек 2026.', 'Buyurtma bermaydi. Haqiqiy narxlar: Korzinka, Makro, Baraka Market va Magnit, 25 dek 2026 da tekshirilgan.'],
    ui_thinking: ['Looking it up…', 'Ищу…', 'Qidiryapman…'],
    ui_claude: ['Use Claude for questions I can’t parse', 'Использовать Claude для сложных вопросов', 'Murakkab savollar uchun Claude’dan foydalanish'],
    ui_claudeErr: ['Claude isn’t available right now, so this answer uses NARX data directly.', 'Claude сейчас недоступен, поэтому ответ основан напрямую на данных NARX.', 'Claude hozir mavjud emas, shuning uchun javob to‘g‘ridan-to‘g‘ri NARX ma’lumotlariga asoslangan.'],
    ui_log: ['Conversation', 'Диалог', 'Suhbat'],
    ui_you: ['You', 'Вы', 'Siz'],
    chips: [['Cheapest milk', 'Biggest discounts at Makro', 'Yogurt under 10 000 UZS', 'Danone 270 g or 670 g?', 'Where do prices come from?', 'Do you deliver?'],
      ['Самое дешёвое молоко', 'Самые большие скидки в Makro', 'Йогурт до 10 000 сум', 'Danone 270 г или 670 г?', 'Откуда берутся цены?', 'Есть доставка?'],
      ['Eng arzon sut', 'Makro’dagi eng katta chegirmalar', '10 000 so‘mgacha yogurt', 'Danone 270 g yoki 670 g?', 'Narxlar qayerdan olinadi?', 'Yetkazib berasizlarmi?']],
    f_when: ['When does it end?', 'До какого числа?', 'Qachongacha?'],
    f_cheaper: ['Anything cheaper?', 'Есть дешевле?', 'Arzonrog‘i bormi?'],
    f_add: ['Add it to my basket', 'Добавь в корзину', 'Savatga qo‘sh'],
    f_sizes: ['Other sizes?', 'Другие размеры?', 'Boshqa hajmlari?'],
    f_deals: ['Show biggest discounts', 'Покажи самые большие скидки', 'Eng katta chegirmalarni ko‘rsat'],
    f_sources: ['Where do prices come from?', 'Откуда берутся цены?', 'Narxlar qayerdan olinadi?'],
    f_contact: ['How can I contact NARX?', 'Как связаться с NARX?', 'NARX bilan qanday bog‘lanaman?'],
    f_basket: ['What does my basket cost?', 'Сколько стоит моя корзина?', 'Savatim qancha turadi?']
  };
  const tt = (l, k, v) => { const e = T[k]; let s = e ? (e[LI[l]] || e[0]) : k; if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => (v[x] != null ? v[x] : m)); return s; };
  A.T = T; A.tt = tt;

  /* ---------------- language ---------------- */
  const lowOf = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[ʻʼ’‘`´]/g, '\'').replace(/\s+/g, ' ').trim();
  const UZ_CYR = /(^|[^а-яўқғҳ])(нарх|нархи|қанча|қаер|қайси|арзон|сотиб|борми|керак|учун|билан|нима|қандай|ёки|салом|раҳмат|рахмат|менга|сут|гуруч|тухум|энг|чегирма|дўкон|сават|канча|каерда|кайси|кандай)/;
  const UZ_LAT = /(^|[^a-z'])(narxi|narxlar|narxlari|qancha|qayer|qaysi|arzon|sotib|bormi|kerak|uchun|bilan|nima|qanday|yoki|salom|rahmat|menga|mening|sut|non|guruch|tuxum|yog'|go'sht|eng|chegirma|aksiya|do'kon|savat|qachon|gacha|so'm|ming|bo'ladimi|olsam|olay|yetkaz|to'lov|kafolat|qaytar|mavjud|haqida|kim|sizlar|bera olasiz|ayting|ko'rsat|solishtir|tavsiya|maslahat|mahsulot|arzonroq|qimmat|yaxshi|bormi|qilsam|kerakmi|turadi|qo'sh|ber|olib)/;
  const EN = /(^|[^a-z])(the|what|what's|whats|how|where|which|who|why|when|is|are|do|does|did|can|could|price|prices|cheap|cheapest|much|buy|you|your|my|me|for|under|best|compare|vs|or|and|deal|deals|discount|show|find|any|there|have|get|tell|please|hello|hi|thanks|thank|founded|made|about|deliver|pay|return|store|stores|open|it|this|that|i)([^a-z]|$)/;
  const UZ_CYR_SUF = /[а-я](сиз|сизми|сизларми|ларни|нинг|даги)(?![а-я])|(^|[^а-я])(етказ|берасиз|сотасиз|қил|нега|қачон|бепулми|борми|керакми)/;
  const UZ_LAT_SUF = /[a-z'](mi|chi|dagi|ning|larni|lardan|ga|gacha|siz|sizmi|moqda)(?![a-z'])/;
  A.detectLang = function (s, fb) {
    const low = lowOf(s);
    if (/[ўқғҳ]/.test(low)) return 'uz';
    const cyrW = (low.match(/[а-я]{3,}/g) || []).length, cyr = (low.match(/[а-я]/g) || []).length, lat = (low.match(/[a-z]/g) || []).length;
    if (cyrW && (cyr >= lat || cyrW >= 1)) return UZ_CYR.test(low) || UZ_CYR_SUF.test(low) ? 'uz' : 'ru';
    if (lat) {
      const uz = UZ_LAT.test(low) || /(bepul|pullik|nega|qanaqa|mumkinmi|ishlaydi|yo'q|ochiq|bormi|kerakmi|qachon)/.test(low), en = EN.test(low);
      if (uz && !en) return 'uz'; if (en && !uz) return 'en';
      if (uz && en) return (low.match(/'/g) || []).length || /(qa|qi|q[^u]|o'|g')/.test(low) ? 'uz' : 'en';
      if (UZ_LAT_SUF.test(low)) return 'uz';
    }
    return fb || 'en';
  };

  /* ---------------- parsing ---------------- */
  const STOP = new Set(('what whats what\'s is are the a an of for to in at on me my i you your do does did can could would should how much many price prices cost costs costing cheapest cheap cheaper lowest best where which buy find show tell about please any some there have has get it this that these those and or vs versus compare comparison between with under below less than within budget up uzs sum som soum sums thousand recommend suggest deal deals discount discounts offer offers promo promotion promotions sale sales now today currently available stock store stores shop shops sell sells selling sold per unit need want looking look give one ones good better money spend cost list right biggest big largest most top lower low priced pack packs package bigger smaller size sizes other another more value worth anything something else also too still then than what\'re does is\'s much whole which\'s when end ends ending valid until expire expires add put basket cart my mine our we us be will were was been get got let lets let\'s know see check from by into any find search look'
    + ' из к о об про при без через над под чтобы как так вот ну все всё может могу можно-ли что-нибудь что-то какое-нибудь'
    + ' кто чем чём отличается отличаются отличие расскажи расскажите рассказать расскажешь такое такая знаешь информация инфо'
    + ' dagi dagilar ning niki qanday qanaqa qanday-qanday olinadi olinadigan olasiz olasizlar olyapsiz keladi rahmat raxmat tashakkur yaqin yaqinda yaqindagi near nearby nearest рядом поблизости ближайший ближайшие соберите собери составь составьте yig\'ing yigib haqida haqda gapir gapiring gapirib ber bering aytib malumot ma’lumot maʼlumot'
    + ' магазин магазины магазина магазинов магазине супермаркет супермаркеты филиал филиалы store stores shop shops supermarket supermarkets branch branches do‘kon do‘konlar do‘koni dokon dokonlar filial filiallar'
    + ' что сколько стоит стоят стоимость цена цены цену ценой почем почём где какой какая какое какие каком какую самый самая самое самые самого самую дешевле дешевый дешевая дешевое дешевые дешевого дешевую недорогой недорого выгодно выгоднее выгодный выгодная купить куплю найти найди покажи показать подскажи скажи есть ли у вас в на по за и или с со до от для мне меня я мы нам это этот эта эти этого тот та то а но же бы можно нужно нужен нужна нужны хочу хотел хотела пожалуйста сравни сравнить сравнение между чем посоветуй порекомендуй подбери бюджет сум сумов суммы тысяч тыс тысячи скидка скидки скидку скидкой скидках акция акции акций акцию акциях магазин магазине магазинах магазина сеть сети сейчас сегодня продается продаются продают лучше лучший лучшая будет какой-нибудь кг литр штука штук наличии наличие товар товары товаров продукт продукты вариант варианты мой моя мою корзину корзина корзине добавь добавить положи когда закончится заканчивается действует срок другие другой размер размеры побольше поменьше больше меньше еще ещё также тоже а там тут вообще самые большие большая крупные'
    + ' nima narx narxi narxlari narxini narxlar qancha qanchadan turadi qayerda qayerdan qaysi eng arzon arzonroq arzonini arzoni yaxshi sotib olish olsam olay olaman bormi bor mavjud kerak kerakmi menga men mening uchun va yoki bilan gacha dan da ni ko\'rsat ko\'rsating ayting aytib bering iltimos solishtir solishtiring tavsiya maslahat byudjet so\'m so\'mgacha som ming minggacha chegirma chegirmalar chegirmali chegirmasi aksiya aksiyalar aksiyada aksiyasi do\'kon do\'konda do\'konlar hozir bugun qilib bo\'ladimi mumkin mahsulot mahsulotlar tejamkor kg litr dona ichida qachongacha qachon tugaydi amal qiladi savatga savatim savat qo\'sh qo\'shing boshqa hajmi hajmlari kattaroq kichikroq katta kichik yana ham biri bu shu uni buni shuni'
    + ' нарх нархи нархлари қанча қаерда қайси энг арзон сотиб олиш борми керак менга учун ва ёки билан гача кўрсат айтинг илтимос сўм минг чегирма акция дўкон ҳозир бугун').split(/\s+/));
  const RETAILER_RE = [['korzinka-mahalla', /mahalla|махалл/], ['korzinka', /korzinka|корзинк/], ['makro', /makro|макро|makromarket/], ['baraka', /baraka|барака/], ['magnit', /magnit|магнит/]];
  const RET_WORDS = /^(korzinka\S*|корзинк\S*|makro\S*|макро\S*|baraka\S*|барак\S*|magnit\S*|магнит\S*|mahalla\S*|махалл\S*|go|го)$/;
  const SIZE_RE = /(\d+(?:[.,]\d+)?)\s*(kg|кг|kilo|g|gr|г|гр|грамм\S*|gramm|l|л|litr\S*|литр\S*|ml|мл|pcs|шт|dona|ta)(?![a-zа-я])/g;
  const RU_END = /(ами|ями|ого|его|ому|ему|ой|ей|ий|ый|ая|яя|ое|ее|ые|ие|ую|юю|ов|ев|ом|ем|ам|ям|ах|ях|а|я|ы|и|у|ю|е)$/;
  const UZ_END = /(larning|larni|lardan|larga|lar|ning|dagi|dan|ga|ni|si|i)$/;
  const SPECIAL = { 'яиц': 'яйца', 'яйц': 'яйца', 'tuxumlar': 'tuxum', 'eggs': 'eggs' };
  function stem(tok, lang) {
    if (SPECIAL[tok]) return SPECIAL[tok];
    if (/^\d/.test(tok) || tok.length < 6) return tok;
    if (/[а-я]/.test(tok) && lang !== 'uz') { const s = tok.replace(RU_END, ''); return s.length >= 4 ? s : tok; }
    if (/^[a-z']+$/.test(tok) && lang === 'uz') { const s = tok.replace(UZ_END, ''); return s.length >= 3 ? s : tok; }
    return tok;
  }
  const num = s => parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));
  function parseBudget(low) {
    const re = /(\d[\d\s]*(?:[.,]\d+)?)\s*(k(?![a-z'])|к(?![а-я])|тыс\S*|ming\S*|минг\S*|thousand)?\s*(uzs|сум\S*|so'?m\S*|сўм\S*|sum\b|soum)?/g;
    let m, best = null;
    while ((m = re.exec(low))) {
      const raw = m[1].trim(); if (!raw) continue;
      const after = low.slice(m.index + m[0].length, m.index + m[0].length + 8);
      const tail = low.slice(m.index + m[1].length).trimStart();
      if (!m[2] && !m[3] && /^(kg|кг|g\b|г\b|гр|gr|ml|мл|l\b|л\b|%|шт|pcs|dona|ta\b|x|х|\*|litr|литр)/.test(tail)) continue;
      const before = low.slice(Math.max(0, m.index - 22), m.index);
      const pre = /(under|below|less than|up to|within|max(imum)?|no more than|budget|до|не дороже|дешевле|в пределах|бюджет|максимум|не больше|byudjet)\s*$/.test(before);
      const post = /^\s*(gacha|гача|or less|max|и меньше|и ниже|dan arzon)/.test(after) || /gacha$/.test(m[0]) || /(gacha|гача)/.test(m[2] || '') || /(gacha|гача)/.test(m[3] || '');
      let v = num(raw); if (!isFinite(v)) continue;
      if (m[2]) v *= 1000;
      if (v >= 5000 && /(^|\s)(на|за|for)\s*$/.test(before)) { best = Math.round(v); continue; } // "корзина на 100000"
      if (!(pre || post || m[2] || m[3])) continue;
      if (v < 500 || v > 5e7) continue;
      best = Math.round(v);
    }
    return best;
  }
  function parseSize(low) {
    const out = []; let m; SIZE_RE.lastIndex = 0;
    while ((m = SIZE_RE.exec(low))) {
      let v = num(m[1]), u = m[2];
      if (/^(kg|кг|kilo)/.test(u)) { v *= 1000; u = 'g'; } else if (/^(g|gr|г|гр|грамм|gramm)/.test(u)) u = 'g';
      else if (/^(l|л|litr|литр)/.test(u)) { v *= 1000; u = 'ml'; } else if (/^(ml|мл)/.test(u)) u = 'ml'; else u = 'pcs';
      out.push({ qty: Math.round(v), unit: u });
    }
    return out;
  }
  const RX = {
    greet: /^(hi|hello|hey|good (morning|afternoon|evening)|salom|assalomu|assalom|привет|здравствуй\S*|добрый (день|вечер|утро)|салом|ассалому)(?![a-zа-я])/,
    bye: /^(bye|goodbye|good bye|see you|see ya|пока|до свидания|до встречи|всего доброго|xayr|hayr|ko‘rishguncha|ko'rishguncha|xayr salomat bo‘ling|хайр)( (bye|ещё раз|rahmat|спасибо|thanks))?[\s!.)]*$/,
    thanks: /(thank|thx|спасибо|благодар|rahmat|раҳмат|рахмат|tashakkur)/,
    compare: /(compare|comparison|\bvs\.?\b|versus|which is (better|cheaper)|difference between|сравни|сравнить|сравнение|что выгоднее|что дешевле|разница между|чем отлича|отличается|разниц|solishtir|qaysi biri arzon|qaysi biri foydali|qaysi biri yaxshi|farqi|солиштир)/,
    sep: /\s(?:vs\.?|versus|or|или|yoki|ёки|against|против)\s/,
    sepAnd: /\s(?:vs\.?|versus|or|или|yoki|ёки|against|против|and|и|va|bilan|with|с|от|from|dan)\s/,
    recommend: /(recommend|suggest|advise|what should i (buy|get)|посоветуй|порекоменд|что купить|подбери|что взять|tavsiya|maslahat|nima olay|nima olsam|тавсия|маслаҳат)/,
    deals: /(discount|deal|promo|on sale|\bsale\b|offers?\b|скидк|акци|распродаж|выгодн(ые|ых) предлож|chegirma|aksiya|чегирма|акция)/,
    biggest: /(biggest|largest|best|top|самые больш|самая больш|крупн|максимальн|eng katta|eng yaxshi|энг катта)/,
    cheapest: /(cheapest|cheaper|lowest|least expensive|inexpensive|best price|самый дешев|самая дешев|самое дешев|самые дешев|подешевле|дешевле|подешевле|дешев|недорог|выгодн|eng arzon|arzonroq|arzonrog'|arzon|энг арзон|арзон)/,
    price: /(price|cost|how much|сколько стоит|сколько стоят|почем|цен[аыу]|стоимост|narx|qancha|нарх|қанча|necha pul)/,
    where: /(where|which (store|shop|retailer)|где (купить|найти|продается|продаётся|есть)|в каком магазин|qayer|qaysi do'kon|қаер|қайси дўкон)/,
    validity: /(until when|valid until|how long|when does (it|the (promo|promotion|offer|deal)) end|expire|ends?\b|до како|до когда|сколько (еще|ещё) действ|когда законч|срок акции|qachongacha|qachon tugaydi|amal qiladi|қачонгача)/,
    add: /(add|put|save)\b.*(basket|cart|list)|добав|положи.*корзин|в корзину|savatga|(^|\s)qo'sh(ing|gin|ib|sang|a)?\S*\s*(iltimos)?\s*$|қўш\S*\s*$/,
    basketCost: /(my (basket|list|cart)|basket (cost|total)|моя корзина|моей корзин|мою корзину|сколько стоит (моя )?корзин|savatim|mening savat|савати)/,
    sizes: /(other sizes?|bigger|smaller|larger pack|smaller pack|другие размеры|другой размер|побольше|поменьше|больше упаковк|boshqa hajm|kattaroq|kichikroq)/,
    cheaperAlt: /(anything cheaper|something cheaper|cheaper (one|option|alternative)|есть дешевле|что-нибудь дешевле|подешевле|arzonrog'i|arzonroq(i| narsa)|арзонроғи)/,
    howBuy: /(how (do|can) i (buy|shop|purchase)|how to (buy|shop)|как купить|как покупать|как совершить покуп|qanday sotib olaman|qanday xarid|қандай сотиб)/,
    pron: /((^|[^a-zа-я'])(it|this|that|them|this one|that one|его|ее|это|этот|эту|этого|него|нее|bu|shu|uni|buni|shuni)(?![a-zа-я'])|^(and|а|va|и)(?![a-zа-я]))/,
    ord: /(first|second|third|1st|2nd|3rd|перв\S*|втор\S*|трет\S*|birinchi\S*|ikkinchi\S*|uchinchi\S*)/,
    retailerOnly: /^(and |а |va |и )?(at |in |в |на )?(korzinka|корзинк\S*|makro|макро|baraka|барак\S*|magnit|магнит\S*|go|го)\S*\s*(da|dachi|-chi|chi|\?)?\s*\??$/
  };
  const ordIdx = low => { const m = RX.ord.exec(low); if (!m) return -1; const w = m[1]; return /^(first|1st|перв|birinchi)/.test(w) ? 0 : /^(second|2nd|втор|ikkinchi)/.test(w) ? 1 : 2; };

  const SYN = { diaper: 'nappies', diapers: 'nappies', pampers: 'nappies' };
  // The full name of a product inside the question ("where is Borjomi pear lemonade cheaper"): the words of the name must not be read as pears,
  // as a budget ("365 kun") or as a question about freshness, so they are taken out before anything else is looked at.
  let NAMES = null, NAMES_OF = null;
  function nameIndex() {
    if (NAMES && NAMES_OF === N.products) return NAMES; NAMES = new Map(); NAMES_OF = N.products;
    ['ru', 'uz', 'en'].forEach(l => withLang(l, () => N.products.forEach(p => {
      if (!p.real) return; const k = N.norm(lowOf(N.cardName(p))), n = k.split(' ').length, b = p.brand ? N.norm(lowOf(p.brand)) : ''; // read like the question: "свёкла" and "свекла" are the same
      if (n < 2 || !(n >= 4 || (b && (' ' + k + ' ').includes(' ' + b + ' ')))) return; // "white sugar" is a kind of goods, not a name
      const a = NAMES.get(k); if (!a) NAMES.set(k, [p]); else if (!a.includes(p)) a.push(p);
    })));
    return NAMES;
  }
  function named(low) {
    if (RX.compare.test(low) || RX.sep.test(low)) return null;
    const words = low.split(' '), tok = [], src = []; words.forEach((w, i) => N.norm(w).split(' ').filter(Boolean).forEach(x => { tok.push(x); src.push(i); }));
    if (tok.length < 2) return null; const ix = nameIndex(); let best = null;
    for (let i = 0; i < tok.length - 1; i++) for (let j = Math.min(tok.length, i + 18); j > i + 1 && !(best && j - i <= best.n); j--) { const k = tok.slice(i, j).join(' '); if (ix.has(k)) best = { n: j - i, k, list: ix.get(k), a: src[i], b: src[j - 1] }; }
    if (best) best.rest = words.slice(0, best.a).concat(words.slice(best.b + 1)).join(' ').trim();
    return best;
  }
  A.parse = function (text, fb) {
    let low = lowOf(text).replace(/сахарн\S*\s+пес\S*|пес\S*\s+сахарн\S*|сахар\S*[ -]пес\S*/g, 'сахар'); const lang = A.detectLang(text, fb), nm = named(low); if (nm) low = nm.rest;
    const retailers = []; let rest = low;
    for (const [id, re] of RETAILER_RE) if (re.test(rest)) { retailers.push(id); rest = rest.replace(re, ' '); }
    const budget = parseBudget(low), sizes = parseSize(low);
    // "over 30% off", "скидки больше 30%", "30% dan ortiq" → promotions with a minimum discount
    let minDisc = null;
    const md = low.match(/(?:over|more than|at least|above|больше|более|свыше|от|не менее|kamida)?\s*(\d{1,2})\s*%\s*(?:off|discount|or more|\+|и больше|и более|скидк\S*|dan (?:ortiq|ko‘p|kop|yuqori)|va undan ko‘p|chegirma\S*)?/);
    if (md && (/(over|more than|at least|above|больше|более|свыше|от\s*\d|не менее|kamida|off|discount|скидк|ortiq|ko‘p|yuqori|chegirma|aksiya|акци|\+)/.test(low))) { minDisc = +md[1]; rest = rest.replace(md[0], ' '); }
    if (minDisc) rest = rest.replace(/\b(over|more than|at least|above|off|discounts?|deals?|or more)\b|больше|более|свыше|не менее|скидк\S*|акци\S*|\bот\b|dan|ortiq|ko‘p|yuqori|kamida|chegirma\S*|aksiya\S*/g, ' ');
    let q = rest.replace(SIZE_RE, ' ').replace(/(\d[\d\s]*(?:[.,]\d+)?)\s*(k(?![a-z'])|к(?![а-я])|тыс\S*|ming\S*|минг\S*|thousand)?\s*(uzs|сум\S*|so'?m\S*|сўм\S*|sum\b|soum)/g, ' ');
    if (budget) q = q.replace(/(under|below|less than|up to|within|budget|до|не дороже|в пределах|бюджет\S*|на|за|for)\s*\d[\d\s.,]*\s*(k(?![a-z'])|к(?![а-я])|тыс\S*|ming\S*|thousand)?/g, ' ').replace(/\d[\d\s.,]*\s*(k(?![a-z'])|к(?![а-я])|тыс\S*|ming\S*|минг\S*)\s*(gacha)?/g, ' ');
    const orig = {}; // stem → the word as typed: answers show the visitor's words, not the stems used for matching
    const toks = q.split(/[^\p{L}\p{N}'%.]+/u).map(w => w.replace(/^'+|'+$/g, '').replace(/\.+$/, '')).filter(Boolean)
      .filter(w => !STOP.has(w) && !RET_WORDS.test(w) && !(w.length === 1 && !/\d/.test(w)) && !/^(chi|-chi|dachi|da)$/.test(w))
      .map(w => { const st = stem(SYN[w] || w, lang); if (st !== w) orig[st] = w; return st; });
    if (nm) return { low, lang, retailers, budget, sizes, minDisc, toks: nm.k.split(' '), orig: {}, query: nm.k, named: nm.list };
    return { low, lang, retailers, budget, sizes, minDisc, toks, orig, query: toks.join(' ') };
  };

  /* ---------------- data access ---------------- */
  const realOffers = (pid, retailers) => N.offers(pid).filter(x => x.o.real && (!retailers || !retailers.length || retailers.includes(x.o.r)));
  const curOf = (pid, retailers) => realOffers(pid, retailers).filter(x => x.fresh !== 'outdated').sort((a, b) => a.price - b.price);
  const upcomingOf = (pid, retailers) => (N.upcoming || []).filter(o => o.p === pid && (!retailers || !retailers.length || retailers.includes(o.r)));
  const unitOf = (p, price) => { const u = N.unitInfo(p); return isFinite(u.div) && u.div > 0 ? price / u.div : NaN; };
  const best = (pid, retailers) => curOf(pid, retailers)[0] || null;
  A.data = { curOf, upcomingOf, realOffers, best };
  // The official national average for goods no chain prices ("рис", "картофель"); the search page shows it too
  A.officialAverage = function (l, q) { const sm = window.NARX_STAT ? statMatch(lowOf(q)) : []; return sm.length && !(beyondRaw(lowOf(q).split(/[^\p{L}\p{N}'%]+/u).filter(Boolean)) && N.searchScored(q).some(x => x.p.real && N.stats(x.p.id).count)) && !chainsHave(q, sm) ? withLang(l, () => P(esc(tt(l, 'statNoShop', { q }))) + statBlock(l, sm)) : ''; };

  const typed = (pq, s) => (pq.named ? N.cardName(pq.named[0]) : String(s || '').split(' ').map(w => (pq.orig && pq.orig[w]) || w).join(' '));
  let BRAND_IDX = null, TYPE_IDX = null;
  function typesIn(toks) {
    if (!TYPE_IDX) { TYPE_IDX = []; const L = window.NARX_I18N || {}, seen = new Set(); N.products.forEach(p => { if (!p.real || !p.type || seen.has(p.type)) return; seen.add(p.type); const names = [p.typeEn].concat((L.TY && L.TY[p.type]) || []).map(x => N.norm(x).split(' ').filter(w => w.length >= 3)); TYPE_IDX.push([p.type, [].concat.apply([], names), names.map(n => n[0]).filter(Boolean), names.filter(n => n.length === 1).map(n => n[0])]); }); }
    const hit = (w, t) => w === t || w.startsWith(t) || (t.length >= 4 && w.length >= 4 && t.startsWith(w)) || (t.length >= 5 && w.length >= 5 && t.slice(0, 5) === w.slice(0, 5));
    const out = new Set(), primary = new Set(), whole = new Set();
    // whole: the word IS a type's full one-word name ("sut" = milk), which beats longer names that merely start with it ("sut mahsulotlari")
    toks.map(t => N.norm(t)).filter(t => t.length >= 3 && !/^\d/.test(t)).forEach(t => TYPE_IDX.forEach(([id, ws, heads, singles]) => { if (ws.some(w => hit(w, t))) out.add(id); if (heads.some(w => hit(w, t))) primary.add(id); if (singles.includes(t)) whole.add(id); }));
    return whole.size ? whole : primary.size ? primary : out;
  }
  // ---- official national averages (Statistics Agency, js/stat-data.js): a reference for bazaar-type goods, never a store price
  const STAT_RX = [
    ['potatoes', /картош|картоф|kartosh|potato/], ['onions', /(^|\s)лук(\s|$|а|ом)|piyoz|onion/], ['carrots', /морков|sabzi|carrot/], ['cabbage', /капуст|karam|cabbage/],
    ['tomatoes', /помидор|томат|pomidor|tomato/], ['cucumbers', /огур|bodring|cucumber/], ['peppers', /болгарск|перец сладк|qalampir|bell pepper/], ['eggplant', /баклажан|baqlajon|aubergine|eggplant/],
    ['garlic', /чеснок|sarimsoq|garlic/], ['pumpkin', /тыкв|qovoq|pumpkin/], ['apples', /яблок|(^|\s)olma|apple/], ['pears', /груш|(^|\s)nok(\s|$|lar)|(^|\s)pears?(\s|$)/],
    ['grapes', /виноград|(^|\s)uzum|grape/], ['lemons', /лимон(?!ад)|limon(?!ad)|lemon(?!ade)/], ['melon', /дын[яи]|qovun|(^|\s)melons?(\s|$)/], ['watermelon', /арбуз|tarvuz|watermelon/],
    ['raisins', /кишмиш|изюм|mayiz|kishmish|raisin/], ['beef', /говяд|mol go.?sht|(^|\s)beef|(^|\s)мяс[оа](\s|$)|(^|\s)go.?sht(\s|$|i)|(^|\s)meat/], ['mutton', /баранин|qo.?y go.?sht|mutton|lamb|(^|\s)мяс[оа](\s|$)|(^|\s)go.?sht(\s|$|i)|(^|\s)meat/], ['poultry', /куриц|курин|птиц|tovuq|parranda|chicken|poultry/],
    ['fish', /рыб[аыу]|(^|\s)baliq|(^|\s)fish/], ['milk', /молок|(^|\s)sut(\s|$|i)|(^|\s)milk/], ['eggs', /яйц|яиц|tuxum|(^|\s)eggs?(\s|$)/], ['butter', /сливочн|sariyog|(^|\s)butter/],
    ['sunflower-oil', /подсолнечн|kungaboqar|sunflower/], ['cotton-oil', /хлопков|paxta yog|cotton/], ['rice', /(^|\s)рис(\s|$|а)|guruch|(^|\s)rice/], ['flour-top', /(^|\s)мук[аиу]|(^|\s)un(\s|$|i)|flour/],
    ['bread', /хлеб|лепёшк|лепешк|(^|\s)non(\s|$|i)|bread/], ['sugar', /сахар|shakar|sugar/], ['beans', /фасол|loviya|(^|\s)beans?(\s|$)/], ['peas', /горох|no.?xat|(^|\s)peas(\s|$)/], ['mung', /(^|\s)маш(\s|$)|(^|\s)mosh|mung/]
  ];
  const BAZAAR_RX = /базар|рынок|рынке|рынк|bozor|bazaar|(^|\s)market|dehqon|деххан|дехкан|чорсу|chorsu|алайск|oloy/;
  function statMatch(low) {
    const ST = window.NARX_STAT; if (!ST) return [];
    const ids = STAT_RX.filter(([, rx]) => rx.test(low)).map(([id]) => id);
    if (ids.includes('flour-top')) ids.push('flour-first');
    return ST.rows.filter(r => ids.includes(r[0]));
  }
  // Which goods count as "a chain has a price for it": canned beef is not beef, rice flour is not rice
  const VEG = ['potatoes', 'onions', 'carrots', 'cabbage', 'tomatoes', 'cucumbers', 'peppers', 'eggplant', 'garlic', 'pumpkin'], FRU = ['apples', 'pears', 'grapes', 'lemons', 'melon', 'watermelon'];
  const nm = p => (p.nameRu || p.name || '').toLowerCase();
  const isFresh = (id, p) => (VEG.includes(id) ? p.cat === 'vegetables' : FRU.includes(id) ? p.cat === 'fruits' : ({
    beef: p.cat === 'meat' && p.type !== 'chicken', mutton: p.cat === 'meat' && p.type !== 'chicken', poultry: p.type === 'chicken', fish: p.cat === 'fish', rice: p.type === 'rice', raisins: /изюм|кишмиш/.test(nm(p)),
    milk: p.type === 'milk', eggs: p.type === 'eggs', butter: p.type === 'butter', 'sunflower-oil': p.type === 'oil', 'cotton-oil': /хлопков/.test(nm(p)), sugar: p.type === 'sugar', bread: p.type === 'bread', 'flour-top': p.type === 'flour', 'flour-first': p.type === 'flour',
    beans: p.type === 'groats' && /фасол/.test(nm(p)), peas: p.type === 'groats' && /горох|нут/.test(nm(p)), mung: p.type === 'groats' && /маш/.test(nm(p)) })[id]);
  // "apple juice", "sour cream crisps": the name of a raw product together with other words that lead to goods with prices is a question about those goods
  const RAWWORD = /^(свеж|домашн|спел|fresh|ripe|yangi|toza|uy$|kg$|кг$|kilo|килограмм|litr|литр|l$|л$|dona|шт|цен|стои|narx|price|1$)/;
  const beyondRaw = toks => toks.some(w => !/^\d/.test(w) && !RAWWORD.test(w) && !STAT_RX.some(([, rx]) => rx.test(' ' + w + ' ')));
  function chainsHave(q, sm) { // does any chain price what the query asks for?
    return N.searchScored(q).some(x => x.p.real && sm.some(r => isFresh(r[0], x.p)) && N.stats(x.p.id).count);
  }
  const MONS = { en: ['January','February','March','April','May','June','July','August','September','October','November','December'], ru: ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'], uz: ['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'] };
  const statMonth = l => { const ST = window.NARX_STAT, [y, m] = ST.month.split('-').map(Number); return MONS[l][m - 1] + ' ' + y; };
  const statUnit = (l, u) => ({ kg: ['per kg', 'за кг', 'kg uchun'], l: ['per litre', 'за литр', 'litr uchun'], '10pc': ['per 10 eggs', 'за 10 штук', '10 dona uchun'] })[u][LI[l]];
  const statName = (l, r) => r[{ en: 1, ru: 2, uz: 3 }[l]];
  function statBlock(l, rows) {
    const ST = window.NARX_STAT;
    return P('<b>' + esc(tt(l, 'statAvg', { m: statMonth(l) })) + '</b>') + '<ul class="as-list">' + rows.map(r => '<li>' + esc(statName(l, r)) + ' — <b>' + esc(N.fmt(r[6])) + ' ' + esc(N.t('cur')) + '</b> ' + esc(statUnit(l, r[4])) + ' <span class="as-m">(' + esc(tt(l, 'statPrev')) + ': ' + esc(N.fmt(r[5])) + ')</span></li>').join('') + '</ul>' +
      P('<span class="as-m">' + esc(tt(l, 'statNote')) + ' <a href="' + esc(ST.url) + '" target="_blank" rel="noopener">siat.stat.uz</a> · <a href="#staples">' + esc(tt(l, 'statAll')) + '</a></span>');
  }
  const statLine = (l, rows) => rows.length ? P('<span class="as-m">' + esc(tt(l, 'statLine', { m: statMonth(l), v: rows.map(r => statName(l, r) + ' ' + N.fmt(r[6]) + ' ' + N.t('cur') + ' ' + statUnit(l, r[4])).join('; ') })) + ' · <a href="#staples">siat.stat.uz</a></span>') : '';
  function findProducts(pq, opts) {
    if (!BRAND_IDX) { BRAND_IDX = new Map(); N.products.forEach(p => { if (p.real && p.brand) BRAND_IDX.set(N.norm(p.brand), p.brand); }); }
    opts = opts || {};
    let q = pq.query, partial = null, dym = null;
    if (pq.named) { // the product was named in full
      let l = pq.named; const sz = pq.sizes[0], f = sz ? l.filter(p => p.qty === sz.qty && p.unit === sz.unit) : []; if (f.length) l = f;
      const all = l.map(p => ({ p, score: 99, name: 99, strong: 1, exact: 1, n: 1 })).sort((a, b) => (N.stats(b.p.id).count > 0) - (N.stats(a.p.id).count > 0) || N.stats(b.p.id).chains.length - N.stats(a.p.id).chains.length);
      return { q, partial, dym, real: pq.retailers.length ? all.filter(x => realOffers(x.p.id, pq.retailers).length || upcomingOf(x.p.id, pq.retailers).length) : all, demo: [], all, anyRetailer: all };
    }
    let res = q ? N.searchScored(q) : [];
    if (q && !res.length && !opts.strict) {
      // keep the largest set of words that still finds something: brand names first, then the others in order
      const words = pq.toks.filter(t => !/^\d+$/.test(t) && N.knownWord(t)).sort((a, b) => (BRAND_IDX.has(N.norm(b)) ? 1 : 0) - (BRAND_IDX.has(N.norm(a)) ? 1 : 0));
      const kept = []; words.forEach(w => { if (N.searchScored(kept.concat(w).join(' ')).length) kept.push(w); });
      if (kept.length && kept.length < pq.toks.length) { res = N.searchScored(kept.join(' ')); if (res.length) partial = kept.join(' '); }
      if (!res.length && pq.toks.length <= 2) { dym = N.didYouMean(q); if (dym && dym !== N.norm(q)) { const r2 = N.searchScored(dym); if (r2.length) { res = r2; partial = dym; } } }
    }
    // precision tiers: every word matched exactly (or as a prefix) in the name or product type, then fuzzy name/type matches
    if (res.length) {
      const n = res[0].n, t1 = res.filter(x => x.exact === n), t2 = res.filter(x => x.strong === n);
      res = t1.length ? t1 : t2.length ? t2 : opts.strict ? [] : res;
      const types = typesIn(pq.toks); // the query names a product type (milk, yogurt…): prefer it over names that merely contain the word
      if (types.size) { const f = res.filter(x => types.has(x.p.type)); if (f.length) res = f; }
      const brands = pq.toks.map(t => BRAND_IDX.get(N.norm(t))).filter(Boolean); // a brand name narrows to that brand
      if (brands.length) { const f = res.filter(x => brands.includes(x.p.brand)); if (f.length) res = f; }
      if (!types.size && !brands.length && res.length > 1) { const k = N.kindOf(q), v = res.map(k), top = Math.max(...v); if (top >= 2) res = res.filter((x, i) => v[i] >= top - 1); }
    }
    if (pq.sizes.length) {
      const sz = pq.sizes[0], f = res.filter(x => x.p.qty === sz.qty && (x.p.unit === sz.unit || (sz.unit === 'g' && x.p.perKg && sz.qty === 1000)));
      if (f.length) res = f;
    }
    let real = res.filter(x => x.p.real), demo = res.filter(x => !x.p.real);
    const anyRetailer = real;
    if (pq.retailers.length) real = real.filter(x => realOffers(x.p.id, pq.retailers).length || upcomingOf(x.p.id, pq.retailers).length);
    return { q, partial, dym, real, demo, all: res, anyRetailer };
  }

  /* ---------------- answer building ---------------- */
  function link(href, label) { return '<a href="' + esc(href) + '">' + esc(label) + '</a>'; }
  const P = s => '<p>' + s + '</p>';
  function retLabel(o) { const r = N.R[o.r]; return N.rname(r); }
  const statusLabel = o => N.t('sl.' + N.statusKey(o));
  // the goods stand on the same little shelf as in the basket; the picture repeats the link beside it, so screen readers skip it
  const shelf = p => '<a class="as-pic bk-i" href="#p-' + esc(p.id) + '" tabindex="-1" aria-hidden="true">' + N.pic(p) + '</a>';
  const packLine = p => [N.pack(p), p.brand && p.brand !== 'Unbranded' && !N.cardName(p).includes(p.brand) ? p.brand : null].filter(Boolean).join(', ');
  function offerRow(l, x, opts) {
    opts = opts || {};
    const p = x.p, o = x.o, u = N.unitInfo(p), up = unitOf(p, x.price), one = opts.name === false;
    const disc = o.regular > o.price && o.discount != null ? ' <span class="as-w"><s>' + esc(N.fmt(o.regular)) + '</s> <span class="as-d">−' + o.discount + '%</span></span>' : '';
    const mech = o.mechanic && N.mechLabel ? ' <span class="as-d">' + esc(N.mechLabel(o.mechanic)) + '</span>' : '';
    const price = '<span class="as-pr"><b' + (opts.low ? ' class="low"' : '') + '>' + esc(N.fmt(x.price)) + '</b> <small>' + esc(N.t('cur')) + '</small>' + disc + mech + '</span>' + (isFinite(up) && Math.abs(u.div - 1) > .001 ? ' <span class="as-m">' + esc(N.fmt(up)) + ' / ' + esc(u.label) + '</span>' : '');
    const dates = o.validUntil ? (o.validFrom ? N.period(o.validFrom, o.validUntil) : N.t('pr.until', { d: N.isoDate(o.validUntil) })) : null;
    const chain = '<span class="rm" style="--c:' + N.rcol(o.r) + '">' + esc(retLabel(o)) + '</span> ', about = '<span class="as-m">' + esc([N.branch(x.s), dates].filter(Boolean).join(', ')) + '</span> <span class="as-m">' + esc(statusLabel(o) + ', ' + low1(N.t('rd.collectedAt', { t: N.when(o) }))) + '</span>';
    if (one) return '<div class="as-p one"><span class="as-pt">' + chain + about + '</span> <span class="as-pe">' + price + '</span></div>';
    return '<div class="as-p">' + shelf(p) + '<span class="as-pt"><a href="#p-' + esc(p.id) + '">' + esc(N.cardName(p)) + '</a> <span class="as-m">' + esc(packLine(p)) + '</span> ' + price + '</span> <span class="as-src">' + chain + about + '</span></div>';
  }
  const low1 = s => s.charAt(0).toLowerCase() + s.slice(1);
  function productBlock(l, p, retailers, refs) {
    refs.push(p.id);
    const cur = curOf(p.id, retailers), up = upcomingOf(p.id, retailers);
    let h = '<div class="as-h">' + shelf(p) + '<span class="as-pt">' + link('#p-' + p.id, N.cardName(p)) + ' <span class="as-m">' + esc(packLine(p)) + '</span></span></div>';
    if (!p.real) return h + P(esc(tt(l, 'demoOnly', { name: N.pname(p) })));
    if (!cur.length && retailers && retailers.length && curOf(p.id).length) {
      h += P(esc(tt(l, 'notAt', { r: retailers.map(r => N.rname(N.R[r])).join(', ') })));
      retailers = null; return h + productBlock(l, p, null, []).replace(/^<div class="as-h">.*?<\/div>/, '');
    }
    if (cur.length) {
      h += cur.map(x => offerRow(l, x, { name: false, low: cur.length > 1 && x.price === cur[0].price })).join('');
      const rs = Array.from(new Set(cur.map(x => retLabel(x.o))));
      h += P(esc(cur.length > 1 ? tt(l, 'nRetailers', { n: cur.length, p: N.uzs(cur[0].price), r: retLabel(cur[0].o) }) : tt(l, 'onlyOne', { r: rs[0] })) + ' <span class="as-m">' + esc(tt(l, cur.every(x => x.o.r === 'magnit') ? 'shopNote' : cur.some(x => x.o.r === 'magnit') ? 'mixNote' : 'chainNote')) + '</span>');
    } else {
      const last = realOffers(p.id, retailers).sort((a, b) => b.o.t - a.o.t)[0];
      if (last) h += P(esc(tt(l, 'noCurrent', { name: N.pname(p), p: N.uzs(last.price), r: retLabel(last.o), d: N.when(last.o), why: last.o.expired ? tt(l, 'whyEnded', { d: N.isoDate(last.o.validUntil) }) : tt(l, 'whyOld') })));
    }
    up.forEach(o => { h += P(esc(tt(l, 'upcoming', { d: N.isoDate(o.validFrom), r: retLabel(o) + ' (' + N.branch(N.ST[o.s]) + ')', p: N.uzs(o.price) }))); });
    return h;
  }
  function listBlock(l, items, refs, max) {
    return '<div class="as-list">' + items.slice(0, max || 5).map(x => { refs.push(x.p.id); return offerRow(l, x); }).join('') + '</div>';
  }
  // rank real products by current best price per unit (dominant unit) or per pack
  function rankByUnit(prods, retailers) {
    const rows = prods.map(p => { const b = best(p.id, retailers); return b ? Object.assign({}, b, { up: unitOf(p, b.price), ul: N.unitInfo(p).label }) : null; }).filter(Boolean);
    const cnt = {}; rows.forEach(r => { if (isFinite(r.up)) cnt[r.ul] = (cnt[r.ul] || 0) + 1; });
    const dom = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    if (dom && cnt[dom] >= Math.max(2, rows.length * 0.6)) return { unit: dom, rows: rows.filter(r => r.ul === dom && isFinite(r.up)).sort((a, b) => a.up - b.up || a.price - b.price).concat(rows.filter(r => !(r.ul === dom && isFinite(r.up))).sort((a, b) => a.price - b.price)) };
    return { unit: null, rows: rows.sort((a, b) => a.price - b.price) };
  }
  const chipsFor = (l, keys) => keys.map(k => tt(l, k));
  const contactHtml = l => P(esc(tt(l, 'handoff', { e: C.email })).replace(esc(C.email), '<a href="mailto:' + C.email + '">' + C.email + '</a>') + ' <button type="button" class="as-copy" data-copy="' + C.email + '">' + esc(tt(l, 'copyEmail')) + '</button>');
  const FAQ_RE = C.FAQ.map(f => [f, new RegExp(f.kw.source.replace(/ё/g, 'е'), f.kw.flags)]);
  function faqMatch(low) { const noRet = low.replace(/(korzinka|корзинк\S*|makro|макро|magnit|магнит\S*)(\s*(go|го|mahalla|махалла))?\s*/g, '').replace(/\s+/g, ' '); return FAQ_RE.filter(([f, re]) => re.test(low) || re.test(noRet)).map(x => x[0]); }
  const faqHtml = (l, f) => P(esc(f.a[LI[l]]).replace(esc(C.email), '<a href="mailto:' + C.email + '">' + C.email + '</a>'));
  function staleNote(l) {
    const anyCur = N.real && N.real.obs.some(o => N.obsFresh(o) !== 'outdated');
    return anyCur ? '' : P('<span class="as-m">' + esc(tt(l, 'outdatedData', { d: '15 ' + N.mon(11) + ' 2026' })) + '</span>');
  }

  /* ---------------- main local answer ---------------- */
  A.answer = function (text, ctx) {
    ctx = ctx || {};
    // "Hi, how much is milk?" — a greeting in front of a question is not part of the question
    const rest = String(text || '').trim().replace(/^\s*(hi|hello|hey|salom|assalomu alaykum|assalom|привет|здравствуйте|здравствуй|салом)(?![a-zа-яё])[\s,!.]*/i, '');
    if (rest && rest !== String(text || '').trim() && /[a-zа-яё]{2}/i.test(rest)) text = rest;
    const pq = A.parse(text, ctx.lang || S.lang), l = pq.lang, low = pq.low;
    return withLang(l, () => answerIn(l, pq, low, ctx));
  };
  const CHAINS_RX = /(какие|какими|сколько|каких).{0,20}(сет[ьия]|магазин|супермаркет).{0,30}(сравнива|цен)|сколько.{0,20}(товар|продукт|позици)|(qaysi|nechta).{0,14}(do.?kon|tarmoq|supermarket).{0,24}(solishtir|narx)|(nechta|qancha).{0,8}(mahsulot|tovar)|(which|what|how many) (stores|chains|shops|supermarkets|retailers).{0,24}(cover|compare|price|have|include)|how many (products|items|goods|prices)/;
  function chainsAnswer(l) {
    const n = new Map(); let total = 0, multi = 0;
    N.products.forEach(p => { if (!p.real) return; const c = N.stats(p.id).chains; if (!c.length) return; total++; if (c.length > 1) multi++; c.forEach(x => n.set(x.s.r, (n.get(x.s.r) || 0) + 1)); });
    const list = Array.from(n.entries()).sort((a, b) => b[1] - a[1]).map(([r, k]) => N.rname(N.R[r]) + ' (' + N.fmt(k) + ')').join(', ');
    return P(esc(tt(l, 'chains', { n: n.size, list, t: N.fmt(total), m: N.fmt(multi) }))) + P(esc(tt(l, 'noPartner')) + ' <a href="#methodology">' + esc(N.t('ab.dataMore')) + '</a>');
  }
  function answerIn(l, pq, low, ctx) {
    const refs = [], out = { lang: l, refs, chips: [], kind: 'unknown', ctx: Object.assign({}, ctx, { lang: l }) };
    const done = (kind, html, chips, extra) => Object.assign(out, { kind, html: html + (/(product|list|compare|budget|deals|category|cheaper|sizes)/.test(kind) ? staleNote(l) : ''), chips: chips || [] }, extra || {});
    if (!low && !pq.named) return done('help', P(esc(tt(l, 'hello'))), T.chips[LI[l]].slice(0, 4));
    const intents = {}; Object.keys(RX).forEach(k => { if (k !== 'sep') intents[k] = RX[k].test(low); });
    const faqs = faqMatch(low);
    if (pq.minDisc) intents.deals = true;
    const followRetailer = RX.retailerOnly.test(low) && !!ctx.q;
    if (followRetailer) { pq.query = ctx.q; pq.toks = ctx.q.split(' '); }
    const fp0 = pq.query ? findProducts(pq, { strict: true }) : null;
    const hit = fp0 && (faqs.length ? fp0.real.concat(fp0.demo).some(x => x.exact === x.n) : (fp0.real.length || fp0.demo.length) > 0);
    const hasQuery = !!hit;
    if (!hasQuery && faqs.length) pq.query = '';
    // greetings / thanks (only when nothing else is asked)
    const pureGreet = intents.greet && !/[a-zа-яёʻ‘’'0-9]/i.test(low.replace(RX.greet, '').replace(/\b(narx|there|everyone|all|bot|claude|друзья|всем|hammaga|do‘stlar)\b/gi, ''));
    if (intents.greet && (!hasQuery || pureGreet) && !faqs.length && low.split(' ').length <= 4) return done('greet', P(esc(tt(l, 'hello'))), T.chips[LI[l]].slice(0, 4));
    if (CHAINS_RX.test(low) && !/сто[ия]т|costs?\b/.test(low) && !typesIn(pq.toks.filter(w => !/^(products?|items?|goods|cover\S*|includes?)$/.test(w))).size) return done('faq', chainsAnswer(l), chipsFor(l, ['f_deals', 'f_sources']));
    if (intents.bye && !hasQuery) return done('thanks', P(esc(tt(l, 'bye'))), []);
    // Havas: stores are mapped, prices are not collected — say so instead of guessing
    if (/(^|[^a-zа-я])(havas|хавас|xavas)/.test(low) && !hasQuery && !/(магазин|store|shop|do.?kon|филиал|filial|адрес|address|manzil|рядом|near|yaqin|где|where|qayer)/.test(low) && N.locFind && N.locFind('') && !N.locFind(low).district) {
      const hv = N.locFind && N.locFind('') ? N.locFind('havas', { limit: 2000 }) : null;
      if (hv && hv.brand) return done('retailer', P(esc(tt(l, 'havas', { n: N.fmt(hv.total) }))) + P('<a href="#stores">' + esc(tt(l, 'havasMap')) + '</a>'), []);
    }
    if (intents.thanks && !hasQuery && low.split(' ').length <= 5) return done('thanks', P(esc(tt(l, 'thanks'))), chipsFor(l, ['f_deals', 'f_basket']));

    // follow-up resolution
    const focus = ctx.focus && N.P[ctx.focus] ? ctx.focus : null;
    const oi = ordIdx(low), fromList = oi >= 0 && ctx.list && ctx.list[oi] ? ctx.list[oi] : null;
    const short = low.split(' ').length <= 5;
    const refersBack = !followRetailer && !hasQuery && (!faqs.length || /stock|availab|налич|mavjud|bormi/.test(low) && intents.pron) && (intents.pron || oi >= 0 || intents.validity || intents.add || intents.cheaperAlt || intents.sizes || (short && (intents.price || intents.where || intents.cheapest))) || fromList;
    const target = fromList || (refersBack && focus) || null;

    // policy questions (delivery, payment, warranty, returns, ordering) — never invent; add product facts if a product is named
    const pol = faqs.find(f => f.id === 'policies') || (faqs.find(f => f.id === 'buy'));
    if (pol && !intents.howBuy) {
      let h = faqHtml(l, pol);
      if (pol.id === 'policies') h += P(esc(l === 'ru' ? 'Сайты сетей: ' : l === 'uz' ? 'Tarmoq saytlari: ' : 'Retailer websites: ') + '<a href="https://www.korzinka.uz/">korzinka.uz</a> · <a href="https://www.makromarket.uz/">makromarket.uz</a> · <a href="https://barakamarket.uz/">barakamarket.uz</a> · <a href="https://magnit.uz/">magnit.uz</a>');
      if (hasQuery) { const fp = findProducts(pq); if (fp.real.length || fp.demo.length) { const p = (fp.real[0] || fp.demo[0]).p; h += P(esc(tt(l, 'policyIntro'))) + productBlock(l, p, pq.retailers, refs); out.ctx.focus = p.id; } }
      return done('policy', h + contactHtml(l), chipsFor(l, ['f_sources', 'f_deals']));
    }
    if (intents.howBuy && !hasQuery) return done('howbuy', P(esc(tt(l, 'howBuy'))) + faqHtml(l, C.faq('buy')), chipsFor(l, ['f_deals', 'f_basket']));
    // store locations: answered only from the store map data
    const storeQ = faqs.some(f => f.id === 'hours') || (intents.where && !intents.cheapest && !intents.price && !intents.deals && /(store|shop|branch|supermarket|магазин|филиал|супермаркет|do.?kon|дўкон|filial|korzink|makro|havas|xavas|magnit|корзинк|макро|хавас|магнит)/.test(low));
    // plain store questions ("Где магазины Makro?", "магазин рядом", "Chilonzor", "Havas") also go to the store map
    const storeWords = /(магазин|супермаркет|филиал|адрес|store|shop|supermarket|branch|address|location|do.?kon|дўкон|filial|manzil|рядом|ближайш|недалеко|\bnear|nearby|closest|yaqin|atrofimda|qayerda|где наход|where is|where are)/.test(low);
    const locR = N.locFind && N.locFind('') ? N.locFind(low) : null;
    const placeOnly = !!locR && !hasQuery && low.split(' ').length <= 3 && !/(weather|погод|ob-?havo|time|время|vaqt|news|новост|yangilik)/.test(low) && (locR.district || /^(havas|хавас|xavas)\W*$/.test(low.trim()));
    if ((storeQ || placeOnly || /^(yaqin\S*|near|nearby|near me|nearest|рядом|ближайш\S*)[\s?!.]*$/.test(low.trim()) || (storeWords && !intents.price && !intents.cheapest && !intents.deals)) && !hasQuery && N.locFind && N.locFind('')) return storesAnswer(l, low, done);
    // contact / human
    const contactF = faqs.find(f => f.id === 'contact');
    if (contactF && !hasQuery) return done('contact', faqHtml(l, contactF) + ' <p><button type="button" class="as-copy" data-copy="' + C.email + '">' + esc(tt(l, 'copyEmail')) + '</button></p>', chipsFor(l, ['f_sources']));

    // basket
    if (intents.add) {
      const pid = target || (hasQuery ? (() => { const fp = findProducts(pq); return fp.real[0] ? fp.real[0].p.id : fp.demo[0] ? fp.demo[0].p.id : null; })() : null) || focus;
      if (!pid) return done('add', P(esc(tt(l, 'addWhich'))), []);
      N.addToBasket(pid, 1, { quiet: true }); refs.push(pid); out.ctx.focus = pid;
      return done('add', P(esc(tt(l, 'added', { name: N.pname(N.P[pid]), l: N.bname(N.basket()) }))) + P(link('#basket', tt(l, 'openBasket'))), chipsFor(l, ['f_basket']), { action: 'added' });
    }
    if (intents.basketCost) {
      const items = N.basketItems(); if (!items.length) return done('basket', P(esc(tt(l, 'basketEmpty'))), []);
      const rows = N.basketByStore(items, { area: S.district || '', freshOnly: true }).filter(r => r.s.real).slice(0, 4);
      let h = P(esc(tt(l, 'basketSum', { l: N.bname(N.basket()), n: items.length })));
      const full = rows.filter(r => r.full);
      h += '<ul class="as-ul">' + rows.map(r => '<li>' + esc(full.includes(r) ? tt(l, 'basketFull', { s: N.rname(r.s.ret) + ' · ' + N.branch(r.s), t: N.uzs(r.total) }) : tt(l, 'basketStore', { s: N.rname(r.s.ret) + ' · ' + N.branch(r.s), t: N.uzs(r.total), h: r.have, n: items.length })) + '</li>').join('') + '</ul>';
      if (!full.length && rows.length) h += P(esc(tt(l, 'basketIncomplete')));
      return done('basket', h + P(link('#basket', tt(l, 'openBasket'))), []);
    }

    // follow-ups on a known product
    if (target && !hasQuery) {
      const p = N.P[target]; out.ctx.focus = target;
      if (intents.validity) {
        const cur = curOf(target, pq.retailers.length ? pq.retailers : null), up = upcomingOf(target);
        refs.push(target);
        if (!cur.length && !up.length) return done('product', productBlock(l, p, null, []), []);
        const say = (x, o = x.o) => { const v = { name: N.pname(p), r: retLabel(o) + ' (' + N.branch(x.s) + ')', f: o.validFrom ? N.isoDate(o.validFrom) : '', u: o.validUntil ? N.isoDate(o.validUntil) : '' };
          if (o.validityBasis === 'regular') return tt(l, 'validReg', v);
          return o.validUntil ? tt(l, o.validFrom ? 'validity' : 'validTill', v) + ' ' + daysLeftText(l, o.validUntil) : tt(l, 'validNo', v) + ' ' + tt(l, 'noDates'); };
        const h = cur.map(x => P(esc(say(x)))).join('') +
          up.map(o => P(esc(tt(l, 'upcoming', { d: N.isoDate(o.validFrom), r: retLabel(o), p: N.uzs(o.price) })))).join('');
        return done('validity', h, chipsFor(l, ['f_cheaper', 'f_add']));
      }
      if (intents.cheaperAlt || (intents.cheapest && !intents.price)) return cheaperAlt(l, p, refs, done);
      if (intents.sizes) return otherSizes(l, p, refs, done);
      return done('product', productBlock(l, p, pq.retailers, refs), chipsFor(l, ['f_when', 'f_cheaper', 'f_add']));
    }

    // FAQ / company info when no product is named
    if (faqs.length && !pq.query) {
      const f = faqs.find(x => x.id !== 'assistant') || faqs[0];
      let h = faqHtml(l, f);
      if (['contact', 'business', 'report', 'policies', 'hours', 'stock'].includes(f.id) && f.id !== 'contact') h += contactHtml(l);
      if (f.id === 'hours' || f.id === 'mahalla') h += P('<a href="https://www.korzinka.uz/">korzinka.uz</a> · <a href="https://www.makromarket.uz/">makromarket.uz</a> · <a href="https://barakamarket.uz/">barakamarket.uz</a> · <a href="https://magnit.uz/">magnit.uz</a>');
      return done('faq', h, chipsFor(l, f.id === 'sources' ? ['f_deals', 'f_contact'] : ['f_sources', 'f_deals']), { faq: f.id });
    }

    // compare
    const parts = low.split(intents.compare ? RX.sepAnd : RX.sep);
    if ((intents.compare || parts.length === 2) && parts.length >= 2) return compare(l, pq, parts, refs, done, out);
    if (intents.compare && ctx.list && ctx.list.length >= 2 && !pq.query) return compareProducts(l, ctx.list.slice(0, 2).map(id => N.P[id]), refs, done);
    if (intents.compare && !pq.query) return done('compare', P(esc(tt(l, 'cmpNeed'))), []);

    // retailer overview ("tell me about Makro")
    if (!pq.query && pq.retailers.length && !intents.deals && !pq.budget) return retailerInfo(l, pq.retailers[0], refs, done);

    // deals
    if (intents.deals && !pq.budget) return deals(l, pq, refs, done, out);

    // budget / recommendation
    if (pq.budget || (intents.recommend && pq.query)) {
      if (!pq.query) return done('budget', P(esc(tt(l, 'budgetAsk', { b: N.uzs(pq.budget) }))), chipsFor(l, ['f_deals']));
      return budgetAnswer(l, pq, refs, done, out);
    }

    // products (plus any matching FAQ such as stock or accuracy)
    if (pq.query) {
      const r = productAnswer(l, pq, refs, done, out, intents);
      const f = faqs.find(x => ['stock', 'accuracy', 'fresh', 'loyalty', 'hours', 'unit', 'discount'].includes(x.id));
      if (f && r.html) r.html += faqHtml(l, f);
      return r;
    }

    if (faqs.length) return done('faq', faqHtml(l, faqs[0]), []);
    if (intents.deals) return deals(l, pq, refs, done, out);
    if (pq.toks.length && !(intents.price || intents.cheapest || intents.where)) return done('unknown', P(esc(tt(l, 'unknown'))) + contactHtml(l), T.chips[LI[l]].slice(0, 3));
    if (intents.cheapest || intents.price) return done('help', P(esc(l === 'ru' ? 'Какой товар вас интересует? Например: молоко, йогурт, шоколад.' : l === 'uz' ? 'Qaysi mahsulot qiziqtiradi? Masalan: sut, yogurt, shokolad.' : 'Which product are you interested in? For example: milk, yogurt, chocolate.')), T.chips[LI[l]].slice(0, 3));
    return done('unknown', P(esc(tt(l, 'unknown'))) + contactHtml(l), T.chips[LI[l]].slice(0, 3));
  }
  function daysLeftText(l, until) {
    const end = new Date(until + 'T23:59:59+05:00').getTime(), left = Math.ceil((end - Date.now()) / 864e5);
    return left <= 1 ? tt(l, 'endsToday') : tt(l, 'daysLeft', { n: left });
  }
  function productAnswer(l, pq, refs, done, out, intents) {
    const sm = statMatch(pq.low);
    if (sm.length && BAZAAR_RX.test(pq.low)) return done('stat', statBlock(l, sm), chipsFor(l, ['f_deals']));
    if (!sm.length && BAZAAR_RX.test(pq.low) && window.NARX_STAT) { const key = ['potatoes', 'onions', 'carrots', 'tomatoes', 'beef', 'mutton', 'poultry', 'eggs', 'milk', 'rice', 'sugar', 'sunflower-oil']; return done('stat', statBlock(l, window.NARX_STAT.rows.filter(r => key.includes(r[0]))), chipsFor(l, ['f_deals'])); }
    const fp = findProducts(pq);
    const shopping = intents.price || intents.cheapest || intents.where || intents.deals || intents.recommend || intents.compare || !!pq.budget;
    const top0 = (fp.real[0] || fp.demo[0]), brandHit = pq.toks.some(t => BRAND_IDX && BRAND_IDX.has(N.norm(t)));
    if (top0 && !shopping && !brandHit && !sm.length && (fp.partial || top0.exact < top0.n)) return done('unknown', P(esc(tt(l, 'unknown'))) + contactHtml(l), T.chips[LI[l]].slice(0, 3));
    out.ctx.q = fp.partial || pq.query;
    let pre = fp.partial && fp.partial !== N.norm(pq.query) ? P('<span class="as-m">' + esc(fp.dym && fp.partial === fp.dym ? tt(l, 'didYouMean', { q: fp.dym }) : tt(l, 'searchedFor', { q: typed(pq, fp.partial), full: typed(pq, pq.query) })) + '</span>') : '';
    if (!fp.real.length && pq.retailers.length && fp.anyRetailer.length) {
      const rq = Object.assign({}, pq, { retailers: [] }), ranked = rankByUnit(fp.anyRetailer.map(x => x.p), null);
      out.ctx.list = ranked.rows.slice(0, 5).map(r => r.p.id); out.ctx.focus = out.ctx.list[0];
      return done('list', pre + P(esc(tt(l, 'notAtList', { q: typed(pq, pq.query), r: pq.retailers.map(r => N.rname(N.R[r])).join(', ') }))) + listBlock(l, ranked.rows, refs, 5), chipsFor(l, ['f_add']));
    }
    if (!fp.real.length && !fp.demo.length) {
      // a category name?
      const cats = N.searchCats(pq.query);
      if (cats.length) return categoryAnswer(l, cats[0], pq, refs, done, out);
      const productLike = pq.toks.length && pq.toks.length <= 2 && !/[?？]/.test(pq.low);
      if (!(intents.price || intents.cheapest || intents.where || intents.deals || intents.recommend || productLike)) return done('unknown', P(esc(tt(l, 'unknown'))) + contactHtml(l), T.chips[LI[l]].slice(0, 3));
      if (sm.length) return done('stat', statBlock(l, sm), chipsFor(l, ['f_deals']));
      return done('notfound', P(esc(tt(l, 'notFound', { q: typed(pq, pq.query) }))) + P(esc(tt(l, 'coverage'))), chipsFor(l, ['f_deals', 'f_sources']));
    }
    if (!fp.real.length) { const p = fp.demo[0].p; out.ctx.focus = p.id; return done('demo', pre + productBlock(l, p, null, refs) + P(esc(tt(l, 'coverage'))), chipsFor(l, ['f_deals'])); }
    let reals = fp.real;
    // "lemons" means the fruit, not lemonade: a question about a raw product is answered with that product when a chain has it
    if (sm.length && !pq.named && !beyondRaw(pq.toks)) { const raw = N.searchScored(pq.query).filter(x => x.p.real && sm.some(r => isFresh(r[0], x.p)) && N.stats(x.p.id).count); if (raw.length) reals = raw; }
    if (sm.length && !pq.budget && !(beyondRaw(pq.toks) && !fp.partial && reals.some(x => N.stats(x.p.id).count)) && !chainsHave(pq.query, sm)) return done('stat', P(esc(tt(l, 'statNoShop', { q: typed(pq, pq.query) }))) + statBlock(l, sm) + P(linkSearch(l, typed(pq, pq.query), reals.length)), chipsFor(l, ['f_deals']));
    const top = reals[0], second = reals[1];
    const single = reals.length === 1 || (top.name >= pq.toks.length && top.score - (second ? second.score : 0) >= 2.5 && !intents.cheapest);
    if (single) {
      out.ctx.focus = top.p.id; out.ctx.list = [top.p.id];
      return done('product', pre + productBlock(l, top.p, pq.retailers, refs), chipsFor(l, ['f_when', 'f_cheaper', 'f_add', 'f_sizes']));
    }
    const ranked = rankByUnit(reals.map(x => x.p), pq.retailers);
    if (!ranked.rows.length) { const p = top.p; out.ctx.focus = p.id; return done('product', pre + productBlock(l, p, pq.retailers, refs), []); }
    out.ctx.list = ranked.rows.slice(0, 5).map(r => r.p.id); out.ctx.focus = out.ctx.list[0];
    const hq = typed(pq, fp.partial || pq.query); // after a widened search the header names what was actually searched
    const head = reals.length <= 3 ? tt(l, 'few', { q: hq }) : ranked.unit ? tt(l, 'many', { n: reals.length, q: hq, u: ranked.unit }) : tt(l, 'manyPack', { n: reals.length, q: hq });
    return done('list', pre + P(esc(head)) + listBlock(l, ranked.rows, refs, 5) + (reals.length > 5 ? P(linkSearch(l, typed(pq, pq.query), reals.length)) : '') + statLine(l, sm), chipsFor(l, ['f_add', 'f_deals']));
  }
  const linkSearch = (l, q, n) => '<a href="#products" data-pq="' + esc(q) + '">' + esc(tt(l, 'seeAll', { n })) + '</a>';
  function categoryAnswer(l, c, pq, refs, done, out) {
    const prods = N.products.filter(p => p.real && (p.cat === c.id || (N.C[p.cat] && N.C[p.cat].parent === c.id)));
    if (!prods.length) return done('notfound', P(esc(tt(l, 'notFound', { q: typed(pq, pq.query) }))) + P(esc(tt(l, 'coverage'))), chipsFor(l, ['f_deals']));
    const ranked = rankByUnit(prods, pq.retailers);
    out.ctx.list = ranked.rows.slice(0, 5).map(r => r.p.id); out.ctx.focus = out.ctx.list[0]; out.ctx.q = pq.query;
    return done('category', P(esc(tt(l, 'catList', { n: prods.length, c: N.cname ? N.cname(c) : c.name, u: ranked.unit || N.t('u.piece') }))) + listBlock(l, ranked.rows, refs, 5) + P('<a href="#cat-' + esc(c.id) + '">' + esc(N.cname ? N.cname(c) : c.name) + ' →</a>'), chipsFor(l, ['f_deals']));
  }
  function compare(l, pq, parts, refs, done, out) {
    // inherit words from the first part when the second is only a size ("Danone 270 g or 670 g")
    const pp = parts.slice(0, 2).map(s => A.parse(s, l));
    const weak = x => !x.query || !findProducts(x, { strict: true }).real.length;
    if (pp[1].sizes.length && weak(pp[1]) && pp[0].query) { pp[1].query = pp[0].query; pp[1].toks = pp[0].toks; }
    if (pp[0].sizes.length && weak(pp[0]) && pp[1].query) { pp[0].query = pp[1].query; pp[0].toks = pp[1].toks; }
    const prods = [];
    for (const x of pp) {
      if (!x.query) return done('compare', P(esc(tt(l, 'cmpNeed'))), []);
      const fp = findProducts(x);
      const withPrice = fp.real.map(r => r.p).filter(p => best(p.id, x.retailers));
      if (!withPrice.length) return done('compare', P(esc(tt(l, 'cmpMissing', { q: x.query + (x.sizes[0] ? ' ' + N.fmt(x.sizes[0].qty) + (x.sizes[0].unit === 'g' ? ' g' : x.sizes[0].unit === 'ml' ? ' ml' : '') : '') }))) + P(esc(tt(l, 'coverage'))), []);
      prods.push(rankByUnit(withPrice, x.retailers).rows[0].p);
    }
    if (prods[0].id === prods[1].id) { out.ctx.focus = prods[0].id; return done('product', productBlock(l, prods[0], null, refs), []); }
    return compareProducts(l, prods, refs, done, out);
  }
  function compareProducts(l, prods, refs, done, out) {
    const rows = prods.map(p => { const b = best(p.id); return { p, b, up: b ? unitOf(p, b.price) : NaN, ul: N.unitInfo(p).label }; });
    if (out) { out.ctx.list = prods.map(p => p.id); out.ctx.focus = prods[0].id; }
    let h = '<div class="as-list">' + rows.map(r => { refs.push(r.p.id); return r.b ? offerRow(l, r.b) : '<div class="as-p">' + shelf(r.p) + '<span class="as-pt">' + link('#p-' + r.p.id, N.pname(r.p)) + '</span></div>'; }).join('') + '</div>';
    const [a, b] = rows;
    if (a.b && b.b) {
      if (a.ul === b.ul && isFinite(a.up) && isFinite(b.up)) {
        if (Math.round(a.up) === Math.round(b.up)) h += P(esc(tt(l, 'cmpEqual', { u: a.ul })));
        else { const [x, y] = a.up < b.up ? [a, b] : [b, a]; h += P('<b>' + esc(tt(l, 'cmpUnit', { a: N.pname(x.p), u: x.ul, ua: N.uzs(x.up), ub: N.uzs(y.up), pct: Math.round((1 - x.up / y.up) * 100) })) + '</b>'); }
      } else {
        h += P(esc(tt(l, 'cmpUnits')));
        const [x, y] = a.b.price <= b.b.price ? [a, b] : [b, a]; h += P(esc(tt(l, 'cmpPack', { a: N.pname(x.p), pa: N.uzs(x.b.price), pb: N.uzs(y.b.price) })));
      }
      h += P('<span class="as-m">' + esc(tt(l, 'cmpNote')) + '</span>');
      h += P('<a href="#vs-' + esc(prods.map(p => p.id).join('~')) + '">' + esc(l === 'ru' ? 'Сравнить подробно' : l === 'uz' ? 'Batafsil solishtirish' : 'Detailed comparison') + ' →</a>');
    }
    return done('compare', h, chipsFor(l, ['f_add', 'f_when']));
  }
  function deals(l, pq, refs, done, out) {
    let prods = N.products.filter(p => p.real);
    let scope = '';
    if (pq.query) {
      const fp = findProducts(pq); let ids = new Set(fp.real.map(x => x.p.id));
      if (!ids.size) { const cats = N.searchCats(pq.query); if (cats.length) ids = new Set(prods.filter(p => p.cat === cats[0].id || (N.C[p.cat] && N.C[p.cat].parent === cats[0].id)).map(p => p.id)); }
      prods = prods.filter(p => ids.has(p.id)); scope += tt(l, 'dealsFor', { q: typed(pq, pq.query) });
    }
    if (pq.retailers.length) scope += tt(l, 'dealsAt', { r: pq.retailers.map(r => N.rname(N.R[r])).join(', ') });
    if (pq.minDisc) scope += tt(l, 'dealsMin', { n: pq.minDisc });
    const rows = [];
    prods.forEach(p => curOf(p.id, pq.retailers).forEach(x => { if (x.o.discount > 0 && (!pq.minDisc || x.o.discount >= pq.minDisc)) rows.push(x); }));
    rows.sort((a, b) => b.o.discount - a.o.discount || a.price - b.price);
    if (!rows.length) return done('deals', P(esc(tt(l, 'dealsNone', { s: scope }))) + (pq.query ? '' : P(esc(tt(l, 'coverage')))), chipsFor(l, ['f_sources']));
    out.ctx.list = rows.slice(0, 5).map(x => x.p.id); out.ctx.focus = out.ctx.list[0]; if (pq.query) out.ctx.q = pq.query;
    return done('deals', P(esc(tt(l, 'deals', { s: scope }))) + listBlock(l, rows, refs, 5), chipsFor(l, ['f_when', 'f_add']));
  }
  function budgetAnswer(l, pq, refs, done, out) {
    const fp = findProducts(pq);
    let prods = fp.real.map(x => x.p);
    if (!prods.length) { const cats = N.searchCats(pq.query); if (cats.length) prods = N.products.filter(p => p.real && (p.cat === cats[0].id || (N.C[p.cat] && N.C[p.cat].parent === cats[0].id))); }
    if (!prods.length) return done('notfound', P(esc(tt(l, 'notFound', { q: typed(pq, pq.query) }))) + P(esc(tt(l, 'coverage'))), []);
    const ranked = rankByUnit(prods, pq.retailers);
    const within = ranked.rows.filter(r => !pq.budget || r.price <= pq.budget);
    out.ctx.q = pq.query;
    if (!ranked.rows.length) return done('notfound', P(esc(tt(l, 'notFound', { q: typed(pq, pq.query) }))) + P(esc(tt(l, 'coverage'))), []);
    if (!within.length) { const ch = ranked.rows.slice().sort((a, b) => a.price - b.price)[0]; refs.push(ch.p.id); out.ctx.focus = ch.p.id; return done('budget', P(esc(tt(l, 'budgetNone', { q: typed(pq, pq.query), b: N.uzs(pq.budget), name: N.pname(ch.p), p: N.uzs(ch.price) }))) + listBlock(l, [ch], [], 1), []); }
    out.ctx.list = within.slice(0, 5).map(r => r.p.id); out.ctx.focus = out.ctx.list[0];
    const head = pq.budget ? (ranked.unit ? tt(l, 'budget', { b: N.uzs(pq.budget), q: typed(pq, pq.query), u: ranked.unit }) : tt(l, 'budgetPack', { b: N.uzs(pq.budget), q: typed(pq, pq.query) })) : (ranked.unit ? tt(l, 'many', { n: prods.length, q: typed(pq, pq.query), u: ranked.unit }) : tt(l, 'manyPack', { n: prods.length, q: typed(pq, pq.query) }));
    return done('budget', P(esc(head)) + listBlock(l, within, refs, 5), chipsFor(l, ['f_add', 'f_when']));
  }
  function cheaperAlt(l, p, refs, done) {
    const b = best(p.id), u = N.unitInfo(p);
    if (!b || !isFinite(unitOf(p, b.price))) return done('product', productBlock(l, p, null, refs), []);
    const mine = unitOf(p, b.price);
    const alts = N.products.filter(x => x.real && x.id !== p.id && x.type === p.type && N.unitInfo(x).label === u.label).map(x => { const bx = best(x.id); return bx ? Object.assign({}, bx, { up: unitOf(x, bx.price) }) : null; })
      .filter(x => x && isFinite(x.up) && x.up < mine).sort((a, c) => a.up - c.up);
    refs.push(p.id);
    if (!alts.length) return done('cheaper', P(esc(tt(l, 'cheapestAlready', { name: N.pname(p), u: u.label }))), chipsFor(l, ['f_add']));
    return done('cheaper', P(esc(tt(l, 'cheaperAlt', { u: u.label, name: N.pname(p) }))) + listBlock(l, alts, refs, 4) + P('<span class="as-m">' + esc(tt(l, 'cmpNote')) + '</span>'), chipsFor(l, ['f_add']));
  }
  function otherSizes(l, p, refs, done) {
    refs.push(p.id);
    const sib = N.products.filter(x => x.real && x.id !== p.id && x.brand && x.brand === p.brand && x.type === p.type && (x.qty !== p.qty || x.perKg !== p.perKg)).map(x => best(x.id)).filter(Boolean);
    if (!sib.length) return done('sizes', P(esc(tt(l, 'noOtherSizes'))), []);
    return done('sizes', P(esc(tt(l, 'otherSizes', { b: p.brand }))) + listBlock(l, sib.sort((a, b) => a.price - b.price), refs, 5), chipsFor(l, ['f_add']));
  }
  function storesAnswer(l, low, done) {
    const night = /night|24 ?h|24\/7|all night|around the clock|late|ночью|ночн|круглосуточ|до утра|kechasi|tunda|kecha-kunduz|tun bo/.test(low);
    if (night) {
      const all = N.locFind(low, { limit: 2000 }), h24 = all.stores.filter(s => s.hours === '24h' || s.hours === '00:00-23:59');
      const w0 = (all.districtName ? tt(l, 'locIn', { d: all.districtName }) : '') + (all.brandName ? tt(l, 'locOf', { b: all.brandName }) : '');
      let h0 = P(esc(tt(l, h24.length ? 'loc24Found' : 'loc24None', { w: w0, n: N.fmt(h24.length), m: N.fmt(all.total) })));
      if (h24.length) h0 += '<ul>' + h24.slice(0, 6).map(s => '<li><a href="#stores-' + esc(s.id) + '">' + esc(withLang(l, () => N.locName(s))) + '</a>' + (withLang(l, () => N.locAddr(s)) ? ' — ' + esc(withLang(l, () => N.locAddr(s))) : '') + '</li>').join('') + '</ul>';
      return done('stores', h0 + P(esc(tt(l, 'locHours'))) + P('<a href="#stores">' + esc(tt(l, 'locOpen')) + '</a>'), []);
    }
    const r = N.locFind(low), near = /nearest|near me|closest|close to me|nearby|ближайш|рядом|недалеко|eng yaqin|yaqin(da|idagi|roq)?\b|atrofimda/.test(low);
    const w = (r.districtName ? tt(l, 'locIn', { d: r.districtName }) : '') + (r.brandName ? tt(l, 'locOf', { b: r.brandName }) : '');
    let h = near ? P(esc(tt(l, 'locNear'))) : '';
    if (!r.brand && !r.district) { const st = N.locStats(), B = N.LOC_BRANDS || {}; h += P(esc(tt(l, 'locSum', { n: N.fmt(st.n), list: Object.keys(st.by).sort((a, b) => st.by[b] - st.by[a]).map(b => (b === 'other' ? withLang(l, () => N.t('loc.other')) : B[b].name) + ' ' + N.fmt(st.by[b])).join(', ') }))); }
    else if (r.total) h += P(esc(tt(l, 'locFound', { w, n: N.fmt(r.total) }))) + '<ul>' + r.stores.map(s => '<li><a href="#stores-' + esc(s.id) + '">' + esc(withLang(l, () => N.locName(s))) + '</a>' + (withLang(l, () => N.locAddr(s)) ? ' — ' + esc(withLang(l, () => N.locAddr(s))) : '') + ' · ' + esc(tt(l, s.verified ? 'locV' : 'locU')) + (s.hours ? ' · ' + esc(tt(l, 'locHrs', { h: s.hours === '24h' ? tt(l, 'loc24') : s.hours.replace('-', '–') })) : '') + '</li>').join('') + '</ul>';
    else h += P(esc(tt(l, 'locNone', { w })));
    h += P(esc(tt(l, 'locHours'))) + P('<a href="#stores">' + esc(tt(l, 'locOpen')) + '</a>');
    return done('stores', h, []);
  }
  function retailerInfo(l, rid, refs, done) {
    const grp = rid === 'korzinka-go' ? 'korzinka' : rid;
    if (rid === 'korzinka-mahalla') return done('faq', faqHtml(l, C.faq('mahalla')) + P('<a href="https://www.korzinka.uz/">korzinka.uz</a>'), []);
    const obs = N.real.obs.filter(o => (grp === 'korzinka' ? /^korzinka/.test(o.r) : o.r === grp) && N.obsFresh(o) !== 'outdated');
    const n = new Set(obs.map(o => o.p)).size, go = obs.filter(o => o.s === 'kzgo-cat').length;
    const meta = window.NARX_RAW && window.NARX_RAW[grp] && window.NARX_RAW[grp].meta;
    // dates come from the collected data itself, so this answer never goes stale after a price update
    const per = meta && meta.validFrom && meta.validUntil ? N.period(meta.validFrom, meta.validUntil) : tt(l, 'datesNA');
    const col = meta && meta.collectedAt, d = !col ? '—' : col.length > 10 ? N.dt(Date.parse(col)) : N.isoDate(col);
    let h = P(esc(tt(l, 'retailer', { r: N.rname(N.R[grp]), n, src: tt(l, { korzinka: 'srcKz', baraka: 'srcBk', magnit: 'srcMg' }[grp] || 'srcMk'), per, d })));
    if (grp === 'korzinka') h += P(esc(tt(l, 'goNote', { n: go }))) + faqHtml(l, C.faq('mahalla'));
    h += P(esc(tt(l, 'noPartner')) + ' <a href="' + C.sources[grp] + '">' + esc(C.sources[grp].replace(/^https:\/\/(www\.)?/, '')) + '</a>');
    return done('retailer', h, [tt(l, 'f_deals') + (l === 'ru' ? ' в ' : l === 'uz' ? ' — ' : ' at ') + N.rname(N.R[grp])]);
  }

  /* ---------------- Claude layer (artifact sample capability) ---------------- */
  let sampleP = null;
  A.claude = function () { if (!sampleP) sampleP = (window.claude && typeof window.claude.use === 'function') ? window.claude.use('sample').catch(() => null) : Promise.resolve(null); return sampleP; };
  const offerJson = x => ({ retailer: N.rname(N.R[x.o.r]), channel: withLang('en', () => N.branch(x.s)), price_uzs: x.price, regular_price_uzs: x.o.regular > x.price ? x.o.regular : null, discount_pct: x.o.discount || null, multibuy: x.o.mechanic ? withLang('en', () => N.mechLabel ? N.mechLabel(x.o.mechanic) : x.o.mechanic) : null, unit_price_uzs: isFinite(unitOf(x.p, x.price)) ? Math.round(unitOf(x.p, x.price)) : null, unit: withLang('en', () => N.unitInfo(x.p).label), valid_from: x.o.validFrom || null, valid_until: x.o.validUntil || null, collected: new Date(x.o.t).toISOString().slice(0, x.o.dateOnly ? 10 : 16), source: x.o.sourceUrl, status: withLang('en', () => statusLabel(x.o)) });
  const prodJson = p => ({ id: p.id, link: '#p-' + p.id, name_ru: p.nameRu || p.name, name_uz: p.nameUz || null, brand: p.brand || null, size: withLang('en', () => N.pack(p)), category: withLang('en', () => N.C[p.cat] ? N.C[p.cat].name : p.cat), real_data: !!p.real });
  A.tools = [
    { name: 'search_products', description: 'Search NARX products by words in English, Russian or Uzbek. Returns real products with their current offers (lowest first). Demo products are excluded. Optional retailer: korzinka, makro, baraka, magnit. Optional max_price in UZS.', inputSchema: { type: 'object', properties: { query: { type: 'string' }, retailer: { type: 'string' }, max_price: { type: 'number' }, limit: { type: 'number' } }, required: ['query'] },
      execute: i => { const pq = A.parse(String(i.query || ''), 'en'); if (i.retailer) pq.retailers = [String(i.retailer)]; const fp = findProducts(pq); let rows = fp.real.map(x => ({ p: x.p, b: best(x.p.id, pq.retailers) })).filter(r => r.b && (!i.max_price || r.b.price <= i.max_price)); rows = rows.slice(0, Math.min(10, i.limit || 8)); return { total_matches: fp.real.length, demo_only_matches: fp.real.length ? 0 : fp.demo.length, results: rows.map(r => Object.assign(prodJson(r.p), { offers: curOf(r.p.id, pq.retailers).map(offerJson) })) }; } },
    { name: 'get_product', description: 'Full NARX record for one product id: current offers, upcoming offers, and whether prices are outdated.', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
      execute: i => { const p = N.P[String(i.id)]; if (!p) throw new Error('unknown product id'); return Object.assign(prodJson(p), { current_offers: curOf(p.id).map(offerJson), upcoming: upcomingOf(p.id).map(o => ({ retailer: N.rname(N.R[o.r]), price_uzs: o.price, starts: o.validFrom, ends: o.validUntil })), note: p.real ? 'Prices are published by the chains: chain-wide for Korzinka, Makro and Baraka Market, the Tashkent City shop for Magnit. Not confirmed at each branch.' : 'Demo product: illustrative data, not a real price.' }); } },
    { name: 'list_deals', description: 'Current real offers with the biggest published discounts. Optional retailer and query filter.', inputSchema: { type: 'object', properties: { query: { type: 'string' }, retailer: { type: 'string' }, limit: { type: 'number' } } },
      execute: i => { const pq = A.parse(String(i.query || ''), 'en'); if (i.retailer) pq.retailers = [String(i.retailer)]; const ids = pq.query ? new Set(findProducts(pq).real.map(x => x.p.id)) : null; const rows = []; N.products.filter(p => p.real && (!ids || ids.has(p.id))).forEach(p => curOf(p.id, pq.retailers).forEach(x => { if (x.o.discount > 0) rows.push(x); })); rows.sort((a, b) => b.o.discount - a.o.discount); return rows.slice(0, Math.min(10, i.limit || 8)).map(x => Object.assign(prodJson(x.p), offerJson(x))); } },
    { name: 'find_stores', description: 'Real grocery store locations on the NARX store map (Tashkent). Optional brand: korzinka, korzinka-mahalla, makro, havas, magnit, other; optional district name. Each store says whether the retailer lists it (verified) or it comes from community map data (unverified). Hours and phone are given only when the retailer publishes them. Has no product prices.', inputSchema: { type: 'object', properties: { brand: { type: 'string' }, district: { type: 'string' }, limit: { type: 'number' } } },
      execute: i => { const r = N.locFind ? N.locFind('', { brand: i.brand ? String(i.brand) : null, district: i.district ? String(i.district) : null, limit: Math.min(15, i.limit || 8) }) : null; if (!r) return { total: 0, stores: [], note: 'No store locations are loaded.' }; return { total: r.total, brand: r.brandName, district: r.districtName, map_link: '#stores', stores: r.stores.map(s => ({ name: withLang('en', () => N.locName(s)), name_ru: withLang('ru', () => N.locName(s)), brand: N.locBrandName(s), address: withLang('en', () => N.locAddr(s)) || null, address_ru: withLang('ru', () => N.locAddr(s)) || null, status: s.status || 'open', has_map_pin: !!s.pin, district: N.locDistrictName(s.district) || null, verified: !!s.verified, source: s.source, hours: s.hours || null, phone: s.phone || null, link: '#stores-' + s.id })) }; } },
    { name: 'site_info', description: 'Approved NARX company information: FAQ answers (what NARX is, ordering, delivery/payment/returns/warranty policy, data sources, accuracy, freshness, discounts, unit price, Mahalla, Smart Basket, wrong prices, businesses, cost, cities, partnerships, privacy, contact, stock, store hours, loyalty cards) and site pages.', inputSchema: { type: 'object', properties: {} },
      execute: () => ({ today: new Date().toISOString().slice(0, 10), faq: C.FAQ.map(f => ({ id: f.id, q: f.q[0], a: f.a[0] })), pages: { products: '#products', smart_basket: '#basket', stores: '#stores', methodology: '#methodology', faq: '#faq', contact: '#contact', for_businesses: '#business', about: '#about' }, contact_email: C.email }) }
  ];
  const SYS = 'You are the NARX assistant on narx, a grocery price comparison site for Tashkent. Rules: (1) Use ONLY facts returned by the tools. Never invent prices, discounts, stock, delivery, payment, warranty, store addresses, opening hours, policies or contact details. (2) NARX does not sell, deliver or take payments; retailer policies are unknown to NARX. (3) If the tools do not give the answer, say you cannot verify it and offer the email ' + 'abduhakimhakimov5@gmail.com. (4) Prices are chain-wide catalogue or website prices (Magnit: the prices of its Tashkent City shop), not confirmed at each branch; mention the retailer, dates and that demo products are not real prices. (5) Reply in the language of the user\'s last message (English, Russian or Uzbek Latin), briefly, in plain text. Link products as [name](#p-ID) using the link field. (6) Stay on topic: groceries, prices, NARX.';
  A.askClaude = async function (history, onText, signal) {
    const sample = await A.claude(); if (!sample) throw Object.assign(new Error('unavailable'), { code: 'unavailable' });
    const msgs = history.slice(-10).map(m => ({ role: m.role, content: m.text }));
    if (!msgs.length || msgs[msgs.length - 1].role !== 'user') throw new Error('bad history');
    msgs[0] = { role: msgs[0].role, content: (msgs[0].role === 'user' ? SYS + '\n\nToday is ' + new Date().toISOString().slice(0, 10) + '.\n\n' : '') + msgs[0].content };
    if (msgs[0].role !== 'user') msgs.unshift({ role: 'user', content: SYS });
    const r = await sample(msgs, { tools: A.tools, cache: false, signal, onText: onText ? (e => onText(e.text)) : undefined });
    return r.text;
  };
  // safe markdown subset: [label](#route|https://…), **bold**, line breaks, "- " bullets
  A.mdToHtml = function (s) {
    const lines = esc(String(s || '')).split(/\n+/);
    const inline = x => x.replace(/\[([^\]]{1,120})\]\((#[a-z0-9\-~]{1,80}|https:\/\/[^\s)]{1,200})\)/gi, (m, a, h) => '<a href="' + h + '">' + a + '</a>').replace(/\*\*([^*]{1,200})\*\*/g, '<b>$1</b>');
    let html = '', ul = false;
    for (const ln of lines) { const m = /^\s*[-•]\s+(.*)/.exec(ln); if (m) { if (!ul) { html += '<ul class="as-ul">'; ul = true; } html += '<li>' + inline(m[1]) + '</li>'; } else { if (ul) { html += '</ul>'; ul = false; } if (ln.trim()) html += '<p>' + inline(ln) + '</p>'; } }
    return html + (ul ? '</ul>' : '');
  };
})();

;
/* js/pro.js */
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

  /* ---------- BUSINESS: the page itself is in inner.js, here are the sign-up form and the demo dashboard ---------- */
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

;
/* js/insights.js */
/* NARX analytics on real prices: who is cheaper on the same goods, what a kilo costs, how deep the discounts are and when they end.
   Everything is computed on the page from today's published prices. The older analytics on sample data (js/pro.js) stay for the demo mode. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, t = N.t, P = window.NARX_PARSE;
  const COLS = ['korzinka', 'makro', 'baraka', 'magnit'];
  const app = () => document.getElementById('app');
  const pct = v => Math.round(v) + '%';
  const dec = (v, d) => v.toFixed(d).replace('.', S.lang === 'en' ? '.' : ',');

  const live = () => N.obs.filter(o => o.real && o.srcName !== 'shelf' && !o.expired && N.obsFresh(o) !== 'outdated' && N.P[o.p]);

  function sameGoods() { // {id: {chain: price}} for goods that several chains sell
    return N.sameAll().map(x => { const m = {}; x.st.chains.forEach(c => { m[c.s.r] = c.price; }); return m; });
  }
  N.sameAll = () => N.products.filter(p => p.real).map(p => ({ p, st: N.stats(p.id) })).filter(x => x.st.chains && x.st.chains.length > 1);

  const GUIDE = ['milk', 'eggs', 'bread', 'flour', 'buckwheat', 'pasta', 'oil', 'butter', 'cheese', 'yogurt', 'sausage', 'fruit', 'tea', 'coffee', 'juice', 'water', 'chocolate', 'laundry', 'toilet-paper', 'nappies'];
  function guide() {
    return GUIDE.map(type => {
      const by = {}; N.products.forEach(p => { if (!p.real || p.type !== type) return; const st = N.stats(p.id); if (!st.count || !isFinite(st.minUnit)) return; const l = N.unitInfo(p).label; (by[l] = by[l] || []).push({ v: st.minUnit, p }); });
      const l = Object.keys(by).sort((a, b) => by[b].length - by[a].length)[0]; if (!l || by[l].length < 3) return null;
      const v = by[l].sort((a, b) => a.v - b.v); return { type, unit: l, n: v.length, lo: v[0].v, md: N.median(v.map(x => x.v)), hi: v[v.length - 1].v, p: v[0].p };
    }).filter(Boolean);
  }

  const tipAttr = s => ' tabindex="0" data-tip="' + esc(s) + '"';
  const track = (v, max, tip) => '<span class="an-tr"' + tipAttr(tip) + '><i style="width:' + Math.max(1.2, v / max * 100).toFixed(1) + '%"></i></span>';

  let depthRet = '';
  const BINS = [[0, 10], [10, 20], [20, 30], [30, 40], [40, 50], [50, 101]];
  function depth(obs) {
    const d = obs.filter(o => o.discount && (!depthRet || o.r === depthRet)).map(o => o.discount), n = BINS.map(([a, b]) => d.filter(x => x >= a && x < b).length), max = Math.max.apply(null, n.concat([1]));
    const lab = ([a, b]) => a === 0 ? '< 10%' : b > 100 ? '50%+' : a + '–' + (b - 1) + '%';
    return '<div class="an-cols" role="list">' + BINS.map((b, i) => '<div class="an-c" role="listitem"' + tipAttr(lab(b) + ': ' + t('an.offers', { n: N.fmt(n[i]) })) + '><span class="an-v num">' + N.fmt(n[i]) + '</span><i style="--h:' + (n[i] / max).toFixed(3) + '"></i><span class="an-x">' + lab(b) + '</span></div>').join('') + '</div>' +
      (d.length ? '<p class="small muted">' + t('an.depthMed', { p: Math.round(N.median(d)) }) + '</p>' : '');
  }

  N.insightsPage = function () {
    const obs = live(), same = sameGoods(), diffs = same.map(m => { const v = Object.values(m); return (Math.max.apply(null, v) / Math.min.apply(null, v) - 1) * 100; });
    const wins = COLS.filter(r => N.R[r]).map(r => { const mine = same.filter(m => m[r]); return { r, n: mine.length, w: mine.filter(m => m[r] === Math.min.apply(null, Object.values(m))).length }; }).filter(x => x.n).sort((a, b) => b.w / b.n - a.w / a.n);
    const pairs = []; COLS.forEach((a, i) => COLS.slice(i + 1).forEach(b => { const s = same.filter(m => m[a] && m[b]); if (s.length < 2) return; pairs.push({ a, b, n: s.length, d: N.median(s.map(m => (m[b] / m[a] - 1) * 100)) }); })); pairs.sort((x, y) => y.n - x.n);
    const g = guide(), last = obs.reduce((m, o) => Math.max(m, o.t), 0);
    // offers by last day
    const ends = {}; obs.forEach(o => { if ((o.discount || o.mechanic) && o.validUntil) { const k = o.validUntil; (ends[k] = ends[k] || { n: 0, r: {} }).n++; ends[k].r[o.r] = (ends[k].r[o.r] || 0) + 1; } });
    const days = Object.keys(ends).sort(), dayMax = Math.max.apply(null, days.map(k => ends[k].n).concat([1]));
    // median discount: aisle by chain
    const grid = {}; obs.forEach(o => { if (!o.discount) return; const c = N.P[o.p].cat; ((grid[c] = grid[c] || {})[o.r] = grid[c][o.r] || []).push(o.discount); });
    const cats = Object.keys(grid).map(c => ({ c, n: Object.values(grid[c]).reduce((a, v) => a + v.length, 0) })).filter(x => x.n >= 4).sort((a, b) => b.n - a.n);
    const cell = v => { if (!v) return '<td class="no">—</td>'; const m = N.median(v), k = Math.min(1, Math.max(0, (m - 5) / 40)); return '<td class="hm" style="--k:' + Math.round(8 + k * 62) + '%"><b class="num">' + pct(m) + '</b> <small class="num">' + v.length + '</small></td>'; };
    const sum = COLS.filter(r => N.R[r]).map(r => { const o = obs.filter(x => x.r === r), d = o.filter(x => x.discount).map(x => x.discount); return { r, n: o.length, d: d.length, md: d.length ? N.median(d) : null, mx: d.length ? Math.max.apply(null, d) : null, mech: o.filter(x => x.mechanic).length }; });
    const months = [0, 1].map(i => { const d = new Date(N.TODAY), a = new Date(d.getFullYear(), d.getMonth() - i, 1), b = new Date(d.getFullYear(), d.getMonth() - i + 1, 1); return [a.getTime(), b.getTime(), N.mon(a.getMonth()) + ' ' + String(a.getFullYear()).slice(2)]; });
    const cheaper = p => Math.abs(p.d) < 1 ? '<span class="muted">' + t('an.equal') + '</span>' : t('an.cheaper', { r: '<b>' + esc(N.rname(N.R[p.d > 0 ? p.a : p.b])) + '</b>', p: Math.round(p.d > 0 ? (1 - 1 / (1 + p.d / 100)) * 100 : -p.d) });
    const bm = N.real.benchmarks || [], RAW = window.NARX_RAW;
    N.view(`<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / ${t('nav.insights')}</div>
<h1 class="an-h">${diffs.length ? t('an.h1', { p: Math.round(N.median(diffs)) }) : t('nav.insights')}</h1><p class="lst-sub">${t('an.sub', { n: N.fmt(same.length), d: esc(N.date(last)) })} <a href="#where">${t('an.seeAll')}</a></p></div>
<div class="wrap an">

<section class="an-2" aria-labelledby="anW"><div><h2 id="anW">${t('an.winT')}</h2><p class="muted">${t('an.winD')}</p>
<ul class="an-list">${wins.map(x => '<li><span class="an-k">' + N.rmark(N.R[x.r]) + '</span>' + track(x.w, x.n, N.rname(N.R[x.r]) + ': ' + t('an.winV', { a: x.w, b: x.n })) + '<b class="num">' + pct(x.w / x.n * 100) + '</b><small class="muted">' + t('an.winV', { a: x.w, b: x.n }) + '</small></li>').join('')}</ul></div>
<div><h3>${t('an.pairT')}</h3><table class="an-t"><thead><tr><th>${t('an.pair')}</th><th class="r">${t('an.same')}</th><th>${t('an.med')}</th></tr></thead><tbody>${pairs.map(p => '<tr><td>' + esc(N.rname(N.R[p.a])) + ' / ' + esc(N.rname(N.R[p.b])) + '</td><td class="r num">' + p.n + '</td><td>' + cheaper(p) + '</td></tr>').join('')}</tbody></table>
<p class="small muted" style="margin-top:14px">${t('an.caveat')}</p></div></section>

<section aria-labelledby="anG"><div class="sh"><h2 id="anG">${t('an.guideT')}</h2><p>${t('an.guideD')}</p></div>
<table class="an-t an-g"><thead><tr><th>${t('c.product')}</th><th class="r">${t('an.low')}</th><th class="r">${t('an.typ')}</th><th class="r">${t('an.high')}</th><th class="r xs">${t('an.n')}</th></tr></thead><tbody>${g.map(x => '<tr><td><a href="#cat-' + esc(x.p.cat) + '" data-gt="' + esc(x.type) + '" data-gc="' + esc(x.p.cat) + '">' + esc(N.ptype(x.p)) + '</a> <small class="muted">' + esc(x.unit) + '</small></td><td class="r"><b class="num low">' + N.fmt(x.lo) + '</b></td><td class="r"><b class="num">' + N.fmt(x.md) + '</b></td><td class="r num muted">' + N.fmt(x.hi) + '</td><td class="r num muted xs">' + x.n + '</td></tr>').join('')}</tbody></table></section>

<section class="an-2" aria-labelledby="anD"><div><h2 id="anD">${t('an.depthT')}</h2><p class="muted">${t('an.depthD')}</p>
<div class="flt" id="anF" role="group" aria-label="${esc(t('pl.chains'))}"><button type="button" class="fch pl" data-r="" aria-pressed="${!depthRet}">${t('dl.anyRet')}</button>${sum.filter(x => x.d).map(x => '<button type="button" class="fch" style="--c:' + N.rcol(x.r) + '" data-r="' + x.r + '" aria-pressed="' + (depthRet === x.r) + '">' + esc(N.rname(N.R[x.r])) + '</button>').join('')}</div>
<div id="anDepth">${depth(obs)}</div></div>
<div><h2 id="anE">${t('an.endT')}</h2><p class="muted">${t('an.endD')}</p>
<ul class="an-list an-days">${days.map(k => { const left = Math.round((P.dayStart(k) - N.TODAY) / 864e5), rs = Object.keys(ends[k].r).sort((a, b) => ends[k].r[b] - ends[k].r[a]); return '<li><span class="an-k"><b>' + esc(N.shortDate(k)) + '</b>' + (left <= 2 ? ' <small class="an-soon">' + (left <= 0 ? t('an.today') : t('an.left', { n: N.pl(left, 'w.day') })) + '</small>' : '') + '</span>' + track(ends[k].n, dayMax, N.shortDate(k) + ': ' + t('an.offers', { n: N.fmt(ends[k].n) }) + ' (' + rs.map(r => N.rname(N.R[r]) + ' ' + ends[k].r[r]).join(', ') + ')') + '<b class="num">' + N.fmt(ends[k].n) + '</b><small>' + rs.map(r => N.rmark(N.R[r])).join(' ') + '</small></li>'; }).join('')}</ul></div></section>

<section aria-labelledby="anC"><div class="sh"><h2 id="anC">${t('an.catT')}</h2><p>${t('an.catD')}</p></div>
<table class="an-t an-hm" id="anHm"><thead><tr><th>${t('nav.aisle1')}</th>${COLS.map(r => '<th>' + esc(N.rname(N.R[r])) + '</th>').join('')}</tr></thead><tbody>${cats.map((x, i) => '<tr' + (i > 11 ? ' hidden' : '') + '><td><a href="#cat-' + esc(x.c) + '">' + esc(N.cname(x.c)) + '</a></td>' + COLS.map(r => cell(grid[x.c][r])).join('') + '</tr>').join('')}</tbody></table>
${cats.length > 12 ? '<p style="margin-top:18px"><button type="button" class="btn" id="anAll">' + t('an.allRows', { n: cats.length }) + '</button></p>' : ''}</section>

<section aria-labelledby="anS"><h2 id="anS">${t('ri.title')}</h2>
<table class="an-t an-src"><thead><tr><th>${t('c.retailer')}</th><th class="r">${t('ri.listings')}</th><th class="r">${t('ri.withDisc')}</th><th class="r">${t('ri.medDisc')}</th><th class="r xs">${t('ri.maxDisc')}</th><th class="r xs">${t('ri.multi')}</th></tr></thead><tbody>${sum.map(x => '<tr><td>' + N.rmark(N.R[x.r]) + '</td><td class="r num"><b>' + N.fmt(x.n) + '</b></td><td class="r num">' + N.fmt(x.d) + '</td><td class="r num">' + (x.md == null ? '—' : pct(x.md)) + '</td><td class="r num xs">' + (x.mx == null ? '—' : x.mx + '%') + '</td><td class="r num xs">' + (x.mech || '—') + '</td></tr>').join('')}</tbody></table>
<p class="small muted" style="margin-top:12px;max-width:84ch">${t('ri.d')} <a href="#methodology">${t('foot.data')}</a></p></section>

<section class="an-more"><details><summary>${t('rep.title')}</summary><p class="muted">${t('rep.dReal')}</p><div class="row"><label class="f" style="min-width:180px"><span>${t('rep.month')}</span><select id="rMonth">${months.map((m, i) => '<option value="' + i + '">' + m[2] + '</option>').join('')}</select></label><button type="button" class="btn pri" id="rGen" style="align-self:flex-end">${t('rep.gen')}</button></div><div id="rOut" style="margin-top:16px"></div></details>
<details><summary>${t('bm.title')}</summary><p class="muted">${t('bm.d')}</p><p class="tiny muted">${t('bm.date')} · ${N.extLink(RAW.xalqsavati.source)}</p><table class="an-t"><thead><tr><th>${t('bm.cat')}</th><th class="r">${t('bm.low')}</th><th>${t('bm.where')}</th></tr></thead><tbody>${bm.map(b => '<tr><td>' + esc(N.bmName(b.cat)) + '</td><td class="r num">' + N.fmt(b.price) + ' ' + t('cur') + ' / ' + esc(N.bmUnit(b.unit)) + (b.flag ? '<br><span class="chip outdated">' + t('bm.flag') + '</span>' : '') + '</td><td>' + esc(N.bmWhere(b.retailer)) + '</td></tr>').join('')}</tbody></table></details></section>
${N.noticeHtml()}</div>`);
    document.getElementById('anF').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; depthRet = b.dataset.r; document.querySelectorAll('#anF button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.r === depthRet))); document.getElementById('anDepth').innerHTML = depth(obs); });
    const all = document.getElementById('anAll'); if (all) all.addEventListener('click', () => { document.querySelectorAll('#anHm tr[hidden]').forEach(r => { r.hidden = false; }); all.parentNode.remove(); });
    app().querySelectorAll('[data-gt]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); N.openProducts({ cat: a.dataset.gc, type: a.dataset.gt }); }));
    document.getElementById('rGen').addEventListener('click', () => { const i = +document.getElementById('rMonth').value; N.renderReport(document.getElementById('rOut'), months[i], months[i + 1] || null, { sum: true, prod: true, var: true }, N.products.filter(p => p.real).map(p => p.id), { type: '', retailer: '', district: '' }); });
  };

  /* one small tooltip for every bar on the page: pointer and keyboard */
  let tip = null;
  function show(el, x) {
    if (!tip) { tip = document.createElement('div'); tip.className = 'an-tip'; tip.setAttribute('role', 'status'); document.body.appendChild(tip); }
    tip.textContent = el.dataset.tip; tip.hidden = false; const r = el.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, (x == null ? r.left + r.width / 2 : x) - w / 2)) + 'px'; tip.style.top = Math.max(8, r.top - tip.offsetHeight - 8) + 'px';
  }
  const hide = () => { if (tip) tip.hidden = true; };
  document.addEventListener('pointermove', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) show(el, e.clientX); else hide(); }, { passive: true });
  document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el && el.matches(':focus-visible')) show(el); else hide(); });
  document.addEventListener('scroll', hide, { passive: true, capture: true });
  addEventListener('hashchange', hide);
})();

;
/* js/intro-more.js */
/* What the rest of the site takes from the opening screen: its words in the common dictionary, the New Year count, the picture of the basket, and "Replay intro". */
(function () {
  'use strict';
  const N = window.NARX, O = window.NARX_OPEN;
  Object.assign(window.NARX_I18N.T, window.NARX_I18N_INTRO);
  N.intro = () => O.show(); N.introSeen = () => O.seen();
  // New Year greeting: days left to 1 January in December, a happy-new-year wish in January (local date)
  N.nyCount = function (now) {
    const d = now || new Date(), y = d.getFullYear(), m = d.getMonth();
    if (m === 0 && d.getDate() <= 20) return { y };
    if (m !== 11) return null;
    const n = Math.round((new Date(y + 1, 0, 1) - new Date(y, m, d.getDate())) / 864e5), f = N.t('win.dayForms').split('|'), k = n % 10, h = n % 100;
    return { n, w: f.length < 3 ? (f[n === 1 ? 0 : f.length - 1]) : (k === 1 && h !== 11 ? f[0] : k >= 2 && k <= 4 && (h < 12 || h > 14) ? f[1] : f[2]) };
  };
  N.nyGreet = function (now) {
    const c = N.nyCount(now); if (!c) return '';
    return c.y ? N.t('win.nyHappy', { y: c.y }) : c.n <= 1 ? N.t('win.nyTomorrow') : N.t('win.nyDays', c);
  };
  // the same basket, standing empty on the Smart Basket page, in the empty side cart and on the "not found" page
  N.basketArt = () => '<img class="bk-art" src="brand/intro/basket.webp" width="376" height="357" alt="" decoding="async">';
})();

;
/* js/winter.js */
/* NARX winter edition: snowfall, seasonal hero details, snow switch.
   Season: 1 December – 20 January (Tashkent dates); ?winter=1 / ?winter=0 forces it on or off for testing.
   Everything that moves by itself is a handful of whole layers (three groups of lamps, the baubles), so the page is not redrawn for it. */
(function () {
  const N = window.NARX, S = N.S, t = (k, v) => N.t(k, v), root = document.documentElement;
  const q = location.search;
  const now = new Date(), m = now.getMonth(), d = now.getDate();
  const inSeason = /[?&]winter=1\b/.test(q) || (!/[?&]winter=0\b/.test(q) && ((m === 11) || (m === 0 && d <= 20)));
  N.winter = { season: inSeason };
  if (!inSeason) return;
  root.classList.add('winter');

  const reduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  S.opt = S.opt || {};
  const snowWanted = () => (typeof S.opt.snow === 'boolean' ? S.opt.snow : !reduce.matches);

  /* ------------------------------------------------------------------ snow
     The snowfall itself is in snow.js. Its canvas lies behind the text and the cards and in front of the backgrounds: flakes pass behind them by themselves,
     nothing is measured or cut out, and scrolling the page costs nothing. */
  const ART = window.NARX_SNOW, { DESIGNS, sprite, drawCrystal } = ART, SPR_D = ART.sprites().dark, SPR_L = ART.sprites().light;
  const cv = document.createElement('canvas');
  cv.id = 'snow'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true;
  document.body.prepend(cv);
  const fall = ART.start(cv);
  let W = 0, H = 0, running = false, zones = [];
  const darkScheme = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  const pageIsDark = () => root.dataset.theme === 'dark' || (root.dataset.theme !== 'light' && darkScheme.matches);
  const rnd = (a, b) => a + Math.random() * (b - a);
  function resize() {
    // on a phone the address bar comes and goes: the canvas is as tall as the window without it and does not change with every scroll
    const w = innerWidth, h = Math.max(innerHeight, fall.canvas.clientHeight || 0); if (w === W && h === H) return;
    W = w; H = h; fall.say({ size: [w, h, Math.min(window.devicePixelRatio || 1, 1.5)] });
  }
  // the night bands of the page: there the crystals are white
  let zt = 0;
  function measure() { zt = 0; const sy = scrollY; zones = Array.from(document.querySelectorAll('#app .hero,#app section.nite,footer.site')).map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.top + sy), Math.round(r.bottom + sy)]; });
    let hush = null; document.querySelectorAll('#app .hero h1,#app .hero .sub').forEach(e => { const r = e.getBoundingClientRect(); hush = hush ? [Math.min(hush[0], r.left), Math.min(hush[1], r.top + sy), Math.max(hush[2], r.right), Math.max(hush[3], r.bottom + sy)] : [r.left, r.top + sy, r.right, r.bottom + sy]; });
    fall.say({ zones, hush, y: sy, dark: pageIsDark() }); }
  const remeasure = () => { if (!zt) zt = setTimeout(measure, 90); };
  if (window.ResizeObserver) new ResizeObserver(remeasure).observe(document.getElementById('app')); else addEventListener('hashchange', () => setTimeout(measure, 300));
  if (darkScheme.addEventListener) darkScheme.addEventListener('change', remeasure);
  let told = 0; addEventListener('scroll', () => { if (told || !running) return; told = requestAnimationFrame(() => { told = 0; fall.say({ y: scrollY }); }); }, { passive: true });
  function start() { if (running || document.hidden || document.body.classList.contains('intro-on')) return; running = true; fall.canvas.hidden = false; resize(); measure(); fall.say({ run: true, calm: reduce.matches }); }
  function stop(clear) { running = false; fall.say({ run: false, clear: !!clear }); if (clear) fall.canvas.hidden = true; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(false); else if (snowWanted()) start(); });
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(resize, 150); });
  if (reduce.addEventListener) reduce.addEventListener('change', () => { if (typeof S.opt.snow !== 'boolean') apply(); });

  /* ------------------------------------------------- snow under the finger
     A press leaves the print of one large crystal; a handful of small ones and some snow dust fly out of it, slow down in the air
     and sink. Each burst has its own small canvas above everything, so the page is not redrawn and clicks go through. */
  const BOX = 380, MID = BOX / 2, bursts = []; let nest = null, praf = 0, plast = 0;
  const dust = (rgb, halo) => sprite(24, (g, z) => { const r = z / 2, h = g.createRadialGradient(r, r, 0, r, r, r); h.addColorStop(0, 'rgba(' + rgb + ',1)'); h.addColorStop(.5, 'rgba(' + rgb + ',.95)'); h.addColorStop(.72, 'rgba(' + halo + ',.5)'); h.addColorStop(1, 'rgba(' + halo + ',0)'); g.fillStyle = h; g.fillRect(0, 0, z, z); });
  // small crystals have bolder and fewer lines than the falling ones: they are seen for a second and must read as stars, not as grey fluff
  const bold = d => Object.assign({}, d, { w: d.w * 1.75, twig: false, plate: d.plate && d.plate * .9, branches: d.branches.slice(0, 2).map(b => ({ at: b.at, len: b.len * 1.12, ang: b.ang, twig: false })) });
  const small = (col, halo) => DESIGNS.map(d => sprite(56, (g, z) => { g.translate(z / 2, z / 2); drawCrystal(g, bold(d), z * .42, col, halo); }));
  let BIT_D = null, BIT_L, DUST_D, DUST_L;
  const drawBits = () => { if (BIT_D) return; BIT_D = small('rgba(255,255,255,1)', 'rgba(92,142,194,.5)'); BIT_L = small('rgba(74,126,178,1)', 'rgba(255,255,255,.9)'); DUST_D = dust('255,255,255', '190,220,250'); DUST_L = dust('112,158,204', '255,255,255'); };
  // what lies under a point: the first background that is really painted, going up from the element
  function darkAt(x, y) {
    const lum = c => { // the first solid colour of a colour or a gradient (see-through layers do not count); mixed colours come as color(srgb …) or oklab(…)
      for (const m of String(c || '').matchAll(/(rgba?|color\(srgb|oklab|oklch)[( ]+([\d.]+)%?[, ]+(-?[\d.]+)[, ]+(-?[\d.]+)(?:[,/ ]+([\d.]+))?/g)) {
        if (m[5] !== undefined && +m[5] <= .55) continue;
        return /^ok/.test(m[1]) ? +m[2] * .9 : (.3 * m[2] + .59 * m[3] + .11 * m[4]) / (m[1][0] === 'c' ? 1 : 255);
      }
      return null;
    };
    for (let el = document.elementFromPoint(Math.max(1, Math.min(W - 1, x)), Math.max(1, Math.min(H - 1, y))); el && el !== root; el = el.parentElement) {
      const c = getComputedStyle(el), l = /gradient/.test(c.backgroundImage) ? lum(c.backgroundImage) : null, v = l === null ? lum(c.backgroundColor) : l;
      if (v !== null) return v < .42;
    }
    return pageIsDark();
  }
  const outCubic = u => 1 - Math.pow(1 - u, 3);
  function puff(x, y, big) {
    if (!snowWanted() || document.hidden) return; drawBits();
    if (!W) { W = innerWidth; H = innerHeight; }
    if (!nest) { nest = document.createElement('div'); nest.id = 'puffs'; nest.setAttribute('aria-hidden', 'true'); document.body.appendChild(nest); }
    let b = bursts.find(z => !z.on); if (!b && bursts.length >= 5) b = bursts.reduce((o, z) => (z.age > o.age ? z : o));
    if (!b) { const c = document.createElement('canvas'), k = Math.min(window.devicePixelRatio || 1, 2); c.width = c.height = Math.round(BOX * k); b = { c, g: c.getContext('2d'), k }; b.g.imageSmoothingQuality = 'high'; bursts.push(b); }
    // which way the snow flies decides its colour: white over the night, frost blue over paper
    const mid = darkAt(x, y), side = Array.from({ length: 8 }, (_, i) => darkAt(x + Math.cos(i * Math.PI / 4) * 54, y + Math.sin(i * Math.PI / 4) * 54 + 8));
    const n = big ? 13 : 9, m = big ? 20 : 13, turn = rnd(0, 6.28), bits = [];
    for (let i = 0; i < n + m; i++) {
      const star = i < n, a = turn + (star ? i / n : (i - n) / m) * Math.PI * 2 + rnd(-.24, .24), v = star ? rnd(150, 290) * (big ? 1.18 : 1) : rnd(90, 360) * (big ? 1.15 : 1);
      bits.push({ star, dark: side[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8], d: Math.floor(Math.random() * DESIGNS.length), x: Math.cos(a) * 9, y: Math.sin(a) * 9, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 46,
        size: star ? rnd(11, 19) : rnd(3.4, 6.6), rot: rnd(0, 6.28), vr: rnd(-5, 5), ph: rnd(0, 6.28), life: star ? rnd(.95, 1.5) : rnd(.5, 1.05) });
    }
    Object.assign(b, { on: true, age: 0, mid, d: Math.floor(Math.random() * DESIGNS.length), r0: rnd(0, 1), big, bits });
    b.c.style.transform = 'translate(' + (x - MID).toFixed(1) + 'px,' + (y - MID).toFixed(1) + 'px)'; if (!b.c.isConnected) nest.appendChild(b.c);
    fall.say({ push: [x, y, big ? 230 : 190, big ? 420 : 330] }); // the falling flakes nearby are blown aside
    if (!praf) { plast = 0; praf = requestAnimationFrame(blow); }
  }
  function blow(ts) {
    const dt = Math.min(.04, (ts - (plast || ts - 16)) / 1000); plast = ts; let live = 0;
    for (const b of bursts) {
      if (!b.on) continue; const { g, k } = b, T = b.age += dt; let any = T < .5;
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, BOX, BOX);
      const put = (img, x, y, rot, z, al) => { const c = Math.cos(rot) * k, n = Math.sin(rot) * k; g.globalAlpha = al; g.setTransform(c, n, -n, c, (MID + x) * k, (MID + y) * k); g.drawImage(img, -z / 2, -z / 2, z, z); };
      if (T < .5) { const u = outCubic(Math.min(1, T / .24)), z = (b.big ? 62 : 50) * (.3 + .7 * u); put((b.mid ? SPR_D : SPR_L)[b.d], 0, 0, b.r0 + u * .55, z, T < .14 ? 1 : Math.max(0, 1 - (T - .14) / .36)); }
      for (const p of b.bits) {
        if (T > p.life) continue; any = true;
        const e = Math.exp(-(p.star ? 3.7 : 4.6) * dt); p.vx *= e; p.vy = p.vy * e + 165 * dt; p.x += (p.vx + Math.sin(p.ph + T * 5) * 9) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.vr *= e > .97 ? .985 : .97;
        const u = T / p.life, al = u < .5 ? 1 : 1 - (u - .5) / .5;
        put(p.star ? (p.dark ? BIT_D : BIT_L)[p.d] : p.dark ? DUST_D : DUST_L, p.x, p.y, p.rot, p.size * Math.min(1, .45 + T * 7) * (1 - .25 * u), al);
      }
      if (any) live++; else { b.on = false; b.c.remove(); }
    }
    praf = live ? requestAnimationFrame(blow) : 0;
  }
  // a mouse answers at once; a finger only after a real tap, so scrolling the page throws no snow. Sliders and the map are dragged, not pressed.
  const DRAGGED = 'input[type=range],.loc-map', MAIN = '[data-add],.btn.lime,.btn.pri,.sbox .btn,.as-launch'; let tap = null;
  const on = (type, fn) => addEventListener(type, fn, { passive: true, capture: true });
  const at = e => (e.target && e.target.closest ? e.target : document.body);
  on('pointerdown', e => {
    tap = null; if (e.button || !e.isPrimary || at(e).closest(DRAGGED)) return;
    if (e.pointerType === 'touch') tap = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, big: !!at(e).closest(MAIN) }; else puff(e.clientX, e.clientY, !!at(e).closest(MAIN));
  });
  on('pointerup', e => { const d = tap; tap = null; if (d && e.pointerId === d.id && e.timeStamp - d.t < 700 && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) puff(d.x, d.y, d.big); });
  on('pointercancel', () => { tap = null; });

  /* ----------------------------------------------------------- snow switch */
  const FLAKE = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M4.2 6.5l15.6 11M4.2 17.5l15.6-11M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5M3 9.6l3.4.9-.9 3.4M21 14.4l-3.4-.9.9-3.4M3 14.4l3.4-.9-.9-3.4M21 9.6l-3.4.9.9 3.4"/></svg>';
  const btn = document.createElement('button'), kept = document.getElementById('snowBtn'); // js/first.js may have put back the header with this button
  btn.type = 'button'; btn.className = 'tbtn snowbtn'; btn.id = 'snowBtn'; btn.innerHTML = FLAKE + '<span class="sr" id="snowBtnL"></span>';
  const tools = document.querySelector('header.top .tools');
  if (kept) kept.replaceWith(btn); else if (tools) tools.insertBefore(btn, tools.querySelector('.langw') || tools.firstChild);
  function label() {
    const on = snowWanted();
    btn.setAttribute('aria-pressed', String(on));
    const l = t(on ? 'win.snowOn' : 'win.snowOff');
    btn.title = l; document.getElementById('snowBtnL').textContent = l;
  }
  function apply() { label(); if (snowWanted()) start(); else stop(true); }
  btn.addEventListener('click', () => {
    S.opt.snow = !snowWanted(); N.save(); apply();
    if (S.opt.snow) { const r = btn.getBoundingClientRect(); puff(r.left + r.width / 2, r.top + r.height / 2, true); }
    if (N.toast) N.toast(t(S.opt.snow ? 'win.toastOn' : 'win.toastOff'));
  });
  (N.onLang = N.onLang || []).push(() => { label(); relabelNY(); });
  N.winter.apply = apply; N.winter.label = label; N.winter.puff = puff; N.winter.start = start; N.winter._state = () => ({ bursts: bursts.filter(b => b.on).length, running, worker: fall.inWorker, flakes: running ? ART.amount(W, H) : 0, zones: zones.length, W, H });

  /* ------------------------------------------------- hero: garland, pine, note */
  // a small pine sprig: a curved twig with dense fine needles, two side shoots, and soft clumps of snow resting on top
  const PINE = (flip) => {
    let seed = 11; const rr = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const q = (p0, p1, p2, u) => [(1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1]];
    const branch = (p0, p1, p2, n, len) => {
      let back = '', front = '';
      for (let i = 0; i <= n; i++) {
        const u = i / n, [x, y] = q(p0, p1, p2, u), [x2, y2] = q(p0, p1, p2, Math.min(1, u + .02));
        const ang = Math.atan2(y2 - y, x2 - x), l = len * (1 - u * .5) * (.8 + rr() * .4);
        for (const side of [-1, 1]) {
          const a = ang + side * (.75 + rr() * .35);
          const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l;
          const p = `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}"/>`;
          if (side < 0) front += p; else back += p;
        }
      }
      // snow: soft clumps along the upper side of the twig
      let snow = '';
      for (const [u0, u1, w] of [[.08, .3, 4.2], [.38, .58, 3.6], [.66, .82, 2.8]]) {
        let d = '';
        for (let k = 0; k <= 6; k++) { const u = u0 + (u1 - u0) * k / 6, [x, y] = q(p0, p1, p2, u); d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + (y - 3.2).toFixed(1); }
        snow += `<path d="${d}" stroke-width="${w}"/>`;
      }
      return { back, front, snow };
    };
    const P = [branch([2, 44], [70, 36], [156, 8], 44, 15), branch([58, 33], [76, 40], [98, 50], 14, 10), branch([104, 21], [122, 25], [146, 35], 12, 9)];
    return `<svg class="w-pine${flip ? ' flip' : ''}" viewBox="0 0 164 64" aria-hidden="true" focusable="false"><g fill="none" stroke-linecap="round">` +
      `<g stroke="#1B4C35" stroke-width="1.2">${P.map(p => p.back).join('')}</g>` +
      `<path d="M2 44Q70 36 156 8M58 33Q76 40 98 50M104 21Q122 25 146 35" stroke="#4A3324" stroke-width="1.8"/>` +
      `<g stroke="#2E7352" stroke-width="1.2">${P.map(p => p.front).join('')}</g>` +
      `<g stroke="#F4F8FC" opacity=".93" filter="url(#wSnowBlur)">${P.map(p => p.snow).join('')}</g></g>` +
      `<defs><filter id="wSnowBlur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation=".8"/></filter></defs></svg>`;
  };
  let heroSeen = null;
  // lamps are divided into three groups; a group is one layer that glows and dims as a whole (a layer for every lamp made the whole page heavy)
  const lamps = list => [0, 1, 2].map(g => '<span class="lg g' + g + '">' + list.filter((_, i) => i % 3 === g).join('') + '</span>').join('');
  function decorateHero() {
    const hero = document.querySelector('#app .hero');
    if (!hero || hero.querySelector('.w-garland')) return;
    // garland: a thin wire between two pine sprigs, with soft warm-white lights (no flashing)
    const g = document.createElement('div'); g.className = 'w-garland'; g.setAttribute('aria-hidden', 'true');
    const n = innerWidth < 640 ? 9 : 17;
    const bulbs = [];
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, seg = u < .5 ? u * 2 : (u - .5) * 2;   // two drooping spans
      bulbs.push(`<i style="left:${(u * 100).toFixed(2)}%;top:${(6 + 30 * 4 * seg * (1 - seg)).toFixed(1)}px"></i>`);
    }
    g.innerHTML = '<svg viewBox="0 0 1000 44" preserveAspectRatio="none"><path d="M0 6Q250 66 500 6Q750 66 1000 6" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg>' + lamps(bulbs);
    hero.prepend(g);
    hero.insertAdjacentHTML('afterbegin', PINE(false) + PINE(true));
    const h1 = hero.querySelector('h1');
    if (h1 && !hero.querySelector('.w-kicker')) h1.insertAdjacentHTML('beforebegin', '<p class="w-kicker">' + FLAKE + '<span data-i18n="win.kicker">' + N.esc(t('win.kicker')) + '</span>' +
      (N.nyGreet && N.nyGreet() ? '<span class="w-ny">' + N.esc(N.nyGreet()) + '</span>' : '') + '</p>');
    // on a phone the countdown hangs beside the headline as a ball with a number, so the shop window starts higher
    const c = N.nyCount && N.nyCount();
    if (c) hero.insertAdjacentHTML('afterbegin', '<div class="w-day" role="img" aria-label="' + N.esc(N.nyGreet()) + '"><span class="w-swing">' + BALL('#CF2F3B', '#F7D27A', 0) + dayText(c) + '</span></div>');
    // baubles hanging on thin threads under the pine sprigs, swaying slowly
    hero.insertAdjacentHTML('afterbegin', BAUBLES('l') + BAUBLES('r'));
    // what hangs over the shop window rests while the window is out of sight
    if (window.IntersectionObserver) { if (heroSeen) heroSeen.disconnect(); heroSeen = new IntersectionObserver(es => hero.classList.toggle('away', !es[es.length - 1].isIntersecting)); heroSeen.observe(hero); }
  }
  new MutationObserver(() => { decorateHero(); remeasure(); }).observe(document.getElementById('app') || document.body, { childList: true });
  N.dress = decorateHero; // before a page is scrolled back to its place, everything that takes room in it must stand

  /* ------------------------------------------------- New Year details */
  function dayText(c) { return '<b class="num' + (c.y ? ' yr' : '') + '">' + (c.y || c.n) + '</b>' + (c.y ? '' : '<small>' + N.esc(c.w) + '</small>'); }
  function BALL(c, c2, pat) {
    return '<svg viewBox="0 0 40 48" aria-hidden="true" focusable="false"><defs><radialGradient id="wbS' + pat + '" cx=".34" cy=".38" r=".75"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient></defs>' +
      '<path d="M17 4a3 3 0 0 1 6 0" fill="none" stroke="#C9A24C" stroke-width="1.6"/><rect x="14" y="4" width="12" height="7" rx="2" fill="#D9B45A"/><rect x="14" y="8.5" width="12" height="1.5" fill="#A9822F"/>' +
      '<circle cx="20" cy="28" r="17" fill="' + c + '"/>' +
      (!pat ? '' : pat === 1 ? '<path d="M3.5 25Q20 33 36.5 25M3.6 31Q20 39 36.4 31" fill="none" stroke="' + c2 + '" stroke-width="2.2" opacity=".85"/>'
        : pat === 2 ? '<g fill="' + c2 + '" opacity=".9"><circle cx="12" cy="22" r="2"/><circle cx="22" cy="18" r="1.6"/><circle cx="29" cy="27" r="2"/><circle cx="16" cy="33" r="1.6"/><circle cx="25" cy="37" r="2"/><circle cx="9" cy="30" r="1.3"/></g>'
        : '<path d="M20 16l2.2 6.8h7.1l-5.8 4.2 2.2 6.8-5.7-4.2-5.7 4.2 2.2-6.8-5.8-4.2h7.1z" fill="' + c2 + '" opacity=".85"/>') +
      '<circle cx="20" cy="28" r="17" fill="url(#wbS' + pat + ')"/><ellipse cx="13" cy="20" rx="4.5" ry="3" fill="#fff" opacity=".55" transform="rotate(-35 13 20)"/></svg>';
  }
  function BAUBLES(side) {
    const set = side === 'l' ? [[34, 58, '#D63440', '#F7D27A', 1], [82, 34, '#E9B949', '#FFF3C8', 3], [124, 12, '#3E7CC0', '#EAF4FF', 2]]
      : [[30, 66, '#E9B949', '#B8232F', 2], [76, 40, '#D63440', '#FFF3C8', 3], [120, 54, '#2E8A5B', '#F7D27A', 1]];
    return '<div class="w-baubles ' + side + '" aria-hidden="true">' + set.map(([x, l, c, c2, pat], i) =>
      '<span class="w-bb" style="left:' + x + 'px;--l:' + l + 'px;animation-delay:' + (-i * 1.7 - (side === 'r' ? .9 : 0)).toFixed(1) + 's">' + BALL(c, c2, pat) + '</span>').join('') + '</div>';
  }
  // a Santa hat on the NARX symbol in the header and on the assistant button (decoration only)
  const HAT = '<svg class="w-hat" viewBox="0 0 44 36" aria-hidden="true" focusable="false"><path d="M5 25C8 13 17 4 29 5C36 6 40 11 39.5 17.5C36.5 13.5 32 12.4 28.4 13.6C30.6 17.6 30.8 21.8 30.6 25Z" fill="#D63440"/>' +
    '<path d="M29 5C36 6 40 11 39.5 17.5C37.6 15 35.3 13.7 33 13.2C33.6 10 32 6.8 29 5Z" fill="#A61E2B" opacity=".55"/><path d="M10 19C14 12 19 8.5 25 7.6" fill="none" stroke="#F27C84" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>' +
    '<rect x="1.5" y="22.5" width="32.5" height="9.5" rx="4.75" fill="#F5F7F9"/><path d="M5 25.5h25" stroke="#DCE3EA" stroke-width="1.4" stroke-linecap="round"/><circle cx="39" cy="18.5" r="4.6" fill="#fff"/><circle cx="37.8" cy="17.2" r="1.6" fill="#E8EEF3"/></svg>';
  function hats() {
    const logo = document.querySelector('header.top .logo');
    if (logo && !logo.querySelector('.w-hat')) logo.insertAdjacentHTML('beforeend', HAT);
    const as = document.getElementById('asLaunch');
    if (as && !as.querySelector('.w-hat')) as.insertAdjacentHTML('beforeend', HAT);
  }
  hats(); setTimeout(hats, 0); addEventListener('load', hats);
  // footer: a line of snowy fir trees with a few warm lights, and a holiday wish
  function forest() {
    const f = document.querySelector('footer.site');
    if (!f || f.querySelector('.w-forest')) return;
    let sd = 7; const rr = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    let trees = '', snow = ''; const lights = [];
    for (let x = 6; x < 1200;) {
      const h = 34 + rr() * 40, w = h * (.52 + rr() * .1), base = 92 - rr() * 6, tiers = 3;
      let d = '', sn = '';
      for (let k = 0; k < tiers; k++) {
        const top = base - h + k * h * .26, bot = base - (tiers - 1 - k) * h * .14 - (k < tiers - 1 ? h * .12 : 0), hw = w * (.42 + k * .2) / 1;
        d += 'M' + x.toFixed(1) + ' ' + top.toFixed(1) + 'L' + (x + hw).toFixed(1) + ' ' + bot.toFixed(1) + 'L' + (x - hw).toFixed(1) + ' ' + bot.toFixed(1) + 'Z';
        const sh = hw * .42, sy = top + (bot - top) * .3;
        sn += 'M' + x.toFixed(1) + ' ' + (top + .5).toFixed(1) + 'L' + (x + sh).toFixed(1) + ' ' + sy.toFixed(1) + 'Q' + x.toFixed(1) + ' ' + (sy - 2.5).toFixed(1) + ' ' + (x - sh).toFixed(1) + ' ' + sy.toFixed(1) + 'Z';
        if (rr() < .5) lights.push('<circle cx="' + (x + (rr() - .5) * hw).toFixed(1) + '" cy="' + (bot - 3 - rr() * 4).toFixed(1) + '" r="1.5"/>');
      }
      trees += '<path d="' + d + 'M' + (x - 2) + ' ' + base.toFixed(1) + 'h4v6h-4z"/>'; snow += '<path d="' + sn + '"/>';
      x += w * (.9 + rr() * .9);
    }
    f.insertAdjacentHTML('afterbegin', '<div class="w-forest" aria-hidden="true"><svg viewBox="0 0 1200 100" preserveAspectRatio="xMidYMax slice">' +
      '<g fill="#0B2232">' + trees + '</g><g fill="#EAF4FF" opacity=".55">' + snow + '</g>' +
      '<path d="M0 100V95Q150 89 300 94T600 93T900 95T1200 92V100Z" fill="#EAF4FF" opacity=".18"/></svg>' +
      [0, 1, 2].map(g => '<svg class="lg g' + g + '" viewBox="0 0 1200 100" preserveAspectRatio="xMidYMax slice"><g fill="#FFD98A">' + lights.filter((_, i) => i % 3 === g).join('') + '</g></svg>').join('') + '</div>');
    if (window.IntersectionObserver) new IntersectionObserver(es => f.classList.toggle('away', !es[es.length - 1].isIntersecting)).observe(f);
    const legal = f.querySelector('.legal');
    if (legal && !f.querySelector('.w-wish')) legal.insertAdjacentHTML('beforebegin', '<p class="w-wish"><span>' + N.esc(wish()) + '</span></p>');
  }
  const wish = () => (new Date().getMonth() === 0 ? (N.nyGreet && N.nyGreet()) || t('win.nyWish') : t('win.nyWish'));
  function relabelNY() {
    document.querySelectorAll('.w-ny').forEach(e => { e.textContent = N.nyGreet ? N.nyGreet() : ''; });
    const c = N.nyCount && N.nyCount(); if (c) document.querySelectorAll('.w-day').forEach(e => { e.setAttribute('aria-label', N.nyGreet()); const s = e.querySelector('small'); if (s) s.textContent = c.w; });
    document.querySelectorAll('.w-wish span').forEach(e => { e.textContent = wish(); });
  }

  /* ------------------------------------- every page: lights in the header, festive side columns */
  // a string of small coloured lights along the lower edge of the header (inside it, so it never covers content)
  function headerLights() {
    const h = document.querySelector('header.top');
    if (!h || h.querySelector('.w-hlights')) return;
    const n = Math.max(12, Math.round(innerWidth / 46)), cols = ['#FF6B6B', '#FFD36E', '#7FE0A0', '#8EC5FF', '#FFB86B'];
    const b = [];
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, seg = (u * n / 4) % 1, y = 1 + 7 * 4 * seg * (1 - seg);
      b.push('<i style="left:' + (u * 100).toFixed(2) + '%;top:' + y.toFixed(1) + 'px;--c:' + cols[i % cols.length] + '"></i>');
    }
    const k = Math.round(n / 4) || 1; let d = 'M0 1';
    for (let j = 0; j < k; j++) { const x0 = j / k * 1000, x1 = (j + 1) / k * 1000; d += 'Q' + ((x0 + x1) / 2).toFixed(0) + ' 15 ' + x1.toFixed(0) + ' 1'; }
    h.insertAdjacentHTML('beforeend', '<div class="w-hlights" aria-hidden="true"><svg viewBox="0 0 1000 10" preserveAspectRatio="none"><path d="' + d + '" fill="none" stroke="rgba(90,110,130,.35)" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>' + lamps(b) + '</div>');
  }
  // fir needles along a path: short strokes on both sides of the twig, three greens, with a little snow on top
  function firAlong(pts, seed, len) {
    let sd = seed; const rr = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    let back = '', mid = '', front = '', snow = '';
    for (let i = 0; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [x2, y2] = pts[i + 1], ang = Math.atan2(y2 - y, x2 - x);
      for (let k = 0; k < 12; k++) {
        const a = ang + (rr() < .5 ? -1 : 1) * (.5 + rr() * 1.2) + (rr() - .5) * .4, l = len * (.6 + rr() * .5);
        const p = 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + (Math.cos(a) * l).toFixed(1) + ' ' + (Math.sin(a) * l).toFixed(1);
        const r = rr(); if (r < .33) back += p; else if (r < .7) mid += p; else front += p;
      }
      if (i % 5 === 0 && rr() < .5) snow += '<ellipse cx="' + (x + (rr() - .5) * 8).toFixed(1) + '" cy="' + (y - 5 - rr() * 3).toFixed(1) + '" rx="' + (2.5 + rr() * 2.5).toFixed(1) + '" ry="1.4"/>';
    }
    return '<path d="' + back + '" stroke="#123E2A" stroke-width="1.8"/><path d="' + mid + '" stroke="#215B3B" stroke-width="1.6"/><path d="' + front + '" stroke="#3B8A58" stroke-width="1.4"/><g fill="#F4F8FC" opacity=".6" stroke="none">' + snow + '</g>';
  }
  function sideTop(seed) {
    // a fir garland draped across the top of the margin and down its outer edge, a red bow at the corner,
    // baubles hanging straight down on gold threads, warm lights along the garland
    const pts = [];
    for (let x = 168; x >= 22; x -= 4) { const u = (168 - x) / 146; pts.push([x, 20 + Math.sin(u * Math.PI) * 26 - u * 4]); }
    for (let y = 18; y <= 250; y += 4) pts.push([14 + Math.sin(y / 38) * 4 * (1 - y / 300), y]);
    const yAt = x => { const u = (168 - x) / 146; return 20 + Math.sin(u * Math.PI) * 26 - u * 4; };
    const balls = [[52, 62, '#D63440', '#F7D27A', 1, 34], [88, 112, '#E9B949', '#B8232F', 3, 28], [124, 74, '#3E7CC0', '#EAF4FF', 2, 30], [150, 132, '#2E8A5B', '#F7D27A', 1, 26]];
    let hang = '';
    balls.forEach(([x, len, c, c2, pat, sz], i) => {
      const y0 = yAt(x) + 2, y1 = y0 + len, hgt = sz * 1.2;
      const pc = (v, of) => (v / of * 100).toFixed(3) + '%', box = len + hgt;
      hang += '<span class="w-swing" style="left:' + pc(x - sz / 2, 175) + ';top:' + pc(y0, 270) + ';width:' + pc(sz, 175) + ';height:' + pc(box, 270) + ';animation-delay:' + (-i * 1.6 - seed % 3).toFixed(1) + 's"><svg viewBox="0 0 ' + sz + ' ' + box.toFixed(1) + '" aria-hidden="true"><path d="M' + sz / 2 + ' 0V' + len + '" stroke="#D9B45A" stroke-width="1"/>' +
        '<svg y="' + (len - 1) + '" width="' + sz + '" height="' + hgt.toFixed(1) + '" viewBox="0 0 40 48">' + BALL(c, c2, pat).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg></svg></span>';
    });
    const lights = [], cols = ['#FFD36E', '#FF8A7A', '#FFF1CC', '#9FD8FF'];
    pts.forEach(([x, y], i) => { if (i % 6 === 3) lights.push('<circle cx="' + (x + (i % 12 < 6 ? 3 : -3)).toFixed(1) + '" cy="' + (y + 3).toFixed(1) + '" r="2.7" fill="' + cols[(i / 6 | 0) % 4] + '"/>'); });
    const bow = '<g transform="translate(24 22)"><path d="M0 0C-8-13-25-13-23 0C-21 8-7 5 0 0Z" fill="#D63440"/><path d="M0 0C8-13 25-13 23 0C21 8 7 5 0 0Z" fill="#C92A36"/>' +
      '<path d="M-3-2C-8-8-17-9-18-3" stroke="#F27C84" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/><path d="M-2 2L-10 26L-4 22L-1 28Z" fill="#A61E2B"/><path d="M2 2L9 27L3 23L1 29Z" fill="#B8232F"/><ellipse cx="0" cy="1" rx="5.5" ry="6" fill="#B8232F"/></g>';
    const open = '<svg viewBox="0 0 175 270" aria-hidden="true" focusable="false">';
    return '<div class="w-stop">' + hang + open + '<g fill="none" stroke-linecap="round">' + firAlong(pts, seed, 15) + '</g>' + bow + '</svg>' +
      [0, 1, 2].map(g => open.replace('<svg', '<svg class="lg g' + g + '"') + lights.filter((_, i) => i % 3 === g).join('') + '</svg>').join('') + '</div>';
  }
  // both side decorations reuse the same SVG defs; suffix the ids so the page never has duplicate ids
  const uniqIds = (svg, k) => svg.replace(/id="([^"]+)"/g, 'id="$1-' + k + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1-' + k + ')').replace(/href="#([^"]+)"/g, 'href="#$1-' + k + '"');
  function sideBottom(seed) {
    // a snowdrift with a small decorated fir tree and two wrapped presents
    let sd = seed; const rr = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    let tree = '';
    for (const [w, y0, y1] of [[46, 40, 92], [38, 22, 70], [28, 6, 48], [16, -8, 26]]) tree += '<path d="M60 ' + y0 + 'L' + (60 + w) + ' ' + y1 + 'Q60 ' + (y1 + 8) + ' ' + (60 - w) + ' ' + y1 + 'Z" fill="#1F5A3C"/><path d="M60 ' + y0 + 'L' + (60 + w * .55) + ' ' + (y0 + (y1 - y0) * .55) + 'Q60 ' + (y0 + (y1 - y0) * .5) + ' ' + (60 - w * .55) + ' ' + (y0 + (y1 - y0) * .55) + 'Z" fill="#F4F8FC" opacity=".8"/>';
    let orn = ''; const oc = ['#D63440', '#E9B949', '#3E7CC0', '#F4F8FC'];
    for (let i = 0; i < 11; i++) { const y = 20 + rr() * 66, hw = 6 + (y + 8) * .42; orn += '<circle cx="' + (60 + (rr() - .5) * hw * 1.5).toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (2.2 + rr() * 1.6).toFixed(1) + '" fill="' + oc[i % 4] + '"/>'; }
    const star = '<path d="M60 -22l3.2 9.6h10.1l-8.2 5.9 3.1 9.6-8.2-5.9-8.2 5.9 3.1-9.6-8.2-5.9h10.1z" fill="#F7D27A" stroke="#E0A93A" stroke-width="1"/>';
    const gift = (x, w, h, c, r) => '<g transform="translate(' + x + ' ' + (118 - h) + ')"><rect width="' + w + '" height="' + h + '" rx="2" fill="' + c + '"/><rect width="' + w + '" height="' + h + '" rx="2" fill="url(#wGiftSh)"/>' +
      '<rect x="' + (w / 2 - 3) + '" width="6" height="' + h + '" fill="' + r + '"/><rect y="' + (h * .3) + '" width="' + w + '" height="5" fill="' + r + '"/>' +
      '<path d="M' + (w / 2) + ' 0C' + (w / 2 - 6) + ' -10 ' + (w / 2 - 16) + ' -6 ' + (w / 2 - 10) + ' 0ZM' + (w / 2) + ' 0C' + (w / 2 + 6) + ' -10 ' + (w / 2 + 16) + ' -6 ' + (w / 2 + 10) + ' 0Z" fill="' + r + '"/></g>';
    return '<svg class="w-sbot" viewBox="0 -30 170 160" aria-hidden="true" focusable="false"><defs><linearGradient id="wGiftSh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>' +
      '<rect x="56" y="90" width="8" height="16" fill="#5A3D27"/>' + tree + orn + star +
      gift(98, 34, 28, '#D63440', '#F7D27A') + gift(126, 26, 20, '#2E8A5B', '#F4F8FC') +
      '<path d="M-4 130V108C20 98 44 104 70 106S120 100 174 108V130Z" fill="#F4F8FC"/><path d="M-4 112C22 103 46 108 72 110S124 104 174 111" stroke="#D3E3F2" stroke-width="2" fill="none"/></svg>';
  }
  function sides() {
    if (!document.querySelector('.w-side')) {
      document.body.insertAdjacentHTML('beforeend', '<div class="w-side l" aria-hidden="true">' + uniqIds(sideTop(17) + sideBottom(23), 'l') + '</div><div class="w-side r" aria-hidden="true">' + uniqIds(sideTop(41) + sideBottom(57), 'r') + '</div>');
    }
    // the free margin beside the page: measured from the header's and the page's own content edges, so nothing is ever covered
    const vw = document.documentElement.clientWidth;
    let L = vw / 2, R = vw / 2;
    // header children can be wider than its wrap (the search box on wide screens), so its logo and tools count too
    for (const sel of ['header.top .logo', 'header.top .tools', 'header.top nav']) {
      const e = document.querySelector(sel); if (!e) continue;
      const r = e.getBoundingClientRect(); if (r.width) { L = Math.min(L, r.left); R = Math.max(R, r.right); }
    }
    for (const e of document.querySelectorAll('header.top .wrap, #app .wrap, footer.site .wrap')) {
      const r = e.getBoundingClientRect(); if (!r.width) continue;
      const cs = getComputedStyle(e);
      L = Math.min(L, r.left + parseFloat(cs.paddingLeft)); R = Math.max(R, r.right - parseFloat(cs.paddingRight));
    }
    const wl = Math.min(230, Math.floor(L - 12), Math.floor(vw - R - 12)), wr = wl;   // same width on both sides
    const [l, r] = [document.querySelector('.w-side.l'), document.querySelector('.w-side.r')];
    l.style.width = wl + 'px'; l.hidden = wl < 58; r.style.width = wr + 'px'; r.hidden = wr < 58;
  }
  decorateHero(); headerLights(); sides();
  { const O = window.NARX_OPEN, far = () => { forest(); drawBits(); }; if (O && O.active) O.onclose.push(far); else far(); } // the foot of the page and the drawings for the flying snow can wait for the opening screen
  addEventListener('resize', () => { clearTimeout(sides._t); sides._t = setTimeout(sides, 150); });
  addEventListener('hashchange', () => setTimeout(sides, 60)); addEventListener('load', sides);
  new MutationObserver(() => { clearTimeout(sides._m); sides._m = setTimeout(sides, 80); }).observe(document.getElementById('app') || document.body, { childList: true });

  /* --------------------------------------------- header: frost when scrolled */
  const hdr = document.querySelector('header.top');
  let scTick = false;
  addEventListener('scroll', () => { if (scTick) return; scTick = true; requestAnimationFrame(() => { scTick = false; if (hdr) hdr.classList.toggle('scrolled', scrollY > 8); }); }, { passive: true });

  apply(); if (window.NARX_OPEN) window.NARX_OPEN.onopen.push(() => { apply(); sides(); }); // under the opening screen the snow of the page waits, and the margins beside the page are measured again when it has its own size
})();

;
/* js/app.js */
/* NARX shell: router, header, language, area selector, drawer, legal dialogs, intro trigger. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, R = N.routes, esc = N.esc, D = window.NARX_DATA, t = N.t;
  const TITLES = {
    home: ['hero.title', 'hero.sub2'], where: ['mx.title', 'mx.sub'], compare: ['cp.title', 'hero.sub2'], categories: ['ct.title', 'ct.formula'], cat: ['ct.title', 'ct.formula'],
    basket: ['bk.title', 'bk.intro'], insights: ['nav.insights', 'home.insD'], business: ['bz.kicker', 'bz.hsub'], admin: ['nav.admin', 'demo.banner'],
    about: ['nav.about', 'foot.desc'], stores: ['nav.stores', 'rs.intro'], account: ['acc.title', 'acc2.lead'], products: ['pl.title', 'pl.meta'], methodology: ['mt.title', 'mt.lead'], product: ['nav.products', 'pl.meta'],
    faq: ['faq.title', 'faq.lead'], contact: ['ct2.title', 'ct2.lead'], vs: ['cmp.title', 'cmp.lead'],
    staples: ['sb.title', 'sb.listD'], collect: ['cl.title', 'cl.lead'], terms: ['lg.termsT', 'lg.review'], privacy: ['lg.privT', 'lg.review'], feedback: ['fb.title', 'fb.lead']
  };
  N.setMeta = d => { const m = document.querySelector('meta[name=description]'); if (m) m.setAttribute('content', d); };
  N.setLd = obj => {
    let s = document.getElementById('ld'); if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'ld'; document.head.appendChild(s); }
    s.textContent = obj ? JSON.stringify(obj).replace(/</g, '\\u003c') : JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'NARX', inLanguage: ['en', 'ru', 'uz'] });
  };
  N.setDistrict = d => { S.district = d; N.save(); document.getElementById('locLabel').textContent = d ? N.dn(d) : t('hdr.allCity'); };

  // admin code (about 140 KB) loads only when an admin page is opened
  let adminLoading = null;
  N.loadAdmin = function () {
    if (R.admin) return Promise.resolve();
    // the team's tools work on the source rows, so those load first and the catalogue is rebuilt from them
    const rows = window.NARX_REAL.hasRows() ? [] : ['js/parse.js', 'js/real-rows.js', 'js/names-en.js'];
    if (!adminLoading) adminLoading = rows.concat(['js/i18n-admin.js', 'js/admin.js', 'js/admin-real.js']).reduce((p, src) => p.then(() => new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = src; sc.onload = res; sc.onerror = () => rej(new Error('load ' + src)); document.body.appendChild(sc); })), Promise.resolve()).then(() => { if (rows.length) N.rebuild({ real: true }); });
    return adminLoading;
  };
  // store locations (about 300 KB) load after the page is ready, or at once when the store map is opened
  let locLoading = null;
  N.loadStores = function () {
    if (N.locLoaded && N.locLoaded()) return Promise.resolve();
    if (!locLoading) locLoading = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'js/stores-data.js'; sc.onload = res; sc.onerror = () => { locLoading = null; rej(new Error('load stores')); }; document.body.appendChild(sc); })
      .then(() => N.later(() => { const el = document.getElementById('locTeaser'); if (el && N.locTeaserHtml) el.innerHTML = N.locTeaserHtml(); }));
    return locLoading;
  };
  function route() {
    const h = decodeURIComponent((location.hash || '#home').slice(1)) || 'home';
    let name = h, param = '';
    const i = h.indexOf('-'); if (i > 0) { name = h.slice(0, i); param = h.slice(i + 1); }
    if (name === 'p') name = 'product';
    if (name === 'product' && !N.P[param] && N.P[N.pid(param)]) { location.replace('#p-' + N.pid(param)); return; } // moved when chains were matched
    if (name === 'stores' && N.locLoaded && !N.locLoaded()) { N.view('<div class="wrap loading" aria-busy="true"><div class="skel" style="height:44px;width:40%"></div><div class="skel" style="height:520px"></div><p class="muted">' + t('loc.loading') + '</p></div>'); N.loadStores().then(route, () => { N.closeModal(); R.stores(param); }); return; }
    // the admin demo is for the NARX team only: visitors who open #admin directly see a short note instead (team mode is switched on in Price check)
    if (name === 'admin' && !N.team()) { N.closeModal(); N.setLd(null); document.title = t('adm.gateT') + ' · NARX'; N.view('<div class="wrap stack-m" style="padding:56px 0 72px;max-width:640px"><h1>' + N.esc(t('adm.gateT')) + '</h1><p class="lead">' + N.esc(t('adm.gateD')) + '</p><div class="row" style="gap:10px"><a class="btn lime" href="#home">' + N.esc(t('adm.gateHome')) + '</a><a class="btn ghost" href="#contact">' + N.esc(t('nav.contact')) + '</a></div></div>'); return; }
    if (name === 'admin' && !R.admin) { N.view('<div class="wrap loading" aria-busy="true"><div class="skel" style="height:44px;width:50%"></div><div class="skel" style="height:220px"></div></div>'); N.loadAdmin().then(route, () => { adminLoading = null; R.notFound(); }); return; }
    N.closeModal();
    N.setLd(null);
    const tt = TITLES[name] || TITLES.home; document.title = (name === 'home' ? 'NARX — ' + t(tt[0]) : t(tt[0]) + ' · NARX'); N.setMeta(t(tt[1]));
    const navKey = name === 'product' || name === 'vs' || name === 'where' ? 'products' : name === 'cat' ? 'categories' : ['methodology', 'faq', 'contact', 'business'].includes(name) ? 'about' : name;
    document.body.dataset.route = name;
    document.querySelectorAll('nav.main a, .tabbar a').forEach(a => { if (a.dataset.r === navKey) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    try {
      if (name === 'cat') R.cat(param);
      else if (R[name]) R[name](param);
      else R.notFound();
    } catch (e) {
      console.error(e);
      N.view('<div class="wrap empty" style="padding:96px 16px"><h2>' + t('err.page') + '</h2><p style="margin-top:8px">' + t('err.pageD') + '</p><p style="margin-top:16px"><a class="btn" href="#home">' + t('nf.home') + '</a></p></div>');
    }
    if (N.scrollToId) { const el = document.getElementById(N.scrollToId); N.scrollToId = null; if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60); }
    heroSearch();
    const main = document.getElementById('app'); if (main && (document.activeElement === document.body || !document.contains(document.activeElement))) main.focus({ preventScroll: true });
  }
  N.go = route;

  /* ---------- moving between pages ----------
     The old page gives way to the new one while the header, the snow and the side decorations stay still, and the picture of the chosen product flies
     to its place on the product page (and back). Browsers without view transitions, and people who asked for less motion, simply get the next page.
     "Back" returns to the place on the page the visitor left. */
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  let turns = 0, flight = null, spots = {}, at = (history.state && history.state.i) || 0, top = at;
  if (document.startViewTransition) document.documentElement.classList.add('has-vt'); // the page itself needs no fade then
  try { history.scrollRestoration = 'manual'; spots = JSON.parse(sessionStorage.getItem('narx.spots') || '{}'); } catch (e) { spots = {}; }
  if (!at) { at = top = Math.max.apply(null, Object.keys(spots).map(Number).concat([0])) + 1; try { history.replaceState({ i: at }, ''); } catch (e) { } }
  let spotT = 0;
  addEventListener('scroll', () => { if (!spotT) spotT = setTimeout(() => { spotT = 0; if (!document.documentElement.classList.contains('vt')) spots[at] = Math.round(scrollY); }, 120); }, { passive: true });
  addEventListener('pagehide', () => { spots[at] = window.NARX_FIRST ? window.NARX_FIRST.y : Math.round(scrollY); try { const k = Object.keys(spots).map(Number).sort((a, b) => b - a).slice(0, 40), o = {}; k.forEach(i => { o[i] = spots[i]; }); sessionStorage.setItem('narx.spots', JSON.stringify(o)); } catch (e) { } });
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#p-"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const box = a.closest('.pcard,.fl-t,.vg,tr,li') || a, pic = box.querySelector('.pic'); flight = pic ? { pic, t: Date.now() } : null;
  }, true);
  const goodsPic = () => document.querySelector('#app .pp-pic .pic');
  const inView = el => { const r = el.getBoundingClientRect(); return r.width > 8 && r.bottom > 70 && r.top < innerHeight; };
  function travel() {
    const i = history.state && history.state.i, back = !!i && i !== at;
    if (i) at = i; else { at = top = Math.max(top, at) + 1; try { history.replaceState({ i: at }, ''); } catch (e) { } }
    const from = flight && Date.now() - flight.t < 1500 && flight.pic.isConnected && inView(flight.pic) ? flight.pic : null; flight = null;
    const old = !from && back ? goodsPic() : null, id = old && (document.querySelector('#app .pp') || {}).dataset; // leaving a product page with "back"
    // a new page always opens at its top, "back" at the place that was left; a link to a part of a page scrolls there by itself
    let moved = false; const step = () => { moved = true; const part = !!N.scrollToId; N.whole = part || (back && spots[at] > 200); route(); N.whole = false; if (N.dress) N.dress(); if (!part) window.scrollTo(0, back ? spots[at] || 0 : 0); };
    if (!document.startViewTransition || calm() || document.hidden || document.body.classList.contains('intro-on')) { step(); return; }
    const root = document.documentElement, name = (el, v) => { if (el) el.style.viewTransitionName = v; }, turn = ++turns; let to = null;
    const first = from || (old && inView(old) && !old.querySelector('.phb.w') ? old : null); // a photo on white cannot leave the warm window without its white square
     root.classList.add('vt'); root.classList.toggle('vt-w', !!(first && first.querySelector('.phb.w'))); name(first, 'v-good');
    let tr; try {
      tr = document.startViewTransition(() => {
        name(from, ''); step();
        if (from) to = goodsPic();
        else if (old && id && id.p) { const a = Array.from(document.querySelectorAll('#app a[href="#p-' + CSS.escape(id.p) + '"]')).map(x => (x.closest('.pcard,.fl-t,.vg,tr,li') || x).querySelector('.pic')).find(x => x && inView(x)); to = a || null; }
        name(to, 'v-good');
      });
    } catch (e) { root.classList.remove('vt'); step(); return; }
    setTimeout(() => { if (!moved) tr.skipTransition(); }, 700); // a browser that draws nothing right now still changes the page
    const done = () => { name(to, ''); if (turn === turns) root.classList.remove('vt'); };
    tr.ready.catch(() => { }); tr.updateCallbackDone.catch(() => { }); tr.finished.then(done, done);
  }
  // On the home page the search field in the header appears once the big one has scrolled away
  let heroIO = null;
  function heroSearch() {
    if (heroIO) { heroIO.disconnect(); heroIO = null; } if (!(window.NARX_FIRST && window.NARX_FIRST.kept)) document.body.classList.remove('past-hero'); // on a page that was put back the field is there already
    const box = document.getElementById('heroSearch'), el = box && box.closest('.sbox'); if (!el || !window.IntersectionObserver) return;
    heroIO = new IntersectionObserver(es => document.body.classList.toggle('past-hero', !es[0].isIntersecting && es[0].boundingClientRect.top < 0), { rootMargin: '-60px 0px 0px 0px' }); heroIO.observe(el);
  }

  // On a phone the round question button steps aside while the page is read downwards and comes back on the way up
  let wasY = (window.NARX_FIRST && window.NARX_FIRST.kept && window.NARX_FIRST.y) || 0;
  addEventListener('scroll', () => { const y = Math.max(0, scrollY), d = y - wasY; if (Math.abs(d) < 8) return; wasY = y; document.body.classList.toggle('reading', d > 0 && y > 320); }, { passive: true });

  function applyLang() {
    document.documentElement.lang = S.lang === 'uz' ? 'uz-Latn' : S.lang;
    const strip = document.getElementById('demoStrip'); if (strip) { strip.dataset.i18n = 'demo.banner2'; strip.hidden = !N.demoOn(); } // shown only while sample stores are switched on
    document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n, e.dataset.i18nX ? { x: e.dataset.i18nX } : null); });
    document.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-al]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.i18nAl)); });
    document.querySelectorAll('[data-i18n-alt]').forEach(e => { e.alt = t(e.dataset.i18nAlt); });
    document.querySelectorAll('[data-logo]').forEach(e => { e.innerHTML = N.logo(+e.dataset.logo); });
    document.getElementById('locLabel').textContent = S.district ? N.dn(S.district) : t('hdr.allCity');
    document.getElementById('langSel').value = S.lang;
    const og = document.querySelector('meta[property="og:locale"]'); if (og) og.content = { en: 'en_US', ru: 'ru_RU', uz: 'uz_UZ' }[S.lang];
  }
  N.setLang = function (l) { if (!['en', 'ru', 'uz'].includes(l)) return; S.lang = l; N.save(); N.rebuild(); applyLang(); N.badge(); route(); if (N.cart && N.cart.isOpen) N.cart.render(); (N.onLang || []).forEach(f => f()); };

  function openDrawer() {
    const links = [['home', 'nav.home'], ['compare', 'nav.search'], ['products', 'nav.products'], ['stores', 'nav.stores'], ['basket', 'nav.basket'], ['staples', 'nav.staples'], ['insights', 'nav.insights'], ['business', 'nav.business'], ['about', 'nav.about'], ['faq', 'nav.faq'], ['contact', 'nav.contact'], ['methodology', 'foot.data'], ['categories', 'nav.categories'], ['vs', 'cmp.title'], ['account', 'nav.account'], ['admin', 'nav.admin']].filter(([h]) => h !== 'admin' || N.team()).concat(N.team() ? [['collect', 'nav.collect']] : []);
    const bx = N.modal('<div class="row between"><span style="color:var(--brand)">' + N.logo(26) + '</span><button class="btn sm" data-close>' + t('nav.close') + '</button></div><h3 id="modalTitle" class="sr">' + t('nav.menu') + '</h3><nav class="drawer" style="margin-top:10px" aria-label="' + esc(t('nav.menu')) + '">' + '<button type="button" class="drawer-ask" data-ask="">' + esc(t('nav.ask')) + '</button>' + links.map(([h, k]) => '<a href="#' + h + '">' + esc(t(k)) + '</a>').join('') + '</nav>' +
      '<div class="row" style="margin-top:16px">' + (N.demoOn() ? '<button class="btn sm" id="dLoc">' + esc(t('hdr.area')) + ': ' + esc(S.district ? N.dn(S.district) : t('hdr.allCity')) + '</button>' : '') + '<div class="seg" role="group" aria-label="' + esc(t('hdr.lang')) + '">' + ['en', 'ru', 'uz'].map(l => '<button data-lang="' + l + '" aria-pressed="' + (S.lang === l) + '">' + l.toUpperCase() + '</button>').join('') + '</div></div>');
    if (bx.querySelector('#dLoc')) bx.querySelector('#dLoc').addEventListener('click', () => { N.closeModal(); openLoc(); });
    bx.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { N.closeModal(); N.setLang(b.dataset.lang); }));
  }
  function openLoc() {
    const counts = {}; N.stores.forEach(s => { counts[s.district] = (counts[s.district] || 0) + 1; });
    const bx = N.modal('<h3 id="modalTitle">' + t('area.title') + '</h3><p class="small muted" style="margin:6px 0 14px">' + t('area.intro', { c: D.CITIES_PLANNED.map(N.dn).join(', ') }) + '</p>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px"><button class="pill" data-d="" aria-pressed="' + (!S.district) + '">' + esc(t('hdr.allCity')) + '</button>' +
      D.DISTRICTS.map(d => '<button class="pill" data-d="' + esc(d) + '" aria-pressed="' + (S.district === d) + '">' + esc(N.dn(d)) + ' <span class="tiny" style="opacity:.7;margin-left:4px">' + (counts[d] || 0) + '</span></button>').join('') + '</div><p class="tiny muted" style="margin-top:10px">' + t('area.note') + '</p><div class="row end" style="margin-top:14px"><button class="btn" data-close>' + t('c.close') + '</button></div>');
    bx.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { N.setDistrict(b.dataset.d); N.closeModal(); N.toast(b.dataset.d ? t('area.toastD', { d: N.dn(b.dataset.d) }) : t('area.toastAll'), 'ok'); route(); }));
  }
  const LEGAL = { terms: ['legal.terms', 'legal.termsB'], privacy: ['legal.privacy', 'legal.privacyB'], method: ['legal.method', 'legal.methodB'] };

  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]'); if (add) { e.preventDefault(); N.addToBasket(add.dataset.add, 1, { from: add, store: add.dataset.store || null }); return; }
    if (e.target.closest('[data-close]')) { e.preventDefault(); N.closeModal(); return; }
    if (e.target.id === 'modal') { N.closeModal(); return; }
    if (e.target.closest('[data-clear-district]')) { N.setDistrict(''); route(); return; }
    const lg = e.target.closest('[data-legal]'); if (lg) { const [a, b] = LEGAL[lg.dataset.legal]; N.modal('<h3 id="modalTitle">' + esc(t(a)) + '</h3><p class="muted" style="margin:10px 0 18px">' + esc(t(b)) + '</p><div class="row end"><button class="btn" data-close>' + t('c.close') + '</button></div>'); return; }
    if (e.target.closest('[data-focus-search]')) N.focusSearch = true;
    const q = e.target.closest('a[data-q]'); if (q) { N.setQ(q.dataset.q); N.remember(q.dataset.q); }
    const lnk = e.target.closest('a[href^="#"]');
    if (lnk && lnk.getAttribute('href') === location.hash && !e.defaultPrevented) { e.preventDefault(); route(); }
  });
  document.addEventListener('keydown', e => {
    const m = document.getElementById('modal');
    if (e.key === 'Escape' && !m.hidden) N.closeModal();
    if (e.key === 'Tab' && !m.hidden) {
      const f = m.querySelectorAll('a[href],button:not([disabled]),input,select,textarea'); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName) && !document.getElementById('intro')) { const hs = document.getElementById('hsearch'); if (hs && hs.offsetParent) { e.preventDefault(); hs.focus(); } }
  });
  window.addEventListener('hashchange', travel);

  /* header & footer wiring */
  N.bindSearch(document.getElementById('hsearch'), { list: document.getElementById('hsearch-l') });
  document.getElementById('langSel').addEventListener('change', e => N.setLang(e.target.value));
  // The chains publish one price list for the whole city, so there is no district to choose: the pin opens the map of their shops.
  // Districts matter only for the sample stores of the demo mode.
  if (!N.demoOn() && S.district) { S.district = ''; N.save(); }
  document.getElementById('locBtn').addEventListener('click', () => { if (N.demoOn()) openLoc(); else location.hash = 'stores'; });
  document.getElementById('menuBtn').addEventListener('click', openDrawer);
  document.getElementById('moreBtn').addEventListener('click', openDrawer);
  document.getElementById('founderCopy').addEventListener('click', () => N.copy('abduhakimhakimov5@gmail.com', t('founder.copied')));
  document.getElementById('replayIntro').addEventListener('click', () => { try { sessionStorage.removeItem('narx.intro'); } catch (er) { } if (location.hash !== '#home' && location.hash !== '') location.hash = 'home'; window.scrollTo(0, 0); setTimeout(N.intro, 60); });

  /* label stacked table cells for the phone card layout */
  const labelCells = () => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, q = c; while ((q = q.previousElementSibling)) i += q.colSpan; const tb = c.closest('table'), hc = tb && tb.tHead && tb.tHead.rows[0] ? tb.tHead.rows[0].cells[i] : null; c.dataset.l = hc ? hc.textContent.replace(/[↑↓]/g, '').trim() : ''; } };
  new MutationObserver(labelCells).observe(document.getElementById('app'), { childList: true, subtree: true });

  // a page that is loaded again stands at the place where it was; a page kept by js/first.js is already on the screen and is built in its place in one go
  const kept = window.NARX_FIRST && window.NARX_FIRST.kept, again = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type, y = kept ? Math.round(scrollY) : again && again !== 'navigate' ? spots[at] || 0 : 0;
  const near = kept && document.getElementById('locTeaser'), was = near ? near.innerHTML : ''; // the nearest shops come later from their own file: until then they stay as they were
  if (!kept && !(window.NARX_OPEN && window.NARX_OPEN.active)) { const c = document.documentElement.classList; c.add('first'); setTimeout(() => c.remove('first'), 900); }
  N.whole = !!kept || y > 200; applyLang(); N.badge(); route(); if (N.applyCyr) N.applyCyr(); N.whole = false; if (N.dress) N.dress(); if (was) { const e = document.getElementById('locTeaser'); if (e) e.innerHTML = was; } if (y) window.scrollTo(0, y);
  (window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => { N.loadStores().catch(() => { }); setTimeout(N.warmSearch, 900); }, { timeout: 3000 });
})();

;
/* js/assistant-ui.js */
/* NARX assistant panel: launcher, conversation log, suggestion chips, optional Claude layer. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, A = N.assistant;
  const KEY = 'narx.asst';
  let st = { msgs: [], ctx: {}, open: false, claude: true };
  try { const v = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (v && Array.isArray(v.msgs)) st = Object.assign(st, v); } catch (e) { }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ msgs: st.msgs.slice(-40), ctx: st.ctx, open: st.open, claude: st.claude })); } catch (e) { } };
  const L = () => S.lang, tt = (k, v) => A.tt(L(), k, v);
  let sample = null, busy = false, ctl = null;

  const ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 8.5h7M8.5 11.5h4.5"/></svg>';
  document.querySelectorAll('.as-root').forEach(e => e.remove()); // the button that js/first.js put back
  const root = document.createElement('div'); root.className = 'as-root';
  root.innerHTML = '<button type="button" class="as-launch" id="asLaunch" aria-expanded="false" aria-controls="asPanel">' + ICON + '<span id="asLaunchL"></span></button>' +
    '<section class="as-panel" id="asPanel" role="dialog" aria-modal="false" aria-labelledby="asTitle" hidden>' +
    '<header class="as-top"><span class="as-mark" aria-hidden="true">' + ICON + '</span><div class="as-tt"><h2 id="asTitle"></h2><p id="asSub"></p></div>' +
    '<button type="button" class="as-ib" id="asNew"></button><button type="button" class="as-ib as-x" id="asClose"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>' +
    '<div class="as-log" id="asLog" role="log" aria-live="polite"></div>' +
    '<div class="as-chips" id="asChips"></div>' +
    '<form class="as-form" id="asForm" novalidate><label class="sr" for="asIn" id="asInL"></label><textarea id="asIn" rows="1" maxlength="500" autocomplete="off"></textarea><button type="submit" class="as-send" id="asSend"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg><span class="sr" id="asSendL"></span></button></form>' +
    '<div class="as-foot"><span id="asNote"></span><label class="as-cl" id="asCl" hidden><input type="checkbox" id="asClIn"> <span id="asClL"></span></label></div></section>';
  document.body.appendChild(root);
  const $ = id => document.getElementById(id);
  const panel = $('asPanel'), log = $('asLog'), input = $('asIn'), launch = $('asLaunch');

  function labels() {
    $('asLaunchL').textContent = tt('ui_launch'); launch.setAttribute('aria-label', tt('ui_launch')); launch.title = tt('ui_launch'); $('asTitle').textContent = tt('ui_title'); $('asSub').textContent = tt('ui_sub');
    $('asNew').textContent = tt('ui_clear'); $('asClose').setAttribute('aria-label', tt('ui_close')); input.placeholder = tt('ui_ph');
    $('asInL').textContent = tt('ui_ph'); $('asSendL').textContent = tt('ui_send'); $('asNote').textContent = tt('ui_note'); $('asClL').textContent = tt('ui_claude');
    log.setAttribute('aria-label', tt('ui_log'));
  }
  function bubble(m) {
    if (m.role === 'user') return '<div class="as-msg me"><span class="sr">' + esc(tt('ui_you')) + ': </span>' + esc(m.text) + '</div>';
    return '<div class="as-msg bot" lang="' + (m.lang === 'uz' ? 'uz-Latn' : m.lang || L()) + '">' + (m.html || '') + (m.via ? '<p class="as-via">' + esc(A.tt(m.lang || L(), 'claudeNote')) + '</p>' : '') + '</div>';
  }
  function render() {
    if (st.msgs.length === 1 && st.msgs[0].welcome && st.msgs[0].lang !== L()) st.msgs = [];
    if (!st.msgs.length) st.msgs.push({ role: 'assistant', text: '', html: '<p>' + esc(tt('hello')) + '</p>', lang: L(), chips: A.T.chips[{ en: 0, ru: 1, uz: 2 }[L()]].slice(0, 6), welcome: true });
    log.innerHTML = st.msgs.map(bubble).join('');
    const last = st.msgs[st.msgs.length - 1];
    chips(last && last.role === 'assistant' ? last.chips || [] : []);
    panel.classList.toggle('fresh', st.msgs.length === 1 && !!st.msgs[0].welcome); // before the first question the suggestions stand as a list
    toAnswer();
  }
  // a long answer is read from its beginning: the last question stands at the top; a short one is simply shown whole
  function toAnswer() {
    const all = log.querySelectorAll('.as-msg.me'), q = all[all.length - 1], end = log.scrollHeight - log.clientHeight;
    log.scrollTop = q ? Math.min(end, log.scrollTop + q.getBoundingClientRect().top - log.getBoundingClientRect().top - 14) : end;
  }
  function chips(list) { $('asChips').innerHTML = (list || []).slice(0, 6).map(c => '<button type="button" class="as-chip">' + esc(c) + '</button>').join(''); }
  function open(v) {
    st.open = v; save(); panel.hidden = !v; launch.setAttribute('aria-expanded', String(v)); root.classList.toggle('on', v);
    document.body.classList.toggle('as-open', v);
    if (v) { render(); setTimeout(() => input.focus({ preventScroll: true }), 30); A.claude().then(sm => { sample = sm; $('asCl').hidden = !sm; $('asClIn').checked = !!st.claude; }); }
    else launch.focus({ preventScroll: true });
  }
  N.openAssistant = function (q) { open(true); if (q) send(q); };

  async function send(text) {
    text = String(text || '').trim().slice(0, 500); if (!text || busy) return;
    const welcome = st.msgs.length === 1 && st.msgs[0].welcome; if (welcome) st.msgs = [];
    st.msgs.push({ role: 'user', text }); input.value = ''; autosize();
    let res;
    try { res = A.answer(text, st.ctx); } catch (e) { console.error(e); res = { kind: 'unknown', lang: L(), html: '<p>' + esc(A.tt(L(), 'unknown')) + '</p>', chips: [], ctx: st.ctx, refs: [] }; }
    st.ctx = res.ctx || st.ctx;
    const msg = { role: 'assistant', text: '', html: res.html, lang: res.lang, chips: res.chips, kind: res.kind };
    const useClaude = sample && st.claude && (res.kind === 'unknown' || res.kind === 'notfound');
    if (!useClaude) { msg.text = textOf(res.html); st.msgs.push(msg); save(); render(); if (res.action === 'added') N.badge(true); return; }
    // Claude layer: grounded in the same NARX data through tool calls
    busy = true; st.msgs.push({ role: 'assistant', text: '', html: '<p class="as-wait">' + esc(A.tt(res.lang, 'ui_thinking')) + '</p>', lang: res.lang, pending: true }); render();
    ctl = new AbortController();
    const hist = st.msgs.filter(m => !m.pending && (m.role === 'user' || m.text)).map(m => ({ role: m.role, text: m.role === 'user' ? m.text : m.text }));
    try {
      const out = await A.askClaude(hist, txt => { const p = st.msgs[st.msgs.length - 1]; if (p && p.pending) { p.html = A.mdToHtml(txt); log.lastElementChild.innerHTML = p.html; toAnswer(); } }, ctl.signal);
      st.msgs.pop(); st.msgs.push({ role: 'assistant', text: out, html: A.mdToHtml(out), lang: res.lang, chips: res.chips, via: 'claude' });
    } catch (e) {
      st.msgs.pop();
      if (e && e.code === 'not_granted') { sample = null; $('asCl').hidden = true; }
      msg.html = res.html + '<p class="as-via">' + esc(A.tt(res.lang, 'ui_claudeErr')) + '</p>'; msg.text = textOf(res.html); st.msgs.push(msg);
    } finally { busy = false; ctl = null; save(); render(); }
  }
  const textOf = html => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.replace(/\s+/g, ' ').trim().slice(0, 1200); };
  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(120, input.scrollHeight) + 'px'; }

  launch.addEventListener('click', () => open(panel.hidden));
  $('asClose').addEventListener('click', () => open(false));
  $('asNew').addEventListener('click', () => { if (ctl) ctl.abort(); st.msgs = []; st.ctx = {}; save(); render(); input.focus(); });
  $('asClIn').addEventListener('change', e => { st.claude = e.target.checked; save(); });
  $('asForm').addEventListener('submit', e => { e.preventDefault(); send(input.value); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input.value); } });
  input.addEventListener('input', autosize);
  $('asChips').addEventListener('click', e => { const b = e.target.closest('.as-chip'); if (b) send(b.textContent); });
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); open(false); } });
  log.addEventListener('click', e => {
    const c = e.target.closest('[data-copy]'); if (c) { e.preventDefault(); N.copy(c.dataset.copy, N.t('founder.copied')); return; }
    const pq = e.target.closest('[data-pq]'); if (pq) { e.preventDefault(); N.openProducts({ q: pq.dataset.pq }); }
    const a = e.target.closest('a[href^="#"]'); if ((a || pq) && window.matchMedia('(max-width: 700px)').matches) open(false);
  });
  document.addEventListener('click', e => { const t = e.target.closest('[data-ask]'); if (t) { e.preventDefault(); if (!document.getElementById('modal').hidden) N.closeModal(); N.openAssistant(t.dataset.ask || ''); } });
  // language changes re-label the panel
  const _setLang = N.setLang; N.setLang = function (l) { _setLang(l); labels(); if (!panel.hidden) render(); };
  labels(); if (st.open && window.matchMedia('(min-width: 701px)').matches) open(true);
})();

;
/* js/ready.js */
/* The last script: the page stands. The opening screen may light its window; what lies further down the page is finished behind it. */
(function () {
  const R = document.documentElement, O = window.NARX_OPEN; R.classList.add('ready');
  if (window.NARX_FIRST && window.NARX_FIRST.kept) { window.NARX_FIRST.kept = null; window.NARX_FIRST.still(); addEventListener('hashchange', () => R.classList.remove('kept'), { once: true }); } // a page that was put back stands still; the next one may come in as always
  if (O) O.ready();
})();

;