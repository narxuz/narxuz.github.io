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
    ui_note: ['Can’t place orders. Real prices: Korzinka, Makro, Baraka Market and Magnit, checked 22 Dec 2026.', 'Не оформляет заказы. Реальные цены: Korzinka, Makro, Baraka Market и Magnit, проверены 22 дек 2026.', 'Buyurtma bermaydi. Haqiqiy narxlar: Korzinka, Makro, Baraka Market va Magnit, 22 dek 2026 da tekshirilgan.'],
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
