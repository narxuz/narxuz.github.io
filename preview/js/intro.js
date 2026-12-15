/* NARX signature intro: empty basket → drag to fill → basket carries the curtain away to reveal the homepage.
   The products are real items from the NARX catalogue, shown with the retailers' own product photos (hotlinked, not copied);
   near-white photo backgrounds are made transparent by an SVG filter. If a photo cannot load, the next real product of the
   same kind is tried, then the NARX illustration. In the winter season (html.winter) the basket wears a ribbon bow, a fir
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
  // Slots: catalogue type(s) to pick a real product from, fallback illustration, place relative to rim centre (x, bottom y),
  // size, final rotation. Array order = drawing order (back → front); `o` = order in which they drop.
  const ITEMS = [
    { k: 'oil', pref: 'kz-122064', types: ['oil'], a: () => ART.raw('bottle', { l: '#F4C430', a: '#F2B705', dot: true, cap: '#1F5C43' }), x: -98, y: 30, s: 178, r: -6, o: 2 },
    { k: 'milk', pref: 'kz-122086', types: ['milk'], a: () => ART.raw('carton', { a: '#4E8FD9' }), x: -30, y: 28, s: 172, r: 0, o: 0 },
    { k: 'rice', pref: 'kz-122075', types: ['rice', 'buckwheat', 'flour'], a: () => ART.raw('bag', { b: '#F1E6CC', t: '#DCCBA4', a: '#C2423A' }), x: 40, y: 32, s: 160, r: 4, o: 1 },
    { k: 'yogurt', pref: 'kz-122071', types: ['yogurt', 'kefir'], a: () => ART.raw('bottle', { l: '#F4F1E8', a: '#E8D25B', cap: '#2E7FC1' }), x: 108, y: 30, s: 142, r: 8, o: 3 },
    { k: 'cheese', pref: 'kz-122067', types: ['cheese'], a: () => ART.raw('box', { b: '#F3D36B', a: '#D9A92E' }), x: -112, y: 46, s: 122, r: -6, o: 4 },
    { k: 'eggs', pref: 'kz-121575', types: ['eggs', 'chicken'], a: () => ART.raw('eggs'), x: -48, y: 48, s: 132, r: 0, o: 5 },
    { k: 'potato', pref: 'kz-122045', types: ['vegetable'], a: () => ART.raw('potato'), x: 18, y: 48, s: 128, r: 0, o: 6 },
    { k: 'kiwi', pref: 'kz-122044', types: ['fruit'], a: () => ART.raw('apple', { b: '#7BAA3A' }), x: 76, y: 46, s: 112, r: 6, o: 7 },
    { k: 'butter', pref: 'kz-121562', types: ['butter'], a: () => ART.raw('box', { b: '#F4EFD8', a: '#3C8C5A' }), x: 130, y: 44, s: 104, r: -8, o: 8 }
  ];
  const SLOTS = ITEMS;
  const COUNT = ITEMS.length;
  // Each item: appears (pop) during [d-0.12, d], drops during [d, d+0.17]; d spaced so the last lands at p≈0.97.
  const drop = o => 0.14 + o * (0.68 / (COUNT - 1));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // pick one real, current catalogue product with a photo for each slot (smaller Korzinka photos first)
  function pickProducts() {
    const used = new Set(), cur = new Set((N.obs || []).filter(o => o.real && !o.expired && o.promoStatus !== 'upcoming').map(o => o.p));
    const score = p => (/korzinka\.uz/.test(p.image) ? 0 : /barakamarket/.test(p.image) ? 1 : 2);
    return SLOTS.map(sl => {
      const c = (N.products || []).filter(p => p.real && p.image && /^https:/.test(p.image) && cur.has(p.id) && !used.has(p.id) && (sl.types.includes(p.type) || p.id === sl.pref) &&
        (sl.k !== 'potato' || /картоф|kartosh/i.test(p.nameRu + ' ' + p.nameUz)) && !(sl.k === 'milk' && /растит|ne moloko/i.test(p.nameRu)))
        .sort((a, b) => (b.id === sl.pref) - (a.id === sl.pref) || sl.types.indexOf(a.type) - sl.types.indexOf(b.type) || score(a) - score(b) || a.id.localeCompare(b.id));
      const list = c.slice(0, 4); if (list[0]) used.add(list[0].id);
      return list;
    });
  }

  // New Year greeting: days left to 1 January in December, a happy-new-year wish in January (local date)
  N.nyGreet = function (now) {
    const d = now || new Date(), y = d.getFullYear(), m = d.getMonth(), t = N.t;
    if (m === 0 && d.getDate() <= 20) return t('win.nyHappy', { y });
    if (m !== 11) return '';
    const n = Math.round((new Date(y + 1, 0, 1) - new Date(y, m, d.getDate())) / 864e5);
    if (n <= 1) return t('win.nyTomorrow');
    const f = t('win.dayForms').split('|'), k = n % 10, h = n % 100;
    const w = f.length < 3 ? (f[n === 1 ? 0 : f.length - 1]) : (k === 1 && h !== 11 ? f[0] : k >= 2 && k <= 4 && (h < 12 || h > 14) ? f[1] : f[2]);
    return t('win.nyDays', { n, w });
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
  function basketFront() {
    const body = 'M-172 0A172 30 0 0 0 172 0L136 168Q132 182 116 182H-116Q-132 182-136 168Z';
    let weave = '';
    for (let y = 46; y < 182; y += 34) weave += '<path d="M-190 ' + y + ' Q0 ' + (y + 22) + ' 190 ' + y + '" stroke="#B98F52" stroke-width="5" fill="none" opacity=".75"/>';
    for (let x = -150; x <= 150; x += 30) weave += '<path d="M' + x + ' 20 L' + (x * 0.8) + ' 190" stroke="#C99F60" stroke-width="3" opacity=".55"/>';
    return '<defs><clipPath id="ibClip"><path d="' + body + '"/></clipPath></defs>' +
      '<path d="' + body + '" fill="#D8B477"/><g clip-path="url(#ibClip)">' + weave + '<path d="M-180 120 Q0 200 180 120 V200 H-180Z" fill="#000" opacity=".08"/></g>' +
      '<path d="M-172 0A172 30 0 0 0 172 0" fill="none" stroke="#EBCB90" stroke-width="15" stroke-linecap="round"/>' +
      '<path d="M-150 9A160 24 0 0 0 150 9" fill="none" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>' +
      '<rect x="-62" y="68" width="124" height="42" rx="13" fill="#0F3D2E"/><g transform="translate(-55 72) scale(.53)">' + window.NARX_BRAND.symbol({ fg: '#F7F5EF', cutColor: '#0F3D2E' }) + '</g>' +
      '<g transform="translate(-16 80.5) scale(.44)">' + window.NARX_BRAND.wordmark('#F7F5EF') + '</g>' + bow() + sprig();
  }

  N.intro = function () {
    if (document.getElementById('intro')) return;
    const t = N.t;
    const cands = pickProducts(), prods = cands.map(l => l[0] || null);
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
      '<defs><radialGradient id="inBallSh" cx=".35" cy=".3" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>' +
      // white photo background → transparent; then a small "closing" keeps white parts inside the product (labels, caps) solid
      '<filter id="inCut" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 -7.6 -7.6 -7.6 0 22.75" result="k"/>' +
      '<feComposite in="SourceGraphic" in2="k" operator="in" result="cut"/><feMorphology in="cut" operator="dilate" radius="3.5" result="d"/><feMorphology in="d" operator="erode" radius="3.5" result="c"/>' +
      '<feComposite in="SourceGraphic" in2="c" operator="in"/></filter></defs>' +
      '<g class="in-items">' + ITEMS.map((it, i) => '<g class="in-it" data-i="' + i + '" opacity="0"><g class="in-art"' + (prods[i] ? ' opacity="0"' : '') + '>' + it.a() + '</g>' +
        (prods[i] ? '<image class="in-ph" href="' + N.esc(prods[i].image) + '" x="0" y="-5" width="100" height="100" preserveAspectRatio="xMidYMax meet" filter="url(#inCut)" opacity="0"/>' : '') + '</g>').join('') + '</g>' +
      '<g class="in-front" transform="translate(' + BX0 + ' ' + RIMY + ')">' + basketFront() + '</g>' +
      '<g class="in-fx"></g></svg>' +
      '<p class="in-count" id="inCount">' + t('intro.empty') + '</p>' +
      '<div class="in-slider" id="inTrack"><div class="in-fill" id="inFill"></div><span class="in-label" id="inLabel">' + t('intro.swipe') + '</span>' +
      '<button type="button" class="in-handle" id="inHandle" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="' + t('intro.swipe') + '" aria-describedby="inKbd">' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>' +
      '<p class="in-kbd" id="inKbd">' + t('intro.kbd') + '</p>' +
      '<p class="in-photo" id="inPhoto" hidden></p>' +
      '<button type="button" class="btn lime in-start" id="inStart">' + t('intro.start') + '</button>' +
      '<p class="sr" aria-live="polite" id="inLive"></p></div>';
    document.body.appendChild(el);
    document.body.classList.add('intro-on');
    ['header.top', '#app', 'footer.site', '.tabbar', '.demo-strip'].forEach(s => { const x = document.querySelector(s); if (x) x.setAttribute('inert', ''); });

    const stage = el.querySelector('.in-stage'), back = el.querySelector('.in-back'), front = el.querySelector('.in-front'), shadow = el.querySelector('.in-shadow');
    const its = Array.from(el.querySelectorAll('.in-it')), fx = el.querySelector('.in-fx');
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
    // photos: each slot shows its real product photo once it has loaded; a missing photo → next real product of that kind → illustration
    const usePhoto = new Array(COUNT).fill(false);
    function showCredit() {
      const cr = el.querySelector('#inPhoto');
      const by = Array.from(new Set(prods.filter((p, i) => p && usePhoto[i]).map(p => N.photoBy && N.photoBy(p.image)).filter(Boolean)));
      cr.hidden = !by.length; cr.textContent = by.length ? N.t('intro.cap') + ' ' + N.t('rd.photoBy', { r: by.join(', ') }) : '';
    }
    its.forEach((g, i) => {
      const img = g.querySelector('.in-ph'); if (!img) return;
      let k = 0, timer = 0;
      const ok = () => { clearTimeout(timer); usePhoto[i] = true; prods[i] = cands[i][k]; img.setAttribute('href', prods[i].image); img.setAttribute('opacity', '1'); g.querySelector('.in-art').setAttribute('opacity', '0'); showCredit(); };
      const bad = () => { clearTimeout(timer); usePhoto[i] = false; img.remove(); g.querySelector('.in-art').setAttribute('opacity', '1'); };
      const tryOne = () => {
        const p = cands[i][k]; if (!p) return bad();
        const probe = new Image(); probe.referrerPolicy = 'no-referrer';
        probe.onload = ok; probe.onerror = () => { clearTimeout(timer); k++; tryOne(); }; probe.src = p.image;
        timer = setTimeout(() => { if (!usePhoto[i]) { probe.onload = probe.onerror = null; k++; tryOne(); } }, 2500);
      };
      tryOne();
    });
    const track = el.querySelector('#inTrack'), handle = el.querySelector('#inHandle'), fill = el.querySelector('#inFill'), label = el.querySelector('#inLabel'), count = el.querySelector('#inCount');
    let target = 0, shown = 0, extra = 0, raf = 0, done = false, landed = new Array(COUNT).fill(false), lastCount = -1, dragging = false, startX = 0, startP = 0;

    function render() {
      const p = shown, x = bx(p) + extra;
      back.setAttribute('transform', 'translate(' + x + ' ' + RIMY + ')');
      front.setAttribute('transform', 'translate(' + x + ' ' + RIMY + ')');
      shadow.setAttribute('cx', x);
      let n = 0;
      ITEMS.forEach((it, i) => {
        const d = drop(it.o), g = its[i];
        const app = clamp((p - (d - 0.12)) / 0.12), q = clamp((p - d) / 0.17);
        if (app <= 0) { g.setAttribute('opacity', '0'); return; }
        // shelf position: hovering above the point the basket will reach when this item lands
        const sx = bx(Math.min(1, d + 0.17)) + it.x * 0.55, sy = 60 + it.s * 0.62 + (it.o % 3) * 14;
        const tx = x + it.x, ty = RIMY + it.y;
        const e = easeInOut(q);
        const cx = sx + (tx - sx) * e, by = sy + (ty - sy) * e - 70 * Math.sin(Math.PI * e) * (1 - e * 0.4);
        const sc = (0.55 + 0.45 * easeOut(app)) * (it.s / 100) * (1 - 0.12 * Math.sin(Math.PI * q));
        const rot = -18 * (1 - e) + it.r * e;
        g.setAttribute('opacity', String(Math.min(1, app * 1.4)));
        g.setAttribute('transform', 'translate(' + cx.toFixed(1) + ' ' + by.toFixed(1) + ') rotate(' + rot.toFixed(1) + ') scale(' + sc.toFixed(3) + ') translate(-50 -95)');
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
    window.addEventListener('resize', render);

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
        const r = back.getBoundingClientRect(), x = Math.max(0, Math.min(window.innerWidth, r.left + r.width * 0.12));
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
      setTimeout(() => document.body.classList.remove('revealing'), 50);
      ['header.top', '#app', 'footer.site', '.tabbar', '.demo-strip'].forEach(s => { const x = document.querySelector(s); if (x) x.removeAttribute('inert'); });
      window.removeEventListener('resize', render);
      const h = document.getElementById('heroSearch'); if (h) h.focus({ preventScroll: true });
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
      el.querySelector('#inSkip').textContent = N.t('intro.skip'); el.querySelector('#inStart').textContent = N.t('intro.start'); el.querySelector('#inKbd').textContent = N.t('intro.kbd'); const ny = el.querySelector('#inNy'); if (ny) ny.textContent = N.nyGreet(); showCredit(); lastCount = -1; render();
    }));
    render();
    setTimeout(() => handle.focus({ preventScroll: true }), 50);
    N._introDebug = { setP, auto, close: () => close(true), state: () => ({ target, shown, done, photos: usePhoto.filter(Boolean).length, picked: prods.map(p => p && p.id) }) };
  };
})();
