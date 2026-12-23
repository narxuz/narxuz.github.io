/* NARX tools on the home page: the map of shops at night, a question and its real answer, the Telegram bot, the whole basket, analytics. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, t = N.t;
  const PLANE = '<svg class="bt-plane" viewBox="0 0 120 104" aria-hidden="true" focusable="false"><path d="M4 47 114 4 96 98 60 71 42 90 38 62Z" fill="#fff"/><path d="M38 62 96 20 52 66 42 90Z" fill="#BFE3F7"/><path d="M4 47 114 4 38 62Z" fill="#fff"/><path d="M52 66 60 71 42 90Z" fill="#8FCBEC"/></svg>';
  const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const low1 = s => (S.lang === 'ru' && /^[А-ЯЁ][а-яё]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

  // a real question with a real answer: a product of every day that several chains sell
  function sample() {
    const same = N.sameGoods(), KIND = ['milk', 'tea', 'coffee', 'chocolate', 'water', 'juice', 'pasta'];
    for (const k of KIND) { const x = same.find(q => q.p.type === k); if (x) return x; } return same[0];
  }
  function chat() {
    const x = sample(); if (!x) return ''; const q = t('bt.q', { p: low1(N.cardName(x.p)) }), c = x.st.chains;
    return '<div class="bt-chat"><button type="button" class="bt-me" data-ask="' + esc(q) + '">' + esc(q) + '</button><div class="bt-it"><p>' + t('bt.a', { r: '<b>' + esc(N.rname(c[0].s.ret)) + '</b>' }) + '</p><ul>' +
      c.map((o, i) => '<li' + (i ? '' : ' class="low"') + '>' + N.rmark(o.s.ret) + '<b class="num">' + N.fmt(o.price) + ' ' + t('cur') + '</b></li>').join('') + '</ul></div></div>';
  }
  // three plain facts about today's prices
  function facts() {
    const cur = N.obs.filter(o => o.real && N.obsFresh(o) !== 'outdated'), d = cur.filter(o => o.discount > 0).map(o => o.discount);
    return '<dl class="rs">' + [[N.fmt(cur.length), 'home.rs1'], [d.length ? Math.round(N.median(d)) + '%' : '—', 'home.rs2'], [d.length ? Math.max.apply(null, d) + '%' : '—', 'home.rs3']].map(([v, k]) => '<div><dt>' + t(k) + '</dt><dd class="num">' + v + '</dd></div>').join('') + '</dl>';
  }
  // how much dearer the same product usually is in the dearest chain (the middle one of all shared goods)
  const usualGap = N.usualGap = () => { const v = N.products.filter(p => p.real).map(p => N.stats(p.id)).filter(s => s.chains && s.chains.length > 1).map(s => (s.chains[s.chains.length - 1].price / s.chains[0].price - 1) * 100); return v.length ? Math.round(N.median(v)) : null; };

  N.bentoHtml = function () {
    const tips = (N.assistant ? N.assistant.T.chips[{ en: 0, ru: 1, uz: 2 }[S.lang] || 0] : []).slice(0, 3), gap = usualGap();
    return `<section class="band btband" aria-labelledby="btT"><div class="wrap"><div class="sh"><h2 id="btT">${t('bt.title')}</h2><p>${t('bt.sub')}</p></div>
<div class="bt">
  <div class="bt-c bt-map" id="locTeaser" data-nosnow>${N.locTeaserHtml ? N.locTeaserHtml() : ''}</div>
  <div class="bt-c bt-ask" data-nosnow><h3 class="fxh" id="askT">${t('ask.title')}</h3>${chat()}<div class="bt-tips" role="group" aria-label="${esc(t('ask.try'))}">${tips.map(q => '<button type="button" class="pill" data-ask="' + esc(q) + '">' + esc(q) + '</button>').join('')}</div><button type="button" class="btn pri" data-ask="">${t('ask.cta')}</button></div>
  <a class="bt-c bt-tg" href="${N.BOT_URL}" target="_blank" rel="noopener" data-nosnow>${PLANE}<h3 class="fxh">${t('tg.open')}</h3><p>${t('bt.tgD')}</p><span class="bt-go">@narxuzb_bot ${ARROW}</span></a>
  <div class="bt-c bt-bk" data-nosnow><div class="stack-m"><h3 class="fxh" id="bkT">${t('home.basketT')}</h3><p class="muted">${t('home.basketD')}</p><a class="btn pri" href="#basket">${t('home.basketCta')}</a></div>${N.staplesTeaserHtml ? N.staplesTeaserHtml() : ''}</div>
  <div class="bt-c bt-an" data-nosnow><b class="bt-n num">${gap == null ? '' : gap + '%'}</b><h3>${gap == null ? t('nav.insights') : t('bt.gap')}</h3>${facts()}<p class="tiny">${t('home.rsN')}</p><a class="btn" href="#insights">${t('home.insCta')}</a></div>
</div>
<div class="bt-low"><div><h3 class="fxh">${t('biz.title')}</h3><p class="muted">${t('biz.sub')} ${t('biz.realD')}</p><a class="btn sm" href="#business">${t('biz.cta')}</a></div>
  <div><h3 class="fxh">${t('home.coT')}</h3><p class="muted">${t('home.coD')}</p><ol class="bt-city"><li class="on">${t('home.coNow')}</li>${window.NARX_DATA.CITIES_PLANNED.map((c, i) => '<li>' + (i ? '' : '<small>' + t('home.coPlanned') + '</small> ') + esc(N.dn(c)) + '</li>').join('')}</ol></div></div>
<div class="bt-note">${N.noticeHtml()}</div></div></section>`;
  };
})();
