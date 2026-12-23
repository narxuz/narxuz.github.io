/* Starts the site. The scripts of the site are listed in <template id="js"> in index.html; they are all fetched at once and run in their order.
   While the opening screen is shown they run one at a time, with a breath between them, and not at all while the camera moves. The picture does not wait for them:
   it moves without the page's own thread, and lights its lamps by how far they are. Without the opening they run straight away. */
(function () {
  'use strict';
  const list = Array.from(document.getElementById('js').content.querySelectorAll('script')), O = window.NARX_OPEN || {}, slow = !!O.active;
  // moderation work saved by the team in this browser needs the source rows; visitors never load them
  let team = false; try { const s = JSON.parse(localStorage.getItem('narx.v1') || '{}') || {}, o = x => x && (x.length || Object.keys(x).length); team = !!(o(s.realBatches) || o(s.realManual) || o(s.realState) || o(s.realMatches)); } catch (e) { }
  const files = list.filter(s => team || !('team' in s.dataset)).map(s => s.getAttribute('src'));
  const rest = () => new Promise(r => { const f = () => (O.busy && O.busy() ? setTimeout(f, 60) : r()); setTimeout(f, 0); });
  // a file that did not come is asked for again; if it still does not come, the visitor is told and can reload the page
  let lost = false;
  const run = (src, tries) => new Promise(done => {
    const s = document.createElement('script'); s.src = src; s.async = false; s.onload = done;
    s.onerror = () => { s.remove(); if (tries > 0) setTimeout(() => run(src, tries - 1).then(done), 1200); else { console.error('not loaded: ' + src); lost = true; done(); } }; document.head.appendChild(s);
  });
  const KEY = 'narx.again', flag = v => { try { if (v === undefined) return sessionStorage.getItem(KEY); if (v) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch (e) { } return '1'; };
  function end() {
    if (!lost) { if (flag()) flag(false); return; }
    if (!slow && !flag()) { flag(true); location.reload(); return; } // without the opening the files run in one go, so the order can only be put right by loading the page again
    const t = O.t || (k => k), box = document.createElement('div'); box.className = 'boot-lost'; box.setAttribute('role', 'alert'); box.innerHTML = '<p></p><button type="button"></button>';
    box.firstChild.textContent = t('boot.lost'); box.lastChild.textContent = t('boot.again'); box.lastChild.onclick = () => { flag(false); location.reload(); }; (O.active ? document.documentElement : document.body).appendChild(box); // over the opening screen, which stands beside the page
  }
  // how far: every file counts twice, when it has come and when it has run
  let come = 0, ran = 0; const far = () => { if (O.step) O.step((come + ran) / (2 * files.length)); };
  if (slow) files.forEach(f => { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = f; l.onload = () => { come++; far(); }; document.head.appendChild(l); });
  const parsed = document.readyState !== 'loading' ? Promise.resolve() : new Promise(r => document.addEventListener('DOMContentLoaded', r));
  parsed.then(async () => {
    if (!slow) { await ((window.NARX_FIRST || {}).shown); await Promise.all(files.map(f => run(f, 0))); end(); return; }
    let t = performance.now(); for (const f of files) { if ((O.busy && O.busy()) || performance.now() - t > 40) { await rest(); t = performance.now(); } await run(f, 2); if (lost) break; ran++; far(); }
    end();
  });
})();
