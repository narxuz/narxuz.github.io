/* NARX two receipts: the same goods added up in two chains, side by side. Every product both chains sell is counted; the paper lists a few of them
   (picked by a fixed shuffle across kinds, never by price) and the totals are always for all of them. */
(function () {
  'use strict';
  const N = window.NARX, esc = N.esc, t = N.t;
  const ORDER = ['korzinka', 'makro', 'baraka', 'magnit'], RC = N.own('receipts', { pair: null, from: 0, printed: false }), LINES = 6;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* every pair of chains with its common goods and their prices, the pair with the most goods first */
  N.chainPairs = function (least) {
    const m = {};
    N.products.forEach(p => {
      if (!p.real) return; const c = N.stats(p.id).chains; if (!c || c.length < 2) return; const by = {}; c.forEach(x => { by[x.s.r] = x.price; });
      const ids = ORDER.filter(r => by[r] != null); for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const k = ids[i] + '~' + ids[j]; (m[k] = m[k] || { k, a: ids[i], b: ids[j], rows: [] }).rows.push({ p, a: by[ids[i]], b: by[ids[j]] }); }
    });
    return Object.values(m).filter(x => x.rows.length >= (least || 1)).sort((x, y) => y.rows.length - x.rows.length);
  };
  // a fixed order that has nothing to do with prices: one product of every kind, then the next of every kind, and so on
  function mixed(rows) {
    const kinds = {}; rows.slice().sort((x, y) => hash(x.p.id) - hash(y.p.id)).forEach(r => { (kinds[r.p.type] = kinds[r.p.type] || []).push(r); });
    const q = Object.keys(kinds).sort((x, y) => hash(x) - hash(y)).map(k => kinds[k]), out = []; for (let i = 0; out.length < rows.length; i++) q.forEach(l => { if (l[i]) out.push(l[i]); });
    return out;
  }
  const name = r => N.rname(N.R[r]), dot = r => '<span class="rm" style="--c:' + N.rcol(r) + '">' + esc(name(r)) + '</span>';
  const today = () => { const m = N.obs.reduce((a, o) => (o.real && o.t > a ? o.t : a), 0), d = new Date(m); return d.getDate() + ' ' + N.mon(d.getMonth()) + ' ' + d.getFullYear(); };

  function papers(x) {
    const all = mixed(x.rows), n = all.length, some = Array.from({ length: Math.min(LINES, n) }, (_, i) => all[(RC.from + i) % n]), rest = n - some.length;
    const sum = (l, k) => l.reduce((s, r) => s + r[k], 0), A = sum(all, 'a'), B = sum(all, 'b'), ra = sum(all.filter(r => !some.includes(r)), 'a'), rb = sum(all.filter(r => !some.includes(r)), 'b');
    const link = r => '<a href="#p-' + esc(r.p.id) + '">' + esc(N.cardName(r.p)) + '</a><small>' + esc(N.pack(r.p)) + '</small>';
    const paper = (k, id, total, other, rs) => '<article class="rcp' + (total < other ? ' win' : '') + '" style="--c:' + N.rcol(id) + '"><header><h3>' + esc(name(id)) + '</h3><span>' + esc(today()) + '</span></header><ul>' +
      some.map(r => '<li' + (r[k] < r[k === 'a' ? 'b' : 'a'] ? ' class="low"' : '') + '><span class="rcp-p">' + link(r) + '</span><b class="num">' + N.fmt(r[k]) + '</b></li>').join('') + '</ul>' +
      (rest ? '<p class="rcp-m"><span>' + t('rc.more', { n: N.pl(rest, 'w.product') }) + '</span><b class="num">' + N.fmt(rs) + '</b></p>' : '') +
      '<p class="rcp-t"><span>' + t('rc.total', { n: N.pl(n, 'w.product') }) + '</span><b class="num">' + N.fmt(total) + '</b></p><p class="rcp-f">' + t('rc.calc') + '</p></article>';
    // on a phone both chains share one paper
    const one = '<table class="rcp rcp-1"><thead><tr><th scope="col"><span class="sr">' + t('c.product') + '</span></th><th scope="col">' + dot(x.a) + '</th><th scope="col">' + dot(x.b) + '</th></tr></thead><tbody>' +
      some.map(r => '<tr><td class="rcp-p">' + link(r) + '</td><td' + (r.a < r.b ? ' class="low"' : '') + '><b class="num">' + N.fmt(r.a) + '</b></td><td' + (r.b < r.a ? ' class="low"' : '') + '><b class="num">' + N.fmt(r.b) + '</b></td></tr>').join('') +
      (rest ? '<tr class="rcp-m"><td>' + t('rc.more', { n: N.pl(rest, 'w.product') }) + '</td><td><b class="num">' + N.fmt(ra) + '</b></td><td><b class="num">' + N.fmt(rb) + '</b></td></tr>' : '') +
      '</tbody><tfoot><tr><td colspan="3" class="rcp-s"><span>' + t('rc.total', { n: N.pl(n, 'w.product') }) + '</span><div>' + [[x.a, A, B], [x.b, B, A]].map(q => '<p' + (q[1] < q[2] ? ' class="low"' : '') + '>' + dot(q[0]) + '<b class="num">' + N.fmt(q[1]) + '</b></p>').join('') + '</div></td></tr><tr><td colspan="3" class="rcp-f">' + t('rc.calc') + ', ' + esc(today()) + '</td></tr></tfoot></table>';
    return '<div class="rc-two">' + paper('a', x.a, A, B, ra) + paper('b', x.b, B, A, rb) + '</div>' + one;
  }
  function verdict(x) {
    const A = x.rows.reduce((s, r) => s + r.a, 0), B = x.rows.reduce((s, r) => s + r.b, 0), low = A <= B ? 'a' : 'b', wins = x.rows.filter(r => r[low] < r[low === 'a' ? 'b' : 'a']).length, n = N.pl(x.rows.length, 'w.product');
    return '<p class="rc-d"><b class="num">' + N.fmt(Math.abs(A - B)) + '</b> <span>' + t('rc.diff', { n }) + '</span></p><p class="rc-w">' + t('rc.wins', { a: esc(name(x[low])), x: N.fmt(wins), n: N.fmt(x.rows.length) }) + '</p>';
  }

  N.receiptsHtml = function () {
    const P = N.chainPairs(5); if (!P.length) return ''; const x = P.find(q => q.k === RC.pair) || P[0]; RC.pair = x.k;
    return '<section class="band rcband" id="same" aria-labelledby="rcT"><div class="wrap rc"><div class="rc-l"><h2 id="rcT">' + t('rc.title') + '</h2><p class="muted lead">' + t('rc.sub') + '</p>' +
      '<div class="rc-ch" role="group" aria-label="' + esc(t('rc.pick')) + '">' + P.map(q => '<button type="button" data-rc="' + q.k + '" aria-pressed="' + (q.k === x.k) + '">' + dot(q.a) + dot(q.b) + '<small class="num">' + q.rows.length + '</small></button>').join('') + '</div>' +
      '<div id="rcV">' + verdict(x) + '</div><div class="row rc-a"><a class="btn pri" id="rcAll" href="#where-' + x.k + '">' + t('rc.all', { n: x.rows.length }) + '</a><button type="button" class="btn" id="rcNext">' + t('rc.other') + '</button></div>' +
      '<p class="tiny muted rc-n">' + t('mx.note') + '</p></div><div class="rc-r" id="rcBox" data-nosnow>' + papers(x) + '</div></div></section>';
  };
  N.mountReceipts = function () {
    const box = document.getElementById('rcBox'); if (!box) return; const sec = document.getElementById('same'), P = N.chainPairs(5), cur = () => P.find(q => q.k === RC.pair) || P[0];
    const print = () => { box.classList.remove('print'); void box.offsetWidth; box.classList.add('print'); RC.printed = true; };
    // a long name goes on in the small line, so nothing is cut
    const names = () => box.querySelectorAll('.rcp-p').forEach(c => { const a = c.querySelector('a'); N.fitName(a, c.querySelector('small'), N.P[a.getAttribute('href').slice(3)], true); });
    const draw = words => { const x = cur(); box.innerHTML = papers(x); names(); if (words) document.getElementById('rcV').innerHTML = verdict(x); const a = document.getElementById('rcAll'); a.href = '#where-' + x.k; a.textContent = t('rc.all', { n: x.rows.length }); const nx = document.getElementById('rcNext'); nx.hidden = x.rows.length <= LINES; print(); };
    sec.querySelector('.rc-ch').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.rc === RC.pair) return; RC.pair = b.dataset.rc; RC.from = 0; sec.querySelectorAll('.rc-ch button').forEach(q => q.setAttribute('aria-pressed', String(q === b))); draw(true); });
    document.getElementById('rcNext').addEventListener('click', () => { RC.from = (RC.from + LINES) % cur().rows.length; draw(); });
    names(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (box.isConnected) names(); });
    let w0 = box.clientWidth; if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (!box.isConnected) { ro.disconnect(); return; } if (Math.abs(box.clientWidth - w0) < 1) return; w0 = box.clientWidth; names(); }); ro.observe(box); }
    // the receipts are printed once, when they first come into view; on a page that was loaded again they are there already
    if (RC.printed && window.NARX_FIRST && window.NARX_FIRST.kept) return; RC.printed = false;
    if (window.IntersectionObserver && !document.hidden) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); if (box.getBoundingClientRect().top > 80) print(); } }, { threshold: .12 }); io.observe(box); }
  };
})();
