/* NARX opening screen: "What does your basket cost?"
   A winter evening in front of four lit shops. Groceries hang on a garland, each with its real lowest price; the basket slides under them, they drop in,
   and the sum is counted. At the end the same goods at the highest prices show the difference, and the full basket flies into the cart of the site.
   The file is loaded before the site itself and needs only its own small neighbours (i18n-intro, intro-data, brand, snow): it stands at once and stays smooth,
   while js/boot.js brings in the rest between its frames. The pictures are original 3D renders (brand/intro), the prices come from the catalogue
   (js/intro-data.js); a price that is out of date is not shown. Shown once per browser session, only when landing on Home. */
(function () {
  'use strict';
  const D = document, R = D.documentElement, KEY = 'narx.intro', T = window.NARX_I18N_INTRO, DATA = window.NARX_INTRO || { goods: [] };
  const O = window.NARX_OPEN = { active: false, busy: () => false, ready() { site = true; if (O.active && O.still) O.still(true); if (O.arrive) O.arrive(); }, show() { build(); }, seen() { try { return sessionStorage.getItem(KEY) === 'done'; } catch (e) { return false; } }, onopen: [], onclose: [] };
  let site = false; O.t = (k, v) => t(k, v);
  const mark = () => { try { sessionStorage.setItem(KEY, 'done'); } catch (e) { } };
  /* pictures: size and the point it stands on, in units of the 3D scene (1 unit = 10 cm), and the place in the basket: x, y from the middle of the rim, turn, depth */
  const ART = /*art*/{ milk: { w: 0.9829, h: 1.7621, ax: 0.5, ay: 0.9343 }, juice: { w: 0.911, h: 1.8603, ax: 0.5, ay: 0.9509 }, tea: { w: 1.2132, h: 1.2936, ax: 0.5, ay: 0.9128 }, coffee: { w: 0.9633, h: 1.4939, ax: 0.5, ay: 0.9526 }, flour: { w: 1.0549, h: 1.3797, ax: 0.4983, ay: 0.9272 }, oil: { w: 0.6194, h: 1.8306, ax: 0.5, ay: 0.9663 }, lemonade: { w: 0.5815, h: 1.6881, ax: 0.5, ay: 0.9657 }, choc: { w: 0.9488, h: 1.3879, ax: 0.5, ay: 0.9633 }, cookies: { w: 1.3256, h: 1.036, ax: 0.5, ay: 0.9051 }, mandarins: { w: 1.4233, h: 1.0012, ax: 0.4505, ay: 0.97 }, pasta: { w: 1.072, h: 1.56, ax: 0.5112, ay: 0.9519 }, basket: { w: 3.755, h: 3.565, ax: 0.4993, ay: 0.9266 }, front: { w: 3.755, h: 1.825, ax: 0.4993, ay: 0.8567 }, 'front-w': { w: 4.36, h: 2.46, ax: 0.5688, ay: 0.8937 }, snow: { w: 17, h: 3.05, ax: 0.5, ay: 0.238 }, wood: { w: 17, h: 2.71, ax: 0.5, ay: 0.1424 }, fir1: { w: 2.5913, h: 0.7952, ax: 0.4675, ay: 0.4915 }, fir2: { w: 2.6053, h: 0.7624, ax: 0.465, ay: 0.5126 } }/*art*/;
  const SLOT = { pasta: [-1.02, .40, -10, 1], flour: [-.05, .26, -2, 1], juice: [-.46, .36, -5, 3], milk: [.58, .30, 4, 4], oil: [1.22, .40, 10, 2], lemonade: [.08, .20, 1, 2], coffee: [1.08, .50, 13, 5], tea: [-.80, .44, -8, 6], choc: [.46, .50, -5, 7], cookies: [.40, .52, 4, 8], mandarins: [-.20, .33, 0, 9] };
  const LINE = ['pasta', 'flour', 'mandarins', 'juice', 'tea', 'lemonade', 'cookies', 'choc', 'milk', 'coffee', 'oil']; // from left to right on the garland
  const SHOP = { korzinka: ['Korzinka', '#E30613', .118], makro: ['Makro', '#0B62B8', .373], baraka: ['Baraka Market', '#F0A000', .627], magnit: ['Magnit', '#0AA39A', .882] }; // name, colour, where its window is in the background
  const RIM = 1.383, SRC = 'brand/intro/', V = '';
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, k) => a + (b - a) * k, fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- language: the site's own once it is there, before that the saved choice or the language of the device ---------- */
  let lang = '';
  function language() {
    if (window.NARX && window.NARX.S) return window.NARX.S.lang; if (lang) return lang; let l = ''; try { l = (JSON.parse(localStorage.getItem('narx.v1') || '{}') || {}).lang || ''; } catch (e) { }
    l = l || window.NARX_DEVICE_LANG(); return (lang = l === 'uzc' ? 'uz' : /^(en|ru|uz)$/.test(l) ? l : 'en');
  }
  const t = (k, v) => { const e = T[k], i = { en: 0, ru: 1, uz: 2 }[language()] || 0; let s = e ? e[i] || e[0] : k; if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => (v[x] != null ? v[x] : m)); return s; };
  const plural = (n, forms) => { const f = forms.split('|'), a = n % 100, b = a % 10; return f.length < 3 ? f[n === 1 ? 0 : f.length - 1] : a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b > 1 && b < 5 ? f[1] : f[2]; };
  const day = iso => { const [y, m, d] = iso.split('-').map(Number); return d + '\u00a0' + t('intro.mon').split('|')[m - 1] + '\u00a0' + y; };

  /* ---------- the goods: the first eight whose prices are valid today; fewer than six – the goods hang without prices ---------- */
  function pick() {
    const now = new Date(), iso = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    const age = (Date.parse(iso) - Date.parse(DATA.day || iso)) / 864e5, good = [], seen = {};
    for (const g of DATA.goods) if (!seen[g.m] && ART[g.m] && age <= 14 && (!g.u || g.u >= iso) && g.x > g.p) { seen[g.m] = 1; good.push(g); }
    const money = good.length >= 6, list = money ? good.slice(0, 8) : ['mandarins', 'milk', 'tea', 'coffee', 'juice', 'choc', 'lemonade', 'pasta'].filter(m => ART[m]).map(m => ({ m }));
    return { money, list: list.sort((a, b) => LINE.indexOf(a.m) - LINE.indexOf(b.m)) };
  }

  function build() {
    if (D.getElementById('intro')) return;
    const winter = R.classList.contains('winter'), { money, list } = pick(), G = list.map(g => Object.assign({ st: 0, art: ART[g.m], slot: SLOT[g.m] }, g)), n = G.length;
    const el = D.createElement('div'); el.id = 'intro'; el.tabIndex = -1; el.className = money ? 'money' : 'plain';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'inT'); el.setAttribute('aria-describedby', 'inK');
    const pic = (name, cls, extra) => '<img src="' + SRC + name + '.webp" alt="" draggable="false" decoding="async"' + (cls ? ' class="' + cls + '"' : '') + (extra || '') + '>';
    const B = window.NARX_BRAND, ny = winter ? daysLeft() : 0;
    el.innerHTML = '<div class="in-sky">' + pic('bg', 'in-bg') + '</div><div class="in-veil"></div>' + pic(winter ? 'snow' : 'wood', 'in-ground') +
      '<div class="in-stage" aria-hidden="true"><div class="in-shadow"></div><div class="in-rig">' + pic('basket', '', ' fetchpriority="high"') + '<div class="in-in"></div>' + pic(winter ? 'front-w' : 'front', '', ' fetchpriority="high" style="z-index:30"') + '</div>' +
      (winter ? '<canvas class="in-snow"></canvas>' : '') + '<div class="in-goods">' + G.map(g => '<div class="in-g"><div class="in-dr"><div class="in-sw"><i class="in-str"></i>' + pic(g.m) + (money ? '<b class="in-tag">' + fmt(g.p) + '</b>' : '') + '</div></div></div>').join('') + '</div>' +
      (money ? '<div class="in-off"><div><i></i><i></i><p class="in-diff"></p></div></div>' : '') + '<div class="in-gar"></div></div><div class="in-foot"></div>' +
      '<div class="in-top"><span class="in-logo"><svg viewBox="0 0 252 64" role="img" aria-label="NARX">' + B.symbol({ fg: '#F7F5EF', cutColor: '#0F3D2E' }) + '<g transform="translate(76 12) scale(1.1)">' + B.wordmark('#F7F5EF') + '</g></svg></span>' +
      '<div><div class="in-lang" role="group">' + ['en', 'ru', 'uz'].map(l => '<button type="button" data-il="' + l + '">' + l.toUpperCase() + '</button>').join('') + '</div><button type="button" class="in-skip" id="inSkip"></button></div></div>' +
      '<div class="in-say"><h1 class="in-h" id="inT"></h1><div class="in-sum" aria-hidden="true"><p class="in-last"></p><p class="in-num"></p></div></div>' +
      '<div class="in-pull"><div class="in-slider" id="inTrack"><div class="in-fill"></div><span class="in-label"><span></span></span><button type="button" class="in-handle" id="inHandle" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-describedby="inK"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>' +
      '<p class="in-src"></p></div><p class="sr" id="inK" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></p><p class="sr" id="inLive" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></p>';
    R.classList.add('intro-on'); D.body.classList.add('intro-on'); D.body.appendChild(el); O.active = true;
    const $ = s => el.querySelector(s), rig = $('.in-rig'), back = rig.children[0], inn = rig.children[1], front = rig.children[2], shadow = $('.in-shadow'), gar = $('.in-gar'), bg = $('.in-bg'), ground = $('.in-ground'), track = $('#inTrack'), handle = $('#inHandle'), fill = $('.in-fill'), say = $('.in-say'), last = $('.in-last'), num = $('.in-num');
    Array.from(el.querySelectorAll('.in-g')).forEach((e, i) => { const g = G[i]; g.el = e; g.sw = e.querySelector('.in-sw'); g.img = e.querySelector('img'); g.str = e.querySelector('.in-str'); g.tag = e.querySelector('.in-tag'); });
    const page = ['header.top', '#app', 'footer.site', '.tabbar', '.demo-strip', '.as-root'], still = v => page.forEach(s => { const x = D.querySelector(s); if (x) { if (v) x.setAttribute('inert', ''); else x.removeAttribute('inert'); } });
    O.still = still; still(true); if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', () => { if (O.active) still(true); });

    /* ---------- words ---------- */
    const cols = []; for (let i = 0; i < 7; i++) { const d = D.createElement('span'); d.className = 'in-d no' + (i === 3 ? ' sp' : ''); if (i !== 3) d.innerHTML = '<span>' + '0123456789'.split('').map(x => '<i>' + x + '</i>').join('') + '</span>'; num.appendChild(d); cols.push(d); }
    const cur = D.createElement('small'); num.appendChild(cur);
    const digits = v => { const s = String(v).padStart(6, ' '); cols.forEach((c, i) => { if (i === 3) { c.classList.toggle('no', v < 1000); return; } const x = s[i > 3 ? i - 1 : i]; c.classList.toggle('no', x === ' ' && i < 6); c.firstChild.style.transform = 'translateY(' + -(x === ' ' ? 0 : +x) + 'em)'; c.firstChild.style.transitionDelay = (6 - i) * 24 + 'ms'; }); };
    const line = html => { const a = last.lastElementChild; if (a) { a.classList.add('go'); setTimeout(() => a.remove(), 300); } const s = D.createElement('span'); s.className = 'come'; s.innerHTML = html; last.appendChild(s); const k = s.clientWidth / s.scrollWidth; if (k < 1) s.style.fontSize = Math.max(11.5, parseFloat(getComputedStyle(s).fontSize) * k * .985) + 'px'; s.classList.remove('come'); };
    const goodLine = g => (money ? '<i style="--c:' + SHOP[g.c][1] + '"></i><b>' + SHOP[g.c][0] + '</b>&ensp;' + esc(g.n[language()]) : t('intro.count', { n: G.filter(x => x.st).length, m: n }));
    let sum = 0, top = 0, said = null; const full = G.reduce((a, g) => a + (g.p || 0), 0), most = G.reduce((a, g) => a + (g.x || 0), 0);
    function words() {
      const l = language(); el.lang = l === 'uz' ? 'uz-Latn' : l; $('#inT').textContent = t('intro.title'); $('#inSkip').textContent = t('intro.skip'); $('#inK').textContent = t('intro.kbd'); $('.in-lang').setAttribute('aria-label', t('intro.lang'));
      const lb = $('.in-label'); lb.firstElementChild.textContent = t(done ? 'intro.full' : 'intro.swipe'); lb.dataset.t = done ? '' : t('intro.swipe'); handle.setAttribute('aria-label', t('intro.handle')); cur.textContent = money ? t('intro.cur') : '';
      $('.in-src').textContent = money ? t('intro.src', { d: day(DATA.day) }) : ''; el.querySelectorAll('[data-il]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.il === l)));
      const ball = $('.in-ball'); if (ball) ball.querySelector('small').textContent = plural(ny, t('intro.days')); const df = $('.in-diff'); if (df) { const q = t('intro.diff', { d: fmt(most - full) }).split('|'); df.innerHTML = '<small>' + q[0] + '</small><b>' + q[1] + '</b>'; }
      if (said) line(said()); fitTitle();
    }

    /* ---------- the scene for this window ---------- */
    const BALL = () => { const b = P ? Math.max(38, u * .8) : u * .86; return { b, x: P ? W - b * .62 - 6 : Math.min(W - b * .8, W / 2 + (Math.min(W, u * 13.6)) / 2 - u * .1), len: P ? b * .34 : u * .62 }; }; // the glass ball: its size, place and thread
    let flakes = null, hush = null, W = 0, H = 0, P = false, u = 90, yB = 0, x0 = 0, x1 = 0, pan = 0, gpan = 0, gx = 0, yG = 0, sag = 0;
    const wire = x => { const k = clamp(x / W); return yG + sag * 4 * k * (1 - k); };
    function put(img, a, z) { img.style.width = a.w * z + 'px'; img.style.height = a.h * z + 'px'; img.style.left = -a.ax * a.w * z + 'px'; img.style.top = -a.ay * a.h * z + 'px'; }
    function fitTitle() {
      const h = $('.in-h'), low = H < 480 && !P, zone = P ? yG - (H < 600 ? 50 : 62) : yG - (low ? 64 : 74), two = P ? 2 : 1; let s = P ? Math.min(W * .118, zone / 2.15) : Math.min(W * .062, zone * (low ? .72 : .62), 88); el.style.setProperty('--h', s + 'px');
      const w = D.createRange(); w.selectNodeContents(h); for (let i = 0; i < 6; i++) { const r = w.getBoundingClientRect(); if (r.width <= W * .94 && h.offsetHeight <= s * two * 1.02 + 2) break; s *= .93; el.style.setProperty('--h', s + 'px'); }
      const nsz = Math.min(P ? W * .252 : W * .13, zone * (P ? .66 : .74), 150); el.style.setProperty('--n', nsz + 'px');
      const top = P ? (H < 600 ? 46 : 58) : low ? 54 : 66; say.style.top = top + 'px'; say.style.height = zone + 'px'; const half = Math.max(h.offsetWidth, nsz * 3.4) / 2; hush = P ? [0, 0, W, top + zone - 14] : [W / 2 - half, top, W / 2 + half, top + zone - 20]; if (flakes) flakes.say({ hush });
    }
    function layout() {
      W = el.clientWidth; H = el.clientHeight; P = W < 700 || W / H < .82; const low = H < 480;
      u = P ? Math.min(W / 7, H / 13.4) : Math.min(W / 13, H / 9.6); u = Math.max(30, Math.min(128, u));
      const pull = $('.in-pull'), foot = H - pull.offsetTop; yB = pull.offsetTop - (low ? 6 : P ? 16 : 28);
      yG = P ? Math.max(low ? 90 : 184, H * .262) : Math.max(low ? 114 : 150, H * .255); sag = (P ? .5 : .52) * u;
      const side = 2.02 * u + (P ? 8 : 0), reach = P ? W : Math.min(W, u * 13.6); x0 = W / 2 - reach / 2 + side; x1 = W / 2 + reach / 2 - side * (P ? .98 : 1);
      $('.in-foot').style.height = foot + u * .7 + 'px';
      // background: the pavement of the shops lies on the edge of the snow; on a phone the street moves past while the basket is pulled
      const gu = Math.max(u, W * 1.1 / 17), edge = yB - .56 * gu, bw = Math.max(P ? W * 2.5 : W * 1.1, (edge - yG * .72) / .62 / .8), bh = bw * .55;
      bg.style.width = bw + 'px'; bg.style.height = bh + 'px'; bg.style.top = edge - bw * .435 + 'px'; pan = Math.min(bw - W, P ? W * 1.45 : W * .1); bg.style.left = -(bw - W - pan) / 2 + 'px';
      const gA = ART[winter ? 'snow' : 'wood']; ground.style.width = gA.w * gu + 'px'; ground.style.height = gA.h * gu + 'px'; ground.style.top = yB - gA.ay * gA.h * gu + 'px'; gpan = Math.min((gA.w * gu - W) * .7, W * .22); gx = -(gA.w * gu - W - gpan) / 2; ground.style.left = gx + 'px';
      put(back, ART.basket, u); put(front, ART[winter ? 'front-w' : 'front'], u); shadow.style.width = 3.5 * u + 'px'; shadow.style.height = .62 * u + 'px'; shadow.style.left = -1.75 * u + 'px'; shadow.style.top = -.36 * u + 'px';
      // goods: evenly along the garland, long and short threads in turn (on a phone they make two rows)
      const span = P ? W - Math.max(64, u * 1.28) : reach - u * 2.1, TH = P ? [.18, 1.86, .30, 1.74, .16, 1.92, .26, 1.80] : [.40, 1.10, .28, 1.24, .46, 1.16, .30, 1.02], tag = P ? Math.max(13, u * .3) : Math.max(15, u * .235); el.style.setProperty('--tag', tag + 'px');
      const left = W / 2 - span / 2, right = Math.min(W / 2 + span / 2, !P && ny > 0 ? BALL().x - BALL().b / 2 - u * .56 : W); // the last good hangs beside the ball, not behind it
      G.forEach((g, i) => {
        g.hx = n > 1 ? left + (right - left) * i / (n - 1) : W / 2; g.hy = wire(g.hx); g.len = TH[i % 8] * u; const a = g.art; g.el.style.transform = 'translate(' + g.hx.toFixed(1) + 'px,' + g.hy.toFixed(1) + 'px)';
        g.str.style.height = g.len + a.h * u * .06 + 'px'; if (!g.st) { g.img.style.width = a.w * u + 'px'; g.img.style.height = a.h * u + 'px'; g.img.style.left = -a.w * u / 2 + 'px'; g.img.style.top = g.len + 'px'; } else { put(g.img, a, u); if (g.st === 2) rest(g); }
        if (g.tag) { g.tag.style.left = '0'; g.tag.style.top = g.len + a.h * u - tag * 1.02 + 'px'; g.tag.style.transform = 'translateX(-50%) rotate(' + [-4, 3, -2, 4, -3, 2, -4, 3][i % 8] + 'deg)'; }
        g.el.style.zIndex = P && i % 2 === 0 ? 2 : 1; g.sw.style.setProperty('--t', (4.6 + (i * 37 % 19) / 10).toFixed(1) + 's'); g.sw.style.setProperty('--dl', (-i * 1.3).toFixed(1) + 's'); g.el.style.setProperty('--in', (.12 + i * .055).toFixed(3) + 's');
      });
      const off = $('.in-off'); if (off) { off.style.left = W / 2 + 'px'; off.style.top = wire(W / 2) + 'px'; el.style.setProperty('--d', Math.max(27, Math.min(58, u * (P ? .56 : .5))) + 'px'); el.style.setProperty('--s', u * (P ? .42 : .55) + 'px'); }
      garland(); fitTitle(); draw();
    }
    function garland() {
      const lampN = P ? 9 : Math.max(13, Math.round(W / 92)), L = [[], [], []]; let h = '', d = ''; const step = W / 40;
      for (let x = -20; x <= W + 20.1; x += step) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + (wire(x) + (x < 0 || x > W ? -6 : 0)).toFixed(1);
      h += '<svg width="' + W + '" height="10"><path d="' + d + '" fill="none" stroke="' + (winter ? '#16382A' : '#0A1F1E') + '" stroke-width="' + (winter ? 3 : 2.4) + '"/></svg>';
      if (winter) { const a = ART.fir1, z = P ? u * .86 : u * .8, w = a.w * z, m = Math.ceil((W + w * .5) / (w * .68)); for (let i = 0; i < m; i++) { const x = (i + .5) * (W + w * .3) / m - w * .15, k = (wire(x + 20) - wire(x - 20)) / 40; h += '<img src="' + SRC + 'fir' + (i % 2 + 1) + '.webp" alt="" style="width:' + w.toFixed(1) + 'px;transform:translate(' + (x - w / 2).toFixed(1) + 'px,' + (wire(x) - ART['fir' + (i % 2 + 1)].h * z / 2).toFixed(1) + 'px) rotate(' + (Math.atan(k) * 57.3).toFixed(1) + 'deg)' + (i % 3 === 1 ? ' scaleY(-1)' : '') + '">'; } }
      for (let i = 0; i < lampN; i++) { const x = (i + .5) * W / lampN; L[i % 3].push('<i style="left:' + x.toFixed(1) + 'px;top:' + (wire(x) + (winter ? 3 + (i % 2) * 7 : 1)).toFixed(1) + 'px"></i>'); }
      h += L.map(x => '<div class="in-lamps">' + x.join('') + '</div>').join('');
      if (ny > 0) { const { b, x, len } = BALL(); h += '<div class="in-ball" style="--b:' + b.toFixed(1) + 'px;width:' + b.toFixed(1) + 'px;height:' + (b + len).toFixed(1) + 'px;left:' + (x - b / 2).toFixed(1) + 'px;top:' + wire(x).toFixed(1) + 'px"><i></i><b>' + ny + '<small>' + esc(plural(ny, t('intro.days'))) + '</small></b></div>'; }
      gar.innerHTML = h;
    }

    /* ---------- movement ---------- */
    let target = 0, p = 0, raf = 0, was = 0, drag = false, moved = 0, done = false, over = false, auto = 0, bob = 0, bv = 0, tilt = 0, shown = 0, freed = 0, gone = false;
    const maxX = () => track.clientWidth - handle.offsetWidth - 8, at = i => .05 + i * .86 / Math.max(1, n - 1), X = () => lerp(x0, x1, p);
    const rest = g => { const [sx, sy, r] = g.slot; g.img.style.transform = 'translate(' + (sx * u).toFixed(1) + 'px,' + ((sy - RIM) * u).toFixed(1) + 'px) rotate(' + r + 'deg)'; };
    function draw() {
      const x = X(); rig.style.transform = 'translate(' + x.toFixed(2) + 'px,' + (yB + bob * u).toFixed(2) + 'px) rotate(' + tilt.toFixed(3) + 'deg) scale(' + (1 + bob * .10).toFixed(4) + ',' + (1 - bob * .28).toFixed(4) + ')';
      shadow.style.transform = 'translate(' + x.toFixed(2) + 'px,' + yB.toFixed(1) + 'px)'; bg.style.transform = 'translateX(' + (-pan * p).toFixed(2) + 'px)'; if (ground.classList.contains('on')) ground.style.transform = 'translateX(' + (-gpan * p).toFixed(2) + 'px)';
      const m = maxX(), hw = handle.offsetWidth; handle.style.transform = 'translateX(' + (target * m).toFixed(1) + 'px)'; fill.style.setProperty('--f', (-100 + 100 * (target * m + hw) / (m + hw)).toFixed(2) + '%');
      $('.in-label').style.opacity = done ? 1 : Math.max(0, 1 - target * 2.6); const v = Math.round(target * 100); if (v !== shown) { shown = v; handle.setAttribute('aria-valuenow', v); }
    }
    // a good comes off its thread: it leaves the garland and from now on belongs to the basket, falling between its walls
    function release(g, now) {
      const m = getComputedStyle(g.sw).transform, q = m && m !== 'none' ? new DOMMatrixReadOnly(m) : null, a = q ? Math.atan2(q.b, q.a) : 0, A = g.art, down = g.len + A.ay * A.h * u, off = (A.ax - .5) * A.w * u;
      g.st = 1; g.t0 = now; g.a0 = a * 57.3; g.sx = g.hx + off - Math.sin(a) * down; g.sy = g.hy + Math.cos(a) * down; g.el.classList.add('off'); inn.appendChild(g.img); g.img.style.zIndex = g.slot[3]; g.img.style.transformOrigin = A.ax * 100 + '% ' + A.ay * 100 + '%'; put(g.img, A, u);
      el.classList.add('count'); said = () => goodLine(g); line(said());
      if (g.tag) { // its price flies to the sum
        const r = g.tag.getBoundingClientRect(), z = num.getBoundingClientRect(), c = g.tag; g.tag = null; c.className = 'in-tag in-fly'; c.style.cssText = 'left:0;top:0'; el.appendChild(c);
        const fx = r.left, fy = r.top, tx = z.left + z.width / 2 - r.width / 2, ty = z.top + z.height * .4; const k = []; for (let i = 0; i <= 10; i++) { const s = i / 10; k.push({ transform: 'translate(' + lerp(fx, tx, s * s * (3 - 2 * s)).toFixed(1) + 'px,' + (lerp(fy, ty, s) - Math.sin(s * Math.PI) * 26).toFixed(1) + 'px) scale(' + (1 + .25 * Math.sin(s * Math.PI) - .35 * s).toFixed(3) + ')', opacity: s < .72 ? 1 : Math.max(0, 1 - (s - .72) / .28) }); }
        c.animate(k, { duration: 520, easing: 'cubic-bezier(.35,.1,.3,1)', fill: 'both' }).onfinish = () => c.remove();
        glow(g.c);
      }
    }
    // the shop where it is cheapest lights up across the street
    function glow(c) { const s = SHOP[c]; if (!s) return; const w = bg.offsetWidth, h = bg.offsetHeight, i = D.createElement('i'), sz = w * .30; i.style.cssText = 'position:absolute;border-radius:50%;pointer-events:none;width:' + sz + 'px;height:' + h * .7 + 'px;left:' + (bg.offsetLeft + w * s[2] - sz / 2) + 'px;top:' + (bg.offsetTop + h * .19) + 'px;transform:' + bg.style.transform + ';background:radial-gradient(closest-side,' + s[1] + ',transparent);mix-blend-mode:screen'; bg.parentNode.appendChild(i); i.animate([{ opacity: 0 }, { opacity: .85, offset: .28 }, { opacity: 0 }], { duration: 1100, easing: 'ease-out', fill: 'both' }).onfinish = () => i.remove(); }
    const blow = (x, y, r, k) => { if (flakes) flakes.say({ push: [x, y, r, k] }); }; // the falling snow is blown aside by a press and by every good that lands
    function land(g) { g.st = 2; rest(g); bv += .62; blow(X() + g.slot[0] * u, yB - RIM * u, u * 2.6, 210); g.back = performance.now(); if (g.p) { sum += g.p; digits(sum); } else digits(G.filter(x => x.st === 2).length); if (navigator.vibrate && moved) try { navigator.vibrate(9); } catch (e) { } if (G.every(x => x.st === 2)) finish(); }
    function frame(now) {
      raf = 0; const dt = Math.min(.034, (now - (was || now - 16)) / 1000); was = now;
      if (auto) { const k = clamp((now - auto.t) / auto.d); target = lerp(auto.from, 1, k * k * (3 - 2 * k)); if (k >= 1) auto = 0; }
      const p0 = p; p += (target - p) * (1 - Math.exp(-dt * (drag ? 17 : 11))); if (Math.abs(target - p) < .0004) p = target;
      const v = (p - p0) / Math.max(dt, .004); tilt += (Math.max(-3.2, Math.min(3.2, -v * 3.4)) - tilt) * (1 - Math.exp(-dt * 9));
      bv += (-bob * 420 - bv * 17) * dt; bob += bv * dt;
      // the next good falls when the basket is under it, one after another even after a quick swipe
      if (freed < n && p >= at(freed) && now - (freed ? G[freed - 1].t0 : 0) > 95 && G[freed].img.complete) { release(G[freed], now); freed++; }
      let fly = false; const x = X();
      for (const g of G) if (g.st === 1) {
        const s = clamp((now - g.t0) / 470), [tx, ty, r] = g.slot, ex = lerp(g.sx - x, tx * u, s * (2 - s)), hop = u * .16 * Math.sin(Math.PI * Math.min(1, s * 1.7)) * (s < .6 ? 1 : 0), ey = lerp(g.sy - yB, (ty - RIM) * u, Math.pow(s, 2.15)) - hop;
        g.img.style.transform = 'translate(' + ex.toFixed(1) + 'px,' + ey.toFixed(1) + 'px) rotate(' + (lerp(g.a0, r, s) + Math.sin(s * Math.PI) * (tx < 0 ? -9 : 9)).toFixed(2) + 'deg)'; if (s >= 1) land(g); else fly = true;
      } else if (g.back) { const s = (now - g.back) / 300; if (s >= 1) { g.back = 0; rest(g); } else { const [tx, ty, r] = g.slot; g.img.style.transform = 'translate(' + (tx * u).toFixed(1) + 'px,' + ((ty - RIM - Math.sin(s * Math.PI) * .07 * (1 - s)) * u).toFixed(1) + 'px) rotate(' + r + 'deg)'; fly = true; } }
      draw();
      if (!over && (fly || auto || drag || p !== target || (freed < n && p >= at(freed)) || Math.abs(bv) > .002 || Math.abs(bob) > .0006 || Math.abs(tilt) > .01)) raf = requestAnimationFrame(frame); else was = 0;
    }
    const go = () => { if (!raf && !over) raf = requestAnimationFrame(frame); }, set = v => { if (done) return; target = clamp(v); go(); };
    O.busy = () => O.active && !over && (drag || !!raf);
    const touched = () => el.classList.add('touched');
    function play() { if (done || auto) return; touched(); auto = { t: performance.now(), from: target, d: 2600 * (1 - target) + 300 }; go(); } // a tap, Enter or a space: the basket goes by itself

    /* ---------- pulling: the handle, the track, or the picture itself ---------- */
    let sx = 0, sp = 0, scale = 1, held = null;
    el.addEventListener('pointerdown', e => {
      if (over || e.button || e.target.closest('.in-top')) return; if (done) { leaveSoon(0); return; }
      if (!e.target.closest('#inTrack')) blow(e.clientX, e.clientY, 210, 360);
      const inTrack = e.target.closest('#inTrack'); drag = true; auto = 0; moved = 0; sx = e.clientX; sp = target; held = e.target.closest('#inHandle') ? 'handle' : inTrack ? 'track' : 'scene'; scale = inTrack ? maxX() : Math.max(180, (x1 - x0) * .92);
      try { el.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); el.focus({ preventScroll: true }); go();
    });
    el.addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - sx; if (Math.abs(d) > 5 && !moved) { moved = 1; touched(); el.classList.add('drag'); } if (moved) set(sp + d / scale); });
    const up = e => { if (!drag) return; drag = false; el.classList.remove('drag'); if (!moved && e.type === 'pointerup' && held !== 'scene') { play(); return; } if (target > .86) set(1); go(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => { if (e.target.closest('.in-slider')) e.preventDefault(); });
    el.addEventListener('wheel', e => e.preventDefault(), { passive: false });
    el.addEventListener('keydown', e => {
      const step = e.shiftKey ? .25 : .13, k = e.key, onBtn = e.target.closest && e.target.closest('.in-top button');
      if (k === 'Escape') { e.preventDefault(); close(true); }
      else if (k === 'ArrowRight' || k === 'ArrowUp') { e.preventDefault(); touched(); set(target + step); } else if (k === 'ArrowLeft' || k === 'ArrowDown') { e.preventDefault(); set(target - step); } else if (k === 'End') { e.preventDefault(); touched(); set(1); } else if (k === 'Home') { e.preventDefault(); set(0); }
      else if ((k === 'Enter' || k === ' ') && !onBtn) { e.preventDefault(); if (done) leaveSoon(0); else play(); }
      else if (k === 'Tab') { const f = Array.from(el.querySelectorAll('button')), i = f.indexOf(D.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
    $('#inSkip').addEventListener('click', () => close(true));
    el.querySelectorAll('[data-il]').forEach(b => b.addEventListener('click', () => {
      const l = b.dataset.il; if (window.NARX && window.NARX.setLang) window.NARX.setLang(l, true); else { lang = l; try { const s = JSON.parse(localStorage.getItem('narx.v1') || '{}') || {}; s.lang = l; localStorage.setItem('narx.v1', JSON.stringify(s)); } catch (e) { } } words();
    }));

    /* ---------- the end: the sum, the difference, and into the shop ---------- */
    let wait = 0;
    function finish() {
      done = true; mark(); words(); el.classList.add('done');
      setTimeout(() => { if (over) return; if (money) { said = () => t('intro.max', { x: fmt(most) }); line(said()); el.classList.add('full'); $('#inLive').textContent = t('intro.live', { n, s: fmt(full), x: fmt(most) }); } else { said = () => esc(t('intro.full')); line(said()); $('#inLive').textContent = t('intro.full'); } }, money ? 520 : 120);
      leaveSoon(money ? 2300 : 900);
    }
    function leaveSoon(ms) { clearTimeout(wait); wait = setTimeout(() => { if (site) leave(); else O.arrive = leave; }, ms); }
    function leave() {
      if (over) return; over = true; O.arrive = null; cancelAnimationFrame(raf); const x = X();
      open(); el.classList.add('leave'); const btn = D.getElementById('cartBtn'), r = btn && btn.getBoundingClientRect(); // where the button stands now that the scroll bar is back
      const ex = r && r.width ? r.left + r.width / 2 : W - 40, ey = r && r.width ? r.top + r.height / 2 : 34, K = [], N1 = 26, s1 = .072;
      for (let i = 0; i <= N1; i++) { const s = i / N1, k = s * s * (3 - 2 * s), lift = Math.sin(Math.min(1, s * 1.25) * Math.PI) * Math.min(90, u); K.push({ transform: 'translate(' + lerp(x, ex, Math.pow(k, 1.15)).toFixed(1) + 'px,' + (lerp(yB, ey + 1.6 * u * s1, Math.pow(k, .82)) - lift * (1 - k)).toFixed(1) + 'px) rotate(' + (Math.sin(s * Math.PI) * 7).toFixed(2) + 'deg) scale(' + lerp(1, s1, Math.pow(k, .9)).toFixed(4) + ')', opacity: s > .93 ? (1 - s) / .07 : 1 }); }
      rig.style.zIndex = 20; const a = rig.animate(K, { duration: 820, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'both' });
      a.onfinish = () => { if (btn && btn.animate) btn.animate([{ transform: 'none' }, { transform: 'scale(1.22)' }, { transform: 'scale(.95)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }; setTimeout(cleanup, 960);
    }
    function close(skip) {
      if (over) return; over = true; mark(); clearTimeout(wait); cancelAnimationFrame(raf); O.arrive = null;
      const out = () => { open(true); el.classList.add('skip'); setTimeout(cleanup, 280); }; if (site) out(); else { el.style.cursor = 'progress'; O.arrive = out; }
    }
    function open(quick) { el.style.right = 'auto'; el.style.width = W + 'px'; still(false); R.classList.remove('intro-on'); D.body.classList.remove('intro-on'); O.onopen.forEach(f => f()); if (!quick) { D.body.classList.add('revealing'); setTimeout(() => D.body.classList.remove('revealing'), 1700); } }
    function cleanup() {
      if (gone) return; gone = true; if (flakes) flakes.stop(); el.remove(); O.active = false; O.busy = () => false; removeEventListener('resize', onResize); O.onclose.forEach(f => f());
      const h = D.getElementById('heroT'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } // not the search box, which would open its suggestions
    }
    let rz = 0; const onResize = () => { if (over) return; cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { layout(); if (flakes) snowSize(); }); }; addEventListener('resize', onResize);
    const snowSize = () => flakes.say({ size: [W, H, Math.min(window.devicePixelRatio || 1, 1.5)] });

    words(); layout(); digits(money ? 0 : 0); el.focus({ preventScroll: true });
    if (D.fonts && D.fonts.load) Promise.all(['800 40px FiraX', '700 16px Manrope'].map(f => D.fonts.load(f, 'Ая0'))).then(() => { if (!over) { fitTitle(); if (!freed) layout(); } }, () => { });
    if (winter && window.NARX_SNOW) { flakes = window.NARX_SNOW.start($('.in-snow')); snowSize(); flakes.say({ dark: true, hush, run: true }); }
    // every piece comes on when its picture is ready to be shown without a hitch
    const on = (img, f) => { const g = () => (img.decode ? img.decode().catch(() => { }) : Promise.resolve()).then(() => requestAnimationFrame(f)); if (img.complete && img.naturalWidth) g(); else { img.addEventListener('load', g, { once: true }); img.addEventListener('error', f, { once: true }); } };
    on(bg, () => bg.classList.add('on')); on(ground, () => { ground.classList.add('on'); draw(); setTimeout(() => ground.classList.add('set'), 950); });
    const slide = -x0 - 2.4 * u; rig.style.visibility = shadow.style.visibility = 'hidden'; let halves = 0; [back, front].forEach(i => on(i, () => { if (++halves < 2) return; rig.style.visibility = shadow.style.visibility = ''; const k = [{ translate: slide + 'px 0' }, { translate: '0 0' }], o = { duration: 900, easing: 'cubic-bezier(.16,.9,.24,1)' }; rig.animate(k, o); shadow.animate(k, o); }));
    let hung = false; const early = [], show = g => g.el.classList.add('on'), hang = () => { if (hung) return; hung = true; requestAnimationFrame(() => requestAnimationFrame(() => { gar.classList.add('on'); early.forEach(show); })); }; const fir = gar.querySelector('img'); if (fir) { on(fir, hang); setTimeout(hang, 1500); } else hang(); G.forEach(g => on(g.img, () => { if (gar.classList.contains('on')) show(g); else early.push(g); })); // the goods come down with the garland, not before it
    O._debug = { set: v => { touched(); moved = 1; set(v); }, play, close: () => close(true), leave: () => leaveSoon(0), state: () => ({ target, p, freed, landed: G.filter(g => g.st === 2).length, n, sum, done, over, money, full, most, u, raf: !!raf }) };
  }
  // days to 1 January by the visitor's calendar, only in December
  function daysLeft() { const d = new Date(); return d.getMonth() !== 11 ? 0 : Math.round((new Date(d.getFullYear() + 1, 0, 1) - new Date(d.getFullYear(), 11, d.getDate())) / 864e5); }

  if (R.classList.contains('intro-on')) build();
})();
