/* NARX import pipeline: parsing, normalisation, classification, validation, matching and de-duplication.
   Shared by the website (import wizard, base dataset) and the Node build/test scripts, so reported counts
   come from the same code the site runs. No network access, no OCR: values are only ever read from
   structured fields or typed in by a person. */
(function (root, factory) {
  const P = factory();
  if (typeof module === 'object' && module.exports) module.exports = P; else root.NARX_PARSE = Object.assign(root.NARX_PARSE || {}, P); // on the site: into the object that parse-lite.js began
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
    let s = String(str).toLowerCase().replace(/ /g, ' ')
      // "5 шт × 40 г", "25 пак. × 2 г" → "5×40 г"; "8 рулонов", "72 пакетика", "20 пирамидок" → pieces
      .replace(/(\d+)\s*(?:шт|пак|уп|пакетик(?:ов|а)?|пирамид(?:ок|ки)|dona|ta|paket|qadoq)\.?\s*[×xх*]\s*(?=\d)/g, '$1×')
      .replace(/(\d+)\s*(?:рулон(?:а|ов)?|пакетик(?:ов|а)?|пирамид(?:ок|ки)|таблет(?:ок|ки)|листов|капсул|конверт(?:ов|а)|пак\.?)(?![а-яёa-z])/g, '$1 шт')
      .replace(/(\d+)\s*\+\s*(\d+)\s*(?=(?:шт|pcs|dona)(?![а-яёa-z]))/g, (x, m, n) => (+m + +n) + ' '); // "10 + 4 шт" → 14 pieces
    let approx = false;
    s = s.replace(/±\s*\d+\s*(гр|г|gr|g)\.?/g, () => { approx = true; return ''; });
    let m;
    // bundle "4+1, 70 г" → 5 × 70 g
    const bundle = new RegExp('(?<!\\d)(?<!\\d[.,])(\\d+)\\s*\\+\\s*(\\d+)\\s*,?\\s*' + NUM_RE + '\\s*' + UNIT_RE + '(?![a-zа-я])', 'g');
    let last = null;
    const spans = []; // text already consumed by a bundle / multipack
    while ((m = bundle.exec(s))) { const c = +m[1] + +m[2], e = unitOf(m[4], toNum(m[3])); spans.push([m.index, m.index + m[0].length]); const total = e.unit === 'g' && e.qty >= 250 && c > 2; /* "4+1, 350 г": the weight of the whole set */ last = { qty: total ? e.qty : round3(c * e.qty), unit: e.unit, count: c, each: total ? round3(e.qty / c) : e.qty, kind: 'bundle', idx: m.index }; }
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
    // two of the chain's own fields agree and a person looked at the row (SIZES in tools/build-raw.js)
    if (o.sizeChecked) return { size: P.parseSize(o.sizeChecked), from: 'title', notes: [] };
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
    ['Musaffo', /musaffo(?![a-z‘'])/], ['Mif', /«миф»|(^|[^a-z])mif\s/], ['Danone', /danone/], ['Danissimo', /даниссимо|danissim/], ['Actimel', /actimel/], ['Fruttis', /fruttis/], ['Campina', /campina/], ['Nezhny', /(?<![а-яё])нежный(?![а-яё])/], ['Essi', /(?<![a-z])essi(?![a-z])/], ['Ne Moloko', /ne moloko/],
    ['Hochland', /hochland/], ['Ile de France', /ile de france/], ['Oltermanni', /oltermanni/], ['Unagrande', /unagrande/], ['KOMO', /комо/], ['Kalleh', /kalleh/], ['Lattico', /lattico/], ['Alpenland', /alpenland/], ['Danfor', /danfor/],
    ['Asl Baraka', /asl baraka/], ['Rozmetov', /rozmetov|ruzmetov|розметов/], ['Sherin', /sherin/], ['Andalus', /andalus/], ['Chickodelli', /chickodelli/],
    ['Ritter Sport', /ritter sport/], ['Lindt', /lindt|lind blanc/], ['Merci', /merci/], ['Alpen Gold', /alpen gold/], ['Max Fun', /max fun/], ['Roshen', /roshen/], ['Nuts', /\bnuts\b/], ['Nestle', /nestle/], ['Rossiya', /шоколад[^,]* россия|россия,|россия шок/],
    ['Alyonka', /аленка|алёнка|alyonka/], ['Albeni', /albeni/], ['Geisha', /geisha/], ['Komilfo', /комильфо|komilfo/], ['Tangesir', /tangesir/], ['Rot Front', /ротфронт|рот фронт|rotfront/], ['Zolotoy klyuchik', /золотой ключик/], ['Kis-kis', /кис-кис|kis-kis/],
    ['Halley', /halley/], ['Biscolata', /biscolata/], ['Two Bite', /two bite/], ['Crafers', /crafers/], ['Lovita', /lovita/], ['McVitie\'s', /mcvitie/], ['Ulker', /ulker|ülker/], ['Zarqand', /zarqand/], ['Yashkino', /яшкино/], ['TUC', /\btuc\b|tuс/],
    ['Lay\'s', /(?<![a-z])lay['’]?s(?![a-z])/], ['Cheers', /cheers/], ['Flavis', /flavis/], ['Chernogolovka', /черноголовка|chernogolovka/], ['Montella', /montella/], ['Tropic', /tropic/], ['Borjomi', /borjomi/], ['Flash', /flash/], ['1371 Tashkent', /1371 tashkent/],
    ['Heinz', /heinz/], ['Bonduelle', /bonduelle/], ['Dole', /(?<![a-z])dole(?![a-z])/], ['ITLV', /itlv/], ['Olivyez', /оливьез|olivyez|oliv['’]?ez/], ['3 Zhelaniya', /3 желания|3 jelaniya/], ['Maselko', /maselko/], ['Baltic Gold', /baltic gold/], ['Balt Bereg', /балт берег|(?<![a-zа-яё])бб(?![a-zа-яё])|\bbb\b/], ['Vici', /vici/], ['Fish & More', /fish&more|fish & more/], ['VK', /(?<![a-zа-яё])вк(?![a-zа-яё])/], ['Alekseevskoe', /алексеевское/], ['Zayka', /зайка/],
    ['Kent', /\bkent\b/], ['Uvelka', /увелка|uvelka/], ['Korona', /корона|korona/], ['Makfa', /макфа|makfa/], ['Lyubyatovo', /любятово|lyubyatovo/], ['Granola', /granola/], ['Relax', /relax/], ['Unicorn', /unicorn/], ['Monterra', /monterra/], ['Popys', /popys/],
    ['FrutoNyanya', /фрутоняня|frutonyanya/], ['Kabrita', /kabrita/], ['Nutrilak', /nutrilak/], ['Vinni', /винни|vinni/], ['Huggies', /huggies/], ['Moony', /moony/],
    ['Kotex', /kotex/], ['Bella', /bella/], ['Carefree', /carefree/], ['Colgate', /colgate/], ['Splat', /splat/], ['Reach', /reach/], ['Palmolive', /palmolive/], ['Fa', /\bfa\b/], ['Gliss', /gliss/], ['Aura', /\baura\b/], ['Synergetic', /synergetic/],
    ['Persil', /persil/], ['Perwoll', /perwoll/], ['Ariel', /ariel/], ['Mif', /(?<![a-zа-яё])миф(?![a-zа-яё])|\bmif\b/], ['Mayeri', /mayeri/], ['Eco Tab', /eco tab/], ['Bref', /bref/], ['Pril', /pril/], ['Zewa', /zewa/], ['Mr. Muscle', /mr\.? muscle/], ['Tualetny Utyonok', /туалетный утёнок|туалетный утенок|utyonok/], ['Glade', /glade/], ['By Provence', /by provence/], ['Azelit', /azelit/],
    ['Kissa', /kissa/], ['Iz Korzinki', /из корзинки|iz korzinki/], ['365 kun', /365 ?kun/]
  ];
  // Second list, added 22 Dec 2026 with the Magnit catalogue. [name shown, pattern on the lowercase title]; w() = whole word(s), Latin or Cyrillic.
  const w = src => new RegExp('(?<![a-zа-яёўқғҳçğışöüé0-9])(?:' + src + ')(?![a-zа-яёўқғҳçğışöüé])');
  const BRANDS2 = [
    // dairy, eggs, cheese
    ['Dobroe Derevenskoe Utro', /добр(?:ое|\.)\s*дерев|доброе дерево|dobroe derevenskoe/], ['Prostokvashino', /простоквашино|prostokvashino/], ['Savushkin', /савушкин|savushkin/], ['Selo Zelyonoe', /село зел[её]ное|selo zel/], ['Minskaya Marka', /минская марка|minskaya marka/],
    ['Lactel', w('lactel')], ['Pure Milk', /pure milky?/], ['Valio', w('valio')], ['Lurpak', w('lurpak')], ['President', w('president')], ['Brest-Litovsk', /брест-литовск|brest-litovsk/], ['Belebeevsky', /белебеевск|belebe/], ['Belaya Vezha', /белая вежа|belaya vezha/],
    ['Viola', w('viola')], ['Almette', w('almette')], ['Pinar', w('p[ıi]nar')], ['Puck', w('puck')], ['Fol Epi', w('fol epi')], ['Käserei', /k[aä]serei|(?<![a-z])kaser(?![a-z])/], ['Emborg', w('emborg')], ['Ehrmann', w('ehrmann')], ['Frima', w('frima')], ['Mari', w('mari')], ['Suteevo', w('suteevo')],
    ['Toptyzhka', /топтыжка|toptyzhka/], ['Korovka iz Korenovki', /коровка из кореновки|korovka iz korenovki/], ['Rastishka', /растишка|rastishka/], ['Activia', w('activia')], ['Epica', w('epica')], ['Exponenta', w('exponenta')], ['Nemoloko', /немолоко|nemoloko/], ['Green Milk', w('green milk')], ['Alpro', w('alpro')], ['Binggrae', w('binggrae')], ['Moemore', w('moemore')], ['Germanto', w('germanto')], ['Belovezhskie', /беловежск/], ['Alsafi', w('alsafi')], ['Bisyor', w('bisyor')], ['Milkur', w('milkur')],
    // water and drinks
    ['Chortoq', /chortoq|чорто[қк]/], ['Hydrolife', w('hydrolife')], ['Blanc Bleu', w('blanc bleu')], ['Tassay', w('tassay')], ['Bonaqua', w('bon ?aqua')], ['Evian', w('evian')], ['Galvanina', w('galvanina')], ['Nabeghlavi', w('nabeghlavi')], ['Karlovy Vary', w('karlovy vary')], ['Family', w('family')],
    ['Coca-Cola', /coca[- ]?cola|кока[- ]?кола/], ['Pepsi', w('pepsi')], ['Fanta', w('fanta')], ['Sprite', w('sprite')], ['Mirinda', w('mirinda')], ['7UP', w('7 ?up')], ['Schweppes', w('schweppes')], ['Adrenaline', w('adrenaline')], ['Gorilla', w('gorilla')], ['Red Bull', w('red bull')], ['Dizzy', w('dizzy')], ['Moxito', w('moxito')], ['Natakhtari', /natakhtari|натахтари/], ['Lidsky', /лидский|lidskiy/], ['Ochakovsky', /очаковский|ochakov/],
    ['Fuse Tea', w('fuse ?tea')], ['Arktea', w('arktea')], ['Ays Tea', w('ays tea')], ['Lipton', w('lipton')], ['Crystal Berry', w('crystal berry')], ['Shatoot', w('shatoot')], ['Laymon Fresh', w('laymon fresh')], ['Jaguar', w('jaguar')], ['Be Fresh', w('be fresh|b-fresh')], ['Yippy', w('yippy')], ['Rootz', w('rootz')], ['Swell', w('swell')], ['18+', /напиток 18\+|18\+ (?:energy|energetik)/],
    ['Rich', w('rich')], ['Dobry', w('добрый|dobry|dobriy')], ['Sochnaya Dolina', /сочная долина|sochnaya dolina/], ['Viko', w('viko')], ['Bliss', w('bliss')], ['Sady Pridonya', /сады придонья|sady pridon/], ['Asil', w('asil')], ['Gardi', w('gardi')], ['Meva', w('meva')], ['Ermak', w('ermak|ермак')], ['J7', w('j7')], ['Moya Semya', /моя семья|moya semya/], ['Dena', w('dena')], ['Cappy', w('cappy')],
    // snacks and sweets
    ['Milka', w('milka')], ['KitKat', w('kit ?kat')], ['Kinder', /kinder|(?<![а-я])киндер/], ['Ferrero Rocher', /ferrero rocher/], ['Ferrero', w('ferrero')], ['Raffaello', w('raffaello')], ['Toffifee', w('toffifee')], ['Nutella', w('nutella')], ['Twix', w('twix')], ['Bounty', w('bounty')], ['Snickers', w('snickers')], ['Mars', w('mars')], ['Picnic', w('picnic')], ['M&M\'s', /m&m/], ['Skittles', w('skittles')], ['Haribo', w('haribo')], ['Mentos', w('mentos')], ['Tic Tac', w('tic ?tac')], ['Chupa Chups', w('chupa chups')], ['Orbit', w('orbit')], ['Dirol', w('dirol')], ['Mamba', w('mamba')], ['Sula', w('sula')],
    ['Babaevsky', /бабаевск|babaevsk/], ['Pobeda', w('победа|pobeda')], ['Millennium', w('millenn?ium')], ['Socado', w('socado')], ['Bolci', w('bolci')], ['Rakhat', w('рахат|raxat|rakhat')], ['Yubileynoe', /юбилейное|yubiley/], ['Oreo', w('oreo')], ['Barni', w('барни|barni')], ['Orion', w('orion')], ['Lotte', w('lotte')], ['Baker House', w('baker house')], ['Taste', w('taste')], ['Fazer', /fazer/], ['Lambertz', w('lambertz')], ['Langnese', w('langnese')], ['Darbo', w('darbo')], ['Schwartau', w('schwartau')], ['Snaq Fabriq', w('snaq fabriq')], ['Mexxi', w('mexxi')], ['Lyubimov', w('lyubimov')], ['Ozmo', w('ozmo')], ['Korovka', w('коровка|korovka')],
    ['Pringles', w('pringles')], ['Flint', w('flint')], ['Slastena', w('slastena')], ['Zdorovo', w('здорово')], ['Saber', w('saber')], ['Djinn', w('djinn')], ['Mega', w('mega')], ['Felicita', w('felicita')], ['Zdorovoe Menyu', /здоровое меню/], ['Soyuzpishcheprom', /союзпищепром/],
    // pantry
    ['Barilla', w('barilla')], ['Filiz', w('filiz')], ['Grand Pasta', w('grand pasta')], ['Molto Buono', w('molto buono')], ['Dalla Costa', w('dalla costa')], ['Sen Soy', w('sen soy')], ['Doshirak', w('doshirak')], ['Rollton', w('rollton')], ['Samyang', w('samyang')], ['Nongshim', w('nongshim')], ['Hot Lunch', w('hot lunch')], ['Altin Dan', w('altin dan')], ['Dr. Bakers', /dr\.? ?bakers/], ['BakerDream', w('bakerdream')], ['Kudesnitsa', /кудесница/],
    ['Spice Expert', w('spice expert')], ['Kotanyi', w('kotanyi')], ['Maggi', w('maggi')], ['Suntat', w('suntat')], ['Tat', w('tat')], ['Tanho', w('tanho')], ['Kubanochka', /кубаночка/], ['Oleina', /олейна/], ['Shchedroe Leto', /щедрое лето/], ['Avedov', w('avedov')], ['Altero', w('altero')], ['Golden Corn', w('golden corn')], ['Ideal', w('ideal')], ['Borges', w('borges')], ['Monini', w('monini')], ['Abril', w('abril')], ['Coopoliva', w('coopoliva')], ['Iberica', w('iberica')], ['Maestro', w('maestro')], ['Picasso', w('picasso')],
    ['Zulya', w('zulya')], ['Marinelle', w('marinelle')], ['FoodMaxx', w('food ?maxx?')], ['Lorado', w('lorado')], ['Mikado', w('mikado')], ['Veranda', w('veranda')], ['Greenelle', w('greenelle')], ['Dyadya Vanya', /дядя ваня|dyadya vanya/], ['Mutti', w('mutti')], ['Olymp', w('olymp')], ['Pikanta', /пиканта/], ['Baltimor', w('baltimor')], ['Makheev', /махеев|ma[kx]h?eev/], ['Calve', w('calve')], ['Monarch', w('monarch')],
    ['Kaija', w('kaija')], ['Riga Gold', /riga gold/], ['Bars', w('bars|барс')], ['Brivais', w('brivais')], ['Za Rodinu', /за родину/], ['Santa Bremor', w('santa bremor')], ['Fortuna', w('fortuna')], ['Dobroflot', /доброфлот/], ['Meridian', /меридиан/], ['Vand Food', w('vand food')], ['Putina', w('путина')], ['Sagban', w('sagban')], ['To‘xtaniyoz', /тo'htaniyoz|тo'xtaniyoz|to.?xtaniyoz|(?<![а-я])то_|(?<![a-zа-я])то (?:с\/к|дел)/], ['Delicates', w('delicates')], ['Marmaks', w('marmaks')], ['Voinskaya', /воинская/], ['Dar Vostoka', /дар востока/],
    ['Fabrika Sol', /фабрика соль/], ['Novasweet', w('novasweet')], ['Russky Produkt', /русский продукт/], ['Yasno Solnyshko', /ясно солнышко/], ['Tsar', /«царь»/], ['Minutka', w('минутка')], ['Passim', w('passim')], ['Aleyka', w('алейка')], ['Omega', w('omega')], ['Herbion', w('herbion')], ['Zomin', w('zomin')], ['Uvelka', /увелка/],
    // tea, coffee, cocoa
    ['Ahmad Tea', w('ahmad(?: tea)?')], ['Curtis', w('curtis')], ['Tess', w('tess')], ['MacCoffee', w('maccoffee')], ['Egoiste', w('egoiste')], ['Barista', w('barista')], ['Bushido', w('bushido')], ['Lavazza', w('lavazza')], ['Mövenpick', w('m[oö]venpick')], ['Today', w('today')], ['Kurukahveci', w('kurukahveci')], ['Davidoff', w('davidoff')], ['Costa', w('costa')], ['Segafredo', w('segafredo')], ['Milo', w('milo')], ['Nesquik', w('nesquik')], ['Elza', w('elza')],
    // baby and pets
    ['Agusha', /агуша|agusha/], ['Bellakt', w('bellakt')], ['Humana', w('humana')], ['Friso', w('friso(?:lac)?')], ['NAN', w('nan')], ['Bübchen', w('b[uü]bchen')], ['Lalaku', w('lalaku')], ['Kippers', w('kippers')], ['Copum', w('copum')], ['Pampers', w('pampers')], ['Johnson\'s', w('johnson.?s')], ['Felix', w('felix')], ['Darling', /дарлинг|(?<![a-z])darling/], ['Miratorg', /мираторг|miratorg/], ['Whiskas', w('whiskas')], ['Friskies', w('friskies')],
    // home
    ['Fairy', w('fairy')], ['Domestos', w('domestos')], ['Cif', w('cif')], ['Vanish', w('vanish')], ['Vernel', w('vernel')], ['Downy', w('downy')], ['Air Wick', w('air wick')], ['Grass', w('grass')], ['Crystal', w('crystal')], ['Chistin', /чистин/], ['Bolshaya Stirka', /большая стирка/], ['Losk', w('losk')], ['Finish', w('finish')], ['Calgon', w('calgon')], ['Loreva', w('loreva')], ['Crispi', w('crispi')], ['Wellnax', w('wellnax')], ['Pemolux', w('pemolux')], ['Sanita', w('sanita')], ['Symphony', w('symphony')], ['Somat', w('somat')], ['Sunlight', w('sunlight')], ['Papia', w('papia')], ['Selen', w('selen')], ['Polo', w('polo')], ['Zaina', w('zaina')], ['Elma', w('elma')], ['Familia', w('familia')],
    // body and hair care
    ['Old Spice', w('old spice')], ['Nivea', w('nivea')], ['Dove', w('dove')], ['Rexona', w('rexona')], ['Axe', w('axe')], ['Gillette', w('gillette')], ['Elseve', w('elseve')], ['L\'Oréal', /l['’]?or[eé]al/], ['Garnier', w('garnier')], ['Pantene', w('pantene')], ['Head & Shoulders', /head ?& ?shoulders/], ['Schauma', w('schauma')], ['Kerasys', w('kerasys')], ['Syoss', w('syoss')], ['Always', w('always')], ['Discreet', w('discreet')], ['Naturella', w('naturella')], ['Femini', w('femini')], ['Protex', w('protex')], ['Duru', w('duru')], ['Sensodyne', w('sensodyne')], ['Marvis', w('marvis')], ['Biomed', w('biomed')], ['Blend-a-med', /blend-?a-?med/], ['Oral-B', w('oral-?b')], ['BIC', w('bic')], ['Arko', w('arko')], ['Deonica', w('deonica')], ['Mitchum', w('mitchum')], ['Clear', w('clear')], ['Camay', w('camay')], ['Safeguard', w('safeguard')], ['My Muse', w('my muse')],
    // new in the lists of 24 Dec 2026
    ['Filippo Berio', w('filippo berio')], ['Mancini', w('mancini')], ['Madar', w('madar')], ['Ursu', w('ursu')], ['Compliment', w('compliment')], ['Milter', w('milter')], ['SimpaTea', w('simpatea')], ['Bon Pari', w('бон пари|bon pari')], ['Grand', w('grand (?:extra|gold)')], ['Caffito', w('caffito')], ['Cafe Mimi', w('cafe ?mimi')], ['Purina One', w('purina one')], ['ProBalance', w('probalance')], ['1st Diet', /1['’]?st diet/], ['Chaikofsky', w('чайкофский')],
    // others seen in the catalogues
    ['Zhokey', w('жокей|jokey|zhokey')], ['Jardin', w('jardin')], ['Kuntsevo', /кунцево/], ['Slavyanka', /славянка/], ['Konti', w('konti|bonjour')], ['Pure Love', w('pure love')], ['Moy Khleb', /мой хлеб/], ['Shah Gold', w('shah gold')], ['Printsessa Yava', /принцесса ява/], ['Printsessa Nuri', /принцесса нури/], ['Salom', w('salom')], ['Makiz', w('makiz')], ['Appetito', w('appetito')], ['Plavych', w('плавыч')], ['Parvoz', w('parvoz')], ['7Days', w('7 ?days')], ['Crack-It', /crack-?it/], ['Choco Break', w('choco break')], ['Malbi', w('malbi')], ['Alokozay', w('alokozay')], ['Nestogen', w('nestogen')], ['Bondi', /бонди|(?<![a-z])bondi/], ['Prokhvost', /pro[хx]вост/], ['Master Syrovar', /мастер сыровар/], ['Slivochnye Berega', /сливочные берега/], ['Pampushka', /пампушка/], ['Yupqa', w('yupqa')], ['Chaykovsky', /чайковский/], ['Balton', w('balton')], ['MB', /(?<![a-z])mb(?: |_)/]
  ];
  // Baraka Market writes the country of origin in capitals at the end of the name: it is not a brand ("РОССИЯ" ≠ the «Россия» chocolate)
  const ORIGIN = /\s(?:РОССИЯ|КАЗАХСТАН|УКРАИНА|ПОЛЬША|ТУРЦИЯ|УЗБЕКИСТАН|ЛИТВА|ЛАТВИЯ|КИТАЙ|ГЕРМАНИЯ|ИТАЛИЯ|ВЕНГРИЯ|БЕЛАРУСЬ|БЕЛОРУССИЯ|ГРУЗИЯ|ВЬЕТНАМ|ФРАНЦИЯ|ИСПАНИЯ|ИНДИЯ|ИРАН|ОБЪЕДИНЕННЫЕ АРАБСКИЕ ЭМИРАТЫ)\s*$/;
  P.brandOf = function (ru, uz) {
    const s = (String(ru || '').replace(ORIGIN, '') + ' | ' + String(uz || '').replace(ORIGIN, '')).toLowerCase().replace(/_/g, ' ');
    for (const [b, re] of BRANDS) if (re.test(s)) return b;
    for (const [b, re] of BRANDS2) if (re.test(s)) return b;
    return null;
  };
  P.PRIVATE_LABELS = { 'Iz Korzinki': 'korzinka', '365 kun': 'korzinka' };

  /* ---------- product type → NARX category (first match wins; order matters) ---------- */
  // [type, regex on lowercase RU+UZ title, category, art family, English label]
  const TYPES = [
    ['nappies', /подгуз|трусики|taglik|trusik|huggies\s*№/, 'diapers', 'nappy', 'Nappies'],
    ['laundry', /капсулы для стирк/, 'laundry', 'laundry', 'Laundry', true],
    ['tea', /смесь для чая/, 'tea', 'tea', 'Tea', true],
    ['cocoa', /горячий шоколад/, 'coffee', 'coffee', 'Cocoa', true],
    ['body-care', /бомбочк[аи] для ванн|набор compliment/, 'cosmetics', 'shampoo', 'Body and skin care', true],
    ['dishwasher', /ополаскиватель (?:для посуд|finish)/, 'cleaning', 'dish', 'Dishwasher products', true],
    ['wipes', /влажн[а-я]* (?:салфет|полотен)|салфетки влажн/, 'hygiene', 'pads', 'Wet wipes', true],
    ['soap', /мыло/, 'hygiene', 'soap', 'Soap', true],
    ['mouthwash', /ополаскиватель (?:для (?:полости )?рта|полости)/, 'hygiene', 'toothpaste', 'Mouthwash', true],
    ['shampoo', /^ (?:детск[а-я]* )?шампунь(?! для ковр)/, 'cosmetics', 'shampoo', 'Shampoo', true],
    ['pastry', /^ (?:мини-?)?круассан/, 'biscuits', 'biscuit', 'Pastries', true],
    ['chips', /^ (?:картофельн[а-я]* )?(?:чипсы|стиксы)/, 'snacks', 'chips', 'Crisps', true],
    ['marmalade', /^ (?:жевательн[а-я]* )?мармелад/, 'sweets', 'sweets', 'Jelly sweets', true],
    ['canned', /вишня коктейльн|(?:груша|персики|абрикосы|ананас[а-я]*) (?:консерв|в сироп|mikado|lorado)|томаты[^|]*в (?:томатном|соусе)/, 'canned', 'jar', 'Canned food', true],
    ['cleaner', /бальзам для мытья посуд/, 'cleaning', 'dish', 'Cleaning', true],
    ['meat', /(?:грудинка|корейка|ребра|шея|фарш|вырезка) говяж/, 'meat', 'beef', 'Meat', true],
    ['baking', /тесто слоен/, 'frozen', 'box', 'Baking', true],
    ['ice-cream', /фруктовый лед/, 'frozen', 'icecream', 'Ice cream', true],
    ['cleaner', /крем чистящ|(?:крем|кр)[ .]*(?:унив|чист)[^|]*sanita|sanita[^|]*крем|антиналет|блок[а-я]* для (?:унит|туал)/, 'cleaning', 'dish', 'Cleaning', true],
    ['margarine', /маргарин|^ спред/, 'dairy', 'butter', 'Margarine and spreads', true],
    ['frozen-veg', /(?:овощи|смесь овощн|фасоль)[^|]*заморож/, 'frozen', 'box', 'Frozen vegetables', true],
    ['sausage', /рулет (?:из (?:мяс|говяд|птиц)|курин)|куриный деликатес|окорочка[^|]*копч|крылышки sherin/, 'sausages', 'sausage', 'Sausages and deli meat', true],
    ['nut-spread', /паста (?:кунжутн|из кешью|[^,|]*арахисов)/, 'sweets', 'jar', 'Nut and chocolate spreads', true],
    ['ready', /пюре картофельн|картофельное пюре/, 'ready', 'box', 'Ready meals and salads', true],
    ['groats', /кускус/, 'grains', 'buckwheat', 'Groats and pulses', true],
    ['formula', /смесь бибиколь/, 'baby-food', 'tin', 'Infant formula', true],
    ['cream', /сливки сухие|сухие сливки/, 'dairy', 'milk', 'Cream', true],
    ['biscuits', /(?:вафл|печень)[^|]*сгущ/, 'biscuits', 'biscuit', 'Biscuits', true],
    ['ketchup', /кетчуп/, 'sauces', 'sauce', 'Ketchup and tomato paste', true],
    ['toothbrush', /зубн[а-я]* щ[её]тк/, 'hygiene', 'toothpaste', 'Toothbrush', true],
    ['toothpaste', /зубная паста/, 'hygiene', 'toothpaste', 'Toothpaste', true],
    ['shampoo', /шампунь детск/, 'cosmetics', 'shampoo', 'Shampoo', true],
    ['porridge', /сухой завтрак|готовый завтрак|хлопья[^|]*детск/, 'cereal', 'cereal', 'Porridge and cereal', true],
    ['coffee', /maccoffee/, 'coffee', 'coffee', 'Coffee', true],
    ['sauce', /соус соев/, 'sauces', 'sauce', 'Sauces', true],
    ['popcorn', /кукурузные подушечки/, 'snacks', 'chips', 'Savoury snacks', true],
    ['nuts', /суш[её]н[а-я]* (?:манго|банан|яблок|фрукт)/, 'snacks', 'nuts', 'Nuts, seeds and dried fruit', true],
    ['nut-spread', /crema al pistacchio/, 'sweets', 'jar', 'Nut and chocolate spreads', true],
    ['pickles', /виноградные листья/, 'canned', 'jar', 'Pickles', true],
    ['canned', /кабачки в/, 'canned', 'jar', 'Canned food', true],
    ['cakes', /донат/, 'biscuits', 'cake', 'Cakes', true],
    ['laundry', /удалитель запаха/, 'laundry', 'laundry', 'Laundry', true],
    ['body-care', /детское масло|масло детское|присыпка/, 'cosmetics', 'shampoo', 'Body and skin care', true],
    ['cleaner', /шампунь для ковр/, 'cleaning', 'dish', 'Household cleaner', true],
    ['laundry', /салфетки для стирк/, 'laundry', 'laundry', 'Laundry', true],
    ['spices', /(?:имбирь|паприка|чеснок|куркума) (?:мол|суш|гран)/, 'sauces', 'spices', 'Spices', true],
    ['pickles', /(?:помидоры|томаты)[^|]*(?:собственном|рецепт)|(?<![а-яё] )чеснок [a-zа-я]+, \d+ мл/, 'canned', 'jar', 'Pickles', true],
    ['veg-spread', /икра[^,|]*(?:баклажан|кабачк|овощн|грибн)/, 'canned', 'jar', 'Vegetable spreads', true],
    ['sour-drink', /напиток кисломолочн|кисломолочный напиток/, 'dairy', 'yogurt', 'Fermented milk drinks', true],
    ['seaweed', /морская капуста/, 'snacks', 'chips', 'Seaweed', true],
    ['iced-tea', /холодный (?:зел[её]ный |ч[её]рный )?чай|чай холодный|(?:чай|напиток)[^,]*(?:fuse ?tea|arktea|ays tea|lipton[^,]*(?:лимон|персик)[^,]*,\s*(?:0[.,]|1[.,]|330|500))|sovuq choy/, 'soft-drinks', 'soda', 'Iced tea'],
    ['plant-milk', /напиток растительн|растительный напиток|немолоко|растительное молоко|напиток (?:овсян|миндальн|соев)/, 'dairy', 'milk', 'Plant-based drinks'],
    ['milkshake', /молочный напиток|молочный коктейль|коктейль молочн|коктейль nesquik/, 'dairy', 'milk', 'Milkshakes'],
    ['iced-coffee', /холодный кофе|кофейный напиток[^,]*,\s*(?:0[.,]|2\d0 мл|3\d0 мл)/, 'soft-drinks', 'soda', 'Iced coffee'],
    ['mushrooms', /гриб|шампиньон|опята|опёнок|грузди|вешенк|маслята/, 'canned', 'jar', 'Mushrooms'],
    ['jam', /прот[её]рт[а-я]* с сахар/, 'sweets', 'jar', 'Jam', true],
    ['jam', /джем|варень|повидл|конфитюр/, 'sweets', 'jar', 'Jam'],
    ['honey', /(?<![а-яё])м[её]д(?![а-яё])/, 'sweets', 'jar', 'Honey'],
    ['stewed-meat', /тушенк|тушёнк|говядина тушен|говядина тушён|мясо тушен|(?:кролик|конин|баранин|мяс)[а-я ]*туш[её]н/, 'canned', 'tincan', 'Canned meat'],
    ['pate', /паштет/, 'canned', 'tincan', 'Pâté'],
    ['noodles', /рисовая бумага|лапша|рамен|вермишель (?:б|rollton|быстр)|удон|кускус|фунчоза(?!, вес)|рожки быстр/, 'pasta', 'noodles', 'Noodles'],
    ['cakes', /торт(?![а-я])|торты|пирожн|чизкейк|(?<![а-яё])тарт(?![а-яё])|пирог|панкейк|рулет бискв/, 'biscuits', 'cake', 'Cakes'],
    ['bread', /хлеб(?![а-я]*ц)|лаваш|лепешк|лепёшк|батон(?!ч)|булочк|тостов|(?<![a-z])non(?![a-z])/, 'bakery', 'loaf', 'Bread'],
    ['nuts', /семечк|семена|орех|фисташк|миндаль|кешью|арахис|изюм|кишмиш|курага|чернослив|финик|сухофрукт|фундук/, 'snacks', 'nuts', 'Nuts, seeds and dried fruit'],
    ['kurt', /(?<![а-яё])курт(?![а-яё])/, 'snacks', 'nuts', 'Kurt'],
    ['popcorn', /попкорн|кукурузн[а-я]* палочк|сухарик|гренки|снэк|снек|гриссини|соломка|стикс|начос|луковые кольц|луковые колеч/, 'snacks', 'chips', 'Savoury snacks'],
    ['candies', /леденц|леденец|драже|карамель(?! )|жевательн[а-я]* конф|чупа/, 'sweets', 'sweets', 'Candies'],
    ['nut-spread', /шоколадно-ореховая паста|арахисовая паста|паста арахис|паста ореховая|паста шоколад|шоколадная паста|nutella/, 'sweets', 'jar', 'Nut and chocolate spreads'],
    ['spices', /перец ч[её]рн|перец красн[а-я]* мол|перец молот|перец горош|перец душ|кардамон|гвоздик|лавров|кориц|паприка молот|зира|кориандр|куркум|кунжут|тмин|глутамат|лимонная кислота|spice expert|kotanyi/, 'sauces', 'spices', 'Spices'],
    ['baking', /дрожж|разрыхлител|крахмал|желатин|сода пищ|пищевая сода|ванил[а-я]* сахар|ванилин|сахарная пудра|сахар ванил|какао-порошок|краситель пищ/, 'flour', 'box', 'Baking needs'],
    ['sweetener', /подсластит|сахарозаменит|стевия|эритрит|novasweet/, 'sugar-salt', 'box', 'Sweeteners'],
    ['sugar', /(?<![а-яё])сахар(?![а-яё])|сахар-|(?<![a-z])shakar/, 'sugar-salt', 'sugar', 'Sugar'],
    ['salt', /(?<![а-яё])соль(?! для посуд| finish|[^,|]*посудом)(?![а-яё])|(?<![a-z])tuz(?![a-z])/, 'sugar-salt', 'salt', 'Salt'],
    ['vinegar', /уксус|sirka/, 'sauces', 'bottle', 'Vinegar'],
    ['chicory', /цикори/, 'coffee', 'coffee', 'Chicory'],
    ['shaving', /бритв|станок|станки|кассеты gill|сменные кассет|для бритья|после бритья/, 'hygiene', 'soap', 'Shaving'],
    ['cotton', /ватные|ватная|ушные палочк/, 'hygiene', 'pads', 'Cotton pads and buds'],
    ['tampons', /тампон/, 'hygiene', 'pads', 'Tampons'],
    ['hair-dye', /краска для волос|крем-краска|тоник для волос/, 'cosmetics', 'shampoo', 'Hair colour'],
    ['hair-care', /бальзам(?!ическ)|кондиционер для волос|маска для волос|лак для волос|мусс для волос|спрей для волос/, 'cosmetics', 'shampoo', 'Hair care'],
    ['deo-spray', /антиперспирант/, 'cosmetics', 'shampoo', 'Deodorant'],
    ['shower-gel', /гель для душа|пена для ванн|гель-душ/, 'cosmetics', 'shampoo', 'Shower gel'],
    ['cream', /сливки(?![а-я])|qaymoq/, 'dairy', 'milk', 'Cream'],
    ['stain-remover', /пятновывод/, 'laundry', 'laundry', 'Stain remover'],
    ['dishwasher', /посудомоечн/, 'cleaning', 'dish', 'Dishwasher products'],
    ['air-freshener', /ароматизатор|аромадиффузор|освежитель/, 'cleaning', 'dish', 'Air fresheners'],
    ['cat-food', /корм |желе felix/, 'pet', 'pet', 'Pet food'],
    ['kvass', /(?<![а-яё])квас(?![а-яё])/, 'soft-drinks', 'soda', 'Kvass'],
    ['energy', /энергетическ[а-я]* напиток|напиток энергет|энергетик/, 'soft-drinks', 'soda', 'Energy drinks'],
    ['cola', /coca[- ]?cola|pepsi|(?<![a-z])cola/, 'soft-drinks', 'soda', 'Cola'],
    ['corn-oil', /масло кукуруз/, 'oil', 'oil', 'Corn oil'],
    ['other-oil', /масло (?:льнян|виноград|кунжут|конопл|кокос|хлопк|фритюр)/, 'oil', 'oil', 'Other oils'],
    ['groats', /пшено|перлов|(?<![а-яё])ячнев|булгур|чечевиц|(?<![а-яё])маш(?![а-яё])|(?<![а-яё])нут(?![а-яё])|горох(?! )|горох (?:колот|шлиф|цел)|фасоль (?:бел|красн)[а-я]*,? (?:5|8|9|1 кг)|крупа(?! гречн| манн)/, 'grains', 'buckwheat', 'Groats and pulses'],
    ['formula', /смесь молочн|молочная смесь|сухой молочный|nutrilak/, 'baby-food', 'tin', 'Infant formula'],
    ['baby-food', /фрутоняня|frutonyanya|kabrita|винни|nutrilak|мес\.|детск(?!ие влаж)|фруктовое пюре|пюре фруктовое|бегемотик|пюре дет|агуша|agusha/, 'baby-food', 'babyjar', 'Baby food'],
    ['wipes', /влаж[а-я.]*\s*(?:салфет|полотен)|nam salfetka/, 'hygiene', 'pads', 'Wet wipes'],
    ['pet-food', /корм для|корм д\.|корм д |корм взр|felix/, 'pet', 'pet', 'Pet food'],
    ['pads', /прокладк|прок\.|carefree|prokladka|ежедн|ежед\./, 'hygiene', 'pads', 'Sanitary pads'],
    ['toothpaste', /зубная паста|tish pasta/, 'hygiene', 'toothpaste', 'Toothpaste'],
    ['toothbrush', /зубн|зуб\.|щётк|щетк|tish cho/, 'hygiene', 'toothpaste', 'Toothbrush'],
    ['soap', /мыло|sovun/, 'hygiene', 'soap', 'Soap'],
    ['shampoo', /шампунь|shampun/, 'cosmetics', 'shampoo', 'Shampoo'],
    ['skin-care', /крем[^,]*(?:для лица|для тела|от морщин|против морщин|дневной|ночной|soft|универс)|(?:ночной|дневной) крем|крем nivea|гель для (?:лица|умыв|купан)|лосьон|сыворотка|молочко (?:для|после)|пенка для|маска для лица|косметическ|спрей для (?:тела|ног)/, 'cosmetics', 'shampoo', 'Skin care'],
    ['body-care', /гель для душа|крем для|крем д\/|мицелляр|u-n krem|u\/krem|mitsellyar/, 'cosmetics', 'shampoo', 'Body and skin care'],
    ['laundry', /порошок|стирк|persil|perwoll|отбелив|кондиц|ополас|kir yuv|kukun|для белья|д\/белья/, 'laundry', 'laundry', 'Laundry'],
    ['toilet-paper', /туалетн[а-я]* бумаг|бумага туалетн|туалет\.бумаг|hoj\.?qog|hojat[a-z.]* qog/, 'paper', 'toilet', 'Toilet paper'],
    ['paper', /салфетк|полотенц|salfetka|sochiq|туал[а-я.]* бумага|туалетная бумага|бум\.пол|tualet qog|hojatxona qog/, 'paper', 'toilet', 'Tissues and towels'],
    ['cleaner', /антижир|средство|очиститель|чистин|calgon|сменный баллон|полирол|губк[аи] (?:для пос|кух)|унитаз|туал\.блок|bref|стекол|д\/мытья|д\.мытья|для мытья|посуд|чистк|чистящ|освежитель|освеж\.|glade|утёнок|утенок|pril|для кухни|xushbo/, 'cleaning', 'dish', 'Cleaning'],
    ['bags', /пакет[а-я]* д\.?\s?мусора|пакет[а-я]* для мусора|пакет отрывной|chiqindi uchun paket/, 'cleaning', 'dish', 'Bags'],
    ['deodorant', /дез\.|дезодор|dezodor/, 'cosmetics', 'shampoo', 'Deodorant'],
    ['ice-cream', /(?<!за)морожен|muzqaymoq|вафельный пломбир|пломбир/, 'frozen', 'icecream', 'Ice cream'],
    ['seafood', /печень и икра|креветк|краб|кальмар|морской коктейль|икра|мидии|midiya/, 'fish', 'fish', 'Seafood'],
    ['fish', /печень (?:и икра )?(?:треск|минта)|лосос|сельд|сардин|салака|горбуша|сайра|анчоус|кижуч|селедоч|скумбр|шпрот|килька|рыб|тунец|форел|дорадо|tunets|xonbaliq/, 'fish', 'fish', 'Fish'],
    ['sausage', /колбас|колба\.|сосиск|ветчин|сервелат|п\/к|в\/к|с\/к|дел\. |дел нарез|салями|докторск|казы|рулет delicates|думба|kolbasa|sosiska|qazi/, 'sausages', 'sausage', 'Sausages and deli meat'],
    ['nuggets', /наггетс/, 'meat', 'chicken', 'Nuggets'],
    ['seasoning', /приправа|ziravor/, 'sauces', 'sauce', 'Seasoning'],
    ['fries', /картофель фри/, 'frozen', 'box', 'Frozen fries'],
    ['ready', /салат [а-яё]|сэндвич|лазанья|блинчик|пельмен|манты|самса|пицца(?! |$)|куры гриль|нарын,|norin/, 'ready', 'box', 'Ready meals and salads'],
    ['chicken', /окорочка|крылышк|куриц|куриное|курин|куры|бройлер|tovuq/, 'meat', 'chicken', 'Chicken'],
    ['meat', /говядин|баранин|телятин(?!ы)/, 'meat', 'beef', 'Meat'],
    ['curd-snack', /сырок/, 'dairy', 'yogurt', 'Glazed curd snack'],
    ['cheese', /сыр(?!ок|ник)|лабне|labne|моцарелла|брынза|сулугуни|suluguni|маскарпоне|mascarpone|pishloq|hochland.{0,3}нарезк|kesma sendvich/, 'cheese', 'cheese', 'Cheese'],
    ['eggs', /яйц|tuxum/, 'eggs', 'eggs', 'Eggs'],
    ['butter', /масло сладко-сливочн|масло сливочн|масло топл|масло musaffo|sariyog|маргарин/, 'dairy', 'butter', 'Butter'],
    ['yogurt', /йогурт|йог\.|йог |даниссимо|actimel|fruttis/, 'dairy', 'yogurt', 'Yogurt'],
    ['kefir', /кефир|катык|айран|qatiq/, 'dairy', 'kefir', 'Kefir and fermented milk'],
    ['condensed-milk', /сгущ|сг\.вар|quy\.sut|quyuq/, 'dairy', 'tin', 'Condensed milk'],
    ['dairy', /творог|творож|десерт (?:danissimo|alpro|danone)|сметан|каймак|tvorog/, 'dairy', 'yogurt', 'Sour cream and cottage cheese'],
    ['milk', /молоко/, 'dairy', 'milk', 'Milk'],
    ['olive-oil', /масло оливк|оливковое масло|zaytun yog/, 'oil', 'oil', 'Olive oil'],
    ['oil', /масло подсолн|масло раст|kungaboqar/, 'oil', 'oil', 'Cooking oil'],
    ['chips', /картофельн[а-я]* (?:чипс|стикс|солом)|кукурузн[а-я]* чипс|чипсы|chips/, 'snacks', 'chips', 'Crisps'],
    ['crackers', /крекер|kreker/, 'biscuits', 'biscuit', 'Crackers'],
    ['gum', /жевательн|saqich/, 'sweets', 'sweets', 'Chewing gum'],
    ['marmalade', /мармелад|marmelad/, 'sweets', 'sweets', 'Jelly sweets'],
    ['puffs', /паффс|хлебцы/, 'snacks', 'chips', 'Puffs and crispbread'],
    ['pastry', /круассан|кекс/, 'biscuits', 'biscuit', 'Pastries'],
    ['biscuits', /печень[ея]|печенье|сушки|бублик|баранк|пряник|десерт ülker|pechen|вафл|бисквит|яшкино|two bite/, 'biscuits', 'biscuit', 'Biscuits and wafers'],
    ['chocolate', /шоколад|шок\.|шок |плитк|ritter|lindt|lind |merci|alpen gold/, 'sweets', 'chocolate', 'Chocolate'],
    ['sweets', /сумалак|суфле|kinder (?:happy|bueno|maxi|choco|шок)|зефир|пастила|халва|щербет|козинак|чурчхел|рахат-лукум|конфет|конф\.|под\.?\s?конф|под\.кон\.|под\.набор|подарочн[а-я.]* (?:конф|наб)|новогодний подарок|kinder surpri|паста ореховая|ирис|батончик|toffee|albeni/, 'sweets', 'sweets', 'Sweets'],
    ['cocoa', /какао|kakao/, 'coffee', 'coffee', 'Cocoa'],
    ['mayonnaise', /майонез|mayonez|прован(?:с|\.)|с переп[^ ]* ?яйц/, 'sauces', 'sauce', 'Mayonnaise'],
    ['ketchup', /кетчуп|томатная паста|tomat pasta/, 'sauces', 'sauce', 'Ketchup and tomato paste'],
    ['sauce', /соус|паста васаби|паста из|бальзамическ|песто|горчиц|аджика|sous/, 'sauces', 'sauce', 'Sauces'],
    ['stock', /бульон|основа для супа|суп-пюре|(?<![а-яё])суп(?![а-яё])/, 'sauces', 'sauce', 'Stock cubes'],
    ['pickles', /маринов|(?<![а-яё])марин[. ]|корниш|ассорти черри|соленья|огурцы солен|соленные помид|tuzlama|bodring|pomidor 365/, 'canned', 'jar', 'Pickles'],
    ['canned', /перец[^,|]*(?:печ[её]н|жарен)|горошек|лечо|патиссон|огурчики|ассорти овощн|закусочка|закуска|спаржа|поджарка|початки|компот из|томаты (?:в |чищен|резан|сушен|сушён|целые|passata|черри mutti)|фасоль|кукуруза(?! св)|нухат|горбуша нат|ананасы|ананас[а-я]* (?:резан|в сироп)|оливки|маслин|zaytun|консерв|кукуруза[^,|]*ж\/б/, 'canned', 'jar', 'Canned food'],
    ['porridge', /каша|хлопья|готовый завтрак|nonushta/, 'cereal', 'cereal', 'Porridge and cereal'],
    ['buckwheat', /гречн|grechixa|grechka/, 'grains', 'buckwheat', 'Buckwheat'],
    ['rice', /рис |рис$|guruch/, 'grains', 'rice', 'Rice'],
    ['semolina', /манная|manna/, 'grains', 'buckwheat', 'Semolina'],
    ['flour', /мука|bug.doy uni/, 'flour', 'flour', 'Flour'],
    ['pasta', /макарон|спагетти|makaron/, 'pasta', 'pasta', 'Pasta'],
    ['coffee', /кофе|капучино|капсулы|nescafe|jacobs|carte noire|qahva/, 'coffee', 'coffee', 'Coffee'],
    ['tea', /чай|choy/, 'tea', 'tea', 'Tea'],
    ['water', /вода|borjomi|suv/, 'water', 'water', 'Water'],
    ['juice', /сок(?![а-я])|нектар|морс(?![а-я])|компот|sharbat|nektar/, 'juice', 'juice', 'Juice and nectar'],
    ['soft-drink', /коктейль moxito|лимонад|напиток|энергетич|ichimlik|limonad/, 'soft-drinks', 'soda', 'Soft drinks'],
    ['fruit', /киви(?![а-я])|kivi(?![a-z])|яблок|апельсин|банан|груш|виноград|мандарин|лимон|лайм|авокадо|кокос|маракуй|помело|грейпфрут|ананас|абрикос|персик|черешн|вишн|слив[аы](?![а-я])|гранат|хурма|инжир|малин|клубник|голубик|ежевик|черник|смородин|мангостан|манго(?![а-я])|дын[яи]|арбуз|дракон фрукт|olma|apelsin|avokado|pomelo/, 'fruits', 'apple', 'Fruit'],
    ['vegetable', /свекл|картоф|морков|лук(?![а-я])|капуст|помидор|томаты|огурц|редис|редьк|баклажан|кабач|перец болг|перец слад|чеснок|имбирь|тыква(?![а-я])|зелень|укроп|петрушк|салат лист|шпинат|кукуруза св|lavlagi/, 'vegetables', 'vegetable', 'Vegetables']
  ];
  const STRONG = new Set(['nappies', 'formula', 'baby-food', 'wipes', 'pet-food', 'condensed-milk', 'pickles', 'iced-tea', 'plant-milk', 'milkshake', 'sweetener', 'dishwasher']);
  P.TYPES = TYPES.map(([k, , cat, fam, en]) => ({ k, cat, fam, en }));
  // The product noun usually comes first in Russian retail titles ("Чипсы … со вкусом сыра" are crisps, not cheese),
  // so the earliest match wins; a few unambiguous signals (baby brands, "маринованные", condensed milk) override position.
  P.typeOf = function (ru, uz) {
    const s = (' ' + String(ru || '') + ' | ' + String(uz || '') + ' ').toLowerCase().replace(/_/g, ' ').replace(/ё/g, 'е');
    let best = null;
    for (let i = 0; i < TYPES.length; i++) {
      const [k, re, cat, fam, en, force] = TYPES[i];
      const m = re.exec(s); if (!m) continue;
      const strong = force || STRONG.has(k), pos = strong ? -1 : m.index;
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
    if (!v || (!v.from && !v.until)) return 'none';
    if (v.from && today < P.dayStart(v.from)) return 'upcoming';
    if (v.until && today > P.dayStart(v.until)) return 'expired'; // valid through the whole last day; never extended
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
      sizeChecked: (typeof window !== 'undefined' && window.NARX_SIZES || {})['kz-' + id] || null,
      typeFlag, param, price: per100 && actual > 0 ? actual * 10 : actual, old: per100 && old > 0 ? old * 10 : old, stated: tag, mechanic: label && meta.mechanics[label] ? label : null, setPrice,
      mechanicTag: label || null, badge: label && meta.badges && meta.badges[label] ? label : null, perUnit,
      validity: range ? Object.assign(range, { basis: 'item' }) : { from: meta.validFrom, until: meta.validUntil, basis: 'issue' },
      image: img ? meta.imageBase + img : null, sourceUrl: meta.url, sourceType: 'official_catalogue',
      observedAt: meta.collectedAt, region: meta.region,
      conditions: ['limited_qty'].concat(go ? ['go_only'] : ['not_mahalla'], per100 ? ['per100g'] : []), loyalty: 'none_stated',
      raw: row
    };
  };
  // Korzinka's two everyday lists for Tashkent: ordinary shelf prices the chain keeps low for months ("Отвечаем за низкие цены!" with its price
  // guarantee and "Ежедневные покупки по ценам ещё ниже!"). Rows: [id, ru, uz, list, section, price, old, 'w'|'p', per unit, weight, photo].
  // Some goods of the lists carry a discount too; the page does not say when it ends.
  P.fromKorzinkaDay = function (row, meta) {
    const [id, ru, uz, li, sec, actual, old, typeFlag, perUnit, param, img] = row, list = meta.lists[li];
    const per100 = typeFlag === 'w' && /^100\s*(г|гр|g)\.?$/i.test(String(perUnit || '').trim());
    return {
      src: 'korzinka', srcId: 'd' + id, retailer: 'korzinka', store: 'kz-day',
      titleRu: ru, titleUz: uz === 0 ? ru : uz, section: sec, typeFlag, param: param || null,
      typeText: (typeof window !== 'undefined' && window.NARX_NAMES_RU || {})['kz-d' + id] || null, // the stock-list title is abbreviated; the clean name tells the section
      price: per100 ? actual * 10 : actual, old: old ? (per100 ? old * 10 : old) : null, stated: null, mechanic: null, perUnit: perUnit || null,
      validity: old ? { from: null, until: null, basis: 'not_published' } : { from: null, until: null, basis: 'regular' },
      image: img ? meta.imageBase + img : null, sourceUrl: list.url, sourceType: 'official_catalogue',
      observedAt: meta.collectedAt, region: meta.region, conditions: (list.limited ? ['limited_qty'] : []).concat(per100 ? ['per100g'] : []), loyalty: 'none_stated',
      raw: row
    };
  };
  P.fromBaraka = function (row, meta) {
    const [id, ru, uz, regular, price, , img, issue] = row, is = meta.issues && meta.issues[issue || 0]; // the chain gives the dates of the whole booklet
    return {
      src: 'baraka', srcId: String(id), srcRef: String(id), retailer: 'baraka', store: 'bk-net',
      titleRu: ru, titleUz: uz === 0 ? ru : uz, section: null, typeFlag: null, param: null,
      price, old: regular, stated: null, mechanic: null,
      validity: is ? { from: is.from, until: is.until, basis: 'issue' } : { from: null, until: null, basis: 'not_published' },
      image: img ? meta.imageBase + img : null, sourceUrl: meta.url, sourceType: 'official_online',
      observedAt: is && is.collectedAt || meta.collectedAt, observedDateOnly: false, region: meta.region, conditions: [], loyalty: 'none_stated', barcode: null,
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

  // Magnit (magnit.uz): ordinary shelf prices of one shop, Magnit Tashkent City, plus its offers. The site says that prices in the other
  // Magnit shops can differ, so every price carries that condition. Rows: [id, ru, uz, en, price, old, until, per kg, barcode].
  P.fromMagnit = function (row, meta) {
    const [id, ru, uz, en, price, old, until, kg, gtin] = row;
    return {
      src: 'magnit', srcId: String(id).slice(0, 8), srcRef: id, ownId: true, retailer: 'magnit', store: 'mg-tc',
      titleRu: ru, titleUz: uz || ru, titleEn: en || null, section: null, typeFlag: kg ? 'w' : null, param: null,
      price, old: old || null, stated: null, mechanic: null,
      validity: until ? { from: null, until, basis: 'item' } : { from: null, until: null, basis: 'regular' },
      image: null, sourceUrl: meta.productBase + id, sourceType: 'official_online',
      observedAt: meta.collectedAt, observedDateOnly: false, region: meta.region, conditions: ['branch_tc'], loyalty: 'none_stated', barcode: gtin || null,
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
  // A source with its own id for every product (Magnit) is never merged by name: two packs with one name stay two products.
  P.sameItemKey = (c, x) => c.ownId ? [P.group(c.retailer), '#' + c.srcId].join('|') : [P.group(c.retailer), P.norm(c.titleUz || c.titleRu), sizeKey(x.size.size)].join('|');
  // every name the retailer uses for the item (Uzbek internal name and Russian name) identifies it within that retailer
  P.itemKeys = (c, x) => c.ownId ? [P.sameItemKey(c, x)] : Array.from(new Set([c.titleUz, c.titleRu].filter(Boolean).map(n => [P.group(c.retailer), P.norm(n), sizeKey(x.size.size)].join('|'))));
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
    const prodByItem = new Map(), prodByExact = new Map(), products = new Map(), linkPid = new Map();
    const seenChannel = new Map();
    const existingPids = new Set(); existing.bySrc.forEach(v => existingPids.add(v.pid)); existing.byItem.forEach(v => existingPids.add(v)); existing.byKey.forEach(v => existingPids.add(v.pid));
    let n = 0;
    for (const c of cands) {
      n++;
      let x;
      try {
        const size = P.resolveSize(c), brand = P.brandOf(c.titleRu, c.titleUz) || (c.brandGiven ? String(c.brandGiven).trim() : null), type = c.typeText ? P.typeOf(c.typeText, '') : P.typeOf(c.titleRu, c.titleUz);
        const promo = c.old > 0 && c.price > 0 && c.old > c.price, z = size.size;
        // "12 × 250 г" of coffee, tea or pet food in a chain's title is the shipping case: the price is for one pack
        if (z && z.count >= 5 && z.each >= 50 && z.unit === 'g' && !/bundle/.test(z.kind) && type && /^(coffee|tea|pet-food)$/.test(type.type)) { size.size = { qty: z.each, unit: 'g', kind: 'single' }; size.notes = (size.notes || []).concat('case_pack'); }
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
      // the same product in different chains, checked by a person (names, sizes and pack photos compared): data-src/matches-*.json
      const link = opt.linked && opt.linked.get(c.src + '|' + c.srcId);
      const viaLink = !pid && link != null && linkPid.has(link);
      if (viaLink) pid = linkPid.get(link);
      if (!pid) for (const k of iks) { pid = prodByItem.get(k) || existing.byItem.get(k) || null; if (pid) break; }
      let how = pid ? (known ? 'source_id' : viaLink ? 'reviewed_match' : 'retailer_item_name') : null;
      // across retailers only: identical brand + size + every descriptive word, and at least two such words
      if (!pid && ek && ek.split('|')[2].split(' ').length >= 2) {
        const hit = prodByExact.get(ek) || existing.byKey.get(ek);
        if (hit && !hit.groups.has(grp)) { pid = hit.pid; how = 'brand_size_variant'; }
      }
      const wasKnown = !!known || (!!pid && existingPids.has(pid));
      if (!pid) pid = (c.src === 'makro' ? 'mk-' : c.src === 'korzinka' ? 'kz-' : c.src === 'baraka' ? 'bk-' : c.src === 'magnit' ? 'mg-' : String(c.src).slice(0, 2) + '-') + String(c.srcId).replace(/[^a-z0-9-]/gi, '');
      if (!products.has(pid)) products.set(pid, { id: pid, srcs: [], items: [], groups: new Set() });
      if (link != null && !linkPid.has(link)) linkPid.set(link, pid);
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
