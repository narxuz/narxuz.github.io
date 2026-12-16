/* NARX demo dataset.
   Every record below is ILLUSTRATIVE. Retailer names, brands and prices are fictional placeholders
   generated for demonstration; none are real observations and no partnership is implied.
   Shapes mirror the relational model documented on the About page (categories, products, retailers,
   store_locations, price_observations, user_submissions). */
window.NARX_DATA = (function () {
  'use strict';

  const DISTRICTS = ['Chilanzar', 'Yunusabad', 'Mirabad', 'Shaykhantakhur', 'Yakkasaray', 'Sergeli',
    'Mirzo Ulugbek', 'Uchtepa', 'Yashnabad', 'Almazar', 'Bektemir', 'Yangihayot'];

  const CITIES_PLANNED = ['Samarkand', 'Bukhara', 'Andijan', 'Fergana', 'Namangan'];

  // Categories: id, name, parent (null = top level)
  const CATEGORIES = [
    { id: 'groceries', name: 'Groceries', parent: null },
    { id: 'drinks', name: 'Drinks', parent: null },
    { id: 'household', name: 'Household essentials', parent: null },
    { id: 'baby', name: 'Baby products', parent: null },
    { id: 'dairy', name: 'Dairy products', parent: 'groceries' },
    { id: 'eggs', name: 'Eggs', parent: 'groceries' },
    { id: 'meat', name: 'Meat and poultry', parent: 'groceries' },
    { id: 'fish', name: 'Fish and seafood', parent: 'groceries' },
    { id: 'grains', name: 'Rice and grains', parent: 'groceries' },
    { id: 'flour', name: 'Flour and baking', parent: 'groceries' },
    { id: 'pasta', name: 'Pasta', parent: 'groceries' },
    { id: 'oil', name: 'Cooking oil', parent: 'groceries' },
    { id: 'sugar-salt', name: 'Sugar and salt', parent: 'groceries' },
    { id: 'bakery', name: 'Bread and bakery', parent: 'groceries' },
    { id: 'fruits', name: 'Fruits', parent: 'groceries' },
    { id: 'vegetables', name: 'Vegetables', parent: 'groceries' },
    { id: 'water', name: 'Water', parent: 'drinks' },
    { id: 'juice', name: 'Juice', parent: 'drinks' },
    { id: 'tea', name: 'Tea', parent: 'drinks' },
    { id: 'coffee', name: 'Coffee', parent: 'drinks' },
    { id: 'soft-drinks', name: 'Soft drinks', parent: 'drinks' },
    { id: 'cleaning', name: 'Cleaning products', parent: 'household' },
    { id: 'laundry', name: 'Laundry products', parent: 'household' },
    { id: 'hygiene', name: 'Personal hygiene', parent: 'household' },
    { id: 'paper', name: 'Paper products', parent: 'household' },
    // added for the real retailer catalogues (Dec 2026)
    { id: 'cheese', name: 'Cheese', parent: 'groceries' },
    { id: 'sausages', name: 'Sausages and deli meats', parent: 'groceries' },
    { id: 'frozen', name: 'Frozen food and ice cream', parent: 'groceries' },
    { id: 'canned', name: 'Canned and pickled food', parent: 'groceries' },
    { id: 'sauces', name: 'Sauces and condiments', parent: 'groceries' },
    { id: 'cereal', name: 'Breakfast cereals and porridge', parent: 'groceries' },
    { id: 'sweets', name: 'Chocolate and sweets', parent: 'groceries' },
    { id: 'biscuits', name: 'Biscuits and crackers', parent: 'groceries' },
    { id: 'snacks', name: 'Crisps and snacks', parent: 'groceries' },
    { id: 'cosmetics', name: 'Body and hair care', parent: 'household' },
    { id: 'pet', name: 'Pet supplies', parent: 'household' },
    { id: 'baby-food', name: 'Baby food and formula', parent: 'baby' },
    { id: 'diapers', name: 'Nappies', parent: 'baby' },
    { id: 'ready', name: 'Ready meals and salads', parent: 'groceries' },
    { id: 'unsorted', name: 'Not yet categorised', parent: 'groceries' }
  ];

  const CAT_ALIASES = {
    ready: 'салат салаты готовая еда кулинария salat tayyor taom ready meal salad', cheese: 'сыр сыры pishloq пишлоқ cheese', sausages: 'колбаса сосиски ветчина kolbasa колбаса sosiska deli',
    frozen: 'замороженные мороженое muzqaymoq музқаймоқ ice cream frozen', canned: 'консервы маринованные соленья konserva консерва pickles',
    sauces: 'соусы майонез кетчуп sous mayonez ketchup соус', cereal: 'каша хлопья завтрак bo‘tqa бўтқа porridge cereal',
    sweets: 'шоколад конфеты сладости shokolad konfet ширинлик shirinlik chocolate candy', biscuits: 'печенье крекер вафли pechene печенье kreker biscuit cookie',
    snacks: 'чипсы снеки chips чипс snack crisps', cosmetics: 'шампунь крем гель для душа shampun krem косметика kosmetika',
    pet: 'корм для кошек собак hayvonlar uchun ozuqa', 'baby-food': 'детское питание смесь пюре каша bolalar ovqati болалар овқати baby food formula',
    diapers: 'подгузники трусики taglik таглик nappies diapers', baby: 'детские товары bolalar uchun болалар учун baby',
    dairy: 'молочные сут махсулотлари sut mahsulotlari молочка',
    eggs: 'яйца tuxum тухум',
    meat: 'мясо go\'sht гўшт птица',
    fish: 'рыба морепродукты креветки baliq балиқ dengiz mahsulotlari seafood',
    grains: 'крупы рис guruch гуруч don',
    flour: 'мука un ун выпечка',
    pasta: 'макароны makaron',
    oil: 'масло yog\' ёғ',
    'sugar-salt': 'сахар соль shakar tuz',
    bakery: 'хлеб non нон',
    fruits: 'фрукты mevalar мевалар',
    vegetables: 'овощи sabzavotlar сабзавотлар',
    water: 'вода suv сув', juice: 'сок sharbat шарбат', tea: 'чай choy чой', coffee: 'кофе qahva қаҳва',
    'soft-drinks': 'газировка лимонад gazli ichimlik',
    cleaning: 'чистящие tozalash', laundry: 'стирка kir yuvish', hygiene: 'гигиена gigiyena', paper: 'бумага qog\'oz'
  };

  // Retailers — fictional placeholders, one per retail format.
  // verification: none (data collected by NARX, no account) | pending | verified | suspended
  const RETAILERS = [
    { id: 'r1', name: 'Supermarket Chain A', type: 'chain', format: 'Supermarket chain', verification: 'none' },
    { id: 'r2', name: 'Supermarket Chain B', type: 'chain', format: 'Supermarket chain', verification: 'none' },
    { id: 'r3', name: 'Hypermarket C', type: 'chain', format: 'Hypermarket / cash & carry', verification: 'none' },
    { id: 'r4', name: 'Neighbourhood Store D', type: 'independent', format: 'Independent grocery', verification: 'verified' },
    { id: 'r5', name: 'Mini-market E', type: 'independent', format: 'Independent grocery', verification: 'pending' },
    { id: 'r6', name: 'Corner Shop H', type: 'independent', format: 'Corner shop', verification: 'none' },
    { id: 'r7', name: 'Bazaar Vendors F', type: 'bazaar', format: 'Traditional bazaar (vendor row)', verification: 'none' },
    { id: 'r8', name: 'Bazaar Vendors G', type: 'bazaar', format: 'Traditional bazaar (vendor row)', verification: 'none' }
  ];

  // Store locations. Street addresses and coordinates are intentionally NOT invented.
  const STORES = [
    { id: 's1', r: 'r1', branch: 'Chilanzar branch', district: 'Chilanzar' },
    { id: 's2', r: 'r1', branch: 'Yunusabad branch', district: 'Yunusabad' },
    { id: 's3', r: 'r1', branch: 'Mirabad branch', district: 'Mirabad' },
    { id: 's4', r: 'r2', branch: 'Yunusabad branch', district: 'Yunusabad' },
    { id: 's5', r: 'r2', branch: 'Sergeli branch', district: 'Sergeli' },
    { id: 's6', r: 'r3', branch: 'Yakkasaray branch', district: 'Yakkasaray' },
    { id: 's7', r: 'r4', branch: 'Main shop', district: 'Chilanzar' },
    { id: 's8', r: 'r5', branch: 'Main shop', district: 'Shaykhantakhur' },
    { id: 's9', r: 'r6', branch: 'Main shop', district: 'Mirabad' },
    { id: 's10', r: 'r7', branch: 'Vendor row', district: 'Chilanzar' },
    { id: 's11', r: 'r8', branch: 'Vendor row', district: 'Yunusabad' }
  ].map(s => Object.assign({ address: null, coords: null }, s));

  // Products. fam = product family (for "similar"), variant = grade/quality/variety.
  // ch = channels that stock it: pack (chains + independents), fresh (chains + bazaars + some independents),
  //      all, bazaar (bazaars + independents), chain (chains only)
  // a = alternative names: Russian, Uzbek Latin, Uzbek Cyrillic, common English synonyms
  const P = (id, name, brand, cat, qty, unit, fam, variant, base, ch, a, extra) =>
    Object.assign({ id, name, brand, cat, qty, unit, fam, variant, base, ch, a, barcode: null }, extra || {});

  const PRODUCTS = [
    P('milk-toza-1l', 'Pasteurised milk 2.5%', 'Toza Sut', 'dairy', 1000, 'ml', 'milk', '2.5% fat', 14500, 'pack', 'молоко sut сут milk moloko'),
    P('milk-toza-900ml', 'Pasteurised milk 2.5%', 'Toza Sut', 'dairy', 900, 'ml', 'milk', '2.5% fat', 13300, 'pack', 'молоко sut сут milk moloko'),
    P('milk-dala-1l', 'Pasteurised milk 3.2%', 'Dala', 'dairy', 1000, 'ml', 'milk', '3.2% fat', 15800, 'pack', 'молоко sut сут milk'),
    P('milk-loose-1l', 'Fresh farm milk, loose', null, 'dairy', 1000, 'ml', 'milk', 'Unpasteurised', 11000, 'bazaar', 'молоко разливное sut сут'),
    P('kefir-toza-1l', 'Kefir 2.5%', 'Toza Sut', 'dairy', 1000, 'ml', 'kefir', '2.5% fat', 15200, 'pack', 'кефир kefir кефир'),
    P('qatiq-dala-500', 'Qatiq (fermented milk)', 'Dala', 'dairy', 500, 'ml', 'qatiq', 'Classic', 8600, 'pack', 'катык qatiq қатиқ yogurt'),
    P('eggs-c1-10', 'Chicken eggs, C1', 'Parranda Farm', 'eggs', 10, 'pcs', 'eggs', 'Grade C1', 16500, 'all', 'яйца tuxum тухум egg'),
    P('eggs-c0-10', 'Chicken eggs, C0 (large)', 'Parranda Farm', 'eggs', 10, 'pcs', 'eggs', 'Grade C0', 19200, 'pack', 'яйца tuxum тухум egg'),
    P('eggs-tray-30', 'Chicken eggs, tray', null, 'eggs', 30, 'pcs', 'eggs', 'Ungraded', 45000, 'bazaar', 'яйца лоток tuxum тухум'),
    P('rice-devzira-1kg', 'Devzira rice', 'Oltin Vodiy', 'grains', 1000, 'g', 'rice', 'Devzira', 29000, 'all', 'рис девзира guruch гуруч devzira plov osh'),
    P('rice-devzira-800g', 'Devzira rice', 'Oltin Vodiy', 'grains', 800, 'g', 'rice', 'Devzira', 24000, 'pack', 'рис девзира guruch гуруч devzira'),
    P('rice-devzira-loose', 'Devzira rice, loose', null, 'grains', 1000, 'g', 'rice', 'Devzira', 26500, 'bazaar', 'рис девзира развесной guruch гуруч'),
    P('rice-lazer-1kg', 'Lazer rice', 'Oltin Vodiy', 'grains', 1000, 'g', 'rice', 'Lazer', 18500, 'all', 'рис лазер guruch гуруч lazer laser'),
    P('rice-lazer-5kg', 'Lazer rice', 'Oltin Vodiy', 'grains', 5000, 'g', 'rice', 'Lazer', 86000, 'chain', 'рис лазер мешок guruch гуруч'),
    P('buckwheat-zamin-900', 'Buckwheat', 'Zamin', 'grains', 900, 'g', 'buckwheat', 'Standard', 17000, 'pack', 'гречка grechka гречка'),
    P('flour-premium-2kg', 'Wheat flour, premium grade', 'Oq Un', 'flour', 2000, 'g', 'flour', 'Premium', 14200, 'all', 'мука un ун flour'),
    P('flour-first-2kg', 'Wheat flour, first grade', 'Oq Un', 'flour', 2000, 'g', 'flour', 'First grade', 11600, 'all', 'мука первый сорт un ун'),
    P('flour-premium-1kg', 'Wheat flour, premium grade', 'Oq Un', 'flour', 1000, 'g', 'flour', 'Premium', 7600, 'pack', 'мука un ун'),
    P('pasta-spaghetti-400', 'Spaghetti', 'Durum Line', 'pasta', 400, 'g', 'pasta', 'Durum wheat', 9600, 'pack', 'макароны спагетти makaron макарон'),
    P('oil-sunflower-1l', 'Sunflower oil, refined', 'Quyosh', 'oil', 1000, 'ml', 'oil', 'Sunflower', 24500, 'all', 'масло подсолнечное yog kungaboqar ёғ cooking oil'),
    P('oil-sunflower-900', 'Sunflower oil, refined', 'Quyosh', 'oil', 900, 'ml', 'oil', 'Sunflower', 22600, 'pack', 'масло подсолнечное yog ёғ cooking oil'),
    P('oil-cotton-1l', 'Cottonseed oil, refined', 'Oltin Paxta', 'oil', 1000, 'ml', 'oil', 'Cottonseed', 26000, 'all', 'хлопковое масло paxta yogi пахта ёғи cooking oil'),
    P('sugar-1kg', 'White sugar', 'Shirin', 'sugar-salt', 1000, 'g', 'sugar', 'Refined', 13500, 'all', 'сахар shakar шакар'),
    P('salt-1kg', 'Iodised salt', 'Tuzli', 'sugar-salt', 1000, 'g', 'salt', 'Iodised', 4000, 'all', 'соль tuz туз'),
    P('bread-non', 'Tandir non (flatbread)', null, 'bakery', 1, 'pcs', 'bread', 'Tandir', 4000, 'all', 'лепёшка лепешка non нон bread'),
    P('bread-loaf-500', 'White bread loaf', 'Nonvoy', 'bakery', 500, 'g', 'bread', 'Loaf', 5500, 'pack', 'хлеб батон non нон bread'),
    P('potatoes-1kg', 'Potatoes', null, 'vegetables', 1000, 'g', 'potato', 'Loose', 6500, 'fresh', 'картофель картошка kartoshka картошка', { season: 0.22 }),
    P('onions-1kg', 'Onions', null, 'vegetables', 1000, 'g', 'onion', 'Loose', 4500, 'fresh', 'лук piyoz пиёз', { season: 0.25 }),
    P('tomatoes-1kg', 'Tomatoes', null, 'vegetables', 1000, 'g', 'tomato', 'Loose', 14000, 'fresh', 'помидоры томаты pomidor помидор', { season: 0.45 }),
    P('carrots-1kg', 'Carrots (yellow)', null, 'vegetables', 1000, 'g', 'carrot', 'Loose', 5500, 'fresh', 'морковь sabzi сабзи', { season: 0.3 }),
    P('apples-1kg', 'Apples, Golden', null, 'fruits', 1000, 'g', 'apple', 'Golden', 15000, 'fresh', 'яблоки olma олма', { season: 0.2 }),
    P('bananas-1kg', 'Bananas', null, 'fruits', 1000, 'g', 'banana', 'Imported', 22000, 'fresh', 'бананы banan банан'),
    P('beef-1kg', 'Beef, boneless', null, 'meat', 1000, 'g', 'beef', 'Boneless', 115000, 'fresh', 'говядина мясо mol goshti мол гўшти meat'),
    P('chicken-breast-1kg', 'Chicken breast fillet', 'Parranda Farm', 'meat', 1000, 'g', 'chicken', 'Fillet', 56000, 'all', 'куриная грудка курица tovuq товуқ'),
    P('fish-carp-1kg', 'Carp, fresh', null, 'fish', 1000, 'g', 'fish', 'Fresh', 38000, 'fresh', 'карп рыба baliq балиқ'),
    P('water-buloq-1500', 'Still drinking water', 'Buloq', 'water', 1500, 'ml', 'water', 'Still', 4000, 'pack', 'вода suv сув'),
    P('juice-apple-1l', 'Apple juice', 'Bog Meva', 'juice', 1000, 'ml', 'juice', 'Apple', 17000, 'pack', 'сок яблочный sharbat шарбат'),
    P('tea-green-100', 'Green tea, loose leaf', 'Choy Uyi', 'tea', 100, 'g', 'tea', 'Green', 12000, 'all', 'зелёный чай зеленый чай kok choy кўк чой'),
    P('coffee-instant-100', 'Instant coffee', 'Qahvaxona', 'coffee', 100, 'g', 'coffee', 'Instant', 45000, 'pack', 'кофе растворимый qahva қаҳва'),
    P('soda-cola-1500', 'Cola soft drink', 'Fizz', 'soft-drinks', 1500, 'ml', 'soda', 'Cola', 11000, 'pack', 'газировка кола gazli ichimlik'),
    P('laundry-oqlik-3kg', 'Laundry powder, automatic', 'Oqlik', 'laundry', 3000, 'g', 'laundry', 'Automatic', 72000, 'pack', 'стиральный порошок kir yuvish kukuni'),
    P('dish-tozauy-500', 'Dishwashing liquid', 'Toza Uy', 'cleaning', 500, 'ml', 'dish', 'Lemon', 17500, 'pack', 'средство для посуды idish yuvish'),
    P('bleach-tozauy-1l', 'Bleach cleaner', 'Toza Uy', 'cleaning', 1000, 'ml', 'bleach', 'Chlorine', 12000, 'pack', 'отбеливатель белизна oqartiruvchi'),
    P('soap-yumshoq-4', 'Hand soap bars, 4-pack', 'Yumshoq', 'hygiene', 4, 'pcs', 'soap', 'Bar', 16000, 'pack', 'мыло sovun совун'),
    P('toothpaste-100', 'Toothpaste, mint', 'Oqtish', 'hygiene', 100, 'ml', 'toothpaste', 'Mint', 19000, 'pack', 'зубная паста tish pastasi'),
    P('toilet-yumshoq-4', 'Toilet paper, 4 rolls', 'Yumshoq', 'paper', 4, 'pcs', 'toilet', '2-ply', 14500, 'pack', 'туалетная бумага hojatxona qogozi')
  ];

  const DESCRIPTIONS = {
    milk: 'Cow\'s milk. Compare only identical fat content and pack size as exact matches; other sizes are shown separately and normalised per litre.',
    rice: 'Rice is sold in packs and loose by weight. Varieties such as Devzira and Lazer are different products, so NARX never merges them.',
    eggs: 'Eggs are graded by size (C0 is larger than C1). Prices are normalised per 10 eggs; trays and graded packs are not exact matches.',
    flour: 'Wheat flour. Premium and first grade are different qualities and are listed separately.',
    oil: 'Refined vegetable oil. Sunflower and cottonseed oil are similar alternatives, not exact matches.',
    bread: 'Bread is priced per piece or by weight; flatbread size varies by bakery.',
    _fresh: 'Fresh produce sold by weight. Quality and origin vary between sellers, so prices are indicative.',
    _default: 'Packaged consumer product. Prices are normalised to a standard unit so different pack sizes can be compared fairly.'
  };

  // Retailer price factors (relative to base) and channel membership
  const FACTOR = { r1: 1.0, r2: 1.035, r3: 0.945, r4: 1.02, r5: 1.06, r6: 1.085, r7: 0.9, r8: 0.92 };
  const FRESH_BAZAAR_FACTOR = 0.86;

  function carries(p, s) {
    const r = RETAILERS.find(x => x.id === s.r);
    const t = r.type;
    switch (p.ch) {
      case 'pack': return t !== 'bazaar';
      case 'chain': return t === 'chain' && s.r !== 'r2';
      case 'bazaar': return t === 'bazaar' || s.r === 'r4';
      case 'fresh': return t === 'bazaar' || t === 'chain' || s.r === 'r4';
      default: return true;
    }
  }

  // Deterministic PRNG so every visitor sees the same demo dataset
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function round(price, type) {
    const step = price > 60000 ? 1000 : (type === 'bazaar' ? 500 : 100);
    return Math.max(step, Math.round(price / step) * step);
  }

  function generate(today) {
    const rnd = mulberry32(20261207);
    const DAY = 864e5;
    const obs = [];
    let n = 0;
    const offersMeta = [];
    for (const p of PRODUCTS) {
      for (const s of STORES) {
        if (!carries(p, s)) continue;
        const r = RETAILERS.find(x => x.id === s.r);
        // ~12% of shelf combinations are simply not stocked (realistic gaps)
        if (rnd() < 0.12 && !(p.id === 'rice-devzira-1kg' && s.id === 's1')) continue;
        let span, step;
        if (r.type === 'chain') { span = 330 + Math.floor(rnd() * 70); step = 7; }
        else if (r.type === 'independent') { span = 70 + Math.floor(rnd() * 80); step = 10; }
        else { span = 40 + Math.floor(rnd() * 40); step = 12; }
        if (rnd() < 0.08) span = 18 + Math.floor(rnd() * 8); // recently added offer: short history
        // age of most recent observation
        const u = rnd();
        let last = u < 0.62 ? Math.floor(rnd() * 3) : u < 0.88 ? 4 + Math.floor(rnd() * 9) : 16 + Math.floor(rnd() * 30);
        const fac = FACTOR[s.r] * (r.type === 'bazaar' && (p.ch === 'fresh' || p.ch === 'bazaar') ? FRESH_BAZAAR_FACTOR / 0.9 : 1)
          * (0.97 + rnd() * 0.06);
        const src = r.type === 'chain' ? 'manual' : (r.verification === 'verified' ? 'retailer' : (rnd() < 0.3 ? 'community' : 'manual'));
        const phase = rnd() * Math.PI * 2;
        const est = r.type === 'bazaar' && src !== 'community' && rnd() < 0.5; // collector's estimate of the typical asking price
        const days = [];
        for (let d = span; d > last; d -= step + (r.type === 'chain' ? 0 : Math.floor(rnd() * 4))) days.push(d);
        days.push(last);
        for (const d of days) {
          const ageYears = d / 365;
          const trend = 1 - 0.085 * ageYears; // ~8.5% yearly drift in the demo series
          const seasonal = p.season ? 1 + p.season * Math.sin((2 * Math.PI * (today - d * DAY)) / (365 * DAY) + 1.2) : 1;
          const promo = r.type === 'chain' && rnd() < 0.05;
          const noise = 1 + (rnd() - 0.5) * 0.04 + (promo ? -0.13 : 0) + Math.sin(phase + d / 40) * 0.015;
          const price = round(p.base * fac * trend * seasonal * noise, r.type);
          const hour = 9 + Math.floor(rnd() * 11), min = Math.floor(rnd() * 60);
          obs.push({
            id: 'o' + (++n), p: p.id, s: s.id, r: s.r, price, cur: 'UZS', qty: p.qty, unit: p.unit,
            t: today - d * DAY + (hour * 60 + min) * 6e4, src: d < 4 && src === 'community' ? 'community' : src,
            status: 'demo', promo, est
          });
        }
        offersMeta.push(p.id + '|' + s.id);
      }
    }
    return obs;
  }

  // Seeded community submissions waiting in the verification queue (demo)
  function seedQueue(today) {
    const H = 36e5;
    return [
      { id: 'sub1', user: 'u4', p: 'rice-devzira-1kg', s: 's7', price: 27500, t: today - 5 * H, note: 'Photo of shelf tag attached (demo)', state: 'pending' },
      { id: 'sub2', user: 'u5', p: 'oil-sunflower-1l', s: 's10', price: 9000, t: today - 9 * H, note: 'Looks like a typo, 9,000?', state: 'pending' },
      { id: 'sub3', user: 'u4', p: 'eggs-c1-10', s: 's4', price: 17200, t: today - 26 * H, note: '', state: 'pending' },
      { id: 'sub4', user: 'u6', p: 'potatoes-1kg', s: 's11', price: 5500, t: today - 30 * H, note: 'Bazaar, morning price', state: 'pending' },
      { id: 'sub5', user: 'u3', p: 'milk-toza-1l', s: 's7', price: 14900, t: today - 50 * H, note: 'Retailer portal submission', state: 'pending', via: 'retailer' }
    ];
  }

  const USERS = [
    { id: 'u1', name: 'Demo Admin', email: 'admin@example.com', role: 'admin', joined: '2026-09-01' },
    { id: 'u2', name: 'Data Collector 1', email: 'collector1@example.com', role: 'collector', joined: '2026-09-15' },
    { id: 'u3', name: 'Neighbourhood Store D (owner)', email: 'store-d@example.com', role: 'retailer', joined: '2026-10-02' },
    { id: 'u4', name: 'Community user 1', email: 'user1@example.com', role: 'consumer', joined: '2026-10-20' },
    { id: 'u5', name: 'Community user 2', email: 'user2@example.com', role: 'consumer', joined: '2026-11-04' },
    { id: 'u6', name: 'Community user 3', email: 'user3@example.com', role: 'consumer', joined: '2026-11-18' }
  ];

  const SOURCES = [
    { id: 'official', name: 'Official retailer data', desc: 'Official catalogues and website listings published by retailers. Korzinka’s catalogue and Makro’s website promotions are imported with source links; no live feeds are connected yet.' },
    { id: 'manual', name: 'Manual collection', desc: 'Prices recorded in store by authorised NARX data collectors, with date, time and branch.' },
    { id: 'retailer', name: 'Retailer submissions', desc: 'Prices submitted by registered businesses through the NARX business portal; moderated before they are marked verified.' },
    { id: 'community', name: 'Community reports', desc: 'Prices reported by shoppers, held as community-reported until checked by the NARX team.' }
  ];

  return { DISTRICTS, CITIES_PLANNED, CATEGORIES, CAT_ALIASES, RETAILERS, STORES, PRODUCTS, DESCRIPTIONS, USERS, SOURCES, generate, seedQueue };
})();
