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

  // sprites, drawn once: a soft particle, a sharper particle, and a fine six-armed crystal
  function sprite(size, draw) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return c; }
  const SOFT = sprite(64, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.35, 'rgba(240,247,255,.75)'); r.addColorStop(.7, 'rgba(169,203,234,.28)'); r.addColorStop(1, 'rgba(169,203,234,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
  const DOT = sprite(32, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.55, 'rgba(236,245,255,.95)'); r.addColorStop(.8, 'rgba(150,186,222,.55)'); r.addColorStop(1, 'rgba(150,186,222,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
  const CRYSTAL = sprite(96, (g, s) => {
    const c = s / 2, R = s * 0.42;
    g.translate(c, c); g.lineCap = 'round';
    for (const pass of [{ w: 3.2, col: 'rgba(120,160,200,.35)' }, { w: 1.6, col: 'rgba(255,255,255,.95)' }]) {
      g.strokeStyle = pass.col; g.lineWidth = pass.w;
      for (let i = 0; i < 6; i++) {
        g.save(); g.rotate(i * Math.PI / 3);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R);
        for (const [p, l] of [[.42, .22], [.68, .17]]) { g.moveTo(0, -R * p); g.lineTo(-R * l, -R * (p + l * .85)); g.moveTo(0, -R * p); g.lineTo(R * l, -R * (p + l * .85)); }
        g.stroke(); g.restore();
      }
    }
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(0, 0, 2.4, 0, 7); g.fill();
  });

  // on light backgrounds pure white snow would vanish: there the same particles are drawn in frost blue
  const LSOFT = sprite(64, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(150,186,222,.75)'); r.addColorStop(.45, 'rgba(169,203,234,.5)'); r.addColorStop(1, 'rgba(169,203,234,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
  const LDOT = sprite(32, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(196,220,243,1)'); r.addColorStop(.75, 'rgba(120,162,204,.75)'); r.addColorStop(1, 'rgba(120,162,204,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
  const LCRYSTAL = sprite(96, (g, s) => {
    const c = s / 2, R = s * 0.42; g.translate(c, c); g.lineCap = 'round';
    for (const pass of [{ w: 3, col: 'rgba(255,255,255,.9)' }, { w: 1.5, col: 'rgba(104,150,196,.9)' }]) {
      g.strokeStyle = pass.col; g.lineWidth = pass.w;
      for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R); for (const [p, l] of [[.42, .22], [.68, .17]]) { g.moveTo(0, -R * p); g.lineTo(-R * l, -R * (p + l * .85)); g.moveTo(0, -R * p); g.lineTo(R * l, -R * (p + l * .85)); } g.stroke(); g.restore(); }
    }
  });
  const LIGHT = new Map([[SOFT, LSOFT], [DOT, LDOT], [CRYSTAL, LCRYSTAL]]);
  const darkScheme = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  const pageIsDark = () => root.dataset.theme === 'dark' || (root.dataset.theme !== 'light' && darkScheme.matches);
  let darkZones = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function make(fresh) {
    const k = Math.random(), f = {};
    if (k < .55) Object.assign(f, { layer: 0, img: SOFT, r: rnd(1.6, 3.2), vy: rnd(14, 26), a: rnd(.35, .6) });        // far, soft and slow
    else Object.assign(f, { layer: 1, img: DOT, r: rnd(1.3, 2.6), vy: rnd(28, 48), a: rnd(.55, .9) });               // middle, crisp
    f.amp = rnd(6, 22); f.freq = rnd(.25, .7); f.ph = rnd(0, 6.28); f.x = rnd(-20, W + 20);
    f.y = fresh ? rnd(-H, H) : rnd(-60, -10);
    return f;
  }
  function makeCrystal(fresh) {
    return { layer: 2, img: CRYSTAL, r: rnd(7, 11), vy: rnd(18, 28), a: rnd(.55, .8), amp: rnd(14, 26), freq: rnd(.15, .3), ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-.35, .35), x: rnd(0, W), y: fresh ? rnd(-H, H) : rnd(-80, -20) };
  }
  function populate() {
    const area = W * H, mobile = W < 640;
    const n = Math.round(Math.min(mobile ? 55 : 150, Math.max(mobile ? 28 : 60, area / (mobile ? 9000 : 9500))));
    const crystals = mobile ? 2 : W < 1100 ? 3 : 4;
    flakes = [];
    for (let i = 0; i < n; i++) flakes.push(make(true));
    for (let i = 0; i < crystals; i++) flakes.push(makeCrystal(true));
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
    const els = document.querySelectorAll('#app ' + SHIELD.split(',').join(',#app ') + ',footer [data-nosnow],footer.site .btn,footer.site a.f-mail');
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
    darkZones = Array.from(document.querySelectorAll('#app .hero, footer.site')).map(el => { const r = el.getBoundingClientRect(); return [r.left + sx, r.top + sy, r.width, r.height]; });
  }
  function queueShields() { clearTimeout(shieldTimer); shieldTimer = setTimeout(refreshShields, 120); }
  new MutationObserver(queueShields).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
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
    // clip out shielded boxes that are on screen
    const sy = scrollY, sx = scrollX;
    ctx.beginPath(); ctx.rect(0, 0, W, H);
    for (const s of shields) {
      const x = s[0] - sx, y = s[1] - sy;
      if (y > H || y + s[3] < 0 || x > W || x + s[2] < 0) continue;
      if (ctx.roundRect && s[4]) ctx.roundRect(x, y, s[2], s[3], Math.min(s[4], 24)); else ctx.rect(x, y, s[2], s[3]);
    }
    ctx.clip('evenodd');
    const darkPage = pageIsDark();
    const dz = darkZones.map(z => [z[0] - sx, z[1] - sy, z[2], z[3]]).filter(z => z[1] < H && z[1] + z[3] > 0);
    for (const f of flakes) {
      f.ph += f.freq * dt;
      f.y += f.vy * dt * slow;
      f.x += (Math.cos(f.ph) * f.amp * f.freq + wind * (f.layer === 0 ? .5 : 1)) * dt * slow;
      if (f.y > H + 20 || f.x < -40 || f.x > W + 40) Object.assign(f, f.layer === 2 ? makeCrystal(false) : make(false));
      // appear softly at the top, melt away near the bottom
      const fade = Math.min(1, (f.y + 20) / 90) * Math.min(1, (H + 10 - f.y) / 120);
      if (fade <= 0) continue;
      ctx.globalAlpha = f.a * fade;
      const onDark = darkPage || dz.some(z => f.x >= z[0] && f.x <= z[0] + z[2] && f.y >= z[1] && f.y <= z[1] + z[3]);
      const img = onDark ? f.img : LIGHT.get(f.img);
      if (!onDark) ctx.globalAlpha = Math.min(1, f.a * fade * 1.15);
      const s = f.r * 2 * (f.layer === 0 ? 2.2 : f.layer === 1 ? 1.6 : 1.9) * (onDark ? 1 : 1.12);
      if (f.layer === 2) { f.rot += f.vr * dt * slow; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.drawImage(img, -s / 2, -s / 2, s, s); ctx.restore(); }
      else ctx.drawImage(img, f.x - s / 2, f.y - s / 2, s, s);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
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
  const setLang0 = N.setLang; N.setLang = function (l) { const r = setLang0.apply(this, arguments); label(); return r; };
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
    if (h1 && !hero.querySelector('.w-kicker')) h1.insertAdjacentHTML('beforebegin', '<p class="w-kicker">' + FLAKE + '<span data-i18n="win.kicker">' + N.esc(t('win.kicker')) + '</span></p>');
    queueShields();
  }
  new MutationObserver(decorateHero).observe(document.getElementById('app') || document.body, { childList: true });
  decorateHero();

  /* --------------------------------------------- header: frost when scrolled */
  const hdr = document.querySelector('header.top');
  let scTick = false;
  addEventListener('scroll', () => { if (scTick) return; scTick = true; requestAnimationFrame(() => { scTick = false; if (hdr) hdr.classList.toggle('scrolled', scrollY > 8); }); }, { passive: true });

  resize();
  apply();
})();
