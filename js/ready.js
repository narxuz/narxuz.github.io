/* The last script: the page stands. The opening screen may light its window; what lies further down the page is finished behind it. */
(function () {
  const R = document.documentElement, O = window.NARX_OPEN; R.classList.add('ready');
  if (window.NARX_FIRST && window.NARX_FIRST.kept) { window.NARX_FIRST.kept = null; window.NARX_FIRST.still(); addEventListener('hashchange', () => R.classList.remove('kept'), { once: true }); } // a page that was put back stands still; the next one may come in as always
  if (O) O.ready();
})();
