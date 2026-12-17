/* NARX import pipeline: parsing, normalisation, classification, validation, matching and de-duplication.
   Shared by the website (import wizard, base dataset) and the Node build/test scripts, so reported counts
   come from the same code the site runs. No network access, no OCR: values are only ever read from
   structured fields or typed in by a person. */
(function (root, factory) {
  const P = factory();
  if (typeof module === 'object' && module.exports) module.exports = P; else root.NARX_PARSE = P;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const P = {};
  const DAY = 864e5;

  /* ---------- text ---------- */
  const TRL = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e', 'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'x', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '', 'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya', 'ў': 'o', 'қ': 'q', 'ғ': 'g', 'ҳ': 'h' };
  P.translit = s => String(s || '').toLowerCase().replace(/[а-яёўқғҳ]/g, c => (TRL[c] == null ? c : TRL[c]));
  P.norm = s => P.translit(String(s || '').replace(/[ʻʼ’‘'`]/g, '')).replace(/[^a-z0-9%]+/g, ' ').trim();
  // Display clean-up: emoji, marketing marks, internal codes. The raw title is always kept alongside.
  P.clean = function (s) {
    if (!s) return s;
    let x = String(s).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
      .replace(/(\d)\s*\*\s*(\d)/g, '$1×$2').replace(/\*+/g, '').replace(/\s*\[\d+\]\s*$/, '').replace(/ /g, ' ');
    x = x.replace(/^([A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё .'&-]{0,24})_(?=\S)/, '$1 ').replace(/_/g, ' ');
    return x.replace(/\s{2,}/g, ' ').trim();
  };

  /* ---------- sizes ---------- */
  const UNIT_RE = '(кг|kg|гр|gr|г|g|мл|ml|л|l|шт|pcs|dona|ta)';
  const NUM_RE = '(\\d+(?:[.,]\\d+)?)';
  const toNum = s => parseFloat(String(s).replace(',', '.'));
  function unitOf(u, n) {
    switch (u) {
      case 'кг': case 'kg': return { qty: n * 1000, unit: 'g' };
      case 'г': case 'гр': case 'g': case 'gr': return { qty: n, unit: 'g' };
      case 'л': case 'l': return { qty: n * 1000, unit: 'ml' };
      case 'мл': case 'ml': return { qty: n, unit: 'ml' };
      default: return { qty: n, unit: 'pcs' };
    }
  }
  const round3 = n => Math.round(n * 1000) / 1000;
  // Returns the last size statement in a string, or null. {qty, unit, count?, each?, approx?, kind}
  P.parseSize = function (str, opt) {
    opt = opt || {};
    if (!str) return null;
    let s = String(str).toLowerCase().replace(/ /g, ' ');
    let approx = false;
    s = s.replace(/±\s*\d+\s*(гр|г|gr|g)\.?/g, () => { approx = true; return ''; });
    let m;
    // bundle "4+1, 70 г" → 5 × 70 g
    const bundle = new RegExp('(?<!\\d)(?<!\\d[.,])(\\d+)\\s*\\+\\s*(\\d+)\\s*,?\\s*' + NUM_RE + '\\s*' + UNIT_RE + '(?![a-zа-я])', 'g');
    let last = null;
    const spans = []; // text already consumed by a bundle / multipack
    while ((m = bundle.exec(s))) { const c = +m[1] + +m[2], e = unitOf(m[4], toNum(m[3])); spans.push([m.index, m.index + m[0].length]); last = { qty: round3(c * e.qty), unit: e.unit, count: c, each: e.qty, kind: 'bundle', idx: m.index }; }
    // multipack "3х50г", "100*2г"
    const multi = new RegExp('(?<!\\d)(?<!\\d[.,])(\\d+)\\s*[xх×*]\\s*' + NUM_RE + '\\s*' + UNIT_RE + '(?![a-zа-я])', 'g');
    while ((m = multi.exec(s))) { const c = +m[1], e = unitOf(m[3], toNum(m[2])); if (spans.some(([a, b]) => m.index >= a && m.index < b)) continue; spans.push([m.index, m.index + m[0].length]); if (!last || m.index > last.idx) last = { qty: round3(c * e.qty), unit: e.unit, count: c, each: e.qty, kind: 'multi', idx: m.index }; }
    const single = new RegExp('(?<!\\d)(?<!\\d[.,])' + NUM_RE + '\\s*' + UNIT_RE + '\\.?(?![a-zа-я])', 'g');
    while ((m = single.exec(s))) {
      const before = s.slice(Math.max(0, m.index - 1), m.index);
      if (/[xх×*+]/.test(before) || spans.some(([a, b]) => m.index >= a && m.index < b)) continue; // part of a multipack already handled
      const e = unitOf(m[2], toNum(m[1]));
      if (!(e.qty > 0)) continue;
      if (!last || m.index > last.idx) last = { qty: round3(e.qty), unit: e.unit, kind: 'single', idx: m.index };
    }
    // nappies: "3х21" = size 3, 21 pieces (no unit)
    if (opt.nappy) {
      const nap = /(?<!\d)(?<!\d[.,])(\d)\s*[xх×*]\s*(\d{1,3})(?![\d.,]*\s*(?:кг|kg|гр|gr|г|g|мл|ml|л|l))/g;
      while ((m = nap.exec(s))) if (!last || m.index > last.idx) last = { qty: +m[2], unit: 'pcs', size: +m[1], kind: 'nappy', idx: m.index };
    }
    if (!last) return null;
    delete last.idx; if (approx) last.approx = true;
    return last;
  };
  // "вес", ", кг" with no number → priced per kilogram
  P.isPerKg = (title, typeFlag) => typeFlag === 'w' || /(?:\s|,)КГ(?:\s*,|\s+[А-ЯЁ ]{4,}$)/.test(String(title || '')) || /(?:^|[\s,])вес\s*$|,\s*вес|(?:^|,\s*)кг\.?\s*$|,\s*kg\s*$/i.test(String(title || '').replace(/\*+/g, '').trim());

  // Compare two parsed sizes. Returns null when compatible, else a conflict code.
  function sizeConflict(a, b) {
    if (!a || !b) return null;
    if (a.unit === b.unit) {
      if (a.unit === 'pcs' && (a.qty === 1 || b.qty === 1)) return null; // "1 pc" says nothing about contents
      return Math.abs(a.qty - b.qty) / Math.max(a.qty, b.qty) > 0.02 ? 'size_conflict' : null;
    }
    if (a.unit === 'pcs' || b.unit === 'pcs') { // count vs weight/volume: compatible unless the counts disagree
      const pc = a.unit === 'pcs' ? a : b, wt = a.unit === 'pcs' ? b : a;
      return wt.count && pc.qty !== 1 && wt.count !== pc.qty ? 'size_conflict' : null;
    }
    return 'unit_conflict'; // g vs ml
  }
  // Resolve the package size from the retailer's own fields. Never guesses: disagreements are flagged.
  P.resolveSize = function (o) {
    const nappy = /подгуз|трусики|taglik|trusik|huggies|moony/i.test((o.titleRu || '') + ' ' + (o.titleUz || ''));
    const notes = [];
    if (P.isPerKg(o.titleRu, o.typeFlag) || P.isPerKg(o.titleUz)) {
      const hint = P.parseSize(o.titleRu, { nappy });
      if (hint && hint.unit === 'g' && hint.qty !== 1000) notes.push('weight_in_title_is_item_weight');
      return { size: { qty: 1000, unit: 'g', perKg: true, kind: 'weighted' }, from: 'weighted', notes };
    }
    const T = P.parseSize(o.titleRu, { nappy }), U = P.parseSize(o.titleUz, { nappy });
    let Pm = null;
    if (o.param) {
      if (/ассорт/i.test(o.param)) notes.push('param_not_a_size');
      else { Pm = P.parseSize(o.param, { nappy }); if (!Pm) notes.push('param_unreadable'); }
    }
    const c1 = sizeConflict(T, Pm), c2 = sizeConflict(T, U), c3 = T ? null : sizeConflict(Pm, U);
    const conflict = c1 || c2 || c3;
    let size = T || Pm || U;
    // a weight from one field and a count from another describe the same pack
    if (size && size.unit === 'pcs' && size.qty === 1) { const w = [T, Pm, U].find(x => x && x.unit !== 'pcs'); if (w) size = w; }
    if (size && size.unit === 'pcs' && size.qty !== 1) { const w = [T, Pm, U].find(x => x && x.unit === 'g' && x.count === size.qty); if (w) size = w; }
    const out = { size: size || null, from: T ? 'title' : Pm ? 'param' : U ? 'title_uz' : null, notes };
    if (conflict) out.conflict = { code: conflict, values: [T && P.fmtSize(T), Pm && P.fmtSize(Pm), U && P.fmtSize(U)].filter(Boolean) };
    return out;
  };
  P.fmtSize = function (z) {
    if (!z) return '';
    if (z.perKg) return 'per kg';
    const v = n => (Math.round(n * 1000) / 1000).toString();
    if (z.unit === 'g') return z.qty >= 1000 ? v(z.qty / 1000) + ' kg' : v(z.qty) + ' g';
    if (z.unit === 'ml') return z.qty >= 1000 ? v(z.qty / 1000) + ' L' : v(z.qty) + ' ml';
    return z.qty + ' pcs';
  };

  /* ---------- brands (longest first; matched on the Russian and Uzbek titles) ---------- */
  const BRANDS = [
    ['Jacobs Monarch', /jacobs monarch/], ['Jacobs', /jacobs/], ['Carte Noire', /carte noire/], ['Nescafe', /nescaf/], ['Greenfield', /greenfield/], ['Piala', /piala/], ['Bayce', /bayce/], ['Flecha', /flecha/],
    ['Musaffo', /musaffo(?![a-z‘'])/], ['Mif', /«миф»|(^|[^a-z])mif\s/], ['Danone', /danone/], ['Danissimo', /даниссимо|danissim/], ['Actimel', /actimel/], ['Fruttis', /fruttis/], ['Nezhny', /нежный/], ['Essi', /essi/], ['Ne Moloko', /ne moloko/],
    ['Hochland', /hochland/], ['Ile de France', /ile de france/], ['Oltermanni', /oltermanni/], ['Unagrande', /unagrande/], ['KOMO', /комо/], ['Kalleh', /kalleh/], ['Lattico', /lattico/], ['Alpenland', /alpenland/], ['Danfor', /danfor/],
    ['Asl Baraka', /asl baraka/], ['Rozmetov', /rozmetov|ruzmetov|розметов/], ['Sherin', /sherin/], ['Andalus', /andalus/], ['Chickodelli', /chickodelli/],
    ['Ritter Sport', /ritter sport/], ['Lindt', /lindt|lind blanc/], ['Merci', /merci/], ['Alpen Gold', /alpen gold/], ['Max Fun', /max fun/], ['Roshen', /roshen/], ['Nuts', /\bnuts\b/], ['Nestle', /nestle/], ['Rossiya', /шоколад[^,]* россия|россия,|россия шок/],
    ['Alyonka', /аленка|алёнка|alyonka/], ['Albeni', /albeni/], ['Geisha', /geisha/], ['Komilfo', /комильфо|komilfo/], ['Tangesir', /tangesir/], ['Rot Front', /ротфронт|рот фронт|rotfront/], ['Zolotoy klyuchik', /золотой ключик/], ['Kis-kis', /кис-кис|kis-kis/],
    ['Halley', /halley/], ['Biscolata', /biscolata/], ['Two Bite', /two bite/], ['Crafers', /crafers/], ['Lovita', /lovita/], ['McVitie\'s', /mcvitie/], ['Ulker', /ulker|ülker/], ['Zarqand', /zarqand/], ['Yashkino', /яшкино/], ['TUC', /\btuc\b|tuс/],
    ['Lay\'s', /lay'?s|lays/], ['Cheers', /cheers/], ['Flavis', /flavis/], ['Chernogolovka', /черноголовка|chernogolovka/], ['Montella', /montella/], ['Tropic', /tropic/], ['Borjomi', /borjomi/], ['Flash', /flash/], ['1371 Tashkent', /1371 tashkent/],
    ['Heinz', /heinz/], ['Bonduelle', /bonduelle/], ['Dole', /dole/], ['ITLV', /itlv/], ['Olivyez', /оливьез|olivyez/], ['3 Zhelaniya', /3 желания|3 jelaniya/], ['Maselko', /maselko/], ['Baltic Gold', /baltic gold/], ['Balt Bereg', /балт берег|(?<![a-zа-яё])бб(?![a-zа-яё])|\bbb\b/], ['Vici', /vici/], ['Fish & More', /fish&more|fish & more/], ['VK', /(?<![a-zа-яё])вк(?![a-zа-яё])/], ['Alekseevskoe', /алексеевское/], ['Zayka', /зайка/],
    ['Kent', /\bkent\b/], ['Uvelka', /увелка|uvelka/], ['Korona', /корона|korona/], ['Makfa', /макфа|makfa/], ['Lyubyatovo', /любятово|lyubyatovo/], ['Granola', /granola/], ['Relax', /relax/], ['Unicorn', /unicorn/], ['Monterra', /monterra/], ['Popys', /popys/],
    ['FrutoNyanya', /фрутоняня|frutonyanya/], ['Kabrita', /kabrita/], ['Nutrilak', /nutrilak/], ['Vinni', /винни|vinni/], ['Huggies', /huggies/], ['Moony', /moony/],
    ['Kotex', /kotex/], ['Bella', /bella/], ['Carefree', /carefree/], ['Colgate', /colgate/], ['Splat', /splat/], ['Reach', /reach/], ['Palmolive', /palmolive/], ['Fa', /\bfa\b/], ['Gliss', /gliss/], ['Aura', /\baura\b/], ['Synergetic', /synergetic/],
    ['Persil', /persil/], ['Perwoll', /perwoll/], ['Ariel', /ariel/], ['Mif', /(?<![a-zа-яё])миф(?![a-zа-яё])|\bmif\b/], ['Mayeri', /mayeri/], ['Eco Tab', /eco tab/], ['Bref', /bref/], ['Pril', /pril/], ['Zewa', /zewa/], ['Mr. Muscle', /mr\.? muscle/], ['Tualetny Utyonok', /туалетный утёнок|туалетный утенок|utyonok/], ['Glade', /glade/], ['By Provence', /by provence/], ['Azelit', /azelit/],
    ['Kissa', /kissa/], ['Iz Korzinki', /из корзинки|iz korzinki/], ['365 kun', /365 ?kun/]
  ];
  P.brandOf = function (ru, uz) {
    const s = (String(ru || '') + ' | ' + String(uz || '')).toLowerCase().replace(/_/g, ' ');
    for (const [b, re] of BRANDS) if (re.test(s)) return b;
    return null;
  };
  P.PRIVATE_LABELS = { 'Iz Korzinki': 'korzinka', '365 kun': 'korzinka' };

  /* ---------- product type → NARX category (first match wins; order matters) ---------- */
  // [type, regex on lowercase RU+UZ title, category, art family, English label]
  const TYPES = [
    ['nappies', /подгуз|трусики|taglik|trusik/, 'diapers', 'nappy', 'Nappies'],
    ['formula', /смесь молочн|сухой молочный|nutrilak/, 'baby-food', 'tin', 'Infant formula'],
    ['baby-food', /фрутоняня|frutonyanya|kabrita|винни|nutrilak|мес\.|детск(?!ие влаж)|фруктовое пюре|бегемотик|пюре дет|агуша|agusha/, 'baby-food', 'babyjar', 'Baby food'],
    ['wipes', /влаж\.?\s*салфет|nam salfetka/, 'hygiene', 'pads', 'Wet wipes'],
    ['pet-food', /корм для|корм д\.|корм д |корм взр|felix/, 'pet', 'pet', 'Pet food'],
    ['pads', /прокладк|прок\.|carefree|prokladka|ежедн|ежед\./, 'hygiene', 'pads', 'Sanitary pads'],
    ['toothpaste', /зубная паста|tish pasta/, 'hygiene', 'toothpaste', 'Toothpaste'],
    ['toothbrush', /зубн|зуб\.|щётк|щетк|tish cho/, 'hygiene', 'toothpaste', 'Toothbrush'],
    ['soap', /мыло|sovun/, 'hygiene', 'soap', 'Soap'],
    ['shampoo', /шампунь|shampun/, 'cosmetics', 'shampoo', 'Shampoo'],
    ['body-care', /гель для душа|крем для|крем д\/|мицелляр|u-n krem|u\/krem|mitsellyar/, 'cosmetics', 'shampoo', 'Body and skin care'],
    ['laundry', /порошок|стирк|persil|perwoll|отбелив|кондиц|ополас|kir yuv|kukun|для белья|д\/белья/, 'laundry', 'laundry', 'Laundry'],
    ['toilet-paper', /туалетн[а-я]* бумаг|туалет\.бумаг|hoj\.?qog|hojat[a-z.]* qog/, 'paper', 'toilet', 'Toilet paper'],
    ['paper', /салфетк|полотенц|salfetka|sochiq|туал[а-я.]* бумага|туалетная бумага|бум\.пол|tualet qog|hojatxona qog/, 'paper', 'toilet', 'Tissues and towels'],
    ['cleaner', /унитаз|туал\.блок|bref|стекол|д\/мытья|д\.мытья|для мытья|посуд|чистк|чистящ|освежитель|освеж\.|glade|утёнок|утенок|pril|для кухни|xushbo/, 'cleaning', 'dish', 'Cleaning'],
    ['bags', /пакет[а-я]* д\.?\s?мусора|пакет[а-я]* для мусора|пакет отрывной|chiqindi uchun paket/, 'cleaning', 'dish', 'Bags'],
    ['deodorant', /дез\.|дезодор|dezodor/, 'cosmetics', 'shampoo', 'Deodorant'],
    ['ice-cream', /(?<!за)морожен|muzqaymoq|вафельный пломбир|пломбир/, 'frozen', 'icecream', 'Ice cream'],
    ['seafood', /креветк|краб|кальмар|морской коктейль|икра|мидии|midiya/, 'fish', 'fish', 'Seafood'],
    ['fish', /лосось|сельдь|селедоч|скумбр|шпрот|килька|рыб|тунец|форел|дорадо|tunets|xonbaliq/, 'fish', 'fish', 'Fish'],
    ['sausage', /колбас|колба\.|сосиск|ветчин|сервелат|п\/к|в\/к|с\/к|дел\. |дел нарез|салями|докторск|казы|рулет delicates|думба|kolbasa|sosiska|qazi/, 'sausages', 'sausage', 'Sausages and deli meat'],
    ['nuggets', /наггетс/, 'meat', 'chicken', 'Nuggets'],
    ['seasoning', /приправа|ziravor/, 'sauces', 'sauce', 'Seasoning'],
    ['fries', /картофель фри/, 'frozen', 'box', 'Frozen fries'],
    ['ready', /салат [а-яё]|куры гриль|нарын,|norin/, 'ready', 'box', 'Ready meals and salads'],
    ['chicken', /куриц|куриное|курин|куры|бройлер|tovuq/, 'meat', 'chicken', 'Chicken'],
    ['meat', /говядин|баранин|телятин(?!ы)/, 'meat', 'beef', 'Meat'],
    ['curd-snack', /сырок/, 'dairy', 'yogurt', 'Glazed curd snack'],
    ['cheese', /сыр|моцарелла|брынза|сулугуни|suluguni|маскарпоне|mascarpone|pishloq|hochland.{0,3}нарезк|kesma sendvich/, 'cheese', 'cheese', 'Cheese'],
    ['eggs', /яйц|tuxum/, 'eggs', 'eggs', 'Eggs'],
    ['butter', /масло сладко-сливочн|масло сливочн|масло топл|масло musaffo|sariyog|маргарин/, 'dairy', 'butter', 'Butter and margarine'],
    ['yogurt', /йогурт|йог\.|йог |даниссимо|actimel|fruttis/, 'dairy', 'yogurt', 'Yogurt'],
    ['kefir', /кефир|катык|айран|qatiq/, 'dairy', 'kefir', 'Kefir and fermented milk'],
    ['condensed-milk', /сгущ|сг\.вар|quy\.sut|quyuq/, 'dairy', 'tin', 'Condensed milk'],
    ['dairy', /творог|сметан|каймак|tvorog/, 'dairy', 'yogurt', 'Dairy'],
    ['milk', /молоко/, 'dairy', 'milk', 'Milk'],
    ['olive-oil', /масло оливк|zaytun yog/, 'oil', 'oil', 'Olive oil'],
    ['oil', /масло подсолн|масло раст|kungaboqar/, 'oil', 'oil', 'Cooking oil'],
    ['chips', /картофельн[а-я]* чипс|кукурузн[а-я]* чипс|чипсы|chips/, 'snacks', 'chips', 'Crisps'],
    ['crackers', /крекер|kreker/, 'biscuits', 'biscuit', 'Crackers'],
    ['gum', /жевательн|saqich/, 'sweets', 'sweets', 'Chewing gum'],
    ['marmalade', /мармелад|marmelad/, 'sweets', 'sweets', 'Jelly sweets'],
    ['puffs', /паффс|хлебцы/, 'snacks', 'chips', 'Puffs and crispbread'],
    ['pastry', /круассан|кекс/, 'biscuits', 'biscuit', 'Pastries'],
    ['biscuits', /печень|pechen|вафл|бисквит|яшкино|two bite/, 'biscuits', 'biscuit', 'Biscuits and wafers'],
    ['chocolate', /шоколад|шок\.|шок |плитк|ritter|lindt|lind |merci|alpen gold/, 'sweets', 'chocolate', 'Chocolate'],
    ['sweets', /конфет|конф\.|под\.?\s?конф|под\.кон\.|под\.набор|подарочн[а-я.]* (?:конф|наб)|новогодний подарок|kinder surpri|паста ореховая|ирис|батончик|toffee|albeni/, 'sweets', 'sweets', 'Sweets'],
    ['cocoa', /какао|kakao/, 'coffee', 'coffee', 'Cocoa'],
    ['mayonnaise', /майонез|mayonez/, 'sauces', 'sauce', 'Mayonnaise'],
    ['ketchup', /кетчуп|томатная паста|tomat pasta/, 'sauces', 'sauce', 'Ketchup and tomato paste'],
    ['sauce', /соус|горчиц|аджика|sous/, 'sauces', 'sauce', 'Sauces'],
    ['stock', /бульон/, 'sauces', 'sauce', 'Stock cubes'],
    ['pickles', /маринов|марин\.|марин |корниш|ассорти черри|соленья|огурцы солен|соленные помид|tuzlama|bodring|pomidor 365/, 'canned', 'jar', 'Pickles'],
    ['canned', /горошек|ананасы|ананас[а-я]* (?:резан|в сироп)|оливки|маслин|zaytun|консерв|кукуруза[^,|]*ж\/б/, 'canned', 'jar', 'Canned food'],
    ['porridge', /каша|хлопья|готовый завтрак|nonushta/, 'cereal', 'cereal', 'Porridge and cereal'],
    ['buckwheat', /гречн|grechixa|grechka/, 'grains', 'buckwheat', 'Buckwheat'],
    ['rice', /рис |рис$|guruch/, 'grains', 'rice', 'Rice'],
    ['semolina', /манная|manna/, 'grains', 'buckwheat', 'Semolina'],
    ['flour', /мука|bug.doy uni/, 'flour', 'flour', 'Flour'],
    ['pasta', /макарон|спагетти|makaron/, 'pasta', 'pasta', 'Pasta'],
    ['coffee', /кофе|nescafe|jacobs|carte noire|qahva/, 'coffee', 'coffee', 'Coffee'],
    ['tea', /чай|choy/, 'tea', 'tea', 'Tea'],
    ['water', /вода|borjomi|suv/, 'water', 'water', 'Water'],
    ['juice', /сок |сок$|нектар|sharbat|nektar/, 'juice', 'juice', 'Juice and nectar'],
    ['soft-drink', /лимонад|напиток|энергетич|ichimlik|limonad/, 'soft-drinks', 'soda', 'Soft drinks'],
    ['fruit', /киви\b|kivi\b|яблок|апельсин|банан|груш|виноград|мандарин|лимон |авокадо|кокос|маракуй|помело|дракон фрукт|olma|apelsin|avokado|pomelo/, 'fruits', 'apple', 'Fruit'],
    ['vegetable', /свекл|картоф|морков|лук |капуст|помидор|огурц|lavlagi/, 'vegetables', 'vegetable', 'Vegetables']
  ];
  const STRONG = new Set(['nappies', 'formula', 'baby-food', 'wipes', 'pet-food', 'condensed-milk', 'pickles']);
  P.TYPES = TYPES.map(([k, , cat, fam, en]) => ({ k, cat, fam, en }));
  // The product noun usually comes first in Russian retail titles ("Чипсы … со вкусом сыра" are crisps, not cheese),
  // so the earliest match wins; a few unambiguous signals (baby brands, "маринованные", condensed milk) override position.
  P.typeOf = function (ru, uz) {
    const s = (' ' + String(ru || '') + ' | ' + String(uz || '') + ' ').toLowerCase().replace(/_/g, ' ').replace(/ё/g, 'е');
    let best = null;
    for (let i = 0; i < TYPES.length; i++) {
      const [k, re, cat, fam, en] = TYPES[i];
      const m = re.exec(s); if (!m) continue;
      const strong = STRONG.has(k), pos = strong ? -1 : m.index;
      if (!best || pos < best.pos) best = { pos, r: { type: k, cat, fam, en } };
    }
    return best ? best.r : null;
  };

  /* ---------- dates & promotions ---------- */
  P.parseRange = function (s) {
    const m = /(\d{2})\.(\d{2})\.(\d{4})\s*-\s*(\d{2})\.(\d{2})\.(\d{4})/.exec(String(s || ''));
    if (!m) return null;
    return { from: m[3] + '-' + m[2] + '-' + m[1], until: m[6] + '-' + m[5] + '-' + m[4] };
  };
  P.dayStart = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
  P.promoStatus = function (v, today) {
    if (!v || !v.from || !v.until) return 'none';
    if (today < P.dayStart(v.from)) return 'upcoming';
    if (today > P.dayStart(v.until)) return 'expired'; // valid through the whole last day; never extended
    return 'active';
  };
  // Rounded down so a discount is never overstated; only computed when both prices exist.
  P.discount = (regular, promo) => (regular > 0 && promo > 0 && regular > promo) ? Math.floor((1 - promo / regular) * 100 + 1e-9) : null;
  P.unitBasis = function (size, type) {
    if (!size) return null;
    if (size.perKg) return { div: 1, label: 'kg' };
    if (size.unit === 'g') return { div: size.qty / 1000, label: 'kg' };
    if (size.unit === 'ml') return { div: size.qty / 1000, label: 'L' };
    if (type === 'eggs') return { div: size.qty / 10, label: '10 eggs' };
    return { div: size.qty, label: 'piece' };
  };

  /* ---------- sources → candidate records ---------- */
  // Every candidate keeps the source's own values untouched in .raw
  P.fromKorzinka = function (row, meta) {
    const [id, ru, uz, ci, actual, old, tag, typeFlag, perUnit, param, dates, label, img] = row;
    const sec = meta.sections[ci];
    const go = sec.channel === 'korzinka-go';
    const range = P.parseRange(dates);
    // From 17 Dec 2026 some weighed items (salads, pickles) carry their price per 100 g. NARX compares per kg, so the
    // price is multiplied by 10 (plain arithmetic, no estimate); the catalogue's own value stays in .raw and a condition explains it.
    const per100 = typeFlag === 'w' && /^100\s*(г|гр|g)\.?$/i.test(String(perUnit || '').trim());
    // A price for a set (e.g. "50% off Bliss when you buy Pepsi") is not the price of one item, so it is held for review
    const setPrice = /^сет$/i.test(String(perUnit || '').trim());
    return {
      // Korzinka Go (Korzinka's own online delivery app) is shown as Korzinka; its app-only offers keep the go_only condition
      src: 'korzinka', srcId: String(id), retailer: 'korzinka', store: go ? 'kzgo-cat' : 'kz-cat',
      titleRu: ru, titleUz: uz === 0 ? ru : uz, section: sec.ru, sectionEn: sec.en, sectionUz: sec.uz,
      typeFlag, param, price: per100 && actual > 0 ? actual * 10 : actual, old: per100 && old > 0 ? old * 10 : old, stated: tag, mechanic: label && meta.mechanics[label] ? label : null, setPrice,
      mechanicTag: label || null, badge: label && meta.badges && meta.badges[label] ? label : null, perUnit,
      validity: range ? Object.assign(range, { basis: 'item' }) : { from: meta.validFrom, until: meta.validUntil, basis: 'issue' },
      image: img ? meta.imageBase + img : null, sourceUrl: meta.url, sourceType: 'official_catalogue',
      observedAt: meta.collectedAt, region: meta.region,
      conditions: ['limited_qty'].concat(go ? ['go_only'] : ['not_mahalla'], per100 ? ['per100g'] : []), loyalty: 'none_stated',
      raw: row
    };
  };
  P.fromBaraka = function (row, meta) {
    const [id, ru, uz, regular, price, , img] = row;
    return {
      src: 'baraka', srcId: String(id), srcRef: String(id), retailer: 'baraka', store: 'bk-net',
      titleRu: ru, titleUz: uz === 0 ? ru : uz, section: null, typeFlag: null, param: null,
      price, old: regular, stated: null, mechanic: null,
      validity: { from: meta.validFrom, until: meta.validUntil, basis: 'not_published' },
      image: img ? meta.imageBase + img : null, sourceUrl: meta.url, sourceType: 'official_online',
      observedAt: meta.collectedAt, observedDateOnly: false, region: meta.region, conditions: [], loyalty: 'none_stated', barcode: null,
      raw: row
    };
  };
  P.fromMakro = function (row, meta) {
    const [id, code, ru, uz, cat, price, old, pct, region, photo] = row;
    return {
      src: 'makro', srcId: code, srcRef: String(id), retailer: 'makro', store: /ташкент/i.test(region) ? 'mk-tash' : 'mk-net',
      titleRu: ru, titleUz: uz === 0 ? ru : uz, section: cat, typeFlag: null, param: null,
      price, old, stated: pct != null ? '-' + pct + '%' : null, mechanic: null,
      // row[10] is present only when the item's end date differs from the catalogue's usual one
      validity: { from: meta.validFrom, until: row[10] || meta.validUntil, basis: 'item' },
      image: photo ? meta.imageBase + photo : null, sourceUrl: meta.url, sourceType: 'official_online',
      observedAt: meta.collectedAt, observedDateOnly: true, region, conditions: [], loyalty: 'none_stated', barcode: null,
      raw: row
    };
  };

  /* ---------- validation ---------- */
  // level: error → record held for moderator review (never shown as a live price); warn → shown with a note
  P.validate = function (c, x) {
    const out = [];
    const add = (code, level, detail) => out.push({ code, level, detail: detail || '' });
    if (!c.titleRu && !c.titleUz) add('missing_name', 'error');
    if (!(c.price > 0) || !isFinite(c.price)) add('invalid_price', 'error', String(c.price));
    else if (c.price > 5e7) add('implausible_price', 'error', String(c.price));
    if (c.old != null && !(c.old > 0)) add('invalid_regular', 'error', String(c.old));
    if (c.old > 0 && c.price > c.old) add('promo_above_regular', 'error', c.price + ' > ' + c.old);
    if (c.setPrice) add('set_price', 'error', 'price is for a set, not one item');
    if (x.size.conflict) add(x.size.conflict.code, 'error', x.size.conflict.values.join(' / '));
    if (!x.size.size) add('missing_size', 'warn');
    if (!x.type) add('unclassified', 'warn');
    if (!x.brand) add('missing_brand', 'warn');
    if (c.badDate) add('invalid_dates', 'error', 'unreadable date');
    if (c.validity && c.validity.from && c.validity.until && P.dayStart(c.validity.until) < P.dayStart(c.validity.from)) add('invalid_dates', 'error', c.validity.from + ' → ' + c.validity.until);
    const st = /^-(\d+)%$/.exec(String(c.stated || '').trim());
    if (st && x.discount != null && Math.abs(+st[1] - x.discount) > 2) add('discount_mismatch', 'warn', 'stated ' + st[1] + '%, computed ' + x.discount + '%');
    (x.size.notes || []).forEach(n => add(n, 'info'));
    return out;
  };

  /* ---------- matching ---------- */
  const STOP = new Set(['v', 's', 'so', 'i', 'dlya', 'na', 'iz', 'sht', 'g', 'gr', 'ml', 'l', 'kg', 'ves', 'b', 'n', 'bilan', 'li', 'va', 'p', 'pb', 'zh', 'izh', 'mu', 'my']);
  P.coreTokens = function (title, brand) {
    const b = new Set(P.norm(brand || '').split(' '));
    return P.norm(String(title || '').replace(/(\d+(?:[.,]\d+)?)\s*(кг|kg|гр|gr|г|g|мл|ml|л|l|шт|pcs)\.?/gi, ' '))
      .split(' ').filter(w => w && !STOP.has(w) && !b.has(w));
  };
  const sizeKey = z => !z ? '?' : z.perKg ? 'kg' : z.unit + ':' + Math.round(z.qty);
  // Same retailer group, same product: identical retailer item name (Uzbek internal name or Russian) and identical size.
  P.group = r => String(r || '').replace(/-(go|mahalla)$/, '');
  P.sameItemKey = (c, x) => [P.group(c.retailer), P.norm(c.titleUz || c.titleRu), sizeKey(x.size.size)].join('|');
  // every name the retailer uses for the item (Uzbek internal name and Russian name) identifies it within that retailer
  P.itemKeys = (c, x) => Array.from(new Set([c.titleUz, c.titleRu].filter(Boolean).map(n => [P.group(c.retailer), P.norm(n), sizeKey(x.size.size)].join('|'))));
  // Exact key used across retailers: brand + size + full core-token set (sorted). Similar names alone never match.
  P.exactKey = (c, x) => x.brand && x.size.size && !x.size.conflict ? [P.norm(x.brand), sizeKey(x.size.size), P.coreTokens(c.titleRu, x.brand).sort().join(' ')].join('|') : null;
  P.jaccard = (a, b) => { const A = new Set(a), B = new Set(b); let i = 0; A.forEach(w => { if (B.has(w)) i++; }); return i / (A.size + B.size - i || 1); };

  /* ---------- the pipeline ---------- */
  // cands: candidate records. existing: { byKey: Map(exactKey→productId), bySrc: Map(src|srcId → {pid, price, old}) }
  P.process = function (cands, opt) {
    opt = opt || {};
    const today = opt.today || Date.now();
    const existing = opt.existing || { bySrc: new Map(), byKey: new Map(), byItem: new Map() };
    const report = { discovered: cands.length, matched: 0, new: 0, updated: 0, unchanged: 0, duplicates: 0, invalid: 0, missingInfo: 0, review: 0, failed: 0, upcoming: 0, expired: 0, active: 0, possibleMatches: 0 };
    const items = [];
    const prodByItem = new Map(), prodByExact = new Map(), products = new Map();
    const seenChannel = new Map();
    const existingPids = new Set(); existing.bySrc.forEach(v => existingPids.add(v.pid)); existing.byItem.forEach(v => existingPids.add(v)); existing.byKey.forEach(v => existingPids.add(v.pid));
    let n = 0;
    for (const c of cands) {
      n++;
      let x;
      try {
        const size = P.resolveSize(c), brand = P.brandOf(c.titleRu, c.titleUz) || (c.brandGiven ? String(c.brandGiven).trim() : null), type = P.typeOf(c.titleRu, c.titleUz);
        const promo = c.old > 0 && c.price > 0 && c.old > c.price;
        x = { size, brand, type, discount: promo ? P.discount(c.old, c.price) : null };
        x.regular = c.old > 0 ? c.old : null; x.promoPrice = promo ? c.price : null;
        x.basis = P.unitBasis(size.size, type && type.type);
        x.unitPrice = x.basis && c.price > 0 ? Math.round(c.price / x.basis.div) : null;
        x.status = P.promoStatus(c.validity, today);
        x.issues = P.validate(c, x);
        x.errors = x.issues.filter(i => i.level === 'error');
      } catch (e) { report.failed++; items.push({ c, x: null, state: 'failed', error: String(e && e.message || e) }); continue; }
      const it = { c, x, id: (c.batch || c.src) + ':' + c.srcId + (c.store ? '@' + c.store : '') };
      // duplicates & conflicts inside one channel
      const ik = P.sameItemKey(c, x), chKey = c.store + '|' + ik + '|' + (c.batch || c.observedAt || '');
      if (seenChannel.has(chKey)) {
        const first = seenChannel.get(chKey);
        if (first.c.price === c.price && first.c.old === c.old) { it.state = 'duplicate'; it.dupOf = first.id; report.duplicates++; items.push(it); continue; }
        // A dated weekly deal and the same item's issue-wide price are not a conflict: during the deal's dates the deal price
        // applies. Only when the dated offer is the lower one; any other difference stays a conflict for review.
        const dated = v => !!(v && v.basis === 'item' && v.from && v.until);
        if (dated(first.c.validity) && !dated(c.validity) && first.c.price < c.price) { it.state = 'duplicate'; it.dupOf = first.id; it.supersededBy = first.id; report.duplicates++; items.push(it); continue; }
        it.conflictWith = first.id; first.conflictWith = it.id;
        x.errors.push({ code: 'price_conflict', level: 'error', detail: first.c.price + ' vs ' + c.price }); x.issues.push(x.errors[x.errors.length - 1]);
        if (first.state === 'ok') { first.state = 'review'; first.x.errors.push({ code: 'price_conflict', level: 'error', detail: first.c.price + ' vs ' + c.price }); report.review++; }
      } else seenChannel.set(chKey, it);
      // product identity
      const ek = P.exactKey(c, x), grp = P.group(c.retailer);
      const known = existing.bySrc.get(c.src + '|' + c.srcId);
      const iks = P.itemKeys(c, x);
      let pid = (known && known.pid) || null;
      if (!pid) for (const k of iks) { pid = prodByItem.get(k) || existing.byItem.get(k) || null; if (pid) break; }
      let how = pid ? (known ? 'source_id' : 'retailer_item_name') : null;
      // across retailers only: identical brand + size + every descriptive word, and at least two such words
      if (!pid && ek && ek.split('|')[2].split(' ').length >= 2) {
        const hit = prodByExact.get(ek) || existing.byKey.get(ek);
        if (hit && !hit.groups.has(grp)) { pid = hit.pid; how = 'brand_size_variant'; }
      }
      const wasKnown = !!known || (!!pid && existingPids.has(pid));
      if (!pid) pid = (c.src === 'makro' ? 'mk-' : c.src === 'korzinka' ? 'kz-' : c.src === 'baraka' ? 'bk-' : String(c.src).slice(0, 2) + '-') + String(c.srcId).replace(/[^a-z0-9-]/gi, '');
      if (!products.has(pid)) products.set(pid, { id: pid, srcs: [], items: [], groups: new Set() });
      const pr = products.get(pid); pr.items.push(it); if (!pr.srcs.includes(c.src)) pr.srcs.push(c.src); pr.groups.add(grp);
      it.matchedBy = how;
      iks.forEach(k => { if (!prodByItem.has(k)) prodByItem.set(k, pid); }); it.itemKeys = iks; if (ek) { const h = prodByExact.get(ek); if (!h) prodByExact.set(ek, { pid, groups: pr.groups }); }
      it.pid = pid; it.exactKey = ek; it.itemKey = ik;
      const invalid = x.errors.some(e => /invalid|implausible|missing_name|promo_above/.test(e.code));
      if (!wasKnown && how) report.matched++; // matched to a product created earlier in this same import (e.g. the same item in another channel)
      else if (wasKnown) {
        report.matched++;
        const prev = existing.bySrc.get(c.src + '|' + c.srcId);
        if (prev && (prev.price !== c.price || prev.old !== c.old)) report.updated++; else report.unchanged++;
      } else if (!invalid) report.new++; // an invalid row never counts as a new product
      if (it.state !== 'review') it.state = x.errors.length ? 'review' : 'ok';
      if (it.state === 'review') report.review++;
      if (invalid) report.invalid++;
      if (x.issues.some(i => i.code === 'missing_size' || i.code === 'missing_brand' || i.code === 'unclassified')) report.missingInfo++;
      if (x.status === 'upcoming') report.upcoming++; else if (x.status === 'expired') report.expired++; else report.active++;
      items.push(it);
    }
    // possible cross-retailer matches that are NOT merged (same brand + size, different wording) → for a person to decide
    const possible = [];
    const pl = Array.from(products.values());
    // only products with the same brand and size can be a possible match: bucket first instead of comparing every pair
    const buckets = new Map();
    pl.forEach((pr, idx) => { const a = pr.items[0]; if (!a.x || !a.x.brand || !a.x.size.size) return; const k = a.x.brand + '|' + sizeKey(a.x.size.size); if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(idx); });
    buckets.forEach(ix => { for (let u = 0; u < ix.length; u++) for (let v = u + 1; v < ix.length; v++) {
      const i = ix[u], j = ix[v], a = pl[i].items[0], b = pl[j].items[0];
      if (P.group(a.c.retailer) === P.group(b.c.retailer)) continue;
      const jac = P.jaccard(P.coreTokens(a.c.titleRu, a.x.brand), P.coreTokens(b.c.titleRu, b.x.brand));
      if (jac >= 0.25) possible.push({ a: pl[i].id, b: pl[j].id, score: Math.round(jac * 100) / 100 });
    } });
    report.possibleMatches = possible.length;
    return { items, products: pl, possible, report };
  };
  P.REPORT_KEYS = ['discovered', 'matched', 'new', 'updated', 'unchanged', 'duplicates', 'invalid', 'missingInfo', 'review', 'failed', 'possibleMatches', 'active', 'upcoming', 'expired'];

  /* ---------- generic tabular input (CSV / Excel) ---------- */
  P.COLS = {
    name: /^(name|product|title|наименование|название|товар|nomi|mahsulot)/i, name_uz: /(uz|узб)/i,
    brand: /^(brand|бренд|марка)/i, size: /^(size|pack|package|weight|volume|фасовка|вес|объ[её]м|hajm)/i,
    price: /^(price|current|promo|цена|акц|narx)/i, regular: /^(regular|old|previous|обычн|стар|eski)/i,
    from: /^(valid.?from|start|начало|с$|dan)/i, until: /^(valid.?until|end|until|конец|по$|gacha)/i,
    barcode: /^(barcode|ean|штрих)/i, category: /^(category|категор|toifa)/i, url: /^(url|source|источник|link)/i, id: /^(id|sku|code|артикул|код)$/i
  };
  P.mapHeader = function (header) {
    const map = {};
    header.forEach((h, i) => {
      const k = String(h || '').trim();
      for (const [f, re] of Object.entries(P.COLS)) {
        if (f === 'name_uz') continue;
        if (re.test(k) && map[f] == null) { if (f === 'name' && P.COLS.name_uz.test(k)) { if (map.name_uz == null) map.name_uz = i; } else map[f] = i; break; }
      }
    });
    return map;
  };
  const parsePrice = v => { if (v == null || v === '') return null; const s = String(v).replace(/\s| /g, '').replace(/(сум|so'?m|uzs)$/i, '').replace(',', '.'); const n = +s; return isFinite(n) ? n : NaN; };
  const parseDate = v => {
    if (!v) return null; const s = String(v).trim();
    if (/^\d{5}(\.\d+)?$/.test(s)) { const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(+s) * 864e5); return d.toISOString().slice(0, 10); } // Excel serial date
    let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); if (m) return s.slice(0, 10); m = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(s); if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'); return 'invalid'; };
  P.fromTable = function (rows, ctx) {
    const header = rows[0] || [], map = P.mapHeader(header), out = [];
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r], g = k => (map[k] != null ? row[map[k]] : null);
      const from = parseDate(g('from')), until = parseDate(g('until'));
      const name = g('name') ? String(g('name')).trim() : '';
      const size = g('size') ? String(g('size')).trim() : null;
      const c = {
        src: ctx.src || 'upload', batch: ctx.batch || null, srcId: (g('id') && String(g('id')).trim()) || (ctx.batch + '-' + r), retailer: ctx.retailer, store: ctx.store,
        titleRu: name + (size && !P.parseSize(name) ? ', ' + size : ''), titleUz: g('name_uz') ? String(g('name_uz')).trim() : null, section: g('category') || null,
        typeFlag: null, param: size, price: parsePrice(g('price')), old: parsePrice(g('regular')), stated: null, mechanic: null,
        validity: from && until && from !== 'invalid' && until !== 'invalid' ? { from, until, basis: 'item' } : null,
        image: null, sourceUrl: g('url') || ctx.url || null, sourceType: ctx.sourceType, observedAt: ctx.observedAt, region: ctx.region || null,
        conditions: [], loyalty: 'none_stated', barcode: g('barcode') ? String(g('barcode')).trim() : null, brandGiven: g('brand') || null, raw: row, rowNo: r + 1
      };
      if (c.old == null) c.old = null;
      if (from === 'invalid' || until === 'invalid') c.badDate = true;
      out.push(c);
    }
    return { cands: out, map };
  };
  return P;
});
