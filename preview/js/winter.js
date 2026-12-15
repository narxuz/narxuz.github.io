/* NARX winter edition: continuous snowfall, seasonal hero details, snow switch.
   Season: 1 December – 20 January (Tashkent dates); ?winter=1 / ?winter=0 forces it on or off for testing.
   Snow is drawn on one fixed <canvas> (no DOM particles), never catches clicks, sleeps while the tab is hidden,
   and is clipped out of cards, tables and inputs so prices and product information are never covered. */
(function () {
  const N = window.NARX, S = N.S, t = (k, v) => N.t(k, v), root = document.documentElement;
  const q = location.search;
  const now = new Date(), m = now.getMonth(), d = now.getDate();
  const inSeason = /[?&]winter=1\b/.test(q) || (!/[?&]winter=0\b/.test(q) && ((m === 11) || (m === 0 && d <= 20)));
  N.winter = { season: inSeason };
  if (!inSeason) return;
  root.classList.add('winter');

  const reduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  S.opt = S.opt || {};
  const snowWanted = () => (typeof S.opt.snow === 'boolean' ? S.opt.snow : !reduce.matches);

  /* ---------------------------------------------------------------- canvas */
  const cv = document.createElement('canvas');
  cv.id = 'snow'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1, flakes = [], raf = 0, last = 0, running = false;

  // Snow crystals: ten different six-fold designs, generated once from fixed seeds and drawn into small sprites.
  // Each design has one main arm repeated six times, with mirrored side branches (some branches carry their own twigs),
  // and some have a hexagonal centre plate or plates at the tips. White version for dark backgrounds, frost-blue for light ones.
  function sprite(size, draw) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return c; }
  function design(seed) {
    let x = seed * 9301 + 49297; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
    const kind = seed % 5;                                   // 0 stellar dendrite, 1 simple, 2 plate + arms, 3 fern, 4 sectored plate
    const branches = [];
    const nb = kind === 1 ? 2 : kind === 3 ? 5 + Math.floor(r() * 2) : kind === 4 ? 2 : 2 + Math.floor(r() * 3);
    for (let i = 0; i < nb; i++) {
      const at = kind === 3 ? .22 + i * .12 : .3 + (i / Math.max(1, nb)) * .55 + r() * .06;
      const len = (kind === 1 ? (i ? .16 : .28) : kind === 3 ? .2 - i * .022 : .34 - i * .07) * (.85 + r() * .3);
      branches.push({ at: Math.min(.92, at), len: Math.max(.06, len), ang: (kind === 3 ? 48 : 55 + r() * 10) * Math.PI / 180, twig: kind === 0 && i === 0 && r() > .3 });
    }
    return { kind, branches, plate: kind === 2 || kind === 4 ? .2 + r() * .12 : (r() > .6 ? .11 : 0), tip: kind === 4 || kind === 1 || (kind === 2 && r() > .5), w: .05 + r() * .02 };
  }
  const DESIGNS = Array.from({ length: 10 }, (_, i) => design(i * 7 + 3 + (i >= 5 ? 5 : 0)));
  function drawCrystal(g, d, R, col, halo) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const pass of [{ c: halo, k: 2.3 }, { c: col, k: 1 }]) {
      g.strokeStyle = pass.c;
      for (let a = 0; a < 6; a++) {
        g.save(); g.rotate(a * Math.PI / 3);
        g.beginPath(); g.lineWidth = R * d.w * pass.k; g.moveTo(0, 0); g.lineTo(0, -R); g.stroke();
        g.beginPath(); g.lineWidth = R * d.w * .8 * pass.k;
        for (const b of d.branches) {
          const y = -R * b.at, l = R * b.len;
          for (const sd of [-1, 1]) {
            const ex = sd * Math.sin(b.ang) * l, ey = y - Math.cos(b.ang) * l;
            g.moveTo(0, y); g.lineTo(ex, ey);
            if (b.twig) { const mx = ex * .55, my = y + (ey - y) * .55; g.moveTo(mx, my); g.lineTo(mx + sd * l * .05, my - l * .32); }
          }
        }
        if (d.tip) { const y = -R * .9, w = R * .1; g.moveTo(-w, y + w * .6); g.lineTo(0, y - w * .4); g.lineTo(w, y + w * .6); }
        g.stroke(); g.restore();
      }
    }
    if (d.plate) {
      g.beginPath();
      for (let a = 0; a < 6; a++) { const t = a * Math.PI / 3 + Math.PI / 6, p = R * d.plate; if (a) g.lineTo(Math.cos(t) * p, Math.sin(t) * p); else g.moveTo(Math.cos(t) * p, Math.sin(t) * p); }
      g.closePath(); g.fillStyle = halo; g.fill(); g.lineWidth = R * d.w * .7; g.strokeStyle = col; g.stroke();
    }
  }
  const SZ = 96;
  const SPR_D = DESIGNS.map(d => sprite(SZ, (g, s) => { g.translate(s / 2, s / 2); drawCrystal(g, d, s * .44, 'rgba(255,255,255,.96)', 'rgba(190,220,250,.22)'); }));
  const SPR_L = DESIGNS.map(d => sprite(SZ, (g, s) => { g.translate(s / 2, s / 2); drawCrystal(g, d, s * .44, 'rgba(92,138,184,.92)', 'rgba(255,255,255,.85)'); }));
  const darkScheme = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  const pageIsDark = () => root.dataset.theme === 'dark' || (root.dataset.theme !== 'light' && darkScheme.matches);
  let darkZones = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function make(fresh) {
    const k = Math.random(), f = { d: Math.floor(Math.random() * DESIGNS.length), rot: rnd(0, 6.28), vr: rnd(-.5, .5) };
    if (k < .45) Object.assign(f, { layer: 0, size: rnd(13, 17), vy: rnd(16, 26), a: rnd(.45, .65) });            // far: small, slow, fainter
    else if (k < .9) Object.assign(f, { layer: 1, size: rnd(19, 27), vy: rnd(24, 38), a: rnd(.7, .9) });         // middle
    else Object.assign(f, { layer: 2, size: rnd(32, 44), vy: rnd(30, 42), a: rnd(.8, .95), vr: rnd(-.3, .3) });  // close to the viewer
    f.amp = rnd(8, 24); f.freq = rnd(.2, .6); f.ph = rnd(0, 6.28); f.x = rnd(-20, W + 20);
    f.y = fresh ? rnd(-H * .15, H) : rnd(-60, -14);
    return f;
  }
  function populate() {
    const area = W * H, mobile = W < 640;
    const n = Math.round(Math.min(mobile ? 30 : 75, Math.max(mobile ? 20 : 40, area / (mobile ? 15000 : 15500))));
    flakes = [];
    for (let i = 0; i < n; i++) flakes.push(make(true));
  }
  function resize() {
    const w = innerWidth, h = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const grew = w * h > W * H * 1.3 || w * h < W * H * .7;
    W = w; H = h; DPR = dpr;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    if (!flakes.length || grew) populate();
    refreshShields();
  }

  /* ------------------------------------------- shields: where snow never falls */
  // cards, tables, inputs, menus and dialogs: snow passes behind them, so numbers and product details stay clean
  const SHIELD = 'h1,h2,.hero .sub,.shead p,.lead,.card,.pcard,.mini,.ladder,table,.sbox,input,select,textarea,.btn,.pill,.chip,.sugg,.modal,.toast,.cmp-tray,.loc-card,.fig,.tbl,.stat,[data-nosnow]';
  let shields = [], shieldTimer = 0;
  function refreshShields() {
    const sy = scrollY, sx = scrollX, list = [];
    // while the opening screen covers the page, only its own boxes count
    const els = document.getElementById('intro') ? document.querySelectorAll('#intro h1,#intro .in-ny,#intro .in-slider,#intro .btn,#intro .in-skip,#intro .seg,#intro .in-count,#intro .in-kbd,#intro .in-photo')
      : document.querySelectorAll('#app ' + SHIELD.split(',').join(',#app ') + ',footer [data-nosnow],footer.site .btn,footer.site a.f-mail');
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      list.push([r.left + sx, r.top + sy, r.width, r.height, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0]);
    }
    // drop boxes inside other boxes (an even-odd clip would otherwise let snow back in)
    list.sort((a, b) => b[2] * b[3] - a[2] * a[3]);
    const keep = [];
    for (const b of list) if (!keep.some(o => b[0] >= o[0] - 1 && b[1] >= o[1] - 1 && b[0] + b[2] <= o[0] + o[2] + 1 && b[1] + b[3] <= o[1] + o[3] + 1)) keep.push(b);
    shields = keep;
    darkZones = Array.from(document.querySelectorAll('#app .hero, footer.site, #intro')).map(el => { const r = el.getBoundingClientRect(); return [r.left + sx, r.top + sy, r.width, r.height]; });
  }
  function queueShields() { clearTimeout(shieldTimer); shieldTimer = setTimeout(refreshShields, 120); }
  new MutationObserver(queueShields).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  new MutationObserver(queueShields).observe(document.body, { childList: true });
  addEventListener('hashchange', queueShields);
  addEventListener('load', queueShields);
  setInterval(() => { if (running) refreshShields(); }, 1500);

  /* ------------------------------------------------------------------ frame */
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
    const slow = reduce.matches ? .45 : 1, wind = Math.sin(ts / 9000) * 9 + Math.sin(ts / 3100) * 3;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    const sy = scrollY, sx = scrollX;
    const darkPage = pageIsDark();
    const dz = darkZones.map(z => [z[0] - sx, z[1] - sy, z[2], z[3]]).filter(z => z[1] < H && z[1] + z[3] > 0);
    for (const f of flakes) {
      f.ph += f.freq * dt;
      f.y += f.vy * dt * slow;
      f.x += (Math.cos(f.ph) * f.amp * f.freq + wind * (f.layer === 0 ? .5 : 1)) * dt * slow;
      if (f.y > H + 30 || f.x < -50 || f.x > W + 50) Object.assign(f, make(false));
      // appear softly at the top, melt away near the bottom
      const fade = Math.min(1, (f.y + 20) / 90) * Math.min(1, (H + 10 - f.y) / 120);
      if (fade <= 0) continue;
      ctx.globalAlpha = f.a * fade;
      const onDark = darkPage || dz.some(z => f.x >= z[0] && f.x <= z[0] + z[2] && f.y >= z[1] && f.y <= z[1] + z[3]);
      const img = onDark ? SPR_D[f.d] : SPR_L[f.d];
      const s = f.size * (onDark ? 1 : 1.06);
      f.rot += f.vr * dt * slow;
      const c = Math.cos(f.rot), sn = Math.sin(f.rot);
      ctx.setTransform(DPR * c, DPR * sn, -DPR * sn, DPR * c, DPR * f.x, DPR * f.y);
      ctx.drawImage(img, -s / 2, -s / 2, s, s);
    }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // then erase the shielded boxes (cards, tables, inputs…): snow passes behind them; overlapping boxes simply erase together
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
    ctx.beginPath();
    for (const s of shields) {
      const x = s[0] - sx, y = s[1] - sy;
      if (y > H || y + s[3] < 0 || x > W || x + s[2] < 0) continue;
      if (ctx.roundRect && s[4]) ctx.roundRect(x, y, s[2], s[3], Math.min(s[4], 24)); else ctx.rect(x, y, s[2], s[3]);
    }
    ctx.fill('nonzero');
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
  }
  function start() {
    if (running || document.hidden) return;
    running = true; last = 0; cv.hidden = false;
    refreshShields(); raf = requestAnimationFrame(frame);
  }
  function stop(clear) {
    running = false; cancelAnimationFrame(raf);
    if (clear) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); cv.hidden = true; }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(false); else if (snowWanted()) start(); });
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(resize, 150); });
  if (reduce.addEventListener) reduce.addEventListener('change', () => { if (typeof S.opt.snow !== 'boolean') apply(); });

  /* ----------------------------------------------------------- snow switch */
  const FLAKE = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M4.2 6.5l15.6 11M4.2 17.5l15.6-11M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5M3 9.6l3.4.9-.9 3.4M21 14.4l-3.4-.9.9-3.4M3 14.4l3.4-.9-.9-3.4M21 9.6l-3.4.9.9 3.4"/></svg>';
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'tbtn snowbtn'; btn.id = 'snowBtn'; btn.innerHTML = FLAKE + '<span class="sr" id="snowBtnL"></span>';
  const tools = document.querySelector('header.top .tools');
  if (tools) tools.insertBefore(btn, tools.querySelector('.langw') || tools.firstChild);
  function label() {
    const on = snowWanted();
    btn.setAttribute('aria-pressed', String(on));
    const l = t(on ? 'win.snowOn' : 'win.snowOff');
    btn.title = l; document.getElementById('snowBtnL').textContent = l;
  }
  function apply() { label(); if (snowWanted()) { if (!W) resize(); start(); } else stop(true); }
  btn.addEventListener('click', () => {
    S.opt.snow = !snowWanted(); N.save(); apply();
    if (N.toast) N.toast(t(S.opt.snow ? 'win.toastOn' : 'win.toastOff'));
  });
  const setLang0 = N.setLang; N.setLang = function (l) { const r = setLang0.apply(this, arguments); label(); if (typeof relabelNY === 'function') relabelNY(); return r; };
  N.winter.apply = apply; N.winter.label = label; N.winter._state = () => ({ running, flakes: flakes.length, shields: shields.length, W, H });

  /* ------------------------------------------------- hero: garland, pine, note */
  // a small pine sprig: a curved twig with dense fine needles, two side shoots, and soft clumps of snow resting on top
  const PINE = (flip) => {
    let seed = 11; const rr = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const q = (p0, p1, p2, u) => [(1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1]];
    const branch = (p0, p1, p2, n, len) => {
      let back = '', front = '';
      for (let i = 0; i <= n; i++) {
        const u = i / n, [x, y] = q(p0, p1, p2, u), [x2, y2] = q(p0, p1, p2, Math.min(1, u + .02));
        const ang = Math.atan2(y2 - y, x2 - x), l = len * (1 - u * .5) * (.8 + rr() * .4);
        for (const side of [-1, 1]) {
          const a = ang + side * (.75 + rr() * .35);
          const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l;
          const p = `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}"/>`;
          if (side < 0) front += p; else back += p;
        }
      }
      // snow: soft clumps along the upper side of the twig
      let snow = '';
      for (const [u0, u1, w] of [[.08, .3, 4.2], [.38, .58, 3.6], [.66, .82, 2.8]]) {
        let d = '';
        for (let k = 0; k <= 6; k++) { const u = u0 + (u1 - u0) * k / 6, [x, y] = q(p0, p1, p2, u); d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + (y - 3.2).toFixed(1); }
        snow += `<path d="${d}" stroke-width="${w}"/>`;
      }
      return { back, front, snow };
    };
    const P = [branch([2, 44], [70, 36], [156, 8], 44, 15), branch([58, 33], [76, 40], [98, 50], 14, 10), branch([104, 21], [122, 25], [146, 35], 12, 9)];
    return `<svg class="w-pine${flip ? ' flip' : ''}" viewBox="0 0 164 64" aria-hidden="true" focusable="false"><g fill="none" stroke-linecap="round">` +
      `<g stroke="#1B4C35" stroke-width="1.2">${P.map(p => p.back).join('')}</g>` +
      `<path d="M2 44Q70 36 156 8M58 33Q76 40 98 50M104 21Q122 25 146 35" stroke="#4A3324" stroke-width="1.8"/>` +
      `<g stroke="#2E7352" stroke-width="1.2">${P.map(p => p.front).join('')}</g>` +
      `<g stroke="#F4F8FC" opacity=".93" filter="url(#wSnowBlur)">${P.map(p => p.snow).join('')}</g></g>` +
      `<defs><filter id="wSnowBlur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation=".8"/></filter></defs></svg>`;
  };
  function decorateHero() {
    const hero = document.querySelector('#app .hero');
    if (!hero || hero.querySelector('.w-garland')) return;
    // garland: a thin wire between two pine sprigs, with soft warm-white lights (no flashing)
    const g = document.createElement('div'); g.className = 'w-garland'; g.setAttribute('aria-hidden', 'true');
    const n = innerWidth < 640 ? 9 : 17;
    let bulbs = '';
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, seg = u < .5 ? u * 2 : (u - .5) * 2;   // two drooping spans
      const y = 6 + 30 * 4 * seg * (1 - seg);
      bulbs += `<i style="left:${(u * 100).toFixed(2)}%;top:${y.toFixed(1)}px;animation-delay:${(-i * .73 % 5).toFixed(2)}s"></i>`;
    }
    g.innerHTML = '<svg viewBox="0 0 1000 44" preserveAspectRatio="none"><path d="M0 6Q250 66 500 6Q750 66 1000 6" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg>' + bulbs;
    hero.prepend(g);
    hero.insertAdjacentHTML('afterbegin', PINE(false) + PINE(true));
    const h1 = hero.querySelector('h1');
    if (h1 && !hero.querySelector('.w-kicker')) h1.insertAdjacentHTML('beforebegin', '<p class="w-kicker">' + FLAKE + '<span data-i18n="win.kicker">' + N.esc(t('win.kicker')) + '</span>' +
      (N.nyGreet && N.nyGreet() ? '<span class="w-ny">' + N.esc(N.nyGreet()) + '</span>' : '') + '</p>');
    // baubles hanging on thin threads under the pine sprigs, swaying slowly
    hero.insertAdjacentHTML('afterbegin', BAUBLES('l') + BAUBLES('r'));
    queueShields();
  }
  new MutationObserver(decorateHero).observe(document.getElementById('app') || document.body, { childList: true });
  decorateHero();

  /* ------------------------------------------------- New Year details */
  function BALL(c, c2, pat) {
    return '<svg viewBox="0 0 40 48" aria-hidden="true" focusable="false"><defs><radialGradient id="wbS' + pat + '" cx=".34" cy=".38" r=".75"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient></defs>' +
      '<path d="M17 4a3 3 0 0 1 6 0" fill="none" stroke="#C9A24C" stroke-width="1.6"/><rect x="14" y="4" width="12" height="7" rx="2" fill="#D9B45A"/><rect x="14" y="8.5" width="12" height="1.5" fill="#A9822F"/>' +
      '<circle cx="20" cy="28" r="17" fill="' + c + '"/>' +
      (pat === 1 ? '<path d="M3.5 25Q20 33 36.5 25M3.6 31Q20 39 36.4 31" fill="none" stroke="' + c2 + '" stroke-width="2.2" opacity=".85"/>'
        : pat === 2 ? '<g fill="' + c2 + '" opacity=".9"><circle cx="12" cy="22" r="2"/><circle cx="22" cy="18" r="1.6"/><circle cx="29" cy="27" r="2"/><circle cx="16" cy="33" r="1.6"/><circle cx="25" cy="37" r="2"/><circle cx="9" cy="30" r="1.3"/></g>'
        : '<path d="M20 16l2.2 6.8h7.1l-5.8 4.2 2.2 6.8-5.7-4.2-5.7 4.2 2.2-6.8-5.8-4.2h7.1z" fill="' + c2 + '" opacity=".85"/>') +
      '<circle cx="20" cy="28" r="17" fill="url(#wbS' + pat + ')"/><ellipse cx="13" cy="20" rx="4.5" ry="3" fill="#fff" opacity=".55" transform="rotate(-35 13 20)"/></svg>';
  }
  function BAUBLES(side) {
    const set = side === 'l' ? [[34, 58, '#D63440', '#F7D27A', 1], [82, 34, '#E9B949', '#FFF3C8', 3], [124, 70, '#3E7CC0', '#EAF4FF', 2]]
      : [[30, 66, '#E9B949', '#B8232F', 2], [76, 40, '#D63440', '#FFF3C8', 3], [120, 54, '#2E8A5B', '#F7D27A', 1]];
    return '<div class="w-baubles ' + side + '" aria-hidden="true">' + set.map(([x, l, c, c2, pat], i) =>
      '<span class="w-bb" style="left:' + x + 'px;--l:' + l + 'px;animation-delay:' + (-i * 1.7 - (side === 'r' ? .9 : 0)).toFixed(1) + 's">' + BALL(c, c2, pat) + '</span>').join('') + '</div>';
  }
  // a Santa hat on the NARX symbol in the header and on the assistant button (decoration only)
  const HAT = '<svg class="w-hat" viewBox="0 0 44 36" aria-hidden="true" focusable="false"><path d="M5 25C8 13 17 4 29 5C36 6 40 11 39.5 17.5C36.5 13.5 32 12.4 28.4 13.6C30.6 17.6 30.8 21.8 30.6 25Z" fill="#D63440"/>' +
    '<path d="M29 5C36 6 40 11 39.5 17.5C37.6 15 35.3 13.7 33 13.2C33.6 10 32 6.8 29 5Z" fill="#A61E2B" opacity=".55"/><path d="M10 19C14 12 19 8.5 25 7.6" fill="none" stroke="#F27C84" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>' +
    '<rect x="1.5" y="22.5" width="32.5" height="9.5" rx="4.75" fill="#F5F7F9"/><path d="M5 25.5h25" stroke="#DCE3EA" stroke-width="1.4" stroke-linecap="round"/><circle cx="39" cy="18.5" r="4.6" fill="#fff"/><circle cx="37.8" cy="17.2" r="1.6" fill="#E8EEF3"/></svg>';
  function hats() {
    const logo = document.querySelector('header.top .logo');
    if (logo && !logo.querySelector('.w-hat')) logo.insertAdjacentHTML('beforeend', HAT);
    const as = document.getElementById('asLaunch');
    if (as && !as.querySelector('.w-hat')) as.insertAdjacentHTML('beforeend', HAT);
  }
  hats(); setTimeout(hats, 0); addEventListener('load', hats);
  // footer: a line of snowy fir trees with a few warm lights, and a holiday wish
  function forest() {
    const f = document.querySelector('footer.site');
    if (!f || f.querySelector('.w-forest')) return;
    let sd = 7; const rr = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    let trees = '', snow = '', lights = '';
    for (let x = 6; x < 1200;) {
      const h = 34 + rr() * 40, w = h * (.52 + rr() * .1), base = 92 - rr() * 6, tiers = 3;
      let d = '', sn = '';
      for (let k = 0; k < tiers; k++) {
        const top = base - h + k * h * .26, bot = base - (tiers - 1 - k) * h * .14 - (k < tiers - 1 ? h * .12 : 0), hw = w * (.42 + k * .2) / 1;
        d += 'M' + x.toFixed(1) + ' ' + top.toFixed(1) + 'L' + (x + hw).toFixed(1) + ' ' + bot.toFixed(1) + 'L' + (x - hw).toFixed(1) + ' ' + bot.toFixed(1) + 'Z';
        const sh = hw * .42, sy = top + (bot - top) * .3;
        sn += 'M' + x.toFixed(1) + ' ' + (top + .5).toFixed(1) + 'L' + (x + sh).toFixed(1) + ' ' + sy.toFixed(1) + 'Q' + x.toFixed(1) + ' ' + (sy - 2.5).toFixed(1) + ' ' + (x - sh).toFixed(1) + ' ' + sy.toFixed(1) + 'Z';
        if (rr() < .5) lights += '<circle cx="' + (x + (rr() - .5) * hw).toFixed(1) + '" cy="' + (bot - 3 - rr() * 4).toFixed(1) + '" r="1.5"/>';
      }
      trees += '<path d="' + d + 'M' + (x - 2) + ' ' + base.toFixed(1) + 'h4v6h-4z"/>'; snow += '<path d="' + sn + '"/>';
      x += w * (.9 + rr() * .9);
    }
    f.insertAdjacentHTML('afterbegin', '<div class="w-forest" aria-hidden="true"><svg viewBox="0 0 1200 100" preserveAspectRatio="xMidYMax slice">' +
      '<g fill="#0B2232">' + trees + '</g><g fill="#EAF4FF" opacity=".55">' + snow + '</g><g fill="#FFD98A" class="w-fl">' + lights + '</g>' +
      '<path d="M0 100V95Q150 89 300 94T600 93T900 95T1200 92V100Z" fill="#EAF4FF" opacity=".18"/></svg></div>');
    const legal = f.querySelector('.legal');
    if (legal && !f.querySelector('.w-wish')) legal.insertAdjacentHTML('beforebegin', '<p class="w-wish"><span>' + N.esc(wish()) + '</span></p>');
  }
  const wish = () => (new Date().getMonth() === 0 ? (N.nyGreet && N.nyGreet()) || t('win.nyWish') : t('win.nyWish'));
  forest();
  function relabelNY() {
    document.querySelectorAll('.w-ny').forEach(e => { e.textContent = N.nyGreet ? N.nyGreet() : ''; });
    document.querySelectorAll('.w-wish span').forEach(e => { e.textContent = wish(); });
  }

  /* --------------------------------------------- header: frost when scrolled */
  const hdr = document.querySelector('header.top');
  let scTick = false;
  addEventListener('scroll', () => { if (scTick) return; scTick = true; requestAnimationFrame(() => { scTick = false; if (hdr) hdr.classList.toggle('scrolled', scrollY > 8); }); }, { passive: true });

  resize();
  apply();
})();
