/* NARX opening screen: a matte-green wire-and-panel shopping basket in a light "studio" window; real products from the
   NARX catalogue (the retailers' own product photos) fall into it one after another, then "Start shopping" carries the
   basket away and reveals the homepage. Shown once per browser session, only when landing on Home.
   Photos are shown from the retailers' servers (not copied); near-white photo backgrounds are made transparent by an SVG filter.
   If a photo cannot load (offline, blocked by a page's security policy), that slot uses the NARX illustration instead.
   Reduced motion: the finished composition is shown at once. Pure SVG + requestAnimationFrame, no libraries. */
(function () {
  'use strict';
  const N = window.NARX, ART = window.NARX_ART;
  const KEY = 'narx.intro';
  N.introSeen = () => { try { return sessionStorage.getItem(KEY) === 'done'; } catch (e) { return false; } };
  const mark = () => { try { sessionStorage.setItem(KEY, 'done'); } catch (e) { } };

  // stage: viewBox 0 0 640 520, rim centre of the basket
  const VW = 640, VY0 = 56, VH = 446, CX = 320, RIMY = 268;
  // slots: product type(s) to look for in the catalogue, fallback illustration, centre x / bottom y (rim-relative), size, final rotation.
  // Array order = drawing order (back row first). Fall order: `o`.
  const SLOTS = [
    { k: 'oil', pref: 'kz-122064', types: ['oil'], art: () => ART.raw('bottle', { l: '#F4C430', a: '#F2B705', dot: true, cap: '#1F5C43' }), x: -118, y: 56, s: 232, r: -5, o: 0 },
    { k: 'milk', pref: 'kz-122086', types: ['milk'], art: () => ART.raw('carton', { a: '#4E8FD9' }), x: -28, y: 50, s: 214, r: 2, o: 1 },
    { k: 'rice', pref: 'kz-122075', types: ['rice', 'buckwheat', 'flour'], art: () => ART.raw('bag', { b: '#F1E6CC', t: '#DCCBA4', a: '#C2423A' }), x: 66, y: 58, s: 196, r: 6, o: 2 },
    { k: 'yogurt', pref: 'kz-122071', types: ['yogurt', 'kefir'], art: () => ART.raw('bottle', { l: '#F4F1E8', a: '#E8D25B', cap: '#2E7FC1' }), x: 146, y: 62, s: 168, r: 9, o: 3 },
    { k: 'cheese', pref: 'kz-122067', types: ['cheese'], art: () => ART.raw('box', { b: '#F3D36B', a: '#D9A92E' }), x: -82, y: 74, s: 150, r: -7, o: 4 },
    { k: 'eggs', pref: 'kz-121575', types: ['eggs', 'chicken'], art: () => ART.raw('eggs'), x: 6, y: 80, s: 168, r: 0, o: 5 },
    { k: 'potato', pref: 'kz-122045', types: ['vegetable'], art: () => ART.raw('potato'), x: 92, y: 78, s: 160, r: 4, o: 6 },
    { k: 'kiwi', pref: 'kz-122044', types: ['fruit'], art: () => ART.raw('apple', { b: '#7BAA3A' }), x: -150, y: 76, s: 134, r: -6, o: 7 },
    { k: 'butter', pref: 'kz-121562', types: ['butter'], art: () => ART.raw('box', { b: '#F4EFD8', a: '#3C8C5A' }), x: 136, y: 86, s: 132, r: 8, o: 8 }
  ];
  const COUNT = SLOTS.length;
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

  /* ------------------------------------------------------------------ basket */
  // front surface point at angle th (radians, 0 = facing the viewer) and height fraction v (0 = rim, 1 = base)
  const R0 = 204, r0 = 38, R1 = 160, r1 = 26, HB = 168;
  const fp = (th, v) => [Math.sin(th) * (R0 + (R1 - R0) * v), Math.cos(th) * (r0 + (r1 - r0) * v) + HB * v];
  const P = a => a[0].toFixed(1) + ' ' + a[1].toFixed(1);
  function basketBack() {
    let wires = '';
    for (let x = -176; x <= 176; x += 22) wires += '<path d="M' + x + ' -40V40" />';
    return '<defs><linearGradient id="bkIn" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="#E9F0F4"/><stop offset=".55" stop-color="#C9D6DE"/><stop offset="1" stop-color="#9FB2BF"/></linearGradient>' +
      '<clipPath id="bkInClip"><ellipse cx="0" cy="0" rx="' + (R0 - 7) + '" ry="' + (r0 - 5) + '"/></clipPath></defs>' +
      '<ellipse cx="0" cy="0" rx="' + (R0 - 6) + '" ry="' + (r0 - 4) + '" fill="url(#bkIn)"/>' +
      '<g clip-path="url(#bkInClip)" stroke="#8EA4B3" stroke-width="2" opacity=".55">' + wires + '<path d="M-210 -14H210M-210 8H210" /></g>' +
      // back half of the rim: a rolled tube
      '<path d="M-' + R0 + ' 0A' + R0 + ' ' + r0 + ' 0 0 1 ' + R0 + ' 0" fill="none" stroke="#174C38" stroke-width="13" stroke-linecap="round"/>' +
      '<path d="M-' + (R0 - 2) + ' -3A' + (R0 - 2) + ' ' + (r0 - 2) + ' 0 0 1 ' + (R0 - 2) + ' -3" fill="none" stroke="#2F7656" stroke-width="3" stroke-linecap="round" opacity=".8"/>';
  }
  function basketFront() {
    const body = 'M-' + R0 + ' 0A' + R0 + ' ' + r0 + ' 0 0 0 ' + R0 + ' 0L' + R1 + ' ' + HB + 'A' + R1 + ' ' + r1 + ' 0 0 1 -' + R1 + ' ' + HB + 'Z';
    // perforated panel: rows of slots that follow the curve of the basket
    let slots = '', glints = '';
    const cols = 11, span = 1.2;
    for (let row = 0; row < 3; row++) {
      const v0 = .2 + row * .25, v1 = v0 + .15;
      for (let c = 0; c < cols; c++) {
        const t0 = -span + (c + .18) * (2 * span / cols), t1 = -span + (c + .82) * (2 * span / cols);
        const a = fp(t0, v0), b = fp(t1, v0), d = fp(t1, v1), e = fp(t0, v1);
        slots += '<path d="M' + P(a) + 'L' + P(b) + 'L' + P(d) + 'L' + P(e) + 'Z"/>';
        glints += '<path d="M' + P(e) + 'L' + P(d) + '"/>';
      }
    }
    const tag = fp(0, .44);
    return '<defs>' +
      '<linearGradient id="bkBody" x1="-1" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0A2C21"/><stop offset=".22" stop-color="#155A41"/><stop offset=".42" stop-color="#22704F"/><stop offset=".6" stop-color="#1A6146"/><stop offset=".85" stop-color="#114531"/><stop offset="1" stop-color="#09281E"/></linearGradient>' +
      '<linearGradient id="bkShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>' +
      '<clipPath id="bkClip"><path d="' + body + '"/></clipPath></defs>' +
      '<path d="' + body + '" fill="url(#bkBody)"/>' +
      '<g clip-path="url(#bkClip)"><g fill="#06201A" stroke="#06201A" stroke-width="2.5" stroke-linejoin="round" opacity=".88">' + slots + '</g>' +
      '<g stroke="#3E8C68" stroke-width="1.3" opacity=".45">' + glints + '</g><path d="' + body + '" fill="url(#bkShade)"/></g>' +
      // base rim and front rim tube with a soft highlight
      '<path d="M-' + R1 + ' ' + HB + 'A' + R1 + ' ' + r1 + ' 0 0 0 ' + R1 + ' ' + HB + '" fill="none" stroke="#0B3426" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M-' + R0 + ' 0A' + R0 + ' ' + r0 + ' 0 0 0 ' + R0 + ' 0" fill="none" stroke="#08261C" stroke-width="5" transform="translate(0 7)" opacity=".5"/>' +
      '<path d="M-' + R0 + ' 0A' + R0 + ' ' + r0 + ' 0 0 0 ' + R0 + ' 0" fill="none" stroke="#236B4D" stroke-width="15" stroke-linecap="round"/>' +
      '<path d="M-' + (R0 - 8) + ' -2A' + (R0 - 8) + ' ' + (r0 - 3) + ' 0 0 0 ' + (R0 - 8) + ' -2" fill="none" stroke="#7CC39F" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>' +
      // folded handles resting on both sides: coated wire with a dark grip
      handle(1) + handle(-1) +
      // NARX tag
      '<g transform="translate(' + P(tag) + ')"><rect x="-64" y="-21" width="128" height="42" rx="11" fill="#F4F8FB"/><rect x="-64" y="-21" width="128" height="42" rx="11" fill="none" stroke="#0A2C21" stroke-opacity=".25"/>' +
      '<g transform="translate(-56 -17) scale(.53)">' + window.NARX_BRAND.symbol({ fg: '#0F3D2E', cutColor: '#F4F8FB' }) + '</g>' +
      '<g transform="translate(-17 -8.5) scale(.44)">' + window.NARX_BRAND.wordmark('#0F3D2E') + '</g></g>';
  }
  function handle(side) {
    const s = side, x0 = s * (R0 - 6);
    const d = 'M' + x0 + ' -4C' + (s * (R0 + 46)) + ' -10 ' + (s * (R0 + 66)) + ' 58 ' + (s * (R0 + 26)) + ' 96';
    const grip = 'M' + (s * (R0 + 58)) + ' 28C' + (s * (R0 + 60)) + ' 50 ' + (s * (R0 + 52)) + ' 72 ' + (s * (R0 + 38)) + ' 86';
    return '<g fill="none" stroke-linecap="round"><path d="' + d + '" stroke="#08261C" stroke-width="10" opacity=".35" transform="translate(' + (s * 3) + ' 5)"/>' +
      '<path d="' + d + '" stroke="#1F6448" stroke-width="8"/><path d="' + d + '" stroke="#7CC39F" stroke-width="1.6" opacity=".6" transform="translate(' + (-s * 1.5) + ' -1.5)"/>' +
      '<path d="' + grip + '" stroke="#16211D" stroke-width="15"/><path d="' + grip + '" stroke="#3B4A44" stroke-width="3" opacity=".7" transform="translate(' + (-s * 3) + ' -2)"/>' +
      '<circle cx="' + x0 + '" cy="-3" r="5.5" fill="#123F2F"/><circle cx="' + (x0 - s * 1.5) + '" cy="-4.5" r="2" fill="#7CC39F" opacity=".7"/></g>';
  }

  N.intro = function () {
    if (document.getElementById('intro')) return;
    const t = N.t, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cands = pickProducts(), prods = cands.map(l => l[0] || null);
    const el = document.createElement('div');
    el.id = 'intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'introT');
    const itemSvg = (sl, i) => {
      const p = prods[i];
      const photo = p ? '<image class="in-ph" href="' + N.esc(p.image) + '" x="-50" y="-100" width="100" height="100" preserveAspectRatio="xMidYMax meet" filter="url(#inCut)" opacity="0"/>' : '';
      return '<g class="in-it" data-i="' + i + '" opacity="0"><g class="in-art"' + (p ? ' opacity="0"' : '') + '><g transform="translate(-50 -95)">' + sl.art() + '</g></g>' + photo + '</g>';
    };
    const credits = Array.from(new Set(prods.filter(Boolean).map(p => N.photoBy && N.photoBy(p.image)).filter(Boolean)));
    el.innerHTML =
      '<div class="in-top"><span class="in-logo">' + N.logo(28, 'dark') + '</span><div class="row" style="gap:8px">' +
      '<div class="seg in-lang" role="group" aria-label="' + t('hdr.lang') + '">' + ['en', 'ru', 'uz'].map(l => '<button type="button" data-il="' + l + '" aria-pressed="' + (N.S.lang === l) + '">' + l.toUpperCase() + '</button>').join('') + '</div>' +
      '<button type="button" class="in-skip" id="inSkip">' + t('intro.skip') + '</button></div></div>' +
      '<div class="in-main">' +
      '<figure class="in-card"><svg class="in-stage" viewBox="0 ' + VY0 + ' ' + VW + ' ' + VH + '" aria-hidden="true">' +
      '<defs><radialGradient id="inStudio" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".62" stop-color="#F1F5F9"/><stop offset="1" stop-color="#DCE5EE"/></radialGradient>' +
      '<radialGradient id="inFloor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#0B2230" stop-opacity=".34"/><stop offset="1" stop-color="#0B2230" stop-opacity="0"/></radialGradient>' +
      // near-white photo background → transparent; everything else keeps its own alpha
      '<filter id="inCut" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 -7.6 -7.6 -7.6 0 22.75" result="k"/><feComposite in="k" in2="SourceGraphic" operator="in"/></filter></defs>' +
      '<rect y="' + VY0 + '" width="' + VW + '" height="' + VH + '" rx="28" fill="url(#inStudio)"/>' +
      '<ellipse class="in-shadow" cx="' + CX + '" cy="' + (RIMY + HB + 18) + '" rx="235" ry="26" fill="url(#inFloor)"/>' +
      '<g class="in-basket" transform="translate(' + CX + ' ' + RIMY + ')"><g class="in-back">' + basketBack() + '</g>' +
      '<g class="in-items">' + SLOTS.map(itemSvg).join('') + '</g><g class="in-front">' + basketFront() + '</g></g></svg>' +
      '<figcaption class="in-cap">' + t('intro.cap') + (credits.length ? ' <span class="in-credit" hidden></span>' : '') + '</figcaption></figure>' +
      '<div class="in-side"><h1 id="introT" class="in-h">' + t('intro.title') + '</h1>' +
      '<p class="in-count" id="inCount" aria-live="polite">' + t('intro.empty') + '</p>' +
      '<button type="button" class="btn lime in-start" id="inStart">' + t('intro.start') + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>' +
      '<p class="in-note">' + t('intro.note') + '</p></div>' +
      '<p class="sr" aria-live="polite" id="inLive"></p></div>';
    document.body.appendChild(el);
    document.body.classList.add('intro-on');
    ['header.top', '#app', 'footer.site', '.tabbar', '.demo-strip'].forEach(s => { const x = document.querySelector(s); if (x) x.setAttribute('inert', ''); });

    const basket = el.querySelector('.in-basket'), shadow = el.querySelector('.in-shadow');
    const its = Array.from(el.querySelectorAll('.in-it')), count = el.querySelector('#inCount'), startBtn = el.querySelector('#inStart');
    const mobile = innerWidth < 700;

    // the photo credit names only retailers whose photos actually loaded
    function showCredit() {
      const cr = el.querySelector('.in-credit'); if (!cr) return;
      const by = Array.from(new Set(prods.filter((p, i) => p && usePhoto[i]).map(p => N.photoBy(p.image)).filter(Boolean)));
      cr.hidden = !by.length; cr.textContent = N.t('rd.photoBy', { r: by.join(', ') });
    }
    // photos: show each one when it has loaded; if it fails or is slow, keep the illustration for that slot
    const usePhoto = new Array(COUNT).fill(false);
    its.forEach((g, i) => {
      const img = g.querySelector('.in-ph'); if (!img) return;
      let k = 0, timer = 0;
      const ok = () => { clearTimeout(timer); usePhoto[i] = true; img.setAttribute('href', cands[i][k].image); prods[i] = cands[i][k]; img.setAttribute('opacity', '1'); g.querySelector('.in-art').setAttribute('opacity', '0'); showCredit(); };
      const bad = () => { clearTimeout(timer); usePhoto[i] = false; img.remove(); g.querySelector('.in-art').setAttribute('opacity', '1'); };
      // a retailer sometimes removes a photo: then the next matching catalogue product is tried, and only then the illustration
      const tryOne = () => {
        const p = cands[i][k]; if (!p) return bad();
        const probe = new Image(); probe.referrerPolicy = 'no-referrer';
        probe.onload = ok; probe.onerror = () => { clearTimeout(timer); k++; tryOne(); }; probe.src = p.image;
        timer = setTimeout(() => { if (!usePhoto[i]) { probe.onload = probe.onerror = null; k++; tryOne(); } }, 2500);
      };
      tryOne();
    });

    // choreography: each item fades in above the basket, falls with gentle gravity and a slight turn, then settles
    const T0 = 650, GAP = mobile ? 330 : 290, FALL = 860, SETTLE = 300;
    const rnd = (i, k) => { const x = Math.sin((i + 1) * 12.9898 * k) * 43758.5453; return x - Math.floor(x); };
    const plan = SLOTS.map((sl, i) => ({
      start: T0 + sl.o * GAP, x0: sl.x + (rnd(i, 1) - .5) * 90, y0: -RIMY + VY0 + 12 + sl.s * .92 + rnd(i, 2) * 22, r0: sl.r + (rnd(i, 3) - .5) * 34
    }));
    let prev = 0, elapsed = 0, raf = 0, landed = 0, done = false, extra = 0, bump = 0, fast = false;
    const total = () => T0 + (COUNT - 1) * GAP + FALL + SETTLE;
    function place(i, k) {
      const sl = SLOTS[i], pl = plan[i], g = its[i];
      // k: time since this item's start (ms)
      if (k <= 0) { g.setAttribute('opacity', '0'); return false; }
      const app = clamp(k / 220), f = clamp((k - 120) / FALL), s = clamp((k - 120 - FALL) / SETTLE);
      const fy = f * f * (3 - 2 * f) * .25 + f * f * .75;                 // mostly gravity, softened start
      let y = pl.y0 + (sl.y - pl.y0) * fy, x = pl.x0 + (sl.x - pl.x0) * easeInOut(f);
      if (f >= 1) y = sl.y + Math.sin(Math.PI * s) * 5 * (1 - s);           // settles a few pixels, no bounce
      const r = pl.r0 + (sl.r - pl.r0) * easeOut(f), sc = (sl.s / 100) * (.9 + .1 * easeOut(app));
      g.setAttribute('opacity', String(Math.min(1, app)));
      g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + r.toFixed(1) + ') scale(' + sc.toFixed(3) + ')');
      return f >= 1;
    }
    function frame(now) {
      elapsed += Math.min(64, prev ? now - prev : 16) * (fast ? 5 : 1); prev = now;
      const el_ = elapsed;
      let n = 0;
      for (let i = 0; i < COUNT; i++) if (place(i, el_ - plan[i].start)) n++;
      if (n > landed) { landed = n; bump = 1; updateCount(); }
      bump *= .82;
      basket.setAttribute('transform', 'translate(' + (CX + extra) + ' ' + (RIMY + bump * 2.2).toFixed(2) + ')');
      shadow.setAttribute('cx', CX + extra);
      if (el_ < total()) raf = requestAnimationFrame(frame);
      else { raf = 0; for (let i = 0; i < COUNT; i++) place(i, 1e6); landed = COUNT; updateCount(); }
    }
    function updateCount() {
      count.textContent = landed === 0 ? N.t('intro.empty') : landed === COUNT ? N.t('intro.full2', { m: COUNT }) : N.t('intro.count', { n: landed, m: COUNT });
      count.classList.toggle('full', landed === COUNT);
      el.classList.toggle('ready', landed === COUNT);
    }
    function showFinal() { for (let i = 0; i < COUNT; i++) place(i, 1e6); landed = COUNT; updateCount(); }

    function finish() {
      if (done) return; done = true; mark();
      cancelAnimationFrame(raf); showFinal();
      el.querySelector('#inLive').textContent = N.t('intro.full');
      if (reduce) return close(true);
      el.classList.add('complete');
      // the full basket rolls off to the right; the opening screen is cut away behind it, revealing the homepage
      const edge = document.createElement('div'); edge.className = 'in-edge'; el.appendChild(edge);
      document.body.classList.add('revealing');
      const card = el.querySelector('.in-card');
      const tA = performance.now() + 180, DUR = 1100;
      const run = now => {
        const k = clamp((now - tA) / DUR); extra = 1100 * k * k;
        basket.setAttribute('transform', 'translate(' + (CX + extra) + ' ' + RIMY + ')'); shadow.setAttribute('cx', CX + extra);
        const r = card.getBoundingClientRect(), x = Math.max(0, Math.min(innerWidth, r.left + (k * k) * (innerWidth - r.left + 40)));
        if (k > 0) { el.style.clipPath = 'inset(0 0 0 ' + x + 'px)'; edge.style.transform = 'translateX(' + x + 'px)'; edge.style.opacity = '1'; }
        if (k < 1 && x < innerWidth) requestAnimationFrame(run); else close();
      };
      requestAnimationFrame(run);
    }
    function close(skip) {
      done = true; mark(); cancelAnimationFrame(raf);
      if (skip) { el.classList.add('fade'); setTimeout(cleanup, 260); } else cleanup();
    }
    function cleanup() {
      el.remove(); document.body.classList.remove('intro-on');
      setTimeout(() => document.body.classList.remove('revealing'), 50);
      ['header.top', '#app', 'footer.site', '.tabbar', '.demo-strip'].forEach(s => { const x = document.querySelector(s); if (x) x.removeAttribute('inert'); });
      const h = document.getElementById('heroSearch'); if (h) h.focus({ preventScroll: true });
    }
    el.querySelector('#inSkip').addEventListener('click', () => close(true));
    startBtn.addEventListener('click', () => {
      if (landed < COUNT && !reduce) { fast = true; const wait = () => { if (landed >= COUNT || !raf) { showFinal(); setTimeout(finish, 220); } else requestAnimationFrame(wait); }; wait(); }
      else finish();
    });
    el.addEventListener('keydown', e => {
      if (e.key === 'Escape') close(true);
      if (e.key === 'Tab') { const f = Array.from(el.querySelectorAll('button')); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
    el.querySelectorAll('[data-il]').forEach(b => b.addEventListener('click', () => {
      N.setLang(b.dataset.il, true);
      el.querySelectorAll('[data-il]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      el.querySelector('#introT').textContent = N.t('intro.title');
      el.querySelector('#inSkip').textContent = N.t('intro.skip');
      startBtn.firstChild.textContent = N.t('intro.start');
      el.querySelector('.in-note').textContent = N.t('intro.note');
      el.querySelector('.in-cap').firstChild.textContent = N.t('intro.cap') + (credits.length ? ' ' : '');
      showCredit();
      updateCount();
    }));

    if (reduce) showFinal(); else raf = requestAnimationFrame(frame);
    setTimeout(() => startBtn.focus({ preventScroll: true }), 50);
    N._introDebug = { seek: ms => { elapsed = ms; let n = 0; for (let i = 0; i < COUNT; i++) if (place(i, ms - plan[i].start)) n++; landed = n; updateCount(); }, finish, close: () => close(true), state: () => ({ landed, done, photos: usePhoto.filter(Boolean).length, picked: prods.map(p => p && p.id) }) };
  };
})();
