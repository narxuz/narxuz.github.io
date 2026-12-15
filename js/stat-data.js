/* Official statistics: average prices of selected goods at markets and in shops, Uzbekistan (whole country).
   Source: Statistics Agency of Uzbekistan, SIAT dataset 1.11.03.0001 "Динамика средних цен на отдельные товары на рынках и в магазинах",
   https://siat.stat.uz/data/1308/ — updated 16 Nov 2026, latest month October 2026. Values copied as published (sum, per kg unless stated).
   These are national averages, not the price in any particular bazaar or shop; NARX never uses them as a store price or in comparisons. */
window.NARX_STAT = {
  source: 'Statistics Agency of Uzbekistan (SIAT 1.11.03.0001)',
  url: 'https://siat.stat.uz/data/1308/?lang=ru',
  updated: '2026-11-16', month: '2026-10',
  // [id, name en, name ru, name uz, unit ('kg' | 'l' | '10pc'), Sep 2026, Oct 2026]
  rows: [
    ['potatoes', 'Potatoes', 'Картофель', 'Kartoshka', 'kg', 4991.4, 5302.6],
    ['onions', 'Onions', 'Лук репчатый', 'Piyoz', 'kg', 2899.6, 2965.4],
    ['carrots', 'Carrots', 'Морковь', 'Sabzi', 'kg', 5930.6, 5846.3],
    ['cabbage', 'Cabbage', 'Капуста', 'Karam', 'kg', 4148.1, 4312.2],
    ['tomatoes', 'Tomatoes', 'Помидоры', 'Pomidor', 'kg', 9349.9, 10461.7],
    ['cucumbers', 'Cucumbers', 'Огурцы', 'Bodring', 'kg', 7991.1, 9111.6],
    ['peppers', 'Bell peppers', 'Перец болгарский', 'Bulg‘or qalampiri', 'kg', 9060.1, 10023.7],
    ['eggplant', 'Aubergines', 'Баклажаны', 'Baqlajon', 'kg', 5913.4, 6571.7],
    ['garlic', 'Garlic', 'Чеснок', 'Sarimsoq', 'kg', 17726.3, 17572.4],
    ['pumpkin', 'Pumpkin', 'Тыква', 'Qovoq', 'kg', 4733.7, 4510.5],
    ['apples', 'Apples', 'Яблоки', 'Olma', 'kg', 13646.2, 13160.4],
    ['pears', 'Pears', 'Груши', 'Nok', 'kg', 19656.3, 19672.0],
    ['grapes', 'Grapes', 'Виноград', 'Uzum', 'kg', 14029.6, 13831.6],
    ['lemons', 'Lemons', 'Лимоны', 'Limon', 'kg', 46200.2, 38581.5],
    ['melon', 'Melon', 'Дыня', 'Qovun', 'kg', 4479.8, 4633.7],
    ['watermelon', 'Watermelon', 'Арбуз', 'Tarvuz', 'kg', 2786.3, 3077.9],
    ['raisins', 'Raisins', 'Кишмиш', 'Mayiz (kishmish)', 'kg', 59872.4, 59482.1],
    ['beef', 'Beef', 'Говядина', 'Mol go‘shti', 'kg', 127857.3, 129339.9],
    ['mutton', 'Mutton', 'Баранина', 'Qo‘y go‘shti', 'kg', 138080.5, 139822.3],
    ['poultry', 'Poultry', 'Мясо птицы', 'Parranda go‘shti', 'kg', 34359.7, 34693.0],
    ['fish', 'Fish (all kinds)', 'Рыба всякая', 'Baliq (har xil)', 'kg', 46435.5, 45888.9],
    ['milk', 'Fresh milk', 'Молоко свежее', 'Yangi sut', 'l', 8065.3, 8109.6],
    ['eggs', 'Eggs', 'Яйца', 'Tuxum', '10pc', 13452.6, 14101.2],
    ['butter', 'Butter', 'Масло сливочное', 'Sariyog‘', 'kg', 91095.9, 90464.8],
    ['sunflower-oil', 'Sunflower oil', 'Масло подсолнечное', 'Kungaboqar yog‘i', 'l', 21979.7, 22004.9],
    ['cotton-oil', 'Cottonseed oil', 'Масло хлопковое', 'Paxta yog‘i', 'l', 20559.9, 20626.4],
    ['rice', 'Rice', 'Рис', 'Guruch', 'kg', 16029.8, 16003.1],
    ['flour-top', 'Wheat flour, top grade', 'Мука пшеничная высшего сорта', 'Bug‘doy uni, oliy nav', 'kg', 9924.4, 9960.9],
    ['flour-first', 'Wheat flour, first grade', 'Мука пшеничная первого сорта', 'Bug‘doy uni, birinchi nav', 'kg', 6607.3, 6630.3],
    ['bread', 'Wheat bread (first-grade flour)', 'Хлеб пшеничный из муки 1-го сорта', 'Bug‘doy noni (1-nav un)', 'kg', 6305.9, 6313.0],
    ['sugar', 'Sugar', 'Сахар песок', 'Shakar', 'kg', 12963.0, 12660.2],
    ['beans', 'Beans', 'Фасоль', 'Loviya', 'kg', 19261.1, 19312.8],
    ['peas', 'Peas', 'Горох', 'No‘xat', 'kg', 21397.8, 21367.5],
    ['mung', 'Mung beans', 'Маш', 'Mosh', 'kg', 20529.8, 20186.8]
  ]
};
