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
