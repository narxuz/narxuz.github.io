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
