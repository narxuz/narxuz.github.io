/* js/i18n.js */
/* NARX localisation. Each key: [English, Russian, Uzbek (Latin)].
   {name} placeholders are filled by NARX.t(key, vars). Plural words use "one|other" (EN) and "one|few|many" (RU). */
(function () {
  const T = {
    /* navigation & chrome */
    'nav.home': ['Home', 'Главная', 'Bosh sahifa'], 'nav.search': ['Search', 'Поиск', 'Qidiruv'], 'nav.compare': ['Compare prices', 'Сравнить цены', 'Narxlarni solishtirish'],
    'nav.categories': ['Categories', 'Категории', 'Toifalar'], 'nav.basket': ['Smart Basket', 'Умная корзина', 'Aqlli savat'], 'nav.basketShort': ['Basket', 'Корзина', 'Savat'],
    'nav.insights': ['Market Insights', 'Аналитика рынка', 'Bozor tahlili'], 'nav.insightsShort': ['Insights', 'Аналитика', 'Tahlil'], 'nav.business': ['For Businesses', 'Для бизнеса', 'Biznes uchun'],
    'nav.about': ['About', 'О NARX', 'NARX haqida'], 'nav.stores': ['Stores', 'Магазины', 'Do‘konlar'], 'nav.admin': ['Admin (demo)', 'Админ (демо)', 'Admin (demo)'],
    'nav.more': ['More', 'Ещё', 'Yana'], 'nav.menu': ['Menu', 'Меню', 'Menyu'], 'nav.close': ['Close', 'Закрыть', 'Yopish'], 'nav.account': ['Account', 'Аккаунт', 'Hisob'],
    'hdr.area': ['Area', 'Район', 'Tuman'], 'hdr.allCity': ['All Tashkent', 'Весь Ташкент', 'Butun Toshkent'], 'hdr.lang': ['Language', 'Язык', 'Til'],
    'hdr.searchPh': ['Search products…', 'Поиск товаров…', 'Mahsulot qidirish…'], 'hdr.skip': ['Skip to content', 'Перейти к содержимому', 'Asosiy qismga o‘tish'],
    'hdr.openMenu': ['Open menu', 'Открыть меню', 'Menyuni ochish'], 'hdr.chooseArea': ['Choose area', 'Выбрать район', 'Tumanni tanlash'],
    'demo.banner': ['Demo build: all prices, stores and brands are illustrative sample data, not real observations.', 'Демо-версия: все цены, магазины и бренды — условные примеры, а не реальные наблюдения.', 'Demo versiya: barcha narxlar, do‘konlar va brendlar shartli namunalar, haqiqiy kuzatuvlar emas.'],
    'demo.tag': ['Illustrative demo data', 'Условные демо-данные', 'Shartli demo ma’lumotlar'], 'demo.short': ['Demo', 'Демо', 'Demo'],
    'loading': ['Loading NARX…', 'Загрузка NARX…', 'NARX yuklanmoqda…'],
    'notice': ['Prices are based on available observations and may change. Please confirm the price and availability with the retailer before purchasing.', 'Цены основаны на доступных наблюдениях и могут меняться. Уточняйте цену и наличие у продавца перед покупкой.', 'Narxlar mavjud kuzatuvlarga asoslangan va o‘zgarishi mumkin. Xariddan oldin narx va mavjudlikni sotuvchidan aniqlang.'],
    'cur': ['UZS', 'сум', 'so‘m'],

    /* intro */

    /* plural words */
    'w.store': ['store|stores', 'магазин|магазина|магазинов', 'do‘kon'], 'w.product': ['product|products', 'товар|товара|товаров', 'mahsulot'],
    'w.item': ['item|items', 'товар|товара|товаров', 'mahsulot'], 'w.obs': ['observation|observations', 'наблюдение|наблюдения|наблюдений', 'kuzatuv'],
    'w.offer': ['offer|offers', 'предложение|предложения|предложений', 'taklif'], 'w.unit': ['unit|units', 'единица|единицы|единиц', 'dona'],
    'w.district': ['district|districts', 'район|района|районов', 'tuman'], 'w.location': ['location|locations', 'точка|точки|точек', 'manzil'],

    /* time & units */
    'tm.now': ['just now', 'только что', 'hozirgina'], 'tm.min': ['{n} min ago', '{n} мин назад', '{n} daqiqa oldin'], 'tm.today': ['today, {t}', 'сегодня, {t}', 'bugun, {t}'],
    'tm.yday': ['yesterday, {t}', 'вчера, {t}', 'kecha, {t}'], 'tm.days': ['{n} days ago', '{n} дн. назад', '{n} kun oldin'],
    'u.kg': ['kg', 'кг', 'kg'], 'u.g': ['g', 'г', 'g'], 'u.L': ['L', 'л', 'l'], 'u.ml': ['ml', 'мл', 'ml'], 'u.pcs': ['pcs', 'шт.', 'dona'], 'u.piece': ['piece', 'шт.', 'dona'],
    'u.10eggs': ['10 eggs', '10 яиц', '10 ta tuxum'], 'u.roll': ['roll', 'рулон', 'rulon'],

    /* store types */
    'ty.chain': ['Supermarket chain', 'Сеть супермаркетов', 'Supermarketlar tarmog‘i'], 'ty.independent': ['Minimarket / independent', 'Минимаркет / независимый', 'Minimarket / mustaqil do‘kon'], 'ty.bazaar': ['Bazaar', 'Базар', 'Bozor'],
    'tys.chain': ['Supermarket chains', 'Сети супермаркетов', 'Supermarket tarmoqlari'], 'tys.independent': ['Minimarkets and independents', 'Минимаркеты и независимые', 'Minimarketlar va mustaqil do‘konlar'], 'tys.bazaar': ['Bazaars', 'Базары', 'Bozorlar'],
    'br.branch': ['{d} branch', 'филиал {d}', '{d} filiali'], 'br.main': ['Main shop', 'Основной магазин', 'Asosiy do‘kon'], 'br.row': ['Vendor row', 'Торговый ряд', 'Savdo rastasi'],

    /* statuses & provenance */
    's.verified': ['Verified', 'Проверено', 'Tasdiqlangan'], 's.retailer': ['Retailer-listed', 'Цена продавца', 'Sotuvchi narxi'], 's.community': ['Community reported', 'От покупателей', 'Xaridorlardan'],
    's.estimated': ['Estimated', 'Оценка', 'Taxminiy'], 's.collector': ['Collected by NARX', 'Собрано NARX', 'NARX yig‘gan'], 's.official': ['Official feed', 'Официальные данные', 'Rasmiy ma’lumot'],
    's.csv': ['CSV import', 'Импорт CSV', 'CSV import'], 's.admin': ['Admin entry', 'Внесено админом', 'Admin kiritgan'], 's.unverified': ['Unverified', 'Не проверено', 'Tasdiqlanmagan'],
    's.demo': ['Demo data', 'Демо-данные', 'Demo ma’lumot'], 's.outdated': ['Outdated', 'Устарело', 'Eskirgan'], 's.aging': ['Check soon', 'Скоро проверить', 'Tez orada tekshirish'],
    's.promo': ['Promo · {p}% below median', 'Акция · на {p}% ниже медианы', 'Aksiya · medianadan {p}% past'], 's.yourArea': ['Your area', 'Ваш район', 'Sizning tumaningiz'],
    's.notChecked': ['Not checked recently — may have changed', 'Давно не проверялась — могла измениться', 'Uzoq vaqt tekshirilmagan — o‘zgargan bo‘lishi mumkin'],
    's.observed': ['Observed {t}', 'Наблюдение: {t}', 'Kuzatilgan: {t}'],
    'bz.range': ['Range {a}–{b} · 30 days', 'Диапазон {a}–{b} · 30 дней', 'Oraliq {a}–{b} · 30 kun'],
    'bz.bargain': ['Bazaar price — bargaining may be possible', 'Цена на базаре — возможен торг', 'Bozor narxi — savdolashish mumkin'],
    'bz.estNote': ['Estimated = a collector’s record of the typical asking price, not a printed price tag.', 'Оценка — типичная цена, записанная сборщиком данных, а не напечатанный ценник.', 'Taxminiy — ma’lumot yig‘uvchi qayd etgan odatiy narx, bosma narx yorlig‘i emas.'],

    /* shared components */
    'c.compare': ['Compare prices', 'Сравнить цены', 'Narxlarni solishtirish'], 'c.add': ['Add to basket', 'В корзину', 'Savatga qo‘shish'], 'c.addShort': ['Add', 'Добавить', 'Qo‘shish'],
    'c.added': ['Added to “{b}”', 'Добавлено в «{b}»', '«{b}» ro‘yxatiga qo‘shildi'], 'c.removed': ['Removed {x}', 'Удалено: {x}', 'Olib tashlandi: {x}'],
    'c.lowest': ['Lowest', 'Мин.', 'Eng past'], 'c.lowestListed': ['Lowest listed', 'Минимальная', 'Eng past narx'], 'c.highest': ['Highest listed', 'Максимальная', 'Eng yuqori narx'],
    'c.average': ['Average', 'Средняя', 'O‘rtacha'], 'c.diff': ['Price difference', 'Разница в цене', 'Narx farqi'], 'c.updated': ['Updated {t}', 'Обновлено {t}', 'Yangilangan: {t}'],
    'c.noRecent': ['No recent price', 'Нет свежей цены', 'Yangi narx yo‘q'], 'c.outdatedN': ['{n} outdated observation(s) not counted', 'Устаревших (не учтены): {n}', 'Eskirgan (hisobga olinmagan): {n}'],
    'c.storesCompared': ['{n} compared', 'в сравнении: {n}', '{n} solishtirildi'], 'c.report': ['Report a price', 'Сообщить цену', 'Narx haqida xabar berish'], 'c.reportShort': ['Report', 'Сообщить', 'Xabar'],
    'c.store': ['Store', 'Магазин', 'Do‘kon'], 'c.price': ['Price', 'Цена', 'Narx'], 'c.unitPrice': ['Unit price', 'Цена за единицу', 'Birlik narxi'], 'c.district': ['District', 'Район', 'Tuman'],
    'c.updatedCol': ['Updated', 'Обновлено', 'Yangilangan'], 'c.statusSource': ['Status and source', 'Статус и источник', 'Holat va manba'], 'c.noResults': ['No products found', 'Ничего не найдено', 'Hech narsa topilmadi'],
    'c.popular': ['Popular searches', 'Популярные запросы', 'Ommabop so‘rovlar'], 'c.recent': ['Recent searches', 'Недавние запросы', 'So‘nggi so‘rovlar'], 'c.unbranded': ['Unbranded', 'Без бренда', 'Brendsiz'],
    'c.cancel': ['Cancel', 'Отмена', 'Bekor qilish'], 'c.save': ['Save', 'Сохранить', 'Saqlash'], 'c.close': ['Close', 'Закрыть', 'Yopish'], 'c.confirm': ['Confirm', 'Подтвердить', 'Tasdiqlash'],
    'c.copied': ['Copied to clipboard', 'Скопировано', 'Nusxalandi'], 'c.copyManT': ['Copy manually', 'Скопируйте вручную', 'Qo‘lda nusxalang'],
    'c.copyManD': ['Your browser blocked clipboard access. Select the text below and copy it.', 'Браузер запретил доступ к буферу обмена. Выделите текст ниже и скопируйте его.', 'Brauzer buferga kirishni taqiqladi. Quyidagi matnni belgilab, nusxalang.'],
    'c.savedFile': ['Saved {f}', 'Сохранено: {f}', 'Saqlandi: {f}'], 'c.dlFallback': ['Download not available here — copied to clipboard instead', 'Скачивание недоступно — данные скопированы в буфер', 'Yuklab olish imkoni yo‘q — buferga nusxalandi'],
    'c.storageFull': ['Saved for this session only — browser storage is full', 'Сохранено только на этот сеанс — хранилище браузера заполнено', 'Faqat shu seans uchun saqlandi — brauzer xotirasi to‘la'],

    /* search */
    'search.ph': ['Try milk, rice, guruch or молоко…', 'Например: молоко, рис, guruch…', 'Masalan: sut, guruch, молоко…'], 'search.btn': ['Search', 'Найти', 'Izlash'],
    'search.label': ['Search products', 'Поиск товаров', 'Mahsulot qidirish'],
    'search.enter': ['Press Enter to see all results for “{q}”', 'Нажмите Enter, чтобы увидеть все результаты по «{q}»', '«{q}» bo‘yicha barcha natijalar uchun Enter bosing'],
    'search.try': ['try “{q}”', 'попробуйте «{q}»', '«{q}» deb ko‘ring'], 'search.cat': ['Category · {c}', 'Категория · {c}', 'Toifa · {c}'], 'search.from': ['from', 'от', 'dan'],
    'search.noPrice': ['no recent price', 'нет свежей цены', 'yangi narx yo‘q'],
    'search.q.milk': ['milk', 'молоко', 'sut'], 'search.q.rice': ['rice', 'рис', 'guruch'], 'search.q.eggs': ['eggs', 'яйца', 'tuxum'], 'search.q.oil': ['cooking oil', 'масло', 'yog‘'],
    'search.q.sugar': ['sugar', 'сахар', 'shakar'], 'search.q.potatoes': ['potatoes', 'картофель', 'kartoshka'], 'search.q.flour': ['flour', 'мука', 'un'], 'search.q.bread': ['bread', 'хлеб', 'non'],

    /* home */
    'hero.title': ['Know the Price. Choose Smarter.', 'Знайте цену. Покупайте выгоднее.', 'Narxni biling. Oqilona xarid qiling.'],
    'hero.sub': ['Compare grocery prices across supermarkets, minimarkets, and traditional bazaars in Uzbekistan.', 'Сравнивайте цены на продукты в супермаркетах, минимаркетах и на традиционных базарах Узбекистана.', 'O‘zbekistondagi supermarketlar, minimarketlar va an’anaviy bozorlardagi oziq-ovqat narxlarini solishtiring.'],
    'hero.explore': ['Explore prices', 'Смотреть цены', 'Narxlarni ko‘rish'],
    'ladder.kicker': ['Live comparison · per kilogram', 'Сравнение · за килограмм', 'Solishtirish · har kilogramm'], 'ladder.title': ['Devzira rice across Tashkent stores', 'Рис девзира в магазинах Ташкента', 'Toshkent do‘konlarida devzira guruch'],
    'ladder.shelf': ['{pack} · shelf {p}', '{pack} · на полке {p}', '{pack} · peshtaxtada {p}'],
    'ladder.cap': ['The {a} pack at {pa} looks cheaper than {b} at {pb} — per kilogram it costs {d} more.', 'Пачка {a} за {pa} выглядит дешевле, чем {b} за {pb}, но килограмм в ней дороже на {d}.', '{pa} turadigan {a} qadoq {pb} turadigan {b} dan arzon ko‘rinadi, lekin kilogrammi {d} qimmatroq.'],
    'home.popular': ['Popular products', 'Популярные товары', 'Ommabop mahsulotlar'], 'home.popularSub': ['Everyday essentials, compared across stores.', 'Повседневные товары в сравнении по магазинам.', 'Kundalik mahsulotlar do‘konlar kesimida.'],
    'home.prev': ['Previous', 'Назад', 'Oldingi'], 'home.next': ['Next', 'Вперёд', 'Keyingi'],
    'home.today': ['Prices recorded today', 'Цены, записанные сегодня', 'Bugun qayd etilgan narxlar'],
    'home.todaySub': ['{n} observations recorded since midnight, newest first.', 'С полуночи записано наблюдений: {n}. Сначала новые.', 'Yarim tundan beri {n} ta kuzatuv qayd etildi, avval yangilari.'],
    'home.todayNone': ['No prices have been recorded yet today. The latest observations are shown instead.', 'Сегодня цены ещё не записывались. Показаны последние наблюдения.', 'Bugun hali narx qayd etilmagan. So‘nggi kuzatuvlar ko‘rsatilgan.'],
    'home.seeAll': ['See all products', 'Все товары', 'Barcha mahsulotlar'],
    'home.gaps': ['Biggest price differences', 'Самые большие разницы в цене', 'Eng katta narx farqlari'],
    'home.gapsSub': ['Same product, same pack — lowest and highest current price across stores.', 'Один и тот же товар и упаковка — минимальная и максимальная текущая цена.', 'Bir xil mahsulot va qadoq — do‘konlardagi eng past va eng yuqori joriy narx.'],
    'home.gapMore': ['+{p}% at the dearest store', 'в самом дорогом магазине +{p}%', 'eng qimmat do‘konda +{p}%'],
    'home.stores': ['Supermarkets, minimarkets and bazaars', 'Супермаркеты, минимаркеты и базары', 'Supermarketlar, minimarketlar va bozorlar'],
    'home.storesSub': ['Every kind of seller on equal terms. Retailer names in this demo are fictional placeholders.', 'Все продавцы на равных условиях. Названия магазинов в демо-версии вымышленные.', 'Barcha sotuvchilar teng sharoitda. Demo versiyada do‘kon nomlari o‘ylab topilgan.'],
    'home.storeStats': ['{l} · {p} products tracked', '{l} · отслеживается товаров: {p}', '{l} · {p} ta mahsulot kuzatiladi'],
    'home.basketT': ['Cost your whole basket, not just one item', 'Считайте всю корзину, а не один товар', 'Bitta mahsulot emas, butun savatni hisoblang'],
    'home.basketD': ['Smart Basket totals your list at every store, flags missing items and tells you whether a second shop is worth the trip.', '«Умная корзина» считает итог по каждому магазину, отмечает отсутствующие товары и подсказывает, стоит ли ехать во второй магазин.', 'Aqlli savat ro‘yxatingizni har bir do‘konda hisoblaydi, yo‘q mahsulotlarni belgilaydi va ikkinchi do‘konga borishga arziydimi — ko‘rsatadi.'],
    'home.basketCta': ['Open Smart Basket', 'Открыть корзину', 'Aqlli savatni ochish'], 'home.exBasket': ['Example basket · {n} items', 'Пример корзины · товаров: {n}', 'Namuna savat · {n} ta mahsulot'],
    'home.completeStores': ['{n} of {m} stores stock every item', 'Все товары есть в {n} из {m} магазинов', '{m} ta do‘kondan {n} tasida barcha mahsulot bor'],
    'home.insD': ['Price trends, store-type comparisons and the categories where shopping around pays off — every figure shows how many observations it rests on.', 'Динамика цен, сравнение типов магазинов и категории, где сравнивать выгоднее всего, — у каждой цифры указано число наблюдений.', 'Narx dinamikasi, do‘kon turlarini solishtirish va solishtirish eng foydali toifalar — har bir raqam nechta kuzatuvga asoslangani ko‘rsatiladi.'],
    'home.insCta': ['Explore Market Insights', 'Открыть аналитику', 'Tahlilni ochish'], 'home.insSpark': ['Devzira rice 1 kg · median price, 12 months · {n} observations', 'Рис девзира 1 кг · медианная цена за 12 месяцев · наблюдений: {n}', 'Devzira guruch 1 kg · 12 oylik median narx · {n} ta kuzatuv'],
    'home.insGap': ['Median price gap for the same product', 'Медианный разрыв цен на один и тот же товар', 'Bir xil mahsulot uchun median narx farqi'], 'home.insGapN': ['across {n} products with 3+ current offers', 'по {n} товарам с 3+ текущими предложениями', '3+ joriy taklifli {n} ta mahsulot bo‘yicha'],
    'home.coT': ['Built in Tashkent. Designed for all of Uzbekistan.', 'Создано в Ташкенте. Для всего Узбекистана.', 'Toshkentda yaratilgan. Butun O‘zbekiston uchun.'],
    'home.coD': ['NARX starts with Tashkent districts and is built to add more cities. The cities below are planned, not yet covered.', 'NARX начинает с районов Ташкента и готов к расширению. Города ниже — в планах, пока не охвачены.', 'NARX Toshkent tumanlaridan boshlanadi va boshqa shaharlarga kengayishga tayyor. Quyidagi shaharlar rejada, hali qamrab olinmagan.'],
    'home.coNow': ['Now: Tashkent', 'Сейчас: Ташкент', 'Hozir: Toshkent'], 'home.coPlanned': ['Planned', 'В планах', 'Rejada'],
    'biz.title': ['Making the Retail Market More Transparent', 'Делаем розничный рынок прозрачнее', 'Chakana bozorni shaffofroq qilamiz'],
    'biz.sub': ['NARX helps businesses improve their market visibility and gain a clearer understanding of retail pricing.', 'NARX помогает бизнесу быть заметнее и лучше понимать розничные цены.', 'NARX bizneslarga ko‘rinuvchanlikni oshirish va chakana narxlarni yaxshiroq tushunishga yordam beradi.'],
    'biz.cta': ['Explore business solutions', 'Решения для бизнеса', 'Biznes yechimlari'],
    'biz.preview': ['Market position — preview', 'Позиция на рынке — пример', 'Bozordagi o‘rin — namuna'], 'biz.previewNote': ['How Neighbourhood Store D (a fictional demo retailer) compares with the market median.', 'Как «Магазин у дома D» (вымышленный демо-продавец) соотносится с медианой рынка.', '«D mahalla do‘koni» (o‘ylab topilgan demo sotuvchi) bozor medianasiga nisbatan.'],
    'biz.vsMed': ['{p} vs median', '{p} к медиане', 'medianaga nisbatan {p}'],
    'final.title': ['Better Information. Better Decisions.', 'Лучше информация — лучше решения.', 'Yaxshi ma’lumot — yaxshi qaror.'], 'final.cta': ['Start exploring NARX', 'Начать с NARX', 'NARX bilan boshlash'],

    /* compare page */
    'cp.title': ['Compare prices', 'Сравнить цены', 'Narxlarni solishtirish'], 'cp.results': ['Results for “{q}”', 'Результаты по запросу «{q}»', '«{q}» bo‘yicha natijalar'],
    'cp.inDistrict': ['prices from stores in {d}', 'цены магазинов района {d}', '{d} tumanidagi do‘kon narxlari'], 'cp.allCity': ['all Tashkent', 'весь Ташкент', 'butun Toshkent'],
    'cp.showAll': ['Show all Tashkent', 'Показать весь Ташкент', 'Butun Toshkentni ko‘rsatish'], 'cp.cat': ['Category', 'Категория', 'Toifa'], 'cp.allCats': ['All categories', 'Все категории', 'Barcha toifalar'],
    'cp.allOf': ['{c} — all', '{c} — все', '{c} — barchasi'], 'cp.type': ['Store type', 'Тип магазина', 'Do‘kon turi'], 'cp.allTypes': ['All store types', 'Все типы', 'Barcha turlar'],
    'cp.sort': ['Sort by', 'Сортировка', 'Saralash'], 'cp.rel': ['Relevance', 'По релевантности', 'Moslik bo‘yicha'], 'cp.byCat': ['Category', 'По категории', 'Toifa bo‘yicha'],
    'cp.sUnit': ['Lowest unit price', 'Цена за единицу', 'Birlik narxi'], 'cp.sPrice': ['Lowest total price', 'Самая низкая цена', 'Eng past narx'], 'cp.sOffers': ['Most stores', 'Больше магазинов', 'Ko‘proq do‘kon'],
    'cp.sRecent': ['Most recently updated', 'Недавно обновлённые', 'Yaqinda yangilangan'], 'cp.avail': ['Availability', 'Наличие', 'Mavjudlik'], 'cp.availAll': ['Show all products', 'Все товары', 'Barcha mahsulotlar'],
    'cp.availFresh': ['Only with recent prices', 'Только со свежими ценами', 'Faqat yangi narxlilar'], 'cp.matchCats': ['Matching categories:', 'Подходящие категории:', 'Mos toifalar:'],
    'cp.noneFor': ['No products match “{q}”', 'По запросу «{q}» ничего не найдено', '«{q}» bo‘yicha mahsulot topilmadi'], 'cp.dym': ['Did you mean', 'Возможно, вы искали', 'Balki siz izlagansiz'],
    'cp.tryHint': ['Try a simpler word, a brand, or a Russian or Uzbek name such as “молоко” or “sut”.', 'Попробуйте более простое слово, бренд или название на узбекском, например «sut» или «guruch».', 'Oddiyroq so‘z, brend yoki ruscha nomni sinab ko‘ring, masalan «молоко» yoki «рис».'],
    'cp.browseCats': ['Browse all categories', 'Все категории', 'Barcha toifalar'], 'cp.suggest': ['Suggest a missing product', 'Предложить товар', 'Mahsulot taklif qilish'], 'cp.clear': ['Clear search', 'Очистить', 'Tozalash'],
    'sg.title': ['Suggest a missing product', 'Предложить отсутствующий товар', 'Yo‘q mahsulotni taklif qilish'],
    'sg.intro': ['The NARX team reviews suggestions before adding products. In this demo the suggestion stays on your device.', 'Команда NARX проверяет предложения перед добавлением. В демо-версии предложение остаётся на вашем устройстве.', 'NARX jamoasi takliflarni ko‘rib chiqadi. Demo versiyada taklif qurilmangizda qoladi.'],
    'sg.name': ['Product name', 'Название товара', 'Mahsulot nomi'], 'sg.brand': ['Brand and pack size (optional)', 'Бренд и упаковка (необязательно)', 'Brend va qadoq (ixtiyoriy)'],
    'sg.send': ['Send suggestion', 'Отправить', 'Yuborish'], 'sg.ok': ['Thanks — saved on this device (demo)', 'Спасибо — сохранено на устройстве (демо)', 'Rahmat — qurilmada saqlandi (demo)'],

    /* categories */
    'ct.title': ['Categories', 'Категории', 'Toifalar'],
    'ct.intro': ['Browse {p} products in {c} categories. Inside each category, products are ranked by price per kilogram, litre or piece so different pack sizes compare fairly.', 'Товаров: {p}, категорий: {c}. Внутри категории товары упорядочены по цене за килограмм, литр или штуку, чтобы честно сравнивать разные упаковки.', '{c} ta toifada {p} ta mahsulot. Har bir toifada mahsulotlar kilogramm, litr yoki dona narxi bo‘yicha saralangan — turli qadoqlarni adolatli solishtirish uchun.'],
    'ct.tile': ['{p} products · {o} current offers', 'Товаров: {p} · предложений: {o}', '{p} ta mahsulot · {o} ta joriy taklif'],
    'ct.rankedIn': ['{n} products, ranked by lowest current price per unit in {d}.', 'Товаров: {n}. Упорядочены по минимальной цене за единицу в районе {d}.', '{n} ta mahsulot, {d} tumanidagi eng past birlik narxi bo‘yicha.'],
    'ct.rankedAll': ['{n} products, ranked by lowest current price per unit across Tashkent.', 'Товаров: {n}. Упорядочены по минимальной цене за единицу по всему Ташкенту.', '{n} ta mahsulot, butun Toshkent bo‘yicha eng past birlik narxiga ko‘ra.'],
    'ct.formula': ['Unit price = shelf price ÷ pack size, so an 800 g pack and a 1 kg pack can be compared directly.', 'Цена за единицу = цена на полке ÷ размер упаковки, поэтому пачки 800 г и 1 кг можно сравнивать напрямую.', 'Birlik narxi = peshtaxta narxi ÷ qadoq hajmi, shuning uchun 800 g va 1 kg qadoqlarni to‘g‘ridan-to‘g‘ri solishtirish mumkin.'],
    'ct.product': ['Product', 'Товар', 'Mahsulot'], 'ct.pack': ['Pack', 'Упаковка', 'Qadoq'], 'ct.lowPrice': ['Lowest price', 'Мин. цена', 'Eng past narx'], 'ct.lowUnit': ['Lowest unit price', 'Мин. цена за единицу', 'Eng past birlik narxi'],
    'ct.stores': ['Stores', 'Магазины', 'Do‘konlar'], 'ct.lowestPer': ['Lowest per {u}', 'Дешевле всего за {u}', '{u} uchun eng arzon'], 'ct.plusOld': ['+{n} outdated', '+{n} устар.', '+{n} eskirgan'],
    'ct.empty': ['No products in this category yet', 'В этой категории пока нет товаров', 'Bu toifada hozircha mahsulot yo‘q'], 'ct.emptyD': ['NARX is adding categories gradually.', 'NARX добавляет категории постепенно.', 'NARX toifalarni bosqichma-bosqich qo‘shmoqda.'],

    /* product page */
    'pp.brand': ['Brand', 'Бренд', 'Brend'], 'pp.category': ['Category', 'Категория', 'Toifa'], 'pp.package': ['Package', 'Упаковка', 'Qadoq'], 'pp.variant': ['Variant', 'Вариант', 'Turi'],
    'pp.barcode': ['Barcode', 'Штрихкод', 'Shtrix-kod'], 'pp.notRecorded': ['not recorded', 'не указан', 'ko‘rsatilmagan'],
    'pp.cheapest': ['Cheapest comparable offer', 'Самое выгодное предложение', 'Eng arzon taklif'], 'pp.at': ['at {s}', 'в магазине {s}', '{s} do‘konida'],
    'pp.avgN': ['across {n} current offers', 'по текущим предложениям: {n}', '{n} ta joriy taklif bo‘yicha'], 'pp.aboveLowest': ['{p}% above the cheapest', 'на {p}% дороже минимальной', 'eng arzonidan {p}% qimmat'],
    'pp.needMore': ['needs 3+ current offers', 'нужно 3+ предложений', '3+ joriy taklif kerak'], 'pp.currentOffers': ['Current offers', 'Текущие предложения', 'Joriy takliflar'],
    'pp.allFresh': ['all checked in the last 14 days', 'все проверены за 14 дней', 'barchasi so‘nggi 14 kunda tekshirilgan'], 'pp.lastUpdated': ['Last updated', 'Последнее обновление', 'So‘nggi yangilanish'],
    'pp.offersT': ['Prices at {n} stores', 'Цены в магазинах: {n}', 'Do‘konlardagi narxlar: {n}'], 'pp.sortTotal': ['Lowest total', 'Дешевле всего', 'Eng arzon'], 'pp.sortUnit': ['Lowest unit price', 'За единицу', 'Birlik narxi'],
    'pp.sortNear': ['Nearest ({d})', 'Рядом ({d})', 'Yaqin ({d})'], 'pp.sortDistrict': ['By district', 'По району', 'Tuman bo‘yicha'], 'pp.sortRecent': ['Most recent', 'Самые свежие', 'Eng yangi'],
    'pp.nearIn': ['Stores are grouped by district, with {d} first.', 'Магазины сгруппированы по районам, сначала — {d}.', 'Do‘konlar tuman bo‘yicha guruhlangan, avval — {d}.'],
    'pp.nearAll': ['Stores are grouped by district — choose your area in the header to put it first.', 'Магазины сгруппированы по районам — выберите свой район в шапке, чтобы он был первым.', 'Do‘konlar tuman bo‘yicha guruhlangan — tumaningizni yuqorida tanlang.'],
    'pp.noDist': ['Exact distances are not shown because store coordinates have not been verified yet.', 'Точные расстояния не показываются: координаты магазинов ещё не проверены.', 'Aniq masofalar ko‘rsatilmaydi: do‘kon koordinatalari hali tekshirilmagan.'],
    'pp.sources': ['Sources for this product: {s}. Lowest, highest and average use only offers observed in the last 14 days; older offers are greyed out and marked outdated.', 'Источники: {s}. Минимум, максимум и среднее считаются только по предложениям за последние 14 дней; более старые выделены серым и отмечены как устаревшие.', 'Manbalar: {s}. Eng past, eng yuqori va o‘rtacha narx faqat so‘nggi 14 kunlik takliflardan hisoblanadi; eskilari kulrang va eskirgan deb belgilangan.'],
    'pp.noPrices': ['No prices recorded yet', 'Цен пока нет', 'Hozircha narxlar yo‘q'], 'pp.beFirst': ['Be the first to report a price for this product.', 'Сообщите цену первым.', 'Bu mahsulot narxini birinchi bo‘lib xabar qiling.'],
    'pp.histT': ['Price history', 'История цен', 'Narxlar tarixi'], 'pp.histSub': ['Median shelf price across stores (line) and the range between lowest and highest (band).', 'Медианная цена по магазинам (линия) и диапазон от минимальной до максимальной (полоса).', 'Do‘konlar bo‘yicha median narx (chiziq) va eng past–eng yuqori oraliq (soha).'],
    'pp.p7': ['7 days', '7 дней', '7 kun'], 'pp.p30': ['30 days', '30 дней', '30 kun'], 'pp.p90': ['90 days', '90 дней', '90 kun'], 'pp.p365': ['12 months', '12 месяцев', '12 oy'],
    'pp.notEnough': ['Not enough data for this period yet', 'Для этого периода пока мало данных', 'Bu davr uchun ma’lumot hali yetarli emas'],
    'pp.histNone': ['Not enough history yet', 'Истории пока недостаточно', 'Tarix hali yetarli emas'],
    'pp.histNoneD': ['Charts appear once NARX has observed this product over a full period. First observation: {d}.', 'График появится, когда NARX будет наблюдать товар в течение полного периода. Первое наблюдение: {d}.', 'NARX mahsulotni to‘liq davr davomida kuzatgach, grafik paydo bo‘ladi. Birinchi kuzatuv: {d}.'],
    'pp.avgObs': ['Average observed', 'Средняя', 'O‘rtacha'], 'pp.hiObs': ['Highest observed', 'Максимальная', 'Eng yuqori'], 'pp.loObs': ['Lowest observed', 'Минимальная', 'Eng past'], 'pp.nObs': ['Observations', 'Наблюдений', 'Kuzatuvlar'],
    'pp.matchT': ['Exact matches and alternatives', 'Точные совпадения и альтернативы', 'Aniq mosliklar va muqobillar'],
    'pp.matchD': ['NARX treats a product as an exact match only when brand, manufacturer, variant, grade and pack size all agree. Everything else is listed separately, compared per {u}.', 'NARX считает товары одинаковыми только при совпадении бренда, производителя, варианта, сорта и упаковки. Остальное показано отдельно, в пересчёте на {u}.', 'NARX mahsulotni faqat brend, ishlab chiqaruvchi, turi, navi va qadoqi mos kelsa aniq moslik deb hisoblaydi. Qolganlari alohida, {u} hisobida ko‘rsatiladi.'],
    'pp.sizes': ['Other package sizes', 'Другие упаковки', 'Boshqa qadoqlar'], 'pp.sizesD': ['Same brand and variant, different pack.', 'Тот же бренд и вариант, другая упаковка.', 'Brend va turi bir xil, qadoq boshqa.'],
    'pp.quality': ['Different quality or grade', 'Другой сорт или качество', 'Boshqa nav yoki sifat'], 'pp.qualityD': ['Same brand, different grade or variant — not interchangeable.', 'Тот же бренд, другой сорт — не взаимозаменяемы.', 'Brend bir xil, navi boshqa — o‘rnini bosmaydi.'],
    'pp.similar': ['Similar alternatives', 'Похожие товары', 'O‘xshash mahsulotlar'], 'pp.similarD': ['Other brands or unbranded versions of the same kind of product.', 'Другие бренды или товары без бренда того же типа.', 'Shu turdagi boshqa brendlar yoki brendsiz mahsulotlar.'],
    'pp.noAlt': ['No alternatives recorded for this product yet.', 'Альтернатив пока нет.', 'Hozircha muqobillar yo‘q.'], 'pp.perU': ['{d} per {u}', '{d} за {u}', '{u} uchun {d}'],
    'pp.bazaarRange': ['Bazaar rows show the observed range for the last 30 days. Bargaining may be possible.', 'Для базаров показан диапазон за 30 дней. Возможен торг.', 'Bozorlar uchun 30 kunlik oraliq ko‘rsatilgan. Savdolashish mumkin.'],
    'chart.median': ['median {p}', 'медиана {p}', 'mediana {p}'], 'chart.range': ['range {a}–{b}', 'диапазон {a}–{b}', 'oraliq {a}–{b}'], 'chart.noData': ['Not enough observations for this view yet.', 'Для этого вида пока мало наблюдений.', 'Bu ko‘rinish uchun kuzatuvlar hali yetarli emas.'],
    'chart.index': ['index {v} · {n} products', 'индекс {v} · товаров: {n}', 'indeks {v} · {n} ta mahsulot'],

    /* report price */
    'rp.title': ['Report a price', 'Сообщить цену', 'Narx haqida xabar berish'], 'rp.titleWrong': ['Report incorrect information', 'Сообщить об ошибке', 'Xato haqida xabar berish'],
    'rp.intro': ['Reports appear as “Community reported” until the NARX team checks them. This demo has no server, so your report is saved only in this browser and shown in the demo review queue.', 'Сообщения отмечаются как «От покупателей», пока их не проверит команда NARX. В демо-версии нет сервера: сообщение сохраняется только в этом браузере и попадает в демо-очередь проверки.', 'Xabarlar NARX jamoasi tekshirguncha «Xaridorlardan» deb belgilanadi. Demo versiyada server yo‘q: xabar faqat shu brauzerda saqlanadi va demo tekshiruv navbatiga tushadi.'],
    'rp.what': ['What is wrong?', 'Что не так?', 'Nima noto‘g‘ri?'], 'rp.r1': ['Price is different in store', 'В магазине другая цена', 'Do‘kondagi narx boshqacha'], 'rp.r2': ['Product is out of stock', 'Товара нет в наличии', 'Mahsulot tugagan'],
    'rp.r3': ['Wrong product or pack size', 'Не тот товар или упаковка', 'Mahsulot yoki qadoq noto‘g‘ri'], 'rp.r4': ['Store has closed or moved', 'Магазин закрылся или переехал', 'Do‘kon yopilgan yoki ko‘chgan'],
    'rp.price': ['Price you saw (UZS)', 'Цена, которую вы видели (сум)', 'Ko‘rgan narxingiz (so‘m)'], 'rp.note': ['Note (optional)', 'Комментарий (необязательно)', 'Izoh (ixtiyoriy)'],
    'rp.notePh': ['When did you see it? Was it a promotion?', 'Когда вы это видели? Это была акция?', 'Qachon ko‘rdingiz? Aksiya edimi?'], 'rp.submit': ['Submit for review', 'Отправить на проверку', 'Tekshiruvga yuborish'],
    'rp.errPrice': ['Enter a price in UZS greater than zero.', 'Укажите цену в сумах больше нуля.', 'Noldan katta narxni so‘mda kiriting.'], 'rp.errHigh': ['That price looks too high. Please check the number of zeros.', 'Цена выглядит слишком высокой. Проверьте количество нулей.', 'Narx juda yuqori ko‘rinadi. Nollar sonini tekshiring.'],
    'rp.ok': ['Saved on this device for review (demo — not sent to a server)', 'Сохранено на устройстве для проверки (демо — без отправки на сервер)', 'Tekshiruv uchun qurilmada saqlandi (demo — serverga yuborilmadi)'],
    'rp.okWarn': ['Saved for review — it differs a lot from the median, so a reviewer will double-check it', 'Сохранено для проверки — цена сильно отличается от медианы, её перепроверят', 'Tekshiruv uchun saqlandi — narx medianadan ancha farq qiladi, qayta tekshiriladi'],

    /* stores */
    'st.title': ['Where can I find it near {d}?', 'Где купить рядом: {d}?', '{d} yaqinida qayerdan topaman?'], 'st.titleMe': ['Where can I find it near me?', 'Где купить рядом со мной?', 'Yaqinimda qayerdan topaman?'],
    'st.intro': ['{n} demo store locations across {d} districts. NARX shows a store on a map only after its coordinates are verified, and never invents distances.', 'Демо-точек: {n}, районов: {d}. NARX показывает магазин на карте только после проверки координат и не выдумывает расстояния.', '{d} ta tumanda {n} ta demo do‘kon. NARX do‘konni xaritada faqat koordinatalari tekshirilgach ko‘rsatadi va masofani o‘ylab topmaydi.'],
    'st.area': ['Your area', 'Ваш район', 'Tumaningiz'], 'st.find': ['Find a product', 'Найти товар', 'Mahsulot topish'], 'st.any': ['Any product', 'Любой товар', 'Istalgan mahsulot'],
    'st.noOne': ['No store has reported this product yet.', 'Пока ни один магазин не сообщил цену на этот товар.', 'Hozircha hech bir do‘kon bu mahsulot narxini bermagan.'],
    'st.addrPending': ['Street address not yet verified', 'Адрес ещё не проверен', 'Manzil hali tekshirilmagan'], 'st.mapPending': ['Map shown once the location is verified', 'Карта появится после проверки адреса', 'Manzil tekshirilgach xarita ko‘rsatiladi'],
    'st.tracked': ['{n} products tracked · updated {t}', 'Товаров: {n} · обновлено {t}', '{n} ta mahsulot · yangilangan: {t}'], 'st.noStaples': ['No staple prices recorded.', 'Цен на основные товары нет.', 'Asosiy mahsulot narxlari yo‘q.'],
    'st.districtW': ['{d} district', 'район {d}', '{d} tumani'], 'st.mapOk': ['Map available', 'Карта доступна', 'Xarita mavjud'],

    /* basket */
    'bk.title': ['NARX Smart Basket', 'Умная корзина NARX', 'NARX aqlli savati'],
    'bk.intro': ['See what your whole shopping list costs at each store — and whether visiting more than one store is worth the trip.', 'Узнайте, сколько стоит весь список в каждом магазине и стоит ли ехать в несколько магазинов.', 'Butun xarid ro‘yxatingiz har bir do‘konda qancha turishini va bir nechta do‘konga borishga arziydimi — bilib oling.'],
    'bk.list': ['Shopping list', 'Список покупок', 'Xarid ro‘yxati'], 'bk.new': ['New list', 'Новый список', 'Yangi ro‘yxat'], 'bk.rename': ['Rename', 'Переименовать', 'Nomini o‘zgartirish'], 'bk.delete': ['Delete', 'Удалить', 'O‘chirish'],
    'bk.saved': ['Saved on this device', 'Сохранено на этом устройстве', 'Shu qurilmada saqlangan'], 'bk.addPh': ['Add a product — e.g. flour, tea, potatoes', 'Добавьте товар — например, мука, чай, картофель', 'Mahsulot qo‘shing — masalan, un, choy, kartoshka'],
    'bk.addLabel': ['Add a product', 'Добавить товар', 'Mahsulot qo‘shish'], 'bk.empty': ['This list is empty', 'Список пуст', 'Ro‘yxat bo‘sh'], 'bk.emptyD': ['Find products in the search above or start with a ready example.', 'Найдите товары в поиске выше или начните с готового примера.', 'Mahsulotlarni yuqoridagi qidiruvdan toping yoki tayyor namunadan boshlang.'],
    'bk.loadEx': ['load the example basket', 'загрузите пример корзины', 'namuna savatni yuklang'], 'bk.from': ['From {p} for {q} · {s}', 'От {p} за {q} шт. · {s}', '{q} dona uchun {p} dan · {s}'],
    'bk.noRecentIn': ['No recent price in {d}', 'Нет свежей цены в районе {d}', '{d} tumanida yangi narx yo‘q'], 'bk.dec': ['Decrease', 'Уменьшить', 'Kamaytirish'], 'bk.inc': ['Increase', 'Увеличить', 'Ko‘paytirish'],
    'bk.qty': ['Quantity of {p}', 'Количество: {p}', '{p} miqdori'], 'bk.remove': ['Remove', 'Удалить', 'Olib tashlash'], 'bk.summary': ['Summary', 'Итого', 'Xulosa'], 'bk.items': ['Items', 'Товары', 'Mahsulotlar'],
    'bk.itemsV': ['{p} products · {u} units', 'Товаров: {p} · штук: {u}', '{p} ta mahsulot · {u} dona'], 'bk.cheapest': ['Cheapest complete basket', 'Самая дешёвая полная корзина', 'Eng arzon to‘liq savat'],
    'bk.lfl': ['like-for-like items', 'одинаковые товары', 'bir xil mahsulotlar'], 'bk.dearest': ['Most expensive complete basket', 'Самая дорогая полная корзина', 'Eng qimmat to‘liq savat'], 'bk.difference': ['Difference', 'Разница', 'Farq'],
    'bk.noSingle': ['No single store has recent prices for every item. Totals below cover only available items and are marked incomplete.', 'Ни в одном магазине нет свежих цен на все товары. Итоги ниже — только по доступным товарам и помечены как неполные.', 'Hech bir do‘konda barcha mahsulotlarning yangi narxi yo‘q. Quyidagi jami faqat mavjud mahsulotlar bo‘yicha va to‘liq emas deb belgilangan.'],
    'bk.fullStores': ['Stores with every item', 'Магазины со всеми товарами', 'Barcha mahsulot bor do‘konlar'], 'bk.nOfM': ['{n} of {m}', '{n} из {m}', '{m} tadan {n}'],
    'bk.ignoreOld': ['Ignore prices older than 14 days', 'Не учитывать цены старше 14 дней', '14 kundan eski narxlarni hisobga olmaslik'], 'bk.lflOpt': ['Like-for-like: only items every listed store has', 'Только товары, которые есть во всех магазинах', 'Faqat barcha do‘konda bor mahsulotlar'],
    'bk.byStore': ['Basket cost by store', 'Стоимость корзины по магазинам', 'Do‘konlar bo‘yicha savat narxi'], 'bk.area': ['Area', 'Район', 'Tuman'],
    'bk.lflNote': ['Like-for-like comparison on {n} of {m} items available at every store listed.', 'Сравнение по {n} из {m} товаров, которые есть во всех магазинах.', 'Barcha do‘konda bor {m} tadan {n} ta mahsulot bo‘yicha solishtirish.'],
    'bk.cov': ['Coverage', 'Покрытие', 'Qamrov'], 'bk.total': ['Total for available items', 'Итого по доступным', 'Mavjudlari bo‘yicha jami'], 'bk.vsCheap': ['vs cheapest complete', 'к самой дешёвой', 'eng arzoniga nisbatan'],
    'bk.missing': ['Missing', 'Нет в наличии', 'Yo‘q'], 'bk.oldest': ['Oldest price used', 'Самая старая цена', 'Eng eski narx'], 'bk.none': ['None', 'Нет', 'Yo‘q'],
    'bk.incomplete': ['Incomplete — not comparable', 'Неполная — не сравнивается', 'To‘liq emas — solishtirilmaydi'], 'bk.cheapChip': ['Cheapest', 'Дешевле всех', 'Eng arzon'],
    'bk.noStore': ['No store in this area has prices for these items.', 'В этом районе нет цен на эти товары.', 'Bu tumanda ushbu mahsulotlar narxi yo‘q.'], 'bk.addToCompare': ['Add products to compare stores.', 'Добавьте товары для сравнения.', 'Solishtirish uchun mahsulot qo‘shing.'],
    'bk.listN': ['List {n}', 'Список {n}', '{n}-ro‘yxat'], 'bk.example': ['Weekly essentials', 'Продукты на неделю', 'Haftalik mahsulotlar'],
    'opt.title': ['One store or several?', 'Один магазин или несколько?', 'Bitta do‘konmi yoki bir nechta?'],
    'opt.intro': ['Split shopping can lower the goods total, but every extra store costs travel and time. NARX does not know real distances between stores yet, so it uses your own estimate per extra stop.', 'Покупки в нескольких магазинах могут снизить сумму, но каждый лишний магазин — это дорога и время. NARX пока не знает реальных расстояний, поэтому использует вашу оценку за каждую остановку.', 'Bir nechta do‘kondan xarid qilish arzonroq bo‘lishi mumkin, lekin har bir qo‘shimcha do‘kon yo‘l va vaqt talab qiladi. NARX hali haqiqiy masofalarni bilmaydi, shuning uchun sizning bahoingizdan foydalanadi.'],
    'opt.max': ['Maximum stores', 'Максимум магазинов', 'Eng ko‘p do‘kon'], 'opt.matters': ['What matters more?', 'Что важнее?', 'Nima muhimroq?'], 'opt.lowest': ['Lowest price', 'Низкая цена', 'Arzon narx'],
    'opt.conv': ['Convenience', 'Удобство', 'Qulaylik'], 'opt.bal': ['Balanced', 'Баланс', 'Muvozanat'], 'opt.area': ['Preferred area', 'Предпочтительный район', 'Afzal tuman'],
    'opt.trip': ['Cost per extra store visit (taxi, bus, fuel), UZS', 'Стоимость поездки в доп. магазин (такси, автобус, топливо), сум', 'Qo‘shimcha do‘konga borish narxi (taksi, avtobus, yoqilg‘i), so‘m'],
    'opt.mins': ['Extra time per stop, minutes', 'Время на остановку, минут', 'Har bir to‘xtash uchun vaqt, daqiqa'], 'opt.vot': ['Value of your time, UZS per hour (0 = ignore)', 'Стоимость вашего времени, сум в час (0 = не учитывать)', 'Vaqtingiz qiymati, soatiga so‘m (0 = hisobga olinmaydi)'],
    'opt.single': ['Best single store', 'Лучший один магазин', 'Eng yaxshi bitta do‘kon'], 'opt.split': ['Best split plan', 'Лучший план из нескольких магазинов', 'Eng yaxshi bo‘lingan reja'], 'opt.recSplit': ['Recommended split plan', 'Рекомендуемый план', 'Tavsiya etilgan reja'],
    'opt.goodsFor': ['goods for {c} of {m} items', 'товары: {c} из {m}', '{m} tadan {c} ta mahsulot'], 'opt.plusExtra': ['plus {x} assumed extra travel and time', 'плюс {x} на дорогу и время', 'qo‘shimcha yo‘l va vaqt uchun {x}'],
    'opt.notAvail': ['No price: {x}', 'Нет цены: {x}', 'Narxi yo‘q: {x}'], 'opt.noneArea': ['No store in this area has any of these items.', 'В этом районе нет ни одного из этих товаров.', 'Bu tumanda bu mahsulotlarning hech biri yo‘q.'],
    'opt.vMore': ['The plan with several stores covers more products (+{n}), so the totals can’t be compared directly.', 'План из нескольких магазинов охватывает больше товаров (+{n}), поэтому итоги нельзя сравнивать напрямую.', 'Bir nechta do‘konli reja ko‘proq mahsulotni qamraydi (+{n}), shuning uchun jamlarni to‘g‘ridan-to‘g‘ri solishtirib bo‘lmaydi.'],
    'opt.vNet': ['Splitting across {s} stores saves {g} on goods. After your assumed extra travel and time ({x}), the net saving is {n}.', 'Покупка в {s} магазинах экономит {g} на товарах. С учётом дороги и времени ({x}) чистая экономия — {n}.', '{s} ta do‘konga bo‘lish mahsulotlarda {g} tejaydi. Yo‘l va vaqt ({x}) hisobga olinsa, sof tejash — {n}.'],
    'opt.vConv': ['With your convenience setting, NARX still recommends one store — move the slider towards “Lowest price” to prefer the split plan.', 'С вашей настройкой удобства NARX всё же советует один магазин — сдвиньте ползунок к «Низкой цене», чтобы выбрать несколько.', 'Qulaylik sozlamangiz bilan NARX baribir bitta do‘konni tavsiya qiladi — bo‘lingan reja uchun slayderni «Arzon narx» tomonga suring.'],
    'opt.vNo': ['Splitting across {s} stores would save {g} on goods, but your assumed extra travel and time ({x}) cost more. One store is the better choice under your settings.', 'Покупка в {s} магазинах сэкономила бы {g}, но дорога и время ({x}) обойдутся дороже. При ваших настройках лучше один магазин.', '{s} ta do‘konga bo‘lish {g} tejardi, lekin yo‘l va vaqt ({x}) qimmatroq. Sozlamalaringiz bo‘yicha bitta do‘kon afzal.'],
    'opt.vOne': ['No split plan uses more than one store productively here — one store is the best choice.', 'Здесь ни один план с несколькими магазинами не выгоднее — лучше один магазин.', 'Bu yerda bir nechta do‘konli reja foydali emas — bitta do‘kon eng yaxshisi.'],
    'opt.vAllow': ['Allow more than one store to see split-shopping options.', 'Разрешите больше одного магазина, чтобы увидеть варианты.', 'Variantlarni ko‘rish uchun bir nechta do‘konga ruxsat bering.'],
    'opt.assT': ['Assumptions behind this calculation', 'Допущения в расчёте', 'Hisob-kitob farazlari'],
    'opt.a1': ['Each extra store adds {t} travel cost and {m} minutes{v} = {x} per extra stop.', 'Каждый доп. магазин — это {t} на дорогу и {m} минут{v} = {x} за остановку.', 'Har bir qo‘shimcha do‘kon {t} yo‘l xarajati va {m} daqiqa{v} = har bir to‘xtash uchun {x}.'],
    'opt.a1v': [' valued at {v} per hour', ' по {v} в час', ' (soatiga {v})'], 'opt.a1n': [' (time not priced)', ' (время не оценивается)', ' (vaqt baholanmaydi)'],
    'opt.a2': ['The convenience setting multiplies that penalty by {w}× when ranking plans; the totals shown always use your unweighted cost.', 'Настройка удобства умножает эту надбавку на {w}× при выборе плана; суммы всегда показаны без множителя.', 'Qulaylik sozlamasi rejalarni tanlashda bu jarimani {w}× ga ko‘paytiradi; ko‘rsatilgan summalar har doim koeffitsiyentsiz.'],
    'opt.a3': ['Only the latest observed price per store is used. Promotions may end; prices may differ in store.', 'Используется только последняя цена в каждом магазине. Акции заканчиваются, цены в магазине могут отличаться.', 'Har bir do‘kondagi faqat so‘nggi narx ishlatiladi. Aksiyalar tugashi, narxlar farq qilishi mumkin.'],
    'opt.a3f': ['Prices older than 14 days are excluded.', 'Цены старше 14 дней не учитываются.', '14 kundan eski narxlar hisobga olinmaydi.'],
    'opt.a4': ['{n} stores considered. Plans that cover more items always rank above plans that cover fewer.', 'Рассмотрено магазинов: {n}. Планы с большим числом товаров всегда выше.', '{n} ta do‘kon ko‘rib chiqildi. Ko‘proq mahsulotni qamragan rejalar har doim yuqorida.'],
    'opt.a5': ['Splitting never “always saves money” — the result depends on your basket and your costs.', 'Несколько магазинов не «всегда выгоднее» — всё зависит от корзины и ваших затрат.', 'Bir nechta do‘kon «har doim tejamli» emas — natija savatingiz va xarajatlaringizga bog‘liq.'],
    'dlg.newT': ['New shopping list', 'Новый список', 'Yangi ro‘yxat'], 'dlg.renT': ['Rename list', 'Переименовать список', 'Ro‘yxat nomini o‘zgartirish'], 'dlg.name': ['Name', 'Название', 'Nomi'],
    'dlg.delT': ['Delete “{n}”?', 'Удалить «{n}»?', '«{n}» o‘chirilsinmi?'], 'dlg.delD': ['The list and its {n} items will be removed from this device.', 'Список и его товары ({n}) будут удалены с устройства.', 'Ro‘yxat va undagi {n} ta mahsulot qurilmadan o‘chiriladi.'], 'dlg.delBtn': ['Delete list', 'Удалить список', 'Ro‘yxatni o‘chirish'],

    /* footer, founder, legal, area, account */
    'foot.tag': ['Your Market. Your Prices. Your Choice.', 'Ваш рынок. Ваши цены. Ваш выбор.', 'Sizning bozoringiz. Sizning narxlaringiz. Sizning tanlovingiz.'],
    'foot.desc': ['Price transparency platform, starting in Tashkent, Uzbekistan.', 'Платформа ценовой прозрачности. Начинаем с Ташкента.', 'Narx shaffofligi platformasi. Toshkentdan boshlaymiz.'],
    'foot.product': ['Product', 'Продукт', 'Mahsulot'], 'foot.company': ['Company', 'Компания', 'Kompaniya'], 'foot.contact': ['Contact', 'Контакты', 'Aloqa'],
    'foot.data': ['How we collect data', 'Как мы собираем данные', 'Ma’lumotni qanday yig‘amiz'], 'foot.finder': ['Store finder', 'Поиск магазинов', 'Do‘kon qidirish'],
    'foot.tba': ['{x}: to be announced', '{x}: скоро', '{x}: tez orada'], 'foot.city': ['Tashkent, Uzbekistan', 'Ташкент, Узбекистан', 'Toshkent, O‘zbekiston'],
    'foot.copy': ['© 2026 NARX (prototype). Prices shown are illustrative demo data.', '© 2026 NARX (прототип). Цены — условные демо-данные.', '© 2026 NARX (prototip). Narxlar shartli demo ma’lumotlar.'],
    'foot.terms': ['Terms of use', 'Условия', 'Foydalanish shartlari'], 'foot.privacy': ['Privacy', 'Конфиденциальность', 'Maxfiylik'], 'foot.method': ['Data methodology', 'Методология', 'Metodologiya'],
    'founder.title': ['Meet the People Behind NARX', 'Люди, которые создают NARX', 'NARX ortidagi insonlar'], 'founder.role': ['Founder', 'Основатель', 'Asoschi'],
    'founder.desc': ['Building NARX to make grocery prices more transparent, accessible, and comparable across Uzbekistan.', 'Создаю NARX, чтобы цены на продукты в Узбекистане стали более прозрачными, доступными и сопоставимыми.', 'NARXni O‘zbekiston bo‘ylab oziq-ovqat narxlarini yanada shaffof, qulay va solishtirsa bo‘ladigan qilish uchun qurmoqdaman.'],
    'founder.copy': ['Copy email', 'Скопировать email', 'Emailni nusxalash'], 'founder.copied': ['Email copied', 'Email скопирован', 'Email nusxalandi'], 'founder.upload': ['Upload photo', 'Загрузить фото', 'Rasm yuklash'],
    'founder.alt': ['Avatar of Abduxakim Xakimov', 'Аватар Абдухакима Хакимова', 'Abduxakim Xakimov avatari'],
    'legal.terms': ['Terms of use (draft)', 'Условия использования (черновик)', 'Foydalanish shartlari (loyiha)'],
    'legal.termsB': ['NARX provides price information for comparison only. Prices come from observations that may be incomplete or out of date; always confirm price and availability with the retailer. This prototype uses illustrative demo data and must not be relied on for purchasing decisions. Final terms will be reviewed by counsel before launch.', 'NARX предоставляет информацию о ценах только для сравнения. Цены основаны на наблюдениях, которые могут быть неполными или устаревшими; уточняйте цену и наличие у продавца. Прототип использует условные демо-данные, на них нельзя опираться при покупке. Окончательные условия будут проверены юристами до запуска.', 'NARX narx ma’lumotlarini faqat solishtirish uchun beradi. Narxlar to‘liq bo‘lmagan yoki eskirgan kuzatuvlarga asoslanishi mumkin; narx va mavjudlikni sotuvchidan aniqlang. Prototipda shartli demo ma’lumotlar ishlatiladi, xarid qarorlari uchun tayanmang. Yakuniy shartlar ishga tushirishdan oldin huquqshunoslar tomonidan ko‘rib chiqiladi.'],
    'legal.privacy': ['Privacy (draft)', 'Конфиденциальность (черновик)', 'Maxfiylik (loyiha)'],
    'legal.privacyB': ['This prototype stores your shopping lists, searches, area, language and any submissions only in your browser. Nothing is sent to a server. At launch, NARX will publish a full privacy notice covering account data, community submissions and aggregated, anonymised market statistics.', 'Прототип хранит списки покупок, поиски, район, язык и ваши сообщения только в браузере. На сервер ничего не отправляется. К запуску NARX опубликует полную политику конфиденциальности.', 'Prototip xarid ro‘yxatlari, qidiruvlar, tuman, til va xabarlaringizni faqat brauzerda saqlaydi. Serverga hech narsa yuborilmaydi. Ishga tushirishda NARX to‘liq maxfiylik siyosatini e’lon qiladi.'],
    'legal.method': ['Data methodology', 'Методология данных', 'Ma’lumotlar metodologiyasi'],
    'legal.methodB': ['Each price observation records product, retailer, store, price in UZS, time observed, source (official feed, NARX collector, retailer submission, community report) and verification status. Bazaar prices can be estimates of the typical asking price and are labelled as such. Unit prices divide the shelf price by pack size. Offers older than 14 days are marked outdated and excluded from lowest-price and basket calculations by default. Market statistics use medians to limit outliers and show how many observations they use. All figures in this demo come from a generated illustrative dataset.', 'Каждое наблюдение содержит товар, продавца, магазин, цену в сумах, время, источник (официальные данные, сборщик NARX, продавец, покупатель) и статус проверки. Цены базаров могут быть оценкой типичной цены и так и помечаются. Цена за единицу = цена ÷ размер упаковки. Предложения старше 14 дней помечаются устаревшими и по умолчанию не учитываются. Статистика использует медианы и показывает число наблюдений. Все цифры в демо — из сгенерированного условного набора данных.', 'Har bir kuzatuvda mahsulot, sotuvchi, do‘kon, so‘mdagi narx, vaqt, manba (rasmiy ma’lumot, NARX yig‘uvchisi, sotuvchi, xaridor) va tekshiruv holati qayd etiladi. Bozor narxlari odatiy narxning taxmini bo‘lishi mumkin va shunday belgilanadi. Birlik narxi = narx ÷ qadoq hajmi. 14 kundan eski takliflar eskirgan deb belgilanadi va standart bo‘yicha hisobga olinmaydi. Statistika medianalardan foydalanadi va kuzatuvlar sonini ko‘rsatadi. Demodagi barcha raqamlar yaratilgan shartli ma’lumotlardan olingan.'],
    'area.title': ['Choose your area', 'Выберите район', 'Tumaningizni tanlang'],
    'area.intro': ['NARX puts stores in your district first. Coverage is Tashkent only; districts without demo stores show city-wide prices. Other cities ({c}) are planned.', 'NARX показывает магазины вашего района первыми. Сейчас охвачен только Ташкент; в районах без демо-магазинов показываются цены по городу. Другие города ({c}) — в планах.', 'NARX tumaningizdagi do‘konlarni birinchi ko‘rsatadi. Hozircha faqat Toshkent; demo do‘konlari yo‘q tumanlarda shahar bo‘yicha narxlar. Boshqa shaharlar ({c}) rejada.'],
    'area.note': ['Number = demo store locations in that district. Your area is stored only on this device; NARX does not use device location.', 'Число — демо-магазины в районе. Район хранится только на этом устройстве; NARX не использует геолокацию.', 'Raqam — tumandagi demo do‘konlar soni. Tuman faqat shu qurilmada saqlanadi; NARX joylashuvdan foydalanmaydi.'],
    'area.toastD': ['Showing {d} first', 'Сначала — {d}', 'Avval — {d}'], 'area.toastAll': ['Showing all Tashkent', 'Показан весь Ташкент', 'Butun Toshkent ko‘rsatilmoqda'],
    'acc.title': ['Your NARX', 'Ваш NARX', 'Sizning NARX'], 'acc.h': ['Accounts are coming with the public launch', 'Аккаунты появятся к публичному запуску', 'Hisoblar ommaviy ishga tushirish bilan paydo bo‘ladi'],
    'acc.d': ['Signing in will sync shopping lists across devices, track your price reports and enable price alerts. This prototype has no sign-in, so nothing leaves your browser.', 'Вход позволит синхронизировать списки, отслеживать ваши сообщения о ценах и получать уведомления. В прототипе входа нет — данные не покидают браузер.', 'Kirish ro‘yxatlarni qurilmalar o‘rtasida sinxronlash, narx xabarlaringizni kuzatish va ogohlantirishlarni yoqadi. Prototipda kirish yo‘q — ma’lumot brauzerdan chiqmaydi.'],
    'acc.regBiz': ['Register a business instead', 'Зарегистрировать бизнес', 'Biznesni ro‘yxatdan o‘tkazish'], 'acc.device': ['On this device', 'На этом устройстве', 'Shu qurilmada'],
    'acc.lists': ['Shopping lists', 'Списки покупок', 'Xarid ro‘yxatlari'], 'acc.reports': ['Price reports you submitted', 'Ваши сообщения о ценах', 'Narx xabarlaringiz'], 'acc.searches': ['Recent searches', 'Недавние поиски', 'So‘nggi qidiruvlar'],
    'acc.clear': ['Clear all NARX data on this device', 'Удалить все данные NARX с устройства', 'Qurilmadagi barcha NARX ma’lumotlarini o‘chirish'], 'acc.clearT': ['Clear NARX data on this device?', 'Удалить данные NARX с устройства?', 'Qurilmadagi NARX ma’lumotlari o‘chirilsinmi?'],
    'acc.clearD': ['Shopping lists, searches, submissions and all admin changes made in this browser will be removed.', 'Списки, поиски, сообщения и все изменения админки в этом браузере будут удалены.', 'Shu brauzerdagi ro‘yxatlar, qidiruvlar, xabarlar va admin o‘zgarishlari o‘chiriladi.'], 'acc.clearBtn': ['Clear data', 'Удалить', 'O‘chirish'],
    'nf.title': ['Page not found', 'Страница не найдена', 'Sahifa topilmadi'], 'nf.d': ['The page or product you are looking for is not in the NARX catalogue.', 'Такой страницы или товара нет в каталоге NARX.', 'Siz izlagan sahifa yoki mahsulot NARX katalogida yo‘q.'],
    'nf.home': ['Go home', 'На главную', 'Bosh sahifaga'], 'err.page': ['Something went wrong', 'Что-то пошло не так', 'Nimadir xato ketdi'], 'err.pageD': ['This page could not be displayed. Please try again.', 'Не удалось показать страницу. Попробуйте ещё раз.', 'Sahifani ko‘rsatib bo‘lmadi. Qayta urinib ko‘ring.'],
    'lang.enOnly': ['', 'Этот раздел пока доступен только на английском.', 'Bu bo‘lim hozircha faqat ingliz tilida.'],
    'lang.admin': ['', 'Консоль администратора — внутренний инструмент команды NARX и доступна только на английском.', 'Admin konsoli — NARX jamoasining ichki vositasi, faqat ingliz tilida.'],

    /* insights */
    'ins.kicker': ['NARX Market Insights · Tashkent', 'Аналитика рынка NARX · Ташкент', 'NARX bozor tahlili · Toshkent'],
    'ins.computed': ['Computed from illustrative demo observations', 'Рассчитано по условным демо-наблюдениям', 'Shartli demo kuzatuvlardan hisoblangan'],
    'ins.titleGap': ['{c} show the widest price gaps between stores — a median {p}% from lowest to highest', 'Самые большие разрывы цен — в категории «{c}»: в среднем {p}% от минимальной до максимальной', 'Eng katta narx farqi «{c}» toifasida — eng pastdan eng yuqorigacha o‘rtacha {p}%'],
    'ins.titleNone': ['Not enough overlapping offers to compare price gaps for this filter', 'Для этого фильтра недостаточно общих предложений', 'Bu filtr uchun umumiy takliflar yetarli emas'],
    'ins.intro': ['Every figure is calculated from the price observations currently in NARX and shows how many observations support it. Use the filters to narrow by category, store type, retailer, district and period.', 'Каждая цифра рассчитана по наблюдениям в NARX и показывает, на скольких наблюдениях основана. Фильтруйте по категории, типу магазина, продавцу, району и периоду.', 'Har bir raqam NARXdagi kuzatuvlardan hisoblangan va nechta kuzatuvga asoslangani ko‘rsatilgan. Toifa, do‘kon turi, sotuvchi, tuman va davr bo‘yicha filtrlang.'],
    'ins.allRetailers': ['All retailers', 'Все продавцы', 'Barcha sotuvchilar'], 'ins.retailer': ['Retailer', 'Продавец', 'Sotuvchi'], 'ins.period': ['Period', 'Период', 'Davr'],
    'ins.last7': ['Last 7 days', 'Последние 7 дней', 'So‘nggi 7 kun'], 'ins.last30': ['Last 30 days', 'Последние 30 дней', 'So‘nggi 30 kun'], 'ins.last90': ['Last 90 days', 'Последние 90 дней', 'So‘nggi 90 kun'], 'ins.last365': ['Last 12 months', 'Последние 12 месяцев', 'So‘nggi 12 oy'],
    'ins.kObs': ['Observations in period', 'Наблюдений за период', 'Davrdagi kuzatuvlar'], 'ins.kObsSub': ['{n} stores reporting', 'магазинов: {n}', '{n} ta do‘kon'],
    'ins.kProd': ['Products with current prices', 'Товары со свежими ценами', 'Yangi narxli mahsulotlar'], 'ins.kProdSub': ['of {n} in scope', 'из {n}', '{n} tadan'],
    'ins.kSpread': ['Median price spread', 'Медианный разброс', 'Median farq'], 'ins.kSpreadSub': ['lowest → highest · {n} products', 'мин. → макс. · товаров: {n}', 'eng past → eng yuqori · {n} ta mahsulot'],
    'ins.kIdx': ['Price index change', 'Изменение индекса цен', 'Narx indeksi o‘zgarishi'], 'ins.kIdxSub': ['over the period · {n} products', 'за период · товаров: {n}', 'davr mobaynida · {n} ta mahsulot'],
    'ins.kFresh': ['Fresh offers', 'Свежие предложения', 'Yangi takliflar'], 'ins.kFreshSub': ['{o} outdated of {n}', 'устаревших: {o} из {n}', '{n} tadan {o} tasi eskirgan'],
    'ins.moveT': ['Price movement', 'Динамика цен', 'Narx harakati'], 'ins.moveD': ['Average price index (first period = 100) across products in scope, with each store type shown separately. Lines appear only where history exists.', 'Средний индекс цен (первый период = 100) по товарам, отдельно для каждого типа магазинов. Линии показаны только там, где есть история.', 'Mahsulotlar bo‘yicha o‘rtacha narx indeksi (birinchi davr = 100), har bir do‘kon turi alohida. Chiziqlar faqat tarix bor joyda.'],
    'ins.all': ['All stores', 'Все магазины', 'Barcha do‘konlar'], 'ins.gapT': ['Where price gaps are largest', 'Где разрыв цен больше всего', 'Narx farqi eng katta joylar'],
    'ins.gapD': ['Median gap between the lowest and highest current price for the same product (products with 3+ current offers). Bar label shows products used.', 'Медианный разрыв между минимальной и максимальной ценой одного товара (товары с 3+ предложениями). В подписи — число товаров.', 'Bir xil mahsulotning eng past va eng yuqori narxi orasidagi median farq (3+ taklifli mahsulotlar). Yorliqda mahsulotlar soni.'],
    'ins.typeT': ['Store types compared, category by category', 'Сравнение типов магазинов по категориям', 'Do‘kon turlarini toifalar bo‘yicha solishtirish'],
    'ins.typeD': ['Median difference from the all-store median price for identical products. Negative = cheaper. Number of products compared in brackets. NARX does not rank whole retailers on thin data.', 'Медианное отличие от общей медианной цены для одинаковых товаров. Минус — дешевле. В скобках — число товаров. NARX не ранжирует продавцов по скудным данным.', 'Bir xil mahsulotlar uchun umumiy median narxdan median farq. Minus — arzonroq. Qavsda mahsulotlar soni. NARX kam ma’lumot bilan sotuvchilarni reytinglamaydi.'],
    'ins.noData': ['No data for this filter.', 'Нет данных для этого фильтра.', 'Bu filtr uchun ma’lumot yo‘q.'], 'ins.nodata': ['no data', 'нет данных', 'ma’lumot yo‘q'],
    'ins.vsT': ['Head-to-head on identical products', 'Сравнение на одинаковых товарах', 'Bir xil mahsulotlarda yuzma-yuz'], 'ins.bvs': ['Bazaars vs supermarket chains', 'Базары и сети супермаркетов', 'Bozorlar va supermarket tarmoqlari'],
    'ins.mvc': ['Minimarkets vs supermarket chains', 'Минимаркеты и сети супермаркетов', 'Minimarketlar va supermarket tarmoqlari'], 'ins.vsN': ['Median over {n} products sold by both · {o} offers', 'Медиана по {n} товарам у обоих · предложений: {o}', 'Ikkalasida bor {n} ta mahsulot medianasi · {o} ta taklif'],
    'ins.vsNone': ['Too few shared products to compare.', 'Слишком мало общих товаров.', 'Umumiy mahsulotlar juda kam.'], 'ins.cheaper': ['{p}% cheaper', 'на {p}% дешевле', '{p}% arzonroq'], 'ins.dearer': ['{p}% dearer', 'на {p}% дороже', '{p}% qimmatroq'], 'ins.same': ['about the same', 'примерно одинаково', 'taxminan bir xil'],
    'ins.distT': ['How prices spread around the median', 'Разброс цен вокруг медианы', 'Narxlarning mediana atrofida tarqalishi'], 'ins.distD': ['All current offers in scope, as % difference from that product’s median price · {n} offers.', 'Все текущие предложения как % отличия от медианной цены товара · предложений: {n}.', 'Barcha joriy takliflar, mahsulot median narxidan % farq sifatida · {n} ta taklif.'],
    'ins.avT': ['Availability by store type', 'Наличие по типам магазинов', 'Do‘kon turlari bo‘yicha mavjudlik'], 'ins.avD': ['Share of in-scope products with a current price, averaged over stores of each type.', 'Доля товаров со свежей ценой, в среднем по магазинам каждого типа.', 'Yangi narxli mahsulotlar ulushi, har bir turdagi do‘konlar bo‘yicha o‘rtacha.'],
    'ins.avN': ['{n} stores', 'магазинов: {n}', '{n} ta do‘kon'],
    'ins.phT': ['Product price history', 'История цен товара', 'Mahsulot narxlari tarixi'], 'ins.phD': ['Median observed price with the low–high range, using the filters above.', 'Медианная цена и диапазон с учётом фильтров выше.', 'Yuqoridagi filtrlar bilan median narx va oraliq.'],
    'ins.phNone': ['Not enough history for this product and filter', 'Недостаточно истории для этого товара и фильтра', 'Bu mahsulot va filtr uchun tarix yetarli emas'], 'ins.phNoneD': ['Periods unlock once observations span the full period.', 'Периоды открываются, когда наблюдения охватывают весь период.', 'Kuzatuvlar butun davrni qamragach, davrlar ochiladi.'],
    'ins.mT': ['Average observed price by month', 'Средняя цена по месяцам', 'Oylar bo‘yicha o‘rtacha narx'], 'ins.mD': ['UZS per pack, all matching observations. “—” means no observations that month.', 'Сум за упаковку, все подходящие наблюдения. «—» — наблюдений не было.', 'Qadoq uchun so‘m, barcha mos kuzatuvlar. «—» — o‘sha oy kuzatuv yo‘q.'],
    'ins.mMore': ['First 14 products shown; pick a category to narrow.', 'Показаны первые 14 товаров; выберите категорию.', 'Dastlabki 14 ta mahsulot; toifani tanlang.'],
    'ins.covT': ['Data coverage', 'Покрытие данных', 'Ma’lumot qamrovi'], 'ins.byType': ['Stores by type', 'Магазины по типам', 'Turlar bo‘yicha do‘konlar'], 'ins.bySrc': ['Observations by source (period)', 'Наблюдения по источникам (период)', 'Manbalar bo‘yicha kuzatuvlar (davr)'],
    'ins.fresh': ['Offer freshness', 'Свежесть предложений', 'Takliflar yangiligi'], 'ins.f1': ['Recent (≤3 days)', 'Свежие (≤3 дней)', 'Yangi (≤3 kun)'], 'ins.f2': ['Check soon (4–14 days)', 'Скоро проверить (4–14 дней)', 'Tekshirish kerak (4–14 kun)'], 'ins.f3': ['Outdated (>14 days)', 'Устаревшие (>14 дней)', 'Eskirgan (>14 kun)'],
    'ins.three': ['Products with 3+ current offers', 'Товары с 3+ предложениями', '3+ taklifli mahsulotlar'],
    'rep.title': ['Market transparency report', 'Отчёт о прозрачности рынка', 'Bozor shaffofligi hisoboti'],
    'rep.d': ['Build a monthly summary from the observations in NARX. In future this becomes a product for retailers and researchers; in this demo it is free and generated from demo data.', 'Соберите ежемесячную сводку по наблюдениям NARX. В будущем это станет продуктом для продавцов и исследователей; в демо — бесплатно и по демо-данным.', 'NARX kuzatuvlaridan oylik xulosa tuzing. Kelajakda bu sotuvchilar va tadqiqotchilar uchun mahsulot bo‘ladi; demoda bepul va demo ma’lumotlardan.'],
    'rep.month': ['Month', 'Месяц', 'Oy'], 'rep.sections': ['Sections', 'Разделы', 'Bo‘limlar'], 'rep.sum': ['Monthly summary', 'Сводка за месяц', 'Oylik xulosa'], 'rep.prod': ['Selected product prices', 'Цены на товары', 'Mahsulot narxlari'],
    'rep.bench': ['Store-type benchmarking', 'Сравнение типов магазинов', 'Do‘kon turlarini solishtirish'], 'rep.var': ['Category price variation', 'Разброс цен по категориям', 'Toifalar bo‘yicha narx farqi'], 'rep.gen': ['Generate report', 'Сформировать отчёт', 'Hisobot tuzish'],
    'rep.kicker': ['NARX Market Transparency Report', 'Отчёт NARX о прозрачности рынка', 'NARX bozor shaffofligi hisoboti'], 'rep.none': ['No observations for this month and filter.', 'Нет наблюдений за этот месяц.', 'Bu oy uchun kuzatuvlar yo‘q.'],
    'rep.sumText': ['{n} observations across {p} products.', 'Наблюдений: {n}, товаров: {p}.', '{p} ta mahsulot bo‘yicha {n} ta kuzatuv.'], 'rep.up': ['Largest average increase: {x} ({d}).', 'Наибольший рост: {x} ({d}).', 'Eng katta o‘sish: {x} ({d}).'],
    'rep.down': ['Largest decrease: {x} ({d}) versus {m}.', 'Наибольшее снижение: {x} ({d}) по сравнению с {m}.', 'Eng katta pasayish: {x} ({d}), {m} ga nisbatan.'], 'rep.noPrev': ['No previous month to compare.', 'Нет предыдущего месяца для сравнения.', 'Solishtirish uchun oldingi oy yo‘q.'],
    'rep.low': ['Low', 'Мин.', 'Eng past'], 'rep.high': ['High', 'Макс.', 'Eng yuqori'], 'rep.change': ['Change', 'Изменение', 'O‘zgarish'], 'rep.obs': ['Obs.', 'Набл.', 'Kuz.'],
    'rep.source': ['Source: NARX price observations (demo dataset). Generated {t}.', 'Источник: наблюдения NARX (демо-данные). Сформировано {t}.', 'Manba: NARX kuzatuvlari (demo). Tuzilgan: {t}.'],
    'rep.csv': ['Download CSV', 'Скачать CSV', 'CSV yuklab olish'], 'rep.html': ['Download report (.html)', 'Скачать отчёт (.html)', 'Hisobotni yuklab olish (.html)'], 'rep.copy': ['Copy as text', 'Копировать текст', 'Matnni nusxalash'],

    /* business */
    'bz.kicker': ['NARX for Retailers', 'NARX для продавцов', 'Sotuvchilar uchun NARX'], 'bz.h': ['Turn Market Transparency Into Your Competitive Advantage.', 'Превратите прозрачность рынка в своё преимущество.', 'Bozor shaffofligini raqobat ustunligiga aylantiring.'],
    'bz.hsub': ['Understand your market position, improve your visibility, and make more informed pricing decisions with NARX.', 'Понимайте свою позицию на рынке, будьте заметнее и принимайте взвешенные ценовые решения с NARX.', 'NARX bilan bozordagi o‘rningizni tushuning, ko‘rinuvchanlikni oshiring va asosli narx qarorlarini qabul qiling.'],
    'bz.register': ['Register your business', 'Зарегистрировать бизнес', 'Biznesni ro‘yxatdan o‘tkazish'], 'bz.openDash': ['Open the demo dashboard', 'Открыть демо-кабинет', 'Demo kabinetni ochish'],
    'bz.smallT': ['Minimarkets, shops and bazaar vendors', 'Минимаркеты, магазины и продавцы базаров', 'Minimarketlar, do‘konlar va bozor sotuvchilari'], 'bz.smallD': ['You may already have competitive prices. NARX helps shoppers searching for a product find you.', 'Возможно, у вас уже выгодные цены. NARX помогает покупателям найти вас.', 'Sizda allaqachon raqobatbardosh narxlar bo‘lishi mumkin. NARX xaridorlarga sizni topishga yordam beradi.'],
    'bz.s1': ['Free listing next to large chains, on equal terms', 'Бесплатное размещение рядом с сетями, на равных', 'Yirik tarmoqlar bilan teng, bepul joylashtirish'], 'bz.s2': ['Publish and update prices from a phone or by CSV', 'Публикуйте цены с телефона или через CSV', 'Narxlarni telefondan yoki CSV orqali e’lon qiling'],
    'bz.s3': ['See how your prices compare with the market median', 'Сравнивайте свои цены с медианой рынка', 'Narxlaringizni bozor medianasi bilan solishtiring'], 'bz.s4': ['Manage stock availability and store locations', 'Управляйте наличием и точками продаж', 'Mavjudlik va do‘kon manzillarini boshqaring'],
    'bz.bigT': ['Supermarket chains and commercial partners', 'Сети супермаркетов и партнёры', 'Supermarket tarmoqlari va hamkorlar'], 'bz.bigD': ['Retail intelligence built from moderated, traceable observations.', 'Аналитика на основе проверенных и прослеживаемых наблюдений.', 'Tekshirilgan va kuzatiladigan ma’lumotlarga asoslangan tahlil.'],
    'bz.b1': ['Price benchmarking by product and category', 'Сравнение цен по товарам и категориям', 'Mahsulot va toifa bo‘yicha narx solishtirish'], 'bz.b2': ['Historical price series and trend reports', 'История цен и отчёты о трендах', 'Narx tarixi va trend hisobotlari'],
    'bz.b3': ['Competitive analysis by district and store format', 'Анализ конкурентов по районам и форматам', 'Tuman va format bo‘yicha raqobat tahlili'], 'bz.b4': ['Structured data imports — only with your permission', 'Импорт данных — только с вашего разрешения', 'Ma’lumot importi — faqat ruxsatingiz bilan'],
    'bz.howT': ['How it works', 'Как это работает', 'Qanday ishlaydi'], 'bz.h1': ['1 · Register', '1 · Регистрация', '1 · Ro‘yxatdan o‘tish'], 'bz.h1d': ['Tell us your business type, locations and categories. About three minutes.', 'Укажите тип бизнеса, точки и категории. Около трёх минут.', 'Biznes turi, manzillar va toifalarni kiriting. Taxminan uch daqiqa.'],
    'bz.h2': ['2 · Verification', '2 · Проверка', '2 · Tekshiruv'], 'bz.h2d': ['The NARX team confirms the business is real before any price is published as verified.', 'Команда NARX подтверждает бизнес, прежде чем цены станут «проверенными».', 'NARX jamoasi narxlar tasdiqlanishidan oldin biznesni tekshiradi.'],
    'bz.h3': ['3 · Publish and learn', '3 · Публикуйте и анализируйте', '3 · E’lon qiling va o‘rganing'], 'bz.h3d': ['Submit prices, manage availability and see your market position. New prices go through moderation first.', 'Отправляйте цены, управляйте наличием, смотрите позицию на рынке. Новые цены сначала проходят модерацию.', 'Narxlarni yuboring, mavjudlikni boshqaring va bozordagi o‘rningizni ko‘ring. Yangi narxlar avval moderatsiyadan o‘tadi.'],
    'bz.rulesT': ['Our rules for business data', 'Наши правила для данных бизнеса', 'Biznes ma’lumotlari qoidalarimiz'],
    'bz.r1': ['Search ranking is never for sale. Any future paid placement will be clearly labelled as promoted.', 'Позиции в поиске не продаются. Будущие платные размещения будут явно помечены.', 'Qidiruvdagi o‘rin sotilmaydi. Kelajakdagi pullik joylashtirishlar aniq belgilanadi.'],
    'bz.r2': ['Every price keeps its source and timestamp; retailer submissions are moderated before they show as verified.', 'У каждой цены есть источник и время; цены продавцов проходят модерацию.', 'Har bir narxning manbasi va vaqti saqlanadi; sotuvchi narxlari moderatsiyadan o‘tadi.'],
    'bz.r3': ['NARX does not access systems without permission and never implies partnerships that do not exist.', 'NARX не получает доступ к системам без разрешения и не заявляет несуществующих партнёрств.', 'NARX ruxsatsiz tizimlarga kirmaydi va mavjud bo‘lmagan hamkorlikni da’vo qilmaydi.'],
    'bz.r4': ['A registered business manages only its own prices and stores. Market reports use aggregated data.', 'Бизнес управляет только своими ценами и точками. Отчёты используют агрегированные данные.', 'Biznes faqat o‘z narxlari va do‘konlarini boshqaradi. Hisobotlar umumlashtirilgan ma’lumotdan foydalanadi.'],
    'bz.premT': ['Planned premium services', 'Планируемые платные услуги', 'Rejadagi premium xizmatlar'], 'bz.premNote': ['Not yet available — no charges in this demo', 'Пока недоступно — в демо без оплаты', 'Hozircha mavjud emas — demoda to‘lov yo‘q'], 'bz.planned': ['Planned', 'В планах', 'Rejada'],
    'bz.p1': ['Competitor price monitoring', 'Мониторинг цен конкурентов', 'Raqobatchilar narxini kuzatish'], 'bz.p1d': ['Alerts when comparable stores change prices on products you sell.', 'Уведомления, когда конкуренты меняют цены на ваши товары.', 'Raqobatchilar narxi o‘zgarsa, xabarnoma.'],
    'bz.p2': ['Advanced market analytics', 'Расширенная аналитика', 'Kengaytirilgan tahlil'], 'bz.p2d': ['Promotion effectiveness, category trends and price elasticity signals.', 'Эффективность акций, тренды категорий, эластичность цен.', 'Aksiya samaradorligi, toifa trendlari, narx elastikligi.'],
    'bz.p3': ['Historical market reports', 'Исторические отчёты', 'Tarixiy hisobotlar'], 'bz.p3d': ['Monthly and quarterly reports with downloadable data.', 'Ежемесячные и квартальные отчёты с данными.', 'Oylik va choraklik hisobotlar, ma’lumotlar bilan.'],
    'bz.p4': ['Category benchmarking', 'Сравнение по категориям', 'Toifalar bo‘yicha solishtirish'], 'bz.p4d': ['Your position against chains, minimarkets and bazaars, category by category.', 'Ваша позиция против сетей, минимаркетов и базаров по категориям.', 'Tarmoqlar, minimarketlar va bozorlarga nisbatan o‘rningiz.'],
    'bz.p5': ['Multi-location analytics', 'Аналитика по филиалам', 'Filiallar tahlili'], 'bz.p5d': ['Compare branches and districts for chains with several stores.', 'Сравнение филиалов и районов для сетей.', 'Tarmoqlar uchun filial va tumanlarni solishtirish.'],
    'bz.wlPh': ['Work email to hear when these launch', 'Рабочий email, чтобы узнать о запуске', 'Ishga tushganini bilish uchun ish emaili'], 'bz.wlBtn': ['Notify me', 'Сообщить мне', 'Xabar bering'],
    'bz.wlLocal': ['Stored on this device only in the demo.', 'В демо сохраняется только на этом устройстве.', 'Demoda faqat shu qurilmada saqlanadi.'], 'bz.wlOn': ['You are on the demo waitlist on this device.', 'Вы в демо-списке ожидания на этом устройстве.', 'Siz shu qurilmadagi demo kutish ro‘yxatidasiz.'],
    'bz.wlErr': ['Please enter a valid email', 'Введите корректный email', 'To‘g‘ri email kiriting'], 'bz.wlOk': ['Thanks — saved on this device', 'Спасибо — сохранено на устройстве', 'Rahmat — qurilmada saqlandi'],
    'bz.already': ['Already registered?', 'Уже зарегистрированы?', 'Ro‘yxatdan o‘tganmisiz?'], 'bz.alreadyD': ['Explore the dashboard as Neighbourhood Store D, a fictional demo retailer.', 'Посмотрите кабинет «Магазина у дома D» — вымышленного демо-продавца.', '«D mahalla do‘koni» — o‘ylab topilgan demo sotuvchi kabinetini ko‘ring.'],
    'bz.openShort': ['Open dashboard', 'Открыть кабинет', 'Kabinetni ochish'],
    'rg.title': ['Register your business', 'Регистрация бизнеса', 'Biznesni ro‘yxatdan o‘tkazish'], 'rg.s1': ['Business', 'Бизнес', 'Biznes'], 'rg.s2': ['Location', 'Адрес', 'Manzil'], 'rg.s3': ['Categories', 'Категории', 'Toifalar'], 'rg.s4': ['Review', 'Проверка', 'Tekshirish'],
    'rg.name': ['Business name *', 'Название бизнеса *', 'Biznes nomi *'], 'rg.type': ['Business type *', 'Тип бизнеса *', 'Biznes turi *'], 'rg.choose': ['Choose…', 'Выберите…', 'Tanlang…'],
    'rg.t1': ['Supermarket chain', 'Сеть супермаркетов', 'Supermarketlar tarmog‘i'], 'rg.t2': ['Independent grocery / minimarket', 'Независимый магазин / минимаркет', 'Mustaqil do‘kon / minimarket'], 'rg.t3': ['Bazaar vendor', 'Продавец на базаре', 'Bozor sotuvchisi'],
    'rg.t4': ['Wholesaler / cash & carry', 'Оптовик / cash & carry', 'Ulgurji savdo'], 'rg.t5': ['Other retailer', 'Другое', 'Boshqa'],
    'rg.contact': ['Contact person *', 'Контактное лицо *', 'Mas’ul shaxs *'], 'rg.phone': ['Phone *', 'Телефон *', 'Telefon *'], 'rg.email': ['Email', 'Email', 'Email'],
    'rg.district': ['Main district *', 'Основной район *', 'Asosiy tuman *'], 'rg.stores': ['Number of stores *', 'Количество магазинов *', 'Do‘konlar soni *'], 'rg.addr': ['Street address of main store', 'Адрес основного магазина', 'Asosiy do‘kon manzili'],
    'rg.addrPh': ['Street, building, landmark', 'Улица, дом, ориентир', 'Ko‘cha, uy, mo‘ljal'], 'rg.addrNote': ['Addresses are checked during verification before they appear publicly or on a map.', 'Адреса проверяются до публикации и показа на карте.', 'Manzillar e’lon qilinishi va xaritada ko‘rsatilishidan oldin tekshiriladi.'],
    'rg.catsQ': ['Which product categories do you sell? *', 'Какие категории товаров вы продаёте? *', 'Qaysi toifadagi mahsulotlarni sotasiz? *'],
    'rg.confirm': ['I confirm the information is accurate and I am authorised to represent this business.', 'Подтверждаю, что данные верны и я вправе представлять этот бизнес.', 'Ma’lumotlar to‘g‘riligini va ushbu biznes nomidan ish ko‘rish huquqim borligini tasdiqlayman.'],
    'rg.back': ['Back', 'Назад', 'Orqaga'], 'rg.cont': ['Continue', 'Далее', 'Davom etish'], 'rg.submit': ['Submit registration', 'Отправить заявку', 'Arizani yuborish'],
    'rg.eReq': ['Please fill in all required fields (*).', 'Заполните все обязательные поля (*).', 'Barcha majburiy maydonlarni to‘ldiring (*).'], 'rg.ePhone': ['Phone number looks incomplete.', 'Номер телефона неполный.', 'Telefon raqami to‘liq emas.'],
    'rg.eEmail': ['Email address looks invalid.', 'Некорректный email.', 'Email noto‘g‘ri.'], 'rg.eDist': ['Choose your main district.', 'Выберите основной район.', 'Asosiy tumanni tanlang.'],
    'rg.eStores': ['Number of stores must be between 1 and 500.', 'Количество магазинов — от 1 до 500.', 'Do‘konlar soni 1 dan 500 gacha bo‘lishi kerak.'], 'rg.eCats': ['Choose at least one category.', 'Выберите хотя бы одну категорию.', 'Kamida bitta toifani tanlang.'],
    'rg.eConfirm': ['Please confirm the declaration.', 'Подтвердите заявление.', 'Bayonotni tasdiqlang.'], 'rg.doneT': ['Registration saved', 'Заявка сохранена', 'Ariza saqlandi'], 'rg.ref': ['Reference {r}', 'Номер заявки {r}', 'Ariza raqami {r}'],
    'rg.pending': ['Pending verification', 'Ожидает проверки', 'Tekshiruv kutilmoqda'],
    'rg.doneD': ['This demo has no server, so the registration is stored only in this browser. A NARX admin can approve it in Admin → Retailers on this device.', 'В демо нет сервера: заявка хранится только в этом браузере. Админ NARX может одобрить её в разделе Админ → Продавцы на этом устройстве.', 'Demoda server yo‘q: ariza faqat shu brauzerda saqlanadi. NARX admini uni shu qurilmada Admin → Sotuvchilar bo‘limida tasdiqlashi mumkin.'],
    'rg.toDash': ['Explore the demo dashboard', 'Открыть демо-кабинет', 'Demo kabinetni ko‘rish'], 'rg.toBiz': ['Back to business', 'Назад к разделу', 'Biznes bo‘limiga'],
    'db.sub': ['Independent grocery · {d}', 'Независимый магазин · {d}', 'Mustaqil do‘kon · {d}'], 'db.verified': ['Verified business (demo)', 'Проверенный бизнес (демо)', 'Tasdiqlangan biznes (demo)'], 'db.fictional': ['Fictional demo retailer', 'Вымышленный демо-продавец', 'O‘ylab topilgan demo sotuvchi'],
    'db.tOverview': ['Overview', 'Обзор', 'Umumiy'], 'db.tPrices': ['Prices and stock', 'Цены и наличие', 'Narx va mavjudlik'], 'db.tCsv': ['CSV import / export', 'Импорт / экспорт CSV', 'CSV import / eksport'], 'db.tLoc': ['Locations', 'Точки продаж', 'Manzillar'], 'db.tAn': ['Analytics', 'Аналитика', 'Tahlil'],
    'db.listed': ['Listed products', 'Товары в каталоге', 'Ro‘yxatdagi mahsulotlar'], 'db.unavail': ['{n} marked unavailable', 'нет в наличии: {n}', '{n} tasi mavjud emas'], 'db.pending': ['Prices awaiting moderation', 'Цены на модерации', 'Moderatsiyadagi narxlar'],
    'db.pendingD': ['shown publicly once approved', 'появятся после одобрения', 'tasdiqlangach ko‘rsatiladi'], 'db.cheapest': ['Lowest listed in market', 'Самая низкая цена на рынке', 'Bozordagi eng past narx'], 'db.products': ['products', 'товаров', 'mahsulot'],
    'db.below': ['Below market median', 'Ниже медианы рынка', 'Bozor medianasidan past'], 'db.above': ['{n} above median', 'выше медианы: {n}', '{n} tasi medianadan yuqori'],
    'db.yourPrice': ['Your price', 'Ваша цена', 'Narxingiz'], 'db.median': ['Market median', 'Медиана рынка', 'Bozor medianasi'], 'db.vsMed': ['vs median', 'к медиане', 'medianaga nisbatan'], 'db.rank': ['Your rank', 'Ваше место', 'O‘rningiz'],
    'db.rankV': ['{r} of {n}', '{r} из {n}', '{n} tadan {r}'], 'db.lastUpd': ['Last update', 'Обновлено', 'Yangilangan'],
    'db.editNote': ['Price edits go to NARX moderation and show as verified once approved. Stock changes apply immediately on this device.', 'Изменения цен проходят модерацию NARX. Изменения наличия применяются сразу на этом устройстве.', 'Narx o‘zgarishlari NARX moderatsiyasidan o‘tadi. Mavjudlik o‘zgarishlari shu qurilmada darhol qo‘llanadi.'],
    'db.curPub': ['Current public price', 'Текущая цена', 'Joriy narx'], 'db.newPrice': ['New price (UZS)', 'Новая цена (сум)', 'Yangi narx (so‘m)'], 'db.available': ['Stock', 'Наличие', 'Mavjudlik'], 'db.inStock': ['In stock', 'В наличии', 'Mavjud'],
    'db.submit': ['Submit', 'Отправить', 'Yuborish'], 'db.chgPending': ['Change pending: {p}', 'На модерации: {p}', 'Moderatsiyada: {p}'], 'db.addT': ['Add a product you sell', 'Добавить товар', 'Sotadigan mahsulotni qo‘shish'],
    'db.prod': ['Product', 'Товар', 'Mahsulot'], 'db.priceU': ['Price (UZS)', 'Цена (сум)', 'Narx (so‘m)'], 'db.subMod': ['Submit for moderation', 'Отправить на модерацию', 'Moderatsiyaga yuborish'],
    'db.notInCat': ['Product not in the catalogue? The NARX team adds new products after checking brand, pack size and barcode.', 'Нет товара в каталоге? Команда NARX добавляет товары после проверки бренда, упаковки и штрихкода.', 'Mahsulot katalogda yo‘qmi? NARX jamoasi brend, qadoq va shtrix-kodni tekshirib qo‘shadi.'],
    'db.okPrice': ['Price saved for moderation (on this device)', 'Цена отправлена на модерацию (на этом устройстве)', 'Narx moderatsiyaga saqlandi (shu qurilmada)'], 'db.errPrice': ['Enter a valid price in UZS', 'Укажите корректную цену в сумах', 'To‘g‘ri narxni so‘mda kiriting'],
    'db.inStockT': ['Marked in stock', 'Отмечено: в наличии', 'Mavjud deb belgilandi'], 'db.unavailT': ['Marked out of stock — hidden from comparisons on this device', 'Отмечено: нет в наличии — скрыто из сравнений на этом устройстве', 'Mavjud emas — shu qurilmada solishtirishdan yashirildi'],
    'db.upT': ['Upload a price list', 'Загрузить прайс-лист', 'Narxlar ro‘yxatini yuklash'], 'db.upD': ['CSV with columns product_id, store_id, price, currency, pack_size. Every row is validated before anything is submitted.', 'CSV со столбцами product_id, store_id, price, currency, pack_size. Каждая строка проверяется до отправки.', 'product_id, store_id, price, currency, pack_size ustunli CSV. Har bir qator yuborishdan oldin tekshiriladi.'],
    'db.choose': ['Choose CSV file', 'Выбрать CSV-файл', 'CSV faylni tanlash'], 'db.sample': ['Try the sample file (contains deliberate errors)', 'Проверить на примере (с намеренными ошибками)', 'Namuna faylni sinash (ataylab xatolar bor)'],
    'db.tmplT': ['Template', 'Шаблон', 'Shablon'], 'db.copyT': ['Copy template', 'Копировать шаблон', 'Shablonni nusxalash'], 'db.dlT': ['Download template', 'Скачать шаблон', 'Shablonni yuklab olish'],
    'db.ids': ['Your store ID: {s}. Product IDs appear in each product page address.', 'ID вашего магазина: {s}. ID товаров — в адресе страницы товара.', 'Do‘kon ID: {s}. Mahsulot ID si mahsulot sahifasi manzilida.'],
    'db.expT': ['Export your current prices', 'Экспорт текущих цен', 'Joriy narxlarni eksport qilish'], 'db.expD': ['Download your listed products and latest public prices as CSV.', 'Скачайте свои товары и последние цены в CSV.', 'Mahsulotlaringiz va so‘nggi narxlarni CSV sifatida yuklab oling.'], 'db.exp': ['Export CSV', 'Экспорт CSV', 'CSV eksport'],
    'db.tooBig': ['File too large (max 2 MB)', 'Файл слишком большой (макс. 2 МБ)', 'Fayl juda katta (maks. 2 MB)'], 'db.readErr': ['Could not read file', 'Не удалось прочитать файл', 'Faylni o‘qib bo‘lmadi'],
    'db.submitN': ['Submit {n} valid rows for moderation', 'Отправить на модерацию строк: {n}', '{n} ta to‘g‘ri qatorni moderatsiyaga yuborish'], 'db.sentN': ['{n} prices saved for moderation', 'На модерацию отправлено цен: {n}', '{n} ta narx moderatsiyaga saqlandi'],
    'db.locT': ['Location', 'Точка', 'Manzil'], 'db.address': ['Address', 'Адрес', 'Manzil'], 'db.map': ['Map', 'Карта', 'Xarita'], 'db.status': ['Status', 'Статус', 'Holat'], 'db.notVer': ['Not verified', 'Не проверен', 'Tekshirilmagan'],
    'db.pendingS': ['Pending', 'Ожидает', 'Kutilmoqda'], 'db.live': ['Live', 'Активна', 'Faol'], 'db.review': ['Pending review', 'На проверке', 'Tekshiruvda'], 'db.approved': ['Approved', 'Одобрено', 'Tasdiqlandi'],
    'db.branch': ['Branch name', 'Название точки', 'Filial nomi'], 'db.branchPh': ['e.g. Second shop', 'например, второй магазин', 'masalan, ikkinchi do‘kon'], 'db.reqLoc': ['Request new location', 'Добавить точку', 'Yangi manzil so‘rash'],
    'db.locOk': ['Location request saved for review', 'Заявка на точку сохранена', 'Manzil so‘rovi saqlandi'], 'db.locErr': ['Enter a branch name', 'Укажите название точки', 'Filial nomini kiriting'],
    'db.anCat': ['Your prices vs market median, by category', 'Ваши цены и медиана рынка по категориям', 'Narxlaringiz va bozor medianasi, toifalar bo‘yicha'], 'db.anCatD': ['Negative = cheaper than the median store.', 'Минус — дешевле медианного магазина.', 'Minus — median do‘kondan arzonroq.'],
    'db.anVs': ['Your price vs market', 'Ваша цена и рынок', 'Narxingiz va bozor'], 'db.you': ['Your price', 'Ваша цена', 'Narxingiz'], 'db.mkt': ['Market median', 'Медиана рынка', 'Bozor medianasi'],
    'csv.valid': ['{n} valid', 'корректных: {n}', '{n} ta to‘g‘ri'], 'csv.bad': ['{n} with errors', 'с ошибками: {n}', '{n} ta xato'], 'csv.checked': ['{n} rows checked', 'проверено строк: {n}', '{n} ta qator tekshirildi'],
    'csv.line': ['Line', 'Строка', 'Qator'], 'csv.row': ['Row', 'Данные', 'Ma’lumot'], 'csv.result': ['Result', 'Результат', 'Natija'], 'csv.ok': ['OK', 'OK', 'OK'],
    'csv.eMissing': ['Missing product', 'Не указан товар', 'Mahsulot ko‘rsatilmagan'], 'csv.eUnknown': ['Unknown product ID', 'Неизвестный ID товара', 'Noma’lum mahsulot ID'], 'csv.eStore': ['Unknown or missing store / retailer', 'Неизвестный или пустой магазин', 'Noma’lum yoki bo‘sh do‘kon'],
    'csv.eNotYours': ['Store is not in your account', 'Магазин не из вашего аккаунта', 'Do‘kon hisobingizga tegishli emas'], 'csv.ePrice': ['Invalid price', 'Неверная цена', 'Narx noto‘g‘ri'], 'csv.eHigh': ['Price too high — check zeros', 'Слишком высокая цена — проверьте нули', 'Narx juda yuqori — nollarni tekshiring'],
    'csv.eCur': ['Invalid currency (only UZS)', 'Неверная валюта (только UZS)', 'Valyuta noto‘g‘ri (faqat UZS)'], 'csv.ePack': ['Package size does not match catalogue ({p})', 'Упаковка не совпадает с каталогом ({p})', 'Qadoq katalogga mos emas ({p})'],
    'csv.eDup': ['Duplicate row for this product and store', 'Дубликат строки для товара и магазина', 'Mahsulot va do‘kon uchun takroriy qator'], 'csv.eEmpty': ['The file is empty.', 'Файл пуст.', 'Fayl bo‘sh.'],
    'csv.eCols': ['Missing required columns. Expected: product_id, store_id, price, currency, pack_size.', 'Нет обязательных столбцов: product_id, store_id, price, currency, pack_size.', 'Majburiy ustunlar yo‘q: product_id, store_id, price, currency, pack_size.']
  };

  // Catalogue names: [Russian, Uzbek]
  const PN = {
    'milk-toza-1l': ['Молоко пастеризованное 2,5%', 'Pasterizatsiyalangan sut 2,5%'], 'milk-toza-900ml': ['Молоко пастеризованное 2,5%', 'Pasterizatsiyalangan sut 2,5%'], 'milk-dala-1l': ['Молоко пастеризованное 3,2%', 'Pasterizatsiyalangan sut 3,2%'],
    'milk-loose-1l': ['Молоко фермерское, разливное', 'Fermer suti, quyma'], 'kefir-toza-1l': ['Кефир 2,5%', 'Kefir 2,5%'], 'qatiq-dala-500': ['Катык', 'Qatiq'],
    'eggs-c1-10': ['Яйца куриные С1', 'Tovuq tuxumi C1'], 'eggs-c0-10': ['Яйца куриные С0 (крупные)', 'Tovuq tuxumi C0 (yirik)'], 'eggs-tray-30': ['Яйца куриные, лоток', 'Tovuq tuxumi, lotok'],
    'rice-devzira-1kg': ['Рис девзира', 'Devzira guruch'], 'rice-devzira-800g': ['Рис девзира', 'Devzira guruch'], 'rice-devzira-loose': ['Рис девзира, развесной', 'Devzira guruch, tortib'],
    'rice-lazer-1kg': ['Рис лазер', 'Lazer guruch'], 'rice-lazer-5kg': ['Рис лазер', 'Lazer guruch'], 'buckwheat-zamin-900': ['Гречка', 'Grechka'],
    'flour-premium-2kg': ['Мука пшеничная, высший сорт', 'Bug‘doy uni, oliy nav'], 'flour-first-2kg': ['Мука пшеничная, первый сорт', 'Bug‘doy uni, birinchi nav'], 'flour-premium-1kg': ['Мука пшеничная, высший сорт', 'Bug‘doy uni, oliy nav'],
    'pasta-spaghetti-400': ['Спагетти', 'Spagetti'], 'oil-sunflower-1l': ['Масло подсолнечное рафинированное', 'Kungaboqar yog‘i, tozalangan'], 'oil-sunflower-900': ['Масло подсолнечное рафинированное', 'Kungaboqar yog‘i, tozalangan'],
    'oil-cotton-1l': ['Масло хлопковое рафинированное', 'Paxta yog‘i, tozalangan'], 'sugar-1kg': ['Сахар белый', 'Oq shakar'], 'salt-1kg': ['Соль йодированная', 'Yodlangan tuz'],
    'bread-non': ['Тандырная лепёшка', 'Tandir non'], 'bread-loaf-500': ['Хлеб белый, батон', 'Oq non, baton'], 'potatoes-1kg': ['Картофель', 'Kartoshka'], 'onions-1kg': ['Лук репчатый', 'Piyoz'],
    'tomatoes-1kg': ['Помидоры', 'Pomidor'], 'carrots-1kg': ['Морковь жёлтая', 'Sariq sabzi'], 'apples-1kg': ['Яблоки Голден', 'Olma, Golden'], 'bananas-1kg': ['Бананы', 'Banan'],
    'beef-1kg': ['Говядина без кости', 'Mol go‘shti, suyaksiz'], 'chicken-breast-1kg': ['Филе куриной грудки', 'Tovuq to‘shi filesi'], 'fish-carp-1kg': ['Карп свежий', 'Zog‘ora baliq, yangi'],
    'water-buloq-1500': ['Вода питьевая негазированная', 'Gazsiz ichimlik suvi'], 'juice-apple-1l': ['Сок яблочный', 'Olma sharbati'], 'tea-green-100': ['Чай зелёный листовой', 'Ko‘k choy, bargli'],
    'coffee-instant-100': ['Кофе растворимый', 'Eriydigan qahva'], 'soda-cola-1500': ['Газированный напиток кола', 'Gazli ichimlik, kola'], 'laundry-oqlik-3kg': ['Стиральный порошок, автомат', 'Kir yuvish kukuni, avtomat'],
    'dish-tozauy-500': ['Средство для мытья посуды', 'Idish yuvish vositasi'], 'bleach-tozauy-1l': ['Отбеливатель', 'Oqartiruvchi vosita'], 'soap-yumshoq-4': ['Мыло туалетное, 4 шт.', 'Sovun, 4 dona'],
    'toothpaste-100': ['Зубная паста, мята', 'Tish pastasi, yalpiz'], 'toilet-yumshoq-4': ['Туалетная бумага, 4 рулона', 'Hojatxona qog‘ozi, 4 rulon']
  };
  const CN = {
    groceries: ['Продукты', 'Oziq-ovqat'], drinks: ['Напитки', 'Ichimliklar'], household: ['Товары для дома', 'Uy-ro‘zg‘or buyumlari'], dairy: ['Молочные продукты', 'Sut mahsulotlari'],
    eggs: ['Яйца', 'Tuxum'], meat: ['Мясо и птица', 'Go‘sht va parranda'], fish: ['Рыба', 'Baliq'], grains: ['Рис и крупы', 'Guruch va yormalar'], flour: ['Мука и выпечка', 'Un va pishiriq'],
    pasta: ['Макароны', 'Makaron'], oil: ['Растительное масло', 'O‘simlik yog‘i'], 'sugar-salt': ['Сахар и соль', 'Shakar va tuz'], bakery: ['Хлеб и выпечка', 'Non va pishiriqlar'],
    fruits: ['Фрукты', 'Mevalar'], vegetables: ['Овощи', 'Sabzavotlar'], water: ['Вода', 'Suv'], juice: ['Соки', 'Sharbatlar'], tea: ['Чай', 'Choy'], coffee: ['Кофе', 'Qahva'],
    'soft-drinks': ['Газированные напитки', 'Gazli ichimliklar'], cleaning: ['Чистящие средства', 'Tozalash vositalari'], laundry: ['Средства для стирки', 'Kir yuvish vositalari'],
    hygiene: ['Личная гигиена', 'Shaxsiy gigiyena'], paper: ['Бумажные товары', 'Qog‘oz mahsulotlari']
  };
  const VN = {
    '2.5% fat': ['2,5% жирности', '2,5% yog‘li'], '3.2% fat': ['3,2% жирности', '3,2% yog‘li'], 'Unpasteurised': ['Непастеризованное', 'Pasterizatsiyalanmagan'], 'Classic': ['Классический', 'Klassik'],
    'Grade C1': ['Категория С1', 'C1 toifa'], 'Grade C0': ['Категория С0', 'C0 toifa'], 'Ungraded': ['Без категории', 'Toifasiz'], 'Devzira': ['Девзира', 'Devzira'], 'Lazer': ['Лазер', 'Lazer'],
    'Standard': ['Стандарт', 'Standart'], 'Premium': ['Высший сорт', 'Oliy nav'], 'First grade': ['Первый сорт', 'Birinchi nav'], 'Durum wheat': ['Твёрдые сорта пшеницы', 'Qattiq bug‘doy'],
    'Sunflower': ['Подсолнечное', 'Kungaboqar'], 'Cottonseed': ['Хлопковое', 'Paxta'], 'Refined': ['Рафинированный', 'Tozalangan'], 'Iodised': ['Йодированная', 'Yodlangan'], 'Tandir': ['Тандырная', 'Tandir'],
    'Loaf': ['Батон', 'Baton'], 'Loose': ['Развесной', 'Tortib sotiladi'], 'Golden': ['Голден', 'Golden'], 'Imported': ['Импорт', 'Import'], 'Boneless': ['Без кости', 'Suyaksiz'], 'Fillet': ['Филе', 'File'],
    'Fresh': ['Свежий', 'Yangi'], 'Still': ['Негазированная', 'Gazsiz'], 'Apple': ['Яблочный', 'Olma'], 'Green': ['Зелёный', 'Ko‘k'], 'Instant': ['Растворимый', 'Eriydigan'], 'Cola': ['Кола', 'Kola'],
    'Automatic': ['Автомат', 'Avtomat'], 'Lemon': ['Лимон', 'Limon'], 'Chlorine': ['С хлором', 'Xlorli'], 'Bar': ['Брусок', 'Bo‘lak'], 'Mint': ['Мята', 'Yalpiz'], '2-ply': ['2-слойная', '2 qatlamli']
  };
  const DN = {
    Chilanzar: ['Чиланзар', 'Chilonzor'], Yunusabad: ['Юнусабад', 'Yunusobod'], Mirabad: ['Мирабад', 'Mirobod'], Shaykhantakhur: ['Шайхантахур', 'Shayxontohur'], Yakkasaray: ['Яккасарай', 'Yakkasaroy'],
    Sergeli: ['Сергели', 'Sergeli'], 'Mirzo Ulugbek': ['Мирзо-Улугбек', 'Mirzo Ulug‘bek'], Uchtepa: ['Учтепа', 'Uchtepa'], Yashnabad: ['Яшнабад', 'Yashnobod'], Almazar: ['Алмазар', 'Olmazor'],
    Bektemir: ['Бектемир', 'Bektemir'], Yangihayot: ['Янгихаёт', 'Yangihayot'], Samarkand: ['Самарканд', 'Samarqand'], Bukhara: ['Бухара', 'Buxoro'], Andijan: ['Андижан', 'Andijon'], Fergana: ['Фергана', 'Farg‘ona'], Namangan: ['Наманган', 'Namangan']
  };
  const RN = {
    r1: ['Сеть супермаркетов A', 'A supermarketlar tarmog‘i'], r2: ['Сеть супермаркетов B', 'B supermarketlar tarmog‘i'], r3: ['Гипермаркет C', 'C gipermarketi'], r4: ['Магазин у дома D', 'D mahalla do‘koni'],
    r5: ['Минимаркет E', 'E minimarketi'], r6: ['Магазинчик H', 'H do‘konchasi'], r7: ['Ряды базара F', 'F bozor rastalari'], r8: ['Ряды базара G', 'G bozor rastalari']
  };
  const RF = {
    'Supermarket chain': ['Сеть супермаркетов', 'Supermarketlar tarmog‘i'], 'Hypermarket / cash & carry': ['Гипермаркет / cash & carry', 'Gipermarket / ulgurji'], 'Independent grocery': ['Независимый магазин', 'Mustaqil do‘kon'],
    'Corner shop': ['Магазин у дома', 'Mahalla do‘koni'], 'Traditional bazaar (vendor row)': ['Традиционный базар (торговый ряд)', 'An’anaviy bozor (savdo rastasi)'], 'Mini-market': ['Минимаркет', 'Minimarket']
  };
  const DESC = {
    milk: ['Коровье молоко. Точным совпадением считается только одинаковая жирность и упаковка; другие объёмы показаны отдельно в пересчёте на литр.', 'Sigir suti. Faqat bir xil yog‘lilik va qadoq aniq moslik hisoblanadi; boshqa hajmlar litr hisobida alohida ko‘rsatiladi.'],
    rice: ['Рис продаётся в пачках и на развес. Сорта девзира и лазер — разные товары, NARX их не объединяет.', 'Guruch qadoqda va tortib sotiladi. Devzira va lazer — turli mahsulotlar, NARX ularni birlashtirmaydi.'],
    eggs: ['Яйца различаются по категории (С0 крупнее С1). Цены пересчитаны на 10 яиц; лотки и упаковки не считаются одинаковыми.', 'Tuxumlar toifaga ko‘ra farqlanadi (C0 C1 dan yirik). Narxlar 10 ta tuxum hisobida; lotok va qadoqlar bir xil hisoblanmaydi.'],
    flour: ['Пшеничная мука. Высший и первый сорт — разное качество и показаны отдельно.', 'Bug‘doy uni. Oliy va birinchi nav — turli sifat, alohida ko‘rsatiladi.'],
    oil: ['Рафинированное растительное масло. Подсолнечное и хлопковое — похожие товары, а не одинаковые.', 'Tozalangan o‘simlik yog‘i. Kungaboqar va paxta yog‘i — o‘xshash, lekin bir xil emas.'],
    bread: ['Хлеб продаётся поштучно или на вес; размер лепёшки зависит от пекарни.', 'Non dona yoki vazn bo‘yicha sotiladi; non hajmi novvoyxonaga bog‘liq.'],
    _fresh: ['Свежие продукты на вес. Качество и происхождение у продавцов разное, поэтому цены ориентировочные.', 'Tortib sotiladigan yangi mahsulotlar. Sifat va kelib chiqishi har xil, shuning uchun narxlar taxminiy.'],
    _default: ['Упакованный товар. Цены пересчитаны на стандартную единицу, чтобы честно сравнивать разные упаковки.', 'Qadoqlangan mahsulot. Turli qadoqlarni adolatli solishtirish uchun narxlar standart birlikka keltirilgan.']
  };
  const MON = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'], uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'] };
  window.NARX_I18N = { T, PN, CN, VN, DN, RN, RF, DESC, MON, LANGS: ['en', 'ru', 'uz'] };
})();

;
/* js/i18n-real.js */
/* Translations for real retailer data, Products, Stores, methodology and Retailer Price Management (EN / RU / UZ). */
(function () {
  'use strict';
  const L = window.NARX_I18N;
  const T = {
    // global messaging
    'hero.title': ['Compare grocery prices. Shop smarter.', 'Сравнивайте цены на продукты. Покупайте выгоднее.', 'Oziq-ovqat narxlarini solishtiring. Oqilona xarid qiling.'],
    'hero.sub': ['Real prices from Korzinka, Makro, Baraka Market and Magnit, compared per pack and per kilo, each with its source and date. Other stores are clearly labelled demo data.', 'Реальные цены Korzinka, Makro, Baraka Market и Magnit: сравнение за упаковку и за килограмм, у каждой цены указаны источник и дата. Остальные магазины помечены как демо-данные.', 'Korzinka, Makro, Baraka Market va Magnit’ning haqiqiy narxlari: qadoq va kilogramm bo‘yicha solishtiring, har bir narxning manbasi va sanasi ko‘rsatilgan. Boshqa do‘konlar demo ma’lumot deb belgilangan.'],
    'demo.banner2': ['Korzinka, Makro, Baraka Market and Magnit prices are real, published by the retailers and last checked on 25 Dec 2026. Other stores are labelled demo data.', 'Цены Korzinka, Makro, Baraka Market и Magnit реальные: опубликованы сетями, последняя проверка 25 дек 2026. Остальные магазины помечены как демо-данные.', 'Korzinka, Makro, Baraka Market va Magnit narxlari haqiqiy: tarmoqlar e’lon qilgan, oxirgi tekshiruv 25-dek 2026. Boshqa do‘konlar demo ma’lumot deb belgilangan.'],

    'legal.methodB': ['Korzinka prices come from its official catalogue, Makro prices from the promotions on its website, Baraka Market prices from its discount catalogue and Magnit prices from its website (Tashkent City shop). Each has a source link, the collection time and, where the chain gives them, the offer dates. Third-party aggregators are only cross-checks. Full details: How we collect data.', 'Цены Korzinka взяты из официального каталога, цены Makro из акций на официальном сайте, цены Baraka Market из её каталога скидок, цены Magnit с его сайта (магазин Tashkent City). У каждой есть ссылка на источник, время сбора и, если сеть их указала, даты акции. Сторонние агрегаторы нужны только для сверки. Подробнее: «Как мы собираем данные».', 'Korzinka narxlari rasmiy katalogdan, Makro narxlari rasmiy saytdagi aksiyalardan, Baraka Market narxlari chegirmalar katalogidan, Magnit narxlari uning saytidan (Tashkent City do‘koni) olingan. Har birida manba havolasi, yig‘ilgan vaqt va tarmoq ko‘rsatgan bo‘lsa, aksiya sanalari bor. Uchinchi tomon agregatorlari faqat solishtirish uchun. Batafsil: «Ma’lumotlarni qanday yig‘amiz».'],
    'notice': ['Korzinka, Makro, Baraka Market and Magnit prices are as published by the retailers in their catalogue or on their website and can differ in a specific shop. Prices from other stores are illustrative demo data. Check the shelf price before you buy.', 'Цены Korzinka, Makro, Baraka Market и Magnit такие, как их опубликовали сети в каталоге или на сайте; в конкретном магазине они могут отличаться. Цены других магазинов — условные демо-данные. Проверяйте цену на полке перед покупкой.', 'Korzinka, Makro, Baraka Market va Magnit narxlari tarmoqlar katalog yoki saytda e’lon qilganidek; muayyan do‘konda farq qilishi mumkin. Boshqa do‘konlar narxlari shartli demo ma’lumotlar. Xariddan oldin peshtaxtadagi narxni tekshiring.'],
    'lang.admin': ['', 'Консоль администратора — внутренний инструмент NARX. Разделы «Цены сетей» и «Мастер импорта» переведены, остальные разделы на английском.', 'Admin konsoli — NARX’ning ichki vositasi. «Tarmoq narxlari» va «Import ustasi» bo‘limlari tarjima qilingan, qolganlari ingliz tilida.'],
    'nav.products': ['Products', 'Товары', 'Mahsulotlar'],
    'w.day': ['day|days', 'день|дня|дней', 'kun'],
    'c.newTab': [' (opens in a new tab)', ' (откроется в новой вкладке)', ' (yangi oynada ochiladi)'],
    'c.retailer': ['Retailer', 'Сеть', 'Tarmoq'], 'c.product': ['Product', 'Товар', 'Mahsulot'], 'c.confirm': ['Confirm', 'Подтвердить', 'Tasdiqlash'],
    'c.listedAt': ['Listed at', 'Цена в', 'Narx:'], 'c.unitNA': ['Unit price unavailable: pack size not stated', 'Цена за единицу недоступна: не указана фасовка', 'Birlik narxi yo‘q: qadoq hajmi ko‘rsatilmagan'],
    'c.sizeNA': ['size not stated', 'фасовка не указана', 'hajmi ko‘rsatilmagan'], 'c.promoFrom': ['Promotion starts {d}', 'Акция с {d}', 'Aksiya {d} dan'],
    'c.illus': ['Illustration for {n} (retailer photo not copied)', 'Иллюстрация: {n} (фото сети не копируется)', 'Rasm: {n} (tarmoq surati ko‘chirilmagan)'],
    'u.perKg': ['sold by weight, per kg', 'на развес, за кг', 'tortib sotiladi, kg uchun'], 'u.size': ['size {n}', 'размер {n}', '{n}-o‘lcham'],


    // freshness
    'fr.fresh': ['Fresh', 'Свежая', 'Yangi'], 'fr.recent': ['Recent', 'Недавняя', 'Yaqinda'], 'fr.aging': ['Aging', 'Стареет', 'Eskirmoqda'], 'fr.outdated': ['Outdated', 'Устарела', 'Eskirgan'],

    // the eight status labels
    'sl.catalogue': ['Official Catalogue', 'Официальный каталог', 'Rasmiy katalog'],
    'sl.catalogue.d': ['Published in the retailer’s own catalogue. A chain-wide price, not confirmed at every branch.', 'Опубликована в каталоге самой сети. Цена для всей сети, не подтверждена в каждом филиале.', 'Tarmoqning o‘z katalogida e’lon qilingan. Butun tarmoq narxi, har bir filialda tasdiqlanmagan.'],
    'sl.online': ['Official Online Listing', 'Официальный сайт', 'Rasmiy sayt'],
    'sl.online.d': ['Listed by the retailer on its own website. Not checked in a specific store.', 'Указана сетью на её собственном сайте. В конкретном магазине не проверялась.', 'Tarmoq o‘z saytida ko‘rsatgan. Muayyan do‘konda tekshirilmagan.'],
    'sl.aggregator': ['Aggregator Reported', 'Данные агрегатора', 'Agregator ma’lumoti'],
    'sl.aggregator.d': ['Collected from a third-party price site. Never presented as the retailer’s official price.', 'Взято со стороннего сайта цен. Никогда не выдаётся за официальную цену сети.', 'Uchinchi tomon narx saytidan olingan. Hech qachon tarmoqning rasmiy narxi sifatida ko‘rsatilmaydi.'],
    'sl.community': ['Community Reported', 'От покупателей', 'Xaridorlardan'],
    'sl.community.d': ['Submitted by a shopper and approved by a moderator. Location not verified.', 'Прислано покупателем и одобрено модератором. Место не проверено.', 'Xaridor yuborgan va moderator tasdiqlagan. Joyi tekshirilmagan.'],
    'sl.verified': ['Store Verified', 'Проверено в магазине', 'Do‘konda tekshirilgan'],
    'sl.verified.d': ['Checked against a shelf tag or receipt by an authorised verifier.', 'Сверено с ценником или чеком уполномоченным проверяющим.', 'Vakolatli tekshiruvchi narx yorlig‘i yoki chek bilan solishtirgan.'],
    'sl.estimated': ['Estimated', 'Оценка', 'Taxminiy'],
    'sl.estimated.d': ['A statistical estimate, not an exact product listing.', 'Статистическая оценка, а не точная цена товара.', 'Statistik baho, mahsulotning aniq narxi emas.'],
    'sl.outdated': ['Outdated', 'Устарела', 'Eskirgan'],
    'sl.outdated.d': ['Too old, or the promotion has ended. Never shown as a current price.', 'Слишком старая цена или акция закончилась. Никогда не показывается как текущая.', 'Juda eski yoki aksiya tugagan. Hech qachon joriy narx sifatida ko‘rsatilmaydi.'],
    'sl.demo': ['Demo Data', 'Демо-данные', 'Demo ma’lumot'],
    'sl.demo.d': ['Fictional data for demonstration. Not a real price.', 'Вымышленные данные для демонстрации. Не реальная цена.', 'Namoyish uchun to‘qima ma’lumot. Haqiqiy narx emas.'],
    'rp.approvedBy': ['Moderator approved', 'Одобрено модератором', 'Moderator tasdiqlagan'], 'rp.corrected': ['Corrected', 'Исправлено', 'Tuzatilgan'],

    // channels
    'ch.kz-cat': ['Catalogue · Korzinka supermarkets', 'Каталог · супермаркеты Korzinka', 'Katalog · Korzinka supermarketlari'],
    'bm.delivery': ['online delivery', 'онлайн-доставка', 'onlayn yetkazib berish'],
    'ch.kzgo-cat': ['Catalogue · online delivery only', 'Каталог · только доставка', 'Katalog · faqat yetkazib berish'],
    'ch.mk-net': ['Website promotions · whole network', 'Акции на сайте · вся сеть', 'Saytdagi aksiyalar · butun tarmoq'],
    'ch.bk-net': ['Discount catalogue · whole network', 'Каталог скидок · вся сеть', 'Chegirmalar katalogi · butun tarmoq'],
    'ch.mk-tash': ['Website promotions · Tashkent and region', 'Акции на сайте · Ташкент и область', 'Saytdagi aksiyalar · Toshkent va viloyat'],
    'ch.kzm-ch': ['Uploaded listings', 'Загруженные данные', 'Yuklangan ma’lumotlar'],
    'ch.kind.community': ['Shopper reports', 'Сообщения покупателей', 'Xaridorlar xabarlari'], 'ch.kind.aggregator': ['Third-party aggregator', 'Сторонний агрегатор', 'Uchinchi tomon agregatori'], 'ch.kind.verified': ['Checked in store', 'Проверено в магазине', 'Do‘konda tekshirilgan'],
    'ch.chainWide': ['Chain-wide listing', 'Для всей сети', 'Butun tarmoq uchun'], 'ch.regionWide': ['Tashkent and region', 'Ташкент и область', 'Toshkent va viloyat'],
    'ch.communityWhere': ['Branch not verified', 'Филиал не проверен', 'Filial tekshirilmagan'], 'ch.aggWhere': ['Branch not established', 'Филиал не установлен', 'Filial aniqlanmagan'], 'ch.verWhere': ['Branch in record', 'Филиал указан в записи', 'Filial yozuvda ko‘rsatilgan'],

    // promotions
    'pr.ended': ['Promotion ended', 'Акция закончилась', 'Aksiya tugagan'], 'pr.endedOn': ['Promotion ended on {d}', 'Акция закончилась {d}', 'Aksiya {d} da tugagan'],
    'pr.noDates': ['No dates published', 'Даты не опубликованы', 'Sanalar e’lon qilinmagan'], 'pr.startsOn': ['Starts {d}', 'С {d}', '{d} dan'], 'pr.endsToday': ['Ends today', 'Заканчивается сегодня', 'Bugun tugaydi'],
    'pr.daysLeft': ['{n} left', 'Осталось: {n}', '{n} qoldi'], 'pr.basisIssue': ['Dates of the catalogue issue', 'Даты выпуска каталога', 'Katalog sonining sanalari'], 'pr.basisItem': ['Dates stated for this item', 'Даты, указанные для товара', 'Mahsulot uchun ko‘rsatilgan sanalar'],
    'pr.mechNoDisc': ['multi-buy offer, no discount % calculated', 'акция на несколько штук, скидка в % не рассчитывается', 'bir nechta dona aksiyasi, chegirma % hisoblanmaydi'],
    'pr.was': ['Was', 'Было', 'Avval'], 'pr.noReduction': ['Same as regular price', 'Равна обычной цене', 'Oddiy narx bilan bir xil'], 'pr.noRegular': ['No regular price published', 'Обычная цена не опубликована', 'Oddiy narx e’lon qilinmagan'],
    'pr.statedPct': ['Retailer states −{p}%', 'Сеть указывает −{p}%', 'Tarmoq −{p}% deb ko‘rsatgan'], 'pr.notCurrent': ['Not a current price', 'Не текущая цена', 'Joriy narx emas'],
    'pr.valid': ['Valid', 'Действует', 'Amal qiladi'], 'pr.conditions': ['Conditions', 'Условия', 'Shartlar'], 'pr.upcomingT': ['Upcoming promotions (not yet a current price)', 'Будущие акции (ещё не текущая цена)', 'Kelgusi aksiyalar (hali joriy narx emas)'],
    'pr.promoPrice': ['Promotional price', 'Акционная цена', 'Aksiya narxi'], 'pr.notYet': ['Not counted until it starts', 'Не учитывается до начала', 'Boshlanguncha hisobga olinmaydi'], 'pr.regular': ['Regular', 'Обычная', 'Oddiy'],
    'pr.until': ['until {d}', 'до {d}', '{d} gacha'], 'c.brandNA': ['Brand not stated', 'Бренд не указан', 'Brend ko‘rsatilmagan'],
    'pr.upcoming': ['Upcoming', 'Скоро', 'Kelgusi'], 'pr.discount': ['Discount', 'Скидка', 'Chegirma'],
    'cond.limited_qty': ['Promotional quantity is limited (catalogue terms)', 'Количество акционного товара ограничено (условия каталога)', 'Aksiya mahsuloti soni cheklangan (katalog shartlari)'],
    'cond.go_only': ['Only for online delivery orders in Korzinka’s app — not in stores', 'Только при заказе с доставкой в приложении Korzinka — не в магазинах', 'Faqat Korzinka ilovasida yetkazib berish buyurtmasida — do‘konlarda emas'],
    'cond.per100g': ['The catalogue gives this price per 100 g; NARX shows it per kg (×10)', 'В каталоге цена указана за 100 г; NARX показывает её за кг (×10)', 'Katalogda narx 100 g uchun berilgan; NARX uni 1 kg uchun ko‘rsatadi (×10)'],
    'cond.not_mahalla': ['Catalogue offers are for Korzinka supermarkets; Korzinka Mahalla prices may differ', 'Предложения каталога — для супермаркетов Korzinka; в Korzinka Mahalla цены могут отличаться', 'Katalog takliflari Korzinka supermarketlari uchun; Korzinka Mahalla’da narxlar boshqacha bo‘lishi mumkin'],
    'cond.noLoyalty': ['No loyalty-card condition stated by the source', 'Источник не указывает условий по карте лояльности', 'Manba sodiqlik kartasi shartini ko‘rsatmagan'],

    // real product page
    'rd.type': ['Type', 'Тип', 'Turi'], 'rd.perU': ['per {u}', 'за {u}', '{u} uchun'], 'rd.inName': ['as stated in the name', 'как указано в названии', 'nomida ko‘rsatilganidek'],
    'rd.notPublished': ['not published by the source', 'не опубликован источником', 'manba e’lon qilmagan'], 'rd.photo': ['Photo', 'Фото', 'Surat'], 'rd.onRetailer': ['on the retailer’s site', 'на сайте сети', 'tarmoq saytida'],
    'rd.names': ['Name as listed by the retailer:', 'Название у сети:', 'Tarmoqdagi nomi:'], 'rd.current': ['Current price', 'Текущая цена', 'Joriy narx'],
    'rd.listings': ['Current listings', 'Текущих предложений', 'Joriy takliflar'], 'rd.diffN': ['Spread {d}', 'Разница {d}', 'Farq {d}'], 'rd.single': ['Only one retailer lists it', 'Есть только у одной сети', 'Faqat bitta tarmoqda bor'],
    'rd.collected': ['Collected', 'Собрано', 'Yig‘ilgan'], 'rd.allCurrent': ['All listings current', 'Все предложения актуальны', 'Barcha takliflar joriy'],
    'rd.catalogueNote': ['These are prices the chains published in a catalogue or on a website. Korzinka, Makro and Baraka Market prices apply to the whole chain or region, Magnit prices to its Tashkent City shop. The price and stock in a particular shop may differ.', 'Это цены, которые сети опубликовали в каталоге или на сайте. У Korzinka, Makro и Baraka Market они общие для сети или региона, у Magnit — для магазина Tashkent City. В конкретном магазине цена и наличие могут отличаться.', 'Bular tarmoqlar katalogda yoki saytda e’lon qilgan narxlar. Korzinka, Makro va Baraka Market narxlari butun tarmoq yoki hudud uchun, Magnit narxlari esa Tashkent City do‘koni uchun. Muayyan do‘konda narx va qoldiq farq qilishi mumkin.'],
    'rd.offersT': ['Listings ({n})', 'Предложения ({n})', 'Takliflar ({n})'], 'rd.retailerCh': ['Retailer and channel', 'Сеть и канал', 'Tarmoq va kanal'],
    'rd.section': ['Section: {s}', 'Раздел: {s}', 'Bo‘lim: {s}'], 'rd.collectedAt': ['Collected {t}', 'Собрано {t}', 'Yig‘ilgan: {t}'],
    'rd.noCurrent': ['No current price', 'Нет текущей цены', 'Joriy narx yo‘q'], 'rd.noCurrentD': ['The last published price is no longer current.', 'Последняя опубликованная цена больше не актуальна.', 'Oxirgi e’lon qilingan narx endi joriy emas.'],
    'rd.noCurrentUp': ['A promotion for this product starts later; it is shown below but not counted as a current price.', 'Акция на этот товар начнётся позже: она показана ниже, но не считается текущей ценой.', 'Bu mahsulot aksiyasi keyinroq boshlanadi: u quyida ko‘rsatilgan, lekin joriy narx hisoblanmaydi.'],
    'rd.noCurrentHeld': ['The listing for this product is being checked by a moderator.', 'Предложение по этому товару проверяет модератор.', 'Bu mahsulot taklifini moderator tekshirmoqda.'],
    'rd.heldNote': ['{n} listing(s) for this product are held for moderator review (for example, the pack size in the name and in the listing disagree) and are not shown.', 'Предложений на проверке у модератора: {n} (например, фасовка в названии и в карточке не совпадает). Они не показываются.', 'Moderator tekshiruvidagi takliflar: {n} (masalan, nomdagi va kartochkadagi qadoq hajmi mos emas). Ular ko‘rsatilmaydi.'],
    'rd.mahallaNote': ['No prices are published for Korzinka Mahalla, so NARX shows none and never copies prices from other Korzinka formats.', 'Цены Korzinka Mahalla не публикуются, поэтому NARX их не показывает и не переносит цены из других форматов Korzinka.', 'Korzinka Mahalla narxlari e’lon qilinmaydi, shuning uchun NARX ularni ko‘rsatmaydi va boshqa Korzinka formatlaridan narx ko‘chirmaydi.'],
    'rd.crossT': ['Third-party cross-check', 'Сверка со сторонним источником', 'Uchinchi tomon bilan solishtirish'],
    'rd.crossD': ['An aggregator reported this product. It is shown only as a check and never used as the retailer’s price.', 'Агрегатор сообщил об этом товаре. Это показано только для сверки и никогда не используется как цена сети.', 'Agregator bu mahsulot haqida xabar bergan. Bu faqat solishtirish uchun ko‘rsatiladi va tarmoq narxi sifatida ishlatilmaydi.'],
    'rd.source': ['Source', 'Источник', 'Manba'], 'rd.check': ['Check', 'Сверка', 'Solishtirish'], 'rd.aggCollected': ['Aggregator collected {d}', 'Агрегатор собрал {d}', 'Agregator yig‘gan: {d}'],
    'rd.same': ['Matches the official price', 'Совпадает с официальной ценой', 'Rasmiy narx bilan mos'], 'rd.differs': ['Differs from official {p}', 'Отличается от официальной {p}', 'Rasmiy {p} dan farq qiladi'],
    'rd.histD': ['Every collection adds a new record; nothing is overwritten. History starts {d}.', 'Каждый сбор добавляет новую запись, ничего не перезаписывается. История с {d}.', 'Har bir yig‘ish yangi yozuv qo‘shadi, hech narsa ustidan yozilmaydi. Tarix {d} dan.'],
    'rd.histKeep': ['Corrections by moderators keep the original value in the record’s history.', 'При исправлении модератором исходное значение сохраняется в истории записи.', 'Moderator tuzatganda asl qiymat yozuv tarixida saqlanadi.'],
    'rd.batch': ['Import batch', 'Партия импорта', 'Import partiyasi'],
    'rd.cmpT': ['Compare by unit price', 'Сравнение по цене за единицу', 'Birlik narxi bo‘yicha solishtirish'],
    'rd.cmpD': ['Other products of the same type, from any retailer, ranked by price per {u}. They are different products (brand, variant or pack), so this is a guide, not a like-for-like saving.', 'Другие товары того же типа в любых сетях, по цене за {u}. Это другие товары (бренд, вариант или упаковка), поэтому это ориентир, а не экономия на том же товаре.', 'Har qanday tarmoqdagi shu turdagi boshqa mahsulotlar, {u} narxi bo‘yicha. Ular boshqa mahsulotlar (brend, variant yoki qadoq), shuning uchun bu ayni mahsulotdagi tejash emas, balki yo‘l-yo‘riq.'],
    'rd.titleSfx': ['prices at Korzinka, Makro, Baraka Market and Magnit', 'цены в Korzinka, Makro, Baraka Market и Magnit', 'Korzinka, Makro, Baraka Market va Magnit narxlari'], 'rd.metaSrc': ['source and date shown for every price', 'у каждой цены указаны источник и дата', 'har bir narxning manbasi va sanasi ko‘rsatilgan'],

    // sort options
    'so.price': ['Lowest pack price', 'Дешевле за упаковку', 'Qadoq narxi arzonroq'], 'so.unit': ['Lowest unit price', 'Дешевле за единицу', 'Birlik narxi arzonroq'], 'so.discount': ['Biggest discount', 'Самая большая скидка', 'Eng katta chegirma'],
    'so.retailer': ['Retailer', 'По сети', 'Tarmoq bo‘yicha'], 'so.avail': ['Availability', 'По наличию', 'Mavjudligi bo‘yicha'], 'so.name': ['Name', 'По названию', 'Nomi bo‘yicha'],

    // products page
    'pl.title': ['Products', 'Товары', 'Mahsulotlar'], 'pl.meta': ['Real prices from Korzinka, Makro, Baraka Market and Magnit by aisle, chain, offer and price per kilo.', 'Реальные цены Korzinka, Makro, Baraka Market и Magnit по отделам, сетям, акциям и цене за килограмм.', 'Korzinka, Makro, Baraka Market va Magnit haqiqiy narxlari: bo‘lim, tarmoq, aksiya va kilogramm narxi bo‘yicha.'],
    'pl.intro': ['{n} real products from the Korzinka catalogue, Makro website promotions and the Baraka Market discount catalogue. Sort by pack price, unit price, discount, retailer or availability.', 'Реальных товаров из каталога Korzinka, акций сайта Makro и каталога скидок Baraka Market: {n}. Сортируйте по цене упаковки, цене за единицу, скидке, сети или наличию.', 'Korzinka katalogi, Makro sayti aksiyalari va Baraka Market chegirmalar katalogidan {n} ta haqiqiy mahsulot. Qadoq narxi, birlik narxi, chegirma, tarmoq yoki mavjudlik bo‘yicha saralang.'],
    'pl.search': ['Search', 'Поиск', 'Qidiruv'], 'pl.allCats': ['All categories', 'Все категории', 'Barcha toifalar'], 'pl.allIn': ['All in {c}', 'Все: {c}', 'Barchasi: {c}'], 'pl.allRet': ['All retailers', 'Все сети', 'Barcha tarmoqlar'],
    'pl.data': ['Data', 'Данные', 'Ma’lumotlar'], 'pl.dReal': ['Real retailer prices', 'Реальные цены сетей', 'Tarmoqlarning haqiqiy narxlari'], 'pl.dAll': ['Real and demo', 'Реальные и демо', 'Haqiqiy va demo'], 'pl.dDemo': ['Demo only', 'Только демо', 'Faqat demo'],
    'pl.promo': ['Promotions', 'Акции', 'Aksiyalar'], 'pl.pAll': ['Any', 'Любые', 'Hammasi'], 'pl.pActive': ['On promotion now', 'Акция сейчас', 'Hozir aksiyada'], 'pl.pUp': ['Promotion starting soon', 'Акция скоро начнётся', 'Aksiya tez orada'], 'pl.pEnded': ['Promotion ended', 'Акция закончилась', 'Aksiya tugagan'],
    'pl.count': ['{n} products · {k} with a current price', 'Товаров: {n} · с текущей ценой: {k}', '{n} ta mahsulot · joriy narxi bor: {k}'], 'pl.demoNote': ['Demo products are fictional', 'Демо-товары вымышлены', 'Demo mahsulotlar to‘qima'],
    'pl.more': ['Show {n} more', 'Показать ещё {n}', 'Yana {n} tasini ko‘rsatish'], 'pl.none': ['No products match these filters', 'Нет товаров по этим фильтрам', 'Bu filtrlar bo‘yicha mahsulot yo‘q'], 'pl.noneD': ['Try another category or clear the search.', 'Выберите другую категорию или очистите поиск.', 'Boshqa toifani tanlang yoki qidiruvni tozalang.'], 'pl.reset': ['Reset filters', 'Сбросить фильтры', 'Filtrlarni tozalash'],

    // stores page
    'rs.title': ['Retailers with real price data', 'Сети с реальными ценами', 'Haqiqiy narxli tarmoqlar'],
    'rs.intro': ['Prices of these chains come from their public catalogue or website. They apply to the whole chain or region (at Magnit, to the Tashkent City shop), not to every branch. NARX has no partnership with any of them.', 'Цены этих сетей взяты из их публичного каталога или с сайта. Они относятся ко всей сети или региону (у Magnit — к магазину Tashkent City), а не к каждому филиалу. У NARX нет партнёрства ни с одной из них.', 'Bu tarmoqlarning narxlari ularning ochiq katalogi yoki saytidan olingan. Ular butun tarmoq yoki hududga (Magnit’da Tashkent City do‘koniga) tegishli, har bir filialga emas. NARX ularning hech biri bilan hamkor emas.'],
    'rs.noData': ['No published prices', 'Цены не опубликованы', 'Narxlar e’lon qilinmagan'],
    'rs.mahalla': ['Korzinka’s catalogue says its offers may differ in Korzinka Mahalla, and no Mahalla prices are published. NARX therefore shows no Mahalla prices and does not copy prices from other formats. Prices can be added later from a verified upload.', 'В каталоге Korzinka сказано, что в Korzinka Mahalla предложения могут отличаться, а цены Mahalla не публикуются. Поэтому NARX не показывает цены Mahalla и не переносит их из других форматов. Их можно добавить позже через проверенную загрузку.', 'Korzinka katalogida Korzinka Mahalla’da takliflar farq qilishi mumkinligi aytilgan, Mahalla narxlari esa e’lon qilinmaydi. Shuning uchun NARX Mahalla narxlarini ko‘rsatmaydi va boshqa formatlardan ko‘chirmaydi. Keyinroq tekshirilgan yuklash orqali qo‘shish mumkin.'],
    'rs.counts': ['{n} current listings for {p} products, {d} on promotion', 'Текущих предложений: {n} по {p} товарам, по акции: {d}', '{p} ta mahsulot uchun {n} ta joriy taklif, aksiyada: {d}'],
    'rs.upcoming': ['{n} promotions start later', 'Акций, которые начнутся позже: {n}', 'Keyinroq boshlanadigan aksiyalar: {n}'], 'rs.held': ['{n} held for moderator review', 'На проверке у модератора: {n}', 'Moderator tekshiruvida: {n}'],
    'rs.channels': ['Channels:', 'Каналы:', 'Kanallar:'], 'rs.collected': ['Last collected: {d}', 'Последний сбор: {d}', 'Oxirgi yig‘ish: {d}'], 'rs.see': ['See products', 'Смотреть товары', 'Mahsulotlarni ko‘rish'],
    'rs.website': ['Official website:', 'Официальный сайт:', 'Rasmiy sayt:'], 'rs.noPartner': ['No partnership with NARX. Prices are collected from public pages.', 'Нет партнёрства с NARX. Цены собраны с открытых страниц.', 'NARX bilan hamkorlik yo‘q. Narxlar ochiq sahifalardan yig‘ilgan.'],
    'rs.demoT': ['Demo store locations', 'Демо-магазины', 'Demo do‘konlar'], 'rs.demoD': ['These retailers and branches are fictional and exist only to demonstrate district, bazaar and basket features.', 'Эти сети и филиалы вымышлены и нужны только для демонстрации районов, базаров и корзины.', 'Bu tarmoqlar va filiallar to‘qima bo‘lib, faqat tuman, bozor va savat funksiyalarini ko‘rsatish uchun.'],
    'st.introReal': ['{r} retailers with real published prices are listed first.', 'Сначала показаны сети с реальными опубликованными ценами ({r}).', 'Avval haqiqiy narxlari e’lon qilingan {r} ta tarmoq ko‘rsatilgan.'],

    // home
    'hr.eyebrow': ['Real prices · checked 25 Dec 2026', 'Реальные цены · проверены 25 дек 2026', 'Haqiqiy narxlar · 25-dek 2026 da tekshirilgan'],
    'hr.title': ['Biggest discounts right now', 'Самые большие скидки сейчас', 'Hozirgi eng katta chegirmalar'],
    'hr.sub': ['From the Korzinka catalogue ({k} products), Makro website promotions ({m} products) and the Baraka Market discount catalogue ({b} products). Discounts are calculated only where the retailer published both prices.', 'Из каталога Korzinka ({k} товаров), акций на сайте Makro ({m} товаров) и каталога скидок Baraka Market ({b} товаров). Скидка считается, только если сеть опубликовала обе цены.', 'Korzinka katalogi ({k} ta mahsulot), Makro sayti aksiyalari ({m} ta mahsulot) va Baraka Market chegirmalar katalogidan ({b} ta mahsulot). Chegirma faqat tarmoq ikkala narxni ham e’lon qilgan bo‘lsa hisoblanadi.'],
    'hr.all': ['All products', 'Все товары', 'Barcha mahsulotlar'], 'hr.endingT': ['Promotions ending {d}', 'Акции до {d}', '{d} gacha aksiyalar'],
    'hr.endingD': ['{n} offers end soon. After the last day they are marked as ended automatically, never extended.', 'Предложений, которые скоро закончатся: {n}. После последнего дня они автоматически отмечаются как завершённые и не продлеваются.', 'Tez orada tugaydigan takliflar: {n}. Oxirgi kundan keyin ular avtomatik tugagan deb belgilanadi va uzaytirilmaydi.'],
    'hr.endingAll': ['See all {n}', 'Все {n}', 'Barcha {n} tasi'],
    'ladder.realKicker': ['Official prices · {r} · {d}', 'Официальные цены · {r} · {d}', 'Rasmiy narxlar · {r} · {d}'], 'ladder.realTitle': ['{b}: same brand, different pack', '{b}: один бренд, разные упаковки', '{b}: bir brend, turli qadoqlar'],
    'ladder.realNote': ['Price per kilo makes different pack sizes comparable.', 'Цена за килограмм позволяет сравнить разные упаковки.', 'Kilogramm narxi turli qadoqlarni solishtirish imkonini beradi.'],

    // basket
    'bk.loadReal': ['Fill with an example', 'Заполнить примером', 'Namuna bilan to‘ldirish'], 'bk.realName': ['Example: everyday groceries', 'Пример: продукты на каждый день', 'Namuna: kundalik mahsulotlar'],
    'bk.realT': ['Create a new list with real prices?', 'Создать новый список с реальными ценами?', 'Haqiqiy narxli yangi ro‘yxat yaratilsinmi?'], 'bk.realD': ['A new list with {n} everyday products is created. Your current list is kept.', 'Будет создан новый список из {n} повседневных товаров. Текущий список сохранится.', '{n} ta kundalik mahsulotdan yangi ro‘yxat yaratiladi. Joriy ro‘yxat saqlanadi.'],
    'bk.realOk': ['Create list', 'Создать список', 'Ro‘yxat yaratish'], 'bk.realDone': ['List with real prices created', 'Список с реальными ценами создан', 'Haqiqiy narxli ro‘yxat yaratildi'], 'bk.realNone': ['No products with a current real price right now', 'Сейчас нет товаров с текущей реальной ценой', 'Hozir joriy haqiqiy narxli mahsulot yo‘q'],
    'bk.mixedTag': ['Includes demo products', 'Есть демо-товары', 'Demo mahsulotlar bor'],
    'bk.lflNone': ['No product in this list is listed by more than one store, so there is nothing like-for-like to compare. Totals below cover different items and are not comparable.', 'Ни один товар из списка не продаётся больше чем в одном магазине, поэтому сравнивать «то же на то же» нечего. Суммы ниже по разным товарам и несопоставимы.', 'Ro‘yxatdagi birorta mahsulot bir nechta do‘konda yo‘q, shuning uchun bir xil narsani solishtirib bo‘lmaydi. Quyidagi jamlar turli mahsulotlar uchun va solishtirib bo‘lmaydi.'],
    'bk.noFullNote': ['No store has every item, so no total below is a complete basket price. Each total covers only the items that store lists; use the split plan or the like-for-like option to compare fairly.', 'Ни в одном магазине нет всех товаров, поэтому ни одна сумма ниже не является ценой полной корзины. Каждая сумма — только по товарам, которые есть в этом магазине; для честного сравнения используйте план с несколькими магазинами или режим «то же на то же».', 'Hech bir do‘konda barcha mahsulot yo‘q, shuning uchun quyidagi jamlarning birortasi ham to‘liq savat narxi emas. Har bir jam faqat shu do‘kondagi mahsulotlar uchun; adolatli solishtirish uchun bir nechta do‘kon rejasi yoki «bir xil narsa» rejimidan foydalaning.'],

    // methodology
    'mt.crumb': ['How we collect data', 'Как мы собираем данные', 'Ma’lumotlarni qanday yig‘amiz'], 'mt.title': ['How NARX collects and checks prices', 'Как NARX собирает и проверяет цены', 'NARX narxlarni qanday yig‘adi va tekshiradi'],
    'mt.lead': ['Every price on NARX has a source, a collection time and a status label. Official retailer listings, third-party data, shopper reports and demo data are always kept apart.', 'У каждой цены в NARX есть источник, время сбора и статус. Официальные данные сетей, сторонние данные, сообщения покупателей и демо-данные всегда разделены.', 'NARX’dagi har bir narxning manbasi, yig‘ilgan vaqti va holati bor. Tarmoqlarning rasmiy ma’lumotlari, uchinchi tomon ma’lumotlari, xaridorlar xabarlari va demo ma’lumotlar doim alohida.'],
    'mt.srcT': ['Sources actually used', 'Фактически использованные источники', 'Haqiqatda foydalanilgan manbalar'], 'mt.official': ['Official retailer sources', 'Официальные источники сетей', 'Tarmoqlarning rasmiy manbalari'],
    'mt.kz': ['Korzinka: public online catalogue, issue {i} ({n} items, including a section of offers valid only for delivery orders in Korzinka’s app).', 'Korzinka: публичный онлайн-каталог, выпуск {i} ({n} позиций, включая раздел предложений, действующих только при заказе с доставкой в приложении Korzinka).', 'Korzinka: ochiq onlayn katalog, {i}-son ({n} ta pozitsiya, faqat Korzinka ilovasidagi yetkazib berish buyurtmalari uchun amal qiluvchi takliflar bo‘limi bilan).'],
    'mt.mk': ['Makro: promotions listed on its website ({n} items, the same data its catalogue page loads).', 'Makro: акции на сайте ({n} позиций — те же данные, что загружает страница каталога).', 'Makro: saytdagi aksiyalar ({n} ta pozitsiya — katalog sahifasi yuklaydigan ma’lumotlar).'],
    'mt.secondary': ['Secondary sources (cross-checks only)', 'Вторичные источники (только сверка)', 'Ikkilamchi manbalar (faqat solishtirish)'],
    'mt.hop': ['Hopchik: third-party promotion aggregator, used to cross-check Korzinka and Makro rows.', 'Hopchik: сторонний агрегатор акций, используется для сверки строк Korzinka и Makro.', 'Hopchik: uchinchi tomon aksiyalar agregatori, Korzinka va Makro qatorlarini solishtirish uchun.'],
    'mt.xs': ['Xalq Savati: category-level “lowest price” benchmarks, shown only in Market Insights and never as a product price.', 'Xalq Savati: ориентиры «самой низкой цены» по категориям; показываются только в аналитике рынка и никогда как цена товара.', 'Xalq Savati: toifalar bo‘yicha «eng past narx» mo‘ljallari; faqat bozor tahlilida ko‘rsatiladi, hech qachon mahsulot narxi sifatida emas.'],
    'mt.users': ['Shopper reports', 'Сообщения покупателей', 'Xaridorlar xabarlari'], 'mt.usersD': ['Reports wait in a moderation queue. An approved report becomes a separate “Community Reported” record; it never replaces an official listing.', 'Сообщения ждут в очереди модерации. Одобренное сообщение становится отдельной записью «От покупателей» и никогда не заменяет официальную цену.', 'Xabarlar moderatsiya navbatida kutadi. Tasdiqlangan xabar alohida «Xaridorlardan» yozuviga aylanadi va hech qachon rasmiy narx o‘rnini egallamaydi.'],
    'mt.demo': ['Demo data', 'Демо-данные', 'Demo ma’lumotlar'], 'mt.demoD': ['Fictional retailers, branches and prices used to demonstrate districts, bazaars and history charts. Always labelled.', 'Вымышленные сети, филиалы и цены для демонстрации районов, базаров и графиков истории. Всегда помечены.', 'Tumanlar, bozorlar va tarix grafiklarini ko‘rsatish uchun to‘qima tarmoqlar, filiallar va narxlar. Doim belgilangan.'],
    'mt.access': ['Data was collected from public pages opened in a normal browser: no login, no CAPTCHA, no access controls bypassed. Product photos are not copied; NARX links to them on the retailer’s site.', 'Данные собраны с открытых страниц в обычном браузере: без входа в аккаунт, без обхода CAPTCHA и ограничений доступа. Фото товаров не копируются — NARX даёт ссылку на них на сайте сети.', 'Ma’lumotlar oddiy brauzerda ochilgan ochiq sahifalardan yig‘ilgan: akkauntga kirmasdan, CAPTCHA va kirish cheklovlarini chetlab o‘tmasdan. Mahsulot suratlari ko‘chirilmaydi — NARX tarmoq saytidagi suratga havola beradi.'],
    'mt.lblT': ['Price status labels', 'Статусы цен', 'Narx holatlari'], 'mt.frT': ['Freshness', 'Свежесть', 'Yangilik'],
    'mt.frD': ['Freshness depends on how long ago a price was collected. The thresholds are configurable by the data team, and the collection date is always shown.', 'Свежесть зависит от того, как давно собрана цена. Пороги настраивает команда данных; дата сбора всегда видна.', 'Yangilik narx qachon yig‘ilganiga bog‘liq. Chegaralarni ma’lumotlar jamoasi sozlaydi; yig‘ilgan sana doim ko‘rsatiladi.'],
    'mt.frPromo': ['A promotion that has ended is always treated as outdated, however recently it was collected.', 'Закончившаяся акция всегда считается устаревшей, даже если собрана недавно.', 'Tugagan aksiya, yaqinda yig‘ilgan bo‘lsa ham, doim eskirgan hisoblanadi.'],
    'mt.promoT': ['Promotions', 'Акции', 'Aksiyalar'],
    'mt.p1': ['Original price, promotional price, discount, start and end dates, retailer and conditions are shown for every discounted product.', 'Для каждого товара со скидкой показаны обычная и акционная цены, скидка, даты начала и окончания, сеть и условия.', 'Har bir chegirmali mahsulot uchun oddiy va aksiya narxi, chegirma, boshlanish va tugash sanasi, tarmoq va shartlar ko‘rsatiladi.'],
    'mt.p2': ['A discount % is calculated only when both prices were published, rounded down so it is never overstated.', 'Скидка в % считается, только если опубликованы обе цены, и округляется вниз, чтобы не завышать её.', 'Chegirma % faqat ikkala narx e’lon qilingan bo‘lsa hisoblanadi va oshirib ko‘rsatilmasligi uchun pastga yaxlitlanadi.'],
    'mt.p3': ['Multi-buy offers (“second one free”) are shown as conditions; no discount % is invented for them.', 'Акции на несколько штук («второй бесплатно») показаны как условия; процент скидки для них не придумывается.', 'Bir nechta dona aksiyalari («ikkinchisi bepul») shart sifatida ko‘rsatiladi; ular uchun chegirma foizi o‘ylab topilmaydi.'],
    'mt.p4': ['After the last valid day a promotion is marked as ended automatically. Dates are never extended; a promotion that has not started yet is not counted as a current price.', 'После последнего дня акция автоматически отмечается как завершённая. Даты не продлеваются; акция, которая ещё не началась, не считается текущей ценой.', 'Oxirgi amal kunidan keyin aksiya avtomatik tugagan deb belgilanadi. Sanalar uzaytirilmaydi; hali boshlanmagan aksiya joriy narx hisoblanmaydi.'],
    'mt.p5': ['Where a retailer gives dates only for the whole catalogue issue, those issue dates are used and labelled as such.', 'Если сеть указывает даты только для выпуска каталога, используются они с соответствующей пометкой.', 'Agar tarmoq sanalarni faqat katalog soni uchun ko‘rsatsa, shu sanalar tegishli belgi bilan ishlatiladi.'],
    'mt.matchT': ['Product matching', 'Сопоставление товаров', 'Mahsulotlarni moslashtirish'],
    'mt.m1': ['Products are never merged because their names look similar.', 'Товары никогда не объединяются из-за похожих названий.', 'Mahsulotlar nomlari o‘xshashligi uchun hech qachon birlashtirilmaydi.'],
    'mt.m2': ['Across retailers, an automatic match needs the same brand, the same pack size and every descriptive word (grade, variant, fat %, flavour) to agree.', 'Между сетями автоматическое совпадение требует одного бренда, одной фасовки и совпадения всех описательных слов (сорт, вариант, жирность, вкус).', 'Tarmoqlar o‘rtasida avtomatik moslik uchun bir xil brend, bir xil qadoq va barcha tavsif so‘zlari (nav, variant, yog‘lilik, ta’m) mos kelishi kerak.'],
    'mt.m3': ['Similar products (same brand and pack, different wording) are compared by a person, including the pack photos, and stay separate until they are confirmed.', 'Похожие товары (один бренд и фасовка, разное описание) сверяет человек, в том числе по фото упаковки; до подтверждения они остаются раздельными.', 'O‘xshash mahsulotlarni (bir xil brend va qadoq, turlicha tavsif) inson solishtiradi, jumladan qadoq rasmlari bo‘yicha; tasdiqlanmaguncha ular alohida qoladi.'],
    'mt.m4': ['Grades stay separate: for example infant formula stage 1, 2 and 3, or milk 2% and 3.2%.', 'Разные сорта и ступени не смешиваются: например, смесь 1, 2 и 3 или молоко 2% и 3,2%.', 'Turli nav va bosqichlar aralashtirilmaydi: masalan, 1, 2 va 3-bosqich aralashmasi yoki 2% va 3,2% sut.'],
    'mt.m5': ['When the pack size in a product name and in the listing disagree, the record is held for review instead of guessing.', 'Если фасовка в названии и в карточке не совпадает, запись отправляется на проверку, а не угадывается.', 'Agar nomdagi va kartochkadagi qadoq hajmi mos kelmasa, yozuv taxmin qilinmaydi, tekshiruvga yuboriladi.'],
    'mt.unitT': ['Unit prices', 'Цена за единицу', 'Birlik narxi'],
    'mt.unitD': ['Both the pack price and a normalised price are shown: per kg, per litre, per 10 eggs or per piece (per roll for toilet paper). Items sold by weight are priced per kg. If the pack size is not published, no unit price is shown.', 'Показаны и цена упаковки, и цена за единицу: за кг, за литр, за 10 яиц или за штуку (за рулон для туалетной бумаги). Весовые товары — за кг. Если фасовка не опубликована, цена за единицу не показывается.', 'Qadoq narxi ham, birlik narxi ham ko‘rsatiladi: kg, litr, 10 ta tuxum yoki dona (hojatxona qog‘ozi uchun rulon) uchun. Tortib sotiladigan mahsulotlar — kg uchun. Qadoq hajmi e’lon qilinmagan bo‘lsa, birlik narxi ko‘rsatilmaydi.'],
    'mt.qaT': ['Quality checks on import', 'Проверки при импорте', 'Import paytidagi tekshiruvlar'],
    'mt.qaD': ['Every import runs the same checks: invalid prices, promotional price above regular, conflicting sizes, missing fields, duplicates and price conflicts. Records with errors are held for a moderator and never shown as live prices.', 'Каждый импорт проходит одни и те же проверки: некорректные цены, акционная цена выше обычной, противоречивая фасовка, пропущенные поля, дубликаты и конфликты цен. Записи с ошибками ждут модератора и не показываются как текущие.', 'Har bir import bir xil tekshiruvlardan o‘tadi: noto‘g‘ri narxlar, aksiya narxi oddiydan yuqori, qadoq ziddiyati, bo‘sh maydonlar, dublikatlar va narx ziddiyatlari. Xatoli yozuvlar moderatorni kutadi va joriy narx sifatida ko‘rsatilmaydi.'],
    'mt.limitsT': ['Known limitations', 'Известные ограничения', 'Ma’lum cheklovlar'],
    'mt.l1': ['Makro and Baraka Market publish only their promotional catalogues, Korzinka adds a short list of goods with everyday prices, and Magnit publishes the assortment of one shop. So NARX does not have everything that stands on the shelves, and the price of potatoes, onions or rice is often known in one chain only.', 'Makro и Baraka Market публикуют только акционные каталоги, Korzinka добавляет к акциям небольшой список товаров с обычной ценой, а Magnit — ассортимент одного магазина. Поэтому в NARX есть не всё, что стоит на полках, а цена картофеля, лука или риса часто известна только в одной сети.', 'Makro va Baraka Market faqat aksiya kataloglarini e’lon qiladi, Korzinka aksiyalarga oddiy narxdagi mahsulotlarning kichik ro‘yxatini qo‘shadi, Magnit esa bitta do‘kon assortimentini ko‘rsatadi. Shuning uchun NARX’da javonlardagi hamma narsa yo‘q, kartoshka, piyoz yoki guruch narxi esa ko‘pincha faqat bitta tarmoqda ma’lum.'],
    'mt.l2': ['Korzinka, Makro and Baraka Market publish prices for the whole chain, Magnit for one shop. NARX has no branch-level prices or stock yet.', 'Korzinka, Makro и Baraka Market публикуют цены для всей сети, Magnit — для одного магазина. Цен и наличия по филиалам у NARX пока нет.', 'Korzinka, Makro va Baraka Market narxlarni butun tarmoq uchun, Magnit esa bitta do‘kon uchun e’lon qiladi. Filiallar bo‘yicha narx va qoldiq NARX’da hali yo‘q.'],
    'mt.l3': ['The chains publish different assortments, so there are still few products that several of them list at the same time.', 'Сети публикуют разный ассортимент, поэтому товаров, которые есть сразу в нескольких сетях, пока немного.', 'Tarmoqlar turli assortimentni e’lon qiladi, shuning uchun bir vaqtning o‘zida bir nechta tarmoqda bor mahsulotlar hozircha kam.'],
    'mt.l4': ['Only Magnit publishes barcodes, so products are matched across chains by brand, pack, description and photo.', 'Штрихкоды публикует только Magnit, поэтому между сетями товары сопоставляются по бренду, фасовке, описанию и фото.', 'Shtrix-kodlarni faqat Magnit e’lon qiladi, shuning uchun mahsulotlar tarmoqlararo brend, qadoq, tavsif va rasm bo‘yicha solishtiriladi.'],
    'mt.l5': ['This prototype has no server: collection is a snapshot from 25 Dec 2026, and admin changes are saved only in the browser where they are made.', 'У прототипа нет сервера: данные — снимок от 25 дек 2026, а изменения в админке сохраняются только в том браузере, где сделаны.', 'Prototipda server yo‘q: ma’lumotlar 25-dek 2026 holatidagi surat, admin o‘zgarishlari faqat qilingan brauzerda saqlanadi.'],

    // size notes and validation issues
    'sz.weight_in_title_is_item_weight': ['weight in the name is the item weight; priced per kg', 'вес в названии — вес товара; цена за кг', 'nomdagi vazn — mahsulot vazni; narx kg uchun'],
    'sz.param_not_a_size': ['listing says “assorted”', 'в карточке указано «в ассортименте»', 'kartochkada «assortimentda» deb yozilgan'], 'sz.param_unreadable': ['listing size field unreadable', 'поле фасовки в карточке не читается', 'kartochkadagi hajm maydoni o‘qilmaydi'],
    'is.missing_name': ['Missing name', 'Нет названия', 'Nomi yo‘q'], 'is.invalid_price': ['Invalid price', 'Некорректная цена', 'Noto‘g‘ri narx'], 'is.implausible_price': ['Implausible price', 'Неправдоподобная цена', 'Ishonchsiz narx'],
    'is.invalid_regular': ['Invalid regular price', 'Некорректная обычная цена', 'Noto‘g‘ri oddiy narx'], 'is.promo_above_regular': ['Promotional price above regular price', 'Акционная цена выше обычной', 'Aksiya narxi oddiydan yuqori'],
    'is.set_price': ['Price is for a set, not one item', 'Цена указана за набор, а не за один товар', 'Narx bitta mahsulot emas, to‘plam uchun'], 'is.size_conflict': ['Pack size conflict', 'Противоречие в фасовке', 'Qadoq hajmi ziddiyati'], 'is.unit_conflict': ['Unit conflict (g vs ml)', 'Противоречие в единицах (г и мл)', 'Birlik ziddiyati (g va ml)'],
    'is.missing_size': ['Pack size not stated', 'Фасовка не указана', 'Qadoq hajmi ko‘rsatilmagan'], 'is.unclassified': ['Category not recognised', 'Категория не определена', 'Toifa aniqlanmadi'], 'is.missing_brand': ['Brand not recognised', 'Бренд не определён', 'Brend aniqlanmadi'],
    'is.invalid_dates': ['Invalid promotion dates', 'Некорректные даты акции', 'Aksiya sanalari noto‘g‘ri'], 'is.discount_mismatch': ['Stated discount differs from prices', 'Указанная скидка не совпадает с ценами', 'Ko‘rsatilgan chegirma narxlarga mos emas'],
    'is.price_conflict': ['Two different prices for the same item', 'Две разные цены на один товар', 'Bir mahsulotga ikki xil narx'], 'is.weight_in_title_is_item_weight': ['Sold by weight (name shows item weight)', 'На развес (в названии вес товара)', 'Tortib sotiladi (nomda mahsulot vazni)'],
    'is.param_not_a_size': ['Size field says “assorted”', 'Поле фасовки: «в ассортименте»', 'Hajm maydoni: «assortimentda»'], 'is.param_unreadable': ['Size field unreadable', 'Поле фасовки не читается', 'Hajm maydoni o‘qilmaydi'], 'is.failed': ['Could not be processed', 'Не удалось обработать', 'Qayta ishlab bo‘lmadi'],
    'mb.source_id': ['Matched by source ID', 'Совпадение по ID источника', 'Manba ID bo‘yicha mos'], 'mb.retailer_item_name': ['Matched by the retailer’s own item name', 'Совпадение по названию товара у сети', 'Tarmoqdagi mahsulot nomi bo‘yicha mos'],
    'mb.brand_size_variant': ['Matched by brand + size + every descriptive word', 'Совпадение по бренду, фасовке и всем словам описания', 'Brend, qadoq va barcha tavsif so‘zlari bo‘yicha mos'], 'mb.new': ['New product', 'Новый товар', 'Yangi mahsulot'], 'mb.duplicate': ['Duplicate row', 'Дубликат строки', 'Takroriy qator'],
    'ir.discovered': ['Records discovered', 'Найдено записей', 'Topilgan yozuvlar'], 'ir.matched': ['Matched to existing products', 'Сопоставлено с товарами', 'Mavjud mahsulotlarga mos'], 'ir.new': ['New products', 'Новые товары', 'Yangi mahsulotlar'],
    'ir.updated': ['Updated prices', 'Обновлённые цены', 'Yangilangan narxlar'], 'ir.unchanged': ['Unchanged prices', 'Цены без изменений', 'O‘zgarmagan narxlar'], 'ir.duplicates': ['Duplicates', 'Дубликаты', 'Dublikatlar'], 'ir.invalid': ['Invalid records', 'Некорректные записи', 'Noto‘g‘ri yozuvlar'],
    'ir.missingInfo': ['Missing product information', 'Неполная информация о товаре', 'Mahsulot ma’lumoti to‘liq emas'], 'ir.review': ['Need manual review', 'Нужна ручная проверка', 'Qo‘lda tekshirish kerak'], 'ir.failed': ['Failed', 'Ошибки обработки', 'Xatolar'],
    'ir.possibleMatches': ['Possible matches for review', 'Возможные совпадения на проверку', 'Tekshiruv uchun ehtimoliy mosliklar'], 'ir.approvedForImport': ['Approved for import', 'Одобрено к импорту', 'Importga tasdiqlangan'],

    // admin: retailer price management
    'ap.tab': ['Retailer prices', 'Цены сетей', 'Tarmoq narxlari'], 'ap.title': ['Retailer Price Management', 'Управление ценами сетей', 'Tarmoq narxlarini boshqarish'],
    'ap.intro': ['Real Korzinka, Makro, Baraka Market and Magnit records with their sources. Corrections keep the original value, every action asks for a reason and is written to the audit log, and nothing here changes prices for other visitors (no server in this prototype).', 'Реальные записи Korzinka, Makro, Baraka Market и Magnit с источниками. При исправлении сохраняется исходное значение, каждое действие требует причину и попадает в журнал аудита; другим посетителям ничего не меняется (у прототипа нет сервера).', 'Korzinka, Makro, Baraka Market va Magnit’ning manbali haqiqiy yozuvlari. Tuzatishda asl qiymat saqlanadi, har bir amal sabab talab qiladi va audit jurnaliga yoziladi; boshqa tashrifchilar uchun hech narsa o‘zgarmaydi (prototipda server yo‘q).'],
    'ap.denied': ['Admin mode is required for this action.', 'Для этого действия нужен режим администратора.', 'Bu amal uchun admin rejimi kerak.'], 'ap.storageFull': ['Could not save: browser storage is full. Nothing was changed.', 'Не удалось сохранить: хранилище браузера заполнено. Ничего не изменено.', 'Saqlab bo‘lmadi: brauzer xotirasi to‘la. Hech narsa o‘zgarmadi.'],
    'ap.v.records': ['Records', 'Записи', 'Yozuvlar'], 'ap.v.review': ['Review queue', 'На проверку', 'Tekshiruv navbati'], 'ap.v.matches': ['Match decisions', 'Сопоставления', 'Moslik qarorlari'], 'ap.v.uploads': ['Uploads', 'Загрузки', 'Yuklashlar'], 'ap.v.manual': ['Manual entry', 'Ручной ввод', 'Qo‘lda kiritish'], 'ap.v.fresh': ['Freshness rules', 'Правила свежести', 'Yangilik qoidalari'],
    'ap.st.current': ['Current', 'Текущие', 'Joriy'], 'ap.st.upcoming': ['Starts later', 'Начнутся позже', 'Keyinroq boshlanadi'], 'ap.st.expired': ['Promotion ended', 'Акция закончилась', 'Aksiya tugagan'], 'ap.st.review': ['Needs review', 'На проверке', 'Tekshiruvda'],
    'ap.st.rejected': ['Rejected', 'Отклонены', 'Rad etilgan'], 'ap.st.outdated': ['Marked outdated', 'Отмечены устаревшими', 'Eskirgan deb belgilangan'], 'ap.st.edited': ['Corrected', 'Исправлены', 'Tuzatilgan'],
    'ap.search': ['Search records', 'Поиск записей', 'Yozuvlarni qidirish'], 'ap.searchPh': ['Name, brand or source ID', 'Название, бренд или ID источника', 'Nom, brend yoki manba ID'], 'ap.status': ['Status', 'Статус', 'Holat'], 'ap.allStatus': ['Any status', 'Любой статус', 'Har qanday holat'],
    'ap.source': ['Source type', 'Тип источника', 'Manba turi'], 'ap.allSrc': ['Any source', 'Любой источник', 'Har qanday manba'], 'ap.allBatches': ['All batches', 'Все партии', 'Barcha partiyalar'], 'ap.export': ['Export CSV', 'Экспорт CSV', 'CSV eksport'],
    'ap.showing': ['Showing {n} of {a} records', 'Показано {n} из {a}', '{a} tadan {n} tasi ko‘rsatilgan'], 'ap.actions': ['Actions', 'Действия', 'Amallar'], 'ap.sourceLink': ['source', 'источник', 'manba'], 'ap.none': ['Nothing here.', 'Здесь пусто.', 'Bu yerda hech narsa yo‘q.'],
    'ap.history': ['History', 'История', 'Tarix'], 'ap.compare': ['Compare', 'Сравнить', 'Solishtirish'], 'ap.edit': ['Edit', 'Изменить', 'Tahrirlash'], 'ap.approve': ['Approve', 'Одобрить', 'Tasdiqlash'], 'ap.reject': ['Reject', 'Отклонить', 'Rad etish'],
    'ap.restore': ['Restore', 'Восстановить', 'Tiklash'], 'ap.markOld': ['Mark outdated', 'Отметить устаревшей', 'Eskirgan deb belgilash'], 'ap.unmark': ['Remove outdated mark', 'Снять отметку', 'Belgini olib tashlash'], 'ap.page': ['Page {a} of {b}', 'Стр. {a} из {b}', '{b} dan {a}-sahifa'],
    'ap.histT': ['Record history', 'История записи', 'Yozuv tarixi'], 'ap.collected': ['Collected:', 'Собрано:', 'Yig‘ilgan:'], 'ap.matchedBy': ['Product match:', 'Сопоставление:', 'Moslik:'], 'ap.asCollected': ['As collected:', 'При сборе:', 'Yig‘ilganda:'],
    'ap.nowShown': ['Now shown:', 'Сейчас показано:', 'Hozir ko‘rsatilgan:'], 'ap.issues': ['Checks', 'Проверки', 'Tekshiruvlar'], 'ap.noIssues': ['No issues', 'Без замечаний', 'Muammo yo‘q'], 'ap.changes': ['Changes', 'Изменения', 'O‘zgarishlar'],
    'ap.noChanges': ['No changes since import.', 'С момента импорта изменений нет.', 'Importdan beri o‘zgarish yo‘q.'], 'ap.auditT': ['Audit log entries', 'Записи журнала аудита', 'Audit jurnali yozuvlari'], 'ap.raw': ['Source row as collected', 'Строка источника при сборе', 'Yig‘ilgan manba qatori'],
    'ap.cmpT': ['All records for this product', 'Все записи по товару', 'Mahsulotning barcha yozuvlari'], 'ap.cmpNote': ['Includes records that are not shown to shoppers (upcoming, held, rejected).', 'Включая записи, которые не видны покупателям (будущие, на проверке, отклонённые).', 'Xaridorlarga ko‘rinmaydigan yozuvlar ham (kelgusi, tekshiruvda, rad etilgan).'], 'ap.openProduct': ['Open product page', 'Открыть страницу товара', 'Mahsulot sahifasini ochish'],
    'ap.editT': ['Correct this price', 'Исправить цену', 'Narxni tuzatish'], 'ap.editD': ['The value as collected is kept in the record’s history.', 'Исходное значение сохранится в истории записи.', 'Asl qiymat yozuv tarixida saqlanadi.'],
    'ap.fPrice': ['Current / promotional price, UZS', 'Текущая / акционная цена, сум', 'Joriy / aksiya narxi, so‘m'], 'ap.fRegular': ['Regular price, UZS (optional)', 'Обычная цена, сум (необязательно)', 'Oddiy narx, so‘m (ixtiyoriy)'], 'ap.fReason': ['Reason', 'Причина', 'Sabab'], 'ap.fReasonPh': ['e.g. checked against the retailer page', 'например, сверено со страницей сети', 'masalan, tarmoq sahifasi bilan solishtirildi'],
    'ap.eBadPrice': ['Enter a price above zero (up to 50 000 000 UZS).', 'Введите цену больше нуля (до 50 000 000 сум).', 'Noldan katta narx kiriting (50 000 000 so‘mgacha).'], 'ap.eBadRegular': ['The regular price must be above zero.', 'Обычная цена должна быть больше нуля.', 'Oddiy narx noldan katta bo‘lishi kerak.'],
    'ap.ePromoAbove': ['The promotional price cannot be higher than the regular price.', 'Акционная цена не может быть выше обычной.', 'Aksiya narxi oddiy narxdan yuqori bo‘lishi mumkin emas.'], 'ap.eReason': ['Please give a short reason (at least 3 characters).', 'Укажите короткую причину (не менее 3 символов).', 'Qisqa sabab yozing (kamida 3 belgi).'], 'ap.eNoChange': ['Nothing changed.', 'Ничего не изменилось.', 'Hech narsa o‘zgarmadi.'],
    'ap.saved': ['Saved. The change is in the audit log.', 'Сохранено. Изменение записано в журнал аудита.', 'Saqlandi. O‘zgarish audit jurnaliga yozildi.'],
    'ap.rejectT': ['Reject this record?', 'Отклонить запись?', 'Yozuv rad etilsinmi?'], 'ap.rejectD': ['It will no longer be shown to shoppers. You can restore it later.', 'Она перестанет показываться покупателям. Её можно восстановить.', 'U endi xaridorlarga ko‘rsatilmaydi. Keyinroq tiklash mumkin.'],
    'ap.oldT': ['Mark this price outdated?', 'Отметить цену устаревшей?', 'Narx eskirgan deb belgilansinmi?'], 'ap.oldD': ['It stays in the history but is no longer shown as a current price.', 'Она останется в истории, но больше не будет показываться как текущая.', 'U tarixda qoladi, lekin joriy narx sifatida ko‘rsatilmaydi.'],
    'ap.done.approved': ['Approved. The price is now shown.', 'Одобрено. Цена теперь показывается.', 'Tasdiqlandi. Narx endi ko‘rsatiladi.'], 'ap.done.rejected': ['Rejected.', 'Отклонено.', 'Rad etildi.'], 'ap.done.outdated': ['Marked outdated.', 'Отмечено устаревшим.', 'Eskirgan deb belgilandi.'], 'ap.done.restored': ['Restored.', 'Восстановлено.', 'Tiklandi.'],
    'ap.rv.held': ['Held by the import checks ({n})', 'Задержаны проверками импорта ({n})', 'Import tekshiruvlari ushlab qolgan ({n})'], 'ap.rv.heldD': ['These records failed a check (for example a pack-size conflict) and are not shown until a moderator approves, corrects or rejects them.', 'Эти записи не прошли проверку (например, противоречие в фасовке) и не показываются, пока модератор не одобрит, исправит или отклонит их.', 'Bu yozuvlar tekshiruvdan o‘tmadi (masalan, qadoq ziddiyati) va moderator tasdiqlamaguncha, tuzatmaguncha yoki rad etmaguncha ko‘rsatilmaydi.'],
    'ap.rv.manual': ['Manual entries, shopper reports and image transcriptions ({n})', 'Ручной ввод, сообщения покупателей и расшифровки фото ({n})', 'Qo‘lda kiritilgan, xaridor xabarlari va surat matnlari ({n})'], 'ap.rv.manualD': ['Nothing entered by hand or read from an image is published until a moderator approves it.', 'Ничего из введённого вручную или прочитанного с изображения не публикуется без одобрения модератора.', 'Qo‘lda kiritilgan yoki suratdan o‘qilgan hech narsa moderator tasdiqlamaguncha e’lon qilinmaydi.'],
    'ap.rv.agg': ['Aggregator rows without an exact official match ({n})', 'Строки агрегатора без точного официального совпадения ({n})', 'Aniq rasmiy mosligi yo‘q agregator qatorlari ({n})'], 'ap.rv.aggD': ['Not imported. They are listed so the data team can check them; similar names are not merged.', 'Не импортированы. Показаны для проверки командой данных; похожие названия не объединяются.', 'Import qilinmagan. Ma’lumotlar jamoasi tekshirishi uchun ko‘rsatilgan; o‘xshash nomlar birlashtirilmaydi.'],
    'ap.viaQueue': ['from the verification queue', 'из очереди проверки', 'tekshiruv navbatidan'], 'ap.viaImage': ['transcribed from an image', 'расшифровано с изображения', 'suratdan ko‘chirilgan'], 'ap.viaManual': ['entered manually', 'введено вручную', 'qo‘lda kiritilgan'], 'ap.viewImage': ['View image', 'Смотреть изображение', 'Suratni ko‘rish'],
    'ap.mt.intro': ['Same brand and pack size at different retailers, but the descriptions differ, so NARX did not merge them. Decide whether they are the same product.', 'Один бренд и фасовка в разных сетях, но описания различаются, поэтому NARX их не объединил. Решите, один ли это товар.', 'Turli tarmoqlarda bir brend va qadoq, lekin tavsiflar farq qiladi, shuning uchun NARX ularni birlashtirmadi. Bir xil mahsulotmi — hal qiling.'],
    'ap.mt.a': ['Product A', 'Товар A', 'A mahsulot'], 'ap.mt.b': ['Product B', 'Товар B', 'B mahsulot'], 'ap.mt.score': ['Word overlap', 'Совпадение слов', 'So‘zlar mosligi'], 'ap.mt.decision': ['Decision', 'Решение', 'Qaror'],
    'ap.mt.same': ['Same product', 'Один товар', 'Bir mahsulot'], 'ap.mt.diff': ['Keep separate', 'Оставить раздельно', 'Alohida qoldirish'], 'ap.mt.undo': ['Undo', 'Отменить', 'Bekor qilish'], 'ap.mt.approved': ['Merged', 'Объединено', 'Birlashtirilgan'], 'ap.mt.rejected': ['Kept separate', 'Раздельно', 'Alohida'],
    'ap.mt.confT': ['Merge these two products?', 'Объединить эти два товара?', 'Bu ikki mahsulot birlashtirilsinmi?'], 'ap.mt.confD': ['Only do this if brand, variant, pack size and packaging are identical. The decision is logged and can be undone.', 'Делайте это, только если бренд, вариант, фасовка и упаковка совпадают. Решение записывается и его можно отменить.', 'Buni faqat brend, variant, qadoq hajmi va o‘rami bir xil bo‘lsa qiling. Qaror yoziladi va bekor qilish mumkin.'],
    'ap.mt.note': ['Merging links the listings on one product page; each record keeps its own source and date.', 'Объединение показывает предложения на одной странице товара; у каждой записи остаются свои источник и дата.', 'Birlashtirish takliflarni bitta mahsulot sahifasida ko‘rsatadi; har bir yozuvning manbasi va sanasi saqlanadi.'],
    'ap.mn.intro': ['Add one price by hand. It is checked like an import and waits in the review queue until a moderator approves it.', 'Добавьте одну цену вручную. Она проверяется как импорт и ждёт в очереди, пока модератор не одобрит её.', 'Bitta narxni qo‘lda qo‘shing. U import kabi tekshiriladi va moderator tasdiqlaguncha navbatda kutadi.'],
    'ap.mn.save': ['Save for review', 'Отправить на проверку', 'Tekshiruvga yuborish'], 'ap.mn.saved': ['Saved. The price waits in the review queue.', 'Сохранено. Цена ждёт в очереди проверки.', 'Saqlandi. Narx tekshiruv navbatida kutmoqda.'],
    'ap.fUrl': ['Source URL', 'Ссылка на источник', 'Manba havolasi'], 'ap.fName': ['Product name as listed', 'Название как у источника', 'Manbadagi nomi'], 'ap.fNamePh': ['e.g. Молоко Musaffo 2% 1л', 'например, Молоко Musaffo 2% 1л', 'masalan, Sut Musaffo 2% 1L'], 'ap.fBrand': ['Brand', 'Бренд', 'Brend'],
    'ap.fSize': ['Pack size', 'Фасовка', 'Qadoq hajmi'], 'ap.fFrom': ['Valid from', 'Действует с', 'Amal qiladi (dan)'], 'ap.fUntil': ['Valid until', 'Действует до', 'Amal qiladi (gacha)'], 'ap.fObserved': ['Observed at', 'Дата и время', 'Kuzatilgan vaqt'], 'ap.fNote': ['Note', 'Примечание', 'Izoh'],
    'ap.e.name': ['Enter the product name.', 'Введите название товара.', 'Mahsulot nomini kiriting.'], 'ap.sizePh': ['900 g / 1 l / 10 pcs', '900 г / 1 л / 10 шт', '900 g / 1 l / 10 dona'], 'ap.e.size': ['Enter a pack size such as 900 g, 1 l or 10 pcs.', 'Укажите фасовку, например 900 г, 1 л или 10 шт.', 'Qadoq hajmini kiriting, masalan 900 g, 1 l yoki 10 dona.'],
    'ap.e.dates': ['Give both promotion dates or neither.', 'Укажите обе даты акции или ни одной.', 'Aksiyaning ikkala sanasini ham kiriting yoki hech birini.'], 'ap.e.dateOrder': ['The end date is before the start date.', 'Дата окончания раньше даты начала.', 'Tugash sanasi boshlanishdan oldin.'],
    'ap.e.observed': ['Enter when the price was observed.', 'Укажите, когда наблюдалась цена.', 'Narx qachon kuzatilganini kiriting.'], 'ap.e.future': ['The observation time cannot be in the future.', 'Время наблюдения не может быть в будущем.', 'Kuzatish vaqti kelajakda bo‘lishi mumkin emas.'],
    'ap.e.url': ['The source URL must start with https://', 'Ссылка должна начинаться с https://', 'Havola https:// bilan boshlanishi kerak'], 'ap.e.urlNeeded': ['Official and aggregator prices need a source URL.', 'Для официальных цен и данных агрегатора нужна ссылка на источник.', 'Rasmiy va agregator narxlari uchun manba havolasi kerak.'],
    'ap.up.tableT': ['CSV or Excel file', 'Файл CSV или Excel', 'CSV yoki Excel fayli'], 'ap.up.tableD': ['Tables go through the import wizard: parse, match, validate, review and import.', 'Таблицы проходят через мастер импорта: разбор, сопоставление, проверка, модерация и импорт.', 'Jadvallar import ustasi orqali o‘tadi: tahlil, moslashtirish, tekshirish, ko‘rib chiqish va import.'], 'ap.up.toWizard': ['Open the import wizard', 'Открыть мастер импорта', 'Import ustasini ochish'],
    'ap.up.imgT': ['Catalogue page photo or screenshot', 'Фото страницы каталога или скриншот', 'Katalog sahifasi surati yoki skrinshot'], 'ap.up.imgD': ['NARX does not read numbers from images automatically. A person types the values next to the image, and a moderator approves them before anything is published.', 'NARX не распознаёт цифры на изображениях автоматически. Человек вводит значения рядом с изображением, а модератор одобряет их перед публикацией.', 'NARX suratdagi raqamlarni avtomatik o‘qimaydi. Inson qiymatlarni surat yonida kiritadi, moderator esa e’lon qilishdan oldin tasdiqlaydi.'],
    'ap.up.choose': ['Choose image', 'Выбрать изображение', 'Suratni tanlash'], 'ap.up.eType': ['Use a PNG, JPEG or WebP image.', 'Нужно изображение PNG, JPEG или WebP.', 'PNG, JPEG yoki WebP surat kerak.'], 'ap.up.eSize': ['The image is larger than 8 MB.', 'Изображение больше 8 МБ.', 'Surat 8 MB dan katta.'], 'ap.up.eRead': ['The image could not be read.', 'Не удалось прочитать изображение.', 'Suratni o‘qib bo‘lmadi.'],
    'ap.up.added': ['Image added. Type the values you can see, then submit for review.', 'Изображение добавлено. Введите значения, которые видите, и отправьте на проверку.', 'Surat qo‘shildi. Ko‘rib turgan qiymatlarni kiriting va tekshiruvga yuboring.'], 'ap.up.noOcr': ['values are typed by a person, not read automatically', 'значения вводит человек, а не автоматика', 'qiymatlarni inson kiritadi, avtomatik emas'],
    'ap.up.transcribe': ['Type what the image shows', 'Введите то, что видно на изображении', 'Suratda ko‘ringanini kiriting'], 'ap.up.submit': ['Submit for review', 'Отправить на проверку', 'Tekshiruvga yuborish'], 'ap.up.discard': ['Discard image', 'Удалить изображение', 'Suratni o‘chirish'],
    'ap.up.discardT': ['Discard this image?', 'Удалить изображение?', 'Surat o‘chirilsinmi?'], 'ap.up.discardD': ['The image is removed from this browser. Prices already submitted stay in the review queue.', 'Изображение удаляется из этого браузера. Уже отправленные цены остаются в очереди.', 'Surat bu brauzerdan o‘chiriladi. Yuborilgan narxlar navbatda qoladi.'], 'ap.up.sent': ['Sent to the review queue.', 'Отправлено в очередь проверки.', 'Tekshiruv navbatiga yuborildi.'],
    'ap.upAlt': ['Uploaded image: {n}', 'Загруженное изображение: {n}', 'Yuklangan surat: {n}'],
    'ap.fr.intro': ['How many days after collection a price counts as fresh, recent or aging. After that it is outdated and never shown as current.', 'Сколько дней после сбора цена считается свежей, недавней или стареющей. После этого она устаревает и не показывается как текущая.', 'Yig‘ishdan keyin necha kun narx yangi, yaqinda yoki eskirmoqda hisoblanadi. Keyin u eskiradi va joriy sifatida ko‘rsatilmaydi.'],
    'ap.fr.unit': ['Days since collection. Ended promotions are always outdated.', 'Дней с момента сбора. Закончившиеся акции всегда устаревшие.', 'Yig‘ishdan keyingi kunlar. Tugagan aksiyalar doim eskirgan.'], 'ap.fr.default': ['Restore defaults (1 / 3 / 14)', 'По умолчанию (1 / 3 / 14)', 'Standart (1 / 3 / 14)'],
    'ap.fr.err': ['Use whole days from 0 to 365, with fresh ≤ recent < aging.', 'Используйте целые дни от 0 до 365, причём свежая ≤ недавняя < стареющая.', '0 dan 365 gacha butun kunlar, yangi ≤ yaqinda < eskirmoqda bo‘lsin.'],

    // admin: import wizard
    'iw.tab': ['Import wizard', 'Мастер импорта', 'Import ustasi'], 'iw.title': ['Import retailer prices', 'Импорт цен сетей', 'Tarmoq narxlarini import qilish'],
    'iw.intro': ['Ten steps from source to approved records. Nothing is imported silently: you see the parse, matching, validation, duplicates and a report before you approve.', 'Десять шагов от источника до одобренных записей. Ничего не импортируется молча: перед одобрением вы видите разбор, сопоставление, проверку, дубликаты и отчёт.', 'Manbadan tasdiqlangan yozuvlargacha o‘n qadam. Hech narsa jimgina import qilinmaydi: tasdiqlashdan oldin tahlil, moslik, tekshiruv, dublikatlar va hisobotni ko‘rasiz.'],
    'iw.restart': ['Start over', 'Начать заново', 'Qaytadan boshlash'], 'iw.back': ['Back', 'Назад', 'Orqaga'], 'iw.next': ['Next', 'Далее', 'Keyingi'],
    'iw.s1': ['Retailer', 'Сеть', 'Tarmoq'], 'iw.s2': ['Source', 'Источник', 'Manba'], 'iw.s3': ['Collect or upload', 'Сбор или загрузка', 'Yig‘ish yoki yuklash'], 'iw.s4': ['Parse', 'Разбор', 'Tahlil'], 'iw.s5': ['Match', 'Сопоставление', 'Moslashtirish'],
    'iw.s6': ['Preview', 'Просмотр', 'Ko‘rib chiqish'], 'iw.s7': ['Validate', 'Проверка', 'Tekshirish'], 'iw.s8': ['Duplicates and conflicts', 'Дубликаты и конфликты', 'Dublikatlar va ziddiyatlar'], 'iw.s9': ['Admin review', 'Модерация', 'Admin tekshiruvi'], 'iw.s10': ['Import and report', 'Импорт и отчёт', 'Import va hisobot'],
    'iw.r.korzinka': ['Official catalogue (supermarkets and the delivery-only section)', 'Официальный каталог (супермаркеты и раздел «только доставка»)', 'Rasmiy katalog (supermarketlar va «faqat yetkazib berish» bo‘limi)'],
    'iw.r.korzinka-mahalla': ['No public price source found; upload only', 'Публичный источник цен не найден; только загрузка', 'Ochiq narx manbasi topilmadi; faqat yuklash'], 'iw.r.makro': ['Official website promotions', 'Акции на официальном сайте', 'Rasmiy saytdagi aksiyalar'],
    'iw.src.snapshot': ['Verified snapshot of the official source', 'Проверенный снимок официального источника', 'Rasmiy manbaning tekshirilgan surati'], 'iw.src.snapshotD': ['{r}: {n} rows collected on 7–8 Dec 2026 from the public page, checked row by row against the page.', '{r}: {n} строк, собранных 7–8 дек 2026 с открытой страницы и сверенных построчно.', '{r}: 7–8-dek 2026 da ochiq sahifadan yig‘ilgan va qatorma-qator solishtirilgan {n} qator.'],
    'iw.src.file': ['Upload a CSV or Excel file', 'Загрузить CSV или Excel', 'CSV yoki Excel yuklash'], 'iw.src.fileD': ['For example a catalogue export, a price list from the retailer or a file from a field collector.', 'Например, выгрузка каталога, прайс-лист сети или файл сборщика.', 'Masalan, katalog eksporti, tarmoq narx ro‘yxati yoki yig‘uvchi fayli.'],
    'iw.src.paste': ['Paste CSV text', 'Вставить текст CSV', 'CSV matnini qo‘yish'], 'iw.src.pasteD': ['Paste rows copied from a spreadsheet.', 'Вставьте строки, скопированные из таблицы.', 'Jadvaldan nusxalangan qatorlarni qo‘ying.'],
    'iw.liveNote': ['In production, collection runs as a scheduled server job. This prototype runs in your browser, which cannot read other websites, so it uses the verified snapshot or your file.', 'В рабочей версии сбор выполняет серверная задача по расписанию. Прототип работает в браузере, который не может читать другие сайты, поэтому использует проверенный снимок или ваш файл.', 'Ishchi versiyada yig‘ishni jadval bo‘yicha server vazifasi bajaradi. Prototip brauzerda ishlaydi va boshqa saytlarni o‘qiy olmaydi, shuning uchun tekshirilgan surat yoki sizning faylingizdan foydalanadi.'],
    'iw.mahallaNote': ['Korzinka says catalogue offers may differ in Mahalla stores. Only import Mahalla prices from a source that is specifically about Korzinka Mahalla.', 'Korzinka указывает, что в Mahalla предложения каталога могут отличаться. Импортируйте цены Mahalla только из источника именно о Korzinka Mahalla.', 'Korzinka Mahalla do‘konlarida katalog takliflari farq qilishi mumkinligini aytadi. Mahalla narxlarini faqat aynan Korzinka Mahalla haqidagi manbadan import qiling.'],
    'iw.snapD': ['Loads the verified {r} rows exactly as collected. Fields the source does not publish (barcode, branch stock) stay empty.', 'Загружает проверенные строки {r} в точности как собраны. Поля, которых нет в источнике (штрихкод, наличие в филиалах), остаются пустыми.', '{r} ning tekshirilgan qatorlarini yig‘ilganidek yuklaydi. Manbada yo‘q maydonlar (shtrix-kod, filial mavjudligi) bo‘sh qoladi.'],
    'iw.loadSnap': ['Load snapshot', 'Загрузить снимок', 'Suratni yuklash'], 'iw.loaded': ['{n} rows loaded', 'Загружено строк: {n}', '{n} ta qator yuklandi'], 'iw.chooseFile': ['Choose CSV or .xlsx file', 'Выбрать CSV или .xlsx', 'CSV yoki .xlsx tanlash'],
    'iw.fileHelp': ['Up to 5 MB and 3 000 rows. The first row must be a header with at least a name and a price column.', 'До 5 МБ и 3 000 строк. Первая строка — заголовок, нужны как минимум столбцы названия и цены.', '5 MB va 3 000 qatorgacha. Birinchi qator sarlavha bo‘lishi, kamida nom va narx ustunlari kerak.'],
    'iw.paste': ['CSV text', 'Текст CSV', 'CSV matni'], 'iw.parseBtn': ['Read rows', 'Прочитать строки', 'Qatorlarni o‘qish'], 'iw.pasted': ['pasted text', 'вставленный текст', 'qo‘yilgan matn'],
    'iw.template': ['Column names can be in English, Russian or Uzbek (name, size, price, regular_price, valid_from, valid_until, barcode, source_url).', 'Названия столбцов можно писать на английском, русском или узбекском (name, size, price, regular_price, valid_from, valid_until, barcode, source_url).', 'Ustun nomlari ingliz, rus yoki o‘zbek tilida bo‘lishi mumkin (name, size, price, regular_price, valid_from, valid_until, barcode, source_url).'], 'iw.tplBtn': ['Download template', 'Скачать шаблон', 'Shablonni yuklab olish'],
    'iw.e.already': ['This batch was already imported. Load the file again to start a new import.', 'Эта партия уже импортирована. Загрузите файл заново, чтобы начать новый импорт.', 'Bu partiya allaqachon import qilingan. Yangi import uchun faylni qayta yuklang.'],
    'iw.e.empty': ['The file has no data rows.', 'В файле нет строк с данными.', 'Faylda ma’lumot qatorlari yo‘q.'], 'iw.e.tooMany': ['More than 3 000 rows: split the file.', 'Больше 3 000 строк: разделите файл.', '3 000 qatordan ko‘p: faylni bo‘ling.'], 'iw.e.cols': ['Could not find a name and a price column in the header.', 'В заголовке не найдены столбцы названия и цены.', 'Sarlavhada nom va narx ustunlari topilmadi.'],
    'iw.e.big': ['The file is larger than 5 MB.', 'Файл больше 5 МБ.', 'Fayl 5 MB dan katta.'], 'iw.e.type': ['Use a .csv or .xlsx file.', 'Нужен файл .csv или .xlsx.', '.csv yoki .xlsx fayl kerak.'], 'iw.e.invalid': ['Invalid file.', 'Некорректный файл.', 'Noto‘g‘ri fayl.'],
    'iw.snapFieldsMk': ['Fields read from the source: product id, name (RU and UZ), category, current price, previous price, discount shown by Makro, Tashkent-only flag, promotion period, image path.', 'Поля из источника: id товара, название (RU и UZ), категория, текущая цена, предыдущая цена, скидка по данным Makro, отметка «только Ташкент», период акции, путь к фото.', 'Manbadan o‘qilgan maydonlar: mahsulot id, nom (RU va UZ), turkum, joriy narx, avvalgi narx, Makro ko‘rsatgan chegirma, «faqat Toshkent» belgisi, aksiya davri, surat yo‘li.'],
    'iw.mapping': ['Columns detected:', 'Найденные столбцы:', 'Aniqlangan ustunlar:'], 'iw.snapFields': ['Fields read from the source: name (RU and UZ), current price, previous price, price tag, sold by weight or by piece, size field, promotion dates and label, image path.', 'Поля из источника: название (RU и UZ), текущая цена, предыдущая цена, ценник, весовой или штучный, поле фасовки, даты и метка акции, путь к фото.', 'Manbadan o‘qilgan maydonlar: nom (RU va UZ), joriy narx, avvalgi narx, narx yorlig‘i, tortib yoki dona sotiladi, hajm maydoni, aksiya sanalari va belgisi, surat yo‘li.'],
    'iw.rows': ['Rows', 'Строк', 'Qatorlar'], 'iw.withSize': ['With a pack size', 'С фасовкой', 'Qadoq hajmi bilan'], 'iw.badPrices': ['Unreadable prices', 'Нечитаемые цены', 'O‘qilmaydigan narxlar'], 'iw.badDates': ['Unreadable dates', 'Нечитаемые даты', 'O‘qilmaydigan sanalar'],
    'iw.noSize': ['no size', 'нет фасовки', 'hajm yo‘q'], 'iw.badPrice': ['unreadable', 'не читается', 'o‘qilmaydi'], 'iw.badDate': ['unreadable', 'не читается', 'o‘qilmaydi'], 'iw.firstN': ['First {n} of {m} rows.', 'Первые {n} из {m} строк.', '{m} qatordan dastlabki {n} tasi.'],
    'iw.matchD': ['How each row was linked to the NARX catalogue.', 'Как каждая строка связана с каталогом NARX.', 'Har bir qator NARX katalogiga qanday bog‘langan.'],
    'iw.matchRule': ['Rows are never merged because names look similar. Near matches are listed in step 8 and go to the match decisions for a person to decide.', 'Строки не объединяются из-за похожих названий. Похожие варианты показаны на шаге 8 и передаются человеку на решение.', 'Qatorlar nomlari o‘xshashligi uchun birlashtirilmaydi. O‘xshash variantlar 8-qadamda ko‘rsatiladi va inson qaroriga yuboriladi.'],
    'iw.st.new': ['New product', 'Новый товар', 'Yangi mahsulot'], 'iw.st.updated': ['Price update', 'Обновление цены', 'Narx yangilanishi'], 'iw.st.confirmed': ['Same price, new observation', 'Та же цена, новое наблюдение', 'Bir xil narx, yangi kuzatuv'], 'iw.st.unchanged': ['Already imported', 'Уже импортировано', 'Allaqachon import qilingan'],
    'iw.st.review': ['Needs review', 'На проверку', 'Tekshiruv kerak'], 'iw.st.duplicate': ['Duplicate', 'Дубликат', 'Dublikat'], 'iw.st.failed': ['Failed', 'Ошибка', 'Xato'],
    'iw.valD': ['Errors hold a record for moderator review; warnings are shown with the record; notes are informational.', 'Ошибки отправляют запись на проверку модератору; предупреждения показываются вместе с записью; заметки — для информации.', 'Xatolar yozuvni moderator tekshiruviga yuboradi; ogohlantirishlar yozuv bilan ko‘rsatiladi; izohlar ma’lumot uchun.'],
    'iw.level': ['Level', 'Уровень', 'Daraja'], 'iw.count': ['Count', 'Кол-во', 'Soni'], 'iw.examples': ['Examples', 'Примеры', 'Misollar'], 'iw.noIssues': ['No issues found.', 'Замечаний нет.', 'Muammo topilmadi.'],
    'iw.lv.error': ['Error', 'Ошибка', 'Xato'], 'iw.lv.warn': ['Warning', 'Предупреждение', 'Ogohlantirish'], 'iw.lv.info': ['Note', 'Заметка', 'Izoh'],
    'iw.dupT': ['Exact duplicates ({n})', 'Точные дубликаты ({n})', 'Aniq dublikatlar ({n})'], 'iw.dupOf': ['same as {id}; kept once', 'совпадает с {id}; оставлен один раз', '{id} bilan bir xil; bir marta qoldirildi'], 'iw.confT': ['Price conflicts ({n})', 'Конфликты цен ({n})', 'Narx ziddiyatlari ({n})'],
    'iw.possT': ['Possible matches with other retailers ({n})', 'Возможные совпадения с другими сетями ({n})', 'Boshqa tarmoqlar bilan ehtimoliy mosliklar ({n})'], 'iw.possD': ['Not merged. After import they appear in Retailer prices → Match decisions.', 'Не объединены. После импорта они появятся в «Цены сетей → Сопоставления».', 'Birlashtirilmagan. Importdan keyin «Tarmoq narxlari → Moslik qarorlari»da paydo bo‘ladi.'],
    'iw.revD': ['Choose which records to import. Valid new records and price updates are selected; records that failed a check can be imported only into the review queue.', 'Выберите записи для импорта. Корректные новые записи и обновления цен уже выбраны; записи с ошибками попадут только в очередь проверки.', 'Import qilinadigan yozuvlarni tanlang. To‘g‘ri yangi yozuvlar va narx yangilanishlari tanlangan; xatoli yozuvlar faqat tekshiruv navbatiga tushadi.'],
    'iw.selValid': ['Select all valid', 'Выбрать все корректные', 'Barcha to‘g‘rilarini tanlash'], 'iw.selNone': ['Select none', 'Снять выбор', 'Tanlovni bekor qilish'], 'iw.selected': ['{n} of {m} selected', 'Выбрано {n} из {m}', '{m} tadan {n} tasi tanlangan'],
    'iw.approveRow': ['Import {n}', 'Импортировать {n}', '{n} ni import qilish'], 'iw.willHold': ['Will be held for review', 'Будет отправлено на проверку', 'Tekshiruvga yuboriladi'], 'iw.nothingNew': ['Nothing new to import: these records are already in NARX.', 'Импортировать нечего: эти записи уже есть в NARX.', 'Import qilinadigan yangi narsa yo‘q: bu yozuvlar NARX’da bor.'],
    'iw.repD': ['This report can be exported before or after importing.', 'Отчёт можно экспортировать до и после импорта.', 'Hisobotni importdan oldin ham, keyin ham eksport qilish mumkin.'], 'iw.promoSplit': ['Promotions: {a} active, {u} starting later, {e} already ended.', 'Акции: активных {a}, начнутся позже {u}, уже закончились {e}.', 'Aksiyalar: faol {a}, keyinroq boshlanadi {u}, tugagan {e}.'],
    'iw.importN': ['Import {n} approved', 'Импортировать одобренные ({n})', 'Tasdiqlanganlarni import qilish ({n})'], 'iw.confT': ['Import these records?', 'Импортировать эти записи?', 'Bu yozuvlar import qilinsinmi?'],
    'iw.confD': ['{n} records will be saved as a new import batch. Records that failed a check go to the review queue instead of being published.', 'Записей будет сохранено как новая партия: {n}. Записи с ошибками попадут в очередь проверки и не будут опубликованы.', '{n} ta yozuv yangi import partiyasi sifatida saqlanadi. Xatoli yozuvlar e’lon qilinmaydi, tekshiruv navbatiga tushadi.'],
    'iw.importedOk': ['Import completed: {n} records in batch {b}.', 'Импорт завершён: {n} записей в партии {b}.', 'Import yakunlandi: {b} partiyasida {n} ta yozuv.'], 'iw.importedHeld': ['{n} are held for review.', 'На проверке: {n}.', 'Tekshiruvda: {n}.'],
    'iw.seeRecords': ['See imported records', 'Смотреть импортированные записи', 'Import qilingan yozuvlarni ko‘rish'], 'iw.repCsv': ['Export report (CSV)', 'Экспорт отчёта (CSV)', 'Hisobotni eksport (CSV)'], 'iw.repJson': ['Export report (JSON)', 'Экспорт отчёта (JSON)', 'Hisobotni eksport (JSON)'],

    // insights: real promotions
    'ri.title': ['What the four chains publish', 'Что публикуют четыре сети', 'To‘rt tarmoq nimalarni e’lon qiladi'], 'ri.chip': ['Official sources', 'Официальные источники', 'Rasmiy manbalar'],
    'ri.d': ['A discount is counted only where the chain published both prices; multi-buy offers are counted separately. The number of offers shows what a chain publishes, not how much it sells or how expensive it is.', 'Скидка считается, только если сеть опубликовала обе цены; акции на несколько штук считаются отдельно. Число предложений показывает, сколько цен сеть публикует, а не её ассортимент или уровень цен.', 'Chegirma faqat tarmoq ikkala narxni e’lon qilgan bo‘lsa hisoblanadi; bir nechta dona aksiyalari alohida sanaladi. Takliflar soni tarmoq nechta narx e’lon qilishini ko‘rsatadi, uning assortimenti yoki narx darajasini emas.'],
    'ri.listings': ['Current listings', 'Текущих предложений', 'Joriy takliflar'], 'ri.withDisc': ['With a discount', 'Со скидкой', 'Chegirmali'], 'ri.medDisc': ['Median discount', 'Медианная скидка', 'Mediana chegirma'], 'ri.maxDisc': ['Largest discount', 'Максимальная скидка', 'Eng katta chegirma'],
    'ri.multi': ['Multi-buy offers', 'Акции на несколько штук', 'Bir nechta dona aksiyalari'], 'ri.upcoming': ['Starting later', 'Начнутся позже', 'Keyinroq boshlanadi'],
    'ri.catT': ['Median discount by category', 'Медианная скидка по категориям', 'Toifalar bo‘yicha mediana chegirma'], 'ri.catNote': ['Number of discounted listings in brackets. Categories with fewer than 4 discounted listings are not shown.', 'В скобках — число предложений со скидкой. Категории, где таких меньше 4, не показаны.', 'Qavs ichida — chegirmali takliflar soni. 4 tadan kam bo‘lgan toifalar ko‘rsatilmagan.'],
    'ri.demoT': ['Price trends and spreads (demo analytics)', 'Динамика и разброс цен (демо-аналитика)', 'Narx dinamikasi va farqlari (demo tahlil)'],
    // insights benchmark
    'bm.title': ['Category benchmarks reported by an aggregator', 'Ориентиры по категориям от агрегатора', 'Agregator bergan toifa mo‘ljallari'],
    'bm.d': ['Xalq Savati publishes the lowest price it found per category. These are not product prices and are not used in comparisons; values that look implausible are flagged.', 'Xalq Savati публикует самую низкую найденную цену по категории. Это не цены товаров и в сравнениях не используются; неправдоподобные значения помечены.', 'Xalq Savati har bir toifa bo‘yicha topgan eng past narxni e’lon qiladi. Bu mahsulot narxlari emas va solishtirishda ishlatilmaydi; ishonchsiz qiymatlar belgilangan.'],
    'bm.cat': ['Category (as published)', 'Категория (как у источника)', 'Toifa (manbadagidek)'], 'bm.low': ['Lowest reported', 'Минимум', 'Eng past'], 'bm.where': ['Where (as reported)', 'Где (по данным)', 'Qayerda (xabarga ko‘ra)'], 'bm.flag': ['Implausible, needs review', 'Неправдоподобно, нужна проверка', 'Ishonchsiz, tekshirish kerak'],
    'bm.date': ['Page dated 7 Dec 2026, viewed 8 Dec 2026', 'Страница от 7 дек 2026, просмотрена 8 дек 2026', 'Sahifa 7-dek 2026, ko‘rilgan 8-dek 2026']
  };
  Object.keys(T).forEach(k => { L.T[k] = T[k]; });
  // new categories (RU, UZ)
  Object.assign(L.CN, {
    baby: ['Детские товары', 'Bolalar uchun mahsulotlar'], cheese: ['Сыр', 'Pishloq'], sausages: ['Колбасы и деликатесы', 'Kolbasa va delikateslar'], frozen: ['Замороженные продукты и мороженое', 'Muzlatilgan mahsulotlar va muzqaymoq'],
    canned: ['Консервы и соленья', 'Konserva va tuzlamalar'], sauces: ['Соусы и приправы', 'Souslar va ziravorlar'], cereal: ['Каши и сухие завтраки', 'Bo‘tqalar va quruq nonushtalar'], sweets: ['Шоколад и сладости', 'Shokolad va shirinliklar'],
    biscuits: ['Печенье и крекеры', 'Pechene va krekerlar'], snacks: ['Чипсы и снеки', 'Chips va gazaklar'], cosmetics: ['Уход за телом и волосами', 'Tana va soch parvarishi'], pet: ['Товары для животных', 'Uy hayvonlari uchun'],
    'baby-food': ['Детское питание и смеси', 'Bolalar ovqati va aralashmalar'], diapers: ['Подгузники', 'Tagliklar'], unsorted: ['Без категории', 'Toifasiz'], ready: ['Готовые блюда и салаты', 'Tayyor taomlar va salatlar'], fish: ['Рыба и морепродукты', 'Baliq va dengiz mahsulotlari']
  });
  // product types (RU, UZ) — used by search and on product pages
  L.TY = Object.assign(L.TY || {}, {
    'nappies': ["Подгузники", "Tagliklar"],
    'formula': ["Детская смесь", "Bolalar aralashmasi"],
    'baby-food': ["Детское питание", "Bolalar ovqati"],
    'wipes': ["Влажные салфетки", "Nam salfetkalar"],
    'pet-food': ["Корм для животных", "Hayvonlar uchun yem"],
    'pads': ["Гигиенические прокладки", "Gigiyenik prokladkalar"],
    'toothpaste': ["Зубная паста", "Tish pastasi"],
    'toothbrush': ["Зубная щётка", "Tish cho‘tkasi"],
    'soap': ["Мыло", "Sovun"],
    'shampoo': ["Шампунь", "Shampun"],
    'body-care': ["Уход за телом", "Tana parvarishi"],
    'laundry': ["Стирка", "Kir yuvish vositalari"],
    'toilet-paper': ["Туалетная бумага", "Tualet qog‘ozi"],
    'paper': ["Салфетки и полотенца", "Salfetka va sochiqlar"],
    'cleaner': ["Чистящие средства", "Tozalash vositalari"],
    'ice-cream': ["Мороженое", "Muzqaymoq"],
    'seafood': ["Морепродукты", "Dengiz mahsulotlari"],
    'fish': ["Рыба", "Baliq"],
    'sausage': ["Колбасы", "Kolbasa"],
    'chicken': ["Курица", "Tovuq go‘shti"],
    'meat': ["Мясо", "Go‘sht"],
    'curd-snack': ["Глазированный сырок", "Glazurlangan tvorog"],
    'cheese': ["Сыр", "Pishloq"],
    'eggs': ["Яйца", "Tuxum"],
    'butter': ["Масло сливочное и маргарин", "Sariyog‘ va margarin"],
    'yogurt': ["Йогурт", "Yogurt"],
    'kefir': ["Кефир и кисломолочные", "Kefir va qatiq"],
    'condensed-milk': ["Сгущённое молоко", "Quyultirilgan sut"],
    'dairy': ["Молочные продукты", "Sut mahsulotlari"],
    'milk': ["Молоко", "Sut"],
    'olive-oil': ["Оливковое масло", "Zaytun moyi"],
    'oil': ["Растительное масло", "O‘simlik yog‘i"],
    'chips': ["Чипсы", "Chips"],
    'crackers': ["Крекеры", "Krekerlar"],
    'gum': ["Жевательная резинка", "Saqich"],
    'marmalade': ["Мармелад", "Marmelad"],
    'puffs': ["Хлебцы и снеки", "Non hlebsalar va gazaklar"],
    'biscuits': ["Печенье и вафли", "Pechene va vaflilar"],
    'chocolate': ["Шоколад", "Shokolad"],
    'sweets': ["Конфеты", "Konfetlar"],
    'mayonnaise': ["Майонез", "Mayonez"],
    'ketchup': ["Кетчуп и томатная паста", "Ketchup va tomat pastasi"],
    'sauce': ["Соусы", "Souslar"],
    'stock': ["Бульонные кубики", "Bulyon kublari"],
    'pickles': ["Соленья", "Tuzlamalar"],
    'canned': ["Консервы", "Konservalar"],
    'porridge': ["Каши и хлопья", "Bo‘tqa va yormalar"],
    'buckwheat': ["Гречка", "Grechka"],
    'rice': ["Рис", "Guruch"],
    'semolina': ["Манка", "Manniy yormasi"],
    'flour': ["Мука", "Un"],
    'pasta': ["Макароны", "Makaron"],
    'coffee': ["Кофе", "Qahva"],
    'tea': ["Чай", "Choy"],
    'water': ["Вода", "Suv"],
    'juice': ["Сок и нектар", "Sharbat va nektar"],
    'soft-drink': ["Газированные напитки", "Gazli ichimliklar"],
    'fruit': ["Фрукты", "Mevalar"],
    'vegetable': ["Овощи", "Sabzavotlar"]
  });
  Object.assign(L.RN, { korzinka: ['Korzinka', 'Korzinka'], 'korzinka-mahalla': ['Korzinka Mahalla', 'Korzinka Mahalla'], makro: ['Makro', 'Makro'], baraka: ['Baraka Market', 'Baraka Market'], magnit: ['Magnit', 'Magnit'] });
  Object.assign(L.RF, { 'Korzinka Mahalla': ['Формат Korzinka Mahalla', 'Korzinka Mahalla formati'] });
})();

;
/* js/i18n-more.js */
/* Translations for the assistant entry points, About, FAQ, Contact, Your NARX and product comparison (EN / RU / UZ). */
(function () {
  'use strict';
  const L = window.NARX_I18N;
  const T = {
    'rd.nameEnNote': ['The English name is a translation by NARX; the retailer’s own name is shown above.', 'Английское название — перевод NARX; название от сети указано выше.', 'Inglizcha nom — NARX tarjimasi; tarmoqning o‘z nomi yuqorida ko‘rsatilgan.'], 'rd.nameUzNote': ['The Uzbek name is a translation by NARX; the retailer published the name in Russian only.', 'Узбекское название — перевод NARX; сеть опубликовала название только на русском.', 'O‘zbekcha nom — NARX tarjimasi; tarmoq nomni faqat rus tilida e’lon qilgan.'],
    // store locator
    'loc.title': ['Find a store', 'Найти магазин', 'Do‘kon topish'],
    'loc.kicker': ['Store map', 'Карта магазинов', 'Do‘konlar xaritasi'],
    'home.locT': ['Find a supermarket near you', 'Найдите супермаркет рядом', 'Yaqiningizdagi supermarketni toping'],
    'home.locSub': ['{n} grocery store locations across Uzbekistan, {t} of them in Tashkent. {v} come from the retailers’ own store lists, and every location shows where it came from.', 'Адреса продуктовых магазинов по всему Узбекистану: {n}, из них в Ташкенте — {t}. {v} взяты из собственных списков сетей, и у каждого адреса указан источник.', 'O‘zbekiston bo‘ylab oziq-ovqat do‘konlari manzillari: {n} ta, shundan Toshkentda — {t} ta. {v} tasi tarmoqlarning o‘z ro‘yxatlaridan olingan va har bir manzilning manbasi ko‘rsatilgan.'],
    'home.locNone': ['Real store locations are being added. Only sourced addresses will appear on the map.', 'Реальные адреса магазинов добавляются. На карте появятся только адреса с указанным источником.', 'Haqiqiy do‘kon manzillari qo‘shilmoqda. Xaritada faqat manbasi bor manzillar chiqadi.'],
    'home.locCta': ['Open the store map', 'Открыть карту магазинов', 'Do‘konlar xaritasini ochish'],
    'home.locMap': ['Map of {n} store locations in Tashkent', 'Карта: магазинов в Ташкенте — {n}', 'Xarita: Toshkentdagi {n} ta do‘kon'],
    'loc.lead': ['{n} grocery stores across {c} on one map, starting with Tashkent. {v} come from the chains’ own store lists; the rest are marked Unverified and say why. Locations are kept apart from prices: a store on the map does not mean NARX has its prices.', 'На карте {n} продуктовых магазинов Узбекистана, начиная с Ташкента. {v} взяты из списков самих сетей, остальные помечены «Не проверено» с объяснением причины. Адреса хранятся отдельно от цен: если магазин есть на карте, это не значит, что у NARX есть его цены.', 'Xaritada O‘zbekistondagi {n} ta oziq-ovqat do‘koni bor, Toshkentdan boshlab. {v} tasi tarmoqlarning o‘z ro‘yxatidan olingan, qolganlari sababi bilan «Tasdiqlanmagan» deb belgilangan. Manzillar narxlardan alohida saqlanadi: do‘kon xaritada bo‘lishi NARX’da uning narxlari borligini anglatmaydi.'],
    'loc.empty': ['Store locations could not be loaded. Please reload the page.', 'Не удалось загрузить адреса магазинов. Обновите страницу.', 'Do‘kon manzillarini yuklab bo‘lmadi. Sahifani yangilang.'],
    'loc.loading': ['Loading the store map…', 'Загружаем карту магазинов…', 'Do‘konlar xaritasi yuklanmoqda…'],
    'loc.h24': ['Open 24 hours', 'Круглосуточно', 'Kecha-kunduz'], 'loc.daily': ['Daily {h}', 'Ежедневно {h}', 'Har kuni {h}'],
    'loc.phoneChain': ['chain call centre, as listed by the retailer', 'колл-центр сети, указан самой сетью', 'tarmoq call-markazi, tarmoqning o‘zi ko‘rsatgan'],
    'loc.noPinChip': ['No map pin', 'Без метки на карте', 'Xaritada belgisiz'],
    'loc.gmapsSearch': ['Search in Google Maps', 'Найти в Google Картах', 'Google Xaritada qidirish'],
    'loc.st.reconstruction': ['Under reconstruction (retailer)', 'На реконструкции (по данным сети)', 'Rekonstruksiyada (tarmoq ma’lumoti)'], 'loc.st.soon': ['Opening soon (retailer)', 'Скоро открытие (по данным сети)', 'Tez orada ochiladi (tarmoq ma’lumoti)'],
    'loc.issue.coords': ['The retailer’s list gives coordinates for this store that cannot be right (they fall outside Uzbekistan or are swapped), so NARX shows it without a map pin. Use the address to find it.', 'В списке сети для этого магазина указаны координаты, которые не могут быть верными (они вне Узбекистана или перепутаны местами), поэтому NARX показывает его без метки на карте. Ищите по адресу.', 'Tarmoq ro‘yxatida bu do‘kon uchun noto‘g‘ri koordinatalar ko‘rsatilgan (O‘zbekistondan tashqarida yoki o‘rni almashgan), shuning uchun NARX uni xaritada belgisiz ko‘rsatadi. Manzil bo‘yicha qidiring.'],
    'loc.issue.shared': ['The retailer’s list gives exactly the same coordinates for this store and another one, so the pin may be in the wrong place. Check the address before you go.', 'В списке сети у этого и ещё одного магазина одинаковые координаты, поэтому метка может стоять не там. Проверьте адрес перед поездкой.', 'Tarmoq ro‘yxatida bu va yana bir do‘konning koordinatalari bir xil, shuning uchun belgi noto‘g‘ri joyda bo‘lishi mumkin. Borishdan oldin manzilni tekshiring.'],
    'loc.issue.conflict': ['The retailer’s list uses the same store code for two different places, so NARX cannot tell which location is current. Check before you go.', 'В списке сети один и тот же код магазина указан для двух разных мест, поэтому NARX не может определить, какой адрес актуален. Проверьте перед поездкой.', 'Tarmoq ro‘yxatida bitta do‘kon kodi ikki xil joy uchun ko‘rsatilgan, shuning uchun NARX qaysi manzil amaldagi ekanini aniqlay olmaydi. Borishdan oldin tekshiring.'],
    'loc.issue.mismatch': ['The coordinates in the retailer’s list do not match the district in its own address. Check before you go.', 'Координаты в списке сети не совпадают с районом, указанным в её же адресе. Проверьте перед поездкой.', 'Tarmoq ro‘yxatidagi koordinatalar uning o‘z manzilidagi tumanga mos kelmaydi. Borishdan oldin tekshiring.'],
    'loc.regionsG': ['Cities and regions', 'Города и области', 'Shaharlar va viloyatlar'], 'loc.tashDistrictsG': ['Tashkent districts', 'Районы Ташкента', 'Toshkent tumanlari'],
    'loc.searchL': ['Search stores', 'Поиск магазинов', 'Do‘konlarni qidirish'], 'loc.searchPh': ['Street, district, neighbourhood or store name', 'Улица, район, махалля или название магазина', 'Ko‘cha, tuman, mahalla yoki do‘kon nomi'],
    'loc.brandsL': ['Filter by chain', 'Фильтр по сети', 'Tarmoq bo‘yicha saralash'], 'loc.other': ['Other grocery stores', 'Другие продуктовые', 'Boshqa oziq-ovqat do‘konlari'],
    'loc.districtL': ['Area', 'Район или область', 'Hudud'], 'loc.allDistricts': ['All of Uzbekistan', 'Весь Узбекистан', 'Butun O‘zbekiston'], 'loc.onlyVerified': ['Retailer-confirmed only', 'Только подтверждённые сетью', 'Faqat tarmoq tasdiqlagan'],
    'loc.nearMe': ['Find stores near me', 'Магазины рядом со мной', 'Yaqinimdagi do‘konlar'], 'loc.pick': ['Set my location on the map', 'Указать моё место на карте', 'Joylashuvimni xaritada belgilash'],
    'loc.pickNow': ['Tap or click the map where you are.', 'Нажмите на карте там, где вы находитесь.', 'Xaritada turgan joyingizni bosing.'],
    'loc.geoAsk': ['Asking your browser for your location…', 'Запрашиваем у браузера ваше местоположение…', 'Brauzerdan joylashuvingiz so‘ralmoqda…'],
    'loc.geoDenied': ['Location access was not allowed.', 'Доступ к местоположению не разрешён.', 'Joylashuvga ruxsat berilmadi.'], 'loc.geoFail': ['Your location isn’t available here.', 'Местоположение здесь недоступно.', 'Bu yerda joylashuv mavjud emas.'],
    'loc.geoNo': ['This browser can’t share your location. Set it on the map instead.', 'Этот браузер не передаёт местоположение. Укажите его на карте.', 'Bu brauzer joylashuvni bera olmaydi. Uni xaritada belgilang.'],
    'loc.geoAlt': ['You can set your location on the map instead.', 'Вместо этого можно указать место на карте.', 'Buning o‘rniga joylashuvni xaritada belgilashingiz mumkin.'],
    'loc.meGps': ['Sorted by straight-line distance from your location.', 'Отсортировано по расстоянию по прямой от вас.', 'Sizdan to‘g‘ri chiziq bo‘yicha masofa bo‘yicha saralangan.'], 'loc.meMap': ['Sorted by straight-line distance from the point you set.', 'Отсортировано по расстоянию по прямой от выбранной точки.', 'Belgilangan nuqtadan to‘g‘ri chiziq bo‘yicha masofa bo‘yicha saralangan.'],
    'loc.viewL': ['View', 'Вид', 'Ko‘rinish'], 'loc.map': ['Map', 'Карта', 'Xarita'], 'loc.list': ['List', 'Список', 'Ro‘yxat'], 'loc.listL': ['Store list', 'Список магазинов', 'Do‘konlar ro‘yxati'], 'loc.byDistance': ['nearest first', 'сначала ближайшие', 'avval eng yaqinlari'],
    'loc.count': ['{n} stores', 'Магазинов: {n}', '{n} ta do‘kon'], 'loc.shown': ['{n} on the map', 'На карте: {n}', 'Xaritada: {n}'], 'loc.cluster': ['{n} stores here — zoom in', 'Здесь магазинов: {n} — приблизьте', 'Bu yerda {n} ta do‘kon — kattalashtiring'],
    'loc.mapL': ['Map of grocery stores', 'Карта продуктовых магазинов', 'Oziq-ovqat do‘konlari xaritasi'], 'loc.mapHelp': ['Drag to move, scroll or pinch to zoom, or use the arrow keys and plus/minus. Select a pin to see the store.', 'Перетаскивайте карту, масштабируйте колёсиком или жестом, либо используйте стрелки и плюс/минус. Нажмите на метку, чтобы открыть магазин.', 'Xaritani suring, g‘ildirak yoki imo bilan kattalashtiring yoki strelkalar va plyus/minusdan foydalaning. Do‘konni ochish uchun belgini bosing.'],
    'loc.zin': ['Zoom in', 'Приблизить', 'Kattalashtirish'], 'loc.zout': ['Zoom out', 'Отдалить', 'Kichiklashtirish'], 'loc.zfit': ['Show all results', 'Показать все результаты', 'Barcha natijalarni ko‘rsatish'],
    'loc.m': ['{n} m', '{n} м', '{n} m'], 'loc.km': ['{n} km', '{n} км', '{n} km'], 'loc.mUnit': ['m', 'м', 'm'], 'loc.kmUnit': ['km', 'км', 'km'], 'loc.away': ['{d} away', '{d} от вас', 'sizdan {d}'],
    'loc.none': ['No stores match', 'Магазины не найдены', 'Mos do‘kon topilmadi'], 'loc.noneD': ['Try another street, district or chain, or clear the filters.', 'Попробуйте другую улицу, район или сеть либо сбросьте фильтры.', 'Boshqa ko‘cha, tuman yoki tarmoqni sinab ko‘ring yoki saralashni tozalang.'],
    'loc.closeCard': ['Close store details', 'Закрыть карточку магазина', 'Do‘kon kartasini yopish'], 'loc.verified': ['Listed by the retailer', 'В списке магазинов сети', 'Tarmoq ro‘yxatida'], 'loc.unverified': ['Unverified', 'Не проверено', 'Tasdiqlanmagan'],
    'loc.address': ['Address', 'Адрес', 'Manzil'], 'loc.noAddress': ['Street address not published', 'Адрес не опубликован', 'Manzil e’lon qilinmagan'], 'loc.hours': ['Opening hours', 'Часы работы', 'Ish vaqti'], 'loc.notVerified': ['Not verified', 'Не проверены', 'Tasdiqlanmagan'],
    'loc.phone': ['Phone', 'Телефон', 'Telefon'], 'loc.noPhone': ['Not available', 'Нет данных', 'Ma’lumot yo‘q'], 'loc.source': ['Location source', 'Источник адреса', 'Manzil manbasi'], 'loc.sourceLink': ['source', 'источник', 'manba'],
    'loc.checked': ['Collected {d}', 'Собрано {d}', 'Yig‘ilgan: {d}'], 'loc.collected': ['collected {d}', 'собрано {d}', 'yig‘ilgan: {d}'],
    'loc.src.retailer': ['Retailer’s own store list', 'Список магазинов на сайте сети', 'Tarmoq saytidagi do‘konlar ro‘yxati'], 'loc.src.osm': ['OpenStreetMap (community map data)', 'OpenStreetMap (общественные картографические данные)', 'OpenStreetMap (jamoatchilik xarita ma’lumotlari)'], 'loc.src.retailer+osm': ['Retailer’s store list, position from OpenStreetMap', 'Список сети, координаты — OpenStreetMap', 'Tarmoq ro‘yxati, joylashuv — OpenStreetMap'],
    'loc.unvNote': ['This location comes from community map data and has not been confirmed by the retailer or NARX. Check before you go.', 'Этот адрес взят из общественных картографических данных и не подтверждён ни сетью, ни NARX. Проверьте перед поездкой.', 'Bu manzil jamoatchilik xarita ma’lumotlaridan olingan va tarmoq ham, NARX ham tasdiqlamagan. Borishdan oldin tekshiring.'],
    'loc.gmaps': ['Open in Google Maps', 'Открыть в Google Картах', 'Google Xaritada ochish'], 'loc.prices': ['Prices from this chain', 'Цены этой сети', 'Shu tarmoq narxlari'],
    'loc.priceNote': ['Chain prices on NARX are catalogue or website prices for the whole chain, not confirmed at this branch.', 'Цены сети на NARX — цены каталога или сайта для всей сети, не подтверждённые в этом магазине.', 'NARX’dagi tarmoq narxlari butun tarmoq uchun katalog yoki sayt narxlari bo‘lib, shu do‘konda tasdiqlanmagan.'],
    'loc.noPrices': ['NARX has no prices from this store or chain.', 'У NARX нет цен этого магазина или сети.', 'NARX’da bu do‘kon yoki tarmoqning narxlari yo‘q.'],
    'loc.sepNote': ['Store locations and prices are kept separately. A store on this map does not mean NARX has its prices; prices come only from the sources listed on each product page.', 'Адреса магазинов и цены хранятся отдельно. Если магазин есть на карте, это не значит, что у NARX есть его цены: цены берутся только из источников, указанных на странице товара.', 'Do‘kon manzillari va narxlar alohida saqlanadi. Do‘kon xaritada bo‘lishi NARX’da uning narxlari borligini anglatmaydi: narxlar faqat mahsulot sahifasida ko‘rsatilgan manbalardan olinadi.'],
    'loc.srcT': ['Where store locations come from', 'Откуда адреса магазинов', 'Do‘kon manzillari qayerdan olingan'],
    // navigation and footer
    'nav.faq': ['FAQ', 'Вопросы и ответы', 'Savol-javoblar'], 'nav.contact': ['Contact', 'Контакты', 'Aloqa'], 'nav.ask': ['Ask NARX', 'Спросить NARX', 'NARX’dan so‘rash'],
    'foot.help': ['Help', 'Помощь', 'Yordam'], 'foot.onlyEmail': ['Email is our only published channel for now.', 'Пока email — единственный опубликованный канал связи.', 'Hozircha email — yagona e’lon qilingan aloqa kanali.'],
    // home
    'ask.kicker': ['NARX assistant', 'Помощник NARX', 'NARX yordamchisi'],
    'ask.title': ['Ask in your language', 'Спрашивайте на своём языке', 'O‘z tilingizda so‘rang'],
    'ask.sub': ['Ask about a product, a price or a deal in Uzbek, Russian or English. Answers come only from NARX price data, with the source and date of every price — and when NARX doesn’t know something, it says so.', 'Спросите о товаре, цене или акции на узбекском, русском или английском. Ответы — только по данным NARX, с источником и датой каждой цены, а если NARX чего-то не знает, он так и скажет.', 'Mahsulot, narx yoki aksiya haqida o‘zbek, rus yoki ingliz tilida so‘rang. Javoblar faqat NARX ma’lumotlariga asoslanadi, har bir narxning manbasi va sanasi bilan — NARX biror narsani bilmasa, shuni aytadi.'],
    'ask.cta': ['Open the assistant', 'Открыть помощника', 'Yordamchini ochish'],
    'ask.try': ['Try asking', 'Попробуйте спросить', 'Shunday so‘rab ko‘ring'],
    'home.rsT': ['Four chains right now', 'Четыре сети сейчас', 'To‘rt tarmoq hozir'],
    'home.rs1': ['current real offers', 'текущих реальных предложений', 'joriy haqiqiy taklif'],
    'home.rs2': ['median published discount', 'медианная скидка', 'o‘rtacha (mediana) chegirma'],
    'home.rs3': ['largest discount', 'максимальная скидка', 'eng katta chegirma'],
    'home.rsN': ['Discounts count only where the retailer published both the regular and the promotional price.', 'Скидки учитываются, только если сеть опубликовала и обычную, и акционную цену.', 'Chegirmalar faqat tarmoq oddiy va aksiya narxini birga e’lon qilganda hisoblanadi.'],
    // product cards and comparison
    'c.details': ['View details', 'Подробнее', 'Batafsil'], 'c.listedBy': ['Listed by {n}', 'Предложений: {n}', 'Takliflar: {n}'],
    'cmp.add': ['Add to comparison', 'Добавить к сравнению', 'Solishtirishga qo‘shish'], 'cmp.remove': ['Remove from comparison', 'Убрать из сравнения', 'Solishtirishdan olib tashlash'],
    'cmp.added': ['Added to comparison', 'Добавлено к сравнению', 'Solishtirishga qo‘shildi'], 'cmp.full': ['You can compare up to 3 products. Remove one first.', 'Можно сравнить до 3 товаров. Сначала уберите один.', '3 tagacha mahsulotni solishtirish mumkin. Avval bittasini olib tashlang.'],
    'cmp.tray': ['Compare ({n})', 'Сравнить ({n})', 'Solishtirish ({n})'], 'cmp.clear': ['Clear', 'Очистить', 'Tozalash'],
    'cmp.title': ['Compare products', 'Сравнение товаров', 'Mahsulotlarni solishtirish'],
    'cmp.lead': ['Side by side, using current published prices only. Different products are a guide, not a like-for-like saving.', 'Рядом, только по текущим опубликованным ценам. Разные товары — это ориентир, а не экономия на одном и том же.', 'Yonma-yon, faqat joriy e’lon qilingan narxlar bo‘yicha. Turli mahsulotlar — yo‘l-yo‘riq, bir xil mahsulotdagi tejash emas.'],
    'cmp.ready': ['Ready comparisons', 'Готовые сравнения', 'Tayyor solishtirishlar'],
    'cmp.readyLead': ['The cheapest current offer per unit for the same kind of product at each retailer. Brands and sizes can differ — open a comparison to see the details.', 'Самое дешёвое текущее предложение за единицу для одного вида товара в каждой сети. Бренды и фасовка могут отличаться — откройте сравнение, чтобы увидеть детали.', 'Har bir tarmoqda bir xil turdagi mahsulot uchun birlik bo‘yicha eng arzon joriy taklif. Brend va qadoq farq qilishi mumkin — tafsilotlar uchun solishtirishni oching.'],
    'cmp.empty': ['Nothing to compare yet. Use “Add to comparison” on up to three products.', 'Пока нечего сравнивать. Нажмите «Добавить к сравнению» у двух-трёх товаров.', 'Hozircha solishtiradigan narsa yo‘q. Ikki-uchta mahsulotda «Solishtirishga qo‘shish» tugmasini bosing.'],
    'cmp.one': ['Add at least one more product to compare.', 'Добавьте ещё хотя бы один товар.', 'Yana kamida bitta mahsulot qo‘shing.'],
    'cmp.price': ['Lowest current price', 'Самая низкая текущая цена', 'Eng past joriy narx'], 'cmp.unit': ['Unit price', 'Цена за единицу', 'Birlik narxi'],
    'cmp.where': ['Retailer and channel', 'Сеть и канал', 'Tarmoq va kanal'], 'cmp.regular': ['Regular price', 'Обычная цена', 'Oddiy narx'],
    'cmp.valid': ['Valid', 'Действует', 'Amal qiladi'], 'cmp.status': ['Source', 'Источник', 'Manba'], 'cmp.size': ['Pack', 'Упаковка', 'Qadoq'],
    'cmp.listings': ['Listings', 'Предложения', 'Takliflar'], 'cmp.none': ['No current price', 'Нет текущей цены', 'Joriy narx yo‘q'],
    'cmp.best': ['Lowest per {u}', 'Дешевле всего за {u}', '{u} uchun eng arzon'], 'cmp.verdictUnit': ['{a} is the lowest price per {u}.', '{a} — самая низкая цена за {u}.', '{a} — {u} uchun eng past narx.'],
    'cmp.verdictMixed': ['These products are sold in different units, so only pack prices can be compared.', 'Эти товары продаются в разных единицах, поэтому сравнимы только цены за упаковку.', 'Bu mahsulotlar turli birliklarda sotiladi, shuning uchun faqat qadoq narxlarini solishtirish mumkin.'],
    'cmp.ask': ['Ask the assistant about these', 'Спросить помощника о них', 'Bular haqida yordamchidan so‘rash'],
    // FAQ page
    'faq.title': ['Questions and answers', 'Вопросы и ответы', 'Savol-javoblar'],
    'faq.lead': ['Straight answers about NARX, its prices and what it does not do. The assistant uses the same approved information.', 'Прямые ответы о NARX, его ценах и о том, чего он не делает. Помощник использует ту же утверждённую информацию.', 'NARX, uning narxlari va u nima qilmasligi haqida aniq javoblar. Yordamchi ham aynan shu tasdiqlangan ma’lumotdan foydalanadi.'],
    'faq.more': ['Still have a question?', 'Остался вопрос?', 'Savolingiz qoldimi?'],
    'faq.moreD': ['Ask the assistant, or write to the team.', 'Спросите помощника или напишите команде.', 'Yordamchidan so‘rang yoki jamoaga yozing.'],
    // Contact page
    'ct2.title': ['Contact NARX', 'Связаться с NARX', 'NARX bilan bog‘lanish'],
    'ct2.lead': ['Questions about prices or data, listing a store, corrections or partnerships — write to us by email.', 'Вопросы о ценах и данных, подключение магазина, исправления или сотрудничество — пишите на email.', 'Narxlar va ma’lumotlar, do‘konni qo‘shish, tuzatishlar yoki hamkorlik bo‘yicha savollar — emailga yozing.'],
    'ct2.email': ['Email', 'Email', 'Email'], 'ct2.who': ['Abduxakim Xakimov, Founder', 'Абдухаким Хакимов, основатель', 'Abduxakim Xakimov, asoschi'],
    'ct2.copy': ['Copy email', 'Скопировать email', 'Emailni nusxalash'], 'ct2.open': ['Open in email app', 'Открыть в почте', 'Pochta ilovasida ochish'],
    'ct2.city': ['Tashkent, Uzbekistan', 'Ташкент, Узбекистан', 'Toshkent, O‘zbekiston'],
    'ct2.channels': ['Prices are also in the Telegram bot @narxuzb_bot (t.me/narxuzb_bot): send it a product name. There is no phone line yet.', 'Цены также есть в Telegram-боте @narxuzb_bot (t.me/narxuzb_bot): напишите ему название товара. Телефона пока нет.', 'Narxlar Telegram-bot @narxuzb_bot’da ham bor (t.me/narxuzb_bot): unga mahsulot nomini yozing. Telefon hali yo‘q.'],
    'ct2.formT': ['Write your message', 'Напишите сообщение', 'Xabaringizni yozing'],
    'ct2.formD': ['This page can’t send email by itself. Write your message here, then copy it or open it in your email app and send it to the address above.', 'Эта страница не отправляет письма сама. Напишите сообщение здесь, затем скопируйте его или откройте в почтовом приложении и отправьте на адрес выше.', 'Bu sahifa o‘zi xat yubormaydi. Xabarni shu yerda yozing, keyin nusxa oling yoki pochta ilovasida ochib, yuqoridagi manzilga yuboring.'],
    'ct2.name': ['Your name (optional)', 'Ваше имя (необязательно)', 'Ismingiz (ixtiyoriy)'], 'ct2.topic': ['Topic', 'Тема', 'Mavzu'], 'ct2.msg': ['Message', 'Сообщение', 'Xabar'],
    'ct2.t1': ['A price or data question', 'Вопрос о цене или данных', 'Narx yoki ma’lumot bo‘yicha savol'], 'ct2.t2': ['A wrong price', 'Неверная цена', 'Noto‘g‘ri narx'], 'ct2.t3': ['Listing my store', 'Подключить мой магазин', 'Do‘konimni qo‘shish'], 'ct2.t4': ['Partnership or press', 'Сотрудничество или пресса', 'Hamkorlik yoki matbuot'], 'ct2.t5': ['Something else', 'Другое', 'Boshqa'],
    'ct2.copyMsg': ['Copy message', 'Скопировать сообщение', 'Xabarni nusxalash'], 'ct2.mail': ['Open in email app', 'Открыть в почте', 'Pochta ilovasida ochish'],
    'ct2.need': ['Please write a message of at least 10 characters.', 'Напишите сообщение длиной не меньше 10 символов.', 'Kamida 10 belgidan iborat xabar yozing.'],
    'ct2.copied': ['Message copied. Paste it into an email to abduhakimhakimov5@gmail.com.', 'Сообщение скопировано. Вставьте его в письмо на abduhakimhakimov5@gmail.com.', 'Xabar nusxalandi. Uni abduhakimhakimov5@gmail.com manziliga xatga joylang.'],
    'ct2.subject': ['NARX: {t}', 'NARX: {t}', 'NARX: {t}'],
    'ct2.ask': ['Quick question about a price? The assistant answers instantly from NARX data.', 'Быстрый вопрос о цене? Помощник сразу ответит по данным NARX.', 'Narx haqida tezkor savolmi? Yordamchi NARX ma’lumotlari asosida darhol javob beradi.'],
    // Your NARX
    'acc2.lead': ['NARX has no sign-in of its own yet. Everything on this page is stored in this browser. Shopping lists are also saved privately to your claude.ai account when you open NARX there signed in (see “Sync across devices”).', 'Собственного входа у NARX пока нет. Всё на этой странице хранится в этом браузере. Списки покупок также приватно сохраняются в вашем аккаунте claude.ai, если открыть NARX там, войдя в аккаунт (см. «Синхронизация между устройствами»).', 'NARXning o‘z kirish tizimi hali yo‘q. Bu sahifadagi hamma narsa shu brauzerda saqlanadi. NARXni claude.ai’da hisobga kirib ochsangiz, xarid ro‘yxatlari o‘sha hisobga ham maxfiy saqlanadi («Qurilmalar orasida sinxronlash»ga qarang).'],
    'acc2.prefs': ['Preferences', 'Настройки', 'Sozlamalar'], 'acc2.lang': ['Language', 'Язык', 'Til'], 'acc2.area': ['Area', 'Район', 'Hudud'], 'acc2.change': ['Change', 'Изменить', 'O‘zgartirish'],
    'acc2.lists': ['Shopping lists', 'Списки покупок', 'Xarid ro‘yxatlari'], 'acc2.items': ['{n} products', 'товаров: {n}', '{n} ta mahsulot'], 'acc2.openBasket': ['Open Smart Basket', 'Открыть Умную корзину', 'Aqlli savatni ochish'],
    'acc2.reports': ['Your price reports', 'Ваши сообщения о ценах', 'Narx haqidagi xabarlaringiz'], 'acc2.noReports': ['You haven’t reported any prices yet.', 'Вы пока не сообщали о ценах.', 'Siz hali narx haqida xabar bermagansiz.'],
    'acc2.searches': ['Recent searches', 'Недавние поиски', 'So‘nggi qidiruvlar'], 'acc2.noSearches': ['No searches yet.', 'Поисков пока нет.', 'Hali qidiruv yo‘q.'], 'acc2.clearSearches': ['Clear searches', 'Очистить поиски', 'Qidiruvlarni tozalash'],
    'acc2.data': ['Your data', 'Ваши данные', 'Ma’lumotlaringiz'], 'acc2.dataD': ['Download everything NARX keeps in this browser as a file, or delete it.', 'Скачайте всё, что NARX хранит в этом браузере, одним файлом, или удалите.', 'NARX shu brauzerda saqlaydigan hamma narsani fayl sifatida yuklab oling yoki o‘chiring.'],
    'acc2.export': ['Download my data', 'Скачать мои данные', 'Ma’lumotlarimni yuklab olish'], 'acc2.cleared': ['Recent searches cleared', 'Недавние поиски очищены', 'So‘nggi qidiruvlar tozalandi'],
    'acc2.st.pending': ['waiting for review', 'ждёт проверки', 'tekshiruvni kutmoqda'], 'acc2.st.approved': ['approved', 'одобрено', 'tasdiqlangan'], 'acc2.st.rejected': ['not accepted', 'не принято', 'qabul qilinmagan'], 'acc2.st.flagged': ['flagged for checking', 'отмечено для проверки', 'tekshirish uchun belgilangan'], 'acc2.st.recheck': ['to be rechecked', 'на повторной проверке', 'qayta tekshiriladi'],
    // About
    'ab.h1': ['Making grocery prices in Uzbekistan searchable, comparable and understandable.', 'Делаем цены на продукты в Узбекистане доступными для поиска, сравнимыми и понятными.', 'O‘zbekistondagi oziq-ovqat narxlarini qidiriladigan, solishtiriladigan va tushunarli qilamiz.'],
    'ab.lead': ['NARX (“price” in Uzbek) is a price transparency platform starting in Tashkent. It organises prices published by supermarket chains today, and is built to add independent grocers and bazaars. NARX does not sell anything — it helps people understand the market.', 'NARX («цена» по-узбекски) — платформа прозрачности цен, которая начинает с Ташкента. Сегодня она упорядочивает цены, опубликованные сетями супермаркетов, и рассчитана на то, чтобы добавить независимые магазины и базары. NARX ничего не продаёт — он помогает понимать рынок.', 'NARX — Toshkentdan boshlanayotgan narx shaffofligi platformasi. Bugun u supermarket tarmoqlari e’lon qilgan narxlarni tartibga soladi va mustaqil do‘konlar hamda bozorlarni qo‘shishga mo‘ljallangan. NARX hech narsa sotmaydi — u bozorni tushunishga yordam beradi.'],
    'ab.probT': ['The problem', 'Проблема', 'Muammo'],
    'ab.p1': ['Scattered prices', 'Разрозненные цены', 'Tarqoq narxlar'], 'ab.p1d': ['Prices sit in catalogues, websites, Telegram channels and on shelves, so people shop by habit.', 'Цены разбросаны по каталогам, сайтам, Telegram-каналам и полкам, поэтому люди покупают по привычке.', 'Narxlar kataloglar, saytlar, Telegram kanallar va peshtaxtalarda tarqoq, shuning uchun odamlar odat bo‘yicha xarid qiladi.'],
    'ab.p2': ['Search costs', 'Цена поиска', 'Qidiruv xarajati'], 'ab.p2d': ['Finding a better price means visiting stores and asking around — often not worth the time.', 'Чтобы найти цену лучше, приходится ходить по магазинам и расспрашивать — часто это не стоит времени.', 'Yaxshiroq narx topish uchun do‘konlarni aylanish va so‘rash kerak — ko‘pincha bunga vaqt arzimaydi.'],
    'ab.p3': ['Misleading comparisons', 'Обманчивые сравнения', 'Chalg‘ituvchi solishtirishlar'], 'ab.p3d': ['270 g against 670 g, 900 ml against 1 L: the lower shelf price is not always cheaper.', '270 г против 670 г, 900 мл против 1 л: меньшая цена на полке не всегда дешевле.', '270 g va 670 g, 900 ml va 1 l: peshtaxtadagi past narx har doim ham arzon emas.'],
    'ab.p4': ['A visibility gap', 'Неравная видимость', 'Ko‘rinish tengsizligi'], 'ab.p4d': ['Chains advertise; small shops and bazaar vendors with good prices are hard to find online.', 'Сети рекламируются, а небольшие магазины и продавцы на базарах с хорошими ценами почти не видны онлайн.', 'Tarmoqlar reklama qiladi; yaxshi narxli kichik do‘konlar va bozor sotuvchilarini internetda topish qiyin.'],
    'ab.p5': ['Unclear promotions', 'Непонятные акции', 'Noaniq aksiyalar'], 'ab.p5d': ['Few people know the usual price, how long a deal lasts, or whether it is really a good one.', 'Мало кто знает обычную цену, сколько длится акция и действительно ли она выгодна.', 'Kam odam oddiy narxni, aksiya qancha davom etishini yoki u haqiqatan foydalimi — biladi.'],
    'ab.qT': ['Five questions NARX answers', 'Пять вопросов, на которые отвечает NARX', 'NARX javob beradigan beshta savol'],
    'ab.q1': ['What does this product cost?', 'Сколько стоит этот товар?', 'Bu mahsulot qancha turadi?'], 'ab.q2': ['Where is it cheaper?', 'Где он дешевле?', 'U qayerda arzonroq?'], 'ab.q3': ['What would my whole basket cost?', 'Сколько будет стоить вся корзина?', 'Butun savatim qancha turadi?'], 'ab.q4': ['How do sellers compare?', 'Как соотносятся цены у разных продавцов?', 'Sotuvchilar narxlari qanday farq qiladi?'], 'ab.q5': ['How have prices changed?', 'Как менялись цены?', 'Narxlar qanday o‘zgargan?'],
    'ab.whoT': ['Who it is for', 'Для кого', 'Kim uchun'],
    'ab.w1': ['Everyday shoppers', 'Покупатели', 'Kundalik xaridorlar'], 'ab.w1d': ['Honest promotions and the real price per kilo or litre.', 'Честные акции и реальная цена за кило или литр.', 'Halol aksiyalar va kilogramm yoki litrning haqiqiy narxi.'],
    'ab.w2': ['Students and young professionals', 'Студенты и молодые специалисты', 'Talabalar va yosh mutaxassislar'], 'ab.w2d': ['Fast search on the phone and simple basket planning.', 'Быстрый поиск с телефона и простое планирование корзины.', 'Telefonda tez qidiruv va oddiy savat rejasi.'],
    'ab.w3': ['Families', 'Семьи', 'Oilalar'], 'ab.w3d': ['Large regular baskets and essential prices to watch.', 'Большие регулярные покупки и цены на самое нужное.', 'Katta muntazam xaridlar va asosiy mahsulotlar narxi.'],
    'ab.w4': ['Small retailers', 'Небольшие магазины', 'Kichik do‘konlar'], 'ab.w4d': ['Visibility next to large chains and a view of their market position.', 'Видимость рядом с крупными сетями и понимание своей позиции на рынке.', 'Yirik tarmoqlar yonida ko‘rinish va bozordagi o‘rnini tushunish.'],
    'ab.w5': ['Chains and partners', 'Сети и партнёры', 'Tarmoqlar va hamkorlar'], 'ab.w5d': ['Benchmarking, category insights and trend reports.', 'Бенчмаркинг, аналитика по категориям и отчёты о трендах.', 'Benchmarking, toifa tahlillari va trend hisobotlari.'],
    'ab.dataT': ['How NARX collects and checks data', 'Как NARX собирает и проверяет данные', 'NARX ma’lumotni qanday yig‘adi va tekshiradi'],
    'ab.d1': ['Retailers’ own publications', 'Публикации самих сетей', 'Tarmoqlarning o‘z e’lonlari'], 'ab.d1d': ['Korzinka’s official catalogue, Makro’s website promotions, Baraka Market’s discount catalogue and Magnit’s website, imported with the source link, collection time and offer dates. Never marked as verified in store.', 'Официальный каталог Korzinka, акции на сайте Makro, каталог скидок Baraka Market и сайт Magnit: с ссылкой на источник, временем сбора и сроками акций. Никогда не помечаются как проверенные в магазине.', 'Korzinka’ning rasmiy katalogi, Makro saytidagi aksiyalar, Baraka Market chegirmalar katalogi va Magnit sayti: manba havolasi, yig‘ilgan vaqti va aksiya muddati bilan. Hech qachon do‘konda tasdiqlangan deb belgilanmaydi.'],
    'ab.d2': ['Third-party cross-checks', 'Сторонняя сверка', 'Uchinchi tomon tekshiruvi'], 'ab.d2d': ['Aggregators such as Hopchik and Xalq Savati are shown only as a labelled check, never as a store’s price.', 'Агрегаторы, например Hopchik и Xalq Savati, показываются только как помеченная сверка и никогда как цена магазина.', 'Hopchik va Xalq Savati kabi agregatorlar faqat belgilangan tekshiruv sifatida ko‘rsatiladi, hech qachon do‘kon narxi sifatida emas.'],
    'ab.d3': ['Reports and submissions', 'Сообщения и заявки', 'Xabarlar va arizalar'], 'ab.d3d': ['Shopper reports and retailer submissions go through moderation with an audit trail and never replace an official price automatically.', 'Сообщения покупателей и заявки магазинов проходят модерацию с журналом изменений и никогда автоматически не заменяют официальную цену.', 'Xaridorlar xabarlari va do‘konlar arizalari o‘zgarishlar jurnali bilan moderatsiyadan o‘tadi va rasmiy narxni hech qachon avtomatik almashtirmaydi.'],
    'ab.dataMore': ['Read the full methodology', 'Полная методология', 'To‘liq metodologiya'],
    'ab.trustT': ['Trust principles', 'Принципы доверия', 'Ishonch tamoyillari'],
    'ab.t1': ['Never show illustrative prices as real ones.', 'Никогда не выдавать иллюстративные цены за реальные.', 'Namunaviy narxlarni hech qachon haqiqiy deb ko‘rsatmaslik.'], 'ab.t2': ['Always show when a price was collected.', 'Всегда показывать, когда собрана цена.', 'Narx qachon yig‘ilganini doim ko‘rsatish.'], 'ab.t3': ['Never treat outdated prices or ended promotions as current.', 'Никогда не считать устаревшие цены и закончившиеся акции текущими.', 'Eskirgan narx va tugagan aksiyalarni hech qachon joriy deb hisoblamaslik.'], 'ab.t4': ['Keep exact matches apart from similar alternatives.', 'Отличать точные совпадения от похожих альтернатив.', 'Aniq mosliklarni o‘xshash muqobillardan ajratish.'], 'ab.t5': ['Normalise pack sizes before comparing unit prices.', 'Приводить упаковки к единице перед сравнением цен.', 'Birlik narxini solishtirishdan oldin qadoq hajmini tenglashtirish.'],
    'ab.t6': ['Show missing information instead of inventing it.', 'Показывать отсутствие данных, а не выдумывать их.', 'Ma’lumot yo‘qligini ko‘rsatish, uni o‘ylab topmaslik.'], 'ab.t7': ['Let anyone report an incorrect price.', 'Давать любому сообщить о неверной цене.', 'Har kimga noto‘g‘ri narx haqida xabar berish imkonini berish.'], 'ab.t8': ['Moderate submissions with an audit trail.', 'Модерировать заявки с журналом изменений.', 'Arizalarni o‘zgarishlar jurnali bilan moderatsiya qilish.'], 'ab.t9': ['Keep the origin of every price traceable.', 'Сохранять происхождение каждой цены.', 'Har bir narxning kelib chiqishini kuzatish mumkin bo‘lsin.'], 'ab.t10': ['Remind shoppers that shelf prices can differ.', 'Напоминать, что цена на полке может отличаться.', 'Peshtaxtadagi narx farq qilishi mumkinligini eslatish.'],
    'ab.bmT': ['Business model', 'Бизнес-модель', 'Biznes model'], 'ab.bmD': ['Shopping on NARX stays free and uncluttered. Revenue is planned from business services — none are live or charged today.', 'Для покупателей NARX остаётся бесплатным и без лишнего. Доход планируется от сервисов для бизнеса — сейчас ни один не работает и не платный.', 'Xaridorlar uchun NARX bepul va ortiqcha narsalarsiz qoladi. Daromad biznes xizmatlaridan rejalashtirilgan — hozircha hech biri ishlamaydi va pullik emas.'],
    'ab.b1': ['Market intelligence subscriptions', 'Подписки на рыночную аналитику', 'Bozor tahliliga obuna'], 'ab.b2': ['Premium analytics and reports', 'Расширенная аналитика и отчёты', 'Kengaytirilgan tahlil va hisobotlar'], 'ab.b3': ['Clearly labelled retailer visibility', 'Чётко помеченное продвижение магазинов', 'Aniq belgilangan do‘kon reklamasi'], 'ab.b4': ['Aggregated research for brands', 'Сводные исследования для брендов', 'Brendlar uchun umumlashtirilgan tadqiqotlar'],
    'ab.rmT': ['Roadmap', 'Дорожная карта', 'Yo‘l xaritasi'],
    'ab.r1': ['Tashkent MVP', 'MVP в Ташкенте', 'Toshkentda MVP'], 'ab.r1d': ['Catalogue, search, unit prices, Smart Basket, real prices from four chains, admin and import tools.', 'Каталог, поиск, цены за единицу, Умная корзина, реальные цены четырёх сетей, админка и импорт.', 'Katalog, qidiruv, birlik narxlari, Aqlli savat, to‘rt tarmoqning haqiqiy narxlari, admin va import vositalari.'],
    'ab.r2': ['More retailers', 'Больше магазинов', 'Ko‘proq do‘konlar'], 'ab.r2d': ['More chains and categories, independent shops, bazaar observations and moderated reports.', 'Больше сетей и категорий, независимые магазины, наблюдения на базарах и модерируемые сообщения.', 'Ko‘proq tarmoq va toifalar, mustaqil do‘konlar, bozor kuzatuvlari va moderatsiya qilingan xabarlar.'],
    'ab.r3': ['Intelligence', 'Аналитика', 'Tahlil'], 'ab.r3d': ['Price history, alerts, market reports and tools for businesses.', 'История цен, уведомления, отчёты о рынке и инструменты для бизнеса.', 'Narxlar tarixi, ogohlantirishlar, bozor hisobotlari va biznes uchun vositalar.'],
    'ab.r4': ['Across Uzbekistan', 'По всему Узбекистану', 'Butun O‘zbekiston bo‘ylab'], 'ab.r4d': ['Samarkand, Bukhara, Andijan, Fergana and Namangan are planned.', 'В планах Самарканд, Бухара, Андижан, Фергана и Наманган.', 'Samarqand, Buxoro, Andijon, Farg‘ona va Namangan rejalashtirilgan.'],
    'ab.now': ['Now', 'Сейчас', 'Hozir'], 'ab.next': ['Next', 'Далее', 'Keyin'],
    'ab.brandT': ['The NARX brand', 'Бренд NARX', 'NARX brendi'],
    'ab.brandD': ['The symbol is a basket whose rim doubles as a balance beam. It carries three products whose heights fall from left to right like a price chart going down; the lowest one is lime — the best price.', 'Символ — корзина, обод которой одновременно служит коромыслом весов. В ней три товара, высота которых снижается слева направо, как график падающей цены; самый низкий — лаймовый: лучшая цена.', 'Belgi — chekkasi tarozi pallasi vazifasini ham bajaradigan savat. Unda balandligi chapdan o‘ngga pasayib boradigan uchta mahsulot bor — xuddi pasayayotgan narx grafigi kabi; eng pasti — laym rangida: eng yaxshi narx.'],
    'ab.brand1': ['Primary · light background', 'Основной · светлый фон', 'Asosiy · och fon'], 'ab.brand2': ['Dark background', 'Тёмный фон', 'To‘q fon'], 'ab.brand3': ['Monochrome', 'Монохром', 'Monoxrom'], 'ab.brand4': ['App icon and favicon', 'Иконка приложения и favicon', 'Ilova belgisi va favicon'],
    'ab.contactT': ['Talk to us', 'Свяжитесь с нами', 'Biz bilan bog‘laning'], 'ab.contactD': ['Questions, corrections, listing a store or partnerships: the contact page has everything you need.', 'Вопросы, исправления, подключение магазина или сотрудничество — всё на странице контактов.', 'Savollar, tuzatishlar, do‘konni qo‘shish yoki hamkorlik — barchasi aloqa sahifasida.'],
    // business
    'bz2.notify': ['Tell us you are interested', 'Сообщите о своём интересе', 'Qiziqishingizni bildiring'],
    'bz2.notifyD': ['Planned services are not live yet. To hear when they launch, email the team — this page can’t collect addresses.', 'Запланированные сервисы пока не работают. Чтобы узнать о запуске, напишите команде — эта страница не собирает адреса.', 'Rejalashtirilgan xizmatlar hali ishlamaydi. Ishga tushishi haqida bilish uchun jamoaga yozing — bu sahifa manzillarni yig‘maydi.'],
    'bz2.prods': ['products with a current published price', 'товаров с текущей опубликованной ценой', 'joriy e’lon qilingan narxli mahsulot'], 'bz2.chains': ['retail chains (Korzinka, Makro, Baraka Market, Magnit)', 'торговые сети (Korzinka, Makro, Baraka Market, Magnit)', 'savdo tarmog‘i (Korzinka, Makro, Baraka Market, Magnit)'], 'bz2.when': ['December 2026: when prices were collected', 'декабря 2026 — когда собраны цены', 'dekabr 2026 — narxlar yig‘ilgan sana'],
    'bz2.write': ['Write to the team', 'Написать команде', 'Jamoaga yozish'],
    // methodology / about data
    'src.official': ['Official catalogues and website listings published by retailers. Korzinka’s catalogue, Makro’s website promotions, Baraka Market’s discount catalogue and Magnit’s website are imported with source links; no live feeds are connected yet.', 'Официальные каталоги и списки на сайтах сетей. Каталог Korzinka, акции на сайте Makro, каталог скидок Baraka Market и сайт Magnit импортированы со ссылками на источник; живых фидов пока нет.', 'Tarmoqlarning rasmiy kataloglari va saytdagi ro‘yxatlari. Korzinka katalogi, Makro saytidagi aksiyalar, Baraka Market chegirmalar katalogi va Magnit sayti manba havolalari bilan import qilingan; jonli oqimlar hali ulanmagan.']
  };
  Object.keys(T).forEach(k => { L.T[k] = T[k]; });
})();

;
/* js/i18n-cart.js */
/* Translations for the side cart, shopping-list sync and the add buttons around the site (EN / RU / UZ). */
(function () {
  'use strict';
  const L = window.NARX_I18N;
  const T = {
    'cart.title': ['Shopping cart', 'Корзина', 'Savat'],
    'cart.open': ['Shopping cart, {n} items', 'Корзина, товаров: {n}', 'Savat, {n} ta mahsulot'],
    'cart.openEmpty': ['Shopping cart, empty', 'Корзина пуста', 'Savat bo‘sh'],
    'cart.close': ['Close cart', 'Закрыть корзину', 'Savatni yopish'],
    'cart.sub': ['{p} · {u}', '{p} · {u}', '{p} · {u}'],
    'cart.wProd': ['product|products', 'товар|товара|товаров', 'mahsulot'],
    'cart.wUnit': ['unit|units', 'шт.|шт.|шт.', 'dona'],
    'cart.list': ['Shopping list', 'Список покупок', 'Xarid ro‘yxati'],
    'cart.newList': ['New list', 'Новый список', 'Yangi ro‘yxat'],
    'cart.empty': ['Your cart is empty', 'Корзина пуста', 'Savat bo‘sh'],
    'cart.emptyD': ['Add products from search, product pages or price tables. They go into your active shopping list, “{b}”.', 'Добавляйте товары из поиска, со страниц товаров и из таблиц цен. Они попадают в активный список «{b}».', 'Mahsulotlarni qidiruv, mahsulot sahifalari yoki narx jadvallaridan qo‘shing. Ular faol ro‘yxatga — «{b}» — tushadi.'],
    'cart.browse': ['Browse products', 'Смотреть товары', 'Mahsulotlarni ko‘rish'],
    'cart.added': ['Added: {x}', 'Добавлено: {x}', 'Qo‘shildi: {x}'],
    'cart.addedMore': ['{x}: quantity is now {q}', '{x}: теперь {q} шт.', '{x}: endi {q} dona'],
    'cart.justAdded': ['Just added', 'Только что добавлено', 'Hozirgina qo‘shildi'],
    'cart.remove': ['Remove {x}', 'Удалить: {x}', 'Olib tashlash: {x}'],
    'cart.undo': ['Undo', 'Отменить', 'Bekor qilish'],
    'cart.clear': ['Clear list', 'Очистить список', 'Ro‘yxatni tozalash'],
    'cart.clearT': ['Clear “{b}”?', 'Очистить «{b}»?', '«{b}» tozalansinmi?'],
    'cart.clearD': ['All {n} products will be removed from this list. You can undo straight after.', 'Из списка будут удалены все товары ({n}). Сразу после этого действие можно отменить.', 'Ro‘yxatdagi barcha mahsulotlar ({n}) olib tashlanadi. Darhol bekor qilish mumkin.'],
    'cart.cleared': ['List cleared', 'Список очищен', 'Ro‘yxat tozalandi'],
    'cart.restored': ['Restored', 'Восстановлено', 'Qaytarildi'],
    'cart.each': ['{p} each', '{p} за шт.', 'donasi {p}'],
    'cart.subtotal': ['Subtotal', 'Сумма', 'Oraliq jami'],
    'cart.unavailable': ['Price unavailable', 'Цена недоступна', 'Narx mavjud emas'],
    'cart.unavailD': ['NARX has no current price for this product, so it is not in the total.', 'В NARX нет актуальной цены на этот товар, поэтому он не входит в сумму.', 'NARXda bu mahsulotning joriy narxi yo‘q, shuning uchun u jamiga kirmagan.'],
    'cart.lowestOf': ['Lowest of {n} current prices', 'Самая низкая из {n} актуальных цен', '{n} ta joriy narxning eng arzoni'],
    'cart.onlyOffer': ['Only current price in NARX', 'Единственная актуальная цена в NARX', 'NARXdagi yagona joriy narx'],
    'cart.yourPick': ['Store you chose', 'Выбранный вами магазин', 'Siz tanlagan do‘kon'],
    'cart.lost': ['The store you chose has no current price; the lowest is shown.', 'У выбранного магазина нет актуальной цены; показана самая низкая.', 'Tanlangan do‘konda joriy narx yo‘q; eng arzoni ko‘rsatilgan.'],
    'cart.srcLabel': ['Price source for {x}', 'Источник цены: {x}', '{x} uchun narx manbai'],
    'cart.srcAuto': ['Lowest current price (automatic)', 'Самая низкая цена (авто)', 'Eng arzon narx (avto)'],
    'cart.sumProducts': ['Different products', 'Разных товаров', 'Turli mahsulotlar'],
    'cart.sumUnits': ['Units', 'Штук всего', 'Jami dona'],
    'cart.total': ['Estimated total', 'Ориентировочная сумма', 'Taxminiy jami'],
    'cart.totalMulti': ['Adds up the price shown for each item, from {n} different stores ({r}). It is not one shop’s bill: compare the basket to see the total at each store.', 'Сумма цен, показанных у каждого товара, из {n} разных магазинов ({r}). Это не чек одного магазина: сравните корзину, чтобы увидеть сумму в каждом магазине.', 'Har bir mahsulot yonidagi narxlar yig‘indisi, {n} ta turli do‘kondan ({r}). Bu bitta do‘kon cheki emas: har bir do‘kondagi jamini ko‘rish uchun savatni solishtiring.'],
    'cart.totalOne': ['All prices shown come from {r}.', 'Все показанные цены — из {r}.', 'Ko‘rsatilgan barcha narxlar — {r}.'],
    'cart.missing': ['Without a current price', 'Без актуальной цены', 'Joriy narxsiz'],
    'cart.missingNote': ['not in the total', 'не входят в сумму', 'jamiga kirmagan'],
    'cart.fresh': ['Prices observed', 'Цены собраны', 'Narxlar olingan'],
    'cart.demoN': ['{n} of these prices are demo data, not real stores.', 'Из этих цен {n} — демо-данные, не реальные магазины.', 'Bu narxlardan {n} tasi demo ma’lumot, haqiqiy do‘kon emas.'],
    'cart.areaN': ['Prices for: {d}', 'Цены для района: {d}', 'Narxlar hududi: {d}'],
    'cart.compare': ['Compare my basket', 'Сравнить корзину', 'Savatni solishtirish'],
    'cart.continue': ['Continue shopping', 'Продолжить покупки', 'Xaridni davom ettirish'],
    'cart.addFrom': ['Add to cart at {s}', 'В корзину по цене {s}', '{s} narxida savatga qo‘shish'],
    'cart.addFromShort': ['Add', 'Добавить', 'Qo‘shish'],
    'cart.shiftHint': ['Shift+Enter adds the highlighted product to your cart', 'Shift+Enter — добавить выбранный товар в корзину', 'Shift+Enter — tanlangan mahsulotni savatga qo‘shish'],
    'cart.storeSet': ['{x}: price from {s}', '{x}: цена из {s}', '{x}: narx {s}dan'],
    'bk.myList': ['My shopping list', 'Мой список покупок', 'Mening xarid ro‘yxatim'],
    'cart.listSwitched':['Active list: {b}', 'Активный список: {b}', 'Faol ro‘yxat: {b}'],
    // shopping-list sync
    'sync.local': ['Saved in this browser', 'Сохранено в этом браузере', 'Shu brauzerda saqlangan'],
    'sync.on': ['Saved to your account', 'Сохранено в аккаунте', 'Hisobingizda saqlangan'],
    'sync.busy': ['Saving to your account…', 'Сохраняем в аккаунт…', 'Hisobingizga saqlanmoqda…'],
    'sync.err': ['Account sync failed — saved in this browser', 'Синхронизация не удалась — сохранено в этом браузере', 'Sinxronlash bo‘lmadi — shu brauzerda saqlangan'],
    'sync.merged': ['Shopping lists merged with your account', 'Списки покупок объединены с аккаунтом', 'Xarid ro‘yxatlari hisobingiz bilan birlashtirildi'],
    'sync.wipeNote': ['The shopping lists saved to your account are deleted as well.', 'Списки покупок, сохранённые в аккаунте, тоже будут удалены.', 'Hisobingizda saqlangan xarid ro‘yxatlari ham o‘chiriladi.'],
    'sync.title': ['Sync across devices', 'Синхронизация между устройствами', 'Qurilmalar orasida sinxronlash'],
    'sync.onD': ['Your shopping lists are saved privately to the account you are signed in with on claude.ai, where this NARX prototype runs. Open NARX there on another device and the same lists appear. Nobody else, the NARX team included, can read them.', 'Ваши списки покупок приватно сохраняются в аккаунте, с которым вы вошли на claude.ai, где работает этот прототип NARX. Откройте NARX там на другом устройстве — появятся те же списки. Никто другой, включая команду NARX, их не видит.', 'Xarid ro‘yxatlaringiz claude.ai’da kirgan hisobingizga maxfiy saqlanadi (NARX prototipi shu yerda ishlaydi). NARXni u yerda boshqa qurilmada oching — o‘sha ro‘yxatlar chiqadi. Ularni boshqa hech kim, jumladan NARX jamoasi ham ko‘rmaydi.'],
    'sync.offD': ['Shopping lists are kept only in this browser. NARX does not have its own login yet. When NARX is opened on claude.ai while signed in, lists are also saved privately to that account and merged with what is here, without duplicating products.', 'Списки покупок хранятся только в этом браузере. Собственного входа у NARX пока нет. Если открыть NARX на claude.ai, войдя в аккаунт, списки также приватно сохраняются в этом аккаунте и объединяются с тем, что здесь, без дублирования товаров.', 'Xarid ro‘yxatlari faqat shu brauzerda saqlanadi. NARXning o‘z kirish tizimi hali yo‘q. NARX claude.ai’da hisobga kirib ochilsa, ro‘yxatlar shu hisobga ham maxfiy saqlanadi va bu yerdagilar bilan mahsulotlarni takrorlamasdan birlashtiriladi.'],
    'sync.errD': ['NARX could not reach your account just now. Lists are safe in this browser and will be saved to your account the next time it can be reached.', 'NARX сейчас не смог связаться с аккаунтом. Списки сохранены в этом браузере и попадут в аккаунт, когда связь восстановится.', 'NARX hozir hisobingizga ulana olmadi. Ro‘yxatlar shu brauzerda saqlangan va aloqa tiklanganda hisobga yoziladi.']
  };
  Object.keys(T).forEach(k => { L.T[k] = T[k]; });
  // the site calls it a cart now, in English; Russian and Uzbek already say корзина / savat
  L.T['c.add'] = ['Add to cart', 'В корзину', 'Savatga qo‘shish'];
  L.T['c.added'] = ['Added to “{b}”', 'Добавлено в «{b}»', '«{b}» ro‘yxatiga qo‘shildi'];
})();

;
/* js/i18n-launch.js */
/* Translations for launch work: basic basket, in-store price checks, legal pages, feedback (EN / RU / UZ). */
(function () {
  'use strict';
  const L = window.NARX_I18N;
  const T = {
    'nav.staples': ['Basic basket', 'Базовая корзина', 'Asosiy savat'],
    'nav.collect': ['Price check (team)', 'Сбор цен (команда)', 'Narx yig‘ish (jamoa)'],
    'nav.feedback': ['Send feedback', 'Отправить отзыв', 'Fikr yuborish'],
    'foot.copy3': ['© 2026 NARX (prototype). Prices from Korzinka, Makro, Baraka Market and Magnit are as published by the retailers; shelf prices are checked in stores by the NARX team; any demo data is labelled “Demo”. NARX has no partnership with any retailer.', '© 2026 NARX (прототип). Цены Korzinka, Makro, Baraka Market и Magnit такие, как их публикуют сами сети; цены на полках проверяет в магазинах команда NARX; демо-данные, если включены, подписаны «Демо». У NARX нет партнёрства ни с одной сетью.', '© 2026 NARX (prototip). Korzinka, Makro, Baraka Market va Magnit narxlari tarmoqlar e’lon qilganidek; javondagi narxlarni do‘konlarda NARX jamoasi tekshiradi; demo ma’lumotlar yoqilgan bo‘lsa, «Demo» deb belgilanadi. NARXning hech bir tarmoq bilan hamkorligi yo‘q.'],
    'hero.sub2': ['Real prices from Korzinka, Makro, Baraka Market and Magnit in Tashkent, compared per pack and per kilo. Every price has its source and date.', 'Реальные цены Korzinka, Makro, Baraka Market и Magnit в Ташкенте: сравнение за упаковку и за килограмм, у каждой цены есть источник и дата.', 'Toshkentdagi Korzinka, Makro, Baraka Market va Magnit’ning haqiqiy narxlari: qadoq va kilogramm bo‘yicha solishtirish, har bir narxning manbasi va sanasi bor.'],
    'notice2': ['Prices from Korzinka, Makro, Baraka Market and Magnit are as published by the retailers and can differ in a specific shop. Shelf prices are as recorded on the date shown. Check the shelf price before you buy.', 'Цены Korzinka, Makro, Baraka Market и Magnit такие, как их опубликовали сети; в конкретном магазине они могут отличаться. Цены с полок записаны на указанную дату. Проверяйте цену на полке перед покупкой.', 'Korzinka, Makro, Baraka Market va Magnit narxlari tarmoqlar e’lon qilganidek; muayyan do‘konda farq qilishi mumkin. Javon narxlari ko‘rsatilgan sanada yozilgan. Xariddan oldin javondagi narxni tekshiring.'],

    'bz.howSoonT': ['How it will work after launch', 'Как это будет работать после запуска', 'Ishga tushirilgandan keyin qanday ishlaydi'],
    'bz.premNote2': ['Not available yet — nothing is charged', 'Пока недоступно — ничего не оплачивается', 'Hozircha mavjud emas — hech narsa to‘lanmaydi'],
    'stx.title': ['Official average prices in Uzbekistan, {m}', 'Официальные средние цены по Узбекистану, {m}', 'O‘zbekiston bo‘yicha rasmiy o‘rtacha narxlar, {m}'],
    'stx.lead': ['Average prices at markets and in shops across the whole country, published by the Statistics Agency. They are not the price in any particular bazaar or shop, and NARX does not use them in comparisons — they show the general level.', 'Средние цены на рынках и в магазинах по всей стране, опубликованные Статистическим агентством. Это не цена конкретного базара или магазина, и NARX не использует их в сравнениях — они показывают общий уровень.', 'Statistika agentligi e’lon qilgan butun mamlakat bo‘yicha bozorlar va do‘konlardagi o‘rtacha narxlar. Bu aniq bir bozor yoki do‘kon narxi emas va NARX ularni solishtirishda ishlatmaydi — ular umumiy darajani ko‘rsatadi.'],
    'mt.bk': ['Baraka Market: discount catalogue on its website ({n} items, the same data its page loads). The dates are the ones the chain announces for the whole booklet.', 'Baraka Market: каталог скидок на сайте ({n} позиций — те же данные, что загружает страница). Даты взяты из объявления сети о всём буклете.', 'Baraka Market: saytdagi chegirmalar katalogi ({n} ta mahsulot — sahifa yuklaydigan ma’lumotlarning o‘zi). Sanalar tarmoqning butun buklet haqidagi e’lonidan olingan.'],
    'mt.stat': ['Statistics Agency of Uzbekistan: national average prices at markets and in shops (shown on the basic basket page as a reference only, never as a store price).', 'Статистическое агентство Узбекистана: средние цены по стране на рынках и в магазинах (показаны на странице базовой корзины только для ориентира, никогда как цена магазина).', 'O‘zbekiston Statistika agentligi: bozor va do‘konlardagi mamlakat bo‘yicha o‘rtacha narxlar (asosiy savat sahifasida faqat mo‘ljal sifatida ko‘rsatiladi, hech qachon do‘kon narxi sifatida emas).'],
    'adm.gateT': ['NARX team area', 'Раздел команды NARX', 'NARX jamoasi bo‘limi'],
    'adm.gateD': ['This page is a working tool for the NARX team and is not part of the public site. Prices and product information are on the main pages.', 'Эта страница — рабочий инструмент команды NARX и не входит в публичный сайт. Цены и информация о товарах — на основных страницах.', 'Bu sahifa NARX jamoasining ish vositasi va ommaviy saytga kirmaydi. Narxlar va mahsulotlar haqidagi ma’lumotlar asosiy sahifalarda.'],
    'adm.gateHome': ['Go to the home page', 'На главную', 'Bosh sahifaga'],
    'win.kicker': ['Winter has arrived at NARX', 'В NARX пришла зима', 'NARXga qish keldi'],
    'win.nyDays': ['{n} {w} to New Year', 'До Нового года {n} {w}', 'Yangi yilgacha {n} {w} qoldi'],
    'win.dayForms': ['day|days', 'день|дня|дней', 'kun'],
    'win.nyTomorrow': ['New Year is tomorrow!', 'Новый год уже завтра!', 'Yangi yil ertaga!'],
    'win.nyHappy': ['Happy New Year {y}!', 'С Новым {y} годом!', 'Yangi {y}-yil muborak!'],
    'tg.open': ['Prices in Telegram', 'Цены в Telegram', 'Narxlar Telegramda'],
    'tg.bot': ['Telegram bot @narxuzb_bot', 'Telegram-бот @narxuzb_bot', 'Telegram-bot @narxuzb_bot'],
    'img.blocked': ['Product photos can’t load in this preview: it blocks pictures from the shops’ websites.', 'В этой версии фото товаров не загружаются: она блокирует картинки с сайтов магазинов.', 'Bu ko‘rinishda mahsulot rasmlari yuklanmaydi: u do‘konlar saytlaridagi rasmlarni bloklaydi.'],
    'img.open': ['Open narxuz.org with photos', 'Открыть narxuz.org с фото', 'Rasmlar bilan narxuz.org ni ochish'],
    'img.close': ['Close', 'Закрыть', 'Yopish'],
    'win.nyWish': ['Happy holidays from the NARX team', 'С наступающими праздниками от команды NARX', 'NARX jamoasidan bayram tabriklari'],
    'win.snowOn': ['Snow: on (turn off)', 'Снег: включён (выключить)', 'Qor: yoqilgan (o‘chirish)'],
    'win.snowOff': ['Snow: off (turn on)', 'Снег: выключен (включить)', 'Qor: o‘chirilgan (yoqish)'],
    'win.toastOn': ['Snow is on', 'Снег включён', 'Qor yoqildi'],
    'win.toastOff': ['Snow is off. Your choice is remembered on this device.', 'Снег выключен. Выбор запомнится на этом устройстве.', 'Qor o‘chirildi. Tanlovingiz shu qurilmada eslab qolinadi.'],
    'stx.agency': ['Statistics Agency of Uzbekistan, SIAT dataset 1.11.03.0001', 'Статистическое агентство Узбекистана, набор SIAT 1.11.03.0001', 'O‘zbekiston Statistika agentligi, SIAT 1.11.03.0001 to‘plami'],
    'stx.change': ['vs previous month', 'к прошлому месяцу', 'oldingi oyga nisbatan'],
    'stx.perKg': ['per kg', 'за кг', 'kg uchun'], 'stx.perL': ['per litre', 'за литр', 'litr uchun'], 'stx.per10': ['for 10', 'за 10 шт.', '10 dona uchun'],
    'stx.src': ['Source: {s}, updated {d}.', 'Источник: {s}, обновлено {d}.', 'Manba: {s}, yangilangan sana {d}.'],
    'stx.bzT': ['Bazaar prices: Alay, Farhad and others', 'Цены на базарах: Алайский, Фархадский и другие', 'Bozor narxlari: Oloy, Farhod va boshqalar'],
    'stx.bzD': ['NARX does not have checked bazaar prices yet. We found no source online that publishes current prices at a particular stall with a date, so the NARX team records them on site. Estimates and other sites’ data are not shown as bazaar prices.', 'Проверенных цен с базаров в NARX пока нет. В интернете мы не нашли источника, который публикует текущие цены конкретного прилавка с датой, поэтому команда NARX записывает их на месте. Оценки и данные чужих сайтов мы не выдаём за цены базара.', 'NARXda hozircha tekshirilgan bozor narxlari yo‘q. Internetda aniq rastaning joriy narxini sanasi bilan e’lon qiladigan manba topmadik, shuning uchun NARX jamoasi ularni joyida yozib oladi. Taxminiy narxlar va boshqa saytlar ma’lumotlarini bozor narxi sifatida ko‘rsatmaymiz.'],
    'rd.photoBy': ['Photo: {r}', 'Фото: {r}', 'Rasm: {r}'], 'rd.photoOpen': ['Photo: {a}, {l}, background removed', 'Фото: {a}, {l}, фон убран', 'Rasm: {a}, {l}, foni olib tashlangan'], 'rd.photoLike': ['Example photo: {a}, {l}, background removed', 'Фото для примера: {a}, {l}, фон убран', 'Namuna rasm: {a}, {l}, foni olib tashlangan'], 'rd.photoSize': ['The photo shows the {s} pack', 'На фото упаковка {s}', 'Rasmda {s} qadoq'],
    'bz.contactCta': ['Talk to us about NARX for business', 'Обсудить NARX для бизнеса', 'Biznes uchun NARXni muhokama qilish'],
    'bz.soonT': ['Business accounts open after launch', 'Кабинеты для бизнеса откроются после запуска', 'Biznes kabinetlari ishga tushirilgandan keyin ochiladi'],
    'bz.soonD': ['Shops and suppliers will be able to publish prices and see market comparisons. While NARX is in beta, write to us and we will add your shop’s prices with you.', 'Магазины и поставщики смогут публиковать цены и видеть сравнение с рынком. Пока NARX в бета-версии, напишите нам — мы вместе добавим цены вашего магазина.', 'Do‘konlar va yetkazib beruvchilar narxlarni e’lon qilib, bozor bilan solishtirishni ko‘ra oladi. NARX beta bosqichida ekan, bizga yozing — do‘koningiz narxlarini birga qo‘shamiz.'],
    'cl.teamMode': ['Team tools in the menu on this device', 'Инструменты команды в меню на этом устройстве', 'Shu qurilmada menyuda jamoa vositalari'],
    'cl.teamOn': ['On', 'Вкл.', 'Yoqilgan'],
    'cl.teamOff': ['Off', 'Выкл.', 'O‘chirilgan'],
    'biz.realT': ['For shops and suppliers', 'Для магазинов и поставщиков', 'Do‘konlar va yetkazib beruvchilar uchun'],
    'biz.realD': ['Business tools open once there are enough real prices to compare against. Want your shop’s prices on NARX? Tell us.', 'Инструменты для бизнеса откроются, когда наберётся достаточно реальных цен для сравнения. Хотите, чтобы цены вашего магазина были в NARX? Напишите нам.', 'Biznes vositalari solishtirish uchun yetarli haqiqiy narxlar to‘planganda ochiladi. Do‘koningiz narxlari NARXda bo‘lishini xohlaysizmi? Bizga yozing.'],
    // basic basket page
    'sb.kicker': ['Store by store', 'Магазин за магазином', 'Do‘konma-do‘kon'],
    'sb.title': ['Basic basket', 'Базовая корзина', 'Asosiy savat'],
    'sb.lead': ['{n} everyday products, priced on the shelf by the NARX team. Every store is compared on the same items, per kilogram, litre or piece, so a cheaper total means cheaper food, not smaller packs.', '{n} повседневных продуктов, цены которых команда NARX записывает прямо с полок. Все магазины сравниваются по одним и тем же товарам — за килограмм, литр или штуку, поэтому дешевле итог — значит дешевле продукты, а не меньше упаковки.', 'NARX jamoasi narxini to‘g‘ridan-to‘g‘ri javondan yozib oladigan {n} ta kundalik mahsulot. Barcha do‘konlar bir xil mahsulotlar bo‘yicha — kilogramm, litr yoki dona hisobida solishtiriladi: jami arzonroq bo‘lsa, mahsulot arzon, qadoq kichik emas.'],
    'sb.storesN': ['{n} stores checked', 'Проверено магазинов: {n}', '{n} ta do‘kon tekshirilgan'],
    'sb.notYet': ['Collection starting', 'Сбор цен начинается', 'Narx yig‘ish boshlanmoqda'],
    'sb.statHead': ['Official average at markets and in shops, Uzbekistan, {m} — not a store price', 'Официальная средняя цена на рынках и в магазинах по Узбекистану, {m} — не цена магазина', 'O‘zbekiston bo‘yicha bozor va do‘konlardagi rasmiy o‘rtacha narx, {m} — do‘kon narxi emas'],
    'sb.noPrice': ['not checked yet', 'ещё не проверено', 'hali tekshirilmagan'],
    'sb.teaser': ['{n} staple products, priced on the shelf in each store. Prices recorded so far: {k}.', '{n} базовых продуктов с ценами с полок каждого магазина. Записано цен: {k}.', 'Har bir do‘kon javonidagi narxlari bilan {n} ta asosiy mahsulot. Hozircha yozilgan narxlar: {k}.'],
    'sb.open': ['See the basic basket', 'Открыть базовую корзину', 'Asosiy savatni ochish'],
    'sb.emptyT': ['No in-store prices yet', 'Цен из магазинов пока нет', 'Do‘konlardan narxlar hali yo‘q'],
    'sb.emptyD': ['The NARX team has not recorded shelf prices yet. As soon as the first store visit is added, this page compares stores on the items below. NARX does not fill gaps with estimates.', 'Команда NARX ещё не записала цены с полок. Как только будет добавлен первый обход магазина, здесь появится сравнение по товарам ниже. Пробелы NARX не заполняет оценками.', 'NARX jamoasi hali javon narxlarini yozib olmagan. Birinchi do‘kon tekshiruvi qo‘shilishi bilan bu sahifa quyidagi mahsulotlar bo‘yicha do‘konlarni solishtiradi. NARX bo‘shliqlarni taxminlar bilan to‘ldirmaydi.'],
    'sb.toCollect': ['Record prices in a store', 'Записать цены в магазине', 'Do‘konda narxlarni yozish'],
    'sb.sumT': ['Basket total by store', 'Сумма корзины по магазинам', 'Do‘konlar bo‘yicha savat jami'],
    'sb.sameN': ['Totals use the {n} of {m} products that every store below has, so they compare like for like.', 'Итоги считаются по {n} из {m} товаров, которые есть во всех магазинах ниже, — сравнение честное.', 'Jami quyidagi barcha do‘konlarda bor {m} tadan {n} ta mahsulot bo‘yicha hisoblanadi — solishtirish adolatli.'],
    'sb.noCommon': ['No product has been checked in every one of these stores yet, so there is no like-for-like total. The table below still shows each price.', 'Пока нет товара, проверенного во всех этих магазинах, поэтому честного общего итога нет. В таблице ниже видна каждая цена.', 'Hali bu do‘konlarning barchasida tekshirilgan mahsulot yo‘q, shuning uchun adolatli umumiy jami yo‘q. Quyidagi jadvalda har bir narx ko‘rinadi.'],
    'sb.forSame': ['for the same {n} products', 'за те же {n} товаров', 'xuddi shu {n} ta mahsulot uchun'],
    'sb.coverage': ['{n} of {m} products checked', 'Проверено {n} из {m} товаров', '{m} tadan {n} ta mahsulot tekshirilgan'],
    'sb.checked': ['Checked on {d}', 'Проверено {d}', '{d} kuni tekshirilgan'],
    'sb.how': ['Each product counts in the amount a household typically buys (for example 1 L of milk, 10 eggs, 1 kg of rice) at that store’s cheapest price per unit for the product description. Promotions count while they are on the shelf.', 'Каждый товар учитывается в обычном для семьи количестве (например, 1 л молока, 10 яиц, 1 кг риса) по самой низкой цене за единицу в этом магазине для данного описания товара. Акции учитываются, пока они на полке.', 'Har bir mahsulot oilada odatda olinadigan miqdorda (masalan, 1 l sut, 10 ta tuxum, 1 kg guruch) shu do‘kondagi tavsifga mos eng arzon birlik narxida hisoblanadi. Aksiyalar javonda turguncha hisobga olinadi.'],
    'sb.tabT': ['Price per unit, product by product', 'Цена за единицу по каждому товару', 'Har bir mahsulot bo‘yicha birlik narxi'],
    'sb.item': ['Product', 'Товар', 'Mahsulot'],
    'sb.noBrand': ['no brand', 'без бренда', 'brendsiz'],
    'sb.listT': ['The {n} products in the basket', '{n} товаров в корзине', 'Savatdagi {n} ta mahsulot'],
    'sb.listD': ['Exactly what is recorded in each store. Where a brand is not fixed, the cheapest matching product on the shelf is recorded with its brand and pack size.', 'Что именно записывается в каждом магазине. Если бренд не указан, записывается самый дешёвый подходящий товар на полке — с брендом и фасовкой.', 'Har bir do‘konda aynan nima yoziladi. Brend belgilanmagan bo‘lsa, javondagi mos eng arzon mahsulot brendi va qadog‘i bilan yoziladi.'],
    'sb.teamLink': ['For the NARX team: record prices in a store →', 'Для команды NARX: записать цены в магазине →', 'NARX jamoasi uchun: do‘konda narxlarni yozish →'],
    // price check form
    'cl.kicker': ['For the NARX team', 'Для команды NARX', 'NARX jamoasi uchun'],
    'cl.title': ['Price check in a store', 'Сбор цен в магазине', 'Do‘konda narx yig‘ish'],
    'cl.lead': ['Walk the shelves with this page open on your phone and record each basic-basket product exactly as the shelf tag shows it. If a product is not there, mark it “Not on the shelf”.', 'Пройдите по полкам с этой страницей на телефоне и запишите каждый товар базовой корзины точно так, как на ценнике. Если товара нет, отметьте «Нет на полке».', 'Shu sahifani telefonda ochib, javonlar bo‘ylab yuring va asosiy savatdagi har bir mahsulotni narx yorlig‘ida qanday bo‘lsa, xuddi shunday yozing. Mahsulot bo‘lmasa, «Javonda yo‘q» deb belgilang.'],
    'cl.saved': ['Everything is saved on this phone as you type, even without internet. Nothing is sent anywhere until you export the visit.', 'Всё сохраняется на этом телефоне сразу, даже без интернета. Никуда ничего не отправляется, пока вы не выгрузите обход.', 'Hammasi shu telefonda darhol saqlanadi, internetsiz ham. Tekshiruvni yuklab olmaguningizcha hech narsa hech qayerga yuborilmaydi.'],
    'cl.newT': ['Start a store visit', 'Начать обход магазина', 'Do‘kon tekshiruvini boshlash'],
    'cl.you': ['Your name or initials', 'Ваше имя или инициалы', 'Ismingiz yoki bosh harflaringiz'],
    'cl.youPh': ['e.g. A. Xakimov', 'например, А. Хакимов', 'masalan, A. Xakimov'],
    'cl.where': ['Where are you?', 'Где вы?', 'Qayerdasiz?'],
    'cl.ch.bazaar': ['Bazaar', 'Базар', 'Bozor'],
    'cl.ch.shop': ['Other shop', 'Другой магазин', 'Boshqa do‘kon'],
    'cl.branch': ['Which branch?', 'Какой филиал?', 'Qaysi filial?'],
    'cl.branchPh': ['Search by name, street or district', 'Поиск по названию, улице или району', 'Nomi, ko‘cha yoki tuman bo‘yicha qidiring'],
    'cl.noBranch': ['No branch matches. Check the spelling, or choose “Other shop”.', 'Филиал не найден. Проверьте написание или выберите «Другой магазин».', 'Filial topilmadi. Yozilishini tekshiring yoki «Boshqa do‘kon»ni tanlang.'],
    'cl.branchNote': ['Branches come from the retailers’ official store lists.', 'Филиалы — из официальных списков магазинов сетей.', 'Filiallar tarmoqlarning rasmiy do‘konlar ro‘yxatidan olingan.'],
    'cl.bazaarName': ['Bazaar name', 'Название базара', 'Bozor nomi'],
    'cl.bazaarPh': ['e.g. Chorsu', 'например, Чорсу', 'masalan, Chorsu'],
    'cl.shopName': ['Shop name', 'Название магазина', 'Do‘kon nomi'],
    'cl.shopPh': ['As written on the sign', 'Как на вывеске', 'Peshlavhada yozilganidek'],
    'cl.district': ['District', 'Район', 'Tuman'],
    'cl.start': ['Start the visit', 'Начать обход', 'Tekshiruvni boshlash'],
    'cl.eBranch': ['Choose the branch you are in.', 'Выберите филиал, в котором вы находитесь.', 'Qaysi filialda ekanligingizni tanlang.'],
    'cl.ePlace': ['Write the name of the bazaar or shop.', 'Укажите название базара или магазина.', 'Bozor yoki do‘kon nomini yozing.'],
    'cl.visitK': ['Visit in progress', 'Идёт обход', 'Tekshiruv davom etmoqda'],
    'cl.started': ['Started {d} · {n}', 'Начат {d} · {n}', 'Boshlangan: {d} · {n}'],
    'cl.progress': ['{n} of {m} products done', 'Готово {n} из {m} товаров', '{m} tadan {n} ta mahsulot tayyor'],
    'cl.progressD': ['{n} prices recorded · {k} not on the shelf', 'Записано цен: {n} · нет на полке: {k}', 'Yozilgan narxlar: {n} · javonda yo‘q: {k}'],
    'cl.show': ['Show', 'Показать', 'Ko‘rsatish'],
    'cl.fAll': ['All', 'Все', 'Hammasi'],
    'cl.fTodo': ['To do', 'Осталось', 'Qolganlari'],
    'cl.fDone': ['Done', 'Готово', 'Tayyor'],
    'cl.nothing': ['Nothing here. Choose “All” to see every product.', 'Здесь пусто. Нажмите «Все», чтобы увидеть все товары.', 'Bu yer bo‘sh. Barcha mahsulotlarni ko‘rish uchun «Hammasi»ni tanlang.'],
    'cl.doneSr': ['done', 'готово', 'tayyor'],
    'cl.todoSr': ['not recorded yet', 'ещё не записано', 'hali yozilmagan'],
    'cl.perKg': ['Sold by weight: the tag shows the price per kg', 'Продаётся на вес: на ценнике цена за кг', 'Tarozida sotiladi: yorliqda 1 kg narxi'],
    'cl.brand': ['Brand', 'Бренд', 'Brend'],
    'cl.optional': ['optional', 'необязательно', 'ixtiyoriy'],
    'cl.size': ['Pack size', 'Фасовка', 'Qadoq hajmi'],
    'cl.unit': ['Unit', 'Единица', 'Birlik'],
    'cl.pc': ['pcs', 'шт.', 'dona'],
    'cl.price': ['Price on the tag, UZS', 'Цена на ценнике, сум', 'Yorliqdagi narx, so‘m'],
    'cl.isPromo': ['This is a promotion price', 'Это акционная цена', 'Bu aksiya narxi'],
    'cl.promo': ['Promotion', 'Акция', 'Aksiya'],
    'cl.regular': ['Regular price on the same tag, UZS', 'Обычная цена на том же ценнике, сум', 'Shu yorliqdagi oddiy narx, so‘m'],
    'cl.note': ['Note', 'Заметка', 'Izoh'],
    'cl.photo': ['Photo of the price tag', 'Фото ценника', 'Narx yorlig‘i surati'],
    'cl.photoSaved': ['A photo is saved for this product.', 'Фото для этого товара сохранено.', 'Bu mahsulot uchun surat saqlangan.'],
    'cl.save': ['Save and next', 'Сохранить и дальше', 'Saqlash va keyingisi'],
    'cl.markMissing': ['Not on the shelf', 'Нет на полке', 'Javonda yo‘q'],
    'cl.missing': ['Not on the shelf', 'Нет на полке', 'Javonda yo‘q'],
    'cl.clear': ['Clear', 'Очистить', 'Tozalash'],
    'cl.ruleBrand': ['Exact brand', 'Точный бренд', 'Aniq brend'],
    'cl.eP': ['Write the price from the tag, in sum.', 'Укажите цену с ценника в сумах.', 'Yorliqdagi narxni so‘mda yozing.'],
    'cl.eSize': ['Write the pack size, or tick “Sold by weight”.', 'Укажите фасовку или отметьте «Продаётся на вес».', 'Qadoq hajmini yozing yoki «Tarozida sotiladi»ni belgilang.'],
    'cl.wRange': ['This price looks unusual.', 'Цена выглядит необычно.', 'Bu narx g‘alati ko‘rinadi.'],
    'cl.wReg': ['The regular price should be higher than the promotion price.', 'Обычная цена должна быть выше акционной.', 'Oddiy narx aksiya narxidan yuqori bo‘lishi kerak.'],
    'cl.wUnit': ['The price per unit looks unusual: check the pack size.', 'Цена за единицу выглядит необычно — проверьте фасовку.', 'Birlik narxi g‘alati ko‘rinadi — qadoq hajmini tekshiring.'],
    'cl.saveAgain': ['If it is right, press Save again.', 'Если всё верно, нажмите «Сохранить» ещё раз.', 'To‘g‘ri bo‘lsa, «Saqlash»ni yana bosing.'],
    'cl.ePhoto': ['That photo could not be read. Try again or save without it.', 'Не удалось прочитать фото. Попробуйте ещё раз или сохраните без него.', 'Suratni o‘qib bo‘lmadi. Qayta urinib ko‘ring yoki suratsiz saqlang.'],
    'cl.savedOne': ['Saved: {x}', 'Сохранено: {x}', 'Saqlandi: {x}'],
    'cl.finish': ['Finish the visit', 'Завершить обход', 'Tekshiruvni yakunlash'],
    'cl.pause': ['Pause and go back', 'Пауза', 'To‘xtatib turish'],
    'cl.finished': ['Visit finished. Export it or add it to NARX below.', 'Обход завершён. Выгрузите его или добавьте в NARX ниже.', 'Tekshiruv yakunlandi. Uni quyida yuklab oling yoki NARXga qo‘shing.'],
    'cl.histT': ['Visits on this phone', 'Обходы на этом телефоне', 'Shu telefondagi tekshiruvlar'],
    'cl.nPrices': ['{n} prices', 'цен: {n}', '{n} ta narx'],
    'cl.stActive': ['In progress', 'Идёт', 'Davom etmoqda'],
    'cl.stPaused': ['Paused', 'На паузе', 'To‘xtatilgan'],
    'cl.stFinished': ['Finished, not sent', 'Завершён, не отправлен', 'Yakunlangan, yuborilmagan'],
    'cl.stExported': ['File saved', 'Файл сохранён', 'Fayl saqlangan'],
    'cl.stInNarx': ['Added to NARX', 'Добавлен в NARX', 'NARXga qo‘shilgan'],
    'cl.resume': ['Continue', 'Продолжить', 'Davom ettirish'],
    'cl.export': ['Save file for NARX', 'Файл для NARX', 'NARX uchun fayl'],
    'cl.csv': ['Table (CSV)', 'Таблица (CSV)', 'Jadval (CSV)'],
    'cl.toNarx': ['Add to NARX on this device', 'Добавить в NARX на этом устройстве', 'Shu qurilmada NARXga qo‘shish'],
    'cl.updateNarx': ['Update in NARX', 'Обновить в NARX', 'NARXda yangilash'],
    'cl.addedNarx': ['{n} prices added to NARX', 'В NARX добавлено цен: {n}', 'NARXga {n} ta narx qo‘shildi'],
    'cl.delete': ['Delete', 'Удалить', 'O‘chirish'],
    'cl.delT': ['Delete this visit?', 'Удалить этот обход?', 'Bu tekshiruv o‘chirilsinmi?'],
    'cl.delD': ['The prices recorded at {s} will be deleted from this phone. Prices already added to NARX stay there.', 'Цены, записанные в «{s}», будут удалены с этого телефона. Уже добавленные в NARX цены останутся.', '«{s}»da yozilgan narxlar shu telefondan o‘chiriladi. NARXga qo‘shilgan narxlar qoladi.'],
    'cl.teamT': ['For the NARX team: add a collector’s file', 'Для команды NARX: добавить файл сборщика', 'NARX jamoasi uchun: yig‘uvchi faylini qo‘shish'],
    'cl.teamD': ['Collectors send their visit as a file (for example in Telegram). Open it here: NARX checks every price before anything is added, and shows anything unusual.', 'Сборщики присылают обход файлом (например, в Telegram). Откройте его здесь: NARX проверит каждую цену перед добавлением и покажет всё необычное.', 'Yig‘uvchilar tekshiruvni fayl qilib yuboradi (masalan, Telegramda). Uni shu yerda oching: NARX qo‘shishdan oldin har bir narxni tekshiradi va g‘alati narxlarni ko‘rsatadi.'],
    'cl.importFile': ['Collector file (.json)', 'Файл сборщика (.json)', 'Yig‘uvchi fayli (.json)'],
    'cl.eFile': ['This is not a NARX price-check file.', 'Это не файл сбора цен NARX.', 'Bu NARX narx yig‘ish fayli emas.'],
    'cl.prevT': ['Check before adding', 'Проверка перед добавлением', 'Qo‘shishdan oldin tekshiruv'],
    'cl.prevLine': ['{ok} prices ready · {w} to double-check · {b} incomplete (skipped) · {m} not on the shelf', 'Готово цен: {ok} · перепроверить: {w} · неполных (пропущены): {b} · нет на полке: {m}', 'Tayyor narxlar: {ok} · qayta tekshirish: {w} · to‘liq emas (o‘tkazib yuborildi): {b} · javonda yo‘q: {m}'],
    'cl.prevDup': ['already in NARX: it will be replaced', 'уже есть в NARX — будет заменён', 'NARXda bor — almashtiriladi'],
    'cl.importGo': ['Add to NARX', 'Добавить в NARX', 'NARXga qo‘shish'],
    'cl.cancel': ['Cancel', 'Отмена', 'Bekor qilish'],
    'cl.imported': ['{n} prices added to NARX', 'В NARX добавлено цен: {n}', 'NARXga {n} ta narx qo‘shildi'],
    'cl.inNarxT': ['Store visits in NARX on this device ({n})', 'Обходы в NARX на этом устройстве ({n})', 'Shu qurilmadagi NARXdagi tekshiruvlar ({n})'],
    'cl.onSite': ['On the website', 'На сайте', 'Saytda'],
    'cl.siteFile': ['Download for the website (shelf-data.js)', 'Скачать для сайта (shelf-data.js)', 'Sayt uchun yuklab olish (shelf-data.js)'],
    'cl.siteD': ['Put this file in the site’s js folder (replacing the old one) and every visitor sees these prices. Until then they show only on this device.', 'Положите этот файл в папку js сайта (вместо старого) — и эти цены увидят все посетители. До этого они видны только на этом устройстве.', 'Bu faylni saytning js papkasiga (eskisining o‘rniga) qo‘ying — bu narxlarni barcha tashrif buyuruvchilar ko‘radi. Ungacha ular faqat shu qurilmada ko‘rinadi.'],
    'cl.jsonFile': ['Download prices.json (website data folder, Telegram bot)', 'Скачать prices.json (папка data сайта, Telegram-бот)', 'prices.json yuklab olish (sayt data papkasi, Telegram-bot)'],
    'cl.jsonD': ['All current real prices in one file. Put it in the site’s data folder so the bot answers with the same prices.', 'Все текущие реальные цены в одном файле. Положите его в папку data сайта — бот будет отвечать теми же ценами.', 'Barcha joriy haqiqiy narxlar bitta faylda. Uni saytning data papkasiga qo‘ying — bot xuddi shu narxlar bilan javob beradi.'],
    'cl.remove': ['Remove', 'Убрать', 'Olib tashlash'],
    'cl.unT': ['Remove these prices from NARX?', 'Убрать эти цены из NARX?', 'Bu narxlar NARXdan olib tashlansinmi?'],
    'cl.unD': ['All prices from the visit to {s} will disappear from NARX on this device.', 'Все цены из обхода «{s}» исчезнут из NARX на этом устройстве.', '«{s}» tekshiruvidagi barcha narxlar shu qurilmadagi NARXdan yo‘qoladi.'],
    // legal pages
    'lg.termsT': ['Terms of use', 'Условия использования', 'Foydalanish shartlari'],
    'lg.privT': ['Privacy', 'Конфиденциальность', 'Maxfiylik'],
    'lg.updated': ['Last updated {d}', 'Обновлено {d}', 'Yangilangan: {d}'],
    'lg.review': ['NARX is a prototype. This text describes how NARX works today and will be reviewed by a lawyer before the public launch.', 'NARX — прототип. Этот текст описывает, как NARX работает сейчас, и перед публичным запуском будет проверен юристом.', 'NARX — prototip. Bu matn NARX hozir qanday ishlashini tasvirlaydi va ommaviy ishga tushirishdan oldin yurist tomonidan tekshiriladi.'],
    'lg.termsS': [
      'What NARX is\nNARX is an information service that helps you compare grocery prices in Tashkent. NARX does not sell goods, take orders or accept payments.\n\nWhere prices come from\n• Prices published by Korzinka, Makro, Baraka Market and Magnit on their official websites and catalogues, with the date they were collected.\n• Shelf prices recorded in stores by the NARX team, with the date of the visit.\n• Price reports from shoppers and businesses, shown only after review and marked as such.\n• Demo data, only when switched on for a presentation, and always labelled “Demo”.\n\nPrices can change\nEvery price on NARX was true when it was observed. Stores can change prices at any time, and a promotion applies on the retailer’s own terms. The price on the shelf or on your receipt is the one that counts. Check the date shown next to each price.\n\nNo partnership\nKorzinka, Makro, Baraka Market, Magnit, Havas and other names belong to their owners. NARX is independent and has no partnership with any retailer unless this page says so.\n\nIf you send a price or a message\nSend only prices you saw yourself. NARX may correct or remove submissions that look wrong.\n\nResponsibility\nNARX tries to keep prices accurate but cannot guarantee that a store will sell at the price shown. To the extent the law of the Republic of Uzbekistan allows, NARX is not responsible for losses from relying on a price.\n\nContact\nQuestions about these terms: {email}',
      'Что такое NARX\nNARX — информационный сервис, который помогает сравнивать цены на продукты в Ташкенте. NARX не продаёт товары, не принимает заказы и платежи.\n\nОткуда берутся цены\n• Цены, которые Korzinka, Makro, Baraka Market и Magnit публикуют на своих официальных сайтах и в каталогах, — с датой сбора.\n• Цены с полок, которые записывает в магазинах команда NARX, — с датой обхода.\n• Сообщения о ценах от покупателей и бизнеса — показываются только после проверки и с пометкой.\n• Демо-данные — только если их включили для презентации, и всегда с пометкой «Демо».\n\nЦены могут меняться\nКаждая цена в NARX была верной в момент наблюдения. Магазины могут менять цены в любое время, а акции действуют на условиях сети. Решающей считается цена на полке или в вашем чеке. Смотрите дату рядом с каждой ценой.\n\nНикакого партнёрства\nKorzinka, Makro, Baraka Market, Magnit, Havas и другие названия принадлежат их владельцам. NARX независим и не имеет партнёрства ни с одной сетью, если на этой странице не сказано иное.\n\nЕсли вы отправляете цену или сообщение\nОтправляйте только цены, которые видели сами. NARX может исправить или удалить сообщения, которые выглядят неверными.\n\nОтветственность\nNARX старается, чтобы цены были точными, но не может гарантировать, что магазин продаст товар по показанной цене. В пределах, допустимых законодательством Республики Узбекистан, NARX не отвечает за убытки, вызванные расчётом на цену.\n\nКонтакт\nВопросы об этих условиях: {email}',
      'NARX nima\nNARX — Toshkentdagi oziq-ovqat narxlarini solishtirishga yordam beradigan axborot xizmati. NARX tovar sotmaydi, buyurtma va to‘lov qabul qilmaydi.\n\nNarxlar qayerdan olinadi\n• Korzinka, Makro, Baraka Market va Magnit o‘zlarining rasmiy saytlari va kataloglarida e’lon qilgan narxlar — yig‘ilgan sanasi bilan.\n• NARX jamoasi do‘konlarda javondan yozib olgan narxlar — tekshiruv sanasi bilan.\n• Xaridorlar va bizneslardan kelgan narx xabarlari — faqat tekshiruvdan keyin va belgi bilan ko‘rsatiladi.\n• Demo ma’lumotlar — faqat taqdimot uchun yoqilganda va doimo «Demo» belgisi bilan.\n\nNarxlar o‘zgarishi mumkin\nNARXdagi har bir narx kuzatilgan paytda to‘g‘ri bo‘lgan. Do‘konlar narxlarni istalgan vaqtda o‘zgartirishi mumkin, aksiyalar esa tarmoq shartlarida amal qiladi. Javondagi yoki chekingizdagi narx asosiy hisoblanadi. Har bir narx yonidagi sanaga qarang.\n\nHamkorlik yo‘q\nKorzinka, Makro, Baraka Market, Magnit, Havas va boshqa nomlar ularning egalariga tegishli. NARX mustaqil va bu sahifada boshqacha aytilmagan bo‘lsa, hech bir tarmoq bilan hamkorligi yo‘q.\n\nNarx yoki xabar yuborsangiz\nFaqat o‘zingiz ko‘rgan narxlarni yuboring. NARX noto‘g‘ri ko‘ringan xabarlarni tuzatishi yoki olib tashlashi mumkin.\n\nJavobgarlik\nNARX narxlar aniq bo‘lishiga harakat qiladi, lekin do‘kon tovarni ko‘rsatilgan narxda sotishini kafolatlay olmaydi. O‘zbekiston Respublikasi qonunchiligi ruxsat bergan doirada NARX narxga tayanish natijasidagi zararlar uchun javobgar emas.\n\nAloqa\nUshbu shartlar bo‘yicha savollar: {email}'],
    'lg.privS': [
      'Short version\nNARX has no accounts and does not collect your personal data on its own servers. What you do on NARX stays in your browser unless you choose to send it.\n\nKept in your browser\n• Language, area, shopping lists, recent searches and price reports.\n• For the NARX team’s price checks: store visits and photos of price tags.\nThis stays on your device until you delete it on the “Your NARX” page or clear your browser data.\n\nWhen NARX is opened on claude.ai\nIf you open NARX on claude.ai while signed in, your shopping lists are also saved privately in that account by the claude.ai platform, so they appear on your other devices. Nobody else, the NARX team included, can read them.\n\nSent to other companies\n• Product photos are loaded from the websites of Korzinka, Makro and Baraka Market, so those sites receive your IP address and browser details when a photo is shown. Fonts and everything else come from NARX itself.\n• NARX uses no advertising, no tracking cookies and no analytics.\n\nFeedback and files\nWhen you send feedback, it goes from your own e-mail app, so we receive your e-mail address and what you wrote. A price-check file contains the collector’s name or initials as typed.\n\nLater\nWhen NARX adds accounts and its own servers, this page will say what is stored, where and for how long, in line with the Law of the Republic of Uzbekistan “On Personal Data”, before any such data is collected.\n\nContact\nQuestions or requests about your data: {email}',
      'Коротко\nУ NARX нет аккаунтов, и NARX не собирает ваши персональные данные на своих серверах. Всё, что вы делаете в NARX, остаётся в вашем браузере, если вы сами не решите это отправить.\n\nХранится в вашем браузере\n• Язык, район, списки покупок, последние поиски и сообщения о ценах.\n• Для сбора цен командой NARX: обходы магазинов и фото ценников.\nЭто остаётся на вашем устройстве, пока вы не удалите данные на странице «Ваш NARX» или не очистите данные браузера.\n\nЕсли NARX открыт на claude.ai\nЕсли открыть NARX на claude.ai, войдя в аккаунт, списки покупок также приватно сохраняются в этом аккаунте платформой claude.ai, чтобы они были на других ваших устройствах. Никто другой, включая команду NARX, их не видит.\n\nЧто получают другие компании\n• Фото товаров загружаются с сайтов Korzinka, Makro и Baraka Market, поэтому при показе фото эти сайты получают ваш IP-адрес и данные браузера. Шрифты и всё остальное загружаются с самого NARX.\n• NARX не использует рекламу, отслеживающие cookie и аналитику.\n\nОтзывы и файлы\nОтзыв отправляется из вашего почтового приложения, поэтому мы получаем ваш e-mail и текст сообщения. Файл сбора цен содержит имя или инициалы сборщика, как он их ввёл.\n\nДальше\nКогда у NARX появятся аккаунты и собственные серверы, на этой странице будет указано, что, где и как долго хранится, в соответствии с Законом Республики Узбекистан «О персональных данных», — до начала сбора таких данных.\n\nКонтакт\nВопросы и запросы о ваших данных: {email}',
      'Qisqacha\nNARXda akkauntlar yo‘q va NARX shaxsiy ma’lumotlaringizni o‘z serverlarida yig‘maydi. NARXda qilgan ishlaringiz, o‘zingiz yubormaguningizcha, brauzeringizda qoladi.\n\nBrauzeringizda saqlanadi\n• Til, hudud, xarid ro‘yxatlari, so‘nggi qidiruvlar va narx xabarlari.\n• NARX jamoasining narx yig‘ishi uchun: do‘kon tekshiruvlari va narx yorliqlari suratlari.\nBular «Sizning NARX» sahifasida o‘chirguningizcha yoki brauzer ma’lumotlarini tozalaguningizcha qurilmangizda qoladi.\n\nNARX claude.ai’da ochilganda\nNARXni claude.ai’da hisobga kirib ochsangiz, xarid ro‘yxatlaringiz boshqa qurilmalaringizda ham chiqishi uchun claude.ai platformasi tomonidan o‘sha hisobda maxfiy saqlanadi. Ularni boshqa hech kim, jumladan NARX jamoasi ham ko‘rmaydi.\n\nBoshqa kompaniyalarga nima yuboriladi\n• Mahsulot rasmlari Korzinka, Makro va Baraka Market saytlaridan yuklanadi, shuning uchun rasm ko‘rsatilganda bu saytlar IP-manzilingiz va brauzer ma’lumotlarini oladi. Shriftlar va qolgan hamma narsa NARX’ning o‘zidan yuklanadi.\n• NARX reklama, kuzatuvchi cookie va analitikadan foydalanmaydi.\n\nFikrlar va fayllar\nFikringiz o‘z pochta ilovangizdan yuboriladi, shuning uchun biz e-pochta manzilingiz va yozganingizni olamiz. Narx yig‘ish faylida yig‘uvchi kiritgan ism yoki bosh harflar bo‘ladi.\n\nKeyinchalik\nNARXda akkauntlar va o‘z serverlari paydo bo‘lganda, bunday ma’lumotlar yig‘ilishidan oldin bu sahifada nima, qayerda va qancha muddat saqlanishi O‘zbekiston Respublikasining «Shaxsga doir ma’lumotlar to‘g‘risida»gi Qonuniga muvofiq ko‘rsatiladi.\n\nAloqa\nMa’lumotlaringiz bo‘yicha savol va so‘rovlar: {email}'],
    // feedback
    'fb.kicker': ['Beta', 'Бета', 'Beta'],
    'fb.title': ['Send feedback', 'Отправить отзыв', 'Fikr yuborish'],
    'fb.lead': ['Found a wrong price, a bug, or have an idea? Tell the NARX team. NARX has no server yet, so your message is sent from your own e-mail app.', 'Нашли неверную цену, ошибку или есть идея? Напишите команде NARX. Своего сервера у NARX пока нет, поэтому сообщение отправляется из вашего почтового приложения.', 'Noto‘g‘ri narx, xato topdingizmi yoki g‘oyangiz bormi? NARX jamoasiga yozing. NARXning hali serveri yo‘q, shuning uchun xabaringiz o‘z pochta ilovangizdan yuboriladi.'],
    'fb.kind': ['What is it about?', 'О чём сообщение?', 'Xabar nima haqida?'],
    'fb.k.bug': ['Something does not work', 'Что-то не работает', 'Nimadir ishlamayapti'],
    'fb.k.price': ['A price is wrong', 'Неверная цена', 'Narx noto‘g‘ri'],
    'fb.k.idea': ['An idea', 'Идея', 'G‘oya'],
    'fb.k.other': ['Something else', 'Другое', 'Boshqa'],
    'fb.msg': ['Your message', 'Ваше сообщение', 'Xabaringiz'],
    'fb.msgPh': ['What happened, and what did you expect?', 'Что произошло и чего вы ожидали?', 'Nima bo‘ldi va nimani kutgan edingiz?'],
    'fb.page': ['Page', 'Страница', 'Sahifa'],
    'fb.contact': ['How to reach you', 'Как с вами связаться', 'Siz bilan qanday bog‘lanish mumkin'],
    'fb.contactPh': ['Phone, Telegram or e-mail', 'Телефон, Telegram или e-mail', 'Telefon, Telegram yoki e-pochta'],
    'fb.send': ['Open in my e-mail app', 'Открыть в почте', 'Pochtada ochish'],
    'fb.copy': ['Copy the message', 'Скопировать сообщение', 'Xabarni nusxalash'],
    'fb.how': ['The message goes to {e}. If your e-mail app does not open, copy the message and send it to that address or in Telegram.', 'Сообщение уходит на {e}. Если почта не открылась, скопируйте сообщение и отправьте его на этот адрес или в Telegram.', 'Xabar {e} manziliga boradi. Pochta ochilmasa, xabarni nusxalab, shu manzilga yoki Telegramda yuboring.'],
    'fb.eEmpty': ['Write a message first.', 'Сначала напишите сообщение.', 'Avval xabar yozing.'],
    'fb.opened': ['Your e-mail app should open now', 'Сейчас должна открыться почта', 'Hozir pochta ilovasi ochilishi kerak'],
    'fb.copied': ['Copied. Send it to {e}', 'Скопировано. Отправьте на {e}', 'Nusxalandi. {e} manziliga yuboring']
  };
  Object.keys(T).forEach(k => { L.T[k] = T[k]; });
})();

;
/* js/i18n-shelf.js */
/* Texts of the shelf design and of the Magnit data. Order: [English, Russian, Uzbek]. */
(function () {
  'use strict';
  const L = window.NARX_I18N;
  Object.assign(L.T, {
    'h.title': ['One product. Four stores. Different prices.', 'Один товар. Четыре магазина. Разные цены.', 'Bitta mahsulot. To‘rt do‘kon. Har xil narx.'],
    'h.sub': ['NARX compares prices at Korzinka, Makro, Baraka Market and Magnit in Tashkent. {n} products, and every price shows its source and date.', 'NARX сравнивает цены Korzinka, Makro, Baraka Market и Magnit в Ташкенте. Товаров: {n}, у каждой цены указаны источник и дата.', 'NARX Toshkentdagi Korzinka, Makro, Baraka Market va Magnit narxlarini solishtiradi. {n} ta mahsulot, har bir narxda manba va sana ko‘rsatilgan.'],
    'h.shelfL': ['The same products in different chains', 'Одинаковые товары в разных сетях', 'Turli tarmoqlardagi bir xil mahsulotlar'],
    'h.shelfN': ['{n} products are sold by several chains at once', 'Товаров, которые есть сразу в нескольких сетях: {n}', 'Bir nechta tarmoqda sotiladigan mahsulotlar: {n} ta'],
    'h.more': ['Show others', 'Показать другие', 'Boshqalarini ko‘rsatish'], 'h.all': ['All comparisons', 'Все сравнения', 'Barcha solishtirishlar'],
    'h.diff': ['Difference {d}', 'Разница {d}', 'Farqi {d}'], 'c.gapTo': ['{d} UZS between stores', 'разница {d} сум', 'farqi {d} so‘m'],
    'mx.title': ['Where it is cheaper today', 'Где сегодня дешевле', 'Bugun qayerda arzon'],
    'mx.sub': ['The same product in different chains. Every match was checked by hand: brand, size and flavour are identical.', 'Один и тот же товар в разных сетях. Каждую пару проверили вручную: бренд, размер и вкус совпадают.', 'Turli tarmoqlardagi ayni bir mahsulot. Har bir juftlik qo‘lda tekshirilgan: brend, hajm va ta’m bir xil.'],
    'mx.diff': ['Difference', 'Разница', 'Farq'], 'mx.more': ['Show {n} more', 'Показать ещё {n}', 'Yana {n} ta ko‘rsatish'], 'mx.na': ['no price', 'нет цены', 'narx yo‘q'],
    'mx.note': ['Korzinka, Makro and Baraka Market publish promotional prices. Magnit publishes the regular prices of its Tashkent City shop; in its other shops they may differ.', 'Korzinka, Makro и Baraka Market публикуют акционные цены. Magnit публикует обычные цены магазина Tashkent City, в других его магазинах они могут отличаться.', 'Korzinka, Makro va Baraka Market aksiya narxlarini e’lon qiladi. Magnit esa Tashkent City do‘konining oddiy narxlarini e’lon qiladi, boshqa do‘konlarida narx boshqacha bo‘lishi mumkin.'],
    'dl.title': ['Discounts', 'Скидки', 'Chegirmalar'],
    'dl.sub': ['Only discounts where the chain itself published both the old and the new price. There are {n} such offers now.', 'Только те скидки, где сеть сама показала и старую, и новую цену. Сейчас таких предложений: {n}.', 'Faqat tarmoqning o‘zi eski va yangi narxni ko‘rsatgan chegirmalar. Hozir bunday takliflar: {n} ta.'],
    'dl.big': ['Biggest', 'Самые большие', 'Eng kattalari'], 'dl.soon': ['Ending soon', 'Скоро закончатся', 'Tez orada tugaydi'], 'dl.anyRet': ['All chains', 'Все сети', 'Barcha tarmoqlar'], 'dl.all': ['All discounts', 'Все скидки', 'Barcha chegirmalar'],
    'dl.none': ['This chain has no dated offers right now.', 'У этой сети сейчас нет акций с датой окончания.', 'Bu tarmoqda hozir tugash sanasi ko‘rsatilgan aksiya yo‘q.'],
    'ai.title': ['Aisles', 'Отделы', 'Bo‘limlar'], 'ai.sub': ['{n} products from four chains, sorted the way a supermarket is.', 'Товаров из четырёх сетей: {n}. Разложены, как в супермаркете.', 'To‘rt tarmoqdan {n} ta mahsulot, xuddi supermarketdagidek joylashtirilgan.'], 'ai.all': ['All aisles', 'Все отделы', 'Barcha bo‘limlar'],
    'bs.title': ['The cheapest everyday goods', 'Самое дешёвое на каждый день', 'Har kungi eng arzon mahsulotlar'],
    'bs.sub': ['The lowest price per kilo, litre or piece across the four chains.', 'Самая низкая цена за килограмм, литр или штуку среди четырёх сетей.', 'To‘rt tarmoq orasida bir kilogramm, litr yoki dona uchun eng past narx.'],
    'ch.mg-tc': ['Website · Tashkent City shop', 'Сайт · магазин Tashkent City', 'Sayt · Tashkent City do‘koni'], 'ch.branchOnly': ['Tashkent City shop', 'Магазин Tashkent City', 'Tashkent City do‘koni'],
    'cond.branch_tc': ['Price at the Magnit Tashkent City shop; in other Magnit shops it may differ', 'Цена магазина Magnit Tashkent City; в других магазинах Magnit она может отличаться', 'Magnit Tashkent City do‘konidagi narx; boshqa Magnit do‘konlarida boshqacha bo‘lishi mumkin'],
    'pr.regularNow': ['Regular price, no offer', 'Обычная цена, без акции', 'Oddiy narx, aksiyasiz'], 'mb.reviewed_match': ['Matched by hand: same brand, size and variant', 'Сопоставлено вручную: бренд, размер и вид совпадают', 'Qo‘lda solishtirilgan: brend, hajm va tur bir xil'],
    'mt.mg': ['Magnit: a Tashkent supermarket chain. Its website shows the regular prices and offers of the Tashkent City shop ({n} products on NARX; out-of-stock items are left out). The site allows its photos only on its own pages, so NARX does not show them.', 'Magnit: сеть супермаркетов Ташкента. На сайте показаны обычные цены и акции магазина Tashkent City (на NARX товаров: {n}; то, чего нет в наличии, не показываем). Свои фото сайт разрешает показывать только на своих страницах, поэтому на NARX их нет.', 'Magnit: Toshkentdagi supermarketlar tarmog‘i. Saytida Tashkent City do‘konining oddiy narxlari va aksiyalari ko‘rsatilgan (NARX’da {n} ta mahsulot; mavjud bo‘lmaganlari ko‘rsatilmaydi). Sayt o‘z rasmlarini faqat o‘z sahifalarida ko‘rsatishga ruxsat beradi, shuning uchun ular NARX’da yo‘q.'],
    'mt.kzDay': ['Also {n} everyday goods with their regular Tashkent prices, from two lists on the same site:', 'Ещё {n} товаров на каждый день с обычными ценами для Ташкента, из двух списков на том же сайте:', 'Yana {n} ta kundalik mahsulot, Toshkent uchun oddiy narxlari bilan, o‘sha saytdagi ikki ro‘yxatdan:'],
    'mt.phT': ['Photos', 'Фотографии', 'Rasmlar'],
    'mt.ph1': ['Goods of Korzinka, Makro and Baraka Market are shown with the photos the chains publish; they load from the chains’ own sites.', 'Товары Korzinka, Makro и Baraka Market показаны на фото самих сетей: они загружаются с сайтов этих сетей.', 'Korzinka, Makro va Baraka Market mahsulotlari tarmoqlarning o‘z rasmlari bilan ko‘rsatiladi: ular shu tarmoqlar saytlaridan yuklanadi.'],
    'mt.ph2': ['For {n} more goods NARX uses open photos from {a}. People take them for everyone, and NARX finds them by the barcode or by the exact name. We cut the background away and even out the light a little. The licence is {l}, and the pictures made from them have the same one. If the photo shows another pack size, the product page says so. The pack in the shop may look newer.', 'Ещё для {n} товаров NARX берёт открытые фото из баз {a}. Их снимают люди для всех, а NARX находит их по штрихкоду или по точному названию. Мы убираем фон и немного выравниваем свет. Лицензия {l}, и у обработанных снимков она та же. Если на фото упаковка другого размера, это написано на странице товара. Упаковка в магазине может быть новее.', 'Yana {n} ta mahsulot uchun NARX {a} bazalaridagi ochiq rasmlardan foydalanadi. Ularni odamlar hamma uchun suratga oladi, NARX esa shtrix-kod yoki aniq nom bo‘yicha topadi. Biz fonni olib tashlaymiz va yorug‘likni biroz tekislaymiz. Litsenziya: {l}, qayta ishlangan rasmlarda ham shu litsenziya. Rasmda boshqa o‘lchamdagi qadoq bo‘lsa, bu mahsulot sahifasida yozilgan. Do‘kondagi qadoq yangiroq ko‘rinishi mumkin.'],
    'mt.ph4': ['Fruit and vegetables sold by weight ({n}) have example photos from {a}. The author and the licence are named on the product page.', 'У фруктов и овощей на вес ({n}) стоят фото для примера из {a}. Автор и лицензия указаны на странице товара.', 'Tortib sotiladigan meva va sabzavotlarda ({n}) {a} saytidan olingan namuna rasmlar turibdi. Muallif va litsenziya mahsulot sahifasida ko‘rsatilgan.'],
    'mt.ph3': ['Where there is no such photo, NARX draws the kind of pack. A drawing is always marked as a drawing on the product page.', 'Где такого фото нет, NARX рисует похожую упаковку. На странице товара рисунок всегда подписан как рисунок.', 'Bunday rasm bo‘lmagan joyda NARX shunga o‘xshash qadoqni chizadi. Mahsulot sahifasida chizilgan rasm har doim shunday deb belgilanadi.'],
    'ch.kz-day': ['Everyday prices · Tashkent', 'Цены на каждый день · Ташкент', 'Kundalik narxlar · Toshkent'],
    'sz.case_pack': ['the count in the chain’s title is the shipping case, the price is for one pack', 'число в названии сети — это транспортная коробка, цена указана за одну упаковку', 'tarmoq nomidagi son — transport qutisi, narx bitta qadoq uchun'],
    'rd.drawn': ['Drawing by NARX, not a photo of the pack', 'Рисунок NARX, не фото упаковки', 'NARX rasmi, qadoq fotosurati emas'],
    'rd.akaT': ['How the chains call it', 'Как товар называется в сетях', 'Tarmoqlarda qanday nomlangan'],
    'pp.onShelf': ['Prices now', 'Цены сейчас', 'Hozirgi narxlar'], 'pp.cheaperBy': ['{r} is cheaper by {d}', 'В {r} дешевле на {d}', '{r}’da {d} arzon'], 'pp.onlyOne': ['Only {r} publishes a price for this product', 'Цену на этот товар публикует только {r}', 'Bu mahsulot narxini faqat {r} e’lon qiladi'],
    'pp.details': ['Terms and sources', 'Условия и источники', 'Shartlar va manbalar'], 'pp.about': ['About the product', 'О товаре', 'Mahsulot haqida'], 'pp.similar': ['Similar products, cheapest first', 'Похожие товары, сначала дешёвые', 'O‘xshash mahsulotlar, avval arzonlari'],
    'search.q.cheese': ['cheese', 'сыр', 'pishloq'], 'search.q.tea': ['tea', 'чай', 'choy'], 'search.q.coffee': ['coffee', 'кофе', 'qahva'], 'search.q.pasta': ['pasta', 'макароны', 'makaron'], 'search.q.buckwheat': ['buckwheat', 'гречка', 'grechka'], 'search.q.chocolate': ['chocolate', 'шоколад', 'shokolad'], 'search.q.nappies': ['nappies', 'подгузники', 'tagliklar'], 'search.q.juice': ['juice', 'сок', 'sharbat'],
    'nav.aisles': ['Aisles', 'Отделы', 'Bo‘limlar'], 'hdr.map': ['Stores on the map', 'Магазины на карте', 'Do‘konlar xaritada'], 'h.checked': ['Prices checked on {d}', 'Цены проверены {d}', 'Narxlar {d} tekshirilgan'],
    'nav.aisle1': ['Aisle', 'Отдел', 'Bo‘lim'],
    'an.h1': ['The same product usually costs {p}% more in one chain than in another', 'Один и тот же товар в одной сети обычно на {p}% дороже, чем в другой', 'Ayni bir mahsulot bir tarmoqda odatda boshqasidan {p}% qimmat'],
    'an.sub': ['We compared the {n} products that several chains sell at once. Prices checked on {d}.', 'Сравнили товары, которые продают сразу несколько сетей: их {n}. Цены проверены {d}.', 'Bir nechta tarmoqda sotiladigan {n} ta mahsulotni solishtirdik. Narxlar {d} tekshirilgan.'], 'an.seeAll': ['See them all', 'Посмотреть все', 'Hammasini ko‘rish'],
    'an.winT': ['Who is cheaper on the same products', 'Кто дешевле на одинаковых товарах', 'Bir xil mahsulotlarda kim arzon'], 'an.winD': ['How often a chain has the lowest price among its products that other chains also sell.', 'Как часто у сети самая низкая цена среди тех её товаров, которые есть и в других сетях.', 'Boshqa tarmoqlarda ham bor mahsulotlari orasida tarmoq qanchalik tez-tez eng past narxni beradi.'], 'an.winV': ['{a} of {b}', '{a} из {b}', '{b} tadan {a}'],
    'an.pairT': ['Chains in pairs', 'Сети попарно', 'Tarmoqlar juft-juft'], 'an.pair': ['Chains', 'Сети', 'Tarmoqlar'], 'an.same': ['Same products', 'Общих товаров', 'Umumiy mahsulot'], 'an.med': ['Usual difference', 'Обычная разница', 'Odatdagi farq'],
    'an.cheaper': ['{r} is {p}% cheaper', 'в {r} на {p}% дешевле', '{r} {p}% arzon'], 'an.equal': ['about the same', 'почти одинаково', 'deyarli bir xil'],
    'an.caveat': ['Korzinka, Makro and Baraka Market publish promotional prices, while most Magnit prices are regular. So this compares the prices published today, not how expensive a chain is overall.', 'Korzinka, Makro и Baraka Market публикуют акционные цены, а у Magnit большинство цен обычные. Поэтому здесь сравниваются опубликованные сегодня цены, а не общий уровень цен в сети.', 'Korzinka, Makro va Baraka Market aksiya narxlarini e’lon qiladi, Magnit narxlarining ko‘pi esa oddiy. Shuning uchun bu yerda bugun e’lon qilingan narxlar solishtiriladi, tarmoqning umumiy narx darajasi emas.'],
    'an.guideT': ['What a kilo and a litre cost', 'Сколько стоит килограмм и литр', 'Bir kilogramm va bir litr qancha turadi'], 'an.guideD': ['From the cheapest to the dearest product of each kind in the four chains, in UZS. The usual price is the middle one: half of the products cost less, half cost more.', 'От самого дешёвого до самого дорогого товара каждого вида в четырёх сетях, в сумах. Обычная цена — та, что посередине: половина товаров дешевле, половина дороже.', 'To‘rt tarmoqdagi har bir tur bo‘yicha eng arzonidan eng qimmatigacha, so‘mda. Odatdagi narx — o‘rtadagisi: mahsulotlarning yarmi arzonroq, yarmi qimmatroq.'],
    'an.low': ['Cheapest', 'Дешевле всего', 'Eng arzon'], 'an.typ': ['Usual', 'Обычно', 'Odatda'], 'an.high': ['Dearest', 'Дороже всего', 'Eng qimmat'], 'an.n': ['Products', 'Товаров', 'Mahsulot'],
    'an.depthT': ['How big the discounts are', 'Какие скидки дают сети', 'Tarmoqlar qanday chegirma beradi'], 'an.depthD': ['Number of offers by size of discount. Counted only where the chain published both prices.', 'Число предложений по размеру скидки. Считаем только там, где сеть опубликовала обе цены.', 'Chegirma hajmi bo‘yicha takliflar soni. Faqat tarmoq ikkala narxni e’lon qilganda hisoblanadi.'], 'an.depthMed': ['Half of these discounts are {p}% or more.', 'Половина этих скидок — {p}% и больше.', 'Bu chegirmalarning yarmi {p}% va undan ko‘p.'], 'an.offers': ['{n} offers', 'предложений: {n}', '{n} ta taklif'],
    'an.endT': ['When the offers end', 'Когда закончатся акции', 'Aksiyalar qachon tugaydi'], 'an.endD': ['Number of current offers by their last day. Baraka Market does not publish dates.', 'Число действующих предложений по последнему дню. Baraka Market дат не публикует.', 'Joriy takliflar soni oxirgi kuni bo‘yicha. Baraka Market sanalarni e’lon qilmaydi.'], 'an.today': ['today', 'сегодня', 'bugun'], 'an.left': ['{n} left', 'осталось {n}', '{n} qoldi'],
    'an.catT': ['Discounts by aisle', 'Скидки по отделам', 'Bo‘limlar bo‘yicha chegirmalar'], 'an.catD': ['The usual discount in each chain. The small number shows how many offers it is based on.', 'Обычная скидка в каждой сети. Маленькая цифра показывает, по скольким предложениям она посчитана.', 'Har bir tarmoqdagi odatdagi chegirma. Kichik raqam nechta taklif bo‘yicha hisoblanganini ko‘rsatadi.'], 'an.allRows': ['Show all {n} aisles', 'Показать все отделы: {n}', 'Barcha {n} ta bo‘lim'],
    'rep.dReal': ['A summary of the prices collected during a month: averages, lowest and highest prices, and the spread by aisle. It can be saved as a table or as a page.', 'Сводка цен, собранных за месяц: средние, самые низкие и самые высокие цены, разброс по отделам. Её можно сохранить таблицей или страницей.', 'Bir oy davomida yig‘ilgan narxlar xulosasi: o‘rtacha, eng past va eng yuqori narxlar, bo‘limlar bo‘yicha farq. Uni jadval yoki sahifa sifatida saqlash mumkin.'],
    'bk.haveN': ['{a} of {b} products', '{a} из {b} товаров', '{b} tadan {a} ta mahsulot'], 'bk.partial': ['not all products', 'не все товары', 'hamma mahsulot emas'], 'bk.missing': ['Not listed', 'Нет цены', 'Narxi yo‘q'],
    'cmp.where': ['Prices by chain', 'Цены в сетях', 'Tarmoqlardagi narxlar'],
    'pl.noNow': ['and {n} without a current price', 'и ещё {n} без текущей цены', 'va yana {n} tasi hozirgi narxsiz'],
    'cp.near': ['No exact match. Showing results for “{q}”.', 'Точного совпадения нет. Показываем по запросу «{q}».', 'Aniq moslik yo‘q. «{q}» bo‘yicha natijalar.'],
    'h.subS': ['{n} products. Every price has its source and date.', '{n} товаров, у каждой цены есть источник и дата.', '{n} ta mahsulot, har bir narxning manbasi va sanasi bor.'],
    'loc.priceNoteTc': ['NARX shows the prices of this very shop, from the Magnit website.', 'NARX показывает цены именно этого магазина — с сайта Magnit.', 'NARX aynan shu do‘kon narxlarini ko‘rsatadi — Magnit saytidan.'],
    'loc.priceNoteMg': ['NARX shows the prices of the Magnit Tashkent City shop. In this shop they may differ.', 'NARX показывает цены магазина Magnit Tashkent City. В этом магазине они могут отличаться.', 'NARX Magnit Tashkent City do‘koni narxlarini ko‘rsatadi. Bu do‘konda ular farq qilishi mumkin.'],
    'vt.diff': ['{a} is {d} UZS cheaper than {b}', 'В {a} на {d} сум дешевле, чем в {b}', '{a}’da {b}’dagidan {d} so‘m arzon'],
    'vt.role': ['carousel', 'карусель', 'karusel'],
    'vt.prev': ['Previous product', 'Предыдущий товар', 'Oldingi mahsulot'],
    'vt.next': ['Next product', 'Следующий товар', 'Keyingi mahsulot'],
    'vt.pause': ['Stop the slideshow', 'Остановить показ', 'Namoyishni to‘xtatish'],
    'vt.play': ['Continue the slideshow', 'Продолжить показ', 'Namoyishni davom ettirish'],
    'vt.of': ['{i} of {n}', '{i} из {n}', '{n} tadan {i}'],
    'vt.add': ['Add to basket', 'В корзину', 'Savatga'],
    'rc.title': ['One list, two receipts', 'Один список, два чека', 'Bitta ro‘yxat, ikkita chek'],
    'rc.sub': ['We took the products that both chains sell and added up their prices.', 'Взяли товары, которые продают обе сети, и сложили их цены.', 'Ikkala tarmoq sotadigan mahsulotlarni olib, narxlarini qo‘shdik.'],
    'rc.pick': ['Which chains to compare', 'Какие сети сравнить', 'Qaysi tarmoqlarni solishtirish'],
    'rc.diff': ['UZS difference for {n}', 'сум разницы за {n}', 'so‘m farq, {n} uchun'],
    'rc.wins': ['{x} of {n} are cheaper at {a}', '{x} из {n} дешевле в {a}', '{n} tadan {x} tasi {a}’da arzon'],
    'rc.more': ['and {n} more', 'и ещё {n}', 'va yana {n}'],
    'rc.total': ['Total for {n}', 'Итого за {n}', 'Jami {n}'],
    'rc.calc': ['Calculated by NARX, not a till receipt', 'Расчёт NARX, не кассовый чек', 'NARX hisobi, kassa cheki emas'],
    'rc.other': ['Other products', 'Другие товары', 'Boshqa mahsulotlar'],
    'rc.all': ['See all {n}', 'Посмотреть все {n}', 'Hammasini ko‘rish: {n}'],
    'dl.upTo': ['Discounts up to {p}', 'Скидки до {p}', '{p} gacha chegirma'],
    'bt.title': ['What else NARX does', 'Что ещё умеет NARX', 'NARX yana nima qila oladi'],
    'bt.sub': ['The map of shops, an assistant that knows the prices, and a bot in Telegram.', 'Карта магазинов, помощник, который знает цены, и бот в Telegram.', 'Do‘konlar xaritasi, narxlarni biladigan yordamchi va Telegram-bot.'],
    'bt.q': ['Where is {p} cheaper?', 'Где дешевле {p}?', '{p} qayerda arzon?'],
    'bt.a': ['The lowest price now is at {r}', 'Сейчас дешевле всего в {r}', 'Hozir eng arzoni {r}’da'],
    'bt.tgD': ['Send the bot the name of a product and it replies with the prices.', 'Напишите боту название товара, и он ответит ценами.', 'Botga mahsulot nomini yozing, u narxlar bilan javob beradi.'],
    'bt.gap': ['That is how much more the same product usually costs in the dearest chain', 'Настолько дороже обычно стоит тот же товар в самой дорогой сети', 'Ayni shu mahsulot eng qimmat tarmoqda odatda shuncha qimmat turadi'],
    'kl.title': ['{k}: price per {u}', '{k}: цена за {u}', '{k}: {u} narxi'],
    'kl.below': ['{a} of {n} are cheaper than this', '{a} из {n} дешевле этого', '{n} tadan {a} tasi bundan arzon'],
    'kl.best': ['The lowest of {n} prices', 'Самая низкая цена из {n}', '{n} ta narx ichida eng pasti'],
    'kl.this': ['this product', 'этот товар', 'shu mahsulot'],
    'kl.out': ['{n} dearer →', 'ещё {n} дороже →', 'yana {n} ta qimmat →'],
    'kl.kg': ['kilo', 'килограмм', 'bir kilogramm'],
    'kl.l': ['litre', 'литр', 'bir litr'],
    'kl.pc': ['piece', 'штуку', 'bir dona'],
    'pp.usual': ['usual price', 'обычная цена', 'odatdagi narx'],
    'pp.saves': ['{d} UZS less than the usual price', 'На {d} сум дешевле обычной цены', 'Odatdagi narxdan {d} so‘m arzon'],
    'ab2.tag': ['“price” in Uzbek', 'по-узбекски «цена»', 'to‘rt supermarket tarmog‘idan'],
    'ab2.strip': ['with a source and a date', 'с источником и датой', 'manbasi va sanasi bilan'],
    'ab2.start': ['Compare prices', 'Сравнить цены', 'Narxlarni solishtirish'],
    'ab2.shelf': ['On the shelf', 'На полке', 'Peshtaxtada'],
    'ab2.per': ['Per {u}', 'За {u}', '{u} uchun'],
    'ab2.trap': ['The small pack is cheaper on the shelf, but each {u} in it costs {g}% more.', 'Маленькая упаковка на полке дешевле, но {u} в ней дороже на {g}%.', 'Kichik qadoq peshtaxtada arzonroq, lekin undagi {u} {g}% qimmatroq.'],
    'ab2.kg': ['kilo', 'килограмм', 'bir kilogramm'],
    'ab2.l': ['litre', 'литр', 'bir litr'],
    'ab2.pc': ['piece', 'штука', 'bir dona'],
    'ab2.next': ['Another example', 'Другой пример', 'Boshqa misol'],
    'ab2.a1': ['{n} with a price', '{n} с ценой', 'Narxi bor: {n}'],
    'ab2.a2': ['{n} sold by several chains', '{n} сразу в нескольких сетях', 'Bir nechta tarmoqda bor: {n}'],
    'ab2.a3': ['Adds up your list in every chain', 'Посчитает список в каждой сети', 'Ro‘yxatni har bir tarmoqda hisoblaydi'],
    'ab2.a4': ['The same product usually differs by {p}%', 'Один и тот же товар обычно отличается на {p}%', 'Bir xil mahsulot odatda {p}% farq qiladi'],
    'ab2.a5': ['Planned: a history will appear as prices build up', 'В планах: история появится, когда накопятся цены', 'Rejada: narxlar to‘plangach, tarix paydo bo‘ladi'],
    'ab2.trust': ['Ten rules for every price on NARX.', 'Десять правил для каждой цены в NARX.', 'NARXdagi har bir narx uchun o‘nta qoida.'],
    'ab2.report': ['Report a wrong price', 'Сообщить о неверной цене', 'Noto‘g‘ri narx haqida xabar berish'],
    'bz3.try': ['Try it: your price next to the chains', 'Попробуйте: ваша цена рядом с сетями', 'Sinab ko‘ring: narxingiz tarmoqlar yonida'],
    'bz3.you': ['Your shop', 'Ваш магазин', 'Sizning do‘koningiz'],
    'bz3.price': ['Your price', 'Ваша цена', 'Sizning narxingiz'],
    'bz3.pick': ['Product', 'Товар', 'Mahsulot'],
    'bz3.low': ['You are the cheapest: {d} UZS below {a}.', 'Вы дешевле всех: на {d} сум ниже, чем в {a}.', 'Eng arzoni sizda: {a}’dagidan {d} so‘m past.'],
    'bz3.high': ['You are the dearest: {a} is {d} UZS cheaper.', 'Вы дороже всех: в {a} этот товар дешевле на {d} сум.', 'Eng qimmati sizda: {a}’da {d} so‘m arzon.'],
    'bz3.mid': ['You are between {a} and {b}, {d} UZS above the lowest price.', 'Вы между {a} и {b}: до самой низкой цены {d} сум.', 'Siz {a} va {b} orasidasiz: eng past narxgacha {d} so‘m.'],
    'bz3.same': ['The same price as {a}. The lowest is {d} UZS less.', 'Цена как в {a}. Самая низкая меньше на {d} сум.', 'Narx {a}’dagidek. Eng pasti {d} so‘m arzonroq.'],
    'bz3.sameLow': ['The lowest price, the same as {a}.', 'Самая низкая цена, как и в {a}.', 'Eng past narx, {a}’dagidek.'],
    'bz3.note': ['Real prices of the chains, checked on {d}. Your price stays on this page and is not sent anywhere.', 'Цены сетей настоящие, проверены {d}. Ваша цена остаётся на этой странице и никуда не отправляется.', 'Tarmoqlar narxlari haqiqiy, {d} tekshirilgan. Sizning narxingiz shu sahifada qoladi va hech qayerga yuborilmaydi.'],
    'bz3.now': ['On NARX now', 'Сейчас в NARX', 'Hozir NARXda'],
    'bz3.hint': ['Drag the white dot: it is your price.', 'Двигайте белую точку: это ваша цена.', 'Oq nuqtani suring: bu sizning narxingiz.'],
    'bk2.quick': ['Add everyday goods with one tap', 'Добавьте повседневное одним касанием', 'Kundalik mahsulotlarni bir bosishda qo‘shing'],
    'bk2.trip': ['Travel and time: {t} UZS and {m} min per extra stop', 'Дорога и время: {t} сум и {m} мин за каждую лишнюю остановку', 'Yo‘l va vaqt: har bir qo‘shimcha to‘xtash uchun {t} so‘m va {m} daqiqa'],
    'stx2.up': ['Rose the most: {x}', 'Сильнее всего подорожали: {x}', 'Eng ko‘p qimmatlashgan: {x}'],
    'stx2.down': ['Fell the most: {x}', 'Сильнее всего подешевели: {x}', 'Eng ko‘p arzonlashgan: {x}'],
    'mt2.nav': ['On this page', 'На этой странице', 'Shu sahifada'],
    'of.noCard': ['None of these sources states a loyalty-card condition.', 'Ни один из источников не указывает условий по карте лояльности.', 'Bu manbalarning birortasi sodiqlik kartasi shartini ko‘rsatmagan.'],
    'search.all': ['All results for “{q}”', 'Все результаты по «{q}»', '«{q}» bo‘yicha barcha natijalar'],
    'nav.where': ['Where it’s cheaper', 'Где дешевле', 'Qayerda arzon'], 'pl.four': ['Prices of {n} products from Korzinka, Makro, Baraka Market and Magnit.', 'Цены Korzinka, Makro, Baraka Market и Magnit. Товаров: {n}.', 'Korzinka, Makro, Baraka Market va Magnit narxlari. {n} ta mahsulot.'],
    'ct.title': ['Aisles', 'Отделы', 'Bo‘limlar'], 'pl.all': ['All products', 'Все товары', 'Barcha mahsulotlar'], 'pl.qIn': ['Search in “{c}”', 'Поиск в отделе «{c}»', '«{c}» bo‘limida qidirish'], 'pl.kinds': ['Kind of product', 'Вид товара', 'Mahsulot turi'], 'pl.chains': ['Chains and offers', 'Сети и акции', 'Tarmoqlar va aksiyalar'],
    'pl.soon': ['Starting soon', 'Скоро начнутся', 'Tez orada boshlanadi'], 'pl.byUnit': ['The cheapest per kilo, litre or piece come first.', 'Сначала самые дешёвые за килограмм, литр или штуку.', 'Avval kilogramm, litr yoki dona bo‘yicha eng arzonlari.'], 'pl.reset': ['Reset', 'Сбросить', 'Tozalash'], 'pl.none': ['Nothing matches these filters', 'По этим фильтрам ничего нет', 'Bu filtrlar bo‘yicha hech narsa yo‘q'], 'pl.noneD': ['Remove a filter or look for one of these.', 'Уберите фильтр или поищите что-нибудь из этого.', 'Filtrni olib tashlang yoki quyidagilardan birini qidiring.'],
    'search.ph': ['Milk, tea, nappies…', 'Молоко, чай, подгузники…', 'Sut, choy, tagliklar…'], 'cp.tryHint': ['Try a simpler word or a brand: “milk”, “Makfa”.', 'Попробуйте слово попроще или бренд: «молоко», «Makfa».', 'Oddiyroq so‘z yoki brendni yozing: «sut», «Makfa».'],
    'pl.inTwo': ['In 2+ chains', 'В 2+ сетях', '2+ tarmoqda'], 'pl.onSale': ['On sale', 'Со скидкой', 'Chegirmada'], 'so.gap': ['Biggest difference', 'Самая большая разница', 'Eng katta farq'], 'so.best': ['Best value', 'По выгоде', 'Foydaliroq'], 'so.price': ['Lowest price', 'Дешевле', 'Arzonroq'], 'so.unit': ['Lowest price per kilo or litre', 'Дешевле за кг, л, шт.', 'Kg, l, dona bo‘yicha arzon'], 'so.name': ['By name', 'По названию', 'Nomi bo‘yicha'],
    'nav.categories': ['Aisles', 'Отделы', 'Bo‘limlar'], 'pp.cmp': ['Compare', 'Сравнить', 'Solishtirish'], 'pp.ask': ['Ask NARX', 'Спросить', 'So‘rash'], 'pr.regular': ['Regular price', 'Обычная цена', 'Oddiy narx']
  });
  // product kinds that appeared with the Magnit catalogue: [Russian, Uzbek]
  Object.assign(L.TY, {
    'veg-spread': ['Овощная икра', 'Sabzavot ikrasi'], 'sour-drink': ['Кисломолочные напитки', 'Sut-qatiqli ichimliklar'], seaweed: ['Морская капуста', 'Dengiz karami'], 'iced-tea': ['Холодный чай', 'Sovuq choy'], 'plant-milk': ['Растительное молоко', 'O‘simlik suti'],
    milkshake: ['Молочные коктейли', 'Sutli kokteyllar'], 'iced-coffee': ['Холодный кофе', 'Sovuq qahva'], mushrooms: ['Грибы', 'Qo‘ziqorinlar'], jam: ['Варенье и джем', 'Murabbo va jem'], honey: ['Мёд', 'Asal'], 'stewed-meat': ['Тушёнка', 'Dimlangan go‘sht konservasi'], pate: ['Паштет', 'Pashtet'],
    noodles: ['Лапша', 'Lag‘mon va ugra'], cakes: ['Торты и пирожные', 'Tort va pirojniylar'], bread: ['Хлеб', 'Non'], nuts: ['Орехи, семечки и сухофрукты', 'Yong‘oq, pista va quruq mevalar'], kurt: ['Курт', 'Qurt'], popcorn: ['Снеки', 'Sneklar'], candies: ['Конфеты и леденцы', 'Konfet va obakilar'],
    'nut-spread': ['Ореховая и шоколадная паста', 'Yong‘oqli va shokoladli pasta'], spices: ['Специи', 'Ziravorlar'], baking: ['Для выпечки', 'Pishiriq uchun'], sweetener: ['Подсластители', 'Shirinlashtirgichlar'], sugar: ['Сахар', 'Shakar'], salt: ['Соль', 'Tuz'], vinegar: ['Уксус', 'Sirka'], chicory: ['Цикорий', 'Sachratqi'],
    shaving: ['Для бритья', 'Soqol olish uchun'], cotton: ['Ватные диски и палочки', 'Paxta disk va tayoqchalar'], tampons: ['Тампоны', 'Tamponlar'], 'hair-dye': ['Краска для волос', 'Soch bo‘yog‘i'], 'hair-care': ['Уход за волосами', 'Soch parvarishi'], 'deo-spray': ['Дезодоранты', 'Dezodorantlar'], 'shower-gel': ['Гели для душа', 'Dush gellari'],
    cream: ['Сливки', 'Qaymoq'], 'stain-remover': ['Пятновыводители', 'Dog‘ ketkazgichlar'], dishwasher: ['Для посудомоечных машин', 'Idish yuvish mashinasi uchun'], 'air-freshener': ['Освежители воздуха', 'Havo xushbo‘ylagichlar'], 'cat-food': ['Корм для животных', 'Hayvonlar ozuqasi'], 'pet-food': ['Корм для животных', 'Hayvonlar ozuqasi'],
    dairy: ['Сметана и творог', 'Smetana va tvorog'], mouthwash: ['Ополаскиватели для рта', 'Og‘iz chayqagichlar'], margarine: ['Маргарин и спред', 'Margarin va spred'], butter: ['Сливочное масло', 'Sariyog‘'], 'frozen-veg': ['Замороженные овощи', 'Muzlatilgan sabzavotlar'], 'soft-drink': ['Лимонады и напитки', 'Limonad va ichimliklar'],
    cocoa: ['Какао', 'Kakao'], ready: ['Готовая еда', 'Tayyor taomlar'], deodorant: ['Дезодоранты', 'Dezodorantlar'], bags: ['Пакеты', 'Paketlar'], seasoning: ['Приправы', 'Ziravor aralashmalari'], pastry: ['Круассаны и кексы', 'Kruassan va kekslar'],
    kvass: ['Квас', 'Kvas'], energy: ['Энергетики', 'Energetik ichimliklar'], cola: ['Кола', 'Kola'], 'corn-oil': ['Кукурузное масло', 'Makkajo‘xori yog‘i'], 'other-oil': ['Другие масла', 'Boshqa yog‘lar'], groats: ['Крупы и бобовые', 'Yormalar va dukkaklilar'], 'skin-care': ['Уход за кожей', 'Teri parvarishi']
  });
  // narxuz.org has no accounts at all: its texts do not mention the claude.ai copy
  if (typeof location !== 'undefined' && !/claude/.test(location.hostname)) Object.assign(L.T, {
    'acc2.lead': ['NARX has no sign-in of its own yet. Everything on this page is stored only in this browser.', 'Собственного входа у NARX пока нет. Всё на этой странице хранится только в этом браузере.', 'NARXning o‘z kirish tizimi hali yo‘q. Bu sahifadagi hamma narsa faqat shu brauzerda saqlanadi.'],
    'sync.offD': ['Shopping lists are kept only in this browser. NARX does not have its own login yet, so they do not move to your other devices.', 'Списки покупок хранятся только в этом браузере. Собственного входа у NARX пока нет, поэтому на другие устройства они не переносятся.', 'Xarid ro‘yxatlari faqat shu brauzerda saqlanadi. NARXning o‘z kirish tizimi hali yo‘q, shuning uchun ular boshqa qurilmalarga o‘tmaydi.']
  });
})();
/* names of catalogue sections that Makro publishes in Russian only: Russian name → [English, Uzbek] */
window.NARX_SEC_NAMES = {"Для любимых детей":["For the little ones you love","Sevimli bolajonlar uchun"],"Все для готовки":["Everything for cooking","Pazandalik uchun hammasi"],"Все для чаепития":["Everything for tea time","Choy dasturxoni uchun hammasi"],"Средства личной гигиены для всех":["Personal hygiene for everyone","Hamma uchun shaxsiy gigiyena vositalari"],"Для ухода за собой":["Personal care","O‘zingizni parvarish qilish uchun"],"Быстрый перекус":["Quick snacks","Yengil tamaddi"],"Чистота в доме":["A clean home","Uyda tozalik"],"Топ-10 товаров":["Top 10 products","Top-10 mahsulot"],"Любителям мяса":["For meat lovers","Go‘sht ishqibozlari uchun"],"Натуральные молочные продукты":["Natural dairy products","Tabiiy sut mahsulotlari"],"Для вашего здоровья":["For your health","Sog‘lig‘ingiz uchun"],"Освежающие напитки":["Refreshing drinks","Tetiklantiruvchi ichimliklar"]};

;
/* js/data.js */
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

;
/* js/art.js */
/* NARX product illustrations — original flat vector art, 100×100 box, objects stand on y≈95.
   Used for product cards, product pages, search suggestions and the basket intro. */
(function () {
  'use strict';
  const sh = (rx) => '<ellipse cx="50" cy="96" rx="' + (rx || 30) + '" ry="3" fill="#000" opacity=".1"/>';
  const hl = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + Math.min(w, h) / 2 + '" fill="#fff" opacity=".45"/>';
  const A = {
    carton(c) {
      return sh(24) + '<path d="M62 34 74 27v61l-12 6z" fill="#D9DBD3"/><path d="M62 34 46 21l12-7 16 13z" fill="#ECEDE7"/><rect x="40" y="13" width="13" height="5" rx="1" fill="#E3E4DD"/>' +
        '<path d="M30 34 46 21l16 13z" fill="#F4F5F0"/><rect x="30" y="34" width="32" height="60" fill="#FBFBF8"/>' +
        '<rect x="30" y="55" width="32" height="25" fill="' + c.a + '"/><path d="M62 55l12-6v24l-12 7z" fill="' + c.a + '" opacity=".75"/>' +
        '<circle cx="46" cy="67.5" r="7" fill="#fff" opacity=".95"/><path d="M46 62.5c2.7 3.4 4 5.4 4 6.9a4 4 0 0 1-8 0c0-1.5 1.3-3.5 4-6.9z" fill="' + c.a + '"/>' + hl(33, 38, 3, 14);
    },
    bottle(c) {
      return sh(20) + '<rect x="43" y="6" width="14" height="9" rx="2.5" fill="' + (c.cap || '#1F5C43') + '"/><rect x="45" y="15" width="10" height="8" fill="' + c.l + '" opacity=".85"/>' +
        '<path d="M36 36c0-8 5-12 9-13h10c4 1 9 5 9 13v53a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z" fill="' + c.l + '"/>' +
        '<rect x="36" y="52" width="28" height="22" fill="' + (c.lab || '#fff') + '"/><circle cx="50" cy="63" r="6" fill="' + c.a + '"/>' + (c.dot ? '<circle cx="50" cy="63" r="2.4" fill="#5A3A12"/>' : '') + hl(40, 30, 4, 18) + hl(40, 78, 4, 10);
    },
    bag(c) {
      return sh(28) + '<path d="M29 31h42l4 58a6 6 0 0 1-6 6H31a6 6 0 0 1-6-6z" fill="' + c.b + '"/><path d="M29 31l4-14h34l4 14z" fill="' + c.t + '"/>' +
        '<path d="M33 17h34" stroke="#00000022" stroke-width="2"/><rect x="33" y="50" width="34" height="28" rx="5" fill="' + c.a + '"/>' +
        '<g fill="' + (c.g || '#fff') + '"><ellipse cx="44" cy="62" rx="2.2" ry="4" transform="rotate(-25 44 62)"/><ellipse cx="50" cy="60" rx="2.2" ry="4"/><ellipse cx="56" cy="62" rx="2.2" ry="4" transform="rotate(25 56 62)"/><ellipse cx="50" cy="69" rx="2.2" ry="4"/></g>' + hl(31, 36, 3.5, 40);
    },
    eggs() {
      return sh(36) + '<ellipse cx="31" cy="55" rx="11" ry="14" fill="#F1DFBE"/><ellipse cx="50" cy="50" rx="11.5" ry="15" fill="#F6E8CC"/><ellipse cx="69" cy="55" rx="11" ry="14" fill="#EED9B4"/>' +
        hl(25, 46, 3.5, 9) + hl(44, 40, 3.5, 10) + hl(63, 46, 3.5, 9) +
        '<path d="M12 62h76l-7 30a4 4 0 0 1-4 3H23a4 4 0 0 1-4-3z" fill="#C9C2B2"/><path d="M12 62h76v7H12z" fill="#D9D3C5"/><g fill="#B8B09E"><circle cx="31" cy="80" r="4"/><circle cx="50" cy="80" r="4"/><circle cx="69" cy="80" r="4"/></g>';
    },
    non() {
      return sh(40) + '<ellipse cx="50" cy="72" rx="42" ry="22" fill="#B9762C"/><ellipse cx="50" cy="69" rx="42" ry="21" fill="#D99A43"/><ellipse cx="50" cy="69" rx="22" ry="10.5" fill="#EBC07A"/>' +
        '<g fill="#B9762C" opacity=".8"><circle cx="44" cy="67" r="1.4"/><circle cx="50" cy="65" r="1.4"/><circle cx="56" cy="67" r="1.4"/><circle cx="47" cy="72" r="1.4"/><circle cx="53" cy="72" r="1.4"/></g>' +
        '<path d="M14 64c6-8 20-12 36-12" stroke="#fff" stroke-width="2.5" opacity=".35" fill="none" stroke-linecap="round"/>';
    },
    loaf() {
      return sh(36) + '<path d="M14 80c0-22 16-38 36-38s36 16 36 38v8a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="#C9853A"/><path d="M18 78c0-18 14-32 32-32s32 14 32 32" fill="#DDA052"/>' +
        '<path d="M34 54l6 10M48 49l2 12M62 52l-3 11" stroke="#9E5F22" stroke-width="3" stroke-linecap="round"/>';
    },
    apple(c) {
      c = c || {};
      return sh(24) + '<path d="M50 38c-6-5-24-5-26 14-2 16 10 33 19 33 3 0 5-2 7-2s4 2 7 2c9 0 21-17 19-33-2-19-20-19-26-14z" fill="' + (c.b || '#D9443A') + '"/>' +
        '<path d="M50 38c-1-6 1-11 4-14" stroke="#6B4A2A" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M54 30c4-7 12-8 16-5-4 6-11 8-16 5z" fill="#4E9A3C"/>' + hl(32, 48, 5, 14);
    },
    tomato() {
      return sh(28) + '<ellipse cx="50" cy="64" rx="30" ry="27" fill="#E2483B"/><path d="M50 40l5 5 8-2-4 7 6 4-9 1-6 5-6-5-9-1 6-4-4-7 8 2z" fill="#3F8B3A"/>' + hl(30, 56, 5, 14);
    },
    potato() {
      return sh(30) + '<path d="M20 68c-2-16 12-26 30-26s34 6 32 24-14 26-32 26-28-8-30-24z" fill="#C59A5E"/><g fill="#9E7441"><circle cx="38" cy="58" r="1.8"/><circle cx="60" cy="56" r="1.8"/><circle cx="52" cy="74" r="1.8"/><circle cx="70" cy="70" r="1.6"/></g>' + hl(27, 60, 4, 10);
    },
    onion() {
      return sh(26) + '<path d="M50 32c4 8 28 16 28 36 0 16-12 26-28 26S22 84 22 68c0-20 24-28 28-36z" fill="#D69A3C"/><path d="M50 34c1 14-12 24-12 40s6 20 12 20" stroke="#B07322" stroke-width="2" fill="none"/><path d="M50 34c-1 14 12 24 12 40s-6 20-12 20" stroke="#B07322" stroke-width="2" fill="none"/><path d="M50 32l-3-12h6z" fill="#8FA43D"/>';
    },
    carrot() {
      return sh(18) + '<path d="M38 36h24l-9 56a3 3 0 0 1-6 0z" fill="#EE8A2A"/><path d="M41 48h8M43 60h6M45 72h5" stroke="#C86A16" stroke-width="2" stroke-linecap="round"/><path d="M50 36c-6-10-14-14-18-12 2 6 10 11 18 12zM50 36c0-12 4-20 8-20 1 7-3 15-8 20zM50 36c6-8 14-10 18-8-3 6-10 9-18 8z" fill="#4E9A3C"/>';
    },
    banana() {
      return sh(34) + '<path d="M18 46c6 26 32 40 62 30 4-1 4 4 0 6-32 14-62-4-68-34-1-4 5-6 6-2z" fill="#F2C94C"/><path d="M24 40c8 24 32 36 58 28 4-1 4 4 0 6-28 10-56-4-62-32-1-4 4-5 4-2z" fill="#F7D96B"/><path d="M14 44l2-8 6 4z" fill="#6B5A22"/>';
    },
    beef() {
      return sh(36) + '<path d="M16 60c0-18 22-26 40-24 20 2 30 14 28 28s-18 24-38 24-30-10-30-28z" fill="#F1E3D3"/><path d="M22 60c0-14 18-20 34-18 16 2 24 12 22 22s-14 18-30 18-26-8-26-22z" fill="#B8382E"/><path d="M34 56c8 4 18 2 24 8" stroke="#E7B8A8" stroke-width="3" fill="none" stroke-linecap="round"/>';
    },
    chicken() {
      return sh(34) + '<path d="M16 66c4-16 22-24 40-22 18 2 30 12 28 22-2 12-18 20-36 20s-36-6-32-20z" fill="#F2B7A6"/><path d="M30 60c10 4 26 4 40 0" stroke="#E39A87" stroke-width="2.5" fill="none" stroke-linecap="round"/>' + hl(26, 60, 12, 3);
    },
    fish() {
      return sh(36) + '<path d="M12 64c10-16 30-22 50-14l14-10-4 22 4 22-14-10c-20 8-40 2-50-10z" fill="#8FA9B8"/><path d="M20 64c10 6 28 8 42 2" stroke="#6E8C9C" stroke-width="2" fill="none"/><circle cx="24" cy="60" r="2.6" fill="#24343C"/>';
    },
    box(c) {
      return sh(30) + '<path d="M70 30l8-6v62l-8 8z" fill="' + c.s + '"/><path d="M26 30l8-6h44l-8 6z" fill="' + c.t + '"/><rect x="26" y="30" width="44" height="64" rx="2" fill="' + c.b + '"/>' +
        '<rect x="30" y="50" width="36" height="24" rx="4" fill="' + c.a + '"/>' + (c.leaf ? '<path d="M48 66c-6-2-8-8-6-12 6 0 10 6 6 12z" fill="#4E9A3C"/><path d="M48 66c2-6 8-8 12-6-1 6-7 8-12 6z" fill="#6CB34F"/>' : '<g fill="#fff" opacity=".9"><circle cx="40" cy="62" r="4"/><circle cx="50" cy="58" r="3"/><circle cx="56" cy="66" r="3.4"/></g>') + hl(29, 34, 3, 12);
    },
    jar() {
      return sh(22) + '<rect x="32" y="18" width="36" height="12" rx="3" fill="#2D2016"/><path d="M30 34c0-3 2-5 5-5h30c3 0 5 2 5 5v54a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6z" fill="#6B4226"/><rect x="30" y="48" width="40" height="26" fill="#EFE3CF"/><ellipse cx="50" cy="61" rx="6" ry="8" fill="#6B4226"/><path d="M50 54c-2 4-2 10 0 14" stroke="#EFE3CF" stroke-width="1.6" fill="none"/>' + hl(34, 34, 3, 10);
    },
    pasta() {
      return sh(26) + '<path d="M34 10h32l-2 84H36z" fill="#E9EEF5"/><g stroke="#E8C24A" stroke-width="2.2"><path d="M40 14v76M45 14v76M50 14v76M55 14v76M60 14v76"/></g><rect x="34" y="40" width="32" height="26" fill="#2B5CA8"/><rect x="34" y="40" width="32" height="5" fill="#E8C24A"/>';
    },
    soap() {
      return sh(34) + '<rect x="18" y="66" width="64" height="26" rx="10" fill="#9FD3C7"/><rect x="24" y="44" width="52" height="24" rx="9" fill="#F3C6D0"/><rect x="34" y="51" width="32" height="10" rx="5" fill="#fff" opacity=".55"/>';
    },
    tube() {
      return sh(34) + '<path d="M14 58h58l10 8-10 8H14z" fill="#F5F7FA"/><rect x="82" y="60" width="8" height="12" rx="2" fill="#2B5CA8"/><path d="M14 58h58v16H14z" fill="#fff"/><rect x="26" y="61" width="34" height="10" rx="3" fill="#2B5CA8"/><path d="M14 58l-4 8 4 8z" fill="#D9DDE3"/>';
    },
    rolls() {
      return sh(36) + '<rect x="16" y="44" width="32" height="48" rx="4" fill="#F7F7F4"/><ellipse cx="32" cy="44" rx="16" ry="6" fill="#E6E6E0"/><ellipse cx="32" cy="44" rx="5" ry="2" fill="#BFB9AC"/>' +
        '<rect x="52" y="44" width="32" height="48" rx="4" fill="#FFFFFF"/><ellipse cx="68" cy="44" rx="16" ry="6" fill="#ECECE6"/><ellipse cx="68" cy="44" rx="5" ry="2" fill="#BFB9AC"/><rect x="52" y="62" width="32" height="8" fill="#BFE3D2"/>';
    },
    jug() {
      return sh(26) + '<rect x="40" y="12" width="14" height="9" rx="2" fill="#2B5CA8"/><path d="M30 34c0-8 8-13 12-13h10c8 0 18 6 18 16v52a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6z" fill="#F7F8FA"/><path d="M60 30c8 0 10 6 10 12" stroke="#DADDE3" stroke-width="5" fill="none"/><rect x="34" y="52" width="32" height="22" rx="3" fill="#2B5CA8"/>';
    }
  };
  const MAP = {
    milk: p => A.carton({ a: p.brand === 'Dala' ? '#3D9A5E' : '#4E8FD9' }),
    kefir: () => A.carton({ a: '#3C9C9A' }),
    qatiq: () => A.carton({ a: '#7FA43A' }),
    juice: () => A.carton({ a: '#F29A2E' }),
    eggs: () => A.eggs(),
    rice: p => A.bag(p.variant === 'Lazer' ? { b: '#F3EEE2', t: '#E0D7C2', a: '#2F7D5B' } : { b: '#F1E6CC', t: '#DCCBA4', a: '#C2423A' }),
    buckwheat: () => A.bag({ b: '#E9D7BD', t: '#CDB591', a: '#6B4A2A' }),
    flour: p => A.bag({ b: '#FAF8F2', t: '#E7E2D4', a: p.variant === 'Premium' ? '#C9962F' : '#8E8A7E' }),
    sugar: () => A.bag({ b: '#FFFFFF', t: '#E9E9E4', a: '#3A6FB8' }),
    salt: () => A.bag({ b: '#EEF3F7', t: '#D7E0E8', a: '#5E7C93' }),
    oil: p => A.bottle(p.variant === 'Cottonseed' ? { l: '#E5A42B', a: '#F7F3E8', cap: '#7A4F12' } : { l: '#F4C430', a: '#F2B705', dot: true, cap: '#1F5C43' }),
    water: () => A.bottle({ l: '#BFE3F2', a: '#4BA3D9', cap: '#2B5CA8', lab: '#E6F4FA' }),
    soda: () => A.bottle({ l: '#4A2A1E', a: '#D9443A', cap: '#C2362C' }),
    dish: () => A.bottle({ l: '#9ED36A', a: '#F2D23C', cap: '#3E8E3A' }),
    bleach: () => A.jug(),
    bread: p => p.unit === 'g' ? A.loaf() : A.non(),
    potato: () => A.potato(), onion: () => A.onion(), tomato: () => A.tomato(), carrot: () => A.carrot(),
    apple: () => A.apple({ b: '#E0B12E' }), banana: () => A.banana(),
    beef: () => A.beef(), chicken: () => A.chicken(), fish: () => A.fish(),
    tea: () => A.box({ b: '#2F7D5B', s: '#225E44', t: '#3E9670', a: '#F7F5EF', leaf: true }),
    coffee: () => A.jar(), pasta: () => A.pasta(),
    laundry: () => A.box({ b: '#2B5CA8', s: '#1F4782', t: '#4C7BC4', a: '#F2D23C' }),
    soap: () => A.soap(), toothpaste: () => A.tube(), toilet: () => A.rolls(),
    // families for real catalogue products (neutral, brand-free illustrations)
    yogurt: () => A.carton({ a: '#D96B8F' }), butter: () => A.box({ b: '#F4E3A1', s: '#D9C27A', t: '#FBEFC4', a: '#C9962F' }),
    cheese: () => A.box({ b: '#F6D36B', s: '#D9B44A', t: '#FBE39A', a: '#FFF6D6' }), tin: () => A.jar(), babyjar: () => A.jar(),
    nappy: () => A.box({ b: '#BFDDF3', s: '#93BEDF', t: '#D6EAF8', a: '#FFFFFF' }), pads: () => A.box({ b: '#F3C6D6', s: '#DDA2B8', t: '#F8DCE6', a: '#FFFFFF' }),
    chips: () => A.bag({ b: '#F2C230', t: '#D9A81C', a: '#C2423A' }), biscuit: () => A.box({ b: '#D9A66B', s: '#B8844A', t: '#E8C08F', a: '#F7F0E2' }),
    chocolate: () => A.box({ b: '#5B3A26', s: '#422918', t: '#77503A', a: '#E8D6C2' }), sweets: () => A.bag({ b: '#F3B6C8', t: '#DD93AA', a: '#7A3E9C' }),
    sauce: () => A.bottle({ l: '#C2423A', a: '#F7F3E8', cap: '#8E2A24' }), jar: () => A.jar(), cereal: () => A.box({ b: '#F2B705', s: '#C99404', t: '#F7CE4C', a: '#FFFFFF' }),
    shampoo: () => A.bottle({ l: '#A7D7C5', a: '#FFFFFF', cap: '#2F7D5B' }), sausage: () => A.beef(), icecream: () => A.box({ b: '#F7F3EA', s: '#E0DACB', t: '#FFFFFF', a: '#9C7BC4' }),
    pet: () => A.bag({ b: '#E5A42B', t: '#C98C1C', a: '#FFFFFF' }), vegetable: () => A.potato()
  };
  window.NARX_ART = {
    A,
    svg(p, size, cls) {
      const f = MAP[p.fam] || (() => A.box({ b: '#CFD6D1', s: '#B5BEB8', t: '#E1E6E2', a: '#F7F5EF' }));
      return '<svg class="' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + f(p) + '</svg>';
    },
    raw: (name, c) => A[name](c || {})
  };
})();

;
/* js/art-pack.js */
/* NARX pack drawings: brand-free pictures for products whose photo NARX may not show. Every drawing is original: a generic pack
   (carton, bottle, can, jar, pouch, box, tub…) in a neutral shape, coloured by what is inside — the flavour or kind read from the
   product name. 100×100 box, everything stands on y = 94. Loaded after art.js, whose simpler set stays for the basket intro. */
(function () {
  'use strict';
  const ART = window.NARX_ART;
  // one lamp for every drawing, up and to the left: a round pack gets a bright stripe and darker edges, a flat face is lighter at the top, and every pack throws a soft shadow
  const st = (o, k, a) => '<stop offset="' + o + '" stop-color="' + k + '" stop-opacity="' + a + '"/>';
  const DEFS = '<linearGradient id="naS" x1="0" x2="1">' + st(0, '#000', .17) + st(.06, '#000', .03) + st(.13, '#fff', .12) + st(.24, '#fff', .5) + st(.35, '#fff', .12) + st(.52, '#fff', 0) + st(.78, '#000', .11) + st(.94, '#000', .3) + st(1, '#000', .22) + '</linearGradient>' +
    '<linearGradient id="naV" x1=".1" x2=".34" y1="0" y2="1">' + st(0, '#fff', .42) + st(.38, '#fff', .05) + st(.6, '#000', 0) + st(1, '#000', .2) + '</linearGradient>' +
    '<radialGradient id="naR" cx=".34" cy=".28" r=".85">' + st(0, '#fff', .6) + st(.4, '#fff', .05) + st(1, '#000', .26) + '</radialGradient>' +
    '<radialGradient id="naF">' + st(0, '#0B2419', .46) + st(.55, '#0B2419', .2) + st(1, '#0B2419', 0) + '</radialGradient>';
  const addDefs = () => { if (document.getElementById('naDefs')) return; const d = document.createElement('div'); d.innerHTML = '<svg id="naDefs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' + DEFS + '</defs></svg>'; document.body.insertBefore(d.firstChild, document.body.firstChild); };
  if (document.body) addDefs(); else document.addEventListener('DOMContentLoaded', addDefs);

  const S = 'url(#naS)', V = 'url(#naV)', RR = 'url(#naR)';
  const f = (d, c, x) => '<path d="' + d + '" fill="' + c + '"' + (x || '') + '/>';
  const sh = (d, c, g) => f(d, c) + f(d, g || S); // a filled shape with light from the left
  const r = (x, y, w, h, c, q) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (q || 0) + '" fill="' + c + '"/>';
  const rs = (x, y, w, h, c, q, g) => r(x, y, w, h, c, q) + r(x, y, w, h, g || S, q);
  const c = (x, y, q, k, o) => '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" fill="' + k + '"' + (o ? ' opacity="' + o + '"' : '') + '/>';
  const e = (x, y, a, b, k, o) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + k + '"' + (o ? ' opacity="' + o + '"' : '') + '/>';
  const ln = (d, k, w, o) => '<path d="' + d + '" fill="none" stroke="' + k + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + (o ? ' opacity="' + o + '"' : '') + '/>';
  const floor = (w, y) => e(50, (y || 94) + .4, w * 1.16, 3.6, 'url(#naF)');
  // creases of a soft pack: light on the left, shade on the right
  const crease = (l, q, t, u) => f('M' + l + ' ' + t + 'C' + (l - 2.4) + ' ' + (t + 18) + ' ' + (l - 2) + ' ' + (u - 20) + ' ' + (l + .6) + ' ' + u + 'C' + (l + 2.6) + ' ' + (u - 22) + ' ' + (l + 2) + ' ' + (t + 20) + ' ' + (l + 3.6) + ' ' + t + 'Z', '#fff', ' opacity=".34"') +
    f('M' + q + ' ' + t + 'C' + (q + 2) + ' ' + (t + 20) + ' ' + (q + 2) + ' ' + (u - 22) + ' ' + (q - 1) + ' ' + u + 'C' + (q + 4.4) + ' ' + (u - 18) + ' ' + (q + 4.8) + ' ' + (t + 18) + ' ' + (q + 2.6) + ' ' + t + 'Z', '#000', ' opacity=".13"');
  const mix = (hex, to, a) => { const p = h => (h.length === 4 ? h.replace(/[0-9a-f]/gi, '$&$&') : h).match(/[0-9a-f]{2}/gi).map(x => parseInt(x, 16)), A = p(hex), B = p(to); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * a).toString(16).padStart(2, '0')).join(''); };
  const dk = (h, a) => mix(h, '#10201A', a == null ? .28 : a), lt = (h, a) => mix(h, '#FFFFFF', a == null ? .6 : a);

  /* what is inside: colour and a small sign for the label */
  const FL = [
    ['cherry', /вишн|черешн|olcha|gilos/, '#B5213B'], ['straw', /клубник|землян|qulupnay/, '#E0394F'], ['rasp', /малин|malina/, '#D33A6E'], ['pome', /гранат|\banor\b|anorli/, '#B01E3C'],
    ['citrus', /апельсин|apelsin|мандарин|mandarin|грейпфрут|помело|fanta|mirinda/, '#F28A1C'], ['citrus', /лимон|limon|цитрус|sitrus/, '#EFC21A'], ['citrus', /лайм|laym|lime|мохито|mojito|7 ?up|sprite/, '#8CBF3A'],
    ['apple', /яблок|olma/, '#86B53C'], ['pear', /груш|nokli|дюшес/, '#B7C245'], ['peach', /персик|shaftoli|абрикос|o.rik/, '#F2A155'], ['mango', /манго|маракуй|папай/, '#F2A21E'], ['pine', /ананас|мультифрукт|тропик|тропич|multi/, '#EDB92C'],
    ['grape', /виноград|uzum|изюм/, '#7B3F92'], ['blue', /черник|голубик|ежевик|смородин|чернослив/, '#4D4FA3'], ['rasp', /ягод|лесн[а-я]* микс|рябин|клюкв|брусник/, '#A5305E'], ['ban', /банан/, '#EFCB3E'], ['kiwi', /киви|kivi/, '#7FA83A'], ['coco', /кокос|kokos/, '#8A5A36'],
    ['tomato', /(?:^|[^а-яё])томат|помидор|(?:^|[^a-z])tomat|pomidor|кетчуп|болгарск|лечо/, '#D8402E'], ['cuke', /огур|bodring|корниш|халапен/, '#5C9A3C'], ['olive', /маслин|оливк/, '#6E7F33'], ['corn', /кукуруз|makkajo/, '#EDB92C'], ['pea', /горош|фасол|нухат/, '#6BA644'], ['mush', /гриб|шампин|опят|грузд/, '#A58A66'],
    ['leaf', /мят|yalpiz|mint|эвкалипт|тархун|базилик|зелен|зелён|алоэ|травы/, '#3F9E5B'], ['choco', /шоколад|shokolad|какао|брауни|choco/, '#6B3F25'], ['cara', /карамел|ириск|крем-брюле|топл[её]н|сгущ/, '#C98635'], ['nut', /орех|фундук|миндал|арахис|фисташ|кешью|пралине/, '#A8713A'],
    ['bean', /кофе|latte|латте|капучино|эспрессо|мокко/, '#6B4226'], ['honey', /м[её]д(?![а-я])|медов|asal/, '#DE9B1C'], ['cola', /(?:^|[^а-яё])кола|cola|pepsi/, '#5A2418'], ['cheese', /сыр|pishloq/, '#F0B731'], ['crab', /краб|кревет|морепрод/, '#E8603F'], ['chili', /остр|чили|паприк|перец|аджик|kimchi|кимчи|том ям/, '#D23B22'], ['bbq', /шашлык|барбекю|бекон|говядин|мяс/, '#9E432B'], ['chick', /куриц|курин|tovuq/, '#E0A33A'], ['van', /ванил|vanil|пломбир|сливоч|slivoch/, '#E9CF8C'], ['onion', /лук|сметан|чеснок/, '#7FB069'], ['lav', /лаванд|фиалк|сирен/, '#8A74C2'], ['sea', /морск|океан|свеж|аква/, '#2F8FC4']
  ];
  const HUES = ['#2F7D5B', '#2C5FA8', '#C2423A', '#D98A1E', '#7A4E9C', '#1F8A8A', '#A8385E', '#5B7F2B', '#B5651D', '#3C6E9E'];
  const hash = s => { let x = 7; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) >>> 0; return x; };
  const cache = new Map();
  function inside(p) {
    if (cache.has(p.id)) return cache.get(p.id);
    const s = String((p.nameRu || p.name || '') + ' ' + (p.nameUz || '')).toLowerCase(); let v = null;
    for (const [k, re, col] of FL) if (re.test(s)) { v = { k, col }; break; }
    if (!v) v = { k: '', col: HUES[hash(p.brand || p.name || '') % HUES.length] };
    v.s = s; cache.set(p.id, v); return v;
  }

  /* signs, drawn around (x, y) at scale q (1 ≈ 16 px wide) */
  const g = (x, y, q, h) => '<g transform="translate(' + x + ' ' + y + ') scale(' + q + ')">' + h + '</g>';
  const stem = ln('M0 -6C0 -9 2 -10 4 -10', '#5B7F2B', 1.6);
  const SIGN = {
    cherry: k => ln('M-4 1C-3 -5 0 -9 4 -10M4 2C4 -4 4 -8 4 -10', '#5B7F2B', 1.5) + c(-4, 4, 4.6, k) + c(4.5, 5, 4.6, dk(k, .12)) + c(-5.6, 2.4, 1.2, '#fff', .7),
    straw: k => f('M0 9C-6 5 -8 -1 -6 -4C-4 -7 4 -7 6 -4C8 -1 6 5 0 9Z', k) + f('M-5 -5L0 -8L5 -5L2 -3L0 -4.5L-2 -3Z', '#4E8F2E') + c(-2.5, 0, .7, '#fff') + c(2.5, 0, .7, '#fff') + c(0, 3.6, .7, '#fff'),
    rasp: k => [[-3, 0], [3, 0], [0, -2.6], [-4, -3.6], [4, -3.6], [-1.6, 3.4], [1.8, 3.4], [0, 6.4]].map(([a, b]) => c(a, b, 2.9, k) + c(a - .8, b - .8, .8, '#fff', .6)).join('') + f('M-5 -6L0 -9L5 -6L0 -5Z', '#4E8F2E'),
    pome: k => c(0, 1, 7.6, k) + f('M-2.4 -6L-3 -10L0 -8L3 -10L2.4 -6Z', dk(k, .15)) + c(-1.6, 2, 1.4, '#FFD5DC') + c(1.8, 1, 1.4, '#FFD5DC') + c(.4, 4.2, 1.4, '#FFD5DC'),
    citrus: k => c(0, 0, 8.4, k) + c(0, 0, 6.8, '#FFF6E0') + [0, 60, 120, 180, 240, 300].map(a => '<path d="M0 -1L2.6 -5.4A6 6 0 0 0 -2.6 -5.4Z" fill="' + mix(k, '#FFFFFF', .18) + '" transform="rotate(' + a + ')"/>').join(''),
    apple: k => f('M0 -4C-4 -7 -9 -4 -8 2C-7 7 -3 9 0 7.6C3 9 7 7 8 2C9 -4 4 -7 0 -4Z', k) + stem + f('M1 -7C3 -11 7 -10 8 -9C6 -6 3 -6 1 -7Z', '#4E8F2E') + e(-4.4, -.4, 1.3, 2.6, '#fff', .6),
    pear: k => f('M0 -8C3 -8 3 -4 5 -1C8 4 5 9 0 9C-5 9 -8 4 -5 -1C-3 -4 -3 -8 0 -8Z', k) + ln('M0 -8C0 -10 1 -11 2 -11', '#6B4A2A', 1.5) + e(-3, 3, 1.2, 2.6, '#fff', .6),
    peach: k => c(0, 1, 8, k) + ln('M1 -6C-3 -2 -3 4 0 9', dk(k, .22), 1.2) + f('M1 -7C4 -11 8 -9 9 -8C7 -5 3 -5 1 -7Z', '#4E8F2E') + e(-4, -1.4, 1.4, 2.4, '#fff', .55),
    mango: k => f('M-8 3C-8 -4 -1 -9 5 -7C10 -5 8 3 3 6C-2 9 -8 8 -8 3Z', k) + f('M3 -7C5 -11 9 -10 10 -9C8 -6 5 -6 3 -7Z', '#4E8F2E') + e(-3, -1, 2.4, 1.2, '#fff', .5),
    pine: k => e(0, 2.4, 5.6, 7, k) + ln('M-4 -1L4 5M-5 3L1 8M4 -1L-4 5M5 3L-1 8', dk(k, .25), .9) + f('M0 -4L-5 -8L-2 -8L-3 -12L0 -9L3 -12L2 -8L5 -8Z', '#4E8F2E'),
    grape: k => [[-5, -2], [0, -3], [5, -2], [-2.6, 1.8], [2.6, 1.8], [0, 5.8]].map(([a, b]) => c(a, b, 3, k) + c(a - .9, b - .9, .8, '#fff', .6)).join('') + ln('M0 -6V-10', '#6B4A2A', 1.4) + f('M0 -8C4 -12 7 -9 8 -8C6 -6 2 -6 0 -8Z', '#4E8F2E'),
    blue: k => c(-4, 1, 4.8, k) + c(4, 2, 4.8, dk(k, .15)) + c(0, -4, 4.4, lt(k, .16)) + f('M-1.6 -5.4L0 -6.6L1.6 -5.4L1 -3.8H-1Z', dk(k, .35)) + c(-5.4, -.6, 1, '#fff', .6),
    ban: k => f('M-8 -4C-6 5 3 9 9 4C10 3 9 2 8 2C3 4 -3 1 -5 -6C-6 -8 -8 -7 -8 -4Z', k) + ln('M-6 -3C-4 3 2 6 7 4', dk(k, .22), 1),
    kiwi: k => c(0, 0, 8.4, '#8A6A3A') + c(0, 0, 7.2, k) + e(0, 0, 2.4, 2.4, '#F4F7D8') + [0, 45, 90, 135, 180, 225, 270, 315].map(a => '<ellipse cx="0" cy="-4.4" rx=".7" ry="1.2" fill="#23301A" transform="rotate(' + a + ')"/>').join(''),
    coco: k => c(0, 0, 8.4, k) + e(1, 1, 6.4, 6, '#FBF7EE') + e(1.6, 1.8, 4.2, 3.8, '#E9E2D2'),
    tomato: k => c(0, 1, 8, k) + f('M0 -7L2 -4L6 -5L3.6 -2L0 -3.4L-3.6 -2L-6 -5L-2 -4Z', '#4E8F2E') + e(-4, -.6, 1.4, 2.4, '#fff', .5),
    cuke: k => '<g transform="rotate(-32)">' + r(-9, -3.6, 18, 7.2, k, 3.6) + c(-4, -1, .8, lt(k, .5)) + c(0, 1, .8, lt(k, .5)) + c(4, -1, .8, lt(k, .5)) + '</g>',
    olive: k => e(-3.4, 1, 4.2, 5.4, k) + e(4, 2, 4.2, 5.4, dk(k, .15)) + c(-3.4, -1.6, 1.2, '#C2423A') + f('M0 -5C4 -11 8 -8 9 -7C7 -4 2 -3 0 -5Z', '#7E9A3A'),
    corn: k => f('M0 -9C5 -8 6 2 4 8H-4C-6 2 -5 -8 0 -9Z', k) + ln('M-2.4 -5V7M0 -7V8M2.4 -5V7', dk(k, .16), .8) + f('M-4 8C-9 4 -8 -2 -7 -3C-4 0 -2 5 -4 8ZM4 8C9 4 8 -2 7 -3C4 0 2 5 4 8Z', '#5C9A3C'),
    pea: k => '<g transform="rotate(-24)">' + e(0, 0, 9.4, 4.4, dk(k, .12)) + c(-5, 0, 2.5, lt(k, .3)) + c(0, 0, 2.9, lt(k, .3)) + c(5, 0, 2.5, lt(k, .3)) + '</g>',
    mush: k => f('M-3 0H3L2 8H-2Z', '#F1E7D6') + f('M-9 1C-9 -6 -4 -9 0 -9C4 -9 9 -6 9 1Z', k) + c(-3, -4, 1.3, '#fff', .5) + c(3, -5, 1, '#fff', .5),
    leaf: k => f('M-7 6C-8 -4 0 -9 9 -8C9 1 3 8 -7 6Z', k) + ln('M-6 6C-2 1 2 -2 6 -5', '#fff', 1.1, .7),
    choco: k => rs(-8, -6, 16, 12, k, 1.6) + ln('M-2.7 -6V6M2.7 -6V6M-8 0H8', dk(k, .4), 1),
    cara: k => c(0, 0, 5.6, k) + f('M-5 0L-10 -4V4ZM5 0L10 -4V4Z', lt(k, .35)) + ln('M-2.6 -2.4C0 -4 3 -2 2.4 1', '#fff', 1.2, .7),
    nut: k => f('M0 -8C6 -8 8 -2 6 3C4 8 -4 8 -6 3C-8 -2 -6 -8 0 -8Z', k) + f('M-7 -1C-7 -7 -3 -9 0 -9C3 -9 7 -7 7 -1C3 -3 -3 -3 -7 -1Z', dk(k, .3)),
    bean: k => '<g transform="rotate(28)">' + e(0, 0, 5.4, 8, k) + ln('M0 -7C-3 -3 3 3 0 7', lt(k, .55), 1.3) + '</g>',
    honey: k => f('M0 -9L7.8 -4.5V4.5L0 9L-7.8 4.5V-4.5Z', k) + f('M0 -5.4L4.7 -2.7V2.7L0 5.4L-4.7 2.7V-2.7Z', lt(k, .45)),
    cola: k => c(-3, 2, 3, '#fff', .8) + c(3, -1, 2.2, '#fff', .6) + c(0, -6, 1.6, '#fff', .5) + c(4, 5, 1.4, '#fff', .5),
    cheese: k => f('M-9 5V-1L5 -7C8 -5 9 -2 9 -1V5Z', k) + f('M-9 -1L5 -7C8 -5 9 -2 9 -1Z', lt(k, .4)) + c(-3, 2, 1.6, dk(k, .2)) + c(4, 2.4, 1.3, dk(k, .2)),
    crab: k => ln('M-6 1L-10 -3M6 1L10 -3M-5 4L-9 7M5 4L9 7', k, 1.6) + e(0, 1, 6.4, 4.8, k) + c(-9.6, -4.6, 2.4, k) + c(9.6, -4.6, 2.4, k) + c(-2, -1, .9, '#fff') + c(2, -1, .9, '#fff'),
    chili: k => f('M-6 -5C-6 3 0 8 8 8C2 6 -1 1 -1 -5C-1 -7 -6 -7 -6 -5Z', k) + ln('M-3.6 -6C-4 -9 -2 -10 0 -10', '#4E8F2E', 1.8),
    bbq: k => ln('M-9 7L9 -7', '#8A6A3A', 1.4) + '<g transform="rotate(-38)">' + r(-7, -3, 4.4, 6, k, 1.6) + r(-2, -3, 4, 6, '#D8402E', 1.8) + r(2.6, -3, 4.4, 6, k, 1.6) + '</g>',
    chick: k => f('M-6 -3C-6 -8 3 -9 5 -3C6 1 2 4 -1 4L-4 8L-6 6L-3 2C-5 1 -6 -1 -6 -3Z', k) + c(-5.4, 7.6, 1.8, '#FBF3E2'),
    van: k => [0, 72, 144, 216, 288].map(a => '<ellipse cx="0" cy="-5" rx="2.6" ry="4.4" fill="#fff" stroke="' + dk(k, .1) + '" stroke-width=".7" transform="rotate(' + a + ')"/>').join('') + c(0, 0, 2.4, k),
    onion: k => f('M0 -9C1 -5 7 -3 7 3C7 7 3 8 0 8C-3 8 -7 7 -7 3C-7 -3 -1 -5 0 -9Z', '#F4F1E4') + ln('M0 -7C-3 -2 -3 4 0 8M0 -7C3 -2 3 4 0 8', k, 1.1),
    lav: k => ln('M0 9V-2', '#5C9A3C', 1.4) + [[-2, 1], [2, 0], [-2, -3], [2, -4], [0, -7]].map(([a, b]) => e(a, b, 2, 2.6, k)).join(''),
    sea: k => ln('M-9 -2C-6 -5 -3 -5 0 -2C3 1 6 1 9 -2M-9 4C-6 1 -3 1 0 4C3 7 6 7 9 4', k, 2),
    drop: k => f('M0 -9C4 -3 7 0 7 3.6A7 7 0 0 1 -7 3.6C-7 0 -4 -3 0 -9Z', k) + ln('M-3.6 4A4 4 0 0 0 0 7', '#fff', 1.3, .7),
    wheat: k => ln('M0 9V-6', k, 1.4) + [[-3, 3], [3, 3], [-3, -1], [3, -1], [-3, -5], [3, -5]].map(([a, b]) => '<ellipse cx="' + a + '" cy="' + b + '" rx="1.7" ry="3" fill="' + k + '" transform="rotate(' + (a < 0 ? -34 : 34) + ' ' + a + ' ' + b + ')"/>').join('') + e(0, -8, 1.6, 2.8, k),
    fish: k => f('M-9 0C-5 -6 3 -6 7 0L11 -4V4L7 0C3 6 -5 6 -9 0Z', k) + c(-5, -1, 1, '#fff'),
    star: k => f('M0 -8L2.2 -2.6L8 -2.4L3.4 1.2L5 6.8L0 3.6L-5 6.8L-3.4 1.2L-8 -2.4L-2.2 -2.6Z', k),
    bubble: k => c(-3, 2, 4.6, lt(k, .45), .9) + c(4, -2, 3.2, lt(k, .6), .9) + c(3, 6, 2, lt(k, .45), .9) + c(-4.4, .6, 1.1, '#fff'),
    paw: k => e(0, 3, 4.6, 3.8, k) + e(-5.4, -1.4, 1.9, 2.5, k) + e(-1.9, -4.6, 1.9, 2.6, k) + e(1.9, -4.6, 1.9, 2.6, k) + e(5.4, -1.4, 1.9, 2.5, k),
    heart: k => f('M0 7C-9 0 -7 -7 -3.4 -6.6C-1.4 -6.4 0 -4 0 -4C0 -4 1.4 -6.4 3.4 -6.6C7 -7 9 0 0 7Z', k)
  };
  const sign = (k, x, y, q, col) => SIGN[k] ? g(x, y, q, SIGN[k](col)) : '';

  /* packs. o: b = pack colour, a = label colour, k = sign, s = sign colour */
  const P = {
    brick: o => floor(21) + sh('M31 24H69V94H31Z', o.b) + f('M31 24L36 17H74L69 24Z', lt(o.b, .4)) + f('M69 24L74 17V88L69 94Z', dk(o.b, .3)) + (o.cap === 0 ? '' : r(52, 11, 11, 7, o.cap || '#F4F6F2', 1.6)) + r(31, 42, 38, 34, o.a, 0) + r(31, 42, 38, 34, V) + sign(o.k, 50, 59, 1.45, o.s),
    gable: o => floor(20) + sh('M32 36H66V94H32Z', o.b) + f('M66 36L72 31V88L66 94Z', dk(o.b, .22)) + f('M32 36L38 22H64L66 36Z', lt(o.b, .3)) + f('M66 36L64 22L70 20L72 31Z', dk(o.b, .16)) + r(37, 15, 28, 8, lt(o.b, .2), 1) + (o.cap ? c(49, 29, 4.6, o.cap) + c(49, 29, 3, lt(o.cap, .35)) : '') + r(32, 50, 34, 28, o.a) + r(32, 50, 34, 28, V) + sign(o.k, 49, 64, 1.35, o.s),
    pet: o => floor(16) + rs(44, 5, 12, 8, o.cap || '#2B5CA8', 2) + sh('M45 13H55V18C55 24 65 26 65 37V50C65 53 63.5 54 63.5 56C63.5 58 65 59 65 62V88C65 92 62 94 59 94H41C38 94 35 92 35 88V62C35 59 36.5 58 36.5 56C36.5 54 35 53 35 50V37C35 26 45 24 45 18Z', o.b) + (o.gas ? c(42, 78, 1.4, '#fff', .6) + c(58, 82, 1.2, '#fff', .5) + c(50, 72, 1, '#fff', .5) + c(56, 32, 1.1, '#fff', .5) : '') + r(35, 40, 30, 27, o.a) + r(35, 40, 30, 27, S) + sign(o.k, 50, 53.5, 1.25, o.s),
    glass: o => floor(14) + r(45.5, 4, 9, 5, o.cap || '#C9A23A', 1.5) + sh('M46 9H54V26C54 34 62 36 62 47V89C62 92 60 94 57 94H43C40 94 38 92 38 89V47C38 36 46 34 46 26Z', o.b) + e(50, 66, 11, 13, o.a) + sign(o.k, 50, 66, 1.05, o.s) + r(46, 18, 8, 5, o.a),
    can: o => floor(15) + sh('M37 14H63L66 20V88L63 94H37L34 88V20Z', o.b) + f('M37 14H63L64.6 17.4H35.4Z', '#E3E7E8') + e(50, 14, 13, 2.6, '#C9D0D2') + e(50, 13.8, 5, 1.2, '#9AA4A6') + f('M36 91H64L63 94H37Z', '#C9D0D2') + (o.a ? f('M34 40C44 34 56 46 66 38V68C56 76 44 62 34 70Z', o.a) : '') + sign(o.k, 50, 54, 1.35, o.s),
    jar: o => floor(20) + rs(33, 15, 34, 11, o.cap || '#C2423A', 2.4) + r(33, 23, 34, 1.6, '#00000022') + sh('M36 26H64C68 29 70 32 70 37V87C70 91 67 94 63 94H37C33 94 30 91 30 87V37C30 32 32 29 36 26Z', o.b) + (o.bits || '') + r(30, 47, 40, 31, o.a || '#FFFDF6') + r(30, 47, 40, 31, S) + sign(o.k, 50, 62.5, 1.5, o.s),
    tinflat: o => floor(33, 93) + e(50, 82, 34, 11, dk(o.b, .35)) + r(16, 66, 68, 16, o.b) + r(16, 66, 68, 16, S) + e(50, 66, 34, 11, '#D7DDDE') + e(50, 65.4, 30.5, 9, '#EEF1F1') + e(50, 65.4, 27, 7.4, o.a) + sign(o.k, 50, 65, 1.5, o.s) + ln('M66 60C70 58 73 60 73 62', '#9AA4A6', 2),
    tin: o => floor(23) + sh('M27 26H73V88C73 92 63 94 50 94C37 94 27 92 27 88Z', o.b) + e(50, 26, 23, 5.4, '#D3D9DA') + e(50, 25.6, 19.6, 3.9, '#EEF1F1') + ln('M27 33C34 37 66 37 73 33M27 86C34 90 66 90 73 86', '#fff', 1.2, .45) + (o.a ? f('M27 42C38 46 62 46 73 42V76C62 80 38 80 27 76Z', o.a) : '') + sign(o.k, 50, 61, 1.55, o.s),
    drum: o => floor(24) + rs(26, 18, 48, 12, o.cap || '#F4F6F2', 3) + sh('M28 30H72V88C72 92 62 94 50 94C38 94 28 92 28 88Z', o.b) + f('M28 42C40 46 60 46 72 42V78C60 82 40 82 28 78Z', o.a) + sign(o.k, 50, 62, 1.6, o.s),
    box: o => floor(27) + f('M68 24L77 18V86L68 94Z', dk(o.b, .34)) + f('M25 24L34 18H77L68 24Z', lt(o.b, .35)) + sh('M25 24H68V94H25Z', o.b, V) + r(29.5, 42, 34, 32, o.a, 3) + sign(o.k, 46.5, 58, 1.5, o.s) + r(29.5, 30, 20, 4, '#fff', 2).replace('/>', ' opacity=".75"/>') + r(29.5, 80, 26, 3, '#fff', 1.5).replace('/>', ' opacity=".4"/>'),
    flat: o => floor(36, 90) + f('M86 48L92 43V82L86 88Z', dk(o.b, .34)) + f('M12 48L19 43H92L86 48Z', lt(o.b, .35)) + sh('M12 48H86V90H12Z', o.b, V) + r(18, 55, 30, 28, o.a, 3) + sign(o.k, 33, 69, 1.4, o.s) + r(54, 60, 24, 4, '#fff', 2).replace('/>', ' opacity=".8"/>') + r(54, 69, 18, 3, '#fff', 1.5).replace('/>', ' opacity=".5"/>'),
    pouch: o => floor(23) + sh('M29 20H71C71 34 75 44 75 62C75 80 73 92 71 94H29C27 92 25 80 25 62C25 44 29 34 29 20Z', o.b) + crease(33.5, 65, 28, 88) + r(29, 17, 42, 5, dk(o.b, .16), 1) + ln('M31 27H69', '#fff', 1, .5) + f('M30 42C40 38 60 38 70 42C72 54 72 66 70 76C60 80 40 80 30 76C28 66 28 54 30 42Z', o.a) + sign(o.k, 50, 59, 1.75, o.s),
    pillow: o => floor(24) + sh('M27 16C36 19 64 19 73 16C71 26 76 40 76 55C76 70 71 84 73 94C64 91 36 91 27 94C29 84 24 70 24 55C24 40 29 26 27 16Z', o.b) + crease(32, 65.5, 25, 85) + ln('M28 21C38 23.6 62 23.6 72 21M28 89C38 86.4 62 86.4 72 89', '#fff', 1.1, .55) + e(50, 55, 20, 21, o.a) + sign(o.k, 50, 55, 1.8, o.s),
    spout: o => floor(20) + rs(43, 8, 14, 9, o.cap || '#EF8A1C', 2) + r(46, 17, 8, 5, '#E3E7E2') + sh('M35 22H65C67 34 72 42 72 60C72 78 70 91 68 94H32C30 91 28 78 28 60C28 42 33 34 35 22Z', o.b) + e(50, 60, 17, 19, o.a) + sign(o.k, 50, 60, 1.6, o.s),
    cup: o => floor(20) + f('M28 40H72L67 91C67 93 65 94 63 94H37C35 94 33 93 33 91Z', o.b) + f('M28 40H72L67 91C67 93 65 94 63 94H37C35 94 33 93 33 91Z', S) + e(50, 40, 23.5, 5.6, '#D8DEDC') + e(50, 39, 23.5, 5.2, o.lid || '#F3F6F4') + f('M29.6 54H70.4L68 80H32Z', o.a) + sign(o.k, 50, 67, 1.35, o.s),
    tub: o => floor(27) + sh('M22 46H78L73 91C73 93 71 94 69 94H31C29 94 27 93 27 91Z', o.b) + rs(19, 38, 62, 9, o.lid || lt(o.b, .3), 3) + e(50, 69, 15, 14, o.a) + sign(o.k, 50, 69, 1.3, o.s),
    sack: o => floor(25) + sh('M29 26C40 22 60 22 71 26C75 44 76 74 73 90C73 93 71 94 69 94H31C29 94 27 93 27 90C24 74 25 44 29 26Z', o.b) + f('M29 26C31 19 33 16 36 15H64C67 16 69 19 71 26C60 22 40 22 29 26Z', dk(o.b, .1)) + r(31, 44, 38, 34, o.a, 4) + sign(o.k, 50, 61, 1.6, o.s),
    bar: o => '<g transform="rotate(-9 50 60)">' + e(52, 80, 38, 2.6, '#0B2419', .13) + sh('M12 48L17 44V76L12 72ZM88 48L83 44V76L88 72Z', dk(o.b, .12)) + sh('M16 43H84V77H16Z', o.b, V) + f('M16 52H84V68H16Z', o.a) + sign(o.k, 32, 60, 1.05, o.s) + r(44, 57, 30, 3.4, o.s, 1.7) + r(44, 63, 20, 2.2, o.s, 1.1).replace('/>', ' opacity=".55"/>') + '</g>',
    tablet: o => floor(30, 89.5) + '<g transform="rotate(-6 50 56)">' + sh('M22 26H70V88H22Z', o.b, V) + r(22, 44, 48, 26, o.a) + sign(o.k, 46, 57, 1.45, o.s) + f('M70 26H82V88H70Z', '#E9EDEE') + f('M72 29H82V41H72ZM72 44H82V56H72ZM72 59H82V71H72ZM72 74H82V86H72Z', o.c || '#5B3422') + '</g>',
    pump: o => floor(18) + ln('M50 12V24M50 13H36V17', o.cap || '#F4F6F2', 4) + r(43, 22, 14, 7, o.cap || '#F4F6F2', 2) + sh('M38 29H62C67 31 69 35 69 41V88C69 92 66 94 62 94H38C34 94 31 92 31 88V41C31 35 33 31 38 29Z', o.b) + r(35, 48, 30, 30, o.a, 5) + sign(o.k, 50, 63, 1.3, o.s),
    shamp: o => floor(17) + rs(39, 10, 22, 15, o.cap || '#F4F6F2', 3) + sh('M37 25H63C67 27 68 31 68 37V87C68 91 65 94 61 94H39C35 94 32 91 32 87V37C32 31 33 27 37 25Z', o.b) + f('M36 44C44 40 56 40 64 44V80C56 84 44 84 36 80Z', o.a) + sign(o.k, 50, 62, 1.35, o.s),
    stick: o => floor(14) + rs(36, 14, 28, 34, o.cap || '#EDF1EF', 9) + sh('M36 46H64V89C64 92 62 94 59 94H41C38 94 36 92 36 89Z', o.b) + r(36, 44, 28, 4, '#00000022') + sign(o.k, 50, 70, 1.2, o.s),
    aero: o => floor(13) + rs(42, 9, 16, 11, o.cap || '#F4F6F2', 3) + sh('M37 28C37 23 42 21 42 20H58C58 21 63 23 63 28V90C63 92.6 61 94 59 94H41C39 94 37 92.6 37 90Z', o.b) + f('M37 42H63V76H37Z', o.a) + f('M37 42H63V76H37Z', S) + sign(o.k, 50, 59, 1.3, o.s),
    spray: o => floor(18) + f('M36 12H60C65 12 68 15 68 20H58V28H44V20H36Z', o.cap || '#EF8A1C') + ln('M44 22C41 25 41 28 43 31', dk(o.cap || '#EF8A1C'), 3) + sh('M44 28H58C60 36 68 40 68 50V89C68 92 66 94 62 94H38C34 94 32 92 32 89V50C32 40 42 36 44 28Z', o.b) + r(36, 54, 28, 28, o.a, 5) + sign(o.k, 50, 68, 1.25, o.s),
    jug: o => floor(24) + rs(37, 9, 15, 10, o.cap || '#2B5CA8', 2.4) + '<path fill-rule="evenodd" d="M36 19H54C68 22 74 32 74 44V88C74 92 71 94 67 94H33C29 94 26 92 26 88V36C26 28 30 21 36 19ZM60 30C57 30 56 32 56 35V44C56 47 58 48 61 48H67C67 39 65 32 60 30Z" fill="' + o.b + '"/><path fill-rule="evenodd" d="M36 19H54C68 22 74 32 74 44V88C74 92 71 94 67 94H33C29 94 26 92 26 88V36C26 28 30 21 36 19ZM60 30C57 30 56 32 56 35V44C56 47 58 48 61 48H67C67 39 65 32 60 30Z" fill="url(#naS)"/>' + r(31, 54, 38, 30, o.a, 5) + sign(o.k, 50, 69, 1.45, o.s),
    tube: o => '<g transform="rotate(-8 50 62)">' + e(52, 82, 38, 2.6, '#0B2419', .13) + rs(76, 52, 13, 22, o.cap || '#F4F6F2', 3) + sh('M12 48L16 46C40 48 62 49 77 52V74C62 77 40 78 16 80L12 78Z', o.b, V) + f('M22 54C42 55 58 56 70 57V69C58 70 42 71 22 72Z', o.a) + sign(o.k, 34, 63, .95, o.s) + r(44, 61, 20, 3, o.s, 1.5) + '</g>'
  };
  /* loose goods */
  const G = {
    fruit: (k, col) => floor(24) + g(50, 62, 3.4, SIGN[k](col)),
    eggs: () => floor(37) + [[27, 52], [42, 49], [58, 49], [73, 52]].map(([x, y], i) => e(x, y, 9.4, 13, ['#F0DDBB', '#F6E8CB', '#EFDBB6', '#F4E3C2'][i]) + e(x, y, 9.4, 13, RR)).join('') + sh('M11 58H89L83 90C82.6 92.6 81 94 78 94H22C19 94 17.4 92.6 17 90Z', '#C9C2B2', V) + ln('M31 62V92M50 62V92M69 62V92', '#AFA794', 1.6) + f('M11 58H89L88 63H12Z', '#DAD3C4'),
    loaf: () => floor(36) + sh('M14 74C14 54 26 44 50 44S86 54 86 74V88C86 92 84 94 80 94H20C16 94 14 92 14 88Z', '#C78338', V) + f('M19 70C20 55 32 48 50 48S80 55 81 70C70 62 30 62 19 70Z', '#E0A85A') + ln('M36 51L42 62M51 49V61M66 52L60 62', '#A4662A', 3),
    croissant: () => floor(36, 80) + sh('M12 78C10 58 28 38 50 38S90 58 88 78C86 84 78 82 76 76C72 66 62 62 50 62S28 66 24 76C22 82 14 84 12 78Z', '#D9953F', V) + ln('M34 42L40 62M50 38V62M66 42L60 62M21 54L31 68M79 54L69 68', '#A9682A', 2.4),
    cake: o => floor(34) + f('M16 60L70 44L86 56L34 74Z', lt(o.s, .55)) + f('M34 74L86 56V80L34 94Z', '#F3E2C4') + f('M34 80L86 62V68L34 86Z', o.s) + f('M16 60L34 74V94L16 82Z', '#E2CBA2') + f('M16 68L34 81V87L16 74Z', dk(o.s, .15)) + c(60, 46, 5, '#C2263F') + c(58.4, 44.4, 1.4, '#fff', .7),
    icecream: o => floor(12) + r(46.5, 74, 7, 20, '#D9A968', 3) + sh('M33 32C33 18 41 10 50 10S67 18 67 32V68C67 73 64 76 60 76H40C36 76 33 73 33 68Z', o.s) + ln('M42 26V60M50 22V64M58 26V60', dk(o.s, .18), 2) + f('M33 32C33 18 41 10 50 10S67 18 67 32C62 38 58 30 54 36C50 42 46 32 42 38C38 42 35 36 33 32Z', '#6B3F25'),
    sausage: () => floor(37, 85.4) + '<g transform="rotate(-10 50 66)">' + sh('M14 56C14 50 20 48 26 48H76C84 48 90 54 90 64S84 80 76 80H26C20 80 14 78 14 72Z', '#B4483A', V) + e(24, 64, 11, 15.6, '#E9A493') + c(20, 58, 1.8, '#F7D9CF') + c(27, 66, 2, '#F7D9CF') + c(21, 72, 1.6, '#F7D9CF') + ln('M44 49V79M60 49V79M76 50V78', '#8E3227', 1.6, .6) + '</g>',
    meat: () => floor(37, 91) + sh('M12 66C12 48 32 38 54 40S90 54 88 70S68 92 46 90S12 82 12 66Z', '#F2E0CF') + f('M19 66C19 53 35 45 54 46S83 57 81 69S65 85 47 84S19 78 19 66Z', '#BE3E33') + ln('M34 60C44 58 50 66 60 62S72 66 74 70M36 72C42 70 50 78 58 74', '#EFC1B4', 3),
    chicken: () => floor(34) + '<g transform="rotate(-34 50 60)">' + r(66, 55, 24, 9, '#FBF3E2', 4) + c(90, 55.6, 5, '#FBF3E2') + c(90, 63.4, 5, '#FBF3E2') + sh('M12 58C12 42 28 34 44 38C58 41 68 52 74 56V63C68 67 58 78 44 81C28 85 12 76 12 58Z', '#D98A4A', RR) + ln('M26 52C32 47 40 47 46 50', '#fff', 2.4, .45) + '</g>',
    fishw: () => floor(38, 83) + sh('M10 66C22 48 50 44 70 60L88 48C86 58 86 74 88 84L70 72C50 88 22 84 10 66Z', '#8EA9B8', V) + ln('M34 56C38 62 38 70 34 76M44 54C49 61 49 71 44 78M54 55C58 62 58 70 54 77', '#6C8A9A', 1.8) + c(21, 63, 2.4, '#1D2C33') + f('M10 66C16 64 20 66 24 70C18 72 14 70 10 66Z', '#F6D5CB'),
    rolls: () => floor(35) + rs(14, 46, 34, 48, '#FBFBF8', 5) + e(31, 46, 17, 6.4, '#ECEBE4') + e(31, 46, 6, 2.4, '#B9A98C') + rs(52, 46, 34, 48, '#FFFFFF', 5) + e(69, 46, 17, 6.4, '#F1F0EA') + e(69, 46, 6, 2.4, '#B9A98C') + ln('M52 66H86M14 66H48', '#DCE5DF', 1.4) + rs(33, 12, 34, 34, '#FFFFFF', 5) + e(50, 13, 17, 6, '#F1F0EA') + e(50, 13, 6, 2.2, '#B9A98C'),
    towel: () => floor(20) + rs(31, 14, 38, 80, '#FFFFFF', 6) + e(50, 15, 19, 6.6, '#EFEEE8') + e(50, 15, 6.4, 2.6, '#B9A98C') + ln('M31 40H69M31 66H69', '#D5DFD9', 1.4) + SIGNS([[42, 54], [58, 54], [50, 80], [42, 28], [58, 28]], 'leaf', '#7FC4A0', .5),
    soap: o => floor(33, 90) + sh('M18 70C18 60 26 56 34 56H70C80 56 84 62 84 72S80 90 70 90H32C22 90 18 82 18 70Z', o.s, V) + r(32, 66, 38, 13, lt(o.s, .45), 6.5) + c(72, 48, 5, '#fff', .8) + c(80, 42, 3, '#fff', .7) + c(64, 44, 3.4, '#fff', .7) + '<circle cx="72" cy="48" r="5" fill="none" stroke="' + lt(o.s, .3) + '" stroke-width="1"/>',
    brush: o => '<g transform="rotate(-32 50 60)">' + r(8, 57, 62, 6.6, o.b, 3.3) + r(8, 57, 62, 6.6, S, 3.3) + r(68, 56, 24, 8.6, o.b, 3) + r(71, 44, 5, 13, '#fff', 1) + r(77, 44, 5, 13, lt(o.b, .55), 1) + r(83, 44, 5, 13, '#fff', 1) + '</g>' + floor(26, 85),
    razor: o => floor(14) + r(30, 14, 40, 15, '#D3DBDE', 3) + r(33, 18, 34, 2.4, '#7E8C92') + r(33, 23, 34, 2.4, '#7E8C92') + sh('M46 29H54L56 44C58 60 57 80 54 94H46C43 80 42 60 44 44Z', o.b) + ln('M50 50V80', '#fff', 2, .5),
    gum: o => floor(33, 84.6) + '<g transform="rotate(-8 50 66)">' + sh('M14 54H86V80H14Z', o.b, V) + r(20, 60, 34, 14, o.a, 3) + sign(o.k, 37, 67, .75, o.s) + '</g>' + r(60, 40, 16, 9, '#F7FAF8', 3) + r(40, 36, 16, 9, '#EFF4F1', 3),
    lolly: o => ln('M50 52V94', '#EFE7D8', 4) + c(50, 36, 22, o.s) + c(50, 36, 22, RR) + ln('M50 36C50 30 58 30 58 37S46 46 41 38S48 20 60 24', '#fff', 3, .75) + e(50, 95, 8, 2, '#0B2419', .13),
    cottonpads: () => floor(17) + sh('M34 20H66C68 20 69 22 69 24V90C69 92.6 67 94 65 94H35C33 94 31 92.6 31 90V24C31 22 32 20 34 20Z', '#DCEBF7') + [30, 40, 50, 60, 70, 80].map(y => e(50, y, 15, 4, '#FFFFFF') + e(50, y + 1.4, 15, 4, '#fff', .3)).join('') + ln('M40 20C40 12 60 12 60 20', '#9DBBD6', 2),
    ginger: () => floor(30, 85.4) + sh('M18 74C16 64 26 60 34 62C34 52 44 46 52 52C58 44 70 46 70 56C80 54 88 62 84 72C82 82 70 80 64 78C58 88 44 88 38 80C30 86 20 84 18 74Z', '#D9B076', RR) + ln('M34 66L40 74M54 56L58 66M70 62L68 72', '#B58A4E', 1.8),
    noodles: o => floor(24) + f('M26 40H74L68 90C68 92.6 66 94 63 94H37C34 94 32 92.6 32 90Z', o.b) + f('M26 40H74L68 90C68 92.6 66 94 63 94H37C34 94 32 92.6 32 90Z', S) + e(50, 40, 25, 7, '#F3E3B8') + ln('M30 40C36 34 40 46 46 40S56 34 60 41S68 45 71 39M34 43C40 38 44 45 50 42S62 46 66 42', '#DDB95A', 2.2) + ln('M62 12L54 42M70 14L59 43', '#8A5A36', 2.6) + f('M28.4 54H71.6L69 78H31Z', o.a) + sign(o.k, 50, 66, 1.3, o.s),
    cheese: o => floor(36, 90) + f('M12 66L66 38C80 44 88 54 88 64L12 66Z', '#FBE08A') + sh('M12 66L88 64V90H12Z', '#F0BC3C', V) + e(34, 76, 5.4, 4.4, '#D79C22') + e(58, 82, 4, 3.2, '#D79C22') + e(72, 72, 5, 4, '#D79C22') + e(50, 58, 4, 2, '#E9C35A'),
    butter: o => floor(34, 90) + f('M80 54L88 48V80L80 90Z', '#D9BC5E') + f('M18 54L27 48H88L80 54Z', '#FBEBB0') + sh('M18 54H80V90H18Z', '#F6DD8A', V) + sh('M42 54H80V90H42Z', o.b, V) + f('M42 54L50 48H88L80 54Z', lt(o.b, .3)) + sign(o.k, 61, 72, 1.3, '#fff')
  };
  const SIGNS = (pts, k, col, q) => pts.map(([x, y]) => sign(k, x, y, q, col)).join('');

  const small = p => p.unit === 'ml' && p.qty && p.qty <= 550, W = '#FFFDF6';
  const juicy = v => ({ b: v.col, a: W, k: v.k || 'pine', s: v.col });
  const plainLabel = (v, k, b) => ({ b: b || v.col, a: W, k: v.k || k, s: v.col });
  const FRUIT = [[/апельсин|мандарин/, 'citrus', '#F28A1C'], [/грейпфрут|помело/, 'citrus', '#EE6A4A'], [/лимон/, 'citrus', '#EFC21A'], [/лайм/, 'citrus', '#7FB83A'], [/груш/, 'pear', '#B7C245'], [/киви/, 'kiwi', '#7FA83A'], [/банан/, 'ban', '#EFCB3E'], [/виноград/, 'grape', '#7B3F92'], [/ананас/, 'pine', '#EDB92C'], [/манго|маракуй|папай/, 'mango', '#F2A21E'], [/гранат/, 'pome', '#B01E3C'], [/клубник/, 'straw', '#E0394F'], [/малин/, 'rasp', '#D33A6E'], [/голубик|черник|ежевик/, 'blue', '#4D4FA3'], [/черешн|вишн/, 'cherry', '#B5213B'], [/персик|абрикос|нектарин|хурм|слив|довча/, 'peach', '#F2A155'], [/авокадо/, 'pear', '#4F7A34'], [/кокос/, 'coco', '#8A5A36'], [/арбуз|дын/, 'kiwi', '#D94452'], [/мангостан|дракон/, 'pome', '#A8326E'], [/семеренко|гринн|зел/, 'apple', '#86B53C'], [/яблок/, 'apple', '#D9443A']];
  const VEG = [[/помидор|томат/, 'tomato', '#D8402E'], [/огур/, 'cuke', '#5C9A3C'], [/имбир/, 'ginger'], [/чеснок|лук/, 'onion', '#B9A36A'], [/перец/, 'chili', '#D23B22'], [/гриб|шампин/, 'mush', '#A58A66'], [/кукуруз/, 'corn', '#EDB92C']];

  const T = { // by product type first, then by drawing family
    milk: (p, v) => P.gable({ b: '#F7FAF9', a: '#4E8FD9', k: 'drop', s: '#fff', cap: '#2F6FC0' }), milkshake: (p, v) => P.brick({ b: v.k ? lt(v.col, .55) : '#F6E3C8', a: v.k ? v.col : '#C98635', k: v.k || 'drop', s: v.k ? '#fff' : W, cap: 0 }), 'plant-milk': (p, v) => P.brick({ b: '#F1EBDD', a: v.k ? v.col : '#7E9A3A', k: v.k ? v.k : 'leaf', s: '#fff' }),
    kefir: () => P.gable({ b: '#F7FAF9', a: '#2F9C93', k: 'drop', s: '#fff', cap: '#1F7D75' }), cream: () => P.gable({ b: '#FFF8E6', a: '#D9A23A', k: 'drop', s: '#fff', cap: '#B8821E' }), 'condensed-milk': () => P.tin({ b: '#2C6FB5', a: W, k: 'drop', s: '#2C6FB5' }),
    yogurt: (p, v) => P.cup({ b: '#FFFFFF', a: v.k ? lt(v.col, .72) : '#DCEBF7', k: v.k || 'drop', s: v.k ? v.col : '#4E8FD9', lid: v.k ? lt(v.col, .3) : '#BFD9EF' }), 'sour-drink': (p, v) => P.shamp({ b: '#FFFFFF', a: lt(v.col, .6), k: v.k || 'drop', s: v.col, cap: v.col }), 'curd-snack': (p, v) => P.bar({ b: v.k ? lt(v.col, .25) : '#6B3F25', a: W, k: v.k || 'drop', s: v.k ? v.col : '#6B3F25' }),
    dairy: (p, v) => P.tub({ b: '#FFFFFF', a: '#E4F0FA', k: 'drop', s: '#4E8FD9', lid: '#5E9BD8' }), butter: () => G.butter({ b: '#2F7D5B', k: 'leaf' }), cheese: (p, v) => /творожн|плавлен|рикотт|маскарпон|cream/.test(v.s) ? P.tub({ b: '#FFFFFF', a: '#FFF3C9', k: v.k && v.k !== 'cheese' && v.k !== 'van' ? v.k : 'cheese', s: v.k && v.k !== 'cheese' && v.k !== 'van' ? v.col : '#F0B731', lid: '#F0C24A' }) : G.cheese({}),
    eggs: () => G.eggs(), water: (p, v) => /стекл/.test(v.s) ? P.glass({ b: /сильногаз|газирован/.test(v.s) && !/негаз/.test(v.s) ? '#7FBF9A' : '#A9D7EA', a: '#F4FAFC', k: 'drop', s: '#2F8FC4', cap: '#D7DEE0' }) : P.pet({ b: '#B9E0F0', a: '#F4FAFC', k: 'drop', s: '#2F8FC4', cap: /негаз|без газа/.test(v.s) ? '#2B5CA8' : '#2F9C93', gas: /газ/.test(v.s) && !/негаз|без газа/.test(v.s) }),
    juice: (p, v) => p.qty && p.qty <= 330 ? P.brick(Object.assign(juicy(v), { cap: 0 })) : /стекл/.test(v.s) ? P.glass(juicy(v)) : P.gable(Object.assign(juicy(v), { cap: '#F4F6F2' })),
    'soft-drink': (p, v) => p.qty && p.qty <= 330 && !/стекл/.test(v.s) || /банк|ж\/б/.test(v.s) ? P.can({ b: v.col, a: W, k: v.k || 'bubble', s: v.col }) : small(p) && /стекл|natakhtari|натахтар|лимонад/.test(v.s) ? P.glass({ b: mix(v.col, '#ffffff', .25), a: W, k: v.k || 'bubble', s: v.col }) : P.pet({ b: mix(v.col, '#ffffff', .28), a: W, k: v.k || 'bubble', s: v.col, cap: dk(v.col, .2), gas: 1 }),
    cola: (p, v) => p.qty && p.qty <= 330 ? P.can({ b: '#B3261E', a: W, k: 'cola', s: '#B3261E' }) : P.pet({ b: '#4A1F16', a: '#B3261E', k: 'cola', s: '#fff', cap: '#B3261E', gas: 1 }), energy: (p, v) => P.can({ b: v.k ? dk(v.col, .3) : '#1D2B3A', a: v.k ? lt(v.col, .2) : '#C5D0D8', k: 'star', s: '#fff' }), kvass: () => P.pet({ b: '#7A4520', a: '#F6E3B8', k: 'wheat', s: '#8A5420', cap: '#8A2B1E' }),
    'iced-tea': (p, v) => P.pet({ b: mix(v.col, '#C97A2B', .5), a: W, k: v.k && v.k !== 'leaf' ? v.k : 'leaf', s: v.k && v.k !== 'leaf' ? v.col : '#3F9E5B', cap: '#3F7D4B' }), 'iced-coffee': () => P.cup({ b: '#8A5A36', a: W, k: 'bean', s: '#6B4226', lid: '#F3F6F4' }),
    coffee: (p, v) => /зёрн|зерн|don/.test(v.s) || p.qty >= 400 ? P.pouch({ b: '#4A2C1B', a: W, k: 'bean', s: '#6B4226' }) : /пакетик|3 ?в ?1|порцион|капсул|sachet|×/.test(v.s) ? P.box({ b: '#8A2B1E', a: W, k: 'bean', s: '#6B4226' }) : /пакет|молот|м\/у/.test(v.s) ? P.pouch({ b: '#6B4226', a: W, k: 'bean', s: '#6B4226' }) : P.jar({ b: '#6B3F25', a: W, k: 'bean', s: '#6B4226', cap: '#2B1A10' }),
    cocoa: () => P.tin({ b: '#6B3F25', a: W, k: 'choco', s: '#6B3F25' }), chicory: () => P.pouch({ b: '#7A5A2E', a: W, k: 'leaf', s: '#5C7A2E' }), tea: (p, v) => P.box({ b: /зел|yashil|green/.test(v.s) ? '#3E8E57' : /фито|трав|каркад/.test(v.s) ? '#8A5E9C' : '#8C2F2A', a: W, k: v.k && !['leaf', 'sea', 'bean'].includes(v.k) ? v.k : 'leaf', s: v.k && !['leaf', 'sea', 'bean'].includes(v.k) ? v.col : '#3F9E5B' }),
    chocolate: (p, v) => /батончик|протеин/.test(v.s) ? P.bar({ b: v.k === 'choco' || !v.k ? '#6B3F25' : v.col, a: W, k: v.k || 'choco', s: v.k ? v.col : '#6B3F25' }) : P.tablet({ b: v.k && v.k !== 'choco' && v.k !== 'van' ? v.col : HUES[hash(p.brand || '') % HUES.length], a: W, k: v.k || 'choco', s: v.k ? v.col : '#6B3F25', c: /бел/.test(v.s) ? '#F1E3C0' : /молочн/.test(v.s) ? '#8A5636' : '#4A2919' }),
    sweets: (p, v) => /батончик|twix|snickers|mars|bounty|вафельн/.test(v.s) ? P.bar({ b: v.k ? v.col : HUES[hash(p.brand || p.name) % HUES.length], a: W, k: v.k || 'choco', s: v.k ? v.col : '#6B3F25' }) : /халва|сумалак|щербет|пахлав/.test(v.s) ? P.tub({ b: '#E8D2A6', a: W, k: 'nut', s: '#A8713A', lid: '#C98635' }) : P.flat({ b: v.k ? v.col : '#A8385E', a: W, k: v.k || 'heart', s: v.k ? v.col : '#A8385E' }),
    candies: (p, v) => /чупа|chupa|леденец|lollipop/.test(v.s) ? G.lolly({ s: v.k ? v.col : '#E0394F' }) : P.pillow({ b: v.k ? v.col : '#D98A1E', a: W, k: v.k || 'cara', s: v.k ? v.col : '#C2423A' }), gum: (p, v) => G.gum({ b: v.k ? v.col : '#2F8FC4', a: W, k: v.k || 'leaf', s: v.k ? v.col : '#3F9E5B' }), marmalade: (p, v) => P.pillow({ b: '#EFB92C', a: W, k: v.k || 'heart', s: v.k ? v.col : '#D33A6E' }),
    biscuits: (p, v) => P.flat({ b: v.k ? v.col : '#C98635', a: W, k: v.k || 'wheat', s: v.k ? v.col : '#B5772A' }), crackers: () => P.flat({ b: '#E0A33A', a: W, k: 'wheat', s: '#B5772A' }), pastry: () => G.croissant(), cakes: (p, v) => p.qty && /шт/.test(v.s) ? P.flat({ b: v.k ? v.col : '#C2423A', a: W, k: v.k || 'choco', s: v.k ? v.col : '#6B3F25' }) : G.cake({ s: v.k ? v.col : '#C98635' }), bread: () => G.loaf(),
    chips: (p, v) => P.pillow({ b: v.k ? v.col : '#E0A21E', a: W, k: v.k || 'star', s: v.k ? v.col : '#D98A1E' }), popcorn: (p, v) => P.pillow({ b: v.k ? v.col : '#D98A1E', a: W, k: v.k || 'corn', s: v.k ? v.col : '#EDB92C' }), puffs: () => P.flat({ b: '#C9A05A', a: W, k: 'wheat', s: '#A8713A' }), nuts: (p, v) => P.pouch({ b: '#8A6A3A', a: W, k: /семеч|семен/.test(v.s) ? 'drop' : v.k && ['grape', 'blue', 'peach'].includes(v.k) ? v.k : 'nut', s: /семеч|семен/.test(v.s) ? '#5A4A38' : v.k && ['grape', 'blue', 'peach'].includes(v.k) ? v.col : '#A8713A' }), kurt: () => P.pouch({ b: '#EDE6D6', a: '#8FB8C9', k: 'bubble', s: '#FFFFFF' }), seaweed: () => P.pillow({ b: '#24523F', a: W, k: 'leaf', s: '#2F6B4F' }),
    canned: (p, v) => p.unit === 'g' && /ж\/б|банк/.test(v.s) || /горош|кукуруз|фасол/.test(v.s) ? P.tin({ b: v.col, a: W, k: v.k || 'tomato', s: v.col }) : P.jar({ b: mix(v.col, '#ffffff', .15), k: v.k || 'tomato', s: v.col, cap: '#D9A23A' }), pickles: (p, v) => P.jar({ b: '#A9BF6A', k: v.k || 'cuke', s: v.k ? v.col : '#5C9A3C', cap: '#3F7D4B' }), mushrooms: () => P.jar({ b: '#CDBB98', k: 'mush', s: '#A58A66', cap: '#8A6A3A' }), 'veg-spread': () => P.jar({ b: '#C9692E', k: 'chili', s: '#D23B22', cap: '#8A2B1E' }), jam: (p, v) => P.jar({ b: v.col, k: v.k || 'rasp', s: v.col, cap: '#F4F0E4' }), honey: () => P.jar({ b: '#E5A62A', k: 'honey', s: '#DE9B1C', cap: '#8A5A1E' }), 'nut-spread': () => P.jar({ b: '#6B3F25', k: 'nut', s: '#A8713A', cap: '#F4F6F2' }),
    'stewed-meat': () => P.tin({ b: '#A83A2C', a: W, k: 'bbq', s: '#9E432B' }), pate: () => P.tinflat({ b: '#C98635', a: '#F6E3C8', k: 'fish', s: '#8A5A36' }), fish: (p, v) => p.perKg ? G.fishw() : /филе|слабосол|копч|пресерв|кусоч/.test(v.s) ? P.flat({ b: '#2F6F9E', a: W, k: 'fish', s: '#2F6F9E' }) : /стекл|икра/.test(v.s) ? P.jar({ b: '#E07A3A', k: 'fish', s: '#E0633A', cap: '#2F6F9E' }) : P.tinflat({ b: '#2F6F9E', a: '#E4F0F6', k: 'fish', s: '#2F6F9E' }), seafood: (p, v) => P.pillow({ b: '#2F8FC4', a: W, k: 'crab', s: '#E8603F' }),
    sauce: (p, v) => /паста|песто|урбеч/.test(v.s) && p.unit === 'g' ? P.jar({ b: v.col, k: v.k || 'tomato', s: v.col, cap: '#D9A23A' }) : P.pump0(v), ketchup: (p, v) => /паста/.test(v.s) ? (/пакет|дой/.test(v.s) ? P.pouch({ b: '#D8402E', a: W, k: 'tomato', s: '#D8402E' }) : P.jar({ b: '#C9341F', k: 'tomato', s: '#D8402E', cap: '#F4F6F2' })) : P.pouch({ b: '#D8402E', a: W, k: v.k === 'chili' || v.k === 'bbq' ? v.k : 'tomato', s: '#D8402E' }), mayonnaise: (p, v) => /ведр/.test(v.s) || p.qty >= 700 ? P.tub({ b: '#FFFDF2', a: '#FBE9A8', k: 'drop', s: '#D9A23A', lid: '#2F7D5B' }) : P.pouch({ b: '#F6E7A6', a: W, k: 'drop', s: '#D9A23A' }), seasoning: (p, v) => P.pouch({ b: v.k ? v.col : '#D98A1E', a: W, k: v.k || 'leaf', s: v.k ? v.col : '#5C9A3C' }), stock: () => P.box({ b: '#E0A21E', a: W, k: 'chick', s: '#C98635' }), vinegar: (p, v) => P.glass({ b: /бальзам|красн/.test(v.s) ? '#5A2A24' : '#E3D08A', a: W, k: v.k || 'grape', s: v.k ? v.col : '#7B3F92', cap: '#2B3A33' }), spices: (p, v) => P.pouch({ b: v.k ? v.col : '#A8713A', a: W, k: v.k || 'leaf', s: v.k ? v.col : '#5C9A3C' }), baking: () => P.pouch({ b: '#E9EEF1', a: '#D98A1E', k: 'star', s: '#fff' }),
    margarine: () => P.tub({ b: '#F4DF7C', a: W, k: 'star', s: '#E0A21E', lid: '#FFFFFF' }), 'frozen-veg': () => P.pillow({ b: '#3F8F5B', a: W, k: 'leaf', s: '#5C9A3C' }),
    oil: () => P.pet({ b: '#F3C73A', a: '#3F7D4B', k: 'star', s: '#F6D94A', cap: '#C9A21E' }), 'olive-oil': () => P.glass({ b: '#8FA03A', a: W, k: 'olive', s: '#6E7F33', cap: '#2B3A20' }), 'corn-oil': () => P.pet({ b: '#F0BC2E', a: W, k: 'corn', s: '#EDB92C', cap: '#3F7D4B' }), 'other-oil': (p, v) => P.glass({ b: '#D9A93A', a: W, k: v.k || 'nut', s: v.k ? v.col : '#A8713A', cap: '#2B3A20' }),
    rice: () => P.sack({ b: '#F4EBD5', a: '#C2423A', k: 'wheat', s: '#fff' }), buckwheat: () => P.sack({ b: '#E6D2B2', a: '#6B4A2A', k: 'wheat', s: '#F1E2C6' }), groats: () => P.sack({ b: '#EFE2C4', a: '#B5772A', k: 'wheat', s: '#fff' }), semolina: () => P.sack({ b: '#FBF6E6', a: '#D9A23A', k: 'wheat', s: '#fff' }), flour: (p, v) => P.sack({ b: '#FAF8F1', a: /кукуруз/.test(v.s) ? '#EDB92C' : /ржан/.test(v.s) ? '#8A5A36' : '#2C6FB5', k: 'wheat', s: '#fff' }), sugar: () => P.sack({ b: '#FFFFFF', a: '#2C6FB5', k: 'star', s: '#fff' }), salt: () => P.sack({ b: '#EEF4F7', a: '#4F7C96', k: 'bubble', s: '#CFE3EE' }), sweetener: () => P.jar({ b: '#F2F6F4', a: '#CFEBD8', k: 'leaf', s: '#3F9E5B', cap: '#3F9E5B' }),
    pasta: (p, v) => P.pillow({ b: /барилла|barilla/.test(v.s) ? '#2C5FA8' : '#D9A23A', a: W, k: 'wheat', s: '#C98B1E' }), noodles: (p, v) => /рисов|фунчоз|удон|кускус/.test(v.s) ? P.pillow({ b: '#C2423A', a: W, k: 'wheat', s: '#C98B1E' }) : G.noodles({ b: v.k ? v.col : '#C2423A', a: W, k: v.k || 'chili', s: v.k ? v.col : '#D23B22' }), porridge: (p, v) => P.box({ b: v.k ? v.col : '#D98A1E', a: W, k: v.k || 'wheat', s: v.k ? v.col : '#B5772A' }),
    'baby-food': (p, v) => /сок|нектар|напиток|вода|коктейл/.test(v.s) ? P.brick({ b: v.k ? lt(v.col, .35) : '#8FD0C4', a: W, k: v.k || 'heart', s: v.k ? v.col : '#E0697A', cap: 0 }) : /каша|хлоп|печень/.test(v.s) ? P.box({ b: '#8FCFD9', a: W, k: v.k || 'wheat', s: v.k ? v.col : '#C98635' }) : P.spout({ b: '#9FD8CE', a: W, k: v.k || 'heart', s: v.k ? v.col : '#E0697A', cap: v.k ? v.col : '#EF8A1C' }), formula: () => P.drum({ b: '#5FA9D9', a: W, k: 'heart', s: '#E0697A', cap: '#F4F6F2' }),
    'ice-cream': (p, v) => /ведр|ванноч|стакан|рожок|480|л(?![а-я])/.test(v.s) && p.qty > 200 ? P.tub({ b: v.k ? lt(v.col, .4) : '#F3E3B0', a: W, k: v.k || 'van', s: v.k ? v.col : '#E9CF8C', lid: '#FFFFFF' }) : G.icecream({ s: v.k && v.k !== 'choco' ? lt(v.col, .35) : '#F6E9CC' }), fries: () => P.pillow({ b: '#2C6FB5', a: W, k: 'star', s: '#EDB92C' }), ready: () => P.flat({ b: '#5B7F2B', a: W, k: 'tomato', s: '#D8402E' }),
    sausage: () => G.sausage(), meat: () => G.meat(), chicken: () => G.chicken(), nuggets: () => P.pillow({ b: '#D98A1E', a: W, k: 'chick', s: '#C98635' }),
    fruit: (p, v) => { const x = FRUIT.find(y => y[0].test(v.s)); return x ? G.fruit(x[1], x[2]) : G.fruit('apple', '#86B53C'); }, vegetable: (p, v) => { const x = VEG.find(y => y[0].test(v.s)); return x ? (x[1] === 'ginger' ? G.ginger() : G.fruit(x[1], x[2])) : G.fruit('tomato', '#D8402E'); },
    'toilet-paper': () => G.rolls(), paper: (p, v) => /полотенц/.test(v.s) ? G.towel() : P.flat({ b: '#8FC7B0', a: W, k: 'leaf', s: '#3F9E5B' }), wipes: (p, v) => P.flat({ b: '#6FB7D9', a: W, k: v.k || 'drop', s: v.k ? v.col : '#2F8FC4' }), cotton: () => G.cottonpads(), pads: (p, v) => P.flat({ b: '#C77FA8', a: W, k: v.k || 'leaf', s: v.k ? v.col : '#3F9E5B' }), tampons: () => P.box({ b: '#C77FA8', a: W, k: 'drop', s: '#C77FA8' }), nappies: () => P.sack({ b: '#A7D3EE', a: W, k: 'heart', s: '#E0697A' }),
    shampoo: (p, v) => P.shamp({ b: v.k ? v.col : HUES[hash(p.brand || '') % HUES.length], a: W, k: v.k || 'bubble', s: v.k ? v.col : '#2F8FC4', cap: '#F4F6F2' }), 'shower-gel': (p, v) => P.shamp({ b: v.k ? v.col : '#2F6F9E', a: W, k: v.k || 'bubble', s: v.k ? v.col : '#2F8FC4', cap: '#22333C' }), 'hair-care': () => P.aero({ b: '#8A5E9C', a: W, k: 'star', s: '#8A5E9C' }), deodorant: (p, v) => /спрей|аэроз/.test(v.s) ? P.aero({ b: v.k ? v.col : HUES[hash(p.name) % HUES.length], a: W, k: v.k || 'bubble', s: v.k ? v.col : '#2F8FC4' }) : P.stick({ b: v.k ? v.col : HUES[hash(p.name) % HUES.length], k: v.k || 'bubble', s: '#fff' }), 'deo-spray': (p, v) => P.aero({ b: '#2F7D8C', a: W, k: v.k || 'leaf', s: v.k ? v.col : '#3F9E5B' }), 'body-care': (p, v) => P.tube({ b: '#F1D9C6', a: W, k: v.k || 'leaf', s: v.k ? v.col : '#3F9E5B' }), 'skin-care': (p, v) => P.tube({ b: '#CFE0EE', a: W, k: v.k || 'drop', s: v.k ? v.col : '#2F6F9E' }),
    soap: (p, v) => /жидк|крем-мыло[^,]*(?:мл|л\b)|suyuq/.test(v.s) || p.unit === 'ml' ? P.pump({ b: v.k ? lt(v.col, .3) : '#8FC7B0', a: W, k: v.k || 'bubble', s: v.k ? v.col : '#2F8FC4' }) : G.soap({ s: v.k ? lt(v.col, .4) : '#F0C6D0' }), toothpaste: (p, v) => P.tube({ b: '#FFFFFF', a: v.k === 'leaf' ? '#CDEBD8' : '#CFE4F4', k: v.k || 'leaf', s: v.k ? v.col : '#2C6FB5', cap: '#C2423A' }), toothbrush: p => G.brush({ b: HUES[hash(p.name) % HUES.length] }), shaving: (p, v) => /гель|пена|крем/.test(v.s) ? P.aero({ b: '#2C5FA8', a: W, k: 'bubble', s: '#2F8FC4' }) : G.razor({ b: HUES[hash(p.name) % HUES.length] }),
    laundry: (p, v) => /порошок|kukun/.test(v.s) ? P.sack({ b: '#2C6FB5', a: W, k: v.k || 'bubble', s: v.k ? v.col : '#2F8FC4' }) : /капсул|диски|салфетк/.test(v.s) ? P.tub({ b: '#6A5AAE', a: W, k: 'bubble', s: '#6A5AAE' }) : P.jug({ b: v.k ? v.col : '#2C6FB5', a: W, k: v.k || 'bubble', s: v.k ? v.col : '#2F8FC4', cap: '#F4F6F2' }), 'stain-remover': () => P.jug({ b: '#D33A6E', a: W, k: 'star', s: '#D33A6E', cap: '#F4F6F2' }),
    cleaner: (p, v) => /спрей|антижир|для стекол|стёкол|налёт|налет|триггер|курок/.test(v.s) ? P.spray({ b: '#8CCB6A', a: W, k: v.k || 'bubble', s: v.k ? v.col : '#2F8FC4' }) : /порошок/.test(v.s) ? P.drum({ b: '#2F9C93', a: W, k: v.k || 'bubble', s: v.k ? v.col : '#2F8FC4' }) : /подвеск|блок/.test(v.s) ? P.pillow({ b: '#2F8FC4', a: W, k: v.k || 'bubble', s: v.k ? v.col : '#2F8FC4' }) : /посуд/.test(v.s) ? P.shamp({ b: v.k ? v.col : '#8CCB3A', a: W, k: v.k || 'bubble', s: v.k ? v.col : '#5C9A3C', cap: '#F4F6F2' }) : P.jug({ b: v.k ? v.col : '#2F9C93', a: W, k: v.k || 'bubble', s: v.k ? v.col : '#2F8FC4', cap: '#F4F6F2' }), dishwasher: () => P.pouch({ b: '#2C5FA8', a: W, k: 'bubble', s: '#2F8FC4' }), 'air-freshener': (p, v) => P.aero({ b: v.k ? v.col : '#6AA6C9', a: W, k: v.k || 'lav', s: v.k ? v.col : '#8A74C2' }), bags: () => P.box({ b: '#3C4A52', a: W, k: 'leaf', s: '#3F9E5B' }),
    'pet-food': () => P.pouch({ b: '#7A4E9C', a: W, k: 'paw', s: '#7A4E9C' }), 'cat-food': () => P.pouch({ b: '#7A4E9C', a: W, k: 'paw', s: '#7A4E9C' })
  };
  P.pump0 = v => /соев/.test(v.s) ? P.glass({ b: '#3A1F16', a: W, k: 'bean', s: '#6B4226', cap: '#C2423A' }) : P.shamp({ b: v.k ? v.col : '#C2423A', a: W, k: v.k || 'chili', s: v.k ? v.col : '#D23B22', cap: '#F4F6F2' });
  const FAM = { milk: 'milk', kefir: 'kefir', yogurt: 'yogurt', butter: 'butter', cheese: 'cheese', eggs: 'eggs', juice: 'juice', water: 'water', soda: 'soft-drink', coffee: 'coffee', tea: 'tea', chocolate: 'chocolate', sweets: 'sweets', biscuit: 'biscuits', chips: 'chips', nuts: 'nuts', jar: 'canned', sauce: 'sauce', oil: 'oil', rice: 'rice', buckwheat: 'groats', flour: 'flour', pasta: 'pasta', noodles: 'noodles', cereal: 'porridge', babyjar: 'baby-food', tin: 'formula', icecream: 'ice-cream', sausage: 'sausage', beef: 'meat', chicken: 'chicken', fish: 'fish', apple: 'fruit', vegetable: 'vegetable', toilet: 'toilet-paper', pads: 'pads', nappy: 'nappies', shampoo: 'shampoo', soap: 'soap', toothpaste: 'toothpaste', laundry: 'laundry', dish: 'cleaner', pet: 'pet-food', tincan: 'stewed-meat', cake: 'cakes', loaf: 'bread', spices: 'spices', sugar: 'sugar', salt: 'salt', bottle: 'vinegar' };

  // where the pack is inside the 100 x 100 box (left, top, width, height; measured with getBBox), so that a drawing fills its frame the way a photo does
  const FIT = { aero: '36.6 8.6 26.8 85.7', bar: '9.6 37.5 83.8 50.8', box: '24.6 17.6 52.8 76.7', brick: '30.6 10.6 43.8 83.7', brush: '12.4 25.9 76.1 59.7', butter: '17.6 47.6 70.8 42.7', cake: '15.6 40.6 70.8 53.7', can: '33.6 11 32.8 83.3', cheese: '11.6 37.6 76.8 52.7', chicken: '5.2 26.6 87.2 55.7', cottonpads: '30.6 13.6 38.8 80.7', croissant: '11.4 37.6 77.2 44.3', cup: '26.1 33.4 47.8 60.9', drum: '25.6 17.6 48.8 76.7', eggs: '10.6 35.6 78.8 58.7', fishw: '9.6 47.6 78.8 36.7', flat: '11.6 42.6 80.8 47.7', fruit: '19.7 20.8 64.7 73.5', gable: '31.6 14.6 40.8 79.7', ginger: '17.3 46.7 68.2 39.4', glass: '37.6 3.6 24.8 90.7', gum: '12.3 35.6 75.7 49.6', icecream: '32.6 9.6 34.8 84.7', jar: '29.6 14.6 40.8 79.7', jug: '25.6 8.6 48.8 85.7', loaf: '13.6 43.6 72.8 50.7', lolly: '27.6 13.6 44.8 80.7', noodles: '24.6 11.6 50.8 82.7', pet: '34.6 4.6 30.8 89.7', pillow: '23.6 15.6 52.8 78.7', pouch: '24.6 16.6 50.8 77.7', pump: '30.6 11.6 38.8 82.7', razor: '29.6 13.6 40.8 80.7', rolls: '13.6 6.6 72.8 87.7', sack: '24.9 14.6 50.2 79.7', sausage: '10.1 40.9 82.1 45.4', shamp: '31.6 9.6 36.8 84.7', soap: '17.6 38.6 66.8 51.7', spout: '27.6 7.6 44.8 86.7', spray: '31.6 11.6 36.8 82.7', stick: '35.6 13.6 28.8 80.7', tablet: '18.6 22.4 67 68.7', tin: '26.6 20.2 46.8 74.1', tinflat: '15.6 54.6 68.8 38.7', towel: '30.6 8 38.8 86.3', tub: '18.6 37.6 62.8 56.7', tube: '9.7 42 83.5 47.7' };
  let last = ''; [P, G].forEach(set => Object.keys(set).forEach(k => { const fn = set[k]; set[k] = function () { last = k; return fn.apply(this, arguments); }; }));

  const old = ART.svg;
  ART.svg = function (p, size, cls) {
    if (!p || !p.real) return old(p, size, cls); // sample products (only in presentation mode) keep the first set
    const v = inside(p), fn = T[p.type] || T[FAM[p.fam]];
    let h; last = ''; try { h = fn ? fn(p, v) : P.box({ b: '#9FB3A8', a: W, k: v.k || 'star', s: v.k ? v.col : '#7E9A8C' }); } catch (err) { h = P.box({ b: '#9FB3A8', a: W, k: 'star', s: '#7E9A8C' }); }
    return '<svg class="' + (cls || '') + ' na" width="' + size + '" height="' + size + '" viewBox="' + (FIT[last] || '0 0 100 95') + '" preserveAspectRatio="xMidYMax meet" data-k="' + last + '" aria-hidden="true" focusable="false">' + h + '</svg>';
  };
  ART.pack = { P, G, T, SIGN, FL };
})();

;
/* js/parse-lite.js */
/* The few helpers of the product parser (parse.js) that the pages for visitors need: days and promotions.
   The parser itself is large, is needed only for the team's tools, and is loaded with them (js/app.js, loadAdmin). It puts its functions into the same object. */
(function (root) {
  'use strict';
  const P = root.NARX_PARSE = root.NARX_PARSE || {};
  P.dayStart = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
  P.promoStatus = function (v, today) {
    if (!v || (!v.from && !v.until)) return 'none';
    if (v.from && today < P.dayStart(v.from)) return 'upcoming';
    if (v.until && today > P.dayStart(v.until)) return 'expired'; // valid through the whole last day; never extended
    return 'active';
  };
  P.group = r => String(r || '').replace(/-(go|mahalla)$/, '');
})(window);

;