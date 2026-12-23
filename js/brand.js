/* NARX brand system: symbol + custom wordmark as vector paths. */
(function (root) {
  const C = { forest: '#0F3D2E', lime: '#C5F04E', paper: '#F7F5EF', ink: '#191C1A' };
  // Symbol: a basket whose rim doubles as a balance beam, holding three products of descending height
  // (a falling price chart); the lowest, lime product marks the best price.
  function symbol(o) {
    o = o || {};
    const f = o.fg || C.forest, a = o.accent || C.lime, cut = o.cut || 'transparent';
    return '<path d="M17.4 5.5h4.2v4.3c2.6.9 3.9 2.9 3.9 5.6V27h-12V15.4c0-2.7 1.3-4.7 3.9-5.6z" fill="' + f + '"/>' +
      '<circle cx="33.5" cy="20" r="7" fill="' + f + '"/>' +
      '<rect x="43" y="17" width="10" height="10" rx="2.6" fill="' + a + '"/>' +
      '<rect x="5" y="29.5" width="54" height="6" rx="3" fill="' + f + '"/>' +
      '<path d="M11.5 38h41l-4.3 17.2A3.6 3.6 0 0 1 44.7 58H19.3a3.6 3.6 0 0 1-3.5-2.8z" fill="' + f + '"/>' +
      '<path d="M17.6 47.6h28.8" stroke="' + (o.cutColor || C.paper) + '" stroke-width="2.6" stroke-linecap="round"' + (o.noCut ? ' opacity="0"' : '') + '/>';
  }
  // Wordmark: custom geometric letterforms (no font dependency), cap height 40, width 150
  const WORD = '<path d="M0 40V0h9.2l14.6 23.4V0H33v40h-9.2L9.2 16.6V40z"/>' +
    '<path fill-rule="evenodd" d="M52 0h10.4L76.6 40h-9.8l-2.6-7.6H50.2L47.6 40h-9.8zm-0.9 24.6h10.6L57.2 11z"/>' +
    '<path fill-rule="evenodd" d="M81 0h17.6a12.6 12.6 0 0 1 5.5 23.9L112 40h-10.4l-7-14.6H90.2V40H81zm9.2 7.8v9.8h7.9a4.9 4.9 0 0 0 0-9.8z"/>' +
    '<path d="M116 0h10.6l6.6 12.4L139.8 0h10.6l-11.8 20 11.8 20h-10.6l-6.6-12.4-6.6 12.4H116l11.8-20z"/>';
  function wordmark(fill) { return '<g fill="' + fill + '">' + WORD + '</g>'; }
  function horizontal(o) { // symbol + wordmark, viewBox 0 0 260 64
    o = o || {};
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 252 64" role="img" aria-label="NARX">' + symbol(o) + '<g transform="translate(76 12) scale(1.1)">' + wordmark(o.word || o.fg || C.forest) + '</g></svg>';
  }
  function stacked(o) {
    o = o || {};
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 190" role="img" aria-label="NARX"><g transform="translate(52 0) scale(1.5)">' + symbol(o) + '</g><g transform="translate(25 120) scale(1)">' + wordmark(o.word || o.fg || C.forest) + '</g></svg>';
  }
  function sym(o) { o = o || {}; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="NARX">' + symbol(o) + '</svg>'; }
  function appIcon(o) {
    o = o || {}; const r = o.r == null ? 14 : o.r;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="' + r + '" fill="' + C.forest + '"/><g transform="translate(8.6 7.6) scale(0.73)">' + symbol({ fg: C.paper, cutColor: C.forest }) + '</g></svg>';
  }
  // the logo of the header and the footer: the colours follow the text around it
  function lockup(h, cut) {
    const s = symbol({ fg: 'currentColor', cutColor: '__CUT__' }).replace('stroke="__CUT__"', 'style="stroke:' + (cut || 'var(--logo-cut, var(--bg))') + '"');
    return '<svg class="logo-svg" height="' + h + '" viewBox="0 0 252 64" role="img" aria-label="NARX">' + s + '<g transform="translate(76 12) scale(1.1)">' + wordmark('currentColor') + '</g></svg>';
  }
  root.NARX_BRAND = { C, lockup, symbol, wordmark, horizontal, stacked, sym, appIcon };
})(typeof window !== 'undefined' ? window : globalThis);
