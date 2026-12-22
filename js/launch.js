/* Launch basics: Terms of use, Privacy, Feedback pages; the Uzbek Cyrillic script option; the admin demo-data switch. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, t = N.t, R = N.routes;
  const EMAIL = 'abduhakimhakimov5@gmail.com';
  const UPDATED = Date.UTC(2026, 11, 11);

  /* ---------- legal pages ---------- */
  function legal(kind) {
    const secs = t(kind === 'terms' ? 'lg.termsS' : 'lg.privS').split('\n\n').map(b => { const [h, ...p] = b.split('\n'); return '<section class="stack-s"><h2 class="h3">' + esc(h) + '</h2>' + p.map(x => x.startsWith('• ') ? '<li>' + esc(x.slice(2)) + '</li>' : '<p>' + esc(x) + '</p>').join('').replace(/(<li>.*?<\/li>)+/g, m => '<ul class="lg-ul">' + m + '</ul>') + '</section>'; }).join('');
    N.view('<div class="wrap stack-l lg" style="padding-top:28px;padding-bottom:64px;max-width:760px"><style>.lg p,.lg li{max-width:68ch;line-height:1.6}.lg-ul{padding-left:20px;display:grid;gap:6px}</style>' +
      '<header class="stack-s"><span class="kicker">NARX</span><h1>' + t(kind === 'terms' ? 'lg.termsT' : 'lg.privT') + '</h1><p class="tiny muted">' + t('lg.updated', { d: N.date(UPDATED) }) + '</p></header>' +
      '<div class="notice"><span>' + t('lg.review') + '</span></div>' + secs.replace(/\{email\}/g, '<a href="mailto:' + EMAIL + '">' + EMAIL + '</a>') +
      '<p class="small"><a href="#' + (kind === 'terms' ? 'privacy' : 'terms') + '">' + t(kind === 'terms' ? 'lg.privT' : 'lg.termsT') + ' →</a> · <a href="#methodology">' + t('foot.data') + ' →</a></p></div>');
  }
  R.terms = () => legal('terms');
  R.privacy = () => legal('privacy');

  /* ---------- feedback (no server yet: the message goes from the visitor's own email app) ---------- */
  let lastPage = '#home';
  window.addEventListener('hashchange', e => { const from = (e.oldURL.split('#')[1] || 'home'); if (!/^feedback/.test(from)) lastPage = '#' + from; });
  R.feedback = function () {
    const kinds = ['bug', 'price', 'idea', 'other'];
    N.view(`<div class="wrap stack-l fb" style="padding-top:28px;padding-bottom:64px;max-width:720px">
<style>.fb .fld{display:grid;gap:6px}.fb .fld>span{font-weight:700;font-size:14px}.fb textarea{min-height:160px;font-size:16px}.fb input,.fb select{min-height:46px;font-size:16px}</style>
<header class="stack-s"><span class="kicker">${t('fb.kicker')}</span><h1>${t('fb.title')}</h1><p class="lead muted">${t('fb.lead')}</p></header>
<form id="fbF" class="card stack-m" style="padding:22px" novalidate>
<label class="fld"><span>${t('fb.kind')}</span><select id="fbK">${kinds.map(k => '<option value="' + k + '">' + t('fb.k.' + k) + '</option>').join('')}</select></label>
<label class="fld"><span>${t('fb.msg')}</span><textarea id="fbM" maxlength="2000" placeholder="${esc(t('fb.msgPh'))}" required></textarea></label>
<label class="fld"><span>${t('fb.page')}</span><input id="fbP" value="${esc(lastPage)}" maxlength="120"></label>
<label class="fld"><span>${t('fb.contact')} <span class="tiny muted">(${t('cl.optional')})</span></span><input id="fbC" maxlength="80" autocomplete="email" placeholder="${esc(t('fb.contactPh'))}"></label>
<p class="err" id="fbE" role="alert" style="color:var(--bad);font-weight:600"></p>
<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" type="submit">${t('fb.send')}</button><button class="btn" type="button" id="fbCopy">${t('fb.copy')}</button></div>
<p class="tiny muted">${t('fb.how', { e: EMAIL })}</p></form></div>`);
    const f = document.getElementById('fbF'), m = document.getElementById('fbM');
    const text = () => t('fb.k.' + document.getElementById('fbK').value) + '\n\n' + m.value.trim() + '\n\n' + t('fb.page') + ': ' + document.getElementById('fbP').value + '\n' + t('fb.contact') + ': ' + (document.getElementById('fbC').value || '—') + '\nNARX · ' + S.lang + ' · ' + navigator.userAgent.slice(0, 120);
    const ok = () => { if (!m.value.trim()) { document.getElementById('fbE').textContent = t('fb.eEmpty'); m.focus(); return false; } document.getElementById('fbE').textContent = ''; return true; };
    f.addEventListener('submit', e => { e.preventDefault(); if (!ok()) return; location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('NARX: ' + t('fb.k.' + document.getElementById('fbK').value)) + '&body=' + encodeURIComponent(text()); N.toast(t('fb.opened'), 'ok'); });
    document.getElementById('fbCopy').addEventListener('click', () => { if (ok()) N.copy(text(), t('fb.copied', { e: EMAIL })); });
  };

  /* ---------- Uzbek in Cyrillic script: the Uzbek interface, transliterated on screen ---------- */
  // Brand and store names, numbers, links and e-mail addresses stay as they are.
  const KEEP = new Set(['korzinka', 'makro', 'havas', 'baraka', 'market', 'magnit', 'tashkent', 'city', 'mahalla', 'go', 'coca-cola', 'claude.ai', 'claude', 'openstreetmap', 'github', 'telegram', 'uzs', 'csv', 'json', 'pdf', 'ai', 'faq']);
  let brands = null, phrases = null;
  // One-word brands, and the longer words of brands like "Ahmad Tea"; short words ("365 kun", "Altin Dan") are kept only inside the whole name
  const brandSet = () => {
    if (!brands) {
      brands = new Set(); const multi = new Set();
      N.products.forEach(p => { if (!p.brand) return; const w = String(p.brand).toLowerCase().split(/\s+/); if (w.length === 1) brands.add(w[0]); else { multi.add(p.brand); w.forEach(x => { if (x.length > 4) brands.add(x); }); } });
      ['salom', 'family', 'rich', 'mega', 'today', 'saber'].forEach(w => brands.delete(w));
      phrases = multi.size ? new RegExp('(' + Array.from(multi).sort((a, b) => b.length - a.length).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-z])', 'i') : null;
    }
    return brands;
  };
  const MAP = [["o‘", 'ў'], ["o'", 'ў'], ['oʻ', 'ў'], ['o`', 'ў'], ["g‘", 'ғ'], ["g'", 'ғ'], ['gʻ', 'ғ'], ['g`', 'ғ'], ['sh', 'ш'], ['ch', 'ч'], ['yo', 'ё'], ['yu', 'ю'], ['ya', 'я'], ['ye', 'е'],
    ['a', 'а'], ['b', 'б'], ['d', 'д'], ['e', 'е'], ['f', 'ф'], ['g', 'г'], ['h', 'ҳ'], ['i', 'и'], ['j', 'ж'], ['k', 'к'], ['l', 'л'], ['m', 'м'], ['n', 'н'], ['o', 'о'], ['p', 'п'], ['q', 'қ'], ['r', 'р'], ['s', 'с'], ['t', 'т'], ['u', 'у'], ['v', 'в'], ['x', 'х'], ['y', 'й'], ['z', 'з'], ['ʼ', 'ъ'], ['’', 'ъ'], ['c', 'с'], ['w', 'в']];
  function word(w) {
    const lw = w.toLowerCase();
    if (!/[a-z]/i.test(w) || KEEP.has(lw) || brandSet().has(lw) || /^[A-Z0-9]{2,4}$/.test(w) || /[@/]|\.(uz|com|ai|org|me|ru|net|html|json)\b/.test(w)) return w;
    const cp = w.match(/^([A-Z]{2,4})([a-z]+)$/); if (cp) return cp[1] + word(cp[2]); // NARXning
    for (const b of ['korzinka', 'makro', 'havas', 'baraka', 'magnit']) if (lw.startsWith(b) && lw.length > b.length && /^[a-z]+$/.test(lw.slice(b.length))) return w.slice(0, b.length) + word(w.slice(b.length)); // Korzinkada
    let out = '', i = 0;
    while (i < w.length) {
      let hit = null;
      for (const [a, b] of MAP) if (lw.startsWith(a, i)) { hit = [a, b]; break; }
      if (!hit) { out += w[i]; i++; continue; }
      let b = hit[1];
      if (hit[0] === 'e' && i === 0) b = 'э'; // word-initial e
      const up = w[i] !== lw[i];
      out += up ? (w.slice(i, i + hit[0].length) === w.slice(i, i + hit[0].length).toUpperCase() && hit[0].length > 1 && w.length > 1 && w === w.toUpperCase() ? b.toUpperCase() : b[0].toUpperCase() + b.slice(1)) : b;
      i += hit[0].length;
    }
    return out;
  }
  const keepWord = w => KEEP.has(w.toLowerCase()) || brandSet().has(w.toLowerCase()) || /^[A-Z0-9]{2,4}$/.test(w);
  const toCyr1 = s => s.replace(/[A-Za-zʼ’‘'`]+(?:[-.][A-Za-z]+)*/g, m => {
    if (/^['‘’`ʼ]+$/.test(m)) return m;
    const bs = m.match(/^([A-Za-z-]+)['’ʼ‘`]([a-z]+)$/); // NARX’dan, Korzinka’ning: brand stays Latin, the Uzbek ending is transliterated
    if (bs && keepWord(bs[1])) return bs[1] + word(bs[2]);
    return word(m);
  });
  N.toCyr = s => { brandSet(); s = String(s); return phrases ? s.split(phrases).map((x, i) => (i % 2 ? x : toCyr1(x))).join('') : toCyr1(s); };
  const done = new WeakMap();
  function cyrNode(n) {
    if (n.nodeType === 3) { const v = n.nodeValue; if (v && /[A-Za-z]/.test(v) && done.get(n) !== v) { const c = N.toCyr(v); done.set(n, c); if (c !== v) n.nodeValue = c; } return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|CODE|PRE|SVG|svg)$/.test(n.nodeName) || n.closest('[data-keep-latin],.logo,[data-logo]')) return;
    ['placeholder', 'aria-label', 'title', 'alt'].forEach(a => { const v = n.getAttribute && n.getAttribute(a); if (v && /[A-Za-z]/.test(v)) { const c = N.toCyr(v); if (c !== v) n.setAttribute(a, c); } });
    if (n.nodeName === 'INPUT' || n.nodeName === 'TEXTAREA') return; // what people type is left alone
    for (let c = n.firstChild; c; c = c.nextSibling) cyrNode(c);
  }
  let mo = null;
  N.cyr = () => S.lang === 'uz' && S.script === 'cyrl';
  function applyCyr() {
    if (mo) { mo.disconnect(); mo = null; }
    if (!N.cyr()) return;
    document.documentElement.lang = 'uz-Cyrl';
    cyrNode(document.body);
    mo = new MutationObserver(list => { mo.disconnect(); list.forEach(r => { if (r.type === 'characterData') cyrNode(r.target); else if (r.type === 'attributes') cyrNode(r.target); else r.addedNodes.forEach(cyrNode); }); mo.observe(document.body, OPTS); });
    const OPTS = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title', 'alt'] };
    mo.observe(document.body, OPTS);
  }
  N.applyCyr = applyCyr;
  // the language menu gets a fourth choice, "ЎЗ" (Uzbek, Cyrillic): the Uzbek texts, shown in Cyrillic
  const sel = document.getElementById('langSel');
  if (sel && !sel.querySelector('option[value="uzc"]')) { const o = document.createElement('option'); o.value = 'uzc'; o.textContent = 'ЎЗ'; o.setAttribute('data-keep-latin', ''); sel.appendChild(o); }
  const setLang0 = () => N.setLang; // app.js defines setLang after this file loads; wrap it lazily
  document.addEventListener('change', e => {
    if (e.target.id !== 'langSel') return;
    const v = e.target.value;
    e.stopImmediatePropagation();
    if (v === 'uzc') { S.script = 'cyrl'; setLang0()('uz'); }
    else { const was = N.cyr(); S.script = 'latn'; setLang0()(v); if (was) location.reload(); }
    e.target.value = N.cyr() ? 'uzc' : S.lang;
    applyCyr();
  }, true);
  window.addEventListener('load', () => { if (sel) sel.value = N.cyr() ? 'uzc' : S.lang; applyCyr(); });

  /* ---------- team mode: admin and business tools in menus on this device ---------- */
  const teamClass = () => document.documentElement.classList.toggle('team', N.team());
  teamClass();
  if (/[?&]team=[01]\b/.test(location.search)) N.save(); // ?team=1 / ?team=0 is remembered on this device
  document.addEventListener('click', e => {
    if (!e.target.closest('#clTeamMode')) return;
    S.opt.team = !(S.opt && S.opt.team); N.save(); teamClass(); N.go();
  });

  /* ---------- admin: demo data switch ---------- */
  document.addEventListener('click', e => {
    if (!e.target.closest('#admDemo')) return;
    S.opt.demo = !N.demoOn(); N.rebuild(); N.save(); teamClass(); N.go();
    const st = document.getElementById('demoStrip'); if (st) { st.dataset.i18n = 'demo.banner2'; st.textContent = t('demo.banner2'); st.hidden = !N.demoOn(); } N.toast(S.opt.demo ? 'Demo data shown in this browser' : 'Demo data hidden', 'ok');
  });
})();
