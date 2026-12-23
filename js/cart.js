/* NARX side cart. It is a view of the ACTIVE shopping list, the same S.baskets data the Smart Basket page,
   the assistant and account sync use; there is no second cart. Desktop: a panel from the right. Phones: a bottom sheet.
   All shopping-list changes go through the functions below, so every view stays in step. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, t = N.t;
  const MAXQ = 99;
  const C = N.cart = { isOpen: false, hl: null, undo: null };
  let undoTimer = 0, lastFocus = null, root = null, panel = null;
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = () => window.matchMedia && matchMedia('(max-width: 640px)').matches;
  const onBasketPage = () => /^#basket(?:$|-)/.test(location.hash || '');
  const touch = b => { if (b) b.updated = Date.now(); };

  /* ---------- shopping-list operations (one implementation for every view) ---------- */
  N.basketChanged = function (origin) {
    N.save(); N.badge(origin === 'add');
    if (C.isOpen) render();
    if (origin !== 'page' && onBasketPage() && N.routes.basket) N.routes.basket();
    if (N.sync && origin !== 'sync') N.sync.changed();
  };
  N.addToBasket = function (pid, q, o) {
    o = o || {};
    const p = N.P[pid]; if (!p) return false;
    const b = N.basket();
    let it = b.items.find(i => i.p === pid); // same product id = same brand, size and variant; different ones never merge
    const again = !!it;
    if (it) it.q = Math.min(MAXQ, it.q + (q || 1));
    else { it = { p: pid, q: Math.min(MAXQ, q || 1), at: Date.now() }; b.items.push(it); }
    if (o.store && N.ST[o.store]) it.s = o.store; // added from one store's row: that store's price is the one shown
    touch(b); C.hl = pid;
    N.basketChanged(o.origin === 'page' ? 'page' : 'add');
    announce(again ? t('cart.addedMore', { x: N.pname(p), q: it.q }) : t('cart.added', { x: N.pname(p) }));
    if (o.quiet) return true;
    if (o.origin === 'page' || onBasketPage()) { N.toast(t('c.added', { b: N.bname(b) }), 'ok'); return true; }
    confirmAnim(o.from, p, () => C.open({ from: o.from }));
    return true;
  };
  N.setQty = function (pid, q, origin) {
    const b = N.basket(), it = b.items.find(i => i.p === pid); if (!it) return;
    const v = Math.max(1, Math.min(MAXQ, Math.round(q) || 1)); if (v === it.q) return;
    it.q = v; touch(b); N.basketChanged(origin || 'cart');
  };
  N.setItemStore = function (pid, sid, origin) {
    const b = N.basket(), it = b.items.find(i => i.p === pid); if (!it) return;
    if (sid && N.ST[sid]) it.s = sid; else delete it.s;
    touch(b); N.basketChanged(origin || 'cart');
  };
  const keepUndo = u => { C.undo = u; clearTimeout(undoTimer); undoTimer = setTimeout(() => { C.undo = null; if (C.isOpen) render(); }, 12000); };
  N.removeItem = function (pid, origin) {
    const b = N.basket(), idx = b.items.findIndex(i => i.p === pid); if (idx < 0) return null;
    const item = b.items.splice(idx, 1)[0]; touch(b);
    keepUndo({ bid: b.id, rows: [{ item, idx }], label: t('c.removed', { x: N.P[pid] ? N.pname(N.P[pid]) : pid }) });
    N.basketChanged(origin || 'cart');
    return item;
  };
  N.clearBasket = function (origin) {
    const b = N.basket(); if (!b.items.length) return;
    keepUndo({ bid: b.id, rows: b.items.map((item, idx) => ({ item, idx })), label: t('cart.cleared') });
    b.items = []; touch(b); N.basketChanged(origin || 'cart');
  };
  N.undoRemove = function () {
    const u = C.undo; if (!u) return false;
    C.undo = null; clearTimeout(undoTimer);
    const b = S.baskets.find(x => x.id === u.bid); if (!b) return false;
    u.rows.forEach(({ item, idx }) => { const ex = b.items.find(i => i.p === item.p); if (ex) ex.q = Math.min(MAXQ, Math.max(ex.q, item.q)); else b.items.splice(Math.min(idx, b.items.length), 0, item); });
    touch(b); N.basketChanged('undo'); announce(t('cart.restored'));
    return true;
  };
  N.setActiveList = function (id, origin) {
    if (!S.baskets.some(b => b.id === id) || S.active === id) return;
    S.active = id; N.basketChanged(origin || 'cart'); announce(t('cart.listSwitched', { b: N.bname(N.basket()) }));
  };
  N.newList = function (name, origin) {
    const id = N.uid('b'); S.baskets.push({ id, name, items: [], updated: Date.now() }); S.active = id; N.basketChanged(origin || 'cart'); return id;
  };

  /* ---------- the price each cart line shows ---------- */
  // Current offers only (an ended promotion or an outdated observation is never a current price).
  // Default: the lowest current offer, with its retailer named. A store the shopper picked wins while it has a current price.
  N.cartLine = function (it) {
    const cur = N.offers(it.p, { district: S.opt.area || '' }).filter(x => x.fresh !== 'outdated').sort((a, b) => a.price - b.price || b.o.t - a.o.t);
    if (!cur.length) return { cur, x: null };
    let x = it.s ? cur.find(z => z.s.id === it.s) : null;
    const pinned = !!x, lost = !!it.s && !x;
    if (!x) x = cur[0];
    return { cur, x, pinned, lost };
  };
  N.cartSummary = function (items) {
    let total = 0, units = 0, missing = 0, oldest = Infinity, newest = 0, demo = 0;
    const stores = new Set(), rets = [];
    for (const it of items) {
      units += it.q;
      const l = N.cartLine(it); if (!l.x) { missing++; continue; }
      total += l.x.price * it.q; stores.add(l.x.s.id);
      const rn = N.rname(l.x.s.ret); if (!rets.includes(rn)) rets.push(rn);
      oldest = Math.min(oldest, l.x.o.t); newest = Math.max(newest, l.x.o.t);
      if (!l.x.o.real) demo++;
    }
    return { total, units, missing, priced: items.length - missing, products: items.length, stores: stores.size, rets, oldest: isFinite(oldest) ? oldest : null, newest: newest || null, demo };
  };

  /* ---------- markup ---------- */
  const X_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const BIN_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M9 7V4.8c0-.4.4-.8.8-.8h4.4c.4 0 .8.4.8.8V7M6.5 7l.9 12.2c.1.9.8 1.6 1.7 1.6h5.8c.9 0 1.6-.7 1.7-1.6L17.5 7"/></svg>';
  const CART_SVG = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9h18l-2.2 10.2a1.5 1.5 0 0 1-1.5 1.2H6.7a1.5 1.5 0 0 1-1.5-1.2z"/><path d="M8 9l3-5M16 9l-3-5"/></svg>';
  // an ordinary published price says its source in words; a label appears only when a price needs attention (ageing, estimated, demo)
  const ordinary = o => o.real && /^official/.test(o.src) && !/aging|outdated/.test(N.obsFresh(o));
  function lineHtml(it) {
    const p = N.P[it.p], l = N.cartLine(it), name = N.pname(p), hl = C.hl === p.id, many = l.cur.length > 1;
    let src;
    if (l.x) {
      const why = l.pinned ? t('cart.yourPick') : many ? t('cart.lowestOf', { n: l.cur.length }) : t('cart.onlyOffer');
      src = '<div class="ci-src"><span class="ci-store rm" style="--c:' + N.rcol(l.x.s.r) + '"><b>' + esc(N.rname(l.x.s.ret)) + '</b></span><b class="ci-p num' + (many && l.x.price === l.cur[0].price ? ' low' : '') + '">' + N.fmt(l.x.price) + '</b></div>' +
        '<p class="ci-br">' + esc(N.branch(l.x.s)) + '</p>' + (ordinary(l.x.o) ? '' : '<p class="chips">' + N.statusChip(l.x.o) + N.freshChip(l.x.o.t, l.x.o) + '</p>') +
        '<p class="ci-why' + (many && !l.pinned ? ' sr' : '') + '">' + esc(why) + '</p>' + (l.lost ? '<p class="ci-warn">' + esc(t('cart.lost')) + '</p>' : '') +
        (many ? '<label class="ci-pick"><span class="sr">' + esc(t('cart.srcLabel', { x: name })) + '</span><select data-src="' + esc(p.id) + '" data-k="src:' + esc(p.id) + '"><option value="">' + esc(t('cart.srcAuto')) + '</option>' +
          l.cur.map(z => '<option value="' + esc(z.s.id) + '"' + (l.pinned && z.s.id === l.x.s.id ? ' selected' : '') + '>' + esc(N.rname(z.s.ret) + ' · ' + N.branch(z.s) + ' — ' + N.uzs(z.price)) + '</option>').join('') + '</select></label>' : '');
    } else src = '<p class="ci-na">' + esc(t('cart.unavailable')) + '</p><p class="ci-br">' + esc(t('cart.unavailD')) + '</p>';
    return '<li class="ci' + (hl ? ' hl' : '') + '" data-line="' + esc(p.id) + '">' +
      '<a class="ci-img bk-i" href="#p-' + esc(p.id) + '" tabindex="-1" aria-hidden="true">' + N.pic(p) + '</a>' +
      '<div class="ci-main">' + (hl ? '<span class="ci-new">' + esc(t('cart.justAdded')) + '</span>' : '') + '<a class="ci-name" href="#p-' + esc(p.id) + '">' + esc(N.cardName(p)) + '</a><span class="ci-meta">' + esc(N.pack(p)) + '</span>' + src + '</div>' +
      '<button type="button" class="ci-rm" data-rm-line="' + esc(p.id) + '" data-k="rm:' + esc(p.id) + '" aria-label="' + esc(t('cart.remove', { x: name })) + '" title="' + esc(t('bk.remove')) + '">' + BIN_SVG + '</button>' +
      '<div class="ci-foot"><span class="ci-qty" role="group" aria-label="' + esc(t('bk.qty', { p: name })) + '"><button type="button" data-dec-line="' + esc(p.id) + '" data-k="dec:' + esc(p.id) + '" aria-label="' + esc(t('bk.dec') + ': ' + name) + '"' + (it.q <= 1 ? ' disabled' : '') + '>−</button>' +
      '<output class="num" aria-live="polite">' + it.q + '</output><button type="button" data-inc-line="' + esc(p.id) + '" data-k="inc:' + esc(p.id) + '" aria-label="' + esc(t('bk.inc') + ': ' + name) + '"' + (it.q >= MAXQ ? ' disabled' : '') + '>+</button></span>' +
      '<span class="ci-sub"><span class="sr">' + esc(t('cart.subtotal')) + '</span><b class="num">' + (l.x ? N.fmt(l.x.price * it.q) : '—') + '</b>' + (l.x ? '<small class="num">' + (it.q > 1 ? it.q + ' × ' + N.fmt(l.x.price) : t('cur')) + '</small>' : '') + '</span></div></li>';
  }
  const syncLine = () => { const st = N.sync ? N.sync.state : 'local'; return '<span class="cart-sync ' + st + '" data-sync>' + esc(t({ on: 'sync.on', busy: 'sync.busy', err: 'sync.err' }[st] || 'sync.local')) + '</span>'; };
  function bodyHtml() {
    const b = N.basket(), items = N.basketItems(), sm = N.cartSummary(items);
    const head = '<div class="cart-h"><div class="cart-grab" aria-hidden="true"></div><div class="cart-ht"><h2 id="cartT" tabindex="-1">' + esc(t('cart.title')) + '</h2>' +
      '<p class="tiny muted">' + (items.length ? esc(t('cart.sub', { p: N.pl(sm.products, 'cart.wProd'), u: N.pl(sm.units, 'cart.wUnit') })) : esc(t('cart.empty'))) + '</p></div>' +
      '<button type="button" class="cart-x" data-cart-close data-k="close" aria-label="' + esc(t('cart.close')) + '">' + X_SVG + '</button></div>' +
      '<div class="cart-lists"><label class="sr" for="cartList">' + esc(t('cart.list')) + '</label><select id="cartList" data-k="list">' + S.baskets.map(x => '<option value="' + esc(x.id) + '"' + (x.id === b.id ? ' selected' : '') + '>' + esc(N.bname(x)) + ' (' + x.items.length + ')</option>').join('') + '</select>' +
      '<button type="button" class="btn sm ghost" id="cartNew" data-k="new">' + esc(t('cart.newList')) + '</button></div>';
    const undo = C.undo ? '<div class="cart-undo" role="status"><span>' + esc(C.undo.label) + '</span><button type="button" class="lnk" id="cartUndo" data-k="undo">' + esc(t('cart.undo')) + '</button></div>' : '';
    let main;
    if (!items.length) {
      main = '<div class="cart-empty">' + (N.basketArt ? N.basketArt() : CART_SVG) + '<h3>' + esc(t('cart.empty')) + '</h3><p class="small muted">' + esc(t('cart.emptyD', { b: N.bname(b) })) + '</p>' +
        '<div class="row" style="justify-content:center;gap:8px"><a class="btn sm pri" href="#products" data-k="browse">' + esc(t('cart.browse')) + '</a>' + (N.realExampleBasket && N.realExampleBasket().length ? '<button type="button" class="btn sm" id="cartExample" data-k="ex">' + esc(t('bk.loadReal')) + '</button>' : '') + '</div></div>';
    } else {
      const ordered = items.slice();
      main = '<ul class="cart-items" aria-label="' + esc(N.bname(b)) + '">' + ordered.map(lineHtml).join('') + '</ul>' +
        '<div class="cart-tools"><button type="button" class="lnk danger" id="cartClear" data-k="clear">' + esc(t('cart.clear')) + '</button>' + syncLine() + '</div>';
    }
    const fr = sm.oldest ? (N.date(sm.oldest) === N.date(sm.newest) ? N.date(sm.oldest) : N.date(sm.oldest) + ' – ' + N.date(sm.newest)) : '—';
    const foot = '<div class="cart-f' + (items.length ? ' nite' : '') + '">' + (items.length ? '<dl class="cart-sum">' +
      (sm.missing ? '<div class="warn"><dt>' + esc(t('cart.missing')) + '</dt><dd><b class="num">' + sm.missing + '</b> <span>' + esc(t('cart.missingNote')) + '</span></dd></div>' : '') +
      '<div class="tot"><dt>' + esc(t('cart.total')) + '</dt><dd class="num">' + (sm.priced ? N.fmt(sm.total) + ' <small>' + t('cur') + '</small>' : '—') + '</dd></div></dl>' +
      (sm.priced ? '<p class="cart-note">' + esc(sm.stores > 1 ? t('cart.totalMulti', { n: sm.stores, r: sm.rets.join(', ') }) : t('cart.totalOne', { r: sm.rets[0] || '' })) + (sm.demo ? ' ' + esc(t('cart.demoN', { n: sm.demo })) : '') + (S.opt.area ? ' ' + esc(t('cart.areaN', { d: N.dn(S.opt.area) })) : '') + ' ' + esc(t('cart.fresh') + ' ' + fr) + '.</p>' : '') : '') +
      '<div class="cart-acts">' + (items.length ? '<a class="btn lime" href="#basket" id="cartCompare" data-k="cmp">' + esc(t('cart.compare')) + '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>' : '') +
      '<button type="button" class="btn' + (items.length ? '' : ' ghost') + '" data-cart-close data-k="cont">' + esc(t('cart.continue')) + '</button></div></div>';
    return head + '<div class="cart-b" id="cartB">' + undo + main + '</div>' + foot;
  }

  /* ---------- render, open, close ---------- */
  function ensure() {
    if (root) return;
    root = document.createElement('div'); root.className = 'cart-root'; root.hidden = true;
    root.innerHTML = '<div class="cart-scrim" data-cart-close></div><aside class="cart" id="cart" role="dialog" aria-modal="true" aria-labelledby="cartT" tabindex="-1"></aside><div class="sr" id="cartLive" aria-live="polite"></div>';
    document.body.appendChild(root);
    panel = root.querySelector('.cart');
    wire();
  }
  let liveTimer = 0;
  function announce(msg) { ensure(); const l = document.getElementById('cartLive'); clearTimeout(liveTimer); l.textContent = ''; liveTimer = setTimeout(() => { l.textContent = msg; }, 60); }
  function render() {
    if (!panel) return;
    const ae = document.activeElement, key = ae && panel.contains(ae) ? ae.getAttribute('data-k') || (ae.id === 'cartT' ? 'title' : null) : null;
    const body = panel.querySelector('.cart-b'), top = body ? body.scrollTop : 0;
    panel.innerHTML = bodyHtml();
    const nb = panel.querySelector('.cart-b'); if (nb) nb.scrollTop = top;
    if (key) { const f = key === 'title' ? panel.querySelector('#cartT') : panel.querySelector('[data-k="' + CSS.escape(key) + '"]'); if (f && !f.disabled) f.focus({ preventScroll: true }); else panel.querySelector('#cartT').focus({ preventScroll: true }); }
  }
  C.render = render;
  C.open = function (o) {
    o = o || {};
    ensure();
    if (!C.isOpen) lastFocus = o.from && document.contains(o.from) ? o.from : document.activeElement;
    render();
    if (!C.isOpen) {
      C.isOpen = true; root.hidden = false; root.classList.toggle('sheet', phone());
      document.documentElement.classList.add('cart-open');
      void root.offsetWidth; root.classList.add('on');
      const btn = document.getElementById('cartBtn'); if (btn) btn.setAttribute('aria-expanded', 'true');
    }
    const hl = C.hl && panel.querySelector('[data-line="' + CSS.escape(C.hl) + '"]');
    if (hl) setTimeout(() => hl.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }), 120);
    setTimeout(() => { const h = panel.querySelector('#cartT'); if (h && C.isOpen && !panel.contains(document.activeElement)) h.focus({ preventScroll: true }); }, 40);
    setTimeout(() => { C.hl = null; const e = panel.querySelector('.ci.hl'); if (e) e.classList.remove('hl'); }, 2400);
  };
  C.close = function (o) {
    o = o || {};
    if (!C.isOpen) return;
    C.isOpen = false; root.classList.remove('on'); panel.style.transform = '';
    document.documentElement.classList.remove('cart-open');
    const btn = document.getElementById('cartBtn'); if (btn) btn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!C.isOpen) root.hidden = true; }, reduceMotion() ? 0 : 260);
    if (!o.noFocus) { const f = lastFocus && document.contains(lastFocus) && lastFocus.offsetParent !== null ? lastFocus : document.getElementById('cartBtn'); if (f && f.focus) f.focus({ preventScroll: true }); }
    lastFocus = null;
  };
  C.toggle = o => (C.isOpen ? C.close() : C.open(o));

  function wire() {
    root.addEventListener('click', e => {
      const tg = e.target;
      if (tg.closest('[data-cart-close]')) { e.preventDefault(); C.close(); return; }
      const inc = tg.closest('[data-inc-line]'); if (inc) { const it = N.basket().items.find(i => i.p === inc.dataset.incLine); if (it) N.setQty(it.p, it.q + 1); return; }
      const dec = tg.closest('[data-dec-line]'); if (dec) { const it = N.basket().items.find(i => i.p === dec.dataset.decLine); if (it) N.setQty(it.p, it.q - 1); return; }
      const rm = tg.closest('[data-rm-line]'); if (rm) {
        const li = rm.closest('.ci'), pid = rm.dataset.rmLine;
        const go = () => { N.removeItem(pid); const u = panel.querySelector('#cartUndo'); if (u) u.focus({ preventScroll: true }); };
        if (li && !reduceMotion()) { li.classList.add('out'); setTimeout(go, 180); } else go();
        return;
      }
      if (tg.closest('#cartUndo')) { N.undoRemove(); const h = panel.querySelector('#cartT'); if (h) h.focus({ preventScroll: true }); return; }
      if (tg.closest('#cartClear')) {
        const b = N.basket();
        N.confirm({ title: t('cart.clearT', { b: N.bname(b) }), body: t('cart.clearD', { n: b.items.length }), ok: t('cart.clear'), danger: true }).then(ok => {
          if (ok) N.clearBasket();
          setTimeout(() => { if (!C.isOpen) return; const f = panel.querySelector('#cartUndo') || panel.querySelector('#cartT'); if (f) f.focus({ preventScroll: true }); }, 0);
        });
        return;
      }
      if (tg.closest('#cartNew')) { N.nameDialog(t('dlg.newT'), t('bk.listN', { n: S.baskets.length + 1 }), name => { N.newList(name); setTimeout(() => { const s = panel.querySelector('#cartList'); if (s) s.focus(); }, 0); }); return; }
      if (tg.closest('#cartExample')) { const list = N.realExampleBasket(); const b = N.basket(); list.forEach(([p, q]) => { if (!b.items.some(i => i.p === p)) b.items.push({ p, q, at: Date.now() }); }); touch(b); N.basketChanged('cart'); return; }
      if (tg.closest('#cartCompare')) { e.preventDefault(); C.close({ noFocus: true }); if (onBasketPage()) { const el = document.getElementById('bcT'); if (el) el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' }); } else location.hash = 'basket'; return; }
      const a = tg.closest('a[href^="#"]'); if (a) C.close({ noFocus: true }); // a product link or "Browse products": go there with the cart closed
    });
    root.addEventListener('change', e => {
      if (e.target.id === 'cartList') N.setActiveList(e.target.value);
      else if (e.target.dataset.src != null) N.setItemStore(e.target.dataset.src, e.target.value);
    });
    // phones: drag the sheet down by its header to dismiss it
    let y0 = null, dy = 0;
    root.addEventListener('touchstart', e => { if (!root.classList.contains('sheet') || !e.target.closest('.cart-h')) return; y0 = e.touches[0].clientY; dy = 0; panel.style.transition = 'none'; }, { passive: true });
    root.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); panel.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    root.addEventListener('touchend', () => { if (y0 == null) return; y0 = null; panel.style.transition = ''; if (dy > 90) C.close(); else panel.style.transform = ''; });
  }
  // Escape closes the cart (a confirmation dialog opened from the cart closes first); Tab stays inside while it is open.
  window.addEventListener('keydown', e => {
    if (!C.isOpen) return;
    const m = document.getElementById('modal'); if (m && !m.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); C.close(); return; }
    if (e.key === '/') { e.stopPropagation(); return; } // the search shortcut would jump behind the open cart
    if (e.key === 'Tab') {
      const f = Array.from(panel.querySelectorAll('a[href]:not([tabindex="-1"]),button:not([disabled]),select,input')).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (!panel.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, true);
  window.addEventListener('hashchange', () => { if (C.isOpen) C.close({ noFocus: true }); });
  window.addEventListener('resize', () => { if (C.isOpen && root) root.classList.toggle('sheet', phone()); });

  /* ---------- "added" feedback: desktop flies the product to the cart icon; phones pulse the button ---------- */
  function target() {
    const b = document.getElementById('cartBtn');
    if (b && b.offsetParent !== null) return b;
    const tb = document.getElementById('bCount2'); return tb && tb.parentElement && tb.parentElement.offsetParent !== null ? tb.parentElement : null;
  }
  function confirmAnim(from, p, done) {
    const tgt = target();
    if (reduceMotion() || !from || !from.getBoundingClientRect || !document.contains(from) || !tgt) { done(); return; }
    const a = from.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > innerHeight) { done(); return; }
    if (phone()) { // a short check-mark pop on the button, the badge bumps, then the sheet slides up
      from.classList.remove('add-pop'); void from.offsetWidth; from.classList.add('add-pop');
      setTimeout(() => { from.classList.remove('add-pop'); done(); }, 380);
      return;
    }
    const b = tgt.getBoundingClientRect();
    const el = document.createElement('div'); el.className = 'cart-fly'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = N.icon ? N.icon(p, 40) : '';
    el.style.left = (a.left + a.width / 2 - 24) + 'px'; el.style.top = (a.top + a.height / 2 - 24) + 'px';
    document.body.appendChild(el);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    if (!el.animate) { el.remove(); done(); return; }
    const anim = el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx * 0.55 + 'px,' + (dy * 0.55 - 70) + 'px) scale(.8)', opacity: 1, offset: 0.55 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.28)', opacity: 0.3 }
    ], { duration: 520, easing: 'cubic-bezier(.45,0,.25,1)' });
    let fin = false; const end = () => { if (fin) return; fin = true; el.remove(); N.badge(true); done(); };
    anim.onfinish = end; setTimeout(end, 800);
  }

  /* ---------- header badge + button ---------- */
  N.badge = function (bump) {
    const n = N.basketItems().reduce((a, i) => a + i.q, 0);
    ['bCount', 'bCount2'].forEach(id => { const e = document.getElementById(id); if (e) { e.textContent = n; e.hidden = !n; if (bump) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } } });
    const btn = document.getElementById('cartBtn'); if (btn) btn.setAttribute('aria-label', n ? t('cart.open', { n }) : t('cart.openEmpty'));
  };
  document.addEventListener('click', e => { const b = e.target.closest('#cartBtn'); if (b) { e.preventDefault(); C.toggle({ from: b }); } });
  ensure();
})();
