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
