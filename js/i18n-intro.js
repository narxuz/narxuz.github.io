/* What is needed before the rest of the site has loaded: the language of the visit and the words of the opening screen (EN / RU / UZ).
   The words join the common dictionary as soon as it is there (js/intro-more.js). */
(function (root) {
  'use strict';
  // the first visit opens in the language of the phone or computer; the choice made in the menu is remembered
  root.NARX_DEVICE_LANG = function () {
    for (const l of (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])) {
      const c = String(l).toLowerCase(), k = c.slice(0, 2);
      if (k === 'uz') return /cyrl/.test(c) ? 'uzc' : 'uz'; if (k === 'ru' || k === 'en') return k; if (/^(kk|ky|tg|be|uk|az|hy|tk|tt)$/.test(k)) return 'ru';
    }
    return 'en';
  };
  root.NARX_I18N_INTRO = {
    'intro.title': ['What does your basket cost?', 'Сколько стоит ваша корзина?', 'Savatingiz qancha turadi?'],
    'intro.swipe': ['Swipe right to find out', 'Проведите вправо и узнайте', 'O‘ngga suring va bilib oling'],
    'intro.handle': ['Fill the basket', 'Наполнить корзину', 'Savatni to‘ldirish'],
    'intro.kbd': ['Drag the handle, use the arrow keys, or press Enter to fill the basket at once', 'Перетащите ползунок, используйте стрелки или нажмите Enter, чтобы наполнить корзину сразу', 'Tutqichni suring, strelkalardan foydalaning yoki savatni birdan to‘ldirish uchun Enter tugmasini bosing'],
    'intro.skip': ['Skip', 'Пропустить', 'O‘tkazib yuborish'],
    'intro.empty': ['The basket is empty', 'Корзина пока пуста', 'Savat hozircha bo‘sh'],
    'intro.count': ['{n} of {m} in the basket', 'В корзине {n} из {m}', 'Savatda {m} tadan {n} ta'],
    'intro.full': ['The basket is full', 'Корзина собрана', 'Savat to‘ldi'],
    'intro.max': ['<s>{x} UZS</s> at the highest prices', '<s>{x} сум</s> по самым высоким ценам', '<s>{x} so‘m</s> eng yuqori narxlarda'],
    'intro.diff': ['Difference|{d} UZS', 'Разница|{d} сум', 'Farqi|{d} so‘m'],
    'intro.live': ['{n} items at the lowest prices: {s} UZS. The same items at the highest prices: {x} UZS.', 'Товаров: {n}, по самым низким ценам {s} сум. Те же товары по самым высоким ценам: {x} сум.', '{n} ta mahsulot, eng past narxlarda {s} so‘m. Xuddi shu mahsulotlar eng yuqori narxlarda: {x} so‘m.'],
    'intro.src': ['Prices of Korzinka, Makro, Baraka Market and Magnit, {d}', 'Цены Korzinka, Makro, Baraka Market и Magnit, {d}', 'Korzinka, Makro, Baraka Market va Magnit narxlari, {d}'],
    'intro.cur': ['UZS', 'сум', 'so‘m'],
    'intro.lang': ['Language', 'Язык', 'Til'],
    'intro.days': ['day|days', 'день|дня|дней', 'kun'],
    'intro.ny': ['{n} {w} to New Year', 'До Нового года {n} {w}', 'Yangi yilgacha {n} {w} qoldi'],
    'intro.mon': ['Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec', 'янв|фев|мар|апр|мая|июн|июл|авг|сен|окт|ноя|дек', 'yan|fev|mar|apr|may|iyn|iyl|avg|sen|okt|noy|dek'],
    'boot.lost': ['The connection broke and the page did not load completely.', 'Связь прервалась, страница загрузилась не полностью.', 'Aloqa uzildi, sahifa to‘liq yuklanmadi.'],
    'boot.again': ['Reload', 'Обновить', 'Yangilash'],
    'intro.replay': ['Replay intro', 'Показать заставку', 'Kirishni qayta ko‘rish']
  };
})(window);
