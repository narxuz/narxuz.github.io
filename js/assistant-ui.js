/* NARX assistant panel: launcher, conversation log, suggestion chips, optional Claude layer. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, A = N.assistant;
  const KEY = 'narx.asst';
  let st = { msgs: [], ctx: {}, open: false, claude: true };
  try { const v = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (v && Array.isArray(v.msgs)) st = Object.assign(st, v); } catch (e) { }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ msgs: st.msgs.slice(-40), ctx: st.ctx, open: st.open, claude: st.claude })); } catch (e) { } };
  const L = () => S.lang, tt = (k, v) => A.tt(L(), k, v);
  let sample = null, busy = false, ctl = null;

  const ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 8.5h7M8.5 11.5h4.5"/></svg>';
  document.querySelectorAll('.as-root').forEach(e => e.remove()); // the button that js/first.js put back
  const root = document.createElement('div'); root.className = 'as-root';
  root.innerHTML = '<button type="button" class="as-launch" id="asLaunch" aria-expanded="false" aria-controls="asPanel">' + ICON + '<span id="asLaunchL"></span></button>' +
    '<section class="as-panel" id="asPanel" role="dialog" aria-modal="false" aria-labelledby="asTitle" hidden>' +
    '<header class="as-top"><span class="as-mark" aria-hidden="true">' + ICON + '</span><div class="as-tt"><h2 id="asTitle"></h2><p id="asSub"></p></div>' +
    '<button type="button" class="as-ib" id="asNew"></button><button type="button" class="as-ib as-x" id="asClose"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>' +
    '<div class="as-log" id="asLog" role="log" aria-live="polite"></div>' +
    '<div class="as-chips" id="asChips"></div>' +
    '<form class="as-form" id="asForm" novalidate><label class="sr" for="asIn" id="asInL"></label><textarea id="asIn" rows="1" maxlength="500" autocomplete="off"></textarea><button type="submit" class="as-send" id="asSend"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg><span class="sr" id="asSendL"></span></button></form>' +
    '<div class="as-foot"><span id="asNote"></span><label class="as-cl" id="asCl" hidden><input type="checkbox" id="asClIn"> <span id="asClL"></span></label></div></section>';
  document.body.appendChild(root);
  const $ = id => document.getElementById(id);
  const panel = $('asPanel'), log = $('asLog'), input = $('asIn'), launch = $('asLaunch');

  function labels() {
    $('asLaunchL').textContent = tt('ui_launch'); launch.setAttribute('aria-label', tt('ui_launch')); launch.title = tt('ui_launch'); $('asTitle').textContent = tt('ui_title'); $('asSub').textContent = tt('ui_sub');
    $('asNew').textContent = tt('ui_clear'); $('asClose').setAttribute('aria-label', tt('ui_close')); input.placeholder = tt('ui_ph');
    $('asInL').textContent = tt('ui_ph'); $('asSendL').textContent = tt('ui_send'); $('asNote').textContent = tt('ui_note'); $('asClL').textContent = tt('ui_claude');
    log.setAttribute('aria-label', tt('ui_log'));
  }
  function bubble(m) {
    if (m.role === 'user') return '<div class="as-msg me"><span class="sr">' + esc(tt('ui_you')) + ': </span>' + esc(m.text) + '</div>';
    return '<div class="as-msg bot" lang="' + (m.lang === 'uz' ? 'uz-Latn' : m.lang || L()) + '">' + (m.html || '') + (m.via ? '<p class="as-via">' + esc(A.tt(m.lang || L(), 'claudeNote')) + '</p>' : '') + '</div>';
  }
  function render() {
    if (st.msgs.length === 1 && st.msgs[0].welcome && st.msgs[0].lang !== L()) st.msgs = [];
    if (!st.msgs.length) st.msgs.push({ role: 'assistant', text: '', html: '<p>' + esc(tt('hello')) + '</p>', lang: L(), chips: A.T.chips[{ en: 0, ru: 1, uz: 2 }[L()]].slice(0, 6), welcome: true });
    log.innerHTML = st.msgs.map(bubble).join('');
    const last = st.msgs[st.msgs.length - 1];
    chips(last && last.role === 'assistant' ? last.chips || [] : []);
    panel.classList.toggle('fresh', st.msgs.length === 1 && !!st.msgs[0].welcome); // before the first question the suggestions stand as a list
    toAnswer();
  }
  // a long answer is read from its beginning: the last question stands at the top; a short one is simply shown whole
  function toAnswer() {
    const all = log.querySelectorAll('.as-msg.me'), q = all[all.length - 1], end = log.scrollHeight - log.clientHeight;
    log.scrollTop = q ? Math.min(end, log.scrollTop + q.getBoundingClientRect().top - log.getBoundingClientRect().top - 14) : end;
  }
  function chips(list) { $('asChips').innerHTML = (list || []).slice(0, 6).map(c => '<button type="button" class="as-chip">' + esc(c) + '</button>').join(''); }
  function open(v) {
    st.open = v; save(); panel.hidden = !v; launch.setAttribute('aria-expanded', String(v)); root.classList.toggle('on', v);
    document.body.classList.toggle('as-open', v);
    if (v) { render(); setTimeout(() => input.focus({ preventScroll: true }), 30); A.claude().then(sm => { sample = sm; $('asCl').hidden = !sm; $('asClIn').checked = !!st.claude; }); }
    else launch.focus({ preventScroll: true });
  }
  N.openAssistant = function (q) { open(true); if (q) send(q); };

  async function send(text) {
    text = String(text || '').trim().slice(0, 500); if (!text || busy) return;
    const welcome = st.msgs.length === 1 && st.msgs[0].welcome; if (welcome) st.msgs = [];
    st.msgs.push({ role: 'user', text }); input.value = ''; autosize();
    let res;
    try { res = A.answer(text, st.ctx); } catch (e) { console.error(e); res = { kind: 'unknown', lang: L(), html: '<p>' + esc(A.tt(L(), 'unknown')) + '</p>', chips: [], ctx: st.ctx, refs: [] }; }
    st.ctx = res.ctx || st.ctx;
    const msg = { role: 'assistant', text: '', html: res.html, lang: res.lang, chips: res.chips, kind: res.kind };
    const useClaude = sample && st.claude && (res.kind === 'unknown' || res.kind === 'notfound');
    if (!useClaude) { msg.text = textOf(res.html); st.msgs.push(msg); save(); render(); if (res.action === 'added') N.badge(true); return; }
    // Claude layer: grounded in the same NARX data through tool calls
    busy = true; st.msgs.push({ role: 'assistant', text: '', html: '<p class="as-wait">' + esc(A.tt(res.lang, 'ui_thinking')) + '</p>', lang: res.lang, pending: true }); render();
    ctl = new AbortController();
    const hist = st.msgs.filter(m => !m.pending && (m.role === 'user' || m.text)).map(m => ({ role: m.role, text: m.role === 'user' ? m.text : m.text }));
    try {
      const out = await A.askClaude(hist, txt => { const p = st.msgs[st.msgs.length - 1]; if (p && p.pending) { p.html = A.mdToHtml(txt); log.lastElementChild.innerHTML = p.html; toAnswer(); } }, ctl.signal);
      st.msgs.pop(); st.msgs.push({ role: 'assistant', text: out, html: A.mdToHtml(out), lang: res.lang, chips: res.chips, via: 'claude' });
    } catch (e) {
      st.msgs.pop();
      if (e && e.code === 'not_granted') { sample = null; $('asCl').hidden = true; }
      msg.html = res.html + '<p class="as-via">' + esc(A.tt(res.lang, 'ui_claudeErr')) + '</p>'; msg.text = textOf(res.html); st.msgs.push(msg);
    } finally { busy = false; ctl = null; save(); render(); }
  }
  const textOf = html => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.replace(/\s+/g, ' ').trim().slice(0, 1200); };
  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(120, input.scrollHeight) + 'px'; }

  launch.addEventListener('click', () => open(panel.hidden));
  $('asClose').addEventListener('click', () => open(false));
  $('asNew').addEventListener('click', () => { if (ctl) ctl.abort(); st.msgs = []; st.ctx = {}; save(); render(); input.focus(); });
  $('asClIn').addEventListener('change', e => { st.claude = e.target.checked; save(); });
  $('asForm').addEventListener('submit', e => { e.preventDefault(); send(input.value); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input.value); } });
  input.addEventListener('input', autosize);
  $('asChips').addEventListener('click', e => { const b = e.target.closest('.as-chip'); if (b) send(b.textContent); });
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); open(false); } });
  log.addEventListener('click', e => {
    const c = e.target.closest('[data-copy]'); if (c) { e.preventDefault(); N.copy(c.dataset.copy, N.t('founder.copied')); return; }
    const pq = e.target.closest('[data-pq]'); if (pq) { e.preventDefault(); N.openProducts({ q: pq.dataset.pq }); }
    const a = e.target.closest('a[href^="#"]'); if ((a || pq) && window.matchMedia('(max-width: 700px)').matches) open(false);
  });
  document.addEventListener('click', e => { const t = e.target.closest('[data-ask]'); if (t) { e.preventDefault(); if (!document.getElementById('modal').hidden) N.closeModal(); N.openAssistant(t.dataset.ask || ''); } });
  // language changes re-label the panel
  const _setLang = N.setLang; N.setLang = function (l) { _setLang(l); labels(); if (!panel.hidden) render(); };
  labels(); if (st.open && window.matchMedia('(min-width: 701px)').matches) open(true);
})();
