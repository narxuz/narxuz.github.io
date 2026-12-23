/* The opening of NARX: a little shop on a dark evening.
   The lamps of the sign go on one after another while the site is being loaded, the window is lit, and the camera goes up to it. What stands in the window
   is the page itself, seen through an opening in the picture: it grows to its own size and is simply there, so nothing is swapped and nothing jumps at the end.
   Whatever moves is the transform or the opacity of a whole layer, handed over to the browser once: no script runs while the picture moves,
   and it stays even on a slow phone. The file is loaded before the site and needs only i18n-intro.js and snow.js; js/boot.js tells it how far the site is.
   The pictures are original 3D renders (brand/intro, made by tools/shop). Shown once per browser session, only when landing on Home.
   A touch, the wheel or a key goes straight on to the site. */
(function () {
  'use strict';
  const D = document, R = D.documentElement, KEY = 'narx.intro', T = window.NARX_I18N_INTRO, SRC = 'brand/intro/', LAMPS = 5, V = R.getAttribute('data-v') || 'done'; // V: the version of the site. A new one is loaded from the net again, so the opening comes again and covers that
  // written by tools/shop/export.py: the size of a picture, where its window is, the cut-out with the lit sign, the right edge of every lamp of it, and a tiny first copy
  const PIC = /*pic*/{"shop-wide":{"w":1920,"h":1080,"hole":[0.26746,0.46303,0.73254,0.63692],"sign":[0.30312,0.15741,0.69688,0.38796],"edge":[0.42838,0.48935,0.55072,0.60049,0.69688],"tiny":"data:image/webp;base64,UklGRogAAABXRUJQVlA4IHwAAABQBQCdASowABsAPsVQnkwnpSKiNUwA8BiJZQDE2CzahXaI6beoA75TChCUxX5NB3euDIAA/vVm9/p42JHWkOxo78OInaf2Rh/34UBGsf6+1LX0LVyV3SIvRH9vXMmYhSej8AF9D9GxgHY+zvgtSG7zNR+5bTfdcNhZQAAA"},"shop-wide-plain":{"w":1920,"h":1080,"hole":[0.26746,0.46303,0.73254,0.63692],"sign":[0.30312,0.16111,0.69688,0.36759],"edge":[0.42838,0.48935,0.55072,0.60049,0.69688],"tiny":"data:image/webp;base64,UklGRn4AAABXRUJQVlA4IHIAAAAQBQCdASowABsAPt1eqE2opSQiMBqoARAbiWUAw6wgHeey0AMCUEExtM/XDaiPLVA0AP7w3JfdroWU9Su7EeKc6+CEbFX62drjTEjuYDEMfvebOsijJAEMYSeQmasoLMDjRosZ3D8sDMntgdNJulrAAAA="},"shop-tall":{"w":1080,"h":1920,"hole":[0.26773,0.49094,0.73227,0.62536],"sign":[0.19537,0.29583,0.80463,0.42031],"edge":[0.37784,0.48184,0.58652,0.6714,0.80463],"tiny":"data:image/webp;base64,UklGRsIAAABXRUJQVlA4ILYAAADwBgCdASowAFUAPs1aoEwnpaMiMd5sAPAZiWcAyYguHDq2XhZg6lQm8fsobxM3ULyIjM2ZkqnvA+5fWlo8yrIQAP7xTDhudc6PA3zkjnrigxPdg2Ga4qa0QYoJFjlp0t/reCn+GKfl+az0PIfW4BXc0OzYjQM/CBGkmKpCwbrkCldPY5tRslhz4CNFRpOyWotwDT5JxwWCQhGpV5i3suXVo2CyVLiYnR82CqDUxwJkmtmCscoAAA=="},"shop-tall-plain":{"w":1080,"h":1920,"hole":[0.26773,0.49094,0.73227,0.62536],"sign":[0.19537,0.29896,0.80463,0.41042],"edge":[0.37784,0.48184,0.58652,0.6714,0.80463],"tiny":"data:image/webp;base64,UklGRrAAAABXRUJQVlA4IKQAAAAwBgCdASowAFUAPt1oqk4opqijKPmbsRAbiWcAzNAQiLjb6enWjayQEtUEOW6vK82FCR3vBCpEB30AAP7w1rcy8emb+y8FK2lquc5aRDQYsIAczLSy8mOZM25XXuGVaojjAQIpkhGJ+VkCCmO9siZrErp728P3Mv2BAkCEMANYy1MTanEF2mpbMHgOraSquaa7GcM8gXplwd7Mg6RuiX8CNAAAAA=="}}/*pic*/;
  let site = false, part = 0;
  const O = window.NARX_OPEN = {
    active: false, busy: () => false, onopen: [], onclose: [], arrive: null,
    step(v) { part = Math.max(part, v); },
    ready() { site = true; if (O.arrive) O.arrive(); },
    show() { build(); },
    seen() { try { const k = sessionStorage.getItem(KEY); return k === V || k === 'no'; } catch (e) { return false; } }
  };
  const mark = () => { try { sessionStorage.setItem(KEY, V); } catch (e) { } };
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const wait = ms => new Promise(r => setTimeout(r, ms)), frames = n => new Promise(r => { const f = () => (n-- > 0 && !D.hidden ? requestAnimationFrame(f) : r()); f(); });
  const load = img => (img.decode ? img.decode() : new Promise((r, j) => { if (img.complete) r(); img.onload = r; img.onerror = j; })).then(() => true, () => false);

  /* ---------- language: the site's own once it is there, before that the saved choice or the language of the device ---------- */
  let lang = '';
  function language() {
    if (window.NARX && window.NARX.S) return window.NARX.S.lang; if (lang) return lang; let l = ''; try { l = (JSON.parse(localStorage.getItem('narx.v1') || '{}') || {}).lang || ''; } catch (e) { }
    l = l || window.NARX_DEVICE_LANG(); return (lang = l === 'uzc' ? 'uz' : /^(en|ru|uz)$/.test(l) ? l : 'en');
  }
  const t = O.t = k => { const e = T[k], i = { en: 0, ru: 1, uz: 2 }[language()] || 0; return e ? e[i] || e[0] : k; };
  R.lang = language() === 'uz' ? 'uz-Latn' : language(); D.title = t('intro.tab'); // the name of the tab is in the visitor's language from the start

  function build() {
    if (D.getElementById('intro')) return;
    const body = D.body, winter = R.classList.contains('winter'), kind = (R.clientWidth || innerWidth) < innerHeight ? 'tall' : 'wide', name = 'shop-' + kind + (winter ? '' : '-plain'), P = PIC[name], move = !calm() && !!body.animate;
    if (!P) { R.classList.remove('intro-on'); return; }
    const el = D.createElement('div'); el.id = 'intro'; el.className = winter ? 'cold' : ''; el.lang = language() === 'uz' ? 'uz-Latn' : language();
    el.innerHTML = '<div class="in-cam" aria-hidden="true"><img class="in-lit" alt="" draggable="false"><img class="in-dark" alt="" draggable="false">' + '<i class="in-b"></i>'.repeat(LAMPS) + '</div>' +
      (winter ? '<canvas class="in-snow" aria-hidden="true"></canvas>' : '') + '<p class="in-wait" role="status"><span class="in-sr"></span><span class="in-w"></span></p><button type="button" class="in-skip"></button>';
    const $ = s => el.querySelector(s), cam = $('.in-cam'), lit = $('.in-lit'), dark = $('.in-dark'), bands = Array.from(el.querySelectorAll('.in-b')), sign = new Image(), cv = $('.in-snow');
    $('.in-sr').textContent = t('intro.label'); $('.in-skip').textContent = t('intro.skip');
    R.classList.add('intro-on'); body.classList.add('intro-on'); body.setAttribute('inert', ''); if (scrollY) scrollTo(0, 0);
    R.appendChild(el); // beside the page, not in it: the page itself moves underneath
    O.active = true; O.busy = () => placed && !over; // from the moment the page stands behind the window until it is there nothing else is built

    /* ---------- the picture covers the screen; a place of the camera is { s: scale, x, y } ---------- */
    let phase = 0, over = false, fast = false, placed = false, n = 0, VW = 0, VH = 0, L = 0, U = 0, W = 0, H = 0, hx = 0, hy = 0, gy = 0, k = 1, rx = 0, ry = 0, push = null, page = null, fly = null, base = null;
    const tf = c => 'translate(' + c.x.toFixed(2) + 'px,' + c.y.toFixed(2) + 'px) scale(' + c.s.toFixed(5) + ')', near = s => ({ s, x: L + (1 - s) * hx, y: U + (1 - s) * gy });
    // where the page has to be so that its shop window stands in the window of the picture: as wide as that one, under the same awning (the middle of the upper edge is hx, hy there and rx, ry in the page)
    const under = c => ({ s: c.s / k, x: c.x + c.s * hx - c.s / k * rx, y: c.y + c.s * hy - c.s / k * ry });
    const SLOW = { duration: 9000, easing: 'cubic-bezier(.2,.5,.4,1)', fill: 'forwards' }, A = () => near(1), Z = () => near(1.05);
    function place() {
      VW = el.clientWidth; VH = el.clientHeight; const c = Math.max(VW / P.w, VH / P.h); W = P.w * c; H = P.h * c; L = (VW - W) / 2; U = (VH - H) / 2; hx = (P.hole[0] + P.hole[2]) / 2 * W; hy = P.hole[1] * H; gy = (P.hole[1] + P.hole[3]) / 2 * H;
      cam.style.width = W + 'px'; cam.style.height = H + 'px'; cam.style.transform = tf(A());
      const [a, b, x, y] = P.sign, f = .017 * W; cam.style.setProperty('--f', f.toFixed(1) + 'px'); bands.forEach((e, i) => { const last = i === LAMPS - 1; Object.assign(e.style, { left: a * W + 'px', top: b * H + 'px', height: (y - b) * H + 'px', width: (last ? x * W : P.edge[i] * W + f * .7) - a * W + 'px', backgroundSize: (x - a) * W + 'px ' + (y - b) * H + 'px' }); e.classList.toggle('all', last); });
      if (flakes) flakes.say({ size: [VW, VH, Math.min(window.devicePixelRatio || 1, 1.5)] });
    }
    let flakes = null; if (cv && window.NARX_SNOW && move) { flakes = window.NARX_SNOW.start(cv); flakes.say({ dark: true, run: true }); }
    cam.style.backgroundImage = 'url(' + P.tiny + ')'; place();
    const onSize = () => { if (el.clientWidth === VW && Math.abs(el.clientHeight - VH) < 90) return; if (placed) { land(); return; } if (push) push.cancel(); place(); if (push) push = cam.animate([{ transform: tf(A()) }, { transform: tf(Z()) }], SLOW); };
    addEventListener('resize', onSize);

    /* ---------- 1. the evening, 2. the sign: one lamp for every stage of loading, the last one when the first screen of the site stands ---------- */
    dark.src = SRC + name + '-dark.webp'; sign.src = SRC + name + '-sign.webp'; lit.src = SRC + name + '-lit.webp';
    Promise.race([Promise.all([load(dark), load(sign)]), wait(6000).then(() => [false])]).then(r => {
      if (over) return; if (!r.every(Boolean) || !move) { plain(r[0] && !move); return; }
      phase = 1; el.classList.add('on'); bands.forEach(e => { e.style.backgroundImage = 'url(' + sign.src + ')'; });
      push = cam.animate([{ transform: tf(A()) }, { transform: tf(Z()) }], SLOW); setTimeout(lamps, fast ? 0 : 260); if (site) behind(); else O.arrive = behind;
    });
    const late = setTimeout(() => { if (phase < 2 && !over) { $('.in-w').textContent = t('intro.wait'); el.classList.add('late'); } }, 5000);
    let glow = false, stands = false; // all lamps of the sign are on; the page stands behind the window
    function lamps() {
      if (over) return; const due = site ? LAMPS : Math.min(LAMPS - 1, 1 + Math.floor(part * (LAMPS - 1)));
      if (n < due) { bands[n].classList.add('on'); n++; }
      if (n === LAMPS) setTimeout(() => { glow = true; light(); }, fast ? 60 : 220); else setTimeout(lamps, n < due ? (fast ? 45 : 115) : 40);
    }

    /* ---------- 3. the window: while the lamps go on, the page is put behind the opening in the picture; then the dark picture goes away ---------- */
    async function behind() {
      O.arrive = null; const room = D.querySelector('#app .vit-room'); if (!room) { plain(true); return; }
      const aw = D.querySelector('#app .vit-aw'), url = aw && /url\("?([^")]+)/.exec(getComputedStyle(aw, '::before').backgroundImage), goods = Array.from(room.querySelectorAll('img.ph[fetchpriority]')).concat(url ? Object.assign(new Image(), { src: url[1] }) : []).map(load), [ok] = await Promise.race([Promise.all([load(lit), Promise.all(goods), D.fonts ? D.fonts.ready.then(() => frames(2)) : 0]), wait(1400).then(() => [lit.complete && lit.naturalWidth > 0])]);
      if (over) return; if (!ok) { plain(true); return; } if (scrollY) scrollTo(0, 0);
      const r = room.getBoundingClientRect(); if (!r.width) { plain(true); return; } rx = r.left + r.width / 2; ry = r.top; k = r.width / ((P.hole[2] - P.hole[0]) * W); placed = true;
      const ledge = D.querySelector('#app .vit-ledge'), deep = ((ledge ? ledge.getBoundingClientRect().bottom : r.bottom) - r.top) / k, low = (P.hole[3] - P.hole[1]) * H - deep; // on a low screen the window of the page is lower than the one in the picture: the lit wall goes on under the shelf
      if (low > 1) { base = D.createElement('i'); base.className = 'in-base'; Object.assign(base.style, { left: P.hole[0] * W + 'px', width: (P.hole[2] - P.hole[0]) * W + 'px', top: P.hole[1] * H + deep - .5 + 'px', height: low + 3 + 'px' }); cam.prepend(base); }
      body.style.transformOrigin = '0 0'; body.style.willChange = 'transform'; page = body.animate([{ transform: tf(under(A())) }, { transform: tf(under(Z())) }], SLOW); if (push.startTime !== null) page.startTime = push.startTime; else page.currentTime = push.currentTime || 0;
      R.classList.add('intro-in'); await frames(4); stands = true; light(); // a few frames for drawing it at its place
    }
    function light() {
      if (over || !glow || !stands || phase > 1) return; phase = 2; clearTimeout(late); el.classList.remove('late'); el.classList.add('lit'); setTimeout(() => go(fast ? 700 : 1200), fast ? 220 : 520);
    }

    /* ---------- 4. up to the window: the shop melts into the evening of the page, then the headline is said sentence by sentence and the rest takes its place ---------- */
    const CAST = [['.hero h1>span', 0, 26, 95], ['.hero .sub', 170, 16, 0], ['.hero .sbox', 215, 18, 0], ['.hero .quick', 260, 16, 0], ['.vit-info', 170, 20, 0], ['.vit-f', 240, 12, 0], ['.w-kicker', 60, 14, 0], ['.w-garland,.w-pine,.w-baubles,.w-day', 0, -46, 0], ['header.top', 90, -72, 0]];
    function cast(ms) {
      const list = []; CAST.forEach(([sel, d, y, gap]) => D.querySelectorAll(sel).forEach((e, i) => { if (e.closest('footer')) return; list.push(e.animate([{ opacity: 0, translate: '0 ' + y + 'px' }, { opacity: 1, translate: '0 0' }], { duration: 620, delay: ms * .74 + d + i * gap, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' })); })); return list;
    }
    function go(ms) {
      if (over || phase !== 2) return; phase = 3; mark(); const m = new DOMMatrixReadOnly(getComputedStyle(cam).transform), now = { s: m.a, x: m.e, y: m.f }, end = { s: k, x: rx - k * hx, y: ry - k * hy }, how = { duration: ms, easing: 'cubic-bezier(.6,.01,.16,1)', fill: 'forwards' };
      bands.forEach(e => e.remove()); dark.remove(); push.cancel(); page.cancel(); push = page = null;
      const melt = e => e.animate([{ opacity: 1 }, { opacity: 1, offset: .54 }, { opacity: 0, offset: .90 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
      fly = [cam.animate([{ transform: tf(now) }, { transform: tf(end) }], how), body.animate([{ transform: tf(under(now)) }, { transform: 'translate(0px,0px) scale(1)' }], how), melt(lit)].concat(base ? melt(base) : [], cast(ms));
      if (flakes) flakes.say({ push: [rx, ry + VH * .12, Math.hypot(VW, VH) * .8, 1500] }); // the snow in the air goes past the camera
      fly[0].onfinish = land; setTimeout(land, ms + 400); // the timer: a tab in the background gets no word from the animation
    }
    function land() {
      if (over) return; over = true; O.arrive = null; mark(); clearTimeout(late); away(); if (page) page.cancel(); if (fly) fly.slice(1, 2).forEach(a => a.cancel());
      body.style.transform = body.style.transformOrigin = body.style.willChange = ''; body.removeAttribute('inert'); R.classList.remove('intro-on', 'intro-in'); body.classList.remove('intro-on');
      el.classList.add('gone'); O.active = false; O.busy = () => false; O.onopen.splice(0).forEach(f => f());
      const h = D.getElementById('heroT'); if (h && !D.querySelector('.modal:not([hidden])')) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      setTimeout(() => { if (flakes) flakes.stop(); el.remove(); O.onclose.splice(0).forEach(f => f()); }, 900);
    }
    // no pictures, or no movement wanted: the evening with the sign, and then the page
    function plain(shop) { phase = 1; el.classList.add(shop ? 'on' : 'bare'); const f = () => { el.classList.add('fade'); setTimeout(land, 320); }; if (site) setTimeout(f, 200); else O.arrive = f; } // (shop: the picture is there)

    /* ---------- a touch, the wheel or a key: straight on ---------- */
    function hurry() {
      if (over) return; fast = true; if (!site) { el.classList.add('hurry'); return; }
      if (phase === 1) while (n < LAMPS) bands[n++].classList.add('on'); // lamps() goes on from here by itself
      if (phase === 2) go(700); else if (phase === 3) fly.forEach(a => a.updatePlaybackRate ? a.updatePlaybackRate(2.4) : (a.playbackRate = 2.4));
    }
    const LOCK = /^(?: |Enter|Escape|PageDown|PageUp|End|Home|Arrow(?:Up|Down))$/, on = (e, f) => addEventListener(e, f, { capture: true, passive: false }), off = (e, f) => removeEventListener(e, f, { capture: true });
    const stop = e => { if (e.cancelable) e.preventDefault(); hurry(); }, key = e => { if (LOCK.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) stop(e); }, back = () => { if (scrollY && !over) scrollTo(0, 0); };
    on('wheel', stop); on('touchmove', stop); on('keydown', key); on('scroll', back); el.addEventListener('click', hurry);
    function away() { off('wheel', stop); off('touchmove', stop); off('keydown', key); off('scroll', back); removeEventListener('resize', onSize); }
    O._debug = { state: () => ({ phase, over, lamps: n, site, part, fast, kind: name, k, W, H, VW, VH }), hurry };
  }
  if (R.classList.contains('intro-on')) build();
})();
