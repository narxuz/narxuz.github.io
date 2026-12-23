/* NARX price line: the prices of one product hang on a real scale, one tag per chain.
   Every dot stands at its exact price; tags hang on strings and step aside when prices are close, so the string always shows the true place.
   When the product changes, the same tags slide to their new places and swing a little; with "reduce motion" they simply appear there. */
(function () {
  'use strict';
  const N = window.NARX, esc = N.esc, t = N.t, NS = 'http://www.w3.org/2000/svg';
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const mk = (tag, cls) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); return e; };
  const put = (e, o) => { for (const k in o) e.setAttribute(k, typeof o[k] === 'number' ? Math.round(o[k] * 10) / 10 : o[k]); };

  // the prices of a product, cheapest first, as the line needs them
  const rows = st => st.chains.map(x => ({ r: x.key || x.s.r, name: x.label || N.rname(x.s.ret), col: x.col || N.rcol(x.s.r), price: x.price, x }));
  // one chain with a discount: the price of the offer and the usual price hang on the same line
  N.wasNow = x => ({ chains: [x, { key: 'usual', label: t('pp.usual'), col: '#93A39A', price: x.o.regular, usual: true, s: x.s, o: {} }] });
  // the same facts in words, for screen readers
  N.plText = st => rows(st).map(x => x.name + ': ' + N.fmt(x.price) + ' ' + t('cur')).join(', ');
  N.plHtml = (st, cls) => '<div class="pl ' + (cls || '') + '"><p class="sr" data-pl-t>' + esc(N.plText(st)) + '</p><div class="pl-b" aria-hidden="true"><svg class="pl-s" width="100%" height="100%"></svg></div></div>';

  const STEPS = [1, 2, 2.5, 5, 10];
  function ticks(lo, hi, most) {
    const raw = (hi - lo) / Math.max(1, most), p = Math.pow(10, Math.floor(Math.log10(raw))), st = STEPS.map(s => s * p).find(s => (hi - lo) / s <= most) || 10 * p, out = [];
    for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-6; v += st) out.push(Math.round(v));
    return out;
  }
  // tags keep their order and never overlap: neighbours that are too close share the shift between them
  function dodge(want, w, gap, W) {
    const n = want.length, S = [0]; for (let i = 1; i < n; i++) S[i] = S[i - 1] + (w[i - 1] + w[i]) / 2 + gap;
    const bl = [];
    want.forEach((x, i) => { bl.push({ s: x - S[i], n: 1 }); while (bl.length > 1 && bl[bl.length - 2].s / bl[bl.length - 2].n > bl[bl.length - 1].s / bl[bl.length - 1].n) { const b = bl.pop(); bl[bl.length - 1].s += b.s; bl[bl.length - 1].n += b.n; } });
    const c = []; bl.forEach(b => { for (let i = 0; i < b.n; i++) c.push(b.s / b.n + S[c.length]); });
    for (let i = 0; i < n; i++) c[i] = Math.max(c[i], i ? c[i - 1] + (w[i - 1] + w[i]) / 2 + gap : w[0] / 2);
    if (c[n - 1] > W - w[n - 1] / 2) { c[n - 1] = W - w[n - 1] / 2; for (let i = n - 2; i >= 0; i--) c[i] = Math.min(c[i], c[i + 1] - (w[i] + w[i + 1]) / 2 - gap); }
    return c;
  }

  // o.hold: the line stands without its tags until enter() hangs them up. o.extra(chain): more lines on a tag (old price, price per kilo, last day); the line grows as tall as it needs. o.span: [from, to] keeps the scale still, o.onplan(G) hears where the scale stands
  N.mountPL = function (host, st0, o0) {
    const extra = o0 && o0.extra; let span0 = o0 && o0.span, drawn = '', held = !!(o0 && o0.hold);
    const box = host.querySelector('.pl-b'), svg = host.querySelector('.pl-s'), say = host.querySelector('[data-pl-t]');
    const gT = mk('g', 'pl-t'), wire = mk('line', 'pl-w'), gap = mk('line', 'pl-g'), gS = mk('g', 'pl-str'), gD = mk('g', 'pl-d');
    svg.replaceChildren(gT, wire, gap, gS, gD);
    const T = {}; let raf = 0, last = 0, cur = null, on = [], G = null;

    function tag(r, x) {
      if (T[r]) return T[r];
      const el = document.createElement('div'); el.className = 'pl-tag' + (x.x.key ? ' ' + x.x.key : ''); el.innerHTML = '<span class="tg-s" style="--c:' + x.col + '">' + esc(x.name) + '</span><b class="num"></b>' + (extra ? '<div class="pl-x"></div>' : ''); box.appendChild(el);
      const str = mk('line'), dot = mk('circle'); dot.style.setProperty('--c', x.col); gS.appendChild(str); gD.appendChild(dot);
      return (T[r] = { r, el, b: el.querySelector('b'), more: el.querySelector('.pl-x'), str, dot, x: 0, c: 0, y: 0, a: 0, o: 0, vx: 0, vc: 0, vy: 0, va: 0, live: false, shown: null });
    }
    // the size a tag will have once its text has grown or shrunk: measured on a hidden copy, because the visible tag is still changing
    const sizer = document.createElement('div'); sizer.style.visibility = 'hidden';
    function size(g, price) {
      sizer.className = g.el.className + ' pl-mz'; sizer.innerHTML = g.el.innerHTML; sizer.querySelector('b').textContent = N.fmt(price); box.appendChild(sizer); g.w = sizer.offsetWidth; g.h = sizer.offsetHeight; sizer.remove();
    }
    // where everything must end up for these prices and this width
    function plan(list) {
      const W = box.clientWidth, small = W < 520, y0 = small ? 30 : 34, L = small ? [26, 36] : [30, 42];
      host.classList.toggle('sm', small); host.classList.remove('xs');
      list.forEach((x, i) => { const g = tag(x.r, x); g.el.classList.toggle('low', i === 0 && list.length > 1 && x.price < list[list.length - 1].price); if (extra) g.more.innerHTML = extra(x.x); g.el.style.display = ''; size(g, x.price); });
      // three tags that do not fit side by side on a narrow phone get smaller type
      if (list.reduce((s, x) => s + T[x.r].w + 6, 0) > W * .97) { host.classList.add('xs'); list.forEach(x => size(T[x.r], x.price)); }
      const w = list.map(x => T[x.r].w), n = list.length, min = list[0].price, max = list[n - 1].price, e = 10;
      const a = w[0] / 2 + 4, b = W - w[n - 1] / 2 - 4, need = min * .25, span = max - min;
      // the scale is at least a quarter of the lowest price wide: a tiny difference must also look tiny
      const f = Math.min(1, span / need), mw = Math.max.apply(null, w), pa = span0 ? mw / 2 + 4 : n < 2 || !span ? W / 2 : a + (b - a) * (1 - f) / 2, k = span0 ? (span0[1] - span0[0]) / Math.max(1, W - mw - 8) : Math.max(span, need) / Math.max(1, b - a), v0 = span0 ? span0[0] : min;
      const val = px => v0 + (px - pa) * k, X = v => pa + (v - v0) / k, lo = Math.max(0, val(e)), hi = val(W - e);
      const want = list.map(x => X(x.price)), c = dodge(want, w, small ? 6 : 10, W);
      if (extra) box.style.height = Math.ceil(Math.max.apply(null, list.map((x, i) => y0 + (i === 0 && n > 1 ? L[0] : L[1]) + T[x.r].h)) + 16) + 'px';
      return { W, y0, e, small, lo, hi, X, tk: ticks(lo, hi, Math.max(2, Math.floor(W / (small ? 92 : 118)))), to: list.map((x, i) => ({ r: x.r, price: x.price, x: want[i], c: c[i], y: y0 + (i === 0 && n > 1 ? L[0] : L[1]) })) };
    }
    function drawScale() {
      const key = [G.W, G.y0, G.lo, G.hi].map(v => Math.round(v * 10)).join(); if (key === drawn) return; drawn = key;
      put(wire, { x1: G.e, x2: G.W - G.e, y1: G.y0, y2: G.y0 });
      const old = gT.lastElementChild, g = mk('g');
      G.tk.forEach(v => { const x = G.X(v); if (x < G.e + 4 || x > G.W - G.e - 4) return; const l = mk('line'); put(l, { x1: x, x2: x, y1: G.y0 - 6, y2: G.y0 }); const s = mk('text'); s.textContent = N.fmt(v); const half = s.textContent.length * 3.3; put(s, { x: Math.min(G.W - half - 2, Math.max(half + 2, x)), y: G.y0 - 13, 'text-anchor': 'middle' }); g.append(l, s); });
      if (old) { old.setAttribute('class', 'out'); setTimeout(() => old.remove(), 260); } gT.appendChild(g);
    }
    function paint() {
      let a = null, z = null;
      Object.values(T).forEach(g => {
        if (!g.live && g.o < .02) { g.el.style.display = 'none'; g.str.style.opacity = g.dot.style.opacity = 0; return; }
        const y = g.y; g.el.style.transform = 'translate(' + (g.c - g.w / 2).toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + g.a.toFixed(2) + 'deg)'; g.el.style.opacity = g.o.toFixed(2);
        put(g.str, { x1: g.x, y1: G.y0, x2: g.c, y2: y + 7 }); put(g.dot, { cx: g.x, cy: G.y0, r: g.el.classList.contains('low') ? 7.5 : 6 }); g.str.style.opacity = g.dot.style.opacity = g.o.toFixed(2);
      });
      if (on.length > 1) { a = T[on[0]].x; z = T[on[on.length - 1]].x; }
      put(gap, { x1: a == null ? 0 : a, x2: z == null ? 0 : z, y1: G.y0, y2: G.y0 }); gap.style.opacity = a == null ? 0 : 1;
    }
    function snap() { if (held) { Object.values(T).forEach(g => { g.live = false; g.o = 0; g.el.style.display = 'none'; g.str.style.opacity = g.dot.style.opacity = 0; }); gap.style.opacity = 0; return; } G.to.forEach(q => { const g = T[q.r]; Object.assign(g, { x: q.x, c: q.c, y: q.y, a: 0, o: 1, vx: 0, vc: 0, vy: 0, va: 0, shown: q.price }); g.b.textContent = N.fmt(q.price); }); Object.values(T).forEach(g => { if (!g.live) g.o = 0; }); paint(); }
    function step(now) {
      const dt = Math.min(.032, (now - last) / 1000 || .016); last = now; let busy = false;
      for (let s = 0; s < 2; s++) { const h = dt / 2;
        Object.values(T).forEach(g => {
          const q = g.q; if (!q) return; if (now < g.at) { busy = true; return; }
          const sp = (p, v, to, k, d) => { g[v] += ((to - g[p]) * k - g[v] * d) * h; g[p] += g[v] * h; };
          sp('x', 'vx', q.x, 170, 22); sp('c', 'vc', q.c, 130, 17); sp('y', 'vy', g.live ? q.y : G.y0 - 14, 190, 19);
          g.va += ((Math.max(-13, Math.min(13, -g.vc * .022)) - g.a) * 120 - g.va * 7) * h; g.a += g.va * h;
          g.o += ((g.live ? 1 : 0) - g.o) * Math.min(1, h * (g.live ? 14 : 18));
          if (Math.abs(g.vx) + Math.abs(g.vc) + Math.abs(g.vy) > 1.5 || Math.abs(g.va) > .6 || Math.abs(g.a) > .08 || Math.abs((g.live ? 1 : 0) - g.o) > .02) busy = true;
        }); }
      // the number runs from the old price to the new one, then shows the exact price
      G.to.forEach(q => { const g = T[q.r]; if (g.from == null) return; const p = Math.min(1, (now - g.t0) / 460); if (p < 1) { busy = true; g.b.textContent = N.fmt(Math.round((g.from + (q.price - g.from) * (1 - Math.pow(1 - p, 3))) / 10) * 10); } else { g.b.textContent = N.fmt(q.price); g.from = null; } });
      if (busy) { paint(); raf = requestAnimationFrame(step); } else { raf = 0; snap(); }
    }
    function set(st, o) {
      o = o || {}; if (o.span) span0 = o.span; const list = rows(st), move = !o.still && !calm() && !document.hidden; cur = st; on = list.map(x => x.r);
      if (say) say.textContent = N.plText(st);
      G = plan(list); if (o0 && o0.onplan) o0.onplan(G); const now = performance.now();
      Object.values(T).forEach(g => { const i = G.to.findIndex(q => q.r === g.r); g.was = g.live; g.live = i >= 0; });
      G.to.forEach((q, i) => {
        const g = T[q.r];
        if (move && !g.was) { Object.assign(g, { x: q.x, c: q.c, y: G.y0 - 10, o: 0, a: i % 2 ? 9 : -9, vx: 0, vc: 0, vy: 0, va: 0, at: now + (o.delay || 0) + i * 90, from: null }); g.b.textContent = N.fmt(q.price); }
        else if (move) { g.at = now; if (o.direct === q.r) { g.x = q.x; g.vx = 0; g.from = null; g.b.textContent = N.fmt(q.price); } else if (g.shown !== q.price) { g.from = g.shown; g.t0 = now; } } // the tag under the visitor's finger follows it at once
        g.q = q; g.shown = q.price; g.el.style.width = '';
      });
      drawScale(); cancelAnimationFrame(raf); raf = 0;
      if (move && !held) { last = now; paint(); raf = requestAnimationFrame(step); } else snap();
    }
    function enter(delay) { if (!held) return; held = false; if (!cur || !box.isConnected) return; Object.values(T).forEach(g => { g.live = false; g.o = 0; }); set(cur, { delay }); }
    set(st0, { still: true });
    let W0 = box.clientWidth;
    const ro = window.ResizeObserver ? new ResizeObserver(() => { if (!box.isConnected) { ro.disconnect(); return; } if (Math.abs(box.clientWidth - W0) < 1) return; W0 = box.clientWidth; if (cur) set(cur, { still: true }); }) : null; if (ro) ro.observe(box);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (box.isConnected && !raf) set(cur, { still: true }); });
    return { set, enter, el: host };
  };

  /* ---------- where this price stands among all goods of the same kind ----------
     One dot per product at its price per kilo, litre or piece; the product of the page is the lime one. */
  function kin(p) {
    const u = N.unitInfo(p); if (u.unknown || !p.type) return null;
    const L = N.products.filter(x => x.real && x.type === p.type).map(x => ({ x, s: N.stats(x.id), u: N.unitInfo(x) })).filter(z => z.s.count && z.u.label === u.label && isFinite(z.s.minUnit) && z.s.minUnit > 0).map(z => ({ p: z.x, v: z.s.minUnit, price: z.s.min, r: z.s.best.s.r })).sort((a, b) => a.v - b.v);
    const me = L.find(z => z.p.id === p.id); if (!me || L.length < 6) return null;
    return { L, me, u, below: L.filter(z => z.v < me.v - .5).length };
  }
  const unitWord = l => (l === t('u.kg') ? t('kl.kg') : l === t('u.L') ? t('kl.l') : l === t('u.piece') ? t('kl.pc') : l);
  N.kindHtml = function (p) {
    const k = kin(p); if (!k) return ''; const n = k.L.length, chains = ['korzinka', 'makro', 'baraka', 'magnit'].filter(r => k.L.some(z => z.r === r));
    return '<section class="kl" aria-labelledby="klT"><div class="kl-h"><h2 id="klT">' + t('kl.title', { k: esc(N.ptype(p)), u: esc(unitWord(k.u.label)) }) + '</h2><p>' + (k.below ? t('kl.below', { a: '<b>' + N.pl(k.below, 'w.product') + '</b>', n: '<b class="num">' + N.fmt(n) + '</b>' }) : t('kl.best', { n: N.fmt(n) })) + '</p></div>' +
      '<div class="kl-b" data-kl="' + esc(p.id) + '" data-nosnow aria-hidden="true"><svg width="100%"></svg></div><p class="kl-l">' + chains.map(r => '<span class="rm" style="--c:' + N.rcol(r) + '">' + esc(N.rname(N.R[r])) + '</span>').join('') + '<span class="kl-me">' + t('kl.this') + '</span></p></section>';
  };
  N.mountKind = function (p) {
    const box = document.querySelector('[data-kl]'), k = box && kin(p); if (!k) return; const svg = box.firstElementChild;
    let dots = [], tip = null;
    function draw() {
      const W = box.clientWidth, small = W < 560, r = small ? 4.6 : 6, gap = r * 2 + 1.4, m = r + 6, v = k.L.map(z => z.v), n = v.length, p96 = v[Math.min(n - 1, Math.floor((n - 1) * .95))], cut = v[n - 1] > p96 * 1.45 ? Math.max(p96, k.me.v) * 1.04 : v[n - 1], lo = Math.max(0, v[0] - (cut - v[0]) * .02), X = q => m + (q - lo) / Math.max(1, cut - lo) * (W - 2 * m);
      const out = k.L.filter(z => z.v > cut), list = k.L.filter(z => z.v <= cut); dots = [];
      list.forEach(z => { const x = X(z.v); let y = 0; for (let i = 0; i < 80; i++) { y = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * gap * .5; if (!dots.some(d => Math.abs(d.x - x) < gap && Math.hypot(d.x - x, d.y - y) < gap)) break; } dots.push({ x, y, z }); });
      const me = dots.find(d => d.z === k.me), top = Math.max(r + 2, Math.max.apply(null, dots.map(d => -d.y)) + r + 2), bot = Math.max(r + 2, Math.max.apply(null, dots.map(d => d.y)) + r + 2), flag = 58, y0 = flag + top, H = Math.ceil(y0 + bot + 34);
      svg.setAttribute('height', H); svg.replaceChildren();
      const axis = y0 + bot + 8, ax = mk('line', 'kl-ax'); put(ax, { x1: 0, x2: W, y1: axis, y2: axis }); svg.append(ax);
      ticks(lo, cut, Math.max(2, Math.floor(W / (small ? 92 : 130)))).forEach(q => { const x = X(q), l = mk('line', 'kl-tk'), s = mk('text'); put(l, { x1: x, x2: x, y1: axis, y2: axis + 5 }); s.textContent = N.fmt(q); const half = s.textContent.length * 3.5; if (x - half < 0 || x + half > W - (out.length ? 96 : 0)) return; put(s, { x, y: axis + 20, 'text-anchor': 'middle' }); svg.append(l, s); });
      if (out.length) { const s = mk('text', 'kl-out'); s.textContent = t('kl.out', { n: out.length }); put(s, { x: W - 2, y: axis + 20, 'text-anchor': 'end' }); svg.append(s); }
      dots.forEach(d => { d.y += y0; if (d === me) return; const c = mk('circle'); c.style.setProperty('--c', N.rcol(d.z.r)); put(c, { cx: d.x, cy: d.y, r }); d.el = c; svg.append(c); });
      const ln = mk('line', 'kl-st'), c = mk('circle', 'me'); put(ln, { x1: me.x, x2: me.x, y1: 44, y2: me.y - r - 3 }); put(c, { cx: me.x, cy: me.y, r: r + 4 }); svg.append(ln, c);
      if (!tag) { tag = document.createElement('div'); tag.className = 'kl-tag'; tag.innerHTML = '<b class="num">' + N.fmt(k.me.v) + '</b><small>' + t('cur') + ' / ' + esc(k.u.label) + '</small>'; box.append(tag); }
      tag.style.left = Math.min(W - tag.offsetWidth / 2, Math.max(tag.offsetWidth / 2, me.x)) + 'px';
    }
    let tag = null; draw();
    const near = e => { const b = svg.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null, bd = 26; dots.forEach(d => { const q = Math.hypot(d.x - x, d.y - y); if (q < bd) { bd = q; best = d; } }); return best; };
    let on = null; const mark = d => { if (on && on.el) on.el.classList.remove('hov'); on = d; if (d && d.el) d.el.classList.add('hov'); };
    const hide = () => { mark(null); if (tip) tip.hidden = true; box.style.cursor = ''; };
    const show = d => { mark(d); if (!tip) { tip = document.createElement('div'); tip.className = 'an-tip kl-tip'; box.append(tip); } const z = d.z; tip.innerHTML = '<b>' + esc(N.pname(z.p)) + '</b><span>' + N.fmt(z.v) + ' ' + t('cur') + ' / ' + esc(k.u.label) + ', ' + esc(N.rname(N.R[z.r])) + '</span>'; tip.hidden = false; const b = svg.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, b.left + d.x - w / 2)) + 'px'; tip.style.top = Math.max(76, b.top + d.y - tip.offsetHeight - 14) + 'px'; box.style.cursor = d.z === k.me ? '' : 'pointer'; };
    box.addEventListener('pointermove', e => { const d = near(e); if (d) { if (d !== on) show(d); } else hide(); }); box.addEventListener('pointerleave', hide); addEventListener('scroll', hide, { passive: true, once: true });
    // a mouse opens the product at once; on a touch screen the first touch names it, the second opens it
    let last = null; box.addEventListener('click', e => { const d = near(e); if (!d || d.z === k.me) return; if (e.pointerType === 'touch' && last !== d) { last = d; show(d); return; } location.hash = 'p-' + d.z.p.id; });
    if (window.ResizeObserver) { let w = box.clientWidth; const ro = new ResizeObserver(() => { if (!box.isConnected) { ro.disconnect(); return; } if (Math.abs(box.clientWidth - w) > 1) { w = box.clientWidth; hide(); draw(); } }); ro.observe(box); }
  };
})();
