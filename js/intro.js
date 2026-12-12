/* NARX signature intro: empty basket → drag to fill → basket carries the curtain away to reveal the homepage.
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
  // Items: art, slot relative to rim centre (x, bottom y), size, final rotation. Array order = drawing order (back → front).
  const ITEMS = [
    { k: 'oil', a: () => ART.raw('bottle', { l: '#F4C430', a: '#F2B705', dot: true, cap: '#1F5C43' }), x: -96, y: 32, s: 150, r: -6, o: 2 },
    { k: 'milk', a: () => ART.raw('carton', { a: '#4E8FD9' }), x: -36, y: 30, s: 150, r: 0, o: 0 },
    { k: 'rice', a: () => ART.raw('bag', { b: '#F1E6CC', t: '#DCCBA4', a: '#C2423A' }), x: 34, y: 34, s: 138, r: 4, o: 1 },
    { k: 'bread', a: () => ART.raw('non'), x: 104, y: 26, s: 128, r: -14, o: 3 },
    { k: 'eggs', a: () => ART.raw('eggs'), x: -106, y: 44, s: 118, r: 0, o: 4 },
    { k: 'apple', a: () => ART.raw('apple', { b: '#D9443A' }), x: -44, y: 44, s: 96, r: -8, o: 5 },
    { k: 'tomato', a: () => ART.raw('tomato'), x: 14, y: 46, s: 86, r: 0, o: 6 },
    { k: 'carrot', a: () => ART.raw('carrot'), x: 70, y: 40, s: 112, r: 24, o: 7 },
    { k: 'banana', a: () => ART.raw('banana'), x: 126, y: 38, s: 104, r: -12, o: 8 }
  ];
  const COUNT = ITEMS.length;
  // Each item: appears (pop) during [d-0.12, d], drops during [d, d+0.17]; d spaced so the last lands at p≈0.97.
  const drop = o => 0.14 + o * (0.68 / (COUNT - 1));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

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
      '<g transform="translate(-16 80.5) scale(.44)">' + window.NARX_BRAND.wordmark('#F7F5EF') + '</g>';
  }

  N.intro = function () {
    if (document.getElementById('intro')) return;
    const t = N.t;
    const el = document.createElement('div');
    el.id = 'intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'introT');
    el.innerHTML =
      '<div class="in-top"><span class="in-logo">' + N.logo(28, 'dark') + '</span><div class="row" style="gap:8px">' +
      '<div class="seg in-lang" role="group" aria-label="' + t('hdr.lang') + '">' + ['en', 'ru', 'uz'].map(l => '<button type="button" data-il="' + l + '" aria-pressed="' + (N.S.lang === l) + '">' + l.toUpperCase() + '</button>').join('') + '</div>' +
      '<button type="button" class="in-skip" id="inSkip">' + t('intro.skip') + '</button></div></div>' +
      '<div class="in-main"><h1 id="introT" class="in-h">' + t('intro.title') + '</h1>' +
      '<svg class="in-stage" viewBox="0 0 900 470" aria-hidden="true">' +
      '<ellipse class="in-shadow" cx="' + BX0 + '" cy="' + (RIMY + 186) + '" rx="190" ry="14" fill="#000" opacity=".18"/>' +
      '<g class="in-back" transform="translate(' + BX0 + ' ' + RIMY + ')">' + basketBack() + '</g>' +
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
        const sx = bx(Math.min(1, d + 0.17)) + it.x * 0.55, sy = 96 + (it.o % 3) * 18;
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
      el.querySelector('#inSkip').textContent = N.t('intro.skip'); el.querySelector('#inStart').textContent = N.t('intro.start'); el.querySelector('#inKbd').textContent = N.t('intro.kbd'); lastCount = -1; render();
    }));
    render();
    setTimeout(() => handle.focus({ preventScroll: true }), 50);
    N._introDebug = { setP, auto, close: () => close(true), state: () => ({ target, shown, done }) };
  };
})();
