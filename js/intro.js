/* NARX signature intro: empty basket → drag to fill → basket carries the curtain away to reveal the homepage.
   The groceries are original, realistically shaded vector drawings (no photos). In the winter season (html.winter) the basket wears a ribbon bow, a fir
   sprig with baubles, and a string of lights hangs over the screen.
   Pure SVG + requestAnimationFrame, no libraries. Shown once per browser session, only when landing on Home. */
(function () {
  'use strict';
  const N = window.NARX, ART = window.NARX_ART;
  const KEY = 'narx.intro';
  N.introSeen = () => { try { return sessionStorage.getItem(KEY) === 'done'; } catch (e) { return false; } };
  const mark = () => { try { sessionStorage.setItem(KEY, 'done'); } catch (e) { } };

  // Stage geometry (viewBox 0 0 900 470). Basket rim centre travels from BX0 to BX1 as progress goes 0 → 1.
  const BX0 = 260, BX1 = 600, RIMY = 292;
  const bx = p => BX0 + (BX1 - BX0) * p;
  // Items: drawing, slot relative to rim centre (x, bottom y), size, final rotation. Array order = drawing order (back → front).
  const ITEMS = [
    { k: 'oil', a: () => REAL.oil(), x: -96, y: 32, s: 172, r: -6, o: 2 },
    { k: 'milk', a: () => REAL.milk(), x: -36, y: 30, s: 172, r: 0, o: 0 },
    { k: 'rice', a: () => REAL.rice(), x: 34, y: 34, s: 160, r: 4, o: 1 },
    { k: 'bread', a: () => REAL.bread(), x: 104, y: 26, s: 150, r: -14, o: 3 },
    { k: 'eggs', a: () => REAL.eggs(), x: -106, y: 44, s: 136, r: 0, o: 4 },
    { k: 'apple', a: () => REAL.apple(), x: -44, y: 44, s: 112, r: -8, o: 5 },
    { k: 'tomato', a: () => REAL.tomato(), x: 14, y: 46, s: 102, r: 0, o: 6 },
    { k: 'carrot', a: () => REAL.carrot(), x: 70, y: 40, s: 130, r: 24, o: 7 },
    { k: 'banana', a: () => REAL.banana(), x: 126, y: 38, s: 122, r: -12, o: 8 }
  ];
  const COUNT = ITEMS.length;
  // Each item: appears (pop) during [d-0.12, d], drops during [d, d+0.17]; d spaced so the last lands at p≈0.97.
  const drop = o => 0.14 + o * (0.68 / (COUNT - 1));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---------------------------------------------------------- realistic product art
     Original vector drawings (no photos): each fits a 100×100 box and stands on y≈95, like NARX_ART.
     Shading uses the shared gradients in realDefs(): irCyl (round bodies), irSph (round fruit), irV (top light). */
  const rnd = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  function realDefs() {
    const st = (o, c, a) => '<stop offset="' + o + '" stop-color="' + c + '"' + (a != null ? ' stop-opacity="' + a + '"' : '') + '/>';
    return '<linearGradient id="irCyl" x1="0" x2="1">' + st(0, '#000', .34) + st(.14, '#000', .08) + st(.27, '#fff', .42) + st(.38, '#fff', 0) + st(.76, '#000', .03) + st(1, '#000', .36) + '</linearGradient>' +
      '<radialGradient id="irSph" cx=".36" cy=".3" r=".8">' + st(0, '#fff', .6) + st(.2, '#fff', 0) + st(.66, '#000', 0) + st(1, '#000', .42) + '</radialGradient>' +
      '<linearGradient id="irV" x1="0" y1="0" x2="0" y2="1">' + st(0, '#fff', .28) + st(.5, '#fff', 0) + st(1, '#000', .2) + '</linearGradient>' +
      '<radialGradient id="irGs">' + st(0, '#000', .34) + st(1, '#000', 0) + '</radialGradient>' +
      '<linearGradient id="irOil" x1="0" y1="0" x2="0" y2="1">' + st(0, '#FCD85E') + st(.5, '#F0AE17') + st(1, '#C77F06') + '</linearGradient>' +
      '<linearGradient id="irCarrot" x1="0" x2="1">' + st(0, '#C9560A') + st(.35, '#F9973E') + st(.6, '#EE7A1C') + st(1, '#B54C08') + '</linearGradient>' +
      '<radialGradient id="irApple" cx=".42" cy=".38" r=".7">' + st(0, '#F2563F') + st(.55, '#C61F2A') + st(1, '#8A101D') + '</radialGradient>' +
      '<radialGradient id="irBlush" cx=".5" cy=".5" r=".5">' + st(0, '#F6C04A', .75) + st(1, '#F6C04A', 0) + '</radialGradient>' +
      '<radialGradient id="irTom" cx=".4" cy=".36" r=".72">' + st(0, '#FF6E4A') + st(.5, '#E1352A') + st(1, '#A21812') + '</radialGradient>' +
      '<radialGradient id="irEgg" cx=".38" cy=".3" r=".78">' + st(0, '#FFF6E8') + st(.55, '#F0D3AE') + st(1, '#C99B6A') + '</radialGradient>' +
      '<radialGradient id="irNon" cx=".5" cy=".46" r=".55">' + st(0, '#F7D58E') + st(.55, '#E4A452') + st(.85, '#C47A30') + st(1, '#9C5A1E') + '</radialGradient>' +
      '<linearGradient id="irBan" x1="0" y1="0" x2="0" y2="1">' + st(0, '#FCE277') + st(.55, '#F2C431') + st(1, '#C99A12') + '</linearGradient>' +
      '<linearGradient id="irLeaf" x1="0" y1="0" x2="1" y2="1">' + st(0, '#6CBF4E') + st(1, '#2E7A2C') + '</linearGradient>' +
      '<clipPath id="irRiceB"><path d="M27 24C26 40 25 70 26 88C26.5 92 29 94.5 33 94.5H67C71 94.5 73.5 92 74 88C75 70 74 40 73 24Z"/></clipPath>' +
      '<clipPath id="irRiceW"><rect x="34" y="31" width="32" height="31" rx="9"/></clipPath>';
  }
  const gs = rx => '<ellipse cx="50" cy="95" rx="' + rx + '" ry="4.5" fill="url(#irGs)"/>';
  const REAL = {
    oil() {
      const B = 'M45.5 15.5C45.5 22 34 25 34 35V47C34 51 36.2 52.5 36.2 56V86C36.2 91.5 40 95 45.5 95H54.5C60 95 63.8 91.5 63.8 86V56C63.8 52.5 66 51 66 47V35C66 25 54.5 22 54.5 15.5Z';
      let petals = '';
      for (let i = 0; i < 12; i++) petals += '<ellipse cx="50" cy="61.2" rx="1.5" ry="3.3" transform="rotate(' + i * 30 + ' 50 65.4)"/>';
      return gs(22) +
        '<path d="' + B + '" fill="url(#irOil)"/><path d="M45.5 15.5C45.5 19 44 21 41.2 22.6H58.8C56 21 54.5 19 54.5 15.5Z" fill="#FFF3C6" opacity=".6"/>' +
        '<path d="M34.6 48.5Q50 51.5 65.4 48.5M35.4 52.8Q50 55.6 64.6 52.8" stroke="#A86C04" stroke-width="1" fill="none" opacity=".45"/>' +
        '<rect x="36.2" y="58" width="27.6" height="25" fill="#FFFDF6"/><rect x="36.2" y="74.5" width="27.6" height="8.5" fill="#2F7D4A"/>' +
        '<g fill="#F4BE18">' + petals + '</g><circle cx="50" cy="65.4" r="3" fill="#6B3E12"/><circle cx="49" cy="64.5" r=".9" fill="#9A6127"/>' +
        '<rect x="41" y="77.4" width="18" height="1.6" rx=".8" fill="#fff" opacity=".9"/><rect x="44" y="80.2" width="12" height="1.1" rx=".5" fill="#fff" opacity=".6"/>' +
        '<path d="' + B + '" fill="url(#irCyl)"/>' +
        '<path d="M39.6 29C38.6 35 38.6 43 39.3 49" stroke="#fff" stroke-width="2.2" opacity=".65" stroke-linecap="round" fill="none"/><path d="M40 86V89" stroke="#fff" stroke-width="2" opacity=".45" stroke-linecap="round"/>' +
        '<rect x="41.5" y="12.2" width="17" height="3.6" rx="1.3" fill="#18573A"/><rect x="42.5" y="3" width="15" height="10" rx="2.4" fill="#1F6E47"/>' +
        '<path d="M45 4.5v7M47.5 4.5v7M50 4.5v7M52.5 4.5v7M55 4.5v7" stroke="#134B31" stroke-width=".9"/><rect x="42.5" y="3" width="15" height="10" rx="2.4" fill="url(#irCyl)"/>';
    },
    milk() {
      return gs(26) +
        '<path d="M62 34L74 27V88L62 94Z" fill="#D9E0E8"/><path d="M62 58.5L74 52.5V88L62 94Z" fill="#2763AA"/><path d="M62 63L74 57V61.5L62 67.5Z" fill="#7FB0E3"/>' +
        '<path d="M62 34L74 27V88L62 94Z" fill="#000" opacity=".1"/>' +
        '<path d="M62 34L46 21L58 14L74 27Z" fill="#CBD3DC"/><path d="M46 21L58 14V10.6L46 17.6Z" fill="#E8ECF1"/><path d="M46 17.6L58 10.6" stroke="#B9C3CE" stroke-width=".8"/>' +
        '<path d="M30 34L46 21L62 34Z" fill="#F4F7FA"/><path d="M46 21L62 34" stroke="#C5CED8" stroke-width=".8"/>' +
        '<rect x="30" y="34" width="32" height="60" fill="#FBFCFD"/>' +
        '<path d="M30 60C38 56 49 64 62 58.5V94H30Z" fill="#2F74C8"/><path d="M30 64.5C40 59.5 50 67.5 62 62.5V67C50 72 40 64 30 69Z" fill="#8DBBEA"/>' +
        '<circle cx="46" cy="45.5" r="7.2" fill="#2F74C8"/><path d="M46 40.2c2.8 3.6 4.2 5.6 4.2 7.2a4.2 4.2 0 0 1-8.4 0c0-1.6 1.4-3.6 4.2-7.2z" fill="#fff"/>' +
        '<rect x="36" y="75" width="20" height="2.4" rx="1.2" fill="#fff" opacity=".92"/><rect x="39" y="80" width="14" height="1.6" rx=".8" fill="#fff" opacity=".7"/><rect x="41" y="84" width="10" height="1.4" rx=".7" fill="#fff" opacity=".55"/>' +
        '<rect x="30" y="34" width="32" height="60" fill="url(#irV)"/><path d="M62 34V94" stroke="#BCC6D1" stroke-width=".8"/>' +
        '<rect x="32.3" y="37" width="2.2" height="20" rx="1.1" fill="#fff" opacity=".8"/><rect x="32.3" y="70" width="2" height="18" rx="1" fill="#fff" opacity=".3"/>';
    },
    rice() {
      const r = rnd(5); let grains = '';
      for (let i = 0; i < 70; i++) {
        const x = 33 + r() * 34, y = 30 + r() * 33, a = (r() * 180).toFixed(0);
        grains += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="1.25" ry="2.7" transform="rotate(' + a + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
      }
      let crimp = ''; for (let x = 28; x < 73; x += 2.2) crimp += 'M' + x.toFixed(1) + ' 15.5V22.5';
      return gs(28) +
        '<g clip-path="url(#irRiceB)"><rect x="20" y="20" width="60" height="80" fill="#F4EEE1"/>' +
        '<rect x="34" y="31" width="32" height="31" rx="9" fill="#EDE3CE"/><g clip-path="url(#irRiceW)" fill="#FFFDF7" stroke="#D8CCB0" stroke-width=".35">' + grains + '</g>' +
        '<rect x="34" y="31" width="32" height="31" rx="9" fill="none" stroke="#D9CDB4" stroke-width="1.2"/>' +
        '<path d="M20 68Q50 64 80 68V86Q50 82 20 86Z" fill="#C8322E"/><path d="M20 68Q50 64 80 68V70Q50 66 20 70Z" fill="#E6B54A"/>' +
        '<ellipse cx="50" cy="76.5" rx="11" ry="5.2" fill="#fff"/><g fill="#E6B54A"><ellipse cx="46" cy="76.5" rx="1.1" ry="2.4" transform="rotate(-25 46 76.5)"/><ellipse cx="50" cy="75.8" rx="1.1" ry="2.4"/><ellipse cx="54" cy="76.5" rx="1.1" ry="2.4" transform="rotate(25 54 76.5)"/></g>' +
        '<rect x="20" y="20" width="60" height="80" fill="url(#irCyl)" opacity=".85"/>' +
        '<path d="M31 30C30 44 30 58 31 66" stroke="#fff" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/><path d="M66 27C64 36 67 44 65 52" stroke="#000" stroke-width="1" opacity=".08" fill="none"/></g>' +
        '<path d="M26.5 14.5H73.5V24C60 25.4 40 25.4 26.5 24Z" fill="#E7DCC6"/><path d="' + crimp + '" stroke="#C8B994" stroke-width=".7"/>' +
        '<path d="M26.5 14.5H73.5V24C60 25.4 40 25.4 26.5 24Z" fill="url(#irCyl)" opacity=".7"/>';
    },
    bread() {
      const r = rnd(9); let seeds = '', dots = '';
      for (let i = 0; i < 46; i++) {
        const a = r() * Math.PI * 2, k = .64 + r() * .3, x = 50 + Math.cos(a) * 42 * k, y = 69 + Math.sin(a) * 18.5 * k;
        seeds += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="1.25" ry=".7" transform="rotate(' + (a * 57 + 90).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="' + (i % 3 ? '#FFF6DE' : '#2A1E14') + '"/>';
      }
      for (const [rx, n] of [[0, 1], [6.5, 8], [13, 14], [19, 20]]) for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2; dots += '<circle cx="' + (50 + Math.cos(a) * rx).toFixed(1) + '" cy="' + (69 + Math.sin(a) * rx * .42).toFixed(1) + '" r=".95"/>';
      }
      return gs(42) +
        '<ellipse cx="50" cy="75" rx="44" ry="19" fill="#87491A"/><ellipse cx="50" cy="73" rx="44" ry="19" fill="#A9632A"/>' +
        '<ellipse cx="50" cy="69" rx="44" ry="19.5" fill="url(#irNon)"/>' +
        '<g fill="#8E4F1B" opacity=".28"><ellipse cx="22" cy="66" rx="5" ry="2.4"/><ellipse cx="74" cy="77" rx="6" ry="2.6"/><ellipse cx="66" cy="58" rx="4" ry="1.8"/><ellipse cx="30" cy="79" rx="5" ry="2"/></g>' +
        '<ellipse cx="50" cy="69" rx="23.5" ry="10.2" fill="#F1D29A"/><ellipse cx="50" cy="69.6" rx="23.5" ry="10.2" fill="none" stroke="#C98C42" stroke-width="1.6" opacity=".7"/>' +
        '<g fill="#B97A35" opacity=".85">' + dots + '</g>' + seeds +
        '<path d="M12 64C18 55 32 51 50 50.5" stroke="#fff" stroke-width="2.6" opacity=".38" fill="none" stroke-linecap="round"/>';
    },
    eggs() {
      const egg = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0-16C7-16 12-6 12 3C12 11 6.6 16 0 16S-12 11-12 3C-12-6-7-16 0-16Z" fill="url(#irEgg)"/>' +
        '<ellipse cx="-4.5" cy="-7" rx="2.4" ry="4.2" fill="#fff" opacity=".7" transform="rotate(18 -4.5 -7)"/></g>';
      let cups = '';
      for (const x of [22, 40, 60, 78]) cups += '<path d="M' + (x - 9) + ' 66Q' + x + ' 80 ' + (x + 9) + ' 66" fill="#BBB09B"/>';
      return gs(40) + egg(31, 54, 1) + egg(69, 54, .98) + egg(50, 49, 1.05) +
        '<path d="M10 62H90L84 91C83.5 93.5 82 95 79.5 95H20.5C18 95 16.5 93.5 16 91Z" fill="#CFC6B4"/>' +
        '<path d="M8 60.5Q14 57 20 60.5T32 60.5T44 60.5T56 60.5T68 60.5T80 60.5T92 60.5V66H8Z" fill="#DDD5C5"/>' + cups +
        '<g fill="#B6AB95"><ellipse cx="31" cy="82" rx="5" ry="6"/><ellipse cx="50" cy="82" rx="5" ry="6"/><ellipse cx="69" cy="82" rx="5" ry="6"/></g>' +
        '<path d="M10 62H90L84 91C83.5 93.5 82 95 79.5 95H20.5C18 95 16.5 93.5 16 91Z" fill="url(#irV)"/>';
    },
    apple() {
      const B = 'M50 38c-6-5-24-5-26 14-2 16 10 33 19 33 3 0 5-2 7-2s4 2 7 2c9 0 21-17 19-33-2-19-20-19-26-14z';
      return gs(24) + '<g transform="translate(0 9)"><path d="' + B + '" fill="url(#irApple)"/>' +
        '<ellipse cx="62" cy="48" rx="12" ry="10" fill="url(#irBlush)"/>' +
        '<path d="M40 46C37 56 38 68 43 78M58 45C62 55 62 68 58 78M48 42C47 54 48 68 50 80" stroke="#F79A5A" stroke-width=".8" opacity=".35" fill="none"/>' +
        '<path d="' + B + '" fill="url(#irSph)"/><ellipse cx="50" cy="39.5" rx="6" ry="2.4" fill="#6E0C16" opacity=".55"/>' +
        '<path d="M50 39c-1-6 1-11 4-14" stroke="#5B3A1E" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
        '<path d="M54 30c4-8 13-9 18-5-4 7-12 9-18 5z" fill="url(#irLeaf)"/><path d="M55 29.5C60 27.5 65 26.5 70 26" stroke="#2A6A27" stroke-width=".8" fill="none"/>' +
        '<ellipse cx="36" cy="52" rx="3.2" ry="7" fill="#fff" opacity=".55" transform="rotate(14 36 52)"/></g>';
    },
    tomato() {
      const B = 'M50 41C65 38.5 81 47 81 64C81 82 67 92 50 92C33 92 19 82 19 64C19 47 35 38.5 50 41Z';
      // sepals: five narrow pointed leaves around the stem, seen slightly from above
      let sep = '';
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + .35 + i * 2 * Math.PI / 5, L = 15 + (i % 2) * 3, cx = 50, cy = 43;
        const tx = cx + Math.cos(a) * L, ty = cy + Math.sin(a) * L * .5 + 1.5, mx = cx + Math.cos(a) * L * .5, my = cy + Math.sin(a) * L * .25;
        const px = -Math.sin(a) * 3.2, py = Math.cos(a) * 3.2 * .5;
        sep += '<path d="M' + cx + ' ' + cy + 'Q' + (mx + px).toFixed(1) + ' ' + (my + py).toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + 'Q' + (mx - px).toFixed(1) + ' ' + (my - py).toFixed(1) + ' ' + cx + ' ' + cy + 'Z"/>';
      }
      return gs(30) + '<path d="' + B + '" fill="url(#irTom)"/>' +
        '<path d="M50 44C46 56 46 78 50 91M38 46C31 58 31 78 38 89M62 46C69 58 69 78 62 89" stroke="#9C1610" stroke-width="1" opacity=".3" fill="none"/>' +
        '<path d="' + B + '" fill="url(#irSph)"/>' +
        '<g fill="url(#irLeaf)" stroke="#2A6A27" stroke-width=".5">' + sep + '</g><ellipse cx="50" cy="43" rx="3.2" ry="1.8" fill="#3B7D2E"/><path d="M50 43.5V36.5Q50 34.5 52 33.8" stroke="#3B7D2E" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="35" cy="56" rx="4" ry="7.5" fill="#fff" opacity=".6" transform="rotate(24 35 56)"/><circle cx="40" cy="50" r="1.6" fill="#fff" opacity=".8"/>';
    },
    carrot() {
      const B = 'M37 33C43 31 57 31 63 33C62 50 56.5 73 51.2 93C50.8 94.6 49.2 94.6 48.8 93C43.5 73 38 50 37 33Z';
      const r = rnd(3); let fr = '';
      for (const [ex, ey, w] of [[30, 4, 1], [40, 1, 1], [50, 0, 1.1], [60, 2, 1], [70, 6, .9], [36, 12, .8], [64, 13, .8]]) {
        const cx = 50 + (ex - 50) * .4, cy = 22;
        fr += '<path d="M50 33Q' + cx + ' ' + cy + ' ' + ex + ' ' + ey + '" stroke="#3F8F38" stroke-width="' + (1.5 * w).toFixed(1) + '" fill="none" stroke-linecap="round"/>';
        for (let k = 1; k < 6; k++) {
          const u = k / 6, x = (1 - u) * (1 - u) * 50 + 2 * (1 - u) * u * cx + u * u * ex, y = (1 - u) * (1 - u) * 33 + 2 * (1 - u) * u * cy + u * u * ey;
          for (const s of [-1, 1]) fr += '<ellipse cx="' + (x + s * 2.4).toFixed(1) + '" cy="' + (y + .6).toFixed(1) + '" rx="2.6" ry="1.1" transform="rotate(' + (s * 35 + (ex - 50)).toFixed(0) + ' ' + (x + s * 2.4).toFixed(1) + ' ' + (y + .6).toFixed(1) + ')" fill="' + (r() < .5 ? '#56AD44' : '#3E8E36') + '"/>';
        }
      }
      let ridges = ''; for (const [y, w] of [[42, 9], [50, 8], [58, 7], [66, 5.5], [74, 4.2], [82, 3]]) ridges += 'M' + (50 - w - (r() * 2)).toFixed(1) + ' ' + y + 'q' + w + ' 2 ' + (w * 1.3).toFixed(1) + ' -.4';
      return gs(16) + fr + '<path d="' + B + '" fill="url(#irCarrot)"/><path d="' + ridges + '" stroke="#A9480A" stroke-width="1" fill="none" opacity=".55" stroke-linecap="round"/>' +
        '<path d="M44 46L40 47M57 60l3 1M46 70l-3 1" stroke="#C9670F" stroke-width=".7" opacity=".6"/>' +
        '<ellipse cx="50" cy="33" rx="13" ry="2.6" fill="#8A6B2C" opacity=".85"/><path d="M42 38C43 52 45 62 47 72" stroke="#fff" stroke-width="1.8" opacity=".45" fill="none" stroke-linecap="round"/>';
    },
    banana() {
      const one = (dx, dy, rot, sh) => '<g transform="translate(' + dx + ' ' + dy + ') rotate(' + rot + ' 18 46)">' +
        '<path d="M16 44C20 70 50 84 82 72L86.5 70.5L87.5 74C55 94 14 82 10 48Z" fill="url(#irBan)"/>' +
        '<path d="M13 47C17 74 50 88 86 73" stroke="#B48710" stroke-width="1" opacity=".55" fill="none"/>' +
        '<path d="M18 50C24 68 46 78 74 72" stroke="#FFF6C8" stroke-width="1.6" opacity="' + (sh * .6).toFixed(2) + '" fill="none" stroke-linecap="round"/>' +
        '<path d="M86.5 70.5L89 69.4L90 73.2L87.5 74Z" fill="#4A3618"/></g>';
      return gs(36) + one(0, 6, 8, .55) + one(0, -2, 0, .6) + one(0, -9, -8, .7) +
        '<path d="M9.5 34C11 31.5 15.5 31.5 17 34.5L18 47C15 49 12 49 10.5 47Z" fill="#9C8A34"/><path d="M11.5 35.5L12.5 46" stroke="#6B5D1E" stroke-width=".8"/><path d="M8.5 31.2C10 28.6 15.8 28.6 17.6 31.4L17 34.5C15.5 32.6 11 32.6 9.5 34Z" fill="#5A4A16"/>';
    }
  };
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
  // festive dressing for the basket (shown only in the winter season, see .w-only in winter.css)
  function bow() {
    return '<g class="w-only" transform="translate(-150 -8) rotate(-12)">' +
      '<path d="M-2 2L-14 30L-7 25L-3 32Z" fill="#A61E2B"/><path d="M2 2L12 31L5 26L1 33Z" fill="#B8232F"/>' +
      '<path d="M0 0C-8-16-31-17-29-1C-27 11-9 7 0 0Z" fill="#D63440"/><path d="M0 0C8-16 31-17 29-1C27 11 9 7 0 0Z" fill="#C92A36"/>' +
      '<path d="M-4-2C-10-10-22-12-23-3" fill="none" stroke="#F27C84" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M4-2C10-10 22-12 23-3" fill="none" stroke="#E8626C" stroke-width="2" stroke-linecap="round" opacity=".55"/>' +
      '<ellipse cx="0" cy="1" rx="6.5" ry="7" fill="#B8232F"/><ellipse cx="-1.5" cy="-1" rx="2.4" ry="2" fill="#F48A92" opacity=".7"/></g>';
  }
  function sprig() {
    let needles = '';
    const tw = [[0, 0, 62, -22], [16, -6, 36, -40], [34, -12, 58, -2]];
    for (const [x0, y0, x1, y1] of tw) for (let i = 0; i <= 12; i++) {
      const u = i / 12, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, a = Math.atan2(y1 - y0, x1 - x0), l = 11 * (1 - u * .45);
      for (const sd of [-1, 1]) { const b = a + sd * .9; needles += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + (Math.cos(b) * l).toFixed(1) + ' ' + (Math.sin(b) * l).toFixed(1) + '" stroke="' + (sd < 0 ? '#2E7352' : '#1D553B') + '"/>'; }
    }
    const ball = (x, y, r, c, c2) => '<g transform="translate(' + x + ' ' + y + ')"><rect x="-3.5" y="' + (-r - 4) + '" width="7" height="5" rx="1.5" fill="#D9B45A"/>' +
      '<circle r="' + r + '" fill="' + c + '"/><circle r="' + r + '" fill="url(#inBallSh)"/><ellipse cx="' + (-r * .38) + '" cy="' + (-r * .4) + '" rx="' + (r * .3) + '" ry="' + (r * .2) + '" fill="#fff" opacity=".7" transform="rotate(-30 ' + (-r * .38) + ' ' + (-r * .4) + ')"/>' +
      '<path d="M' + (-r * .9) + ' 0Q0 ' + (r * .35) + ' ' + (r * .9) + ' 0" fill="none" stroke="' + c2 + '" stroke-width="2" opacity=".75"/></g>';
    return '<g class="w-only" transform="translate(92 -6)"><g fill="none" stroke-width="1.6" stroke-linecap="round">' + needles + '</g>' +
      '<path d="M0 0L62 -22M16 -6L36 -40M34 -12L58 -2" stroke="#5A3D27" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      ball(22, 10, 11, '#D63440', '#F7D27A') + ball(48, 6, 9, '#E9B949', '#FFF3C8') + '<circle cx="36" cy="18" r="3.6" fill="#C62A36"/><circle cx="41" cy="20" r="3.2" fill="#D63440"/></g>';
  }
  function basketBack() {
    return '<path d="M-150 4C-150-170 150-170 150 4" fill="none" stroke="#B98F52" stroke-width="16" stroke-linecap="round"/>' +
      '<path d="M-150 4C-150-170 150-170 150 4" fill="none" stroke="#E2C48B" stroke-width="7" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="0" rx="172" ry="30" fill="#6E4C28"/><ellipse cx="0" cy="4" rx="160" ry="22" fill="#5C3E1F"/>' +
      '<path d="M-172 0A172 30 0 0 1 172 0" fill="none" stroke="#CFAE74" stroke-width="12"/>';
  }
  function basketFront(festive) {
    const body = 'M-172 0A172 30 0 0 0 172 0L136 168Q132 182 116 182H-116Q-132 182-136 168Z';
    let weave = '';
    for (let y = 46; y < 182; y += 34) weave += '<path d="M-190 ' + y + ' Q0 ' + (y + 22) + ' 190 ' + y + '" stroke="#B98F52" stroke-width="5" fill="none" opacity=".75"/>';
    for (let x = -150; x <= 150; x += 30) weave += '<path d="M' + x + ' 20 L' + (x * 0.8) + ' 190" stroke="#C99F60" stroke-width="3" opacity=".55"/>';
    return '<defs><clipPath id="ibClip"><path d="' + body + '"/></clipPath></defs>' +
      '<path d="' + body + '" fill="#D8B477"/><g clip-path="url(#ibClip)">' + weave + '<path d="M-180 120 Q0 200 180 120 V200 H-180Z" fill="#000" opacity=".08"/></g>' +
      '<path d="M-172 0A172 30 0 0 0 172 0" fill="none" stroke="#EBCB90" stroke-width="15" stroke-linecap="round"/>' +
      '<path d="M-150 9A160 24 0 0 0 150 9" fill="none" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>' +
      '<rect x="-62" y="68" width="124" height="42" rx="13" fill="#0F3D2E"/><g transform="translate(-55 72) scale(.53)">' + window.NARX_BRAND.symbol({ fg: '#F7F5EF', cutColor: '#0F3D2E' }) + '</g>' +
      '<g transform="translate(-16 80.5) scale(.44)">' + window.NARX_BRAND.wordmark('#F7F5EF') + '</g>' + (festive === false ? '' : bow() + sprig());
  }

  // the same basket, standing empty on the Smart Basket page
  N.basketArt = () => '<svg class="bk-art" viewBox="-200 -140 400 334" aria-hidden="true" focusable="false"><ellipse cx="0" cy="186" rx="150" ry="8" fill="#000" opacity=".14"/>' + basketBack() + basketFront(false) + '</svg>';

  N.intro = function () {
    if (document.getElementById('intro')) return;
    const t = N.t;
    const el = document.createElement('div');
    el.id = 'intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'introT');
    el.innerHTML =
      '<div class="in-top"><span class="in-logo">' + N.logo(28, 'dark') + '</span><div class="row" style="gap:8px">' +
      '<div class="seg in-lang" role="group" aria-label="' + t('hdr.lang') + '">' + ['en', 'ru', 'uz'].map(l => '<button type="button" data-il="' + l + '" aria-pressed="' + (N.S.lang === l) + '">' + l.toUpperCase() + '</button>').join('') + '</div>' +
      '<button type="button" class="in-skip" id="inSkip">' + t('intro.skip') + '</button></div></div>' +
      '<div class="in-lights w-only" aria-hidden="true"></div>' +
      '<div class="in-main"><p class="in-ny w-only" id="inNy">' + N.esc(N.nyGreet()) + '</p><h1 id="introT" class="in-h">' + t('intro.title') + '</h1>' +
      '<svg class="in-stage" viewBox="0 0 900 470" aria-hidden="true">' +
      '<ellipse class="in-shadow" cx="' + BX0 + '" cy="' + (RIMY + 186) + '" rx="190" ry="14" fill="#000" opacity=".18"/>' +
      '<g class="in-back" transform="translate(' + BX0 + ' ' + RIMY + ')">' + basketBack() + '</g>' +
      '<defs><radialGradient id="inBallSh" cx=".35" cy=".3" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>' + realDefs() + '</defs>' +
      '<g class="in-items">' + ITEMS.map((it, i) => '<g class="in-it" data-i="' + i + '" opacity="0"><g>' + it.a() + '</g></g>').join('') + '</g>' +
      '<g class="in-front" transform="translate(' + BX0 + ' ' + RIMY + ')">' + basketFront() + '</g>' +
      '<g class="in-fx"></g></svg>' +
      '<p class="in-count" id="inCount">' + t('intro.empty') + '</p>' +
      '<div class="in-slider" id="inTrack"><div class="in-fill" id="inFill"></div><span class="in-label" id="inLabel">' + t('intro.swipe') + '</span>' +
      '<button type="button" class="in-handle" id="inHandle" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="' + t('intro.swipe') + '" aria-describedby="inKbd">' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>' +
      '<p class="in-kbd" id="inKbd">' + t('intro.kbd') + '</p>' +
      '<button type="button" class="btn lime in-start" id="inStart">' + t('intro.start') + '</button>' +
      '<p class="sr" aria-live="polite" id="inLive"></p></div>';
    document.body.appendChild(el);
    document.body.classList.add('intro-on');
    ['header.top', '#app', 'footer.site', '.tabbar', '.demo-strip'].forEach(s => { const x = document.querySelector(s); if (x) x.setAttribute('inert', ''); });

    const stage = el.querySelector('.in-stage'), back = el.querySelector('.in-back'), front = el.querySelector('.in-front'), shadow = el.querySelector('.in-shadow');
    const its = Array.from(el.querySelectorAll('.in-it')), fx = el.querySelector('.in-fx');
    // Performance: the detailed drawings (hundreds of shapes, gradients) are turned into bitmaps once, so that moving
    // them while the basket fills costs a few image draws per frame instead of re-drawing every shape.
    // Until a bitmap is ready (or if the browser refuses), the vector drawing stays in place — it looks the same.
    const IV = [-12, -12, 124, 124], BV = [-205, -150, 410, 200], FV = [-205, -60, 410, 265];
    let L = null, CT = null;   // HTML layers once the bitmaps are ready; cached stage → screen mapping (reset on resize)
    (function bake() {
      const defs = '<radialGradient id="inBallSh" cx=".35" cy=".3" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>' + realDefs();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const raster = (markup, vb, w, h) => new Promise(res => {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.join(' ') + '" width="' + w + '" height="' + h + '"><defs>' + defs + '</defs>' + markup + '</svg>';
        const img = new Image();
        img.onload = () => {
          try {
            const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
            cv.getContext('2d').drawImage(img, 0, 0, w, h);
            cv.toBlob(b => res(b ? URL.createObjectURL(b) : null), 'image/png');
          } catch (e) { res(null); }
        };
        img.onerror = () => res(null);
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      });
      setTimeout(() => {
        const festive = document.documentElement.classList.contains('winter');
        Promise.all(ITEMS.map(it => raster(it.a(), IV, Math.round(124 * 2.2 * dpr), Math.round(124 * 2.2 * dpr)))
          .concat([raster(basketBack(), BV, Math.round(410 * 1.25 * dpr), Math.round(200 * 1.25 * dpr)), raster(basketFront(festive), FV, Math.round(410 * 1.25 * dpr), Math.round(265 * 1.25 * dpr))]))
          .then(urls => {
            if (urls.some(u => !u) || !el.isConnected || done) return;   // keep the vector version
            // the pictures become plain images on their own compositor layers: moving them is a GPU transform, no redraw
            const lay = document.createElement('div'); lay.className = 'in-layers'; lay.setAttribute('aria-hidden', 'true');
            const img = (u, w, h) => '<img src="' + u + '" width="' + w + '" height="' + h + '" alt="" draggable="false">';
            lay.innerHTML = '<div class="in-l-shadow"></div>' + img(urls[COUNT], BV[2], BV[3]) + urls.slice(0, COUNT).map(u => img(u, IV[2], IV[3])).join('') + img(urls[COUNT + 1], FV[2], FV[3]);
            el.appendChild(lay);
            const ch = lay.children;
            L = { shadow: ch[0], back: ch[1], items: Array.from(ch).slice(2, 2 + COUNT), front: ch[2 + COUNT] };
            [back, front, shadow].concat(its).forEach(g => g.setAttribute('display', 'none'));
            render();
          });
      }, 0);
    })();
    // string of lights across the top (winter only, soft glow, no flashing)
    (() => {
      const box = el.querySelector('.in-lights'), n = innerWidth < 640 ? 9 : 21, cols = ['#FF6B6B', '#FFD36E', '#7FE0A0', '#8EC5FF', '#FFB86B'];
      let b = '';
      for (let i = 0; i < n; i++) {
        const u = (i + .5) / n, seg = (u * 3) % 1, y = 3 + 16 * 4 * seg * (1 - seg);
        b += '<i style="left:' + (u * 100).toFixed(2) + '%;top:' + y.toFixed(1) + 'px;--c:' + cols[i % cols.length] + ';animation-delay:' + (-i * .61 % 4).toFixed(2) + 's"></i>';
      }
      box.innerHTML = '<svg viewBox="0 0 1200 34" preserveAspectRatio="none"><path d="M0 4Q200 38 400 4Q600 38 800 4Q1000 38 1200 4" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg>' + b;
    })();
    if (!N.nyGreet()) el.querySelector('#inNy').remove();
    const track = el.querySelector('#inTrack'), handle = el.querySelector('#inHandle'), fill = el.querySelector('#inFill'), label = el.querySelector('#inLabel'), count = el.querySelector('#inCount');
    let target = 0, shown = 0, extra = 0, raf = 0, done = false, landed = new Array(COUNT).fill(false), lastCount = -1, dragging = false, startX = 0, startP = 0;

    function render() {
      const p = shown, x = bx(p) + extra;
      // stage → screen mapping (uniform scale k, offset ox/oy) for the HTML layers
      let k = 1, ox = 0, oy = 0;
      // re-read at most twice a second (fonts arriving or the window changing can move the stage)
      if (L) { const now = performance.now(); if (!CT || now - CT[3] > 500) { const m = stage.getScreenCTM(); if (m) CT = [m.a, m.e, m.f, now]; } if (CT) { k = CT[0]; ox = CT[1]; oy = CT[2]; } }
      const px = (ux, uy) => 'translate(' + (ox + k * ux).toFixed(2) + 'px,' + (oy + k * uy).toFixed(2) + 'px)';
      if (L) {
        L.back.style.transform = px(x, RIMY) + ' scale(' + k.toFixed(4) + ') translate(' + BV[0] + 'px,' + BV[1] + 'px)';
        L.front.style.transform = px(x, RIMY) + ' scale(' + k.toFixed(4) + ') translate(' + FV[0] + 'px,' + FV[1] + 'px)';
        L.shadow.style.transform = px(x, RIMY + 186) + ' scale(' + k.toFixed(4) + ') translate(-190px,-14px)';
      } else {
        back.setAttribute('transform', 'translate(' + x + ' ' + RIMY + ')');
        front.setAttribute('transform', 'translate(' + x + ' ' + RIMY + ')');
        shadow.setAttribute('cx', x);
      }
      let n = 0;
      ITEMS.forEach((it, i) => {
        const d = drop(it.o), g = its[i];
        const app = clamp((p - (d - 0.12)) / 0.12), q = clamp((p - d) / 0.17);
        if (app <= 0) { if (L) L.items[i].style.opacity = '0'; else g.setAttribute('opacity', '0'); return; }
        // shelf position: hovering above the point the basket will reach when this item lands
        const sx = bx(Math.min(1, d + 0.17)) + it.x * 0.55, sy = 60 + it.s * 0.62 + (it.o % 3) * 14;
        const tx = x + it.x, ty = RIMY + it.y;
        const e = easeInOut(q);
        const cx = sx + (tx - sx) * e, by = sy + (ty - sy) * e - 70 * Math.sin(Math.PI * e) * (1 - e * 0.4);
        const sc = (0.55 + 0.45 * easeOut(app)) * (it.s / 100) * (1 - 0.12 * Math.sin(Math.PI * q));
        const rot = -18 * (1 - e) + it.r * e;
        if (L) {
          const im = L.items[i];
          im.style.opacity = String(Math.min(1, app * 1.4));
          im.style.transform = px(cx, by) + ' rotate(' + rot.toFixed(1) + 'deg) scale(' + (k * sc).toFixed(4) + ') translate(' + (IV[0] - 50) + 'px,' + (IV[1] - 95) + 'px)';
        } else {
          g.setAttribute('opacity', String(Math.min(1, app * 1.4)));
          g.setAttribute('transform', 'translate(' + cx.toFixed(1) + ' ' + by.toFixed(1) + ') rotate(' + rot.toFixed(1) + ') scale(' + sc.toFixed(3) + ') translate(-50 -95)');
        }
        if (q >= 1) { n++; if (!landed[i]) { landed[i] = true; pop(tx, ty - it.s * 0.55); } } else if (landed[i] && q < 0.9) landed[i] = false;
      });
      if (n !== lastCount) {
        lastCount = n;
        count.textContent = n === 0 ? N.t('intro.empty') : n === COUNT ? N.t('intro.full') : N.t('intro.count', { n, m: COUNT });
        count.classList.toggle('full', n === COUNT);
      }
      const pct = Math.round(target * 100);
      handle.style.transform = 'translateX(' + (target * maxX()) + 'px)';
      fill.style.width = 'calc(' + (target * maxX()) + 'px + 64px)';
      label.style.opacity = String(Math.max(0, 1 - target * 2.2));
      handle.setAttribute('aria-valuenow', String(pct)); handle.setAttribute('aria-valuetext', N.t('intro.count', { n, m: COUNT }));
    }
    function pop(x, y) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      c.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      c.innerHTML = '<circle r="10" fill="none" stroke="#C5F04E" stroke-width="4" class="in-ring"/><path d="M-5 0h10M0-5v10" stroke="#C5F04E" stroke-width="3" stroke-linecap="round" class="in-plus"/>';
      fx.appendChild(c); setTimeout(() => c.remove(), 700);
    }
    const maxX = () => track.clientWidth - handle.offsetWidth - 8;
    function loop() {
      raf = 0;
      const k = dragging ? 0.35 : 0.18;
      shown += (target - shown) * k;
      if (Math.abs(target - shown) < 0.0015) shown = target;
      render();
      if (shown !== target) raf = requestAnimationFrame(loop);
      else if (shown >= 1 && !done) finish();
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const setP = v => { if (done) return; target = clamp(v); kick(); };

    // pointer (mouse + touch + pen)
    const down = e => {
      if (done) return; dragging = true; startX = e.clientX; startP = target;
      if (e.target === track || e.target === fill || e.target === label) { const r = track.getBoundingClientRect(); startP = clamp((e.clientX - r.left - 32) / maxX()); setP(startP); }
      try { (e.target === handle || handle.contains(e.target) ? handle : track).setPointerCapture(e.pointerId); } catch (er) { }
      el.classList.add('dragging'); e.preventDefault();
    };
    const move = e => { if (!dragging) return; setP(startP + (e.clientX - startX) / maxX()); };
    const up = () => { if (!dragging) return; dragging = false; el.classList.remove('dragging'); if (target > 0.9) setP(1); kick(); };
    handle.addEventListener('pointerdown', down); track.addEventListener('pointerdown', down);
    handle.addEventListener('pointermove', move); track.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up); track.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up); track.addEventListener('pointercancel', up);
    handle.addEventListener('keydown', e => {
      const step = e.shiftKey ? 0.25 : 0.1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setP(target + step); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setP(target - step); }
      else if (e.key === 'End') { e.preventDefault(); setP(1); }
      else if (e.key === 'Home') { e.preventDefault(); setP(0); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); auto(); }
    });
    const onResize = () => { CT = null; render(); }; window.addEventListener('resize', onResize);

    function auto() { // fallback: fill the basket automatically
      if (done) return;
      const from = target, t0 = performance.now(), dur = 1500 * (1 - from) + 200;
      const step = now => { const k = clamp((now - t0) / dur); target = from + (1 - from) * easeInOut(k); shown = target; render(); if (k < 1) requestAnimationFrame(step); else finish(); };
      requestAnimationFrame(step);
    }
    function finish() {
      if (done) return; done = true; mark();
      el.querySelector('#inLive').textContent = N.t('intro.full');
      el.classList.add('complete');
      // the full basket drives off to the right; everything behind it is cut away, revealing the real homepage underneath
      const edge = document.createElement('div'); edge.className = 'in-edge'; el.appendChild(edge);
      document.body.classList.add('revealing');
      const t0 = performance.now() + 260, DUR = 1150;
      const run = now => {
        const k = clamp((now - t0) / DUR); extra = 980 * k * k; render();
        const r = (L ? L.back : back).getBoundingClientRect(), x = Math.max(0, Math.min(window.innerWidth, r.left + r.width * 0.12));
        if (k > 0) { el.style.clipPath = 'inset(0 0 0 ' + x + 'px)'; edge.style.transform = 'translateX(' + x + 'px)'; edge.style.opacity = '1'; }
        if (k < 1 && x < window.innerWidth) requestAnimationFrame(run); else close();
      };
      requestAnimationFrame(run);
    }
    function close(skip) {
      done = true; mark();
      if (skip) { el.classList.add('fade'); setTimeout(cleanup, 260); } else cleanup();
    }
    function cleanup() {
      el.remove(); document.body.classList.remove('intro-on');
      setTimeout(() => document.body.classList.remove('revealing'), 1300);   // let the homepage's staged entrance finish
      ['header.top', '#app', 'footer.site', '.tabbar', '.demo-strip'].forEach(s => { const x = document.querySelector(s); if (x) x.removeAttribute('inert'); });
      window.removeEventListener('resize', onResize);
      // focus goes to the page heading (not the search box, which would pop open its suggestions)
      const h = document.getElementById('heroT'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
    el.querySelector('#inSkip').addEventListener('click', () => close(true));
    el.querySelector('#inStart').addEventListener('click', auto);
    el.addEventListener('keydown', e => {
      if (e.key === 'Escape') close(true);
      if (e.key === 'Tab') { const f = Array.from(el.querySelectorAll('button')); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
    el.querySelectorAll('[data-il]').forEach(b => b.addEventListener('click', () => {
      N.setLang(b.dataset.il, true);
      el.querySelectorAll('[data-il]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      el.querySelector('#introT').textContent = N.t('intro.title'); label.textContent = N.t('intro.swipe'); handle.setAttribute('aria-label', N.t('intro.swipe'));
      el.querySelector('#inSkip').textContent = N.t('intro.skip'); el.querySelector('#inStart').textContent = N.t('intro.start'); el.querySelector('#inKbd').textContent = N.t('intro.kbd'); const ny = el.querySelector('#inNy'); if (ny) ny.textContent = N.nyGreet(); lastCount = -1; render();
    }));
    render();
    setTimeout(() => handle.focus({ preventScroll: true }), 50);
    N._introDebug = { setP, auto, close: () => close(true), state: () => ({ target, shown, done }) };
  };
})();
