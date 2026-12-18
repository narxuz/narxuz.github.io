/* NARX consumer pages: home, compare, categories, product, stores, basket. Every string goes through N.t(). */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, t = N.t, esc = N.esc;
  const R = N.routes = N.routes || {};
  N.q = ''; try { N.q = sessionStorage.getItem('narx.q') || ''; } catch (e) { }
  N.setQ = q => { N.q = q; try { sessionStorage.setItem('narx.q', q); } catch (e) { } };
  const app = () => document.getElementById('app');
  N.view = function (html, keep) { N.clearCharts(); app().innerHTML = html; if (!keep) window.scrollTo(0, 0); };
  const SEARCH_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  const DISTRICTS = window.NARX_DATA.DISTRICTS;
  const distOpts = sel => '<option value="">' + t('hdr.allCity') + '</option>' + DISTRICTS.map(x => '<option value="' + esc(x) + '"' + (x === sel ? ' selected' : '') + '>' + esc(N.dn(x)) + '</option>').join('');

  /* ---------- search box with suggestions ---------- */
  N.searchBoxHtml = function (id, value, big) {
    return '<form class="sbox' + (big ? ' big' : '') + '" role="search"><label class="sr" for="' + id + '">' + t('search.label') + '</label>' + SEARCH_SVG +
      '<input id="' + id + '" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="' + id + '-l" aria-autocomplete="list" placeholder="' + esc(t('search.ph')) + '" value="' + esc(value || '') + '">' +
      '<button class="btn ' + (big ? 'lime' : 'pri') + '" type="submit">' + t('search.btn') + '</button><div class="sugg" id="' + id + '-l" role="listbox" hidden></div></form>';
  };
  N.bindSearch = function (input, opts) {
    opts = opts || {};
    const list = opts.list || document.getElementById(input.id + '-l');
    let items = [], sel = -1;
    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); sel = -1; };
    const opt = (i, inner) => '<div class="opt" role="option" aria-selected="false" id="' + input.id + '-o' + i + '" data-i="' + i + '">' + inner + '</div>';
    const render = () => {
      const q = input.value.trim(); let h = ''; items = [];
      if (!q) {
        if (opts.pickOnly) { close(); return; }
        const rec = S.history.slice(0, 5);
        if (rec.length) { h += '<div class="h">' + t('c.recent') + '</div>'; rec.forEach(r => { items.push({ q: r }); h += opt(items.length - 1, '<span class="t">' + esc(r) + '</span>'); }); }
        h += '<div class="h">' + t('c.popular') + '</div>';
        N.popular().forEach(r => { items.push({ q: r }); h += opt(items.length - 1, '<span class="t">' + esc(r) + '</span>'); });
      } else {
        const seen = new Set(), ps = N.search(q, 20).filter(p => { const k = N.pname(p).toLowerCase() + '|' + N.pack(p); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 7);
        const cs = opts.pickOnly ? [] : N.searchCats(q).slice(0, 2);
        ps.forEach(p => {
          const st = N.stats(p.id); items.push({ p });
          h += opt(items.length - 1, N.icon(p, 42) + '<div><div class="t">' + esc(N.pname(p)) + '</div><div class="m">' + esc(N.brand(p) + ' · ' + N.pack(p) + ' · ' + N.cname(p.cat)) + '</div></div>' +
            '<div class="pr">' + (st.count ? '<span class="tiny muted">' + (p.real ? esc(N.rname(st.best.s.ret)) : t('search.from')) + '</span><br>' + N.uzs(st.min) : '<span class="tiny muted">' + t('search.noPrice') + '</span>') + '</div>' +
            (opts.pickOnly ? '' : '<button type="button" class="opt-add" tabindex="-1" data-sadd="' + (items.length - 1) + '" aria-label="' + esc(t('c.add') + ': ' + N.pname(p)) + '" title="' + esc(t('c.add')) + '">+</button>'));
        });
        cs.forEach(c => { items.push({ c }); h += opt(items.length - 1, '<span class="pimg" style="width:42px;height:42px">' + SEARCH_SVG + '</span><div><div class="t">' + esc(N.cname(c.id)) + '</div><div class="m">' + esc(t('search.cat', { c: N.cname(c.parent) })) + '</div></div>'); });
        const dym = !items.length && N.didYouMean(q);
        if (!items.length) h = '<div class="h">' + t('c.noResults') + (dym ? ' — ' + t('search.try', { q: esc(dym) }) : '') + '</div>';
        else if (!opts.pickOnly) h += '<div class="h" style="padding-bottom:8px">' + t('search.enter', { q: esc(q) }) + (ps.length ? '<br><span style="font-weight:600">' + t('cart.shiftHint') + '</span>' : '') + '</div>';
      }
      list.innerHTML = h; list.hidden = false; input.setAttribute('aria-expanded', 'true'); sel = -1;
    };
    const choose = i => {
      const it = items[i]; if (!it) return;
      close();
      if (it.p) { if (opts.onPick) { opts.onPick(it.p); input.value = ''; } else { N.remember(input.value || N.pname(it.p)); location.hash = 'p-' + it.p.id; } }
      else if (it.c) location.hash = 'cat-' + it.c.id;
      else { input.value = it.q; submit(); }
    };
    const submit = () => {
      const q = input.value.trim(); close();
      if (opts.pickOnly) { const r = N.search(q, 1); if (r[0] && opts.onPick) { opts.onPick(r[0]); input.value = ''; } return; }
      N.remember(q); N.setQ(q);
      if (location.hash === '#compare') N.routes.compare(); else location.hash = 'compare';
    };
    input.addEventListener('input', render); input.addEventListener('focus', render);
    input.addEventListener('keydown', e => {
      if (list.hidden && e.key === 'ArrowDown') render();
      const o2 = list.querySelectorAll('.opt');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!o2.length) return;
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + o2.length) % o2.length;
        o2.forEach((o, i) => o.setAttribute('aria-selected', i === sel ? 'true' : 'false'));
        input.setAttribute('aria-activedescendant', o2[sel].id); o2[sel].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const hi = sel >= 0 ? items[+o2[sel].dataset.i] : null;
        if (e.shiftKey && hi && hi.p && !opts.pickOnly) { N.addToBasket(hi.p.id, 1, { from: input }); return; }
        if (sel >= 0) choose(+o2[sel].dataset.i); else submit();
      }
      else if (e.key === 'Escape') close();
    });
    list.addEventListener('mousedown', e => {
      const ad = e.target.closest('[data-sadd]'); if (ad) { e.preventDefault(); const it = items[+ad.dataset.sadd]; if (it && it.p) { close(); N.addToBasket(it.p.id, 1, { from: ad.closest('.opt') ? input : ad }); } return; }
      const o = e.target.closest('.opt'); if (o) { e.preventDefault(); choose(+o.dataset.i); }
    });
    input.addEventListener('blur', () => setTimeout(close, 140));
    const form = input.closest('form'); if (form) form.addEventListener('submit', e => { e.preventDefault(); submit(); });
  };

  /* ---------- HOME ---------- */
  function heroLadder() {
    const real = N.realLadder && N.realLadder(); if (real) return real;
    const rows = [];
    ['rice-devzira-1kg', 'rice-devzira-800g', 'rice-devzira-loose'].forEach(pid => N.stats(pid).cur.forEach(o => rows.push(o)));
    rows.sort((a, b) => a.unit - b.unit);
    const seen = new Set(), pick = [];
    for (const r of rows) { const k = r.s.r + r.p.id; if (!seen.has(k)) { seen.add(k); pick.push(r); } }
    const sel = pick.slice(0, 5); const any800 = pick.find(r => r.p.qty === 800);
    if (any800 && !sel.includes(any800)) sel[sel.length - 1] = any800;
    sel.sort((a, b) => a.unit - b.unit);
    if (!sel.length) return '';
    const max = Math.max.apply(null, sel.map(r => r.unit)), min = sel[0].unit;
    let cap = '';
    for (const a of sel) for (const b of sel) if (!cap && a.price < b.price && a.unit > b.unit) cap = t('ladder.cap', { a: N.pack(a.p), pa: N.uzs(a.price), b: N.pack(b.p), pb: N.uzs(b.price), d: N.uzs(a.unit - b.unit) });
    return '<div class="ladder"><div class="row between" style="margin-bottom:12px"><div><div class="tiny" style="color:var(--on-band-mute);font-weight:700">' + t('ladder.kicker') + '</div><h2 class="h3" style="font-size:20px;margin-top:4px;color:#fff">' + t('ladder.title') + '</h2></div><span class="chip demo">' + t('s.demo') + '</span></div>' +
      sel.map((r, i) => '<a class="lrow' + (r.unit === min ? ' low' : '') + '" href="#p-' + esc(r.p.id) + '" style="animation-delay:' + (0.08 * i) + 's"><div class="ln"><b>' + esc(N.rname(r.s.ret)) + '</b><span>' + esc(t('ladder.shelf', { pack: N.pack(r.p), p: N.uzs(r.price) })) + ' · ' + esc(N.dn(r.s.district)) + '</span></div>' +
        '<div class="lb"><span style="width:' + (28 + 72 * (r.unit - min * 0.92) / (max - min * 0.92 || 1)).toFixed(1) + '%"></span></div><div class="lv num">' + N.uzs(r.unit) + '<small> / ' + t('u.kg') + '</small></div></a>').join('') +
      (cap ? '<p class="lcap">' + esc(cap) + '</p>' : '') + '</div>';
  }
  function spark(pid, w, h) {
    const hs = N.history(pid, 365); if (hs.series.length < 3) return { svg: '', n: 0 };
    const v = hs.series.map(p => p.med), t0 = hs.series[0].t, t1 = hs.series[hs.series.length - 1].t, lo = Math.min.apply(null, v), hi = Math.max.apply(null, v);
    const pts = hs.series.map(p => ((p.t - t0) / (t1 - t0) * w).toFixed(1) + ',' + (h - 6 - (p.med - lo) / (hi - lo || 1) * (h - 12)).toFixed(1));
    return { svg: '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="var(--green)" stroke-width="2.5" vector-effect="non-scaling-stroke" points="' + pts.join(' ') + '"/><polygon fill="var(--green)" opacity=".08" points="0,' + h + ' ' + pts.join(' ') + ' ' + w + ',' + h + '"/></svg>', n: hs.n, first: hs.series[0].med, last: hs.series[hs.series.length - 1].med };
  }
  R.home = function () {
    const realPop = N.realStaples ? N.realStaples() : [];
    const popular = realPop.length >= 6 ? realPop : ['milk-toza-1l', 'eggs-c1-10', 'rice-devzira-1kg', 'bread-non', 'oil-sunflower-1l', 'sugar-1kg', 'potatoes-1kg', 'apples-1kg', 'tomatoes-1kg', 'flour-premium-2kg', 'chicken-breast-1kg', 'tea-green-100'].map(id => N.P[id]).filter(Boolean);
    const gaps = N.products.map(p => ({ p, st: N.stats(p.id) })).filter(x => x.st.count >= 3).sort((a, b) => b.st.diffPct - a.st.diffPct).slice(0, 6);
    const gapMax = gaps.length ? gaps[0].st.diffPct : 1;
    const ex = N.demoOn() ? N.basketByStore(N.EXAMPLE_BASKET.map(([p, q]) => ({ p, q })).filter(x => N.P[x.p]), { freshOnly: true }) : [], full = ex.filter(x => x.full);
    const exMin = full[0] || null, exMax = full.length ? full[full.length - 1] : null;
    const types = ['chain', 'independent', 'bazaar'];
    const html = `
<style>
.hero{background:var(--band);color:var(--on-band);padding:clamp(40px,6vw,84px) 0 clamp(48px,6vw,90px);position:relative;overflow:hidden;--logo-cut:var(--band)}
.hero::before{content:"";position:absolute;inset:0;background:radial-gradient(900px 460px at 82% 8%,rgb(197 240 78/.12),transparent 60%);pointer-events:none}
.hero .g{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(28px,4vw,56px);align-items:center;position:relative}
.hero h1{font-size:clamp(38px,5.4vw,64px);color:#fff;max-width:12ch}.hero h1 em{font-style:normal;color:var(--lime)}
.hero .sub{color:var(--on-band-mute);font-size:clamp(16px,1.5vw,19px);max-width:50ch;margin-top:18px}
.hero .sbox{margin-top:28px;max-width:620px}.hero .quick{margin-top:14px;display:flex;gap:8px;flex-wrap:wrap}
.hero .quick a{color:var(--on-band);border-color:rgb(255 255 255/.22);background:rgb(255 255 255/.05)}.hero .quick a:hover{border-color:#fff}
.hero .cta{margin-top:22px}.hero .btn.ghost{color:#fff;border-color:rgb(255 255 255/.3)}.hero .btn.ghost:hover{border-color:#fff}
.ladder{background:var(--band2);border:1px solid rgb(255 255 255/.1);border-radius:22px;padding:22px;box-shadow:0 30px 80px rgb(0 0 0/.3)}
.ladder .chip.demo{color:var(--on-band-mute);border-color:rgb(255 255 255/.25)}
.lrow{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) auto;gap:14px;align-items:center;padding:11px 12px;border-radius:12px;text-decoration:none;color:var(--on-band);transition:background .15s;animation:rise .6s var(--ease) both}
.lrow:hover{background:rgb(255 255 255/.06)}.lrow .ln b{display:block;font-size:15px}.lrow .ln span{font-size:12.5px;color:var(--on-band-mute)}
.lrow .lb{height:10px;border-radius:6px;background:rgb(255 255 255/.09);overflow:hidden}.lrow .lb span{display:block;height:100%;background:#7F9A8B;border-radius:6px;transform-origin:left;animation:grow 1s .2s var(--ease) both}
.lrow.low{background:rgb(197 240 78/.12)}.lrow.low .lb span{background:var(--lime)}.lrow .lv{font-weight:800;font-size:16px;text-align:right}.lrow .lv small{font-weight:600;color:var(--on-band-mute);font-size:12px}
.lcap{margin-top:12px;padding-top:12px;border-top:1px solid rgb(255 255 255/.12);font-size:14px;color:var(--on-band-mute)}
@media(max-width:900px){.hero .g{grid-template-columns:minmax(0,1fr)}.hero h1{max-width:none}}
@media(max-width:520px){.lrow{grid-template-columns:minmax(0,1fr) auto}.lrow .lb{grid-column:1/-1;grid-row:2}.sbox .btn{padding:0 14px}.ladder{padding:16px}}
.shead{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:22px}.shead p{margin-top:8px}
.strip{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(210px,232px);gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 14px;scrollbar-width:thin}
.strip>*{scroll-snap-align:start}
.mini{position:relative;display:flex;flex-direction:column;gap:8px;background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:14px;transition:transform .25s var(--ease),box-shadow .25s,border-color .2s}
.mini:hover{transform:translateY(-3px);box-shadow:var(--shadow);border-color:color-mix(in srgb,var(--green) 40%,var(--line))}
.mini .pimg{width:100%!important;height:120px!important;border-radius:14px}.mini h3{font-size:15px;line-height:1.25}.mini h3 a{text-decoration:none}.mini h3 a::after{content:"";position:absolute;inset:0}
.mini .p{font-size:20px;font-weight:800;letter-spacing:-.02em}.mini .add{position:absolute;right:12px;top:12px;z-index:1;background:var(--surface)}
.ledger{background:var(--surface);border:1px solid var(--line);border-radius:20px;overflow:hidden}
.lg{display:grid;grid-template-columns:76px minmax(0,1.4fr) minmax(0,1fr) auto;gap:14px;align-items:center;padding:12px 18px;border-bottom:1px solid var(--line);text-decoration:none;transition:background .15s}
.lg:last-child{border-bottom:0}.lg:hover{background:var(--raise)}.lg .tm{font-weight:750;font-size:14px;color:var(--muted)}.lg .pr{text-align:right}
@media(max-width:700px){.lg{grid-template-columns:auto minmax(0,1fr) auto;padding:12px 14px}.lg .tm{display:none}.lg .st{grid-column:2;grid-row:2;font-size:13px}.lg .pr{grid-row:1/3;grid-column:3}}
.gaps{display:grid;gap:8px}
.gap{display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr) 110px;gap:18px;align-items:center;padding:12px 16px;border-radius:14px;background:var(--surface);border:1px solid var(--line);text-decoration:none}
.gap:hover{border-color:color-mix(in srgb,var(--green) 40%,var(--line))}
.dumb{position:relative;height:36px}.dumb .ln{position:absolute;top:17px;height:3px;border-radius:2px;background:linear-gradient(90deg,var(--lime),color-mix(in srgb,var(--bad) 60%,transparent))}
.dumb .d{position:absolute;top:10px;width:16px;height:16px;border-radius:50%;margin-left:-8px;border:3px solid var(--surface);box-shadow:0 0 0 1px var(--line)}.dumb .d.lo{background:var(--lime)}.dumb .d.hi{background:var(--bad)}
.dumb .lab{position:absolute;top:-4px;font-size:12px;font-weight:750;white-space:nowrap;transform:translateX(-50%)}
@media(max-width:700px){.gap{grid-template-columns:minmax(0,1fr) auto}.gap .dumb{grid-column:1/-1;grid-row:2;margin-top:8px}}
.tcols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}@media(max-width:860px){.tcols{grid-template-columns:minmax(0,1fr)}}
.tcol{background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:20px;display:flex;flex-direction:column;gap:10px}
.tcol .ret{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid var(--line);font-size:14px}
.split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:center}@media(max-width:860px){.split{grid-template-columns:minmax(0,1fr)}}
.receipt{background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:22px;box-shadow:var(--shadow);position:relative}
.receipt::after{content:"";position:absolute;left:16px;right:16px;bottom:-8px;height:16px;background:radial-gradient(circle at 8px 0,transparent 7px,var(--surface) 7.5px) repeat-x;background-size:16px 16px}
.receipt .rl{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;padding:9px 0;border-bottom:1px dashed var(--line);font-size:14.5px}@media(max-width:380px){.receipt{padding:16px}}
.insband{background:var(--surface);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.bizband{background:var(--sunk)}
.cities{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}.city{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 14px;border-radius:999px;border:1px dashed var(--line);font-weight:700;font-size:14px;color:var(--muted)}
.city.now{border:0;background:var(--band);color:#fff}.city.now::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--lime)}
</style>
<section class="hero" aria-labelledby="heroT"><div class="wrap g">
  <div>
    <h1 id="heroT">${heroTitle()}</h1>
    <p class="sub">${esc(t(N.demoOn() ? 'hero.sub' : 'hero.sub2'))}</p>
    ${N.searchBoxHtml('heroSearch', '', true)}
    <div class="quick">${N.popular().slice(0, 6).map(q => '<a class="pill" href="#compare" data-q="' + esc(q) + '">' + esc(q) + '</a>').join('')}</div>
    <div class="row cta"><a class="btn lime" href="#compare">${esc(t('hero.explore'))}</a><a class="btn ghost" href="#basket">${esc(t('home.basketCta'))}</a><a class="btn ghost" href="${N.BOT_URL}" target="_blank" rel="noopener"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="vertical-align:-3px;margin-right:6px"><path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.8.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.4 13.1 1.7 11.6c-1-.3-1-1 .2-1.5L20.5 3c.9-.3 1.6.2 1.4 1.3z"/></svg>${esc(t('tg.open'))}</a></div>
  </div>
  ${heroLadder()}
</div></section>
${N.homeRealHtml ? N.homeRealHtml() : ''}

<section class="band" aria-labelledby="popT"><div class="wrap">
  <div class="shead"><div><h2 id="popT">${t('home.popular')}</h2><p class="muted">${realPop.length >= 6 ? t('home.popularReal') : t('home.popularSub') + ' ' + N.demoTag()}</p></div>
  <div class="row" style="gap:6px"><button class="btn sm icon" data-strip="-1" aria-label="${t('home.prev')}">‹</button><button class="btn sm icon" data-strip="1" aria-label="${t('home.next')}">›</button><a class="btn sm" href="#compare">${t('home.seeAll')}</a></div></div>
  <div class="strip" id="popStrip" tabindex="0" aria-label="${esc(t('home.popular'))}">${popular.map(p => { const st = N.stats(p.id); return '<article class="mini">' + N.icon(p, 110) + '<h3><a href="#p-' + esc(p.id) + '">' + esc(N.pname(p)) + '</a></h3><span class="tiny muted">' + esc(N.brand(p) + ' · ' + N.pack(p)) + '</span>' + (st.count ? '<span class="p num">' + N.uzs(st.min) + '</span><span class="tiny muted">' + (p.real ? esc(N.rname(st.best.s.ret)) + ' · ' + esc(N.date(st.best.o.t)) : t('c.storesCompared', { n: N.pl(st.count, 'w.store') })) + '</span>' : '<span class="small muted">' + t('c.noRecent') + '</span>') + '<button class="btn sm icon add" data-add="' + esc(p.id) + '" aria-label="' + esc(t('c.add') + ': ' + N.pname(p)) + '">+</button></article>'; }).join('')}</div>
</div></section>

<section class="band askband" aria-labelledby="askT"><div class="wrap split">
  <div class="stack-m"><span class="kicker">${t('ask.kicker')}</span><h2 id="askT">${t('ask.title')}</h2><p class="muted" style="font-size:17px">${t('ask.sub')}</p><div><button type="button" class="btn pri" data-ask="">${t('ask.cta')}</button></div></div>
  <div class="askdemo" role="group" aria-label="${esc(t('ask.try'))}"><span class="tiny muted" style="font-weight:700">${t('ask.try')}</span>${(N.assistant ? N.assistant.T.chips[{ en: 0, ru: 1, uz: 2 }[S.lang] || 0] : []).slice(0, 5).map(q => '<button type="button" class="askq" data-ask="' + esc(q) + '"><span>' + esc(q) + '</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>').join('')}</div>
</div></section>

${gaps.length ? `<section class="band" aria-labelledby="gapT"><div class="wrap">
  <div class="shead"><div><h2 id="gapT">${t('home.gaps')}</h2><p class="muted">${t('home.gapsSub')}</p></div>${N.demoOn() ? N.demoTag() : ''}</div>
  <div class="gaps">${gaps.map(({ p, st }) => { const lo = st.cur.find(x => x.price === st.min), hx = Math.round(Math.max(18, 84 * st.diffPct / gapMax)); return '<a class="gap" href="#p-' + esc(p.id) + '"><span class="row" style="gap:10px;flex-wrap:nowrap">' + N.icon(p, 44) + '<span><b>' + esc(N.pname(p)) + '</b><br><span class="tiny muted">' + esc(N.pack(p)) + ' · ' + esc(N.rname(lo.s.ret)) + '</span></span></span>' +
      '<span class="dumb" aria-label="' + esc(N.uzs(st.min) + ' – ' + N.uzs(st.max)) + '"><span class="ln" style="left:8%;width:' + hx + '%"></span><span class="d lo" style="left:8%"></span><span class="d hi" style="left:' + (8 + hx) + '%"></span><span class="lab" style="left:8%">' + N.fmt(st.min) + '</span><span class="lab" style="left:' + (8 + hx) + '%">' + N.fmt(st.max) + '</span></span>' +
      '<span style="text-align:right"><b style="color:var(--bad)">+' + st.diffPct.toFixed(0) + '%</b><br><span class="tiny muted">' + N.pl(st.count, 'w.store') + '</span></span></a>'; }).join('')}</div>
</div></section>` : ''}

<section class="band" style="padding-top:0" aria-labelledby="stT"><div class="wrap" id="locTeaser">${N.locTeaserHtml ? N.locTeaserHtml() : ''}</div></section>

<section class="band insband" aria-labelledby="bkT"><div class="wrap split">
  <div class="stack-m"><span class="kicker">${t('nav.basket')}</span><h2 id="bkT">${t('home.basketT')}</h2><p class="muted" style="font-size:17px">${t('home.basketD')}</p><a class="btn pri" href="#basket">${t('home.basketCta')}</a></div>
  ${N.demoOn() ? `  <div class="receipt"><div class="row between"><b>${t('home.exBasket', { n: N.EXAMPLE_BASKET.length })}</b><span class="chip demo">${t('s.demo')}</span></div>
    ${N.EXAMPLE_BASKET.map(([pid, q]) => '<div class="rl"><span>' + q + ' × ' + esc(N.pname(N.P[pid])) + '</span><span class="tiny muted">' + esc(N.pack(N.P[pid])) + '</span></div>').join('')}
    ${exMin ? '<div class="rl"><span>' + t('bk.cheapest') + '<br><span class="tiny muted">' + esc(N.sname(exMin.s)) + '</span></span><b class="num" style="color:var(--green);font-size:19px">' + N.uzs(exMin.total) + '</b></div>' + (exMax && exMax !== exMin ? '<div class="rl"><span>' + t('bk.dearest') + '<br><span class="tiny muted">' + esc(N.sname(exMax.s)) + '</span></span><b class="num">' + N.uzs(exMax.total) + '</b></div>' : '') : ''}
    <p class="tiny muted" style="margin-top:10px">${t('home.completeStores', { n: full.length, m: ex.length })}</p></div>` : (N.staplesTeaserHtml ? N.staplesTeaserHtml() : '')}
</div></section>

<section class="band" aria-labelledby="inT"><div class="wrap split">
  <div class="card rstats" style="padding:24px"><div class="tiny muted" style="font-weight:700">${t('home.rsT')}</div><div class="rs3">${(() => { const cur = N.obs.filter(o => o.real && N.obsFresh(o) !== 'outdated'), d = cur.filter(o => o.discount > 0).map(o => o.discount); return [[N.fmt(cur.length), 'home.rs1'], [d.length ? Math.round(N.median(d)) + '%' : '—', 'home.rs2'], [d.length ? Math.max.apply(null, d) + '%' : '—', 'home.rs3']].map(([v, k]) => '<div><b>' + v + '</b><span>' + t(k) + '</span></div>').join(''); })()}</div><p class="tiny muted" style="margin-top:12px">${t('home.rsN')}</p></div>
  <div class="stack-m"><span class="kicker">${t('nav.insights')}</span><h2 id="inT">${t('nav.insights')}</h2><p class="muted" style="font-size:17px">${t('home.insD')}</p><a class="btn pri" href="#insights">${t('home.insCta')}</a></div>
</div></section>

<section class="band bizband" aria-labelledby="bizT"><div class="wrap split">
  <div class="stack-m"><span class="kicker">${t('nav.business')}</span><h2 id="bizT">${t('biz.title')}</h2><p class="muted" style="font-size:17px">${t('biz.sub')}</p><a class="btn dark" href="#business">${t('biz.cta')}</a></div>
  ${N.demoOn() ? `  <div class="card"><div class="row between"><h3 class="h4">${t('biz.preview')}</h3><span class="chip demo">${t('s.demo')}</span></div><div style="margin-top:10px">${N.bars(['milk-toza-1l', 'rice-devzira-1kg', 'oil-sunflower-1l', 'sugar-1kg', 'eggs-c1-10'].map(pid => {
      const st = N.stats(pid), mine = N.offers(pid).find(o => o.s.id === 's7'); if (!st.count || !mine) return null;
      const d = (mine.price / st.med - 1) * 100; return { k: N.pname(N.P[pid]), sub: N.pack(N.P[pid]), v: Math.abs(d) + 1, label: t('biz.vsMed', { p: N.pct(d, 1) }), cls: d <= 0 ? 'g' : 'm' };
    }).filter(Boolean))}</div><p class="tiny muted" style="margin-top:8px">${t('biz.previewNote')}</p></div>` : '<div class="card stack-m" style="padding:22px"><h3 class="h4">' + t('biz.realT') + '</h3><p class="muted">' + t('biz.realD') + '</p><a class="btn sm" href="#feedback">' + t('nav.feedback') + '</a></div>'}
</div></section>

<section class="band" aria-labelledby="coT"><div class="wrap" style="max-width:900px;text-align:center">
  ${N.mark(56).replace('class="logo-svg"', 'class="logo-svg" style="margin:0 auto 14px"')}
  <h2 id="coT">${t('home.coT')}</h2><p class="muted" style="margin-top:12px;font-size:17px">${t('home.coD')}</p>
  <div class="cities" style="justify-content:center"><span class="city now">${t('home.coNow')}</span>${window.NARX_DATA.CITIES_PLANNED.map(c => '<span class="city">' + esc(N.dn(c)) + ' · ' + t('home.coPlanned') + '</span>').join('')}</div>
  <div style="margin-top:28px">${N.noticeHtml()}</div>
</div></section>`;
    N.view(html);
    N.bindSearch(document.getElementById('heroSearch'));
    const strip = document.getElementById('popStrip');
    app().querySelectorAll('[data-strip]').forEach(b => b.addEventListener('click', () => strip.scrollBy({ left: +b.dataset.strip * strip.clientWidth * 0.8, behavior: 'smooth' })));
    strip.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); strip.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 244, behavior: 'smooth' }); } });
  };
  function heroTitle() { // emphasise the second sentence in lime
    const s = t('hero.title'), i = s.indexOf('. ');
    return i > 0 ? esc(s.slice(0, i + 1)) + ' <em>' + esc(s.slice(i + 2)) + '</em>' : esc(s);
  }

  /* ---------- COMPARE / SEARCH RESULTS ---------- */
  const CF = { cat: '', type: '', sort: 'rel', hideNoPrice: false };
  R.compare = function () {
    const q = N.q;
    let list = q ? N.search(q) : N.products.slice();
    const cats = N.searchCats(q);
    if (CF.cat) list = list.filter(p => p.cat === CF.cat || (N.C[p.cat] && N.C[p.cat].parent === CF.cat));
    const filt = { district: S.district, type: CF.type };
    const st = new Map(list.map(p => [p.id, N.stats(p.id, filt)]));
    if (CF.hideNoPrice) list = list.filter(p => st.get(p.id).count);
    const big = 1e15;
    if (CF.sort === 'unit') list.sort((a, b) => (st.get(a.id).count ? st.get(a.id).minUnit : big) - (st.get(b.id).count ? st.get(b.id).minUnit : big));
    else if (CF.sort === 'price') list.sort((a, b) => (st.get(a.id).min || big) - (st.get(b.id).min || big));
    else if (CF.sort === 'offers') list.sort((a, b) => st.get(b.id).count - st.get(a.id).count);
    else if (CF.sort === 'recent') list.sort((a, b) => (st.get(b.id).latest || 0) - (st.get(a.id).latest || 0));
    else if (!q) list.sort((a, b) => N.cats.findIndex(c => c.id === a.cat) - N.cats.findIndex(c => c.id === b.cat));
    const catOpts = N.cats.filter(c => !c.parent).map(c => '<optgroup label="' + esc(N.cname(c.id)) + '"><option value="' + c.id + '"' + (CF.cat === c.id ? ' selected' : '') + '>' + esc(t('cp.allOf', { c: N.cname(c.id) })) + '</option>' +
      N.cats.filter(s => s.parent === c.id).map(s => '<option value="' + s.id + '"' + (CF.cat === s.id ? ' selected' : '') + '>' + esc(N.cname(s.id)) + '</option>').join('') + '</optgroup>').join('');
    const dym = q && !list.length ? N.didYouMean(q) : null;
    const so = (v, k) => '<option value="' + v + '"' + (CF.sort === v ? ' selected' : '') + '>' + t(k) + '</option>';
    const html = `<style>.fbar{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:18px 0}.fbar label{font-size:13px;font-weight:700;color:var(--muted)}.fbar label span{display:block;margin-bottom:4px}@media(max-width:800px){.fbar{grid-template-columns:repeat(2,minmax(0,1fr))}}</style>
<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / ${t('cp.title')}</div>
  <h1 style="font-size:clamp(30px,4vw,44px)">${q ? t('cp.results', { q: esc(q) }) : t('cp.title')}</h1>
  <p class="muted" style="margin-top:8px">${N.pl(list.length, 'w.product')} · ${S.district ? t('cp.inDistrict', { d: esc(N.dn(S.district)) }) + ' <button class="btn sm ghost" data-clear-district style="margin-left:6px">' + t('cp.showAll') + '</button>' : t('cp.allCity')}${list.some(p => !p.real) ? ' · ' + N.demoTag(t('bk.mixedTag')) : ''}</p>
  <div style="margin-top:18px;max-width:720px">${N.searchBoxHtml('cmpSearch', q)}</div>
  <div class="row" style="margin-top:12px;gap:8px"><span class="tiny muted" style="font-weight:700">${S.history.length ? t('c.recent') : t('c.popular')}:</span>${(S.history.length ? S.history.slice(0, 6) : N.popular()).map(x => '<button class="pill" data-q="' + esc(x) + '">' + esc(x) + '</button>').join('')}${q ? '<button class="pill" data-q="">' + t('cp.clear') + '</button>' : ''}</div>
  <div class="fbar">
    <label><span>${t('cp.cat')}</span><select id="fCat"><option value="">${t('cp.allCats')}</option>${catOpts}</select></label>
    <label><span>${t('cp.type')}</span><select id="fType"><option value="">${t('cp.allTypes')}</option>${['chain', 'independent', 'bazaar'].map(ty => '<option value="' + ty + '"' + (CF.type === ty ? ' selected' : '') + '>' + t('tys.' + ty) + '</option>').join('')}</select></label>
    <label><span>${t('cp.sort')}</span><select id="fSort">${so('rel', q ? 'cp.rel' : 'cp.byCat')}${so('unit', 'cp.sUnit')}${so('price', 'cp.sPrice')}${so('offers', 'cp.sOffers')}${so('recent', 'cp.sRecent')}</select></label>
    <label><span>${t('cp.avail')}</span><select id="fAv"><option value="0">${t('cp.availAll')}</option><option value="1"${CF.hideNoPrice ? ' selected' : ''}>${t('cp.availFresh')}</option></select></label>
  </div>
  ${cats.length && q ? '<p class="small">' + t('cp.matchCats') + ' ' + cats.map(c => '<a href="#cat-' + c.id + '">' + esc(N.cname(c.id)) + '</a>').join(', ') + '</p>' : ''}
</div>
<div class="wrap" style="padding-bottom:64px">
${list.length ? '<div class="pgrid">' + list.map(p => N.productCard(p, { filter: filt }).replace('class="pcard"', 'class="pcard reveal"')).join('') + '</div>' :
        '<div class="empty card"><h3>' + (q ? t('cp.noneFor', { q: esc(q) }) : t('c.noResults')) + '</h3><p>' + (dym ? t('cp.dym') + ' <button class="pill" data-q="' + esc(dym) + '">' + esc(dym) + '</button>? ' : '') + t('cp.tryHint') + '</p>' +
        '<div class="row" style="justify-content:center;margin-top:16px">' + N.popular().map(x => '<button class="pill" data-q="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div><p style="margin-top:18px"><a href="#categories">' + t('cp.browseCats') + '</a> · <button class="btn sm ghost" data-report-missing>' + t('cp.suggest') + '</button></p></div>'}
<div style="margin-top:20px">${N.noticeHtml()}</div></div>`;
    N.view(html, true);
    N.bindSearch(document.getElementById('cmpSearch'));
    if (N.focusSearch) { N.focusSearch = false; document.getElementById('cmpSearch').focus({ preventScroll: true }); }
    const on = (id, k, f) => document.getElementById(id).addEventListener('change', e => { CF[k] = f ? f(e.target.value) : e.target.value; R.compare(); });
    on('fCat', 'cat'); on('fType', 'type'); on('fSort', 'sort'); on('fAv', 'hideNoPrice', v => v === '1');
    app().querySelectorAll('button[data-q]').forEach(b => b.addEventListener('click', () => { N.setQ(b.dataset.q); if (b.dataset.q) N.remember(b.dataset.q); R.compare(); }));
    const rm = app().querySelector('[data-report-missing]');
    if (rm) rm.addEventListener('click', () => {
      const bx = N.modal('<h3 id="modalTitle">' + t('sg.title') + '</h3><p class="small muted" style="margin:8px 0 14px">' + t('sg.intro') + '</p><form id="missF" class="stack-m"><label class="f"><span>' + t('sg.name') + '</span><input type="text" id="sgN" required value="' + esc(q) + '"></label><label class="f"><span>' + t('sg.brand') + '</span><input type="text" id="sgB"></label><div class="row end"><button type="button" class="btn" data-close>' + t('c.cancel') + '</button><button class="btn pri">' + t('sg.send') + '</button></div></form>');
      bx.querySelector('#missF').addEventListener('submit', e => { e.preventDefault(); const n = bx.querySelector('#sgN').value.trim(); if (!n) return; S.suggestions.unshift({ name: n, detail: bx.querySelector('#sgB').value.trim(), t: Date.now() }); N.save(); N.closeModal(); N.toast(t('sg.ok'), 'ok'); });
    });
  };

  /* ---------- CATEGORIES ---------- */
  R.categories = function () {
    const tops = N.cats.filter(c => !c.parent);
    const html = `<style>.ctile{display:flex;flex-direction:column;gap:8px;text-decoration:none;background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px;transition:border-color .2s,transform .25s var(--ease),box-shadow .25s}.ctile:hover{border-color:color-mix(in srgb,var(--green) 40%,var(--line));transform:translateY(-2px);box-shadow:var(--shadow)}
.cgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-top:16px}.ctile .ics{display:flex;gap:4px}</style>
<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / ${t('ct.title')}</div><h1 style="font-size:clamp(30px,4vw,44px)">${t('ct.title')}</h1>
<p class="muted" style="margin-top:8px;max-width:68ch">${t('ct.intro', { p: N.products.length, c: N.cats.filter(c => c.parent).length })}</p></div>
<div class="wrap stack-l" style="padding:12px max(4vw,16px) 72px">${tops.map(tc => '<section><h2 style="font-size:26px"><a href="#cat-' + tc.id + '" style="text-decoration:none">' + esc(N.cname(tc.id)) + '</a></h2><div class="cgrid">' + N.cats.filter(c => c.parent === tc.id).map(c => {
      const ps = N.products.filter(p => p.cat === c.id), offers = ps.reduce((a, p) => a + N.stats(p.id).count, 0);
      return '<a class="ctile" href="#cat-' + c.id + '"><span class="ics">' + ps.slice(0, 3).map(p => N.icon(p, 44)).join('') + '</span><b style="font-size:16px">' + esc(N.cname(c.id)) + '</b><span class="tiny muted">' + t('ct.tile', { p: ps.length, o: offers }) + '</span></a>';
    }).join('') + '</div></section>').join('')}</div>`;
    N.view(html);
  };
  R.cat = function (id) {
    const c = N.C[id]; if (!c) return R.notFound();
    if (!c.parent) {
      const subs = N.cats.filter(s => s.parent === id);
      N.view('<div class="wrap page-head"><div class="crumbs"><a href="#home">' + t('nav.home') + '</a> / <a href="#categories">' + t('ct.title') + '</a> / ' + esc(N.cname(id)) + '</div><h1 style="font-size:clamp(30px,4vw,44px)">' + esc(N.cname(id)) + '</h1></div><div class="wrap" style="padding-bottom:64px"><div class="row" style="gap:8px;margin:14px 0 22px">' + subs.map(s => '<a class="pill" href="#cat-' + s.id + '">' + esc(N.cname(s.id)) + '</a>').join('') + '</div><div class="pgrid">' + N.products.filter(p => subs.some(s => s.id === p.cat)).map(p => N.productCard(p)).join('') + '</div></div>');
      return;
    }
    const ps = N.products.filter(p => p.cat === id), rows = ps.map(p => ({ p, st: N.stats(p.id, { district: S.district }) }));
    const uv = r => (r.st.count && isFinite(r.st.minUnit) ? r.st.minUnit : 1e15);
    rows.sort((a, b) => uv(a) - uv(b));
    const minU = {}; rows.forEach(r => { const u = N.unitInfo(r.p).label; if (r.st.count && (minU[u] == null || r.st.minUnit < minU[u])) minU[u] = r.st.minUnit; });
    const html = `<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / <a href="#categories">${t('ct.title')}</a> / <a href="#cat-${c.parent}">${esc(N.cname(c.parent))}</a> / ${esc(N.cname(id))}</div>
<div class="row between"><h1 style="font-size:clamp(30px,4vw,44px)">${esc(N.cname(id))}</h1>${ps.some(p => !p.real) ? N.demoTag(t('bk.mixedTag')) : ''}</div>
<p class="muted" style="margin-top:8px;max-width:72ch">${S.district ? t('ct.rankedIn', { n: ps.length, d: esc(N.dn(S.district)) }) : t('ct.rankedAll', { n: ps.length })} ${t('ct.formula')}</p></div>
<div class="wrap" style="padding:16px max(4vw,16px) 64px">
${ps.length ? `<div class="tbl"><table class="stack"><thead><tr><th>${t('ct.product')}</th><th>${t('ct.pack')}</th><th class="r">${t('ct.lowPrice')}</th><th class="r">${t('ct.lowUnit')}</th><th class="r">${t('ct.stores')}</th><th>${t('c.updatedCol')}</th><th></th></tr></thead><tbody>
${rows.map(({ p, st }) => { const u = N.unitInfo(p).label, best = st.count && st.minUnit === minU[u]; return `<tr class="${best ? 'best' : ''}"><td><a href="#p-${esc(p.id)}" class="row" style="gap:10px;text-decoration:none;flex-wrap:nowrap">${N.icon(p, 44)}<span><b>${esc(N.pname(p))}</b><br><span class="tiny muted">${esc(N.brand(p) + ' · ' + N.vname(p.variant))}</span></span></a></td>
<td class="nowrap">${esc(N.pack(p))}</td><td class="r num">${st.count ? N.uzs(st.min) : '<span class="muted">—</span>'}</td><td class="r num"><b>${st.count ? N.uzs(st.minUnit) : '—'}</b> <span class="tiny muted">/ ${esc(u)}</span>${best ? ' <span class="chip low">' + t('ct.lowestPer', { u: esc(u) }) + '</span>' : ''}</td>
<td class="r">${st.count}${st.outdated ? ' <span class="tiny muted">' + t('ct.plusOld', { n: st.outdated }) + '</span>' : ''}</td><td>${st.best ? N.freshChip(st.best.o.t, st.best.o) : st.latest ? N.freshChip(st.latest) : '—'}</td><td><button class="btn sm" data-add="${esc(p.id)}">${t('c.addShort')}</button></td></tr>`; }).join('')}
</tbody></table></div>` : '<div class="empty card"><h3>' + t('ct.empty') + '</h3><p>' + t('ct.emptyD') + ' <a href="#compare">' + t('cp.title') + '</a></p></div>'}
<div style="margin-top:18px">${N.noticeHtml()}</div></div>`;
    N.view(html);
  };

  /* ---------- PRODUCT PAGE ---------- */
  const PS = { sort: 'price', period: 0 };
  R.product = function (id) {
    const p = N.P[id] || (S.merged[id] && N.P[S.merged[id]]);
    if (!p) return R.notFound();
    if (p.real) return N.realProduct(p);
    const st = N.stats(p.id), u = N.unitInfo(p), rows = st.all.slice();
    const near = s => (S.district ? (s.district === S.district ? 0 : 1) : 0);
    const sorters = {
      price: (a, b) => (a.fresh === 'outdated') - (b.fresh === 'outdated') || a.price - b.price,
      unit: (a, b) => (a.fresh === 'outdated') - (b.fresh === 'outdated') || a.unit - b.unit,
      near: (a, b) => near(a.s) - near(b.s) || a.s.district.localeCompare(b.s.district) || a.price - b.price,
      recent: (a, b) => b.o.t - a.o.t
    };
    rows.sort(sorters[PS.sort]);
    const fam = N.products.filter(x => x.fam === p.fam && x.id !== p.id);
    const groups = [
      [t('pp.sizes'), t('pp.sizesD'), fam.filter(x => x.brand === p.brand && x.variant === p.variant)],
      [t('pp.quality'), t('pp.qualityD'), fam.filter(x => x.brand === p.brand && x.variant !== p.variant)],
      [t('pp.similar'), t('pp.similarD'), fam.filter(x => x.brand !== p.brand)]
    ].filter(g => g[2].length);
    const periods = [[7, 'pp.p7'], [30, 'pp.p30'], [90, 'pp.p90'], [365, 'pp.p365']].map(([d, l]) => ({ d, l: t(l), h: N.history(p.id, d) }));
    if (!PS.period || PS._id !== id || !periods.find(x => x.d === PS.period && x.h.enough)) { const e = periods.filter(x => x.h.enough); PS.period = e.length ? (e.find(x => x.d === 90) || e[e.length - 1]).d : 0; }
    const per = periods.find(x => x.d === PS.period);
    const hasBazaar = rows.some(r => r.s.ret.type === 'bazaar'), hasEst = rows.some(r => r.o.est);
    const html = `<style>.phead{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:24px;align-items:start}.phead .acts{display:flex;flex-direction:column;gap:8px;min-width:200px}
.phead .hero-img{width:148px;height:148px;border-radius:24px;background:radial-gradient(circle at 50% 35%,var(--surface),var(--sunk) 75%);border:1px solid var(--line);display:grid;place-items:center}
@media(max-width:760px){.phead{grid-template-columns:auto minmax(0,1fr)}.phead .hero-img{width:96px;height:96px;border-radius:18px}.phead .acts{grid-column:1/-1;flex-direction:row;flex-wrap:wrap}.phead .acts .btn{flex:1}}
.facts{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:14px;color:var(--muted);margin-top:12px}.facts b{color:var(--ink)}
.kpi .best-store{font-size:13px;color:var(--muted);font-weight:650}
.alt{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);text-decoration:none}.alt:last-child{border:0}</style>
<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / <a href="#cat-${esc(N.topCat(p.cat))}">${esc(N.cname(N.topCat(p.cat)))}</a> / <a href="#cat-${esc(p.cat)}">${esc(N.cname(p.cat))}</a> / ${esc(N.pname(p))}</div>
<div class="phead"><div class="hero-img">${S.images[p.id] ? N.icon(p, 120) : window.NARX_ART.svg(p, 128)}</div><div><h1 style="font-size:clamp(28px,3.6vw,44px)">${esc(N.pname(p))}, ${esc(N.pack(p))}</h1>
<div class="facts"><span>${t('pp.brand')} <b>${esc(N.brand(p))}</b></span><span>${t('pp.category')} <b>${esc(N.cname(p.cat))}</b></span><span>${t('pp.package')} <b>${esc(N.pack(p))}</b></span><span>${t('pp.variant')} <b>${esc(N.vname(p.variant))}</b></span><span>${t('c.unitPrice')} <b>${t('pp.perU', { d: '', u: esc(u.label) }).trim()}</b></span><span>${t('pp.barcode')} <b>${p.barcode ? esc(p.barcode) : t('pp.notRecorded')}</b></span></div>
<p class="muted" style="margin-top:12px;max-width:72ch">${esc(N.desc(p))}</p></div>
<div class="acts"><button class="btn pri" data-add="${esc(p.id)}">${t('c.add')}</button>${N.cmpBtn(p, true)}<button class="btn" id="repBtn">${t('c.report')}</button><button class="btn ghost" data-ask="${esc(N.pname(p))}">${t('nav.ask')}</button></div></div></div>

<div class="wrap stack-l" style="padding:20px max(4vw,16px) 72px">
<div class="kpi">
  <div><span>${t('pp.cheapest')}</span><b class="num"><span class="lime">${N.uzs(st.min)}</span></b><span class="best-store">${st.best ? esc(t('pp.at', { s: N.rname(st.best.s.ret) })) + ' · ' + N.uzs(N.unitPrice(p, st.min)) + ' / ' + esc(u.label) : t('c.noRecent')}</span></div>
  <div><span>${t('c.highest')}</span><b class="num">${N.uzs(st.max)}</b><span class="num">${st.count ? N.uzs(N.unitPrice(p, st.max)) + ' / ' + esc(u.label) : '—'}</span></div>
  <div><span>${t('c.average')}</span><b class="num">${st.count >= 3 ? N.uzs(st.avg) : '—'}</b><span>${st.count >= 3 ? t('pp.avgN', { n: st.count }) : t('pp.needMore')}</span></div>
  <div><span>${t('c.diff')}</span><b class="num">${st.count ? N.uzs(st.diff) : '—'}</b><span>${st.count ? t('pp.aboveLowest', { p: st.diffPct.toFixed(0) }) : '—'}</span></div>
  <div><span>${t('pp.lastUpdated')}</span><b style="font-size:18px">${st.latest ? esc(N.ago(st.latest)) : '—'}</b><span>${st.outdated ? t('c.outdatedN', { n: st.outdated }) : t('pp.allFresh')}</span></div>
</div>
${N.noticeHtml()}

<section aria-labelledby="offT"><div class="row between"><h2 id="offT" style="font-size:24px">${t('pp.offersT', { n: rows.length })}</h2>
<div class="seg" role="group" aria-label="${esc(t('cp.sort'))}">${[['price', t('pp.sortTotal')], ['unit', t('pp.sortUnit')], ['near', S.district ? t('pp.sortNear', { d: N.dn(S.district) }) : t('pp.sortDistrict')], ['recent', t('pp.sortRecent')]].map(([k, l]) => '<button data-sort="' + k + '" aria-pressed="' + (PS.sort === k) + '">' + esc(l) + '</button>').join('')}</div></div>
${PS.sort === 'near' ? '<p class="tiny muted" style="margin-top:8px">' + (S.district ? t('pp.nearIn', { d: esc(N.dn(S.district)) }) : t('pp.nearAll')) + ' ' + t('pp.noDist') + '</p>' : ''}
${rows.length ? `<div class="tbl" style="margin-top:14px"><table class="stack"><thead><tr><th>${t('c.store')}</th><th class="r">${t('c.price')}</th><th class="r">${t('c.unitPrice')}</th><th>${t('c.district')}</th><th>${t('c.updatedCol')}</th><th>${t('c.statusSource')}</th><th></th></tr></thead><tbody>
${rows.map((r, i) => { const low = r.fresh !== 'outdated' && r.price === st.min, promo = r.o.promo && st.med && r.price < st.med, bz = r.s.ret.type === 'bazaar' ? N.range30(p.id, r.s.id) : null; return `<tr class="${low ? 'best' : ''} ${r.fresh === 'outdated' ? 'old' : ''} reveal" style="animation-delay:${Math.min(i, 8) * 0.03}s">
<td><b>${esc(N.rname(r.s.ret))}</b><br><span class="tiny muted">${esc(N.typeName(r.s.ret.type))} · ${esc(N.branch(r.s))}</span></td>
<td class="r num"><b>${N.uzs(r.price)}</b>${low ? '<br><span class="chip low">' + t('c.lowestListed') + '</span>' : ''}${promo ? '<br><span class="chip promo">' + t('s.promo', { p: Math.round((1 - r.price / st.med) * 100) }) + '</span>' : ''}${bz && bz.n > 1 && bz.hi > bz.lo ? '<br><span class="tiny muted">' + t('bz.range', { a: N.fmt(bz.lo), b: N.fmt(bz.hi) }) + '</span>' : ''}</td>
<td class="r num">${N.uzs(r.unit)} <span class="tiny muted">/ ${esc(u.label)}</span></td>
<td>${esc(N.dn(r.s.district))}${S.district === r.s.district ? ' <span class="chip verified plain">' + t('s.yourArea') + '</span>' : ''}</td>
<td>${N.freshChip(r.o.t)}${r.fresh === 'outdated' ? '<br><span class="tiny" style="color:var(--bad)">' + t('s.notChecked') + '</span>' : ''}</td>
<td>${N.prov(r.o)}<br><span class="tiny muted">${r.o.src === 'retailer' || (r.o.src === 'community' && !r.o.est) ? '' : esc(N.srcName(r.o.src)) + ' · '}${N.pl(r.n, 'w.obs')}</span>${r.s.ret.type === 'bazaar' ? '<br><span class="tiny" style="color:var(--warn)">' + t('bz.bargain') + '</span>' : ''}</td>
<td><div class="row" style="gap:6px;flex-wrap:nowrap">${r.fresh !== 'outdated' ? '<button class="btn sm addc" data-add="' + esc(p.id) + '" data-store="' + esc(r.s.id) + '" aria-label="' + esc(t('cart.addFrom', { s: N.rname(r.s.ret) + ' · ' + N.branch(r.s) }) + ': ' + N.pname(p)) + '">' + t('cart.addFromShort') + '</button>' : ''}<button class="btn sm ghost" data-flag="${esc(r.s.id)}" aria-label="${esc(t('rp.titleWrong') + ': ' + N.rname(r.s.ret))}">${t('c.reportShort')}</button></div></td></tr>`; }).join('')}
</tbody></table></div>` : '<div class="empty card"><h3>' + t('pp.noPrices') + '</h3><p>' + t('pp.beFirst') + '</p></div>'}
<p class="tiny muted" style="margin-top:10px">${t('pp.sources', { s: esc(st.sources.map(N.srcName).join(', ') || '—') })}${hasBazaar ? ' ' + t('pp.bazaarRange') : ''}${hasEst ? ' ' + t('bz.estNote') : ''}</p>
</section>

<section aria-labelledby="histT" class="card"><div class="row between"><div><h2 id="histT" style="font-size:22px">${t('pp.histT')}</h2><p class="tiny muted" style="margin-top:4px">${t('pp.histSub')} ${N.demoTag()}</p></div>
<div class="seg" role="group" aria-label="${esc(t('ins.period'))}">${periods.map(x => '<button data-per="' + x.d + '" aria-pressed="' + (PS.period === x.d) + '"' + (x.h.enough ? '' : ' disabled title="' + esc(t('pp.notEnough')) + '"') + '>' + x.l + '</button>').join('')}</div></div>
${per ? `<div class="kpi" style="margin:16px 0"><div><span>${t('pp.avgObs')}</span><b class="num">${N.uzs(per.h.avg)}</b></div><div><span>${t('pp.hiObs')}</span><b class="num">${N.uzs(per.h.hi)}</b></div><div><span>${t('pp.loObs')}</span><b class="num g">${N.uzs(per.h.lo)}</b></div><div><span>${t('pp.nObs')}</span><b>${per.h.n}</b></div></div><div class="fig" id="histFig"></div>`
        : '<div class="empty"><h3>' + t('pp.histNone') + '</h3><p>' + t('pp.histNoneD', { d: isFinite(periods[0].h.first) ? esc(N.date(periods[0].h.first)) : '—' }) + '</p></div>'}
</section>

<section aria-labelledby="matchT"><h2 id="matchT" style="font-size:24px">${t('pp.matchT')}</h2>
<p class="muted small" style="margin-top:6px;max-width:78ch">${t('pp.matchD', { u: esc(u.label) })}</p>
<div class="grid3" style="margin-top:14px">${groups.length ? groups.map(([title, sub, list]) => '<div class="card"><h4>' + esc(title) + '</h4><p class="tiny muted" style="margin:4px 0 8px">' + esc(sub) + '</p>' + list.map(x => {
          const s2 = N.stats(x.id), ux = N.unitInfo(x).label, d = st.count && s2.count && ux === u.label ? (s2.minUnit / st.minUnit - 1) * 100 : null;
          return '<div class="alt-w"><a class="alt" href="#p-' + esc(x.id) + '">' + N.icon(x, 44) + '<span style="flex:1"><b class="small">' + esc(N.pname(x) + ', ' + N.pack(x)) + '</b><br><span class="tiny muted">' + esc(N.brand(x) + ' · ' + N.vname(x.variant)) + '</span></span><span class="tiny num" style="text-align:right">' + (s2.count ? N.uzs(s2.minUnit) + ' / ' + esc(ux) + (d != null ? '<br><b style="color:' + (d < 0 ? 'var(--green)' : 'var(--muted)') + '">' + t('pp.perU', { d: N.pct(d), u: esc(ux) }) + '</b>' : '') : t('search.noPrice')) + '</span></a><button class="btn sm icon" data-add="' + esc(x.id) + '" aria-label="' + esc(t('c.add') + ': ' + N.pname(x)) + '" title="' + esc(t('c.add')) + '">+</button></div>';
        }).join('') + '</div>').join('') : '<div class="card"><p class="muted small">' + t('pp.noAlt') + '</p></div>'}</div>
</section></div>`;
    N.view(html, PS._id === id);
    PS._id = id;
    N.setLd({ '@context': 'https://schema.org', '@type': 'Product', name: p.name + ', ' + N.packEn(p), brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined, category: N.C[p.cat] ? N.C[p.cat].name : undefined, description: window.NARX_DATA.DESCRIPTIONS[p.fam] || '', image: 'brand/og-image.png' });
    document.title = N.pname(p) + ', ' + N.pack(p) + ' — NARX';
    N.setMeta(N.pname(p) + ' ' + N.pack(p) + ' · ' + t('pp.offersT', { n: st.count }) + ' · ' + t('demo.tag'));
    app().querySelectorAll('[data-sort]').forEach(b => b.addEventListener('click', () => { PS.sort = b.dataset.sort; R.product(id); }));
    app().querySelectorAll('[data-per]').forEach(b => b.addEventListener('click', () => { PS.period = +b.dataset.per; R.product(id); }));
    if (per) N.lineChart(document.getElementById('histFig'), { label: t('pp.histT') + ': ' + N.pname(p), series: [{ pts: per.h.series.map(x => ({ t: x.t, v: x.med, n: x.n, lo: x.lo, hi: x.hi })), color: 'var(--green)', w: 2.6 }], band: per.h.series.map(x => ({ t: x.t, lo: x.lo, hi: x.hi })), tipFmt: x => t('chart.median', { p: N.uzs(x.v) }) + ' · ' + t('chart.range', { a: N.fmt(x.lo), b: N.fmt(x.hi) }) + ' · ' + N.pl(x.n, 'w.obs') });
    document.getElementById('repBtn').addEventListener('click', () => N.reportPrice(p.id));
    app().querySelectorAll('[data-flag]').forEach(b => b.addEventListener('click', () => N.reportPrice(p.id, b.dataset.flag, true)));
  };
  N.reportPrice = function (pid, sid, incorrect) {
    const p = N.P[pid], stores = N.stores.filter(s => N.usable(s));
    const box = N.modal('<h3 id="modalTitle">' + (incorrect ? t('rp.titleWrong') : t('rp.title')) + '</h3><p class="small muted" style="margin:6px 0 16px"><b>' + esc(N.pname(p) + ', ' + N.pack(p)) + '.</b> ' + t('rp.intro') + '</p>' +
      '<form id="repF" class="stack-m" novalidate>' + (incorrect ? '<label class="f"><span>' + t('rp.what') + '</span><select id="rReason"><option value="price">' + t('rp.r1') + '</option><option value="stock">' + t('rp.r2') + '</option><option value="wrong">' + t('rp.r3') + '</option><option value="closed">' + t('rp.r4') + '</option></select></label>' : '') +
      '<label class="f"><span>' + t('c.store') + '</span><select id="rStore">' + stores.map(s => '<option value="' + s.id + '"' + (s.id === sid ? ' selected' : '') + '>' + esc(N.sname(s) + ' — ' + N.dn(s.district)) + '</option>').join('') + '</select></label>' +
      '<label class="f" id="rPriceL"><span>' + t('rp.price') + '</span><input id="rPrice" type="number" inputmode="numeric" min="1" step="100" placeholder="14500"></label><div class="err" id="rErr" role="alert"></div>' +
      '<label class="f"><span>' + t('rp.note') + '</span><textarea id="rNote" placeholder="' + esc(t('rp.notePh')) + '" maxlength="500"></textarea></label>' +
      '<div class="row end"><button type="button" class="btn" data-close>' + t('c.cancel') + '</button><button class="btn pri">' + t('rp.submit') + '</button></div></form>');
    const reasonSel = box.querySelector('#rReason');
    const sync = () => { box.querySelector('#rPriceL').hidden = !!reasonSel && reasonSel.value !== 'price'; };
    if (reasonSel) reasonSel.addEventListener('change', sync); sync();
    box.querySelector('#repF').addEventListener('submit', e => {
      e.preventDefault();
      const reason = reasonSel ? reasonSel.value : 'price', price = +box.querySelector('#rPrice').value, s = box.querySelector('#rStore').value, err = box.querySelector('#rErr');
      if (reason === 'price') {
        if (!price || price <= 0 || !isFinite(price)) { err.textContent = t('rp.errPrice'); return; }
        if (price > 5e7) { err.textContent = t('rp.errHigh'); return; }
      }
      const med = N.stats(pid).med, reasonTxt = reasonSel ? reasonSel.options[reasonSel.selectedIndex].text : '';
      S.queue.unshift({ id: N.uid('sub'), user: 'you', p: pid, s, price: reason === 'price' ? price : null, reason, t: Date.now(), note: [reasonTxt, box.querySelector('#rNote').value.trim()].filter(Boolean).join(' — '), state: 'pending' });
      N.save(); N.closeModal();
      N.toast(med && reason === 'price' && Math.abs(price / med - 1) > 0.5 ? t('rp.okWarn') : t('rp.ok'), 'ok');
    });
  };

  /* ---------- STORES ---------- */
  const SF = { type: '', product: '' };
  R.stores = function () {
    const d = S.district;
    const stores = N.stores.filter(s => !s.real && N.usable(s) && (!SF.type || s.ret.type === SF.type)).sort((a, b) => ((d && a.district !== d) - (d && b.district !== d)) || a.district.localeCompare(b.district));
    const prod = SF.product ? N.P[SF.product] : null;
    const staples = ['milk-toza-1l', 'eggs-c1-10', 'rice-devzira-1kg', 'oil-sunflower-1l', 'potatoes-1kg', 'bread-non'];
    let finder = '';
    if (prod) {
      const offers = N.offers(prod.id).filter(o => !SF.type || o.s.ret.type === SF.type).sort((a, b) => ((d && a.s.district !== d) - (d && b.s.district !== d)) || (a.fresh === 'outdated') - (b.fresh === 'outdated') || a.price - b.price);
      finder = '<div class="tbl" style="margin-top:14px"><table class="stack"><thead><tr><th>' + t('c.store') + '</th><th>' + t('c.district') + '</th><th class="r">' + t('c.price') + '</th><th class="r">' + t('c.unitPrice') + '</th><th>' + t('c.updatedCol') + '</th></tr></thead><tbody>' +
        (offers.length ? offers.map(o => '<tr class="' + (o.fresh === 'outdated' ? 'old' : '') + '"><td><b>' + esc(N.rname(o.s.ret)) + '</b><br><span class="tiny muted">' + esc(N.branch(o.s)) + '</span></td><td>' + esc(N.where(o.s)) + (d && d === o.s.district ? ' <span class="chip verified plain">' + t('s.yourArea') + '</span>' : '') + '</td><td class="r num"><b>' + N.uzs(o.price) + '</b></td><td class="r num">' + (isFinite(o.unit) ? N.uzs(o.unit) + ' / ' + esc(N.unitInfo(prod).label) : '—') + '</td><td>' + N.freshChip(o.o.t, o.o) + '</td></tr>').join('') : '<tr><td colspan="5" class="muted">' + t('st.noOne') + '</td></tr>') + '</tbody></table></div>';
    }
    const html = `<style>.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}.scard{display:flex;flex-direction:column;gap:10px}
.mapph{border:1.5px dashed var(--line);border-radius:10px;padding:10px;font-size:13px;color:var(--muted);display:flex;gap:8px;align-items:center}</style>
<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / ${t('nav.stores')}</div><h1 style="font-size:clamp(30px,4vw,44px)">${d ? t('st.title', { d: esc(N.dn(d)) }) : t('st.titleMe')}</h1>
<p class="muted" style="margin-top:8px;max-width:72ch">${t('st.introReal', { r: N.retailers.filter(r => r.real && !r.noData).length })} ${t('st.intro', { n: stores.length, d: new Set(stores.map(s => s.district)).size })}</p>
<div class="grid3" style="margin-top:18px">
<label class="f"><span>${t('st.area')}</span><select id="sfD">${distOpts(d)}</select></label>
<label class="f"><span>${t('cp.type')}</span><select id="sfT"><option value="">${t('cp.allTypes')}</option>${['chain', 'independent', 'bazaar'].map(ty => '<option value="' + ty + '"' + (SF.type === ty ? ' selected' : '') + '>' + t('tys.' + ty) + '</option>').join('')}</select></label>
<label class="f"><span>${t('st.find')}</span><select id="sfP"><option value="">${t('st.any')}</option>${N.products.filter(p => N.byP.has(p.id)).sort((a, b) => N.pname(a).localeCompare(N.pname(b))).map(p => '<option value="' + esc(p.id) + '"' + (p.id === SF.product ? ' selected' : '') + '>' + esc(N.pname(p) + ', ' + N.pack(p)) + '</option>').join('')}</select></label></div>
${prod ? '<h2 style="font-size:22px;margin-top:26px">' + esc(N.pname(prod) + ', ' + N.pack(prod)) + '</h2>' + finder : ''}</div>
<div class="wrap stack-l" style="padding:24px max(4vw,16px) 0">${N.realRetailersHtml ? N.realRetailersHtml() : ''}<div><h2 style="font-size:24px">${t('rs.demoT')}</h2><p class="muted small" style="margin-top:6px">${t('rs.demoD')} ${N.demoTag()}</p></div></div>
<div class="wrap" style="padding:16px max(4vw,16px) 72px"><div class="sgrid">${stores.map(s => {
      const latest = staples.map(pid => N.priceAt(pid, s.id, false)).filter(Boolean);
      const count = N.products.filter(p => N.byPS.has(p.id + '|' + s.id)).length;
      let last = 0; N.products.forEach(p => { const l = N.byPS.get(p.id + '|' + s.id); if (l) last = Math.max(last, l[l.length - 1].t); });
      return '<article class="card scard reveal"><div class="row between"><div><h3>' + esc(N.rname(s.ret)) + '</h3><div class="tiny muted">' + esc(N.fname(s.ret.format)) + ' · ' + esc(N.branch(s)) + '</div></div>' + (d === s.district ? '<span class="chip verified plain">' + t('s.yourArea') + '</span>' : '') + '</div>' +
        '<div class="small"><b>' + esc(t('st.districtW', { d: N.dn(s.district) })) + '</b><br><span class="muted">' + (s.address ? esc(s.address) : t('st.addrPending')) + '</span></div>' +
        '<div class="mapph"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/></svg>' + (s.coords ? t('st.mapOk') : t('st.mapPending')) + '</div>' +
        '<div class="small">' + t('st.tracked', { n: count, t: last ? esc(N.ago(last)) : '—' }) + '</div>' +
        (s.ret.type === 'bazaar' ? '<div class="tiny" style="color:var(--warn);font-weight:650">' + t('bz.bargain') + '</div>' : '') +
        '<div style="border-top:1px solid var(--line);padding-top:8px">' + latest.slice(0, 4).map(o => '<div class="row between small" style="padding:3px 0;flex-wrap:nowrap"><span>' + esc(N.pname(N.P[o.p]) + ' ' + N.pack(N.P[o.p])) + '</span><span class="num"><b>' + N.uzs(o.price) + '</b></span></div>').join('') + (latest.length ? '' : '<span class="small muted">' + t('st.noStaples') + '</span>') + '</div></article>';
    }).join('')}</div><div style="margin-top:18px">${N.noticeHtml()}</div></div>`;
    N.view(html, true);
    document.getElementById('sfD').addEventListener('change', e => { N.setDistrict(e.target.value); R.stores(); });
    document.getElementById('sfT').addEventListener('change', e => { SF.type = e.target.value; R.stores(); });
    document.getElementById('sfP').addEventListener('change', e => { SF.product = e.target.value; R.stores(); });
  };

  /* ---------- SMART BASKET ---------- */
  const BS = { common: false, added: null };
  R.basket = function () {
    const b = N.basket(), items = N.basketItems(), o = S.opt, opt = { area: o.area, freshOnly: o.freshOnly };
    let byStore = items.length ? N.basketByStore(items, opt) : [], commonIds = null;
    if (BS.common && byStore.length) { commonIds = items.filter(it => byStore.every(x => !x.missing.includes(it.p))).map(it => it.p); byStore = N.basketByStore(items.filter(it => commonIds.includes(it.p)), opt); }
    const full = byStore.filter(x => x.full);
    const cheapest = full.length ? full.reduce((a, x) => (x.total < a.total ? x : a)) : null, dearest = full.length ? full.reduce((a, x) => (x.total > a.total ? x : a)) : null;
    const res = items.length ? N.optimize(items, o) : null, unitsN = items.reduce((a, i) => a + i.q, 0);
    const itemRow = it => {
      const p = N.P[it.p], st = N.stats(it.p, { district: o.area });
      return '<div class="brow' + (BS.added === p.id ? ' reveal' : '') + '" data-row="' + esc(p.id) + '">' + N.icon(p, 52) + '<div class="bn"><a href="#p-' + esc(p.id) + '"><b>' + esc(N.pname(p)) + '</b></a><div class="tiny muted">' + esc(N.brand(p) + ' · ' + N.pack(p)) + '</div>' +
        '<div class="tiny">' + (st.count ? t('bk.from', { p: '<b class="num">' + N.uzs(st.min * it.q) + '</b>', q: it.q, s: N.pl(st.count, 'w.store') }) : '<span style="color:var(--warn)">' + (o.area ? t('bk.noRecentIn', { d: esc(N.dn(o.area)) }) : t('c.noRecent')) + '</span>') + '</div></div>' +
        '<div class="qty" role="group" aria-label="' + esc(t('bk.qty', { p: N.pname(p) })) + '"><button class="btn sm icon" data-dec="' + esc(p.id) + '" aria-label="' + t('bk.dec') + '"' + (it.q <= 1 ? ' disabled' : '') + '>−</button><input type="number" min="1" max="99" value="' + it.q + '" data-qty="' + esc(p.id) + '" aria-label="' + esc(t('bk.qty', { p: N.pname(p) })) + '"><button class="btn sm icon" data-inc="' + esc(p.id) + '" aria-label="' + t('bk.inc') + '">+</button></div>' +
        '<button class="btn sm ghost danger" data-rm="' + esc(p.id) + '">' + t('bk.remove') + '</button></div>';
    };
    BS.added = null;
    const planHtml = (r, title) => {
      if (!r) return '<div class="card"><h4>' + title + '</h4><p class="muted small">' + t('opt.noneArea') + '</p></div>';
      const by = {}; r.pick.forEach((x, i) => { if (x) (by[x.s.id] = by[x.s.id] || []).push({ it: items[i], v: x.v }); });
      const miss = r.pick.map((x, i) => (x ? null : items[i])).filter(Boolean);
      return '<div class="card stack-s"><div class="row between"><h4>' + title + '</h4><span class="chip plain">' + N.pl(r.visits, 'w.store') + '</span></div>' +
        '<div style="font-size:28px;font-weight:800;letter-spacing:-.02em" class="num">' + N.uzs(r.goods) + '</div><div class="tiny muted">' + t('opt.goodsFor', { c: r.cov, m: items.length }) + (r.extraCost ? ' · ' + t('opt.plusExtra', { x: N.uzs(r.extraCost) }) : '') + '</div>' +
        Object.keys(by).map(sid => '<div style="border-top:1px solid var(--line);padding-top:8px"><b class="small">' + esc(N.sname(N.ST[sid])) + '</b> <span class="tiny muted">' + esc(N.where(N.ST[sid])) + '</span>' + by[sid].map(x => '<div class="row between tiny" style="flex-wrap:nowrap"><span>' + x.it.q + ' × ' + esc(N.pname(N.P[x.it.p])) + '</span><span class="num">' + N.uzs(x.v) + '</span></div>').join('') + '</div>').join('') +
        (miss.length ? '<div class="tiny" style="color:var(--warn)">' + t('opt.notAvail', { x: miss.map(x => esc(N.pname(N.P[x.p]))).join(', ') }) + '</div>' : '') + '</div>';
    };
    let verdict = '';
    if (res && res.single && res.bestSplit) {
      const s1 = res.single, sp = res.bestSplit;
      if (sp.cov > s1.cov) verdict = t('opt.vMore', { n: sp.cov - s1.cov });
      else {
        const g = s1.goods - sp.goods, net = g - sp.extraCost;
        verdict = net > 0 ? t('opt.vNet', { s: sp.visits, g: N.uzs(g), x: N.uzs(sp.extraCost), n: N.uzs(net) }) + (res.best && res.best.visits === 1 ? ' ' + t('opt.vConv') : '') : t('opt.vNo', { s: sp.visits, g: N.uzs(Math.max(0, g)), x: N.uzs(sp.extraCost) });
      }
    } else if (res && res.single) verdict = o.max > 1 ? t('opt.vOne') : t('opt.vAllow');
    const html = `<style>.bgrid{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:24px;align-items:start}@media(max-width:980px){.bgrid{grid-template-columns:minmax(0,1fr)}}
.brow{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line);transition:opacity .2s,transform .2s}
.brow.out{opacity:0;transform:translateX(16px)}.brow a{text-decoration:none}.qty{display:flex;gap:4px;align-items:center}.qty input{width:58px;text-align:center;min-height:36px;padding:4px}
@media(max-width:600px){.brow{grid-template-columns:auto minmax(0,1fr)}.brow .qty{grid-column:2}.brow>.btn{grid-column:2;justify-self:start}}
.sbox.small{border-radius:14px;padding:5px 5px 5px 12px}
.cov{display:flex;align-items:center;gap:8px}.cov .track{width:70px;height:8px;border-radius:4px;background:var(--sunk);overflow:hidden}.cov .track span{display:block;height:100%;background:var(--green)}
input[type=range]{width:100%;accent-color:var(--green);min-height:32px}.sumbig{font-size:32px;font-weight:800;letter-spacing:-.025em}</style>
<div class="wrap page-head"><div class="crumbs"><a href="#home">${t('nav.home')}</a> / ${t('nav.basket')}</div>
<div class="row between"><h1 style="font-size:clamp(30px,4vw,44px)">${t('bk.title')}</h1>${items.some(i => !N.P[i.p].real) ? N.demoTag(t('bk.mixedTag')) : ''}</div>
<p class="muted" style="margin-top:8px;max-width:72ch">${t('bk.intro')}</p></div>
<div class="wrap bgrid" style="padding:16px max(4vw,16px) 0">
<section class="card" aria-label="${esc(t('bk.list'))}">
  <div class="row between"><div class="row" style="gap:8px"><label class="sr" for="bSel">${t('bk.list')}</label><select id="bSel" style="width:auto;min-width:200px">${S.baskets.map(x => '<option value="' + x.id + '"' + (x.id === b.id ? ' selected' : '') + '>' + esc(N.bname(x)) + ' (' + x.items.length + ')</option>').join('')}</select>
  <button class="btn sm" id="bNew">${t('bk.new')}</button><button class="btn sm ghost" id="bRen">${t('bk.rename')}</button>${S.baskets.length > 1 ? '<button class="btn sm ghost danger" id="bDel">' + t('bk.delete') + '</button>' : ''}</div>
  <span class="tiny muted">${N.sync && N.sync.state === 'on' ? t('sync.on') : t('bk.saved')}</span></div>
  <div style="margin-top:16px"><form class="sbox small" role="search" onsubmit="return false">${SEARCH_SVG}<label class="sr" for="bAdd">${t('bk.addLabel')}</label><input id="bAdd" type="search" autocomplete="off" placeholder="${esc(t('bk.addPh'))}" role="combobox" aria-expanded="false" aria-controls="bAdd-l"><div class="sugg" id="bAdd-l" role="listbox" hidden></div></form></div>
  <div id="bRows">${items.length ? items.map(itemRow).join('') : '<div class="empty"><h3>' + t('bk.empty') + '</h3><p>' + t('bk.emptyD') + '</p><p class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn sm pri" id="bExR">' + t('bk.loadReal') + '</button>' + (N.demoOn() ? '<button class="btn sm" id="bEx">' + t('bk.loadEx') + '</button>' : '') + '</p></div>'}</div>
  ${items.length ? '<p class="tiny muted" style="margin-top:10px"><button class="btn sm ghost" id="bExR2">' + t('bk.loadReal') + '</button></p>' : ''}
</section>
<aside class="card stack-m sticky" aria-label="${esc(t('bk.summary'))}"><h3>${t('bk.summary')}</h3>
  <div class="row between small"><span>${t('bk.items')}</span><b>${t('bk.itemsV', { p: items.length, u: unitsN })}</b></div>
  ${cheapest ? '<div><div class="tiny muted">' + t('bk.cheapest') + (commonIds ? ' (' + t('bk.lfl') + ')' : '') + '</div><div class="sumbig num" style="color:var(--green)">' + N.uzs(cheapest.total) + '</div><div class="small">' + esc(N.sname(cheapest.s)) + ' · ' + esc(N.where(cheapest.s)) + '</div></div>' +
        (dearest && dearest !== cheapest ? '<div class="row between small"><span>' + t('bk.dearest') + '</span><b class="num">' + N.uzs(dearest.total) + '</b></div><div class="row between small"><span>' + t('bk.difference') + '</span><b class="num" style="color:var(--green)">' + N.uzs(dearest.total - cheapest.total) + ' (' + ((dearest.total / cheapest.total - 1) * 100).toFixed(0) + '%)</b></div>' : '')
        : items.length ? '<div class="notice warn">' + t('bk.noSingle') + '</div>' : ''}
  <div class="row between small"><span>${t('bk.fullStores')}</span><b>${t('bk.nOfM', { n: full.length, m: byStore.length })}</b></div>
  <label class="row small" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" id="optFresh" ${o.freshOnly ? 'checked' : ''}> ${t('bk.ignoreOld')}</label>
  <label class="row small" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" id="optCommon" ${BS.common ? 'checked' : ''}> ${t('bk.lflOpt')}</label>
  ${N.noticeHtml()}
</aside></div>
<div class="wrap stack-l" style="padding:28px max(4vw,16px) 72px">
<section aria-labelledby="bcT"><div class="row between"><h2 id="bcT" style="font-size:24px">${t('bk.byStore')}</h2>
<label class="row small" style="gap:8px">${t('bk.area')} <select id="optArea" style="width:auto">${distOpts(o.area)}</select></label></div>
${commonIds ? '<p class="small muted" style="margin-top:6px">' + (commonIds.length ? t('bk.lflNote', { n: commonIds.length, m: items.length }) : t('bk.lflNone')) + '</p>' : ''}
${byStore.length && !full.length ? '<div class="notice warn" style="margin-top:10px"><span>' + t('bk.noFullNote') + '</span></div>' : ''}
${byStore.length ? `<div class="tbl" style="margin-top:14px"><table class="stack"><thead><tr><th>${t('c.store')}</th><th>${t('c.district')}</th><th>${t('bk.cov')}</th><th class="r">${t('bk.total')}</th><th class="r">${t('bk.vsCheap')}</th><th>${t('bk.missing')}</th><th>${t('bk.oldest')}</th></tr></thead><tbody>
${byStore.map((x, i) => `<tr class="${cheapest && x === cheapest ? 'best' : ''} reveal" style="animation-delay:${Math.min(i, 8) * 0.03}s"><td><b>${esc(N.rname(x.s.ret))}</b><br><span class="tiny muted">${esc(N.typeName(x.s.ret.type))} · ${esc(N.branch(x.s))}</span>${x.s.real ? '' : '<br>' + N.demoTag(t('demo.short'))}</td><td>${esc(N.where(x.s))}</td>
<td><span class="cov"><span class="track"><span style="width:${(x.have / (x.have + x.missing.length) * 100).toFixed(0)}%"></span></span><b>${x.have}/${x.have + x.missing.length}</b></span></td>
<td class="r num">${x.full ? '<b>' + N.uzs(x.total) + '</b>' : '<span class="muted">' + N.uzs(x.total) + '</span><br><span class="chip aging">' + t('bk.incomplete') + '</span>'}</td>
<td class="r num">${x.full && cheapest ? (x === cheapest ? '<span class="chip low">' + t('bk.cheapChip') + '</span>' : '+' + N.uzs(x.total - cheapest.total)) : '—'}</td>
<td class="small">${x.missing.length ? x.missing.map(pid => esc(N.pname(N.P[pid]))).join(', ') : '<span class="muted">' + t('bk.none') + '</span>'}</td><td>${N.freshChip(x.oldest)}</td></tr>`).join('')}
</tbody></table></div>` : '<div class="empty card"><p>' + (items.length ? t('bk.noStore') : t('bk.addToCompare')) + '</p></div>'}
</section>
${items.length ? `<section class="card" aria-labelledby="optT"><h2 id="optT" style="font-size:24px">${t('opt.title')}</h2>
<p class="muted small" style="margin-top:6px;max-width:82ch">${t('opt.intro')}</p>
<div class="grid3" style="margin-top:16px">
  <div><span class="small" style="font-weight:650;display:block;margin-bottom:6px">${t('opt.max')}</span><div class="seg" role="group" aria-label="${esc(t('opt.max'))}">${[1, 2, 3].map(n => '<button data-max="' + n + '" aria-pressed="' + (o.max === n) + '">' + n + '</button>').join('')}</div></div>
  <label class="f"><span>${t('opt.matters')} <b id="prL">${o.priority < 34 ? t('opt.lowest') : o.priority > 66 ? t('opt.conv') : t('opt.bal')}</b></span><input type="range" id="optPri" min="0" max="100" step="5" value="${o.priority}"><div class="row between tiny muted" style="font-weight:600"><span>${t('opt.lowest')}</span><span>${t('opt.conv')}</span></div></label>
  <label class="f"><span>${t('opt.area')}</span><select id="optArea2">${distOpts(o.area)}</select></label>
  <label class="f"><span>${t('opt.trip')}</span><input type="number" id="optTrip" min="0" step="1000" value="${o.trip}"></label>
  <label class="f"><span>${t('opt.mins')}</span><input type="number" id="optMins" min="0" step="5" value="${o.mins}"></label>
  <label class="f"><span>${t('opt.vot')}</span><input type="number" id="optVot" min="0" step="1000" value="${o.vot}"></label>
</div>
<div class="grid2" style="margin-top:18px">${planHtml(res.single, t('opt.single'))}${planHtml(res.best && res.best.visits > 1 ? res.best : res.bestSplit, res.best && res.best.visits > 1 ? t('opt.recSplit') : t('opt.split'))}</div>
${verdict ? '<div class="notice" style="margin-top:16px"><span><b>' + esc(verdict) + '</b></span></div>' : ''}
<details style="margin-top:14px"><summary class="small" style="cursor:pointer;font-weight:700">${t('opt.assT')}</summary><ul class="small muted" style="margin-top:8px">
<li>${esc(t('opt.a1', { t: N.uzs(o.trip), m: o.mins, v: o.vot ? t('opt.a1v', { v: N.uzs(o.vot) }) : t('opt.a1n'), x: N.uzs(res.extra) }))}</li>
<li>${esc(t('opt.a2', { w: res.w.toFixed(1) }))}</li><li>${t('opt.a3')}${o.freshOnly ? ' ' + t('opt.a3f') : ''}</li>
<li>${esc(t('opt.a4', { n: res.candidates }))}</li><li>${t('opt.a5')}</li></ul></details>
</section>` : ''}</div>`;
    N.view(html, true);
    const a = app();
    N.bindSearch(document.getElementById('bAdd'), { pickOnly: true, onPick: p => { BS.added = p.id; N.addToBasket(p.id, 1, { origin: 'page' }); R.basket(); setTimeout(() => { const i = document.getElementById('bAdd'); if (i) i.focus(); }, 0); } });
    const setQ = (pid, q) => { N.setQty(pid, q, 'page'); R.basket(); const f = a.querySelector('[data-qty="' + pid + '"]'); if (f) f.focus(); };
    a.querySelectorAll('[data-inc]').forEach(x => x.addEventListener('click', () => { const it = N.basket().items.find(i => i.p === x.dataset.inc); setQ(x.dataset.inc, it.q + 1); }));
    a.querySelectorAll('[data-dec]').forEach(x => x.addEventListener('click', () => { const it = N.basket().items.find(i => i.p === x.dataset.dec); setQ(x.dataset.dec, it.q - 1); }));
    a.querySelectorAll('[data-qty]').forEach(x => x.addEventListener('change', () => setQ(x.dataset.qty, parseInt(x.value, 10))));
    a.querySelectorAll('[data-rm]').forEach(x => x.addEventListener('click', () => {
      const pid = x.dataset.rm, row = a.querySelector('[data-row="' + pid + '"]');
      const done = () => { N.removeItem(pid, 'page'); R.basket(); N.toast(t('c.removed', { x: N.pname(N.P[pid]) }), '', { label: t('cart.undo'), fn: () => N.undoRemove() }); };
      if (row && !matchMedia('(prefers-reduced-motion: reduce)').matches) { row.classList.add('out'); setTimeout(done, 200); } else done();
    }));
    const ex = document.getElementById('bEx'); if (ex) ex.addEventListener('click', () => { const bb = N.basket(); bb.items = N.EXAMPLE_BASKET.map(([p, q]) => ({ p, q })); bb.updated = Date.now(); N.basketChanged('page'); R.basket(); });
    const loadReal = async () => {
      const list = N.realExampleBasket ? N.realExampleBasket() : [];
      if (!list.length) { N.toast(t('bk.realNone'), 'warn'); return; }
      const cur = N.basket();
      if (cur.items.length && !(await N.confirm({ title: t('bk.realT'), body: t('bk.realD', { n: list.length }), ok: t('bk.realOk') }))) return;
      const id = N.uid('b'); S.baskets.push({ id, name: t('bk.realName'), items: list.map(([p, q]) => ({ p, q })), updated: Date.now() }); S.active = id; N.basketChanged('page'); R.basket(); N.toast(t('bk.realDone'), 'ok');
    };
    ['bExR', 'bExR2'].forEach(k => { const e = document.getElementById(k); if (e) e.addEventListener('click', loadReal); });
    document.getElementById('bSel').addEventListener('change', e => { N.setActiveList(e.target.value, 'page'); R.basket(); });
    document.getElementById('bNew').addEventListener('click', () => N.nameDialog(t('dlg.newT'), t('bk.listN', { n: S.baskets.length + 1 }), name => { N.newList(name, 'page'); R.basket(); }));
    document.getElementById('bRen').addEventListener('click', () => N.nameDialog(t('dlg.renT'), N.bname(N.basket()), name => { const bb = N.basket(); bb.name = name; bb.updated = Date.now(); N.basketChanged('page'); R.basket(); }));
    const del = document.getElementById('bDel'); if (del) del.addEventListener('click', async () => {
      const ok = await N.confirm({ title: t('dlg.delT', { n: N.bname(N.basket()) }), body: t('dlg.delD', { n: N.basket().items.length }), ok: t('dlg.delBtn'), danger: true });
      if (ok) { const gone = S.active; S.baskets = S.baskets.filter(x => x.id !== gone); S.active = S.baskets[0].id; (S.deletedLists = S.deletedLists || []).push(gone); N.basketChanged('page'); R.basket(); }
    });
    const upd = (k, v) => { S.opt[k] = v; N.save(); R.basket(); };
    document.getElementById('optFresh').addEventListener('change', e => upd('freshOnly', e.target.checked));
    document.getElementById('optCommon').addEventListener('change', e => { BS.common = e.target.checked; R.basket(); });
    document.getElementById('optArea').addEventListener('change', e => upd('area', e.target.value));
    const g = id => document.getElementById(id);
    if (g('optArea2')) {
      g('optArea2').addEventListener('change', e => upd('area', e.target.value));
      a.querySelectorAll('[data-max]').forEach(x => x.addEventListener('click', () => upd('max', +x.dataset.max)));
      g('optPri').addEventListener('input', e => { g('prL').textContent = e.target.value < 34 ? t('opt.lowest') : e.target.value > 66 ? t('opt.conv') : t('opt.bal'); });
      g('optPri').addEventListener('change', e => upd('priority', +e.target.value));
      [['optTrip', 'trip'], ['optMins', 'mins'], ['optVot', 'vot']].forEach(([id, k]) => g(id).addEventListener('change', e => upd(k, Math.max(0, Math.min(1e7, +e.target.value || 0)))));
    }
  };
  N.nameDialog = function (title, val, cb) {
    const bx = N.modal('<h3 id="modalTitle">' + esc(title) + '</h3><form id="nmF" class="stack-m" style="margin-top:14px"><label class="f"><span>' + t('dlg.name') + '</span><input type="text" id="nmI" maxlength="40" value="' + esc(val) + '" required></label><div class="row end"><button type="button" class="btn" data-close>' + t('c.cancel') + '</button><button class="btn pri">' + t('c.save') + '</button></div></form>');
    bx.querySelector('#nmF').addEventListener('submit', e => { e.preventDefault(); const v = bx.querySelector('#nmI').value.trim(); if (!v) return; N.closeModal(); cb(v); });
  };
  R.notFound = function () {
    N.view('<div class="wrap empty" style="padding:96px 16px">' + N.mark(64).replace('class="logo-svg"', 'class="logo-svg" style="margin:0 auto 16px;opacity:.5"') + '<h1 style="font-size:36px">' + t('nf.title') + '</h1><p style="margin-top:10px">' + t('nf.d') + '</p><p style="margin-top:20px"><a class="btn pri" href="#home">' + t('nf.home') + '</a> <a class="btn" href="#compare">' + t('search.label') + '</a></p></div>');
  };
})();
