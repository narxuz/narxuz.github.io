/* NARX winter edition: snowfall, seasonal hero details, snow switch.
   Season: 1 December – 20 January (Tashkent dates); ?winter=1 / ?winter=0 forces it on or off for testing.
   Everything that moves by itself is a handful of whole layers (three groups of lamps, the baubles), so the page is not redrawn for it. */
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

  /* ------------------------------------------------------------------ snow
     The snowfall itself is in snow.js. Its canvas lies behind the text and the cards and in front of the backgrounds: flakes pass behind them by themselves,
     nothing is measured or cut out, and scrolling the page costs nothing. */
  const ART = window.NARX_SNOW, { DESIGNS, sprite, drawCrystal } = ART, SPR_D = ART.sprites().dark, SPR_L = ART.sprites().light;
  const cv = document.createElement('canvas');
  cv.id = 'snow'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true;
  document.body.prepend(cv);
  const fall = ART.start(cv);
  let W = 0, H = 0, running = false, zones = [];
  const darkScheme = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  const pageIsDark = () => root.dataset.theme === 'dark' || (root.dataset.theme !== 'light' && darkScheme.matches);
  const rnd = (a, b) => a + Math.random() * (b - a);
  function resize() {
    // on a phone the address bar comes and goes: the canvas is as tall as the window without it and does not change with every scroll
    const w = innerWidth, h = Math.max(innerHeight, fall.canvas.clientHeight || 0); if (w === W && h === H) return;
    W = w; H = h; fall.say({ size: [w, h, Math.min(window.devicePixelRatio || 1, 1.5)] });
  }
  // the night bands of the page: there the crystals are white
  let zt = 0;
  function measure() { zt = 0; const sy = scrollY; zones = Array.from(document.querySelectorAll('#app .hero,#app section.nite,footer.site')).map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.top + sy), Math.round(r.bottom + sy)]; });
    let hush = null; document.querySelectorAll('#app .hero h1,#app .hero .sub').forEach(e => { const r = e.getBoundingClientRect(); hush = hush ? [Math.min(hush[0], r.left), Math.min(hush[1], r.top + sy), Math.max(hush[2], r.right), Math.max(hush[3], r.bottom + sy)] : [r.left, r.top + sy, r.right, r.bottom + sy]; });
    fall.say({ zones, hush, y: sy, dark: pageIsDark() }); }
  const remeasure = () => { if (!zt) zt = setTimeout(measure, 90); };
  if (window.ResizeObserver) new ResizeObserver(remeasure).observe(document.getElementById('app')); else addEventListener('hashchange', () => setTimeout(measure, 300));
  if (darkScheme.addEventListener) darkScheme.addEventListener('change', remeasure);
  let told = 0; addEventListener('scroll', () => { if (told || !running) return; told = requestAnimationFrame(() => { told = 0; fall.say({ y: scrollY }); }); }, { passive: true });
  function start() { if (running || document.hidden || document.body.classList.contains('intro-on')) return; running = true; fall.canvas.hidden = false; resize(); measure(); fall.say({ run: true, calm: reduce.matches }); }
  function stop(clear) { running = false; fall.say({ run: false, clear: !!clear }); if (clear) fall.canvas.hidden = true; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(false); else if (snowWanted()) start(); });
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(resize, 150); });
  if (reduce.addEventListener) reduce.addEventListener('change', () => { if (typeof S.opt.snow !== 'boolean') apply(); });

  /* ------------------------------------------------- snow under the finger
     A press leaves the print of one large crystal; a handful of small ones and some snow dust fly out of it, slow down in the air
     and sink. Each burst has its own small canvas above everything, so the page is not redrawn and clicks go through. */
  const BOX = 380, MID = BOX / 2, bursts = []; let nest = null, praf = 0, plast = 0;
  const dust = (rgb, halo) => sprite(24, (g, z) => { const r = z / 2, h = g.createRadialGradient(r, r, 0, r, r, r); h.addColorStop(0, 'rgba(' + rgb + ',1)'); h.addColorStop(.5, 'rgba(' + rgb + ',.95)'); h.addColorStop(.72, 'rgba(' + halo + ',.5)'); h.addColorStop(1, 'rgba(' + halo + ',0)'); g.fillStyle = h; g.fillRect(0, 0, z, z); });
  // small crystals have bolder and fewer lines than the falling ones: they are seen for a second and must read as stars, not as grey fluff
  const bold = d => Object.assign({}, d, { w: d.w * 1.75, twig: false, plate: d.plate && d.plate * .9, branches: d.branches.slice(0, 2).map(b => ({ at: b.at, len: b.len * 1.12, ang: b.ang, twig: false })) });
  const small = (col, halo) => DESIGNS.map(d => sprite(56, (g, z) => { g.translate(z / 2, z / 2); drawCrystal(g, bold(d), z * .42, col, halo); }));
  let BIT_D = null, BIT_L, DUST_D, DUST_L;
  const drawBits = () => { if (BIT_D) return; BIT_D = small('rgba(255,255,255,1)', 'rgba(92,142,194,.5)'); BIT_L = small('rgba(74,126,178,1)', 'rgba(255,255,255,.9)'); DUST_D = dust('255,255,255', '190,220,250'); DUST_L = dust('112,158,204', '255,255,255'); };
  // what lies under a point: the first background that is really painted, going up from the element
  function darkAt(x, y) {
    const lum = c => { // the first solid colour of a colour or a gradient (see-through layers do not count); mixed colours come as color(srgb …) or oklab(…)
      for (const m of String(c || '').matchAll(/(rgba?|color\(srgb|oklab|oklch)[( ]+([\d.]+)%?[, ]+(-?[\d.]+)[, ]+(-?[\d.]+)(?:[,/ ]+([\d.]+))?/g)) {
        if (m[5] !== undefined && +m[5] <= .55) continue;
        return /^ok/.test(m[1]) ? +m[2] * .9 : (.3 * m[2] + .59 * m[3] + .11 * m[4]) / (m[1][0] === 'c' ? 1 : 255);
      }
      return null;
    };
    for (let el = document.elementFromPoint(Math.max(1, Math.min(W - 1, x)), Math.max(1, Math.min(H - 1, y))); el && el !== root; el = el.parentElement) {
      const c = getComputedStyle(el), l = /gradient/.test(c.backgroundImage) ? lum(c.backgroundImage) : null, v = l === null ? lum(c.backgroundColor) : l;
      if (v !== null) return v < .42;
    }
    return pageIsDark();
  }
  const outCubic = u => 1 - Math.pow(1 - u, 3);
  function puff(x, y, big) {
    if (!snowWanted() || document.hidden) return; drawBits();
    if (!W) { W = innerWidth; H = innerHeight; }
    if (!nest) { nest = document.createElement('div'); nest.id = 'puffs'; nest.setAttribute('aria-hidden', 'true'); document.body.appendChild(nest); }
    let b = bursts.find(z => !z.on); if (!b && bursts.length >= 5) b = bursts.reduce((o, z) => (z.age > o.age ? z : o));
    if (!b) { const c = document.createElement('canvas'), k = Math.min(window.devicePixelRatio || 1, 2); c.width = c.height = Math.round(BOX * k); b = { c, g: c.getContext('2d'), k }; b.g.imageSmoothingQuality = 'high'; bursts.push(b); }
    // which way the snow flies decides its colour: white over the night, frost blue over paper
    const mid = darkAt(x, y), side = Array.from({ length: 8 }, (_, i) => darkAt(x + Math.cos(i * Math.PI / 4) * 54, y + Math.sin(i * Math.PI / 4) * 54 + 8));
    const n = big ? 13 : 9, m = big ? 20 : 13, turn = rnd(0, 6.28), bits = [];
    for (let i = 0; i < n + m; i++) {
      const star = i < n, a = turn + (star ? i / n : (i - n) / m) * Math.PI * 2 + rnd(-.24, .24), v = star ? rnd(150, 290) * (big ? 1.18 : 1) : rnd(90, 360) * (big ? 1.15 : 1);
      bits.push({ star, dark: side[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8], d: Math.floor(Math.random() * DESIGNS.length), x: Math.cos(a) * 9, y: Math.sin(a) * 9, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 46,
        size: star ? rnd(11, 19) : rnd(3.4, 6.6), rot: rnd(0, 6.28), vr: rnd(-5, 5), ph: rnd(0, 6.28), life: star ? rnd(.95, 1.5) : rnd(.5, 1.05) });
    }
    Object.assign(b, { on: true, age: 0, mid, d: Math.floor(Math.random() * DESIGNS.length), r0: rnd(0, 1), big, bits });
    b.c.style.transform = 'translate(' + (x - MID).toFixed(1) + 'px,' + (y - MID).toFixed(1) + 'px)'; if (!b.c.isConnected) nest.appendChild(b.c);
    fall.say({ push: [x, y, big ? 230 : 190, big ? 420 : 330] }); // the falling flakes nearby are blown aside
    if (!praf) { plast = 0; praf = requestAnimationFrame(blow); }
  }
  function blow(ts) {
    const dt = Math.min(.04, (ts - (plast || ts - 16)) / 1000); plast = ts; let live = 0;
    for (const b of bursts) {
      if (!b.on) continue; const { g, k } = b, T = b.age += dt; let any = T < .5;
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, BOX, BOX);
      const put = (img, x, y, rot, z, al) => { const c = Math.cos(rot) * k, n = Math.sin(rot) * k; g.globalAlpha = al; g.setTransform(c, n, -n, c, (MID + x) * k, (MID + y) * k); g.drawImage(img, -z / 2, -z / 2, z, z); };
      if (T < .5) { const u = outCubic(Math.min(1, T / .24)), z = (b.big ? 62 : 50) * (.3 + .7 * u); put((b.mid ? SPR_D : SPR_L)[b.d], 0, 0, b.r0 + u * .55, z, T < .14 ? 1 : Math.max(0, 1 - (T - .14) / .36)); }
      for (const p of b.bits) {
        if (T > p.life) continue; any = true;
        const e = Math.exp(-(p.star ? 3.7 : 4.6) * dt); p.vx *= e; p.vy = p.vy * e + 165 * dt; p.x += (p.vx + Math.sin(p.ph + T * 5) * 9) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.vr *= e > .97 ? .985 : .97;
        const u = T / p.life, al = u < .5 ? 1 : 1 - (u - .5) / .5;
        put(p.star ? (p.dark ? BIT_D : BIT_L)[p.d] : p.dark ? DUST_D : DUST_L, p.x, p.y, p.rot, p.size * Math.min(1, .45 + T * 7) * (1 - .25 * u), al);
      }
      if (any) live++; else { b.on = false; b.c.remove(); }
    }
    praf = live ? requestAnimationFrame(blow) : 0;
  }
  // a mouse answers at once; a finger only after a real tap, so scrolling the page throws no snow. Sliders and the map are dragged, not pressed.
  const DRAGGED = 'input[type=range],.loc-map', MAIN = '[data-add],.btn.lime,.btn.pri,.sbox .btn,.as-launch'; let tap = null;
  const on = (type, fn) => addEventListener(type, fn, { passive: true, capture: true });
  const at = e => (e.target && e.target.closest ? e.target : document.body);
  on('pointerdown', e => {
    tap = null; if (e.button || !e.isPrimary || at(e).closest(DRAGGED)) return;
    if (e.pointerType === 'touch') tap = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, big: !!at(e).closest(MAIN) }; else puff(e.clientX, e.clientY, !!at(e).closest(MAIN));
  });
  on('pointerup', e => { const d = tap; tap = null; if (d && e.pointerId === d.id && e.timeStamp - d.t < 700 && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) puff(d.x, d.y, d.big); });
  on('pointercancel', () => { tap = null; });

  /* ----------------------------------------------------------- snow switch */
  const FLAKE = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M4.2 6.5l15.6 11M4.2 17.5l15.6-11M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5M3 9.6l3.4.9-.9 3.4M21 14.4l-3.4-.9.9-3.4M3 14.4l3.4-.9-.9-3.4M21 9.6l-3.4.9.9 3.4"/></svg>';
  const btn = document.createElement('button'), kept = document.getElementById('snowBtn'); // js/first.js may have put back the header with this button
  btn.type = 'button'; btn.className = 'tbtn snowbtn'; btn.id = 'snowBtn'; btn.innerHTML = FLAKE + '<span class="sr" id="snowBtnL"></span>';
  const tools = document.querySelector('header.top .tools');
  if (kept) kept.replaceWith(btn); else if (tools) tools.insertBefore(btn, tools.querySelector('.langw') || tools.firstChild);
  function label() {
    const on = snowWanted();
    btn.setAttribute('aria-pressed', String(on));
    const l = t(on ? 'win.snowOn' : 'win.snowOff');
    btn.title = l; document.getElementById('snowBtnL').textContent = l;
  }
  function apply() { label(); if (snowWanted()) start(); else stop(true); }
  btn.addEventListener('click', () => {
    S.opt.snow = !snowWanted(); N.save(); apply();
    if (S.opt.snow) { const r = btn.getBoundingClientRect(); puff(r.left + r.width / 2, r.top + r.height / 2, true); }
    if (N.toast) N.toast(t(S.opt.snow ? 'win.toastOn' : 'win.toastOff'));
  });
  (N.onLang = N.onLang || []).push(() => { label(); relabelNY(); });
  N.winter.apply = apply; N.winter.label = label; N.winter.puff = puff; N.winter.start = start; N.winter._state = () => ({ bursts: bursts.filter(b => b.on).length, running, worker: fall.inWorker, flakes: running ? ART.amount(W, H) : 0, zones: zones.length, W, H });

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
  let heroSeen = null;
  // lamps are divided into three groups; a group is one layer that glows and dims as a whole (a layer for every lamp made the whole page heavy)
  const lamps = list => [0, 1, 2].map(g => '<span class="lg g' + g + '">' + list.filter((_, i) => i % 3 === g).join('') + '</span>').join('');
  function decorateHero() {
    const hero = document.querySelector('#app .hero');
    if (!hero || hero.querySelector('.w-garland')) return;
    // garland: a thin wire between two pine sprigs, with soft warm-white lights (no flashing)
    const g = document.createElement('div'); g.className = 'w-garland'; g.setAttribute('aria-hidden', 'true');
    const n = innerWidth < 640 ? 9 : 17;
    const bulbs = [];
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, seg = u < .5 ? u * 2 : (u - .5) * 2;   // two drooping spans
      bulbs.push(`<i style="left:${(u * 100).toFixed(2)}%;top:${(6 + 30 * 4 * seg * (1 - seg)).toFixed(1)}px"></i>`);
    }
    g.innerHTML = '<svg viewBox="0 0 1000 44" preserveAspectRatio="none"><path d="M0 6Q250 66 500 6Q750 66 1000 6" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg>' + lamps(bulbs);
    hero.prepend(g);
    hero.insertAdjacentHTML('afterbegin', PINE(false) + PINE(true));
    const h1 = hero.querySelector('h1');
    if (h1 && !hero.querySelector('.w-kicker')) h1.insertAdjacentHTML('beforebegin', '<p class="w-kicker">' + FLAKE + '<span data-i18n="win.kicker">' + N.esc(t('win.kicker')) + '</span>' +
      (N.nyGreet && N.nyGreet() ? '<span class="w-ny">' + N.esc(N.nyGreet()) + '</span>' : '') + '</p>');
    // on a phone the countdown hangs beside the headline as a ball with a number, so the shop window starts higher
    const c = N.nyCount && N.nyCount();
    if (c) hero.insertAdjacentHTML('afterbegin', '<div class="w-day" role="img" aria-label="' + N.esc(N.nyGreet()) + '"><span class="w-swing">' + BALL('#CF2F3B', '#F7D27A', 0) + dayText(c) + '</span></div>');
    // baubles hanging on thin threads under the pine sprigs, swaying slowly
    hero.insertAdjacentHTML('afterbegin', BAUBLES('l') + BAUBLES('r'));
    // what hangs over the shop window rests while the window is out of sight
    if (window.IntersectionObserver) { if (heroSeen) heroSeen.disconnect(); heroSeen = new IntersectionObserver(es => hero.classList.toggle('away', !es[es.length - 1].isIntersecting)); heroSeen.observe(hero); }
  }
  new MutationObserver(() => { decorateHero(); remeasure(); }).observe(document.getElementById('app') || document.body, { childList: true });
  N.dress = decorateHero; // before a page is scrolled back to its place, everything that takes room in it must stand

  /* ------------------------------------------------- New Year details */
  function dayText(c) { return '<b class="num' + (c.y ? ' yr' : '') + '">' + (c.y || c.n) + '</b>' + (c.y ? '' : '<small>' + N.esc(c.w) + '</small>'); }
  function BALL(c, c2, pat) {
    return '<svg viewBox="0 0 40 48" aria-hidden="true" focusable="false"><defs><radialGradient id="wbS' + pat + '" cx=".34" cy=".38" r=".75"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient></defs>' +
      '<path d="M17 4a3 3 0 0 1 6 0" fill="none" stroke="#C9A24C" stroke-width="1.6"/><rect x="14" y="4" width="12" height="7" rx="2" fill="#D9B45A"/><rect x="14" y="8.5" width="12" height="1.5" fill="#A9822F"/>' +
      '<circle cx="20" cy="28" r="17" fill="' + c + '"/>' +
      (!pat ? '' : pat === 1 ? '<path d="M3.5 25Q20 33 36.5 25M3.6 31Q20 39 36.4 31" fill="none" stroke="' + c2 + '" stroke-width="2.2" opacity=".85"/>'
        : pat === 2 ? '<g fill="' + c2 + '" opacity=".9"><circle cx="12" cy="22" r="2"/><circle cx="22" cy="18" r="1.6"/><circle cx="29" cy="27" r="2"/><circle cx="16" cy="33" r="1.6"/><circle cx="25" cy="37" r="2"/><circle cx="9" cy="30" r="1.3"/></g>'
        : '<path d="M20 16l2.2 6.8h7.1l-5.8 4.2 2.2 6.8-5.7-4.2-5.7 4.2 2.2-6.8-5.8-4.2h7.1z" fill="' + c2 + '" opacity=".85"/>') +
      '<circle cx="20" cy="28" r="17" fill="url(#wbS' + pat + ')"/><ellipse cx="13" cy="20" rx="4.5" ry="3" fill="#fff" opacity=".55" transform="rotate(-35 13 20)"/></svg>';
  }
  function BAUBLES(side) {
    const set = side === 'l' ? [[34, 58, '#D63440', '#F7D27A', 1], [82, 34, '#E9B949', '#FFF3C8', 3], [124, 12, '#3E7CC0', '#EAF4FF', 2]]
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
    let trees = '', snow = ''; const lights = [];
    for (let x = 6; x < 1200;) {
      const h = 34 + rr() * 40, w = h * (.52 + rr() * .1), base = 92 - rr() * 6, tiers = 3;
      let d = '', sn = '';
      for (let k = 0; k < tiers; k++) {
        const top = base - h + k * h * .26, bot = base - (tiers - 1 - k) * h * .14 - (k < tiers - 1 ? h * .12 : 0), hw = w * (.42 + k * .2) / 1;
        d += 'M' + x.toFixed(1) + ' ' + top.toFixed(1) + 'L' + (x + hw).toFixed(1) + ' ' + bot.toFixed(1) + 'L' + (x - hw).toFixed(1) + ' ' + bot.toFixed(1) + 'Z';
        const sh = hw * .42, sy = top + (bot - top) * .3;
        sn += 'M' + x.toFixed(1) + ' ' + (top + .5).toFixed(1) + 'L' + (x + sh).toFixed(1) + ' ' + sy.toFixed(1) + 'Q' + x.toFixed(1) + ' ' + (sy - 2.5).toFixed(1) + ' ' + (x - sh).toFixed(1) + ' ' + sy.toFixed(1) + 'Z';
        if (rr() < .5) lights.push('<circle cx="' + (x + (rr() - .5) * hw).toFixed(1) + '" cy="' + (bot - 3 - rr() * 4).toFixed(1) + '" r="1.5"/>');
      }
      trees += '<path d="' + d + 'M' + (x - 2) + ' ' + base.toFixed(1) + 'h4v6h-4z"/>'; snow += '<path d="' + sn + '"/>';
      x += w * (.9 + rr() * .9);
    }
    f.insertAdjacentHTML('afterbegin', '<div class="w-forest" aria-hidden="true"><svg viewBox="0 0 1200 100" preserveAspectRatio="xMidYMax slice">' +
      '<g fill="#0B2232">' + trees + '</g><g fill="#EAF4FF" opacity=".55">' + snow + '</g>' +
      '<path d="M0 100V95Q150 89 300 94T600 93T900 95T1200 92V100Z" fill="#EAF4FF" opacity=".18"/></svg>' +
      [0, 1, 2].map(g => '<svg class="lg g' + g + '" viewBox="0 0 1200 100" preserveAspectRatio="xMidYMax slice"><g fill="#FFD98A">' + lights.filter((_, i) => i % 3 === g).join('') + '</g></svg>').join('') + '</div>');
    if (window.IntersectionObserver) new IntersectionObserver(es => f.classList.toggle('away', !es[es.length - 1].isIntersecting)).observe(f);
    const legal = f.querySelector('.legal');
    if (legal && !f.querySelector('.w-wish')) legal.insertAdjacentHTML('beforebegin', '<p class="w-wish"><span>' + N.esc(wish()) + '</span></p>');
  }
  const wish = () => (new Date().getMonth() === 0 ? (N.nyGreet && N.nyGreet()) || t('win.nyWish') : t('win.nyWish'));
  function relabelNY() {
    document.querySelectorAll('.w-ny').forEach(e => { e.textContent = N.nyGreet ? N.nyGreet() : ''; });
    const c = N.nyCount && N.nyCount(); if (c) document.querySelectorAll('.w-day').forEach(e => { e.setAttribute('aria-label', N.nyGreet()); const s = e.querySelector('small'); if (s) s.textContent = c.w; });
    document.querySelectorAll('.w-wish span').forEach(e => { e.textContent = wish(); });
  }

  /* ------------------------------------- every page: lights in the header, festive side columns */
  // a string of small coloured lights along the lower edge of the header (inside it, so it never covers content)
  function headerLights() {
    const h = document.querySelector('header.top');
    if (!h || h.querySelector('.w-hlights')) return;
    const n = Math.max(12, Math.round(innerWidth / 46)), cols = ['#FF6B6B', '#FFD36E', '#7FE0A0', '#8EC5FF', '#FFB86B'];
    const b = [];
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, seg = (u * n / 4) % 1, y = 1 + 7 * 4 * seg * (1 - seg);
      b.push('<i style="left:' + (u * 100).toFixed(2) + '%;top:' + y.toFixed(1) + 'px;--c:' + cols[i % cols.length] + '"></i>');
    }
    const k = Math.round(n / 4) || 1; let d = 'M0 1';
    for (let j = 0; j < k; j++) { const x0 = j / k * 1000, x1 = (j + 1) / k * 1000; d += 'Q' + ((x0 + x1) / 2).toFixed(0) + ' 15 ' + x1.toFixed(0) + ' 1'; }
    h.insertAdjacentHTML('beforeend', '<div class="w-hlights" aria-hidden="true"><svg viewBox="0 0 1000 10" preserveAspectRatio="none"><path d="' + d + '" fill="none" stroke="rgba(90,110,130,.35)" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>' + lamps(b) + '</div>');
  }
  // fir needles along a path: short strokes on both sides of the twig, three greens, with a little snow on top
  function firAlong(pts, seed, len) {
    let sd = seed; const rr = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    let back = '', mid = '', front = '', snow = '';
    for (let i = 0; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [x2, y2] = pts[i + 1], ang = Math.atan2(y2 - y, x2 - x);
      for (let k = 0; k < 12; k++) {
        const a = ang + (rr() < .5 ? -1 : 1) * (.5 + rr() * 1.2) + (rr() - .5) * .4, l = len * (.6 + rr() * .5);
        const p = 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + (Math.cos(a) * l).toFixed(1) + ' ' + (Math.sin(a) * l).toFixed(1);
        const r = rr(); if (r < .33) back += p; else if (r < .7) mid += p; else front += p;
      }
      if (i % 5 === 0 && rr() < .5) snow += '<ellipse cx="' + (x + (rr() - .5) * 8).toFixed(1) + '" cy="' + (y - 5 - rr() * 3).toFixed(1) + '" rx="' + (2.5 + rr() * 2.5).toFixed(1) + '" ry="1.4"/>';
    }
    return '<path d="' + back + '" stroke="#123E2A" stroke-width="1.8"/><path d="' + mid + '" stroke="#215B3B" stroke-width="1.6"/><path d="' + front + '" stroke="#3B8A58" stroke-width="1.4"/><g fill="#F4F8FC" opacity=".6" stroke="none">' + snow + '</g>';
  }
  function sideTop(seed) {
    // a fir garland draped across the top of the margin and down its outer edge, a red bow at the corner,
    // baubles hanging straight down on gold threads, warm lights along the garland
    const pts = [];
    for (let x = 168; x >= 22; x -= 4) { const u = (168 - x) / 146; pts.push([x, 20 + Math.sin(u * Math.PI) * 26 - u * 4]); }
    for (let y = 18; y <= 250; y += 4) pts.push([14 + Math.sin(y / 38) * 4 * (1 - y / 300), y]);
    const yAt = x => { const u = (168 - x) / 146; return 20 + Math.sin(u * Math.PI) * 26 - u * 4; };
    const balls = [[52, 62, '#D63440', '#F7D27A', 1, 34], [88, 112, '#E9B949', '#B8232F', 3, 28], [124, 74, '#3E7CC0', '#EAF4FF', 2, 30], [150, 132, '#2E8A5B', '#F7D27A', 1, 26]];
    let hang = '';
    balls.forEach(([x, len, c, c2, pat, sz], i) => {
      const y0 = yAt(x) + 2, y1 = y0 + len, hgt = sz * 1.2;
      const pc = (v, of) => (v / of * 100).toFixed(3) + '%', box = len + hgt;
      hang += '<span class="w-swing" style="left:' + pc(x - sz / 2, 175) + ';top:' + pc(y0, 270) + ';width:' + pc(sz, 175) + ';height:' + pc(box, 270) + ';animation-delay:' + (-i * 1.6 - seed % 3).toFixed(1) + 's"><svg viewBox="0 0 ' + sz + ' ' + box.toFixed(1) + '" aria-hidden="true"><path d="M' + sz / 2 + ' 0V' + len + '" stroke="#D9B45A" stroke-width="1"/>' +
        '<svg y="' + (len - 1) + '" width="' + sz + '" height="' + hgt.toFixed(1) + '" viewBox="0 0 40 48">' + BALL(c, c2, pat).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg></svg></span>';
    });
    const lights = [], cols = ['#FFD36E', '#FF8A7A', '#FFF1CC', '#9FD8FF'];
    pts.forEach(([x, y], i) => { if (i % 6 === 3) lights.push('<circle cx="' + (x + (i % 12 < 6 ? 3 : -3)).toFixed(1) + '" cy="' + (y + 3).toFixed(1) + '" r="2.7" fill="' + cols[(i / 6 | 0) % 4] + '"/>'); });
    const bow = '<g transform="translate(24 22)"><path d="M0 0C-8-13-25-13-23 0C-21 8-7 5 0 0Z" fill="#D63440"/><path d="M0 0C8-13 25-13 23 0C21 8 7 5 0 0Z" fill="#C92A36"/>' +
      '<path d="M-3-2C-8-8-17-9-18-3" stroke="#F27C84" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/><path d="M-2 2L-10 26L-4 22L-1 28Z" fill="#A61E2B"/><path d="M2 2L9 27L3 23L1 29Z" fill="#B8232F"/><ellipse cx="0" cy="1" rx="5.5" ry="6" fill="#B8232F"/></g>';
    const open = '<svg viewBox="0 0 175 270" aria-hidden="true" focusable="false">';
    return '<div class="w-stop">' + hang + open + '<g fill="none" stroke-linecap="round">' + firAlong(pts, seed, 15) + '</g>' + bow + '</svg>' +
      [0, 1, 2].map(g => open.replace('<svg', '<svg class="lg g' + g + '"') + lights.filter((_, i) => i % 3 === g).join('') + '</svg>').join('') + '</div>';
  }
  // both side decorations reuse the same SVG defs; suffix the ids so the page never has duplicate ids
  const uniqIds = (svg, k) => svg.replace(/id="([^"]+)"/g, 'id="$1-' + k + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1-' + k + ')').replace(/href="#([^"]+)"/g, 'href="#$1-' + k + '"');
  function sideBottom(seed) {
    // a snowdrift with a small decorated fir tree and two wrapped presents
    let sd = seed; const rr = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    let tree = '';
    for (const [w, y0, y1] of [[46, 40, 92], [38, 22, 70], [28, 6, 48], [16, -8, 26]]) tree += '<path d="M60 ' + y0 + 'L' + (60 + w) + ' ' + y1 + 'Q60 ' + (y1 + 8) + ' ' + (60 - w) + ' ' + y1 + 'Z" fill="#1F5A3C"/><path d="M60 ' + y0 + 'L' + (60 + w * .55) + ' ' + (y0 + (y1 - y0) * .55) + 'Q60 ' + (y0 + (y1 - y0) * .5) + ' ' + (60 - w * .55) + ' ' + (y0 + (y1 - y0) * .55) + 'Z" fill="#F4F8FC" opacity=".8"/>';
    let orn = ''; const oc = ['#D63440', '#E9B949', '#3E7CC0', '#F4F8FC'];
    for (let i = 0; i < 11; i++) { const y = 20 + rr() * 66, hw = 6 + (y + 8) * .42; orn += '<circle cx="' + (60 + (rr() - .5) * hw * 1.5).toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (2.2 + rr() * 1.6).toFixed(1) + '" fill="' + oc[i % 4] + '"/>'; }
    const star = '<path d="M60 -22l3.2 9.6h10.1l-8.2 5.9 3.1 9.6-8.2-5.9-8.2 5.9 3.1-9.6-8.2-5.9h10.1z" fill="#F7D27A" stroke="#E0A93A" stroke-width="1"/>';
    const gift = (x, w, h, c, r) => '<g transform="translate(' + x + ' ' + (118 - h) + ')"><rect width="' + w + '" height="' + h + '" rx="2" fill="' + c + '"/><rect width="' + w + '" height="' + h + '" rx="2" fill="url(#wGiftSh)"/>' +
      '<rect x="' + (w / 2 - 3) + '" width="6" height="' + h + '" fill="' + r + '"/><rect y="' + (h * .3) + '" width="' + w + '" height="5" fill="' + r + '"/>' +
      '<path d="M' + (w / 2) + ' 0C' + (w / 2 - 6) + ' -10 ' + (w / 2 - 16) + ' -6 ' + (w / 2 - 10) + ' 0ZM' + (w / 2) + ' 0C' + (w / 2 + 6) + ' -10 ' + (w / 2 + 16) + ' -6 ' + (w / 2 + 10) + ' 0Z" fill="' + r + '"/></g>';
    return '<svg class="w-sbot" viewBox="0 -30 170 160" aria-hidden="true" focusable="false"><defs><linearGradient id="wGiftSh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>' +
      '<rect x="56" y="90" width="8" height="16" fill="#5A3D27"/>' + tree + orn + star +
      gift(98, 34, 28, '#D63440', '#F7D27A') + gift(126, 26, 20, '#2E8A5B', '#F4F8FC') +
      '<path d="M-4 130V108C20 98 44 104 70 106S120 100 174 108V130Z" fill="#F4F8FC"/><path d="M-4 112C22 103 46 108 72 110S124 104 174 111" stroke="#D3E3F2" stroke-width="2" fill="none"/></svg>';
  }
  function sides() {
    if (!document.querySelector('.w-side')) {
      document.body.insertAdjacentHTML('beforeend', '<div class="w-side l" aria-hidden="true">' + uniqIds(sideTop(17) + sideBottom(23), 'l') + '</div><div class="w-side r" aria-hidden="true">' + uniqIds(sideTop(41) + sideBottom(57), 'r') + '</div>');
    }
    // the free margin beside the page: measured from the header's and the page's own content edges, so nothing is ever covered
    const vw = document.documentElement.clientWidth;
    let L = vw / 2, R = vw / 2;
    // header children can be wider than its wrap (the search box on wide screens), so its logo and tools count too
    for (const sel of ['header.top .logo', 'header.top .tools', 'header.top nav']) {
      const e = document.querySelector(sel); if (!e) continue;
      const r = e.getBoundingClientRect(); if (r.width) { L = Math.min(L, r.left); R = Math.max(R, r.right); }
    }
    for (const e of document.querySelectorAll('header.top .wrap, #app .wrap, footer.site .wrap')) {
      const r = e.getBoundingClientRect(); if (!r.width) continue;
      const cs = getComputedStyle(e);
      L = Math.min(L, r.left + parseFloat(cs.paddingLeft)); R = Math.max(R, r.right - parseFloat(cs.paddingRight));
    }
    const wl = Math.min(230, Math.floor(L - 12), Math.floor(vw - R - 12)), wr = wl;   // same width on both sides
    const [l, r] = [document.querySelector('.w-side.l'), document.querySelector('.w-side.r')];
    l.style.width = wl + 'px'; l.hidden = wl < 58; r.style.width = wr + 'px'; r.hidden = wr < 58;
  }
  decorateHero(); headerLights(); sides();
  { const O = window.NARX_OPEN, far = () => { forest(); drawBits(); }; if (O && O.active) O.onclose.push(far); else far(); } // the foot of the page and the drawings for the flying snow can wait for the opening screen
  addEventListener('resize', () => { clearTimeout(sides._t); sides._t = setTimeout(sides, 150); });
  addEventListener('hashchange', () => setTimeout(sides, 60)); addEventListener('load', sides);
  new MutationObserver(() => { clearTimeout(sides._m); sides._m = setTimeout(sides, 80); }).observe(document.getElementById('app') || document.body, { childList: true });

  /* --------------------------------------------- header: frost when scrolled */
  const hdr = document.querySelector('header.top');
  let scTick = false;
  addEventListener('scroll', () => { if (scTick) return; scTick = true; requestAnimationFrame(() => { scTick = false; if (hdr) hdr.classList.toggle('scrolled', scrollY > 8); }); }, { passive: true });

  apply(); if (window.NARX_OPEN) window.NARX_OPEN.onopen.push(() => { apply(); sides(); }); // under the opening screen the snow of the page waits, and the margins beside the page are measured again when it has its own size
})();
