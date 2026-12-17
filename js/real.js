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
    { id: 'baraka', name: 'Baraka Market', group: 'baraka', type: 'chain', format: 'Supermarket chain', verification: 'none', real: true, website: 'https://barakamarket.uz', partner: false }
  ];
  // Channels are where a price was published, not physical shops: no branch, address or district is implied.
  R.STORES = [
    { id: 'kz-cat', r: 'korzinka', branch: 'channel', district: '', scope: 'chain', real: true, verifiedLocation: false, source: 'korzinka' },
    { id: 'kzgo-cat', r: 'korzinka', branch: 'channel', district: '', scope: 'chain', real: true, verifiedLocation: false, source: 'korzinka' },
    { id: 'mk-net', r: 'makro', branch: 'channel', district: '', scope: 'chain', real: true, verifiedLocation: false, source: 'makro' },
    { id: 'mk-tash', r: 'makro', branch: 'channel', district: '', scope: 'region', real: true, verifiedLocation: false, source: 'makro' },
    { id: 'bk-net', r: 'baraka', branch: 'channel', district: '', scope: 'chain', real: true, verifiedLocation: false, source: 'baraka' },
    { id: 'kzm-ch', r: 'korzinka-mahalla', branch: 'channel', district: '', scope: 'chain', real: true, verifiedLocation: false, source: 'upload' }
  ].concat([['kz', 'korzinka'], ['kzgo', 'korzinka'], ['kzm', 'korzinka-mahalla'], ['mk', 'makro'], ['bk', 'baraka']].flatMap(([k, r]) => [
    // kept apart from official listings: shopper reports, third-party aggregators and in-store checks each have their own channel
    { id: k + '-com', r, branch: 'channel', district: '', scope: 'community', kind: 'community', real: true, verifiedLocation: false },
    { id: k + '-agg', r, branch: 'channel', district: '', scope: 'aggregator', kind: 'aggregator', real: true, verifiedLocation: false },
    { id: k + '-ver', r, branch: 'channel', district: '', scope: 'verified', kind: 'verified', real: true, verifiedLocation: false }
  ])).map(s => Object.assign({ address: null, coords: null }, s));

  R.BATCHES = [
    { id: 'kz-993', retailer: 'korzinka', source: 'korzinka', sourceType: 'official_catalogue', url: RAW.korzinka.meta.url, collectedAt: RAW.korzinka.meta.collectedAt, rows: RAW.korzinka.rows.length, label: 'Korzinka catalogue issue 993', base: true },
    { id: 'mk-20261217', retailer: 'makro', source: 'makro', sourceType: 'official_online', url: RAW.makro.meta.url, collectedAt: RAW.makro.meta.collectedAt, rows: RAW.makro.rows.length, label: 'Makro website promotions', base: true }
  ].concat(RAW.baraka ? [{ id: 'bk-20261217', retailer: 'baraka', source: 'baraka', sourceType: 'official_online', url: RAW.baraka.meta.url, collectedAt: RAW.baraka.meta.collectedAt, rows: RAW.baraka.rows.length, label: 'Baraka Market discount catalogue', base: true }] : []);
  R.candidates = function (which) {
    const out = [];
    if (!which || which === 'korzinka') RAW.korzinka.rows.forEach(r => out.push(Object.assign(P.fromKorzinka(r, RAW.korzinka.meta), { batch: 'kz-993' })));
    if (!which || which === 'makro') RAW.makro.rows.forEach(r => out.push(Object.assign(P.fromMakro(r, RAW.makro.meta), { batch: 'mk-20261217' })));
    if ((!which || which === 'baraka') && RAW.baraka) RAW.baraka.rows.forEach(r => out.push(Object.assign(P.fromBaraka(r, RAW.baraka.meta), { batch: 'bk-20261217' })));
    return out;
  };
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

  // Turn a pipeline result + moderator state into app records.
  R.build = function (S, today) {
    const extra = [];
    (S.realBatches || []).forEach(b => (b.cands || []).forEach(c => { if (b.approved && b.approved.includes(c.srcId)) extra.push(c); }));
    (S.realManual || []).forEach(m => { if (m.state === 'approved') extra.push(m.c); });
    extra.forEach(c => { if (c.retailer === 'korzinka-go') c.retailer = 'korzinka'; }); // older saved items
    const res = P.process(R.candidates().concat(extra), { today });
    const state = S.realState || {}, matches = S.realMatches || {};
    // moderator-approved cross-retailer matches: merge product b into a
    const alias = {}; Object.keys(matches).forEach(k => { const m = matches[k]; if (m && m.state === 'approved') alias[m.b] = m.a; });
    const pidOf = pid => { let x = pid, n = 0; while (alias[x] && n++ < 5) x = alias[x]; return x; };
    const products = new Map(), obs = [], upcoming = [], held = [];
    for (const it of res.items) {
      if (!it.x || it.state === 'duplicate' || it.state === 'failed') continue;
      const st = state[it.id] || {};
      const c = it.c, x = it.x;
      const pid = pidOf(it.pid);
      // product record (first, approved item defines the product)
      if (!products.has(pid)) {
        const z = x.size.size;
        products.set(pid, {
          id: pid, real: true, rawTitleUz: c.titleUz && c.titleUz !== c.titleRu && /[a-z]{3}/i.test(c.titleUz) ? P.clean(c.titleUz) : null, nameRu: P.clean(c.titleRu), nameUz: (window.NARX_NAMES_UZ || {})[pid] && (!c.titleUz || c.titleUz === c.titleRu || !/[a-z]{3}/i.test(c.titleUz)) ? window.NARX_NAMES_UZ[pid] : P.clean(c.titleUz || c.titleRu), nameEn: (window.NARX_NAMES_EN || {})[pid] || null, name: P.clean(c.titleRu), rawTitle: c.titleRu,
          brand: x.brand, cat: x.type ? x.type.cat : 'unsorted', type: x.type ? x.type.type : null, typeEn: x.type ? x.type.en : null, fam: x.type ? x.type.fam : 'box',
          qty: z ? z.qty : null, unit: z ? z.unit : null, perKg: !!(z && z.perKg), count: z && z.count || null, each: z && z.each || null, approx: !!(z && z.approx), nappySize: z && z.size || null,
          variant: '', a: [c.titleRu, c.titleUz, x.brand, x.type && x.type.en].filter(Boolean).join(' '), barcode: c.barcode || null, image: c.image, ch: 'real',
          sizeFrom: x.size.from, sizeNotes: x.size.notes, sources: [], retailers: []
        });
      }
      const p = products.get(pid);
      if (!p.sources.includes(c.src)) p.sources.push(c.src);
      if (!p.retailers.includes(c.retailer)) p.retailers.push(c.retailer);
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
        promoStatus: P.promoStatus(c.validity, today), issues: x.issues, titleRaw: c.titleRu, titleUzRaw: c.titleUz, srcId: c.srcId,
        state: st.status || (it.state === 'review' ? 'review' : 'auto'), edited: !!edited, matchedBy: it.matchedBy || null, promo: promo,
        original: edited ? { price: c.price, old: c.old } : null, log: st.log || []
      };
      o.expired = o.promoStatus === 'expired';
      o.outdatedMark = st.status === 'outdated';
      if (o.state === 'rejected' || o.state === 'review') { held.push(o); continue; }
      if (o.promoStatus === 'upcoming') { upcoming.push(o); continue; }
      obs.push(o);
    }
    // products that only have held / upcoming records are still listed (so they can be searched), without a live price
    const prodList = Array.from(products.values());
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
    const benchmarks = RAW.xalqsavati.rows.map(([cat, price, unit, retailer]) => ({ cat, price, unit, retailer, flag: price > 200000 && /кг/.test(unit) && /арбуз/i.test(cat) ? 'implausible' : null }));
    return { res, products: prodList, obs, upcoming, held, cross, aggUnmatched, benchmarks, report: res.report, possible: res.possible, alias };
  };

  // Promotion validity text helper
  R.daysLeft = (o, today) => o.validUntil ? Math.round((P.dayStart(o.validUntil) - today) / DAY) : null;
})();
