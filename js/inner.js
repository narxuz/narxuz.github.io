/* NARX story pages: "About" and "For business". They use the same things as the shop window: the lit shelf, tags on strings, paper, the price line.
   Every number on them is counted from today's published prices. */
(function () {
  'use strict';
  const N = window.NARX, R = N.routes, esc = N.esc, t = N.t;
  const keys = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1));
  const ic = (d, w) => '<svg width="' + (w || 20) + '" height="' + (w || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  const ARROW = ic('M5 12h14M13 6l6 6-6 6', 26), TICK = ic('m4 12.5 5 5L20 6.5', 18);
  const priced = () => N.products.filter(p => p.real && N.stats(p.id).count).length;

  /* ---------- the same product in two pack sizes: the small pack costs less on the shelf, but more per kilo or litre ---------- */
  const bare = p => (p.nameRu || p.name).toLowerCase().replace(/,?\s*[\d.,]+\s*(?:мл|л|г|кг|шт\.?)$/, ''); // the name without the size at its end
  N.trapPairs = function () {
    const by = {}, out = [];
    N.products.forEach(p => {
      if (!p.real || p.perKg || !p.qty) return; const u = N.unitInfo(p); if (u.unknown) return;
      (N.stats(p.id).cur || []).forEach(x => { const k = [x.s.id, p.type, bare(p), u.label].join('|'); (by[k] = by[k] || []).push({ p, u, x, price: x.price, up: N.unitPrice(p, x.price) }); });
    });
    Object.values(by).forEach(l => l.forEach(a => l.forEach(b => { if (a.p.qty < b.p.qty && a.price < b.price && a.up > b.up * 1.1 && b.p.qty / a.p.qty < 8) out.push({ a, b, gap: Math.round((a.up / b.up - 1) * 100) }); })));
    const pic = z => (z.p.image && N.photoBox(z.p) && N.photoBox(z.p).bg !== 'c' ? 1 : 0), eat = z => (/^(juice|water|soft-drinks|tea|coffee|dairy|sweets|canned|sauces|pasta|grains|snacks|biscuits)$/.test(z.p.cat) ? 1 : 0);
    const seen = new Set();
    return out.sort((x, y) => pic(y.a) + pic(y.b) - pic(x.a) - pic(x.b) || eat(y.a) - eat(x.a) || y.gap - x.gap || (x.a.p.id < y.a.p.id ? -1 : 1)).filter(q => { const k = q.a.p.type; if (seen.has(k)) return false; seen.add(k); return true; });
  };
  const UW = l => (l === t('u.kg') ? 'kg' : l === t('u.L') ? 'l' : 'pc');
  function trap(i) {
    const L = N.trapPairs().slice(0, 4), q = L.length && L[i % L.length]; if (!q) return ''; const { a, b } = q, k = Math.max(.58, Math.min(.88, Math.cbrt(a.p.qty / b.p.qty))), uw = t('ab2.' + UW(a.u.label)), per = t('ab2.per', { u: t('kl.' + UW(a.u.label)) });
    const good = (z, h) => '<a class="tp-g" style="--h:' + h.toFixed(3) + '" href="#p-' + esc(z.p.id) + '" aria-label="' + esc(N.cardName(z.p) + ', ' + N.pack(z.p)) + '">' + N.pic(z.p, { w: 640 }) + '</a>';
    return '<figure class="trap" data-nosnow><div class="vit-room tp-room">' + (N.LAMP || '') + '<div class="tp-gs">' + good(a, k) + good(b, 1) + '</div></div><div class="vit-ledge" aria-hidden="true"></div><div class="tp-in">' +
      '<p class="tp-n"><b>' + esc(N.cardName(b.p)) + '</b>' + N.rmark(b.x.s.ret) + '</p>' +
      '<table><thead><tr><th scope="col"><span class="sr">' + t('c.product') + '</span></th><th scope="col">' + esc(N.pack(a.p)) + '</th><th scope="col">' + esc(N.pack(b.p)) + '</th></tr></thead><tbody>' +
      '<tr><th scope="row">' + t('ab2.shelf') + '</th><td><b class="num">' + N.fmt(a.price) + '</b></td><td><b class="num">' + N.fmt(b.price) + '</b></td></tr>' +
      '<tr><th scope="row">' + esc(per) + '</th><td><b class="num">' + N.fmt(a.up) + '</b></td><td class="low"><b class="num">' + N.fmt(b.up) + '</b></td></tr></tbody></table>' +
      '<figcaption>' + t('ab2.trap', { u: uw, g: q.gap }) + '</figcaption>' + (L.length > 1 ? '<button type="button" class="tp-next" data-trap="' + ((i + 1) % L.length) + '">' + t('ab2.next') + '</button>' : '') + '</div></figure>';
  }

  /* ---------- About ---------- */
  R.about = function (param) {
    const B = window.NARX_BRAND, same = N.products.filter(p => p.real && (N.stats(p.id).chains || []).length > 1).length, gap = N.usualGap ? N.usualGap() : null, w = n => N.pl(n, 'w.product');
    const ask = [['#products', t('ab2.a1', { n: w(priced()) })], ['#where', t('ab2.a2', { n: w(same) })], ['#basket', t('ab2.a3')], ['#insights', gap == null ? '' : t('ab2.a4', { p: gap })], ['', t('ab2.a5')]];
    const row = (k, i) => { const [h, a] = ask[i], in_ = '<b>' + esc(t(k)) + '</b><span>' + esc(a) + '</span>'; return '<li>' + (h ? '<a href="' + h + '">' + in_ + ARROW + '</a>' : '<div>' + in_ + '</div>') + '</li>'; };
    N.view(`<section class="nite ab-hero"><div class="wrap ab-hg"><div>${N.crumbs([['', t('nav.about')]])}<h1>${t('ab.h1')}</h1><p class="ab-lead">${t('ab.lead')}</p>
<div class="row ab-ha"><a class="btn lime" href="#products">${t('ab2.start')}</a><a class="btn" href="#methodology">${t('ab.dataMore')}</a></div></div>
<div class="ab-tw" aria-hidden="true"><div class="ab-tag"><i class="ab-str"></i><b>narx</b><span>${t('ab2.tag')}</span><em>${t('ab2.strip')}</em></div></div></div></section>
<section class="band ab-prob" aria-labelledby="abP"><div class="wrap ab-pg"><div class="ab-pl"><h2 id="abP">${t('ab.probT')}</h2><ul>${keys('ab.p', 5).map(k => '<li><h3 class="fxh">' + esc(t(k)) + '</h3><p>' + esc(t(k + 'd')) + '</p></li>').join('')}</ul></div><div class="ab-pr" id="abTrap">${trap(0)}</div></div></section>
<section class="ab-ask" aria-labelledby="abQ"><div class="wrap"><h2 id="abQ">${t('ab.qT')}</h2><ul>${keys('ab.q', 5).map(row).join('')}</ul></div></section>
<section class="band" aria-labelledby="abW"><div class="wrap"><h2 id="abW">${t('ab.whoT')}</h2><ul class="ab-who">${keys('ab.w', 5).map(k => '<li><h3>' + esc(t(k)) + '</h3><p>' + esc(t(k + 'd')) + '</p></li>').join('')}</ul></div></section>
<section class="nite ab-data" id="data" aria-labelledby="abD"><div class="wrap"><div class="ab-dh"><h2 id="abD">${t('ab.dataT')}</h2><a class="btn" href="#methodology">${t('ab.dataMore')}</a></div><div class="ab-wire">${keys('ab.d', 3).map(k => '<article data-nosnow><h3>' + esc(t(k)) + '</h3><p>' + esc(t(k + 'd')) + '</p></article>').join('')}</div></div></section>
<section class="band" aria-labelledby="abT"><div class="wrap ab-tg"><div class="ab-tl"><h2 id="abT">${t('ab.trustT')}</h2><p class="muted">${t('ab2.trust')}</p><a class="btn pri" href="#feedback">${t('ab2.report')}</a></div>
<div class="rcp ab-rules" data-nosnow style="--c:#0F3D2E"><div class="ab-rh">${B.horizontal({ fg: '#16211B', cutColor: '#FEFEFB', word: '#16211B' })}</div><ol>${keys('ab.t', 10).map(k => '<li>' + TICK + '<span>' + esc(t(k)) + '</span></li>').join('')}</ol></div></div></section>
<section class="band ab-way" aria-labelledby="abR"><div class="wrap"><h2 id="abR">${t('ab.rmT')}</h2><ol class="ab-road">${keys('ab.r', 4).map((k, i) => '<li' + (i ? '' : ' class="now"') + '><small>' + t(i ? 'ab.next' : 'ab.now') + '</small><h3 class="fxh">' + esc(t(k)) + '</h3><p>' + esc(t(k + 'd')) + '</p></li>').join('')}</ol>
<div class="ab-bm"><div><h2 id="abB">${t('ab.bmT')}</h2><p class="muted">${t('ab.bmD')}</p></div><div><p class="ab-pn">${t('bz.planned')}</p><ul>${keys('ab.b', 4).map(k => '<li>' + esc(t(k)) + '</li>').join('')}</ul></div></div></div></section>
<section class="band ab-brand" id="brand" aria-labelledby="abBr"><div class="wrap"><div class="sh"><h2 id="abBr">${t('ab.brandT')}</h2><p>${t('ab.brandD')}</p></div>
<div class="ab-bt"><figure style="background:#F7F5EF;color:#0F3D2E">${B.horizontal({})}<figcaption>${t('ab.brand1')}</figcaption></figure><figure style="background:#0F3D2E;color:#AFC4B7">${B.horizontal({ fg: '#F7F5EF', cutColor: '#0F3D2E', word: '#F7F5EF' })}<figcaption>${t('ab.brand2')}</figcaption></figure>
<figure style="background:#fff;color:#191C1A">${B.horizontal({ fg: '#191C1A', accent: '#191C1A', cutColor: '#fff', word: '#191C1A' })}<figcaption>${t('ab.brand3')}</figcaption></figure><figure style="background:#EFECE3;color:#191C1A"><span class="ab-ic">${[32, 56, 96].map(s => B.appIcon({}).replace('<svg', '<svg width="' + s + '" height="' + s + '"')).join('')}</span><figcaption>${t('ab.brand4')}</figcaption></figure></div>
<div class="ab-end"><div><h2 id="abC">${t('ab.contactT')}</h2><p class="muted">${t('ab.contactD')}</p></div><div class="row"><a class="btn pri" href="#contact">${t('nav.contact')}</a><a class="btn" href="#faq">${t('nav.faq')}</a></div></div></div></section>`);
    const box = document.getElementById('abTrap');
    box.addEventListener('click', e => { const b = e.target.closest('[data-trap]'); if (!b) return; box.innerHTML = trap(+b.dataset.trap); const n = box.querySelector('[data-trap]'); if (n) n.focus({ preventScroll: true }); });
    if (param) { const el = document.getElementById(param); if (el) el.scrollIntoView(); }
  };

  /* ---------- For business: a shop owner moves a price along the line and sees where it stands among the chains ---------- */
  const uz = n => N.t('cur') && N.fmt(n), nm = c => esc(N.rname(c.s.ret));
  function goods() { return (N.windowGoods ? N.windowGoods() : []).filter(x => x.st.chains.length > 2).slice(0, 4); }
  // a round step and a scale a little wider than the chains' own prices
  function scale(st) { const lo = st.min, hi = st.chains[st.chains.length - 1].price, step = [10, 50, 100, 500, 1000].find(s => (hi - lo) / s < 260) || 5000, pad = Math.max(step * 4, (hi - lo) * .2); return { lo: Math.floor((lo - pad) / step) * step, hi: Math.ceil((hi + pad) / step) * step, step }; }
  function place(st, v) {
    const c = st.chains, a = c[0], z = c[c.length - 1], d = uz(Math.abs(v - a.price)), eq = c.find(x => x.price === v), bd = '<b class="num">' + d + '</b>';
    if (eq) return eq.price === a.price ? t('bz3.sameLow', { a: nm(eq) }) : t('bz3.same', { a: nm(eq), d: bd });
    if (v < a.price) return t('bz3.low', { a: nm(a), d: bd });
    if (v > z.price) return t('bz3.high', { a: nm(a), d: bd });
    const i = c.findIndex(x => x.price > v); return t('bz3.mid', { a: nm(c[i - 1]), b: nm(c[i]), d: bd });
  }
  const mine = (st, v) => ({ chains: st.chains.concat([{ key: 'you', label: t('bz3.you'), col: '#fff', price: v, s: st.chains[0].s, o: {} }]).sort((a, b) => a.price - b.price || (a.key ? 1 : -1)) });
  const TRY = { i: 0 };
  function tryHtml(L) {
    if (!L.length) return ''; const day = new Date(Math.max.apply(null, N.obs.filter(o => o.real).map(o => o.t || 0)));
    return '<div class="bz-try" data-nosnow><div class="bz-th"><h2>' + t('bz3.try') + '</h2><div class="bz-pk" role="group" aria-label="' + esc(t('bz3.pick')) + '">' + L.map((x, i) => '<button type="button" data-try="' + i + '" aria-pressed="' + (i === TRY.i) + '" aria-label="' + esc(N.cardName(x.p) + ', ' + N.pack(x.p)) + '">' + N.pic(x.p) + '</button>').join('') + '</div></div>' +
      '<div class="bz-tb"><div class="bz-w"><div class="vit-room">' + (N.LAMP || '') + '<div class="bz-g" id="bzG"></div></div><div class="vit-ledge" aria-hidden="true"></div></div>' +
      '<div class="bz-r"><p class="bz-n"><b id="bzN"></b> <span id="bzQ"></span></p><div class="bz-lw" id="bzW"><div id="bzL"></div><input type="range" id="bzV" aria-label="' + esc(t('bz3.price')) + '"></div><p class="bz-say" id="bzS"></p><p class="bz-hint">' + t('bz3.hint') + '</p></div></div>' +
      '<p class="bz-note">' + t('bz3.note', { d: day.getDate() + ' ' + N.mon(day.getMonth()) }) + '</p></div>';
  }
  function mountTry(L) {
    const g = id => document.getElementById(id), inp = g('bzV'); if (!inp) return; let line = null, x = null, sc = null;
    const say = v => { g('bzS').innerHTML = place(x.st, v); inp.setAttribute('aria-valuetext', uz(v) + ' ' + t('cur') + '. ' + g('bzS').textContent); };
    // the handle of the slider is the shop's dot on the line: both use one scale
    const TH = 28, onplan = G => { const a = G.X(sc.lo), b = G.X(sc.hi), w = g('bzW').style; w.setProperty('--x', (a - TH / 2).toFixed(1) + 'px'); w.setProperty('--w', (b - a + TH).toFixed(1) + 'px'); w.setProperty('--y', G.y0 + 'px'); };
    const near = v => { const c = x.st.chains.find(q => Math.abs(q.price - v) < sc.step * .75); return c ? c.price : v; }; // a price right beside a chain's price is that price
    function pick(i) {
      TRY.i = i; x = L[i]; sc = scale(x.st); const c = x.st.chains, v0 = Math.round((c[0].price + c[1].price) / 2 / sc.step) * sc.step;
      g('bzG').innerHTML = N.pic(x.p, { w: 640, eager: true }); g('bzN').textContent = N.cardName(x.p); g('bzQ').textContent = N.pack(x.p);
      Object.assign(inp, { min: sc.lo, max: sc.hi, step: sc.step }); inp.value = v0;
      if (!line) { g('bzL').innerHTML = N.plHtml(mine(x.st, v0)); line = N.mountPL(g('bzL').firstElementChild, mine(x.st, v0), { span: [sc.lo, sc.hi], onplan }); } else line.set(mine(x.st, v0), { span: [sc.lo, sc.hi] });
      say(v0);
    }
    document.querySelector('.bz-pk').addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (!b || +b.dataset.try === TRY.i) return; document.querySelectorAll('.bz-pk button').forEach(q => q.setAttribute('aria-pressed', String(q === b))); pick(+b.dataset.try); });
    inp.addEventListener('input', () => { const v = near(+inp.value); line.set(mine(x.st, v), { direct: 'you' }); say(v); });
    pick(Math.min(TRY.i, L.length - 1));
  }
  R.business = function (param) {
    if ((param === 'join' || param === 'dashboard') && !N.team()) return N.view(`<div class="wrap page-head">${N.crumbs([['#business', t('nav.business')], ['', t('bz.soonT')]])}<h1>${t('bz.soonT')}</h1><p class="lst-sub">${t('bz.soonD')}</p><p class="row" style="gap:8px;margin:24px 0 72px"><a class="btn pri" href="#feedback">${t('bz.contactCta')}</a><a class="btn" href="#business">${t('nav.business')}</a></p></div>`);
    if (param === 'join') return R.bizJoin();
    if (param === 'dashboard') return R.bizDash();
    const cur = N.obs.filter(o => o.real && N.obsFresh(o) !== 'outdated'), day = new Date(Math.max.apply(null, cur.map(o => o.t || 0).concat([0])) || N.TODAY), L = goods();
    const facts = [[N.fmt(new Set(cur.map(o => o.p)).size), t('bz2.prods')], [String(new Set(cur.map(o => /^korzinka/.test(o.r) ? 'korzinka' : o.r)).size), t('bz2.chains')], [String(day.getDate()), t('bz2.when')]];
    const side = (h, d, l) => '<div><h2>' + t(h) + '</h2><p class="muted">' + t(d) + '</p><ul>' + l.map(k => '<li>' + TICK + '<span>' + t(k) + '</span></li>').join('') + '</ul></div>';
    N.view(`<section class="nite bz-hero"><div class="wrap">${N.crumbs([['', t('nav.business')]])}<div class="bz-hg"><div><h1>${t('bz.h')}</h1><p class="ab-lead">${t('bz.hsub')}</p>
<div class="row ab-ha">${N.team() ? `<a class="btn lime" href="#business-join">${t('bz.register')}</a><a class="btn" href="#business-dashboard">${t('bz.openDash')}</a>` : `<a class="btn lime" href="#feedback">${t('bz.contactCta')}</a><a class="btn" href="#methodology">${t('ab.dataMore')}</a>`}</div></div>
<div class="bz-now"><p class="bz-nt">${t('bz3.now')}</p><dl>${facts.map(([v, k]) => '<div><dd class="num">' + v + '</dd><dt>' + esc(k) + '</dt></div>').join('')}</dl></div></div>${tryHtml(L)}</div></section>
<section class="band"><div class="wrap bz-two">${side('bz.smallT', 'bz.smallD', ['bz.s1', 'bz.s2', 'bz.s3', 'bz.s4'])}${side('bz.bigT', 'bz.bigD', ['bz.b1', 'bz.b2', 'bz.b3', 'bz.b4'])}</div></section>
<section class="band bz-how" aria-labelledby="bzH"><div class="wrap"><h2 id="bzH">${t(N.team() ? 'bz.howT' : 'bz.howSoonT')}</h2><ol>${[1, 2, 3].map(i => '<li><b class="num">' + i + '</b><h3 class="fxh">' + esc(t('bz.h' + i).replace(/^\d\s*·\s*/, '')) + '</h3><p>' + t('bz.h' + i + 'd') + '</p></li>').join('')}</ol></div></section>
<section class="band bz-plan"><div class="wrap bz-pg"><div><h2>${t('bz.premT')}</h2><p class="muted">${t(N.team() ? 'bz.premNote' : 'bz.premNote2')}</p><ul>${[1, 2, 3, 4, 5].map(i => '<li><h3>' + t('bz.p' + i) + '</h3><p>' + t('bz.p' + i + 'd') + '</p></li>').join('')}</ul></div>
<div class="rcp ab-rules" data-nosnow style="--c:#0F3D2E"><h2 class="bz-rt">${t('bz.rulesT')}</h2><ol>${['bz.r1', 'bz.r2', 'bz.r3', 'bz.r4'].map(k => '<li>' + TICK + '<span>' + t(k) + '</span></li>').join('')}</ol></div></div></section>
<section class="bz-end"><div class="wrap"><div class="nite bz-ec" data-nosnow><div><h2>${t(N.team() ? 'bz.already' : 'bz.soonT')}</h2><p>${t(N.team() ? 'bz.alreadyD' : 'bz.soonD')}</p><p class="bz-en">${t('bz2.notifyD')}</p></div><div class="row">${N.team() ? `<a class="btn lime" href="#business-dashboard">${t('bz.openShort')}</a>` : `<a class="btn lime" href="#feedback">${t('bz.contactCta')}</a>`}<a class="btn" href="#contact">${t('bz2.write')}</a></div></div></div></section>`);
    mountTry(L);
  };
})();
