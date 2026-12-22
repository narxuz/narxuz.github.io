/* NARX shop window: the goods that several chains sell stand on one lit shelf. The middle one is chosen, and its prices hang below on the price line.
   Arrows, keys, a swipe or a click on a neighbour change the product. Until the visitor touches it, the window moves on by itself every few seconds. */
(function () {
  'use strict';
  const N = window.NARX, esc = N.esc, t = N.t;
  const V = { i: 0, auto: true }; // the place is kept while the visitor walks through the site
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const ICON = { l: 'm15 5-7 7 7 7', r: 'm9 5 7 7-7 7' };
  const svg = (d, w) => '<svg width="' + (w || 20) + '" height="' + (w || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  const PAUSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>', PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
  const LAMP = N.LAMP = '<svg class="vit-lamp" viewBox="0 0 150 64" aria-hidden="true"><path d="M75 0V14" stroke="#1B2A24" stroke-width="3"/><path d="M66 13H84L88 22H62Z" fill="#24463B"/><path d="M62 22H88C108 27 122 38 128 52H22C28 38 42 27 62 22Z" fill="url(#vlA)"/><path d="M22 52H128V55H22Z" fill="#0F2720"/><ellipse cx="75" cy="55" rx="46" ry="5.4" fill="#FFF9DE"/><path d="M50 27C39 32 31 40 28 49" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/><defs><linearGradient id="vlA" x1="0" x2="1"><stop stop-color="#2F6351"/><stop offset=".45" stop-color="#1D4639"/><stop offset="1" stop-color="#0F2B23"/></linearGradient></defs></svg>';

  // how wide the pack is for its height: from the measured photo, or about half for a drawing
  const ratio = p => { const b = N.photoBox(p); return b ? b.r : .62; };
  const words = x => { const c = x.st.chains, a = c[0], z = c[c.length - 1]; return t('vt.diff', { a: esc(N.rname(a.s.ret)), b: esc(N.rname(z.s.ret)), d: '<b class="num">' + N.fmt(z.price - a.price) + '</b>' }); };
  const info = x => '<h2 class="vit-n"><a href="#p-' + esc(x.p.id) + '">' + esc(N.cardName(x.p)) + '</a></h2><p class="vit-s">' + esc(N.pack(x.p)) + '</p><p class="vit-g">' + words(x) + '</p>';

  /* A long name stands in two sizes: its head fills one large line, the rest goes on in the small line with the pack.
     It is divided where a reader would pause: after the brand, a comma or a closing quote, before "for" and "with"; otherwise after the last word that fits. */
  const PAUSE_AT = /^(?:для|в|во|с|со|на|из|без|for|with|in|without)\s/i;
  function fitName(tx, x) {
    const a = tx.querySelector('.vit-n a'), small = tx.querySelector('.vit-s'); if (!a || !a.clientWidth) return;
    const full = N.cardName(x.p), pack = N.pack(x.p), brand = N.brand(x.p) || '', b = brand ? full.indexOf(brand) : -1, fits = s => { a.textContent = s; return a.scrollWidth <= a.clientWidth + 1; };
    let head = full, rest = '';
    if (!fits(full)) {
      const at = []; for (let i = full.lastIndexOf(' '); i > 2; i = full.lastIndexOf(' ', i - 1)) at.push(i);
      const whole = s => (s.match(/«/g) || []).length === (s.match(/»/g) || []).length;
      const good = at.filter(i => { const l = full.slice(0, i), r = full.slice(i + 1); return /\s/.test(l) && whole(l) && (/[»,]$/.test(l) || /^«/.test(r) || PAUSE_AT.test(r) || (b >= 0 && i === b + brand.length)); });
      const cut = good.concat(at).find(i => fits(full.slice(0, i).replace(/,$/, '')));
      if (cut) { head = full.slice(0, cut).replace(/,$/, ''); rest = full.slice(cut + 1); }
    }
    a.textContent = head; small.textContent = [rest, pack].filter(Boolean).join(', ');
  }

  N.vitrineHtml = function (list, foot) {
    const n = list.length; if (!n) return ''; V.i = ((V.i % n) + n) % n; const x = list[V.i];
    const good = (g, i) => { const d = Math.min((i - V.i + n) % n, (V.i - i + n) % n); return '<a class="vg" href="#p-' + esc(g.p.id) + '" data-i="' + i + '" draggable="false" aria-label="' + esc(N.cardName(g.p) + ', ' + N.pack(g.p) + '. ' + N.plText(g.st)) + '">' + N.pic(g.p, { w: 640, eager: d < 3 }) + '</a>'; };
    return '<div class="vit" id="vit" data-nosnow><div class="vit-room">' + LAMP +
      '<div class="vit-st" id="vitSt" role="group" aria-roledescription="' + esc(t('vt.role')) + '" aria-label="' + esc(t('h.shelfL')) + '">' + list.map(good).join('') + '</div>' +
      '<button type="button" class="vit-ar l" data-v="-1" aria-label="' + esc(t('vt.prev')) + '">' + svg(ICON.l) + '</button><button type="button" class="vit-ar r" data-v="1" aria-label="' + esc(t('vt.next')) + '">' + svg(ICON.r) + '</button></div>' +
      '<div class="vit-ledge" aria-hidden="true"></div>' +
      '<div class="vit-info"><div class="vit-l"><div class="vit-tx" id="vitTx">' + info(x) + '</div><div class="vit-bt"><button type="button" class="vit-b" id="vitAdd" data-add="' + esc(x.p.id) + '">' + svg('M12 5v14M5 12h14', 17) + '<span>' + t('vt.add') + '</span></button><button type="button" class="vit-b sq" id="vitPlay" aria-label="' + esc(t(V.auto ? 'vt.pause' : 'vt.play')) + '">' + (V.auto ? PAUSE : PLAY) + '</button><span class="vit-c num" id="vitC">' + t('vt.of', { i: V.i + 1, n }) + '</span></div></div>' +
      '<div class="vit-r" id="vitPl">' + N.plHtml(x.st) + '</div></div>' + (foot || '') + '</div>';
  };

  N.mountVitrine = function (list) {
    const root = document.getElementById('vit'); if (!root) return;
    const st = document.getElementById('vitSt'), tx = document.getElementById('vitTx'), add = document.getElementById('vitAdd'), play = document.getElementById('vitPlay'), cnt = document.getElementById('vitC');
    const goods = Array.from(st.children), n = goods.length, line = N.mountPL(document.getElementById('vitPl').firstElementChild, list[V.i].st);
    const R = list.map(x => ratio(x.p)), SC = [1, .66, .55, .48, .44, .42, .4];
    let W = 0, H = 0, timer = 0, seen = true, hold = false, drag = null;

    // the shelf for a chosen product: equal gaps between the packs, whatever their width
    function shelf(a) {
      const gap = W < 560 ? 16 : 34, box = H * 1.12, wide = i => Math.min(box, H * R[i]), out = new Array(n), half = Math.floor(n / 2);
      out[a] = { x: 0, s: 1, d: 0 };
      for (const dir of [1, -1]) { let edge = wide(a) / 2; for (let k = 1; k <= (dir > 0 ? half : n - 1 - half); k++) { const i = ((a + dir * k) % n + n) % n, s = SC[Math.min(k, SC.length - 1)], w = wide(i) * s; const x = edge + gap * (k === 1 ? 1.25 : 1) + w / 2; out[i] = { x: dir * x, s, d: k }; edge = x + w / 2; } }
      return out;
    }
    function place(shift) {
      const s = shift || 0, a0 = V.i, A = shelf(a0), B = s ? shelf(((a0 + (s > 0 ? 1 : -1)) % n + n) % n) : null, f = Math.abs(s);
      goods.forEach((g, i) => {
        let { x, s: k, d } = A[i]; if (B) { const q = B[i]; if (Math.abs(q.x - x) > W) { if (f > .5) { x = q.x; k = q.s; } } else { x += (q.x - x) * f; k += (q.s - k) * f; } }
        const vis = Math.abs(x) - H * k * .56 < W / 2 + 10;
        g.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) scale(' + k.toFixed(4) + ')'; g.style.opacity = vis ? 1 : 0; g.style.visibility = vis ? '' : 'hidden'; g.style.zIndex = 20 - d;
        g.classList.toggle('on', i === a0); g.tabIndex = i === a0 ? 0 : -1; if (i === a0) g.setAttribute('aria-current', 'true'); else g.removeAttribute('aria-current');
      });
    }
    function measure() { W = st.clientWidth; H = goods[0].offsetHeight || 200; }
    function show(i, byHand) {
      const k = ((i % n) + n) % n; if (k === V.i) { place(); return; } V.i = k; const x = list[k];
      st.classList.remove('still'); place(); line.set(x.st);
      if (byHand) tx.setAttribute('aria-live', 'polite'); else tx.removeAttribute('aria-live');
      tx.classList.add('out'); setTimeout(() => { tx.innerHTML = info(x); fitName(tx, x); tx.classList.remove('out'); }, calm() ? 0 : 140);
      add.dataset.add = x.p.id; cnt.textContent = t('vt.of', { i: k + 1, n });
    }
    const next = (d, hand) => { if (hand) stop(); show(V.i + d, hand); };
    function tick() { clearTimeout(timer); if (V.auto && !calm()) timer = setTimeout(() => { if (!root.isConnected) return; if (seen && !hold && !document.hidden && !drag && !document.body.classList.contains('intro-on')) next(1); tick(); }, 5200); }
    function stop() { if (!V.auto) return; V.auto = false; clearTimeout(timer); play.innerHTML = PLAY; play.setAttribute('aria-label', t('vt.play')); }
    function start() { V.auto = true; play.innerHTML = PAUSE; play.setAttribute('aria-label', t('vt.pause')); tick(); }

    root.querySelectorAll('.vit-ar').forEach(b => b.addEventListener('click', () => next(+b.dataset.v, true)));
    play.addEventListener('click', () => { if (V.auto) stop(); else { start(); next(1); } });
    if (calm()) play.hidden = true;
    st.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); next(d, true); goods[V.i].focus({ preventScroll: true }); });
    // the chosen product opens its page, a neighbour comes to the middle
    st.addEventListener('click', e => { const g = e.target.closest('.vg'); if (!g) return; if (drag && drag.moved) { e.preventDefault(); return; } const i = +g.dataset.i; if (i !== V.i) { e.preventDefault(); stop(); show(i, true); } });
    st.addEventListener('dragstart', e => e.preventDefault());
    st.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, moved: false, id: e.pointerId }; });
    const unit = () => Math.max(120, Math.min(W * .3, 260));
    addEventListener('pointermove', onMove, { passive: true }); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
    function onMove(e) {
      if (!root.isConnected) return off(); if (!drag || drag.done || e.pointerId !== drag.id) return; drag.dx = e.clientX - drag.x;
      if (!drag.moved) { if (Math.abs(drag.dx) < 8) return; if (Math.abs(e.clientY - drag.y) > Math.abs(drag.dx) * 1.2) { drag = null; return; } drag.moved = true; stop(); st.classList.add('still'); }
      let f = -drag.dx / unit(); while (f > 1) { f -= 1; V.i = (V.i + 1) % n; drag.x -= unit(); drag.sw = true; } while (f < -1) { f += 1; V.i = (V.i - 1 + n) % n; drag.x += unit(); drag.sw = true; } place(f);
    }
    function onUp(e) {
      if (!drag || drag.done || (e.pointerId !== drag.id)) return; if (!drag.moved) { drag = null; return; }
      const f = -(e.clientX - drag.x) / unit(), v = -(e.clientX - drag.x) / Math.max(30, e.timeStamp - drag.t), go = e.type === 'pointercancel' ? 0 : f > .28 || (v > .35 && f > .05) ? 1 : f < -.28 || (v < -.35 && f < -.05) ? -1 : 0, sw = drag.sw, at = V.i;
      drag.done = true; st.classList.remove('still'); if (go) show(at + go, true); else { place(); if (sw) { const k = V.i; V.i = -1; show(k, true); } } setTimeout(() => { drag = null; }, 30);
    }
    function off() { removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); }
    root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = true; }); root.addEventListener('pointerleave', () => { hold = false; });
    root.addEventListener('focusin', () => { hold = true; }); root.addEventListener('focusout', () => { hold = false; });
    if (window.IntersectionObserver) new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; }, { threshold: .35 }).observe(root);
    const re = () => { if (!root.isConnected) return; fitName(tx, list[V.i]); const w = st.clientWidth, h = goods[0].offsetHeight; if (Math.abs(w - W) < 1 && Math.abs(h - H) < 1) return; measure(); st.classList.add('still'); place(); };
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (!root.isConnected) { ro.disconnect(); return; } re(); }); ro.observe(st); }
    fitName(tx, list[V.i]); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (root.isConnected) fitName(tx, list[V.i]); });
    measure(); st.classList.add('still'); place(); requestAnimationFrame(() => requestAnimationFrame(() => st.classList.remove('still'))); tick();
    V.api = { next: d => next(d, true), show: i => { stop(); show(i, true); }, state: () => V, line };
    N.vitrine = V.api;
  };
})();
