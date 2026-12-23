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
