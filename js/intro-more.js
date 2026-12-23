/* What the rest of the site takes from the opening screen: its words in the common dictionary, the New Year count, the picture of the basket, and "Replay intro". */
(function () {
  'use strict';
  const N = window.NARX, O = window.NARX_OPEN;
  Object.assign(window.NARX_I18N.T, window.NARX_I18N_INTRO);
  N.intro = () => O.show(); N.introSeen = () => O.seen();
  // New Year greeting: days left to 1 January in December, a happy-new-year wish in January (local date)
  N.nyCount = function (now) {
    const d = now || new Date(), y = d.getFullYear(), m = d.getMonth();
    if (m === 0 && d.getDate() <= 20) return { y };
    if (m !== 11) return null;
    const n = Math.round((new Date(y + 1, 0, 1) - new Date(y, m, d.getDate())) / 864e5), f = N.t('win.dayForms').split('|'), k = n % 10, h = n % 100;
    return { n, w: f.length < 3 ? (f[n === 1 ? 0 : f.length - 1]) : (k === 1 && h !== 11 ? f[0] : k >= 2 && k <= 4 && (h < 12 || h > 14) ? f[1] : f[2]) };
  };
  N.nyGreet = function (now) {
    const c = N.nyCount(now); if (!c) return '';
    return c.y ? N.t('win.nyHappy', { y: c.y }) : c.n <= 1 ? N.t('win.nyTomorrow') : N.t('win.nyDays', c);
  };
  // the same basket, standing empty on the Smart Basket page, in the empty side cart and on the "not found" page
  N.basketArt = () => '<img class="bk-art" src="brand/intro/basket.webp" width="376" height="357" alt="" decoding="async">';
})();
