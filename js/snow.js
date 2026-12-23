/* NARX snow: the crystals and the snowfall.
   The snow is drawn in a worker of its own, so it keeps falling evenly while a page is being built and never holds a page up itself.
   The same file is the worker and the page's side of it; a browser without this possibility draws the snow in the page.
   The canvas lies behind the text and the cards and in front of the backgrounds, so nothing has to be cut out of it. */
(function (root) {
  'use strict';
  const doc = typeof document !== 'undefined';
  const canvas = n => { if (!doc) return new OffscreenCanvas(n, n); const c = document.createElement('canvas'); c.width = c.height = n; return c; };

  /* ------------------------------------------------------------- crystals
     Ten different six-fold designs, generated once from fixed seeds and drawn into small sprites. Each design has one main arm repeated six times,
     with mirrored side branches (some carry their own twigs), and some have a hexagonal centre plate or plates at the tips.
     White for dark backgrounds, frost blue for light ones. */
  function sprite(size, draw) { const c = canvas(size); draw(c.getContext('2d'), size); return c; }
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
  const SZ = 96, all = (col, halo) => DESIGNS.map(d => sprite(SZ, (g, s) => { g.translate(s / 2, s / 2); drawCrystal(g, d, s * .44, col, halo); }));
  let set = null; const sprites = () => set || (set = { dark: all('rgba(255,255,255,.96)', 'rgba(190,220,250,.22)'), light: all('rgba(92,138,184,.92)', 'rgba(255,255,255,.85)') });
  const rnd = (a, b) => a + Math.random() * (b - a);
  const amount = (w, h) => { const small = w < 640; return Math.round(Math.min(small ? 30 : 75, Math.max(small ? 20 : 40, w * h / (small ? 15000 : 15500)))); };

  /* ------------------------------------------------------------- snowfall */
  function Snowfall(cv) {
    const ctx = cv.getContext('2d'), SPR = sprites();
    let W = 0, H = 0, D = 1, flakes = [], raf = 0, last = 0, on = false, zones = [], sy = 0, dark = false, calm = 1, hush = null, half = false, odd = false, sum = 0, seen = 0;
    const next = root.requestAnimationFrame ? f => root.requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16), drop = id => (root.cancelAnimationFrame ? root.cancelAnimationFrame(id) : clearTimeout(id));
    function make(fresh) {
      const k = Math.random(), f = { d: Math.floor(Math.random() * DESIGNS.length), rot: rnd(0, 6.28), vr: rnd(-.5, .5) };
      if (k < .45) Object.assign(f, { layer: 0, size: rnd(13, 17), vy: rnd(16, 26), a: rnd(.45, .65) });            // far: small, slow, fainter
      else if (k < .9) Object.assign(f, { layer: 1, size: rnd(19, 27), vy: rnd(24, 38), a: rnd(.7, .9) });         // middle
      else Object.assign(f, { layer: 2, size: rnd(32, 44), vy: rnd(30, 42), a: rnd(.8, .95), vr: rnd(-.3, .3) });  // close to the viewer
      f.px = f.py = 0; f.amp = rnd(8, 24); f.freq = rnd(.2, .6); f.ph = rnd(0, 6.28); f.x = rnd(-20, W + 20); f.y = fresh ? rnd(-H * .15, H) : rnd(-60, -14);
      return f;
    }
    function frame(ts) {
      raf = next(frame);
      if (half && (odd = !odd)) return;
      const gap = ts - (last || ts), dt = Math.min(.05, gap / 1000); last = ts;
      // a device that cannot keep up gets less snow, drawn every second frame: it falls slowly, so it looks the same
      if (!half && gap > 0 && gap < 400) { sum += gap; if (++seen === 150) { if (sum / seen > 27) { half = true; flakes.length = Math.ceil(flakes.length * .7); } seen = sum = 0; } }
      const wind = Math.sin(ts / 9000) * 9 + Math.sin(ts / 3100) * 3;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      for (const f of flakes) {
        f.ph += f.freq * dt; f.y += f.vy * dt * calm; f.x += (Math.cos(f.ph) * f.amp * f.freq + wind * (f.layer === 0 ? .5 : 1)) * dt * calm;
        if (f.px || f.py) { f.x += f.px * dt; f.y += f.py * dt; f.rot += (f.px + f.py) * .006 * dt; const e = Math.exp(-2.2 * dt); f.px *= e; f.py *= e; if (Math.abs(f.px) + Math.abs(f.py) < 3) f.px = f.py = 0; } // pushed by a press
        if (f.y > H + 30 || f.x < -50 || f.x > W + 50) Object.assign(f, make(false));
        // appear softly at the top, melt away near the bottom
        const fade = Math.min(1, (f.y + 20) / 90) * Math.min(1, (H + 10 - f.y) / 120); if (fade <= 0) continue;
        let night = dark; if (!night) for (const z of zones) if (f.y >= z[0] - sy && f.y <= z[1] - sy) { night = true; break; }
        let q = 1; if (hush) { const dx = Math.max(hush[0] - f.x, f.x - hush[2], 0), fy = f.y + sy, dy = Math.max(hush[1] - fy, fy - hush[3], 0); q = .2 + .8 * Math.min(1, Math.hypot(dx, dy) / 54); } // faint behind white headlines
        f.rot += f.vr * dt * calm; const s = f.size * (night ? 1 : 1.06), c = Math.cos(f.rot) * D, n = Math.sin(f.rot) * D;
        ctx.globalAlpha = f.a * fade * q * (night ? 1 : .76); ctx.setTransform(c, n, -n, c, D * f.x, D * f.y); ctx.drawImage((night ? SPR.dark : SPR.light)[f.d], -s / 2, -s / 2, s, s);
      }
    }
    this.do = m => {
      if (m.size) {
        const [w, h, d] = m.size, grew = Math.abs(w * h - W * H) > W * H * .3; W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
        if (!flakes.length || grew) { flakes = Array.from({ length: Math.round(amount(w, h) * (half ? .7 : 1)) }, () => make(true)); }
      }
      if (m.zones) zones = m.zones; if ('hush' in m) hush = m.hush; if ('y' in m) sy = m.y; if ('dark' in m) dark = m.dark; if ('calm' in m) calm = m.calm ? .45 : 1;
      if (m.push) { const [x, y, R, k] = m.push; for (const f of flakes) { const dx = f.x - x, dy = f.y - y, r = Math.hypot(dx, dy) || 1; if (r < R) { const q = (1 - r / R) * k / r; f.px += dx * q; f.py += dy * q - 24; } } }
      if ('run' in m && m.run !== on) { on = m.run; last = 0; seen = sum = 0; if (on) raf = next(frame); else { drop(raf); if (m.clear) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); } } }
    };
  }

  if (!doc) { let s = null; root.onmessage = e => { if (e.data.canvas) s = new Snowfall(e.data.canvas); else if (s) s.do(e.data); }; return; }

  const SELF = document.currentScript && document.currentScript.src;
  // the page's side: the same words are understood by the worker and by the snowfall drawn in the page
  root.NARX_SNOW = {
    DESIGNS, sprite, drawCrystal, sprites, amount,
    start(cv) {
      const log = []; let w = null, local = null, el = cv;
      const say = m => { log.push(m); if (local) local.do(m); else if (w) w.postMessage(m); };
      const here = () => { // no worker: a fresh canvas (the first one may already belong to the worker) and everything said so far
        if (local) return; if (w) { w.terminate(); w = null; const c = document.createElement('canvas'); c.id = el.id; c.className = el.className; c.setAttribute('aria-hidden', 'true'); c.hidden = el.hidden; el.replaceWith(c); el = c; }
        local = new Snowfall(el); const st = {}; log.forEach(m => Object.assign(st, m)); delete st.push; local.do(st);
      };
      try {
        if (!SELF || !el.transferControlToOffscreen || !root.Worker) throw 0;
        w = new Worker(SELF); w.onerror = e => { if (e.preventDefault) e.preventDefault(); here(); }; const off = el.transferControlToOffscreen(); w.postMessage({ canvas: off }, [off]);
      } catch (e) { w = w || null; here(); }
      return { say: m => { say(m); if (log.length > 40) { const st = {}; log.splice(0).forEach(x => Object.assign(st, x)); delete st.push; log.push(st); } }, get canvas() { return el; }, get inWorker() { return !!w; }, stop() { if (w) w.terminate(); else if (local) local.do({ run: false }); } };
    }
  };
})(typeof self !== 'undefined' ? self : this);
