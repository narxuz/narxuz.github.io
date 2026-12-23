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
    'intro.tab': ['NARX — Compare grocery prices. Shop smarter.', 'NARX — Сравнивайте цены на продукты. Покупайте выгоднее.', 'NARX — Oziq-ovqat narxlarini solishtiring. Oqilona xarid qiling.'],
    'intro.label': ['The NARX shop is opening', 'Магазин NARX открывается', 'NARX do‘koni ochilmoqda'],
    'intro.wait': ['Loading prices…', 'Загружаем цены…', 'Narxlar yuklanmoqda…'],
    'intro.skip': ['Go to the site', 'Перейти на сайт', 'Saytga o‘tish'],
    'boot.lost': ['The connection broke and the page did not load completely.', 'Связь прервалась, страница загрузилась не полностью.', 'Aloqa uzildi, sahifa to‘liq yuklanmadi.'],
    'boot.again': ['Reload', 'Обновить', 'Yangilash'],
    'intro.replay': ['Replay intro', 'Показать заставку', 'Kirishni qayta ko‘rish']
  };
})(window);
