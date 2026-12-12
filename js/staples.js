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
