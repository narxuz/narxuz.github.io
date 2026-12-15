/* NARX admin panel, About, Account. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, R = N.routes, D = window.NARX_DATA, DAY = N.DAY;
  const app = () => document.getElementById('app');
  const AS = { tab: 'overview', q: '', page: 0, of: { p: '', s: '', src: '', fr: '' }, qs: 'pending', imp: null };
  const TABS = [['overview', 'Overview'], ['queue', 'Verification queue'], ['products', 'Products'], ['categories', 'Categories'], ['retailers', 'Retailers'], ['locations', 'Store locations'],
    ['observations', 'Price observations'], ['sources', 'Data sources'], ['submissions', 'User submissions'], ['analytics', 'Analytics'], ['reports', 'Reports'], ['users', 'User management'], ['audit', 'Audit log']];
  const vchip = v => ({ verified: '<span class="chip verified">Verified</span>', pending: '<span class="chip aging">Pending</span>', suspended: '<span class="chip outdated">Suspended</span>', none: '<span class="chip plain">No account — NARX-collected</span>' }[v] || esc(v));
  const ostat = o => N.prov(o);
  const qcount = st => S.queue.filter(q => q.state === st).length;

  // the admin renders in the active language; hardcoded English strings are translated by N.i18nDom (js/i18n-admin.js)
  const inEn = fn => function () { N.adminLang = S.lang; return fn.apply(this, arguments); };
  R.admin = function (param) {
    if (param && TABS.some(t => t[0] === param)) AS.tab = param;
    const on = N.demoOn();
    const banner = '<div class="notice" style="margin-top:12px"><span><b>Demo data: ' + (on ? 'ON' : 'OFF') + '.</b> ' + (on ? 'Demo stores and prices are shown to visitors of this browser, each labelled “Demo”.' : 'Visitors see only real prices: retailer publications and in-store checks.') +
      ' <button type="button" class="btn sm" id="admDemo">' + (on ? 'Hide demo data' : 'Show demo data (for a presentation)') + '</button> <a class="btn sm ghost" href="#collect">In-store price checks →</a></span></div>';
    if (!S.adminOk) return gate(banner);
    renderAdmin(banner);
  };
  function gate(banner) {
    N.view('<div class="wrap" style="padding:56px max(4vw,16px) 80px;max-width:720px"><div class="card stack-m" style="padding:28px">' + N.mark(48) + '<h1 style="font-size:30px">NARX data operations</h1>' + banner +
      '<p class="muted">This console is for the NARX team. In production it sits behind a staff sign-in with role-based permissions enforced on the server (database row-level security), not just hidden buttons.</p>' +
      '<div class="notice warn"><span><b>This prototype has no server, so it cannot protect this area.</b> Anything you change here is stored only in this browser and never reaches other visitors or the published retailer prices.</span></div>' +
      '<div class="row"><button class="btn pri" id="admGo">Continue in demo admin mode</button><a class="btn" href="#home">Back to NARX</a></div></div></div>');
    document.getElementById('admGo').addEventListener('click', () => { S.adminOk = true; N.save(); R.admin(); });
  }
  const renderAdmin = inEn(function (banner) {
    const body = (P[AS.tab] || P.overview)();
    const html = `<style>.adm{display:grid;grid-template-columns:220px minmax(0,1fr);gap:24px;align-items:start}.anav{position:sticky;top:88px;display:flex;flex-direction:column;gap:2px}
.anav button{all:unset;cursor:pointer;padding:9px 12px;border-radius:9px;font-weight:700;font-size:14.5px;color:var(--muted);display:flex;justify-content:space-between;gap:8px}.anav button:hover{background:var(--sunk);color:var(--ink)}
.anav button[aria-current=true]{background:var(--ink);color:var(--bg)}.anav .n{font-size:12px;background:var(--green);color:#fff;border-radius:9px;padding:0 6px}.anav button:focus-visible{outline:2.5px solid var(--green)}
@media(max-width:900px){.adm{grid-template-columns:minmax(0,1fr)}.anav{position:static;flex-direction:row;overflow-x:auto;padding-bottom:6px}.anav button{white-space:nowrap}}
.qitem{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) auto;gap:16px;align-items:start;padding:16px 0;border-bottom:1px solid var(--line)}@media(max-width:760px){.qitem{grid-template-columns:minmax(0,1fr)}}
.toolbar{display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin-bottom:14px}.toolbar>*{flex:1 1 160px}.toolbar .btn{flex:none}</style>
<div class="wrap page-head"><div class="crumbs"><a href="#home">Home</a> / Admin</div><div class="row between"><h1 style="font-size:clamp(26px,3.4vw,38px)">NARX data operations</h1><div class="row"><span class="tag-demo">Demo admin mode</span><button class="btn sm ghost" id="admLock">Leave admin mode</button></div></div>
${banner}<div class="notice" style="margin-top:12px"><span><b>Prototype admin.</b> In production this area requires an authenticated NARX staff account (role-based access with row-level security). Changes here are saved only in this browser: they never change what other visitors see. Real Korzinka and Makro records keep their source; everything else stays marked as demo.</span></div></div>
<div class="wrap adm" style="padding:16px max(4vw,16px) 72px"><nav class="anav" aria-label="Admin sections">${TABS.map(([k, l]) => '<button data-at="' + k + '" aria-current="' + (AS.tab === k) + '">' + (typeof l === 'function' ? l() : l) + (k === 'queue' && qcount('pending') ? '<span class="n">' + qcount('pending') + '</span>' : '') + '</button>').join('')}</nav>
<div id="admBody">${body}</div></div>`;
    N.view(html, true);
    app().querySelectorAll('[data-at]').forEach(b => b.addEventListener('click', () => { AS.tab = b.dataset.at; AS.page = 0; R.admin(); }));
    (B[AS.tab] || (() => { }))();
    const lo = document.getElementById('admLock'); if (lo) lo.addEventListener('click', () => { S.adminOk = false; N.save(); R.admin(); });
  });
  const P = {}, B = {};
  N.adminExt = { P, B, TABS, AS, inEn };

  /* overview */
  P.overview = function () {
    const offers = N.products.flatMap(p => N.offers(p.id));
    const old = offers.filter(o => o.fresh === 'outdated').length;
    const regs = S.regs.filter(r => r.state === 'pending');
    return `<div class="kpi"><div><span>Products</span><b>${N.products.length}</b></div><div><span>Retailers</span><b>${N.retailers.length}</b></div><div><span>Store locations</span><b>${N.stores.length}</b></div>
<div><span>Price observations</span><b>${N.fmt(N.obs.length)}</b></div><div><span>Pending verification</span><b class="g">${qcount('pending')}</b></div><div><span>Outdated offers</span><b>${old}</b><span>of ${offers.length}</span></div></div>
<div class="grid2" style="margin-top:16px"><div class="card stack-s"><h4>Needs attention</h4>
<div class="row between small"><span>${qcount('pending')} price submissions waiting</span><button class="btn sm" data-go="queue">Review</button></div>
<div class="row between small"><span>${qcount('flagged')} flagged · ${qcount('recheck')} sent for recheck</span><button class="btn sm ghost" data-go="queue">Open</button></div>
<div class="row between small"><span>${regs.length} business / location registrations</span><button class="btn sm ghost" data-go="retailers">Open</button></div>
<div class="row between small"><span>${old} offers older than 14 days need a recheck</span><button class="btn sm ghost" data-go="observations" data-fr="outdated">Show</button></div></div>
<div class="card"><h4>Recent activity</h4>${S.audit.length ? '<ul style="padding:0;list-style:none;margin:8px 0 0">' + S.audit.slice(0, 6).map(a => '<li class="small" style="padding:6px 0;border-bottom:1px solid var(--line)"><b>' + esc(a.action) + '</b> — ' + esc(a.detail) + '<br><span class="tiny muted">' + esc(N.dt(a.t)) + ' · ' + esc(a.who) + '</span></li>').join('') + '</ul>' : '<p class="small muted" style="margin-top:8px">No admin actions yet. Approve a submission or add a product to see the audit trail.</p>'}</div></div>`;
  };
  B.overview = function () { app().querySelectorAll('#admBody [data-go]').forEach(b => b.addEventListener('click', () => { AS.tab = b.dataset.go; if (b.dataset.fr) AS.of.fr = b.dataset.fr; R.admin(); })); };

  /* queue */
  P.queue = function () {
    const states = [['pending', 'Pending'], ['flagged', 'Flagged'], ['recheck', 'Recheck'], ['approved', 'Approved'], ['rejected', 'Rejected']];
    const list = S.queue.filter(q => q.state === AS.qs);
    const users = {}; D.USERS.forEach(u => { users[u.id] = u.name; }); users.you = 'You (this device)';
    return `<div class="row between"><h2 style="font-size:22px">Verification queue</h2><div class="seg" role="group">${states.map(([k, l]) => '<button data-qs="' + k + '" aria-pressed="' + (AS.qs === k) + '">' + l + ' (' + qcount(k) + ')</button>').join('')}</div></div>
<p class="small muted" style="margin-top:6px">Community reports and retailer submissions wait here. Approving one creates a verified price observation with full traceability; every decision is written to the audit log.</p>
<div style="margin-top:8px">${list.length ? list.map(q => {
      const p = N.P[q.p], s = N.ST[q.s]; if (!p || !s) return '';
      const st = N.stats(p.id), dev = st.med && q.price ? (q.price / st.med - 1) * 100 : null;
      return '<div class="qitem"><div><div class="row" style="gap:10px;flex-wrap:nowrap">' + N.icon(p, 44) + '<div><b>' + esc(N.pname(p) + ', ' + N.pack(p)) + '</b><div class="tiny muted">' + esc(N.sname(s) + ' · ' + s.district) + '</div></div></div>' +
        '<p class="small" style="margin-top:8px">' + (q.note ? '“' + esc(q.note) + '”' : '<span class="muted">No note</span>') + '</p><p class="tiny muted">' + esc((q.via === 'retailer' ? 'Retailer submission' : 'Community report') + ' by ' + (users[q.user] || q.user) + ' · ' + N.dt(q.t)) + '</p>' +
        (q.review ? '<p class="tiny"><b>Reviewer:</b> ' + esc(q.review) + '</p>' : '') + '</div>' +
        '<div><div style="font-size:24px;font-weight:800" class="num">' + (q.price ? N.uzs(q.price) : 'No price (availability report)') + '</div><div class="small muted num">Current median ' + N.uzs(st.med) + '</div>' +
        (dev != null ? '<div class="small" style="font-weight:700;color:' + (Math.abs(dev) > 30 ? 'var(--bad)' : 'var(--muted)') + '">' + N.pct(dev, 1) + ' vs median' + (Math.abs(dev) > 30 ? ' — unusual, check evidence' : '') + '</div>' : '') + '</div>' +
        (['pending', 'flagged', 'recheck'].includes(q.state) ? '<div class="stack-s" style="min-width:200px"><label class="sr" for="rn-' + q.id + '">Reviewer note</label><input type="text" id="rn-' + q.id + '" placeholder="Reviewer note (optional)"><div class="row" style="gap:6px"><button class="btn sm pri" data-qa="approve" data-id="' + q.id + '">Approve</button><button class="btn sm" data-qa="reject" data-id="' + q.id + '">Reject</button><button class="btn sm ghost" data-qa="flag" data-id="' + q.id + '">Flag</button><button class="btn sm ghost" data-qa="recheck" data-id="' + q.id + '">Recheck</button></div></div>'
          : '<div><span class="chip ' + (q.state === 'approved' ? 'verified' : 'outdated') + '">' + esc(q.state) + '</span><div class="tiny muted" style="margin-top:4px">' + (q.reviewed ? esc(N.dt(q.reviewed)) : '') + '</div></div>') + '</div>';
    }).join('') : '<div class="empty"><h3>Nothing ' + esc(AS.qs) + '</h3><p>Submissions in this state will appear here.</p></div>'}</div>`;
  };
  B.queue = function () {
    const a = app();
    a.querySelectorAll('[data-qs]').forEach(b => b.addEventListener('click', () => { AS.qs = b.dataset.qs; R.admin(); }));
    a.querySelectorAll('[data-qa]').forEach(b => b.addEventListener('click', async () => {
      const q = S.queue.find(x => x.id === b.dataset.id); if (!q) return;
      const act = b.dataset.qa, note = (document.getElementById('rn-' + q.id) || {}).value || '';
      if (act === 'reject' && !(await N.confirm({ title: 'Reject this submission?', body: 'The reported price will not be published. The decision is written to the audit log.', ok: 'Reject', danger: true }))) return;
      const p = N.P[q.p], s = N.ST[q.s];
      if (act === 'approve' && s && s.real) {
        // a shopper report about a real retailer never replaces the official listing: it becomes its own community-reported record for moderator review
        const ch = { korzinka: 'kz-com', 'korzinka-mahalla': 'kzm-com', makro: 'mk-com' }[s.r];
        if (q.price) S.realManual.unshift({ id: N.uid('m'), state: 'pending', t: Date.now(), via: 'queue', c: { src: 'community', srcId: q.id, batch: 'community', retailer: s.r, store: ch, titleRu: p.nameRu || p.name, titleUz: p.nameUz || null, param: null, price: q.price, old: null, stated: null, mechanic: null, validity: null, sourceUrl: null, sourceType: 'community', observedAt: new Date(q.t).toISOString(), conditions: [], loyalty: 'none_stated', note: q.note || '', raw: null } });
        q.state = 'approved'; q.review = (note ? note + ' — ' : '') + 'forwarded to Retailer prices review as a community-reported record';
      } else if (act === 'approve') {
        if (q.reason === 'stock') S.bizAvail[q.p + '|' + q.s] = false;
        else if (q.price) S.extraObs.push({ id: N.uid('o'), p: q.p, s: q.s, r: s.r, price: q.price, cur: 'UZS', qty: p.qty, unit: p.unit, t: q.t, src: q.via || 'community', status: 'verified', demo: true, promo: false, sub: q.id });
        q.state = 'approved';
      } else q.state = { reject: 'rejected', flag: 'flagged', recheck: 'recheck' }[act];
      q.reviewed = Date.now(); if (note) q.review = note;
      N.audit({ approve: 'Approved submission', reject: 'Rejected submission', flag: 'Flagged submission', recheck: 'Sent for recheck' }[act], p.name + ' @ ' + N.sname(s) + (q.price ? ' — ' + N.uzs(q.price) : '') + (note ? ' (' + note + ')' : ''));
      N.rebuild({ real: s && s.real }); N.save(); N.toast('Submission ' + q.state, q.state === 'approved' ? 'ok' : ''); R.admin();
    }));
  };

  /* products */
  P.products = function () {
    const q = N.norm(AS.q);
    const list = N.products.filter(p => !q || N.norm(p.name + ' ' + (p.brand || '') + ' ' + p.id).includes(q));
    const ps = AS.ps || 'name', dir = AS.pd || 1, oc = {}; list.forEach(p => { oc[p.id] = N.offers(p.id).length; });
    list.sort((a, b) => dir * (ps === 'offers' ? oc[a.id] - oc[b.id] : ps === 'cat' ? N.cname(a.cat).localeCompare(N.cname(b.cat)) : a.name.localeCompare(b.name)));
    const sh = (k, l) => '<button class="sort" data-ps="' + k + '" aria-label="Sort by ' + l + '">' + l + (ps === k ? (dir > 0 ? ' ↑' : ' ↓') : '') + '</button>';
    return `<div class="toolbar"><label class="f"><span>Search catalogue</span><input type="search" id="apq" value="${esc(AS.q)}" placeholder="Name, brand or ID"></label><button class="btn pri" id="pNew">Create product</button><button class="btn" id="pMerge">Merge duplicates</button><button class="btn ghost" id="pExp">Export CSV</button></div>
<p class="small muted" style="margin-bottom:8px">${list.length} products</p><div class="tbl"><table class="stack"><thead><tr><th>${sh('name', 'Product')}</th><th>ID</th><th>${sh('cat', 'Category')}</th><th>Pack</th><th class="r">${sh('offers', 'Offers')}</th><th></th></tr></thead><tbody>
${list.map(p => '<tr><td><div class="row" style="gap:10px;flex-wrap:nowrap">' + N.icon(p, 36) + '<span><b>' + esc(N.pname(p)) + '</b><br><span class="tiny muted">' + esc(N.brand(p) + (p.real ? '' : ' · ' + N.vname(p.variant))) + '</span></span></div></td><td class="tiny"><code>' + esc(p.id) + '</code></td><td>' + esc(N.cname(p.cat)) + '</td><td class="nowrap">' + esc(N.pack(p)) + '</td><td class="r">' + N.offers(p.id).length + '</td><td><button class="btn sm" data-pe="' + esc(p.id) + '">Edit</button></td></tr>').join('')}</tbody></table></div>
${Object.keys(S.merged).length ? '<p class="small muted" style="margin-top:12px">Merged: ' + Object.keys(S.merged).map(k => '<code>' + esc(k) + '</code> → <code>' + esc(S.merged[k]) + '</code>').join(', ') + '</p>' : ''}`;
  };
  B.products = function () {
    const a = app();
    const qi = document.getElementById('apq');
    qi.addEventListener('input', () => { AS.q = qi.value; const pos = qi.selectionStart; R.admin(); const n = document.getElementById('apq'); n.focus(); n.setSelectionRange(pos, pos); });
    a.querySelectorAll('[data-ps]').forEach(b => b.addEventListener('click', () => { if (AS.ps === b.dataset.ps) AS.pd = -(AS.pd || 1); else { AS.ps = b.dataset.ps; AS.pd = 1; } R.admin(); }));
    document.getElementById('pNew').addEventListener('click', () => productForm());
    a.querySelectorAll('[data-pe]').forEach(b => b.addEventListener('click', () => productForm(N.P[b.dataset.pe])));
    document.getElementById('pExp').addEventListener('click', () => N.saveFile('narx-products.csv', [N.csvLine(['id', 'name', 'brand', 'category_id', 'package_quantity', 'unit', 'variant', 'barcode'])].concat(N.products.map(p => N.csvLine([p.id, p.name, p.brand || '', p.cat, p.qty, p.unit, p.variant, p.barcode || '']))).join('\n')));
    document.getElementById('pMerge').addEventListener('click', () => {
      const opts = N.products.map(p => '<option value="' + esc(p.id) + '">' + esc(N.pname(p) + ', ' + N.pack(p) + ' (' + p.id + ')') + '</option>').join('');
      const bx = N.modal('<h3 id="modalTitle">Merge duplicate products</h3><p class="small muted" style="margin:6px 0 14px">Use only for true duplicates — same brand, variant and pack size entered twice. Observations of the duplicate move to the kept product. Different sizes or grades must stay separate.</p><form id="mF" class="stack-m"><label class="f"><span>Duplicate (will be retired)</span><select id="mA">' + opts + '</select></label><label class="f"><span>Keep this product</span><select id="mB">' + opts + '</select></label><div class="err" id="mE" role="alert"></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-close>Cancel</button><button class="btn dark">Merge</button></div></form>', true);
      bx.querySelector('#mF').addEventListener('submit', e => {
        e.preventDefault(); const A = N.P[bx.querySelector('#mA').value], Bp = N.P[bx.querySelector('#mB').value], er = bx.querySelector('#mE');
        if (A.id === Bp.id) { er.textContent = 'Choose two different products.'; return; }
        if (A.qty !== Bp.qty || A.unit !== Bp.unit) { er.textContent = 'Pack sizes differ (' + N.pack(A) + ' vs ' + N.pack(Bp) + '). These are different products and must not be merged.'; return; }
        if ((A.brand || '') !== (Bp.brand || '') || A.variant !== Bp.variant) { er.textContent = 'Brand or variant differ. Only exact duplicates can be merged.'; return; }
        S.merged[A.id] = Bp.id; N.audit('Merged products', A.id + ' → ' + Bp.id); N.rebuild(); N.save(); N.closeModal(); N.toast('Products merged'); R.admin();
      });
    });
  };
  const productForm = inEn(function (p) {
    const subs = N.cats.filter(c => c.parent);
    const fams = Array.from(new Set(N.products.map(x => x.fam))).sort();
    const v = p || { name: '', brand: '', cat: 'dairy', qty: '', unit: 'g', variant: '', fam: '', desc: '', barcode: '' };
    const bx = N.modal(`<h3 id="modalTitle">${p ? 'Edit product' : 'Create product'}</h3><form id="pF" class="stack-m" style="margin-top:14px" novalidate>
<div class="grid2"><label class="f"><span>Product name *</span><input type="text" id="fN" value="${esc(v.name)}"></label><label class="f"><span>Brand (blank = unbranded)</span><input type="text" id="fB" value="${esc(v.brand || '')}"></label>
<label class="f"><span>Category *</span><select id="fC">${subs.map(c => '<option value="' + c.id + '"' + (c.id === v.cat ? ' selected' : '') + '>' + esc(N.cname(c.parent) + ' › ' + N.cname(c.id)) + '</option>').join('')}</select></label>
<label class="f"><span>Product family (for matching) *</span><input type="text" id="fF" list="famL" value="${esc(v.fam)}"><datalist id="famL">${fams.map(f => '<option value="' + esc(f) + '">').join('')}</datalist></label>
<label class="f"><span>Package quantity *</span><input type="number" id="fQ" min="0" step="any" value="${esc(v.qty)}"></label><label class="f"><span>Unit *</span><select id="fU">${[['g', 'grams (g)'], ['ml', 'millilitres (ml)'], ['pcs', 'pieces (pcs)']].map(([k, l]) => '<option value="' + k + '"' + (k === v.unit ? ' selected' : '') + '>' + l + '</option>').join('')}</select></label>
<label class="f"><span>Variant / grade *</span><input type="text" id="fV" value="${esc(v.variant)}" placeholder="e.g. 2.5% fat, Premium, Devzira"></label><label class="f"><span>Barcode (EAN, optional)</span><input type="text" id="fBc" inputmode="numeric" value="${esc(v.barcode || '')}"></label></div>
<label class="f"><span>Description</span><textarea id="fD">${esc(v.desc || '')}</textarea></label>
<div class="row"><span id="fImgP">${p ? N.icon(p, 64) : ''}</span><label class="btn sm"><input type="file" id="fI" accept="image/png,image/jpeg,image/webp" class="sr">Upload image</label><span class="tiny muted">Resized to 160 px and stored on this device</span></div>
<div class="err" id="fE" role="alert"></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-close>Cancel</button><button class="btn pri">${p ? 'Save changes' : 'Create product'}</button></div></form>`, true);
    let img = null;
    bx.querySelector('#fI').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return; if (f.size > 8e6) { bx.querySelector('#fE').textContent = 'Image too large (max 8 MB).'; return; }
      const rd = new FileReader(); rd.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 160; const s = Math.min(im.width, im.height); c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 160, 160); img = c.toDataURL('image/jpeg', 0.82); bx.querySelector('#fImgP').innerHTML = '<span class="pimg" style="width:64px;height:64px"><img src="' + img + '" alt="Preview"></span>'; }; im.onerror = () => { bx.querySelector('#fE').textContent = 'That file is not a readable image.'; }; im.src = rd.result; }; rd.readAsDataURL(f);
    });
    bx.querySelector('#pF').addEventListener('submit', e => {
      e.preventDefault();
      const g = id => bx.querySelector(id).value.trim(), er = bx.querySelector('#fE');
      const d = { name: g('#fN'), brand: g('#fB') || null, cat: g('#fC'), fam: N.norm(g('#fF')).replace(/\s+/g, '-'), qty: +g('#fQ'), unit: g('#fU'), variant: g('#fV'), desc: g('#fD') || undefined, barcode: g('#fBc') || null };
      if (!d.name) { er.textContent = 'Product name is required.'; return; }
      if (!d.fam) { er.textContent = 'Product family is required (used to find similar alternatives).'; return; }
      if (!(d.qty > 0) || d.qty > 100000) { er.textContent = 'Package quantity must be a positive number (max 100 000).'; return; }
      if (d.unit === 'pcs' && !Number.isInteger(d.qty)) { er.textContent = 'Pieces must be a whole number.'; return; }
      if (!d.variant) { er.textContent = 'Variant / grade is required — it decides what counts as an exact match.'; return; }
      if (d.barcode && !/^\d{8,14}$/.test(d.barcode)) { er.textContent = 'Barcode must be 8–14 digits.'; return; }
      const dup = N.products.find(x => x.id !== (p && p.id) && x.fam === d.fam && (x.brand || null) === d.brand && x.variant === d.variant && x.qty === d.qty && x.unit === d.unit);
      if (dup) { er.innerHTML = 'An identical product already exists: <a href="#p-' + esc(dup.id) + '">' + esc(N.pname(dup) + ', ' + N.pack(dup)) + '</a>.'; return; }
      let id;
      if (p) {
        id = p.id;
        const ex = S.extraProducts.find(x => x.id === id);
        if (ex) Object.assign(ex, d); else S.productEdits[id] = d;
        N.audit('Edited product', d.name + ' (' + id + ')');
      } else {
        id = N.norm(d.name + ' ' + (d.brand || '') + ' ' + d.qty + d.unit).replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 48);
        while (N.P[id]) id += '-x';
        S.extraProducts.push(Object.assign({ id, base: 0, ch: 'pack', a: '' }, d));
        N.audit('Created product', d.name + ' (' + id + ')');
      }
      if (img) S.images[id] = img;
      N.rebuild();
      if (!N.save()) N.toast('Saved for this session — browser storage is full');
      N.closeModal(); N.toast(p ? 'Product updated' : 'Product created — add a price observation next', 'ok'); R.admin();
    });
  });

  /* categories */
  P.categories = function () {
    const tops = N.cats.filter(c => !c.parent);
    return `<div class="grid3">${tops.map(t => '<div class="card"><h4>' + esc(N.cname(t.id)) + '</h4><ul style="padding-left:18px;margin:8px 0 0">' + N.cats.filter(c => c.parent === t.id).map(c => '<li class="small" style="margin:4px 0">' + esc(N.cname(c.id)) + ' <span class="tiny muted">(' + N.products.filter(p => p.cat === c.id).length + ')</span></li>').join('') + '</ul></div>').join('')}</div>
<form id="cF" class="card toolbar" style="margin-top:16px"><label class="f"><span>New subcategory</span><input type="text" id="cN" placeholder="e.g. Frozen foods"></label><label class="f"><span>Parent</span><select id="cP">${tops.map(t => '<option value="' + t.id + '">' + esc(N.cname(t.id)) + '</option>').join('')}</select></label><button class="btn pri">Add category</button></form>
<p class="tiny muted">Categories are rows in a self-referencing table (parent_id), so new ones need no code changes.</p>`;
  };
  B.categories = function () {
    document.getElementById('cF').addEventListener('submit', e => {
      e.preventDefault(); const n = document.getElementById('cN').value.trim(); if (!n) { N.toast('Enter a category name'); return; }
      const id = N.norm(n).replace(/\s+/g, '-'); if (N.C[id]) { N.toast('That category already exists'); return; }
      S.extraCats.push({ id, name: n, parent: document.getElementById('cP').value }); N.audit('Created category', n); N.rebuild(); N.save(); N.toast('Category added'); R.admin();
    });
  };

  /* retailers */
  P.retailers = function () {
    const regs = S.regs.filter(r => r.state === 'pending');
    return `${regs.length ? '<div class="card" style="margin-bottom:16px"><h4>Pending registrations</h4>' + regs.map(r => '<div class="row between" style="padding:10px 0;border-bottom:1px solid var(--line)"><div class="small"><b>' + esc(r.kind === 'business' ? r.name : (N.R[r.r] ? N.R[r.r].name : '') + ' — new location: ' + r.branch) + '</b><br><span class="muted">' + esc(r.kind === 'business' ? r.type + ' · ' + r.district + ' · ' + r.stores + ' store(s) · contact ' + r.contact : r.district + (r.address ? ' · ' + r.address : '')) + ' · ' + esc(N.dt(r.t)) + '</span></div><div class="row" style="gap:6px"><button class="btn sm pri" data-rg="ok" data-id="' + esc(r.id) + '">Approve</button><button class="btn sm" data-rg="no" data-id="' + esc(r.id) + '">Reject</button></div></div>').join('') + '</div>' : ''}
<div class="toolbar"><span></span><button class="btn pri" id="rNew">Add retailer</button></div>
<div class="tbl"><table class="stack"><thead><tr><th>Retailer</th><th>Type</th><th class="r">Locations</th><th>Account</th><th></th></tr></thead><tbody>${N.retailers.map(r => '<tr><td><b>' + esc(N.rname(r)) + '</b><br><span class="tiny muted">' + esc(r.format) + '</span></td><td>' + esc(N.typeName(r.type)) + '</td><td class="r">' + N.stores.filter(s => s.r === r.id).length + '</td><td>' + vchip(r.verification) + '</td><td class="nowrap">' +
      (r.verification !== 'verified' && r.verification !== 'suspended' ? '<button class="btn sm" data-rv="verified" data-id="' + r.id + '">Verify account</button> ' : '') + (r.verification === 'suspended' ? '<button class="btn sm" data-rv="none" data-id="' + r.id + '">Reinstate</button>' : '<button class="btn sm ghost danger" data-rv="suspended" data-id="' + r.id + '">Suspend listings</button>') + '</td></tr>').join('')}</tbody></table></div>
<p class="tiny muted" style="margin-top:8px">Suspending a retailer removes its prices from public comparisons and analytics immediately; observations are kept for audit.</p>`;
  };
  B.retailers = function () {
    const a = app();
    a.querySelectorAll('[data-rv]').forEach(b => b.addEventListener('click', async () => {
      const r = N.R[b.dataset.id], v = b.dataset.rv; const ex = S.extraRetailers.find(x => x.id === r.id);
      if (v === 'suspended' && !(await N.confirm({ title: 'Suspend ' + r.name + '?', body: 'Its prices disappear from public comparisons and analytics immediately. Observations are kept for audit and you can reinstate it later.', ok: 'Suspend listings', danger: true }))) return;
      if (ex) ex.verification = v; else S.retailerState[r.id] = Object.assign(S.retailerState[r.id] || {}, { verification: v });
      N.audit(v === 'suspended' ? 'Suspended retailer' : v === 'verified' ? 'Verified retailer account' : 'Reinstated retailer', r.name); N.rebuild(); N.save(); R.admin();
    }));
    a.querySelectorAll('[data-rg]').forEach(b => b.addEventListener('click', () => {
      const r = S.regs.find(x => x.id === b.dataset.id); if (!r) return;
      if (b.dataset.rg === 'ok') {
        if (r.kind === 'business') {
          const rid = N.uid('r'), ty = /chain|wholesal/i.test(r.type) ? 'chain' : /bazaar/i.test(r.type) ? 'bazaar' : 'independent';
          S.extraRetailers.push({ id: rid, name: r.name, type: ty, format: r.type, verification: 'verified' });
          S.extraStores.push({ id: N.uid('s'), r: rid, branch: 'Main store', district: r.district, address: r.address || null, coords: null });
        } else S.extraStores.push({ id: N.uid('s'), r: r.r, branch: r.branch, district: r.district, address: r.address || null, coords: null });
        r.state = 'approved';
      } else r.state = 'rejected';
      N.audit(r.state === 'approved' ? 'Approved registration' : 'Rejected registration', r.kind === 'business' ? r.name : r.branch); N.rebuild(); N.save(); R.admin();
    }));
    document.getElementById('rNew').addEventListener('click', () => {
      const bx = N.modal('<h3 id="modalTitle">Add retailer</h3><form id="rF" class="stack-m" style="margin-top:12px"><label class="f"><span>Business name *</span><input type="text" id="rN"></label><label class="f"><span>Type *</span><select id="rT"><option value="chain">Supermarket chain</option><option value="independent">Independent store</option><option value="bazaar">Bazaar</option></select></label><label class="f"><span>Format description</span><input type="text" id="rFm" placeholder="e.g. Corner shop"></label><div class="err" id="rE"></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-close>Cancel</button><button class="btn pri">Add</button></div></form>');
      bx.querySelector('#rF').addEventListener('submit', e => { e.preventDefault(); const n = bx.querySelector('#rN').value.trim(); if (!n) { bx.querySelector('#rE').textContent = 'Name is required.'; return; } if (N.retailers.some(r => r.name.toLowerCase() === n.toLowerCase())) { bx.querySelector('#rE').textContent = 'A retailer with this name exists.'; return; } const ty = bx.querySelector('#rT').value; S.extraRetailers.push({ id: N.uid('r'), name: n, type: ty, format: bx.querySelector('#rFm').value.trim() || N.typeName(ty), verification: 'none' }); N.audit('Added retailer', n); N.rebuild(); N.save(); N.closeModal(); R.admin(); });
    });
  };

  /* locations */
  P.locations = function () {
    return `<div class="toolbar"><span></span><button class="btn pri" id="lNew">Add store branch</button></div><div class="tbl"><table class="stack"><thead><tr><th>Store</th><th>District</th><th>Address</th><th>Coordinates</th><th class="r">Products</th></tr></thead><tbody>
${N.stores.map(s => '<tr><td><b>' + esc(N.rname(s.ret)) + '</b><br><span class="tiny muted">' + esc(N.branch(s)) + ' · <code>' + esc(s.id) + '</code></span></td><td>' + esc(s.district) + '</td><td>' + (s.address ? esc(s.address) : '<span class="muted">Not verified</span>') + '</td><td>' + (s.coords ? '<span class="chip verified">' + s.coords.join(', ') + '</span>' : '<span class="muted">Not verified</span>') + '</td><td class="r">' + N.products.filter(p => N.byPS.has(p.id + '|' + s.id)).length + '</td></tr>').join('')}</tbody></table></div>`;
  };
  B.locations = function () {
    document.getElementById('lNew').addEventListener('click', () => {
      const bx = N.modal('<h3 id="modalTitle">Add store branch</h3><form id="lF" class="stack-m" style="margin-top:12px" novalidate><label class="f"><span>Retailer *</span><select id="lR">' + N.retailers.map(r => '<option value="' + r.id + '">' + esc(N.rname(r)) + '</option>').join('') + '</select></label><label class="f"><span>Branch name *</span><input type="text" id="lB"></label><label class="f"><span>District *</span><select id="lD">' + D.DISTRICTS.map(d => '<option>' + d + '</option>').join('') + '</select></label><label class="f"><span>Street address</span><input type="text" id="lA"></label><label class="f"><span>Coordinates (lat, lng)</span><input type="text" id="lC" placeholder="41.31, 69.27"></label><label class="row small" style="gap:6px;flex-wrap:nowrap"><input type="checkbox" id="lV"> Location checked on site (coordinates will be published)</label><div class="err" id="lE"></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-close>Cancel</button><button class="btn pri">Add branch</button></div></form>');
      bx.querySelector('#lF').addEventListener('submit', e => {
        e.preventDefault(); const er = bx.querySelector('#lE'), b = bx.querySelector('#lB').value.trim(), c = bx.querySelector('#lC').value.trim();
        if (!b) { er.textContent = 'Branch name is required.'; return; }
        let coords = null;
        if (c) { const m = c.split(',').map(x => +x.trim()); if (m.length !== 2 || !(m[0] > 41.1 && m[0] < 41.5 && m[1] > 69.05 && m[1] < 69.55)) { er.textContent = 'Coordinates must be “lat, lng” inside Tashkent (≈41.1–41.5, 69.05–69.55).'; return; } if (bx.querySelector('#lV').checked) coords = m; }
        S.extraStores.push({ id: N.uid('s'), r: bx.querySelector('#lR').value, branch: b, district: bx.querySelector('#lD').value, address: bx.querySelector('#lA').value.trim() || null, coords });
        N.audit('Added store branch', b); N.rebuild(); N.save(); N.closeModal(); R.admin();
      });
    });
  };

  /* observations */
  function filteredObs() {
    const f = AS.of;
    return N.obs.filter(o => (!f.p || o.p === f.p) && (!f.s || o.s === f.s) && (!f.src || o.src === f.src) && (!f.fr || N.fresh(o.t) === f.fr)).sort((a, b) => b.t - a.t);
  }
  P.observations = function () {
    const list = filteredObs(), per = 40, pages = Math.max(1, Math.ceil(list.length / per)); AS.page = Math.min(AS.page, pages - 1);
    const f = AS.of;
    return `<div class="toolbar">
<label class="f"><span>Product</span><select id="oP"><option value="">All products</option>${N.products.map(p => '<option value="' + esc(p.id) + '"' + (f.p === p.id ? ' selected' : '') + '>' + esc(N.pname(p) + ', ' + N.pack(p)) + '</option>').join('')}</select></label>
<label class="f"><span>Store</span><select id="oS"><option value="">All stores</option>${N.stores.map(s => '<option value="' + s.id + '"' + (f.s === s.id ? ' selected' : '') + '>' + esc(N.sname(s)) + '</option>').join('')}</select></label>
<label class="f"><span>Source</span><select id="oSrc"><option value="">All sources</option>${['manual', 'retailer', 'community', 'official', 'csv', 'admin'].map(k => '<option value="' + k + '"' + (f.src === k ? ' selected' : '') + '>' + N.srcName(k) + '</option>').join('')}</select></label>
<label class="f"><span>Freshness</span><select id="oFr"><option value="">Any</option><option value="fresh"${f.fr === 'fresh' ? ' selected' : ''}>Recent</option><option value="aging"${f.fr === 'aging' ? ' selected' : ''}>4–14 days</option><option value="outdated"${f.fr === 'outdated' ? ' selected' : ''}>Outdated</option></select></label></div>
<div class="row between" style="margin-bottom:10px"><span class="small muted">${N.fmt(list.length)} observations</span><div class="row" style="gap:6px"><button class="btn sm pri" id="oNew">Add observation</button><button class="btn sm" id="oExp">Export CSV</button><label class="btn sm"><input type="file" id="oImp" accept=".csv,text/csv" class="sr">Import CSV</label></div></div>
<div id="impOut"></div>
<div class="tbl"><table class="stack" style="font-size:14px"><thead><tr><th>Observed</th><th>Product</th><th>Store</th><th class="r">Price</th><th class="r">Unit price</th><th>Source</th><th>Status</th><th></th></tr></thead><tbody>
${list.slice(AS.page * per, AS.page * per + per).map(o => { const p = N.P[o.p], s = N.ST[o.s]; return '<tr><td>' + N.freshChip(o.t) + '<br><span class="tiny muted">' + esc(N.dt(o.t)) + '</span></td><td>' + esc(N.pname(p)) + ' <span class="tiny muted">' + esc(N.pack(p)) + '</span></td><td>' + esc(N.sname(s)) + '</td><td class="r num">' + N.uzs(o.price) + (o.promo ? '<br><span class="chip promo">Promo</span>' : '') + '</td><td class="r num">' + N.fmt(N.unitPrice(p, o.price)) + '/' + esc(N.unitInfo(p).label) + '</td><td class="small">' + esc(o.est ? 'Collector estimate' : N.srcName(o.src)) + '</td><td>' + ostat(o) + '</td><td class="nowrap">' + (o.status !== 'verified' ? '<button class="btn sm ghost" data-ov="' + o.id + '">Verify</button>' : '') + '<button class="btn sm ghost danger" data-or="' + o.id + '">Remove</button></td></tr>'; }).join('')}</tbody></table></div>
<div class="row" style="justify-content:center;margin-top:12px"><button class="btn sm" id="pgP"${AS.page ? '' : ' disabled'}>Previous</button><span class="small muted">Page ${AS.page + 1} of ${pages}</span><button class="btn sm" id="pgN"${AS.page < pages - 1 ? '' : ' disabled'}>Next</button></div>`;
  };
  B.observations = function () {
    const a = app(), f = AS.of;
    [['oP', 'p'], ['oS', 's'], ['oSrc', 'src'], ['oFr', 'fr']].forEach(([id, k]) => document.getElementById(id).addEventListener('change', e => { f[k] = e.target.value; AS.page = 0; R.admin(); }));
    document.getElementById('pgP').addEventListener('click', () => { AS.page--; R.admin(); });
    document.getElementById('pgN').addEventListener('click', () => { AS.page++; R.admin(); });
    const setO = (id, patch, msg) => { const ex = S.extraObs.find(x => x.id === id); if (ex) Object.assign(ex, patch); else S.obsState[id] = Object.assign(S.obsState[id] || {}, patch); N.audit(msg, id); N.rebuild(); N.save(); R.admin(); };
    a.querySelectorAll('[data-ov]').forEach(b => b.addEventListener('click', () => setO(b.dataset.ov, { status: 'verified', demo: true }, 'Verified observation')));
    a.querySelectorAll('[data-or]').forEach(b => b.addEventListener('click', async () => { if (await N.confirm({ title: 'Remove this observation?', body: 'It will no longer count in comparisons or analytics. The removal is recorded in the audit log.', ok: 'Remove', danger: true })) setO(b.dataset.or, { removed: true }, 'Removed observation'); }));
    document.getElementById('oExp').addEventListener('click', () => N.saveFile('narx-observations.csv', [N.csvLine(['id', 'product_id', 'store_id', 'retailer_id', 'price', 'currency', 'unit_quantity', 'unit', 'unit_price', 'source', 'observed_at', 'verification_status', 'freshness'])]
      .concat(filteredObs().map(o => { const p = N.P[o.p]; return N.csvLine([o.id, o.p, o.s, o.r, o.price, 'UZS', p.qty, p.unit, Math.round(N.unitPrice(p, o.price)), o.src, new Date(o.t).toISOString(), o.status, N.fresh(o.t)]); })).join('\n')));
    document.getElementById('oImp').addEventListener('change', e => {
      const fl = e.target.files[0]; if (!fl) return; const rd = new FileReader();
      rd.onload = () => {
        const v = N.validateCsv(String(rd.result)); const out = document.getElementById('impOut');
        out.innerHTML = '<div class="card" style="margin-bottom:14px">' + N.csvReport(v) + (v.ok.length ? '<button class="btn pri" id="impGo" style="margin-top:12px">Import ' + v.ok.length + ' rows as unverified observations</button>' : '') + '</div>';
        const go = document.getElementById('impGo'); if (go) go.addEventListener('click', () => { v.ok.forEach(r => { const p = N.P[r.p]; S.extraObs.push({ id: N.uid('o'), p: r.p, s: r.s, r: N.ST[r.s].r, price: r.price, cur: 'UZS', qty: p.qty, unit: p.unit, t: Date.now(), src: 'csv', status: 'unverified', demo: true }); }); N.audit('Imported CSV', v.ok.length + ' observations'); N.rebuild(); N.save(); N.toast(v.ok.length + ' observations imported'); R.admin(); });
      };
      rd.readAsText(fl);
    });
    document.getElementById('oNew').addEventListener('click', () => obsForm());
  };
  const obsForm = inEn(function () {
    const pad = n => String(n).padStart(2, '0'), d = new Date();
    const nowStr = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    const bx = N.modal(`<h3 id="modalTitle">Add price observation</h3><form id="obF" class="stack-m" style="margin-top:12px" novalidate><div class="grid2">
<label class="f"><span>Product *</span><select id="obP">${N.products.map(p => '<option value="' + esc(p.id) + '"' + (AS.of.p === p.id ? ' selected' : '') + '>' + esc(N.pname(p) + ', ' + N.pack(p)) + '</option>').join('')}</select></label>
<label class="f"><span>Store location * <span class="tiny muted">(demo stores; real retailers use Retailer prices → Manual entry)</span></span><select id="obS">${N.stores.filter(s => !s.real).map(s => '<option value="' + s.id + '">' + esc(N.sname(s) + ' — ' + s.district) + '</option>').join('')}</select></label>
<label class="f"><span>Price *</span><input type="number" id="obV" min="1" step="100"></label><label class="f"><span>Currency *</span><select id="obC"><option>UZS</option><option>USD</option></select></label>
<label class="f"><span>Observed at *</span><input type="datetime-local" id="obT" value="${nowStr}" max="${nowStr}" style="min-height:44px;width:100%;border:1px solid var(--line);border-radius:10px;padding:8px;background:var(--surface)"></label>
<label class="f"><span>Source *</span><select id="obSrc"><option value="manual">Manual collection</option><option value="official">Official retailer data</option><option value="retailer">Retailer submission</option><option value="community">Community report</option></select></label>
<label class="f"><span>Verification status *</span><select id="obSt"><option value="verified">Verified</option><option value="unverified">Unverified</option></select></label>
<label class="row small" style="gap:6px;align-self:end;flex-wrap:nowrap"><input type="checkbox" id="obPr"> Promotional price</label></div>
<p class="tiny muted" id="obU"></p><div class="err" id="obE" role="alert"></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-close>Cancel</button><button class="btn pri">Save observation</button></div></form>`, true);
    const upd = () => { const p = N.P[bx.querySelector('#obP').value], v = +bx.querySelector('#obV').value; const st = N.stats(p.id); bx.querySelector('#obU').textContent = 'Pack: ' + N.pack(p) + (v > 0 ? ' · unit price ' + N.uzs(N.unitPrice(p, v)) + ' / ' + N.unitInfo(p).label : '') + (st.med ? ' · current median ' + N.uzs(st.med) : ''); };
    bx.querySelector('#obP').addEventListener('change', upd); bx.querySelector('#obV').addEventListener('input', upd); upd();
    bx.querySelector('#obF').addEventListener('submit', e => {
      e.preventDefault(); const er = bx.querySelector('#obE');
      const pid = bx.querySelector('#obP').value, sid = bx.querySelector('#obS').value, v = +bx.querySelector('#obV').value, cur = bx.querySelector('#obC').value, ts = new Date(bx.querySelector('#obT').value).getTime();
      if (!(v > 0) || v > 5e7) { er.textContent = 'Enter a valid price.'; return; }
      if (cur !== 'UZS') { er.textContent = 'Invalid currency — NARX records shelf prices in UZS only.'; return; }
      if (!isFinite(ts)) { er.textContent = 'Enter the observation date and time.'; return; }
      if (ts > Date.now() + 6e4) { er.textContent = 'Observation time cannot be in the future.'; return; }
      const p = N.P[pid], st = N.stats(pid);
      if (st.med && Math.abs(v / st.med - 1) > 0.6 && !bx.dataset.warned) { bx.dataset.warned = '1'; er.textContent = 'This is ' + N.pct((v / st.med - 1) * 100) + ' from the current median. Check the pack size and press Save again to confirm.'; return; }
      S.extraObs.push({ id: N.uid('o'), p: pid, s: sid, r: N.ST[sid].r, price: v, cur: 'UZS', qty: p.qty, unit: p.unit, t: ts, src: bx.querySelector('#obSrc').value, status: bx.querySelector('#obSt').value, demo: true, promo: bx.querySelector('#obPr').checked });
      N.audit('Added observation', p.name + ' @ ' + N.sname(N.ST[sid]) + ' — ' + N.uzs(v)); N.rebuild(); N.save(); N.closeModal(); N.toast('Observation saved', 'ok'); AS.of = { p: pid, s: '', src: '', fr: '' }; AS.page = 0; R.admin();
    });
  });

  /* sources */
  const ddlCard = () => '<div class="card" style="margin-top:16px"><div class="row between"><h4>Proposed production schema</h4><button class="btn sm" id="ddlCopy" type="button">Copy SQL</button></div><pre class="ddl" style="margin-top:10px;background:var(--sunk);border-radius:12px;padding:14px;font-size:12.5px;max-height:360px;overflow:auto"><code>' + esc(DDL) + '</code></pre></div>';
  document.addEventListener('click', e => { if (e.target && e.target.id === 'ddlCopy') N.copy(DDL, 'SQL schema copied'); });
  P.sources = function () {
    return '<div class="grid2">' + D.SOURCES.map(s => { const os = N.obs.filter(o => o.src === s.id || (s.id === 'manual' && o.src === 'csv')); const last = os.reduce((a, o) => Math.max(a, o.t), 0);
      return '<div class="card stack-s"><div class="row between"><h4>' + esc(s.name) + '</h4><span class="chip ' + (os.length ? 'verified' : 'plain') + '">' + (os.length ? 'Active (demo)' : 'Not connected') + '</span></div><p class="small muted">' + esc(s.desc) + '</p><div class="row small" style="gap:18px"><span><b>' + N.fmt(os.length) + '</b> observations</span><span>Last: ' + (last ? esc(N.ago(last)) : '—') + '</span></div></div>'; }).join('') + '</div><p class="small muted" style="margin-top:14px">Sources are stored separately on every observation (price_observations.source), so each price can be traced back to how it was collected. No retailer has an official NARX integration in this prototype.</p>' + ddlCard();
  };
  /* submissions (all) */
  P.submissions = function () {
    const users = {}; D.USERS.forEach(u => { users[u.id] = u.name; }); users.you = 'You (this device)';
    return '<div class="tbl"><table class="stack"><thead><tr><th>Submitted</th><th>User</th><th>Product</th><th>Store</th><th class="r">Reported price</th><th>Status</th></tr></thead><tbody>' + S.queue.map(q => { const p = N.P[q.p], s = N.ST[q.s]; return '<tr><td>' + esc(N.dt(q.t)) + '</td><td>' + esc(users[q.user] || q.user) + '<br><span class="tiny muted">' + (q.via === 'retailer' ? 'Retailer' : 'Community') + '</span></td><td>' + esc(p ? p.name + ', ' + N.pack(p) : q.p) + '</td><td>' + esc(s ? N.sname(s) : q.s) + '</td><td class="r num">' + (q.price ? N.uzs(q.price) : '—') + '</td><td><span class="chip ' + ({ approved: 'verified', rejected: 'outdated', pending: 'aging', flagged: 'outdated', recheck: 'community' }[q.state] || 'plain') + '">' + esc(q.state) + '</span></td></tr>'; }).join('') + '</tbody></table></div>';
  };
  /* analytics */
  P.analytics = function () {
    return '<div class="card"><h4>Observations recorded per day — last 60 days</h4><div class="fig sm" id="aFig" style="min-height:220px;margin-top:10px"></div></div><div class="grid2" style="margin-top:16px"><div class="card"><h4>Submissions by status</h4>' + N.bars(['pending', 'approved', 'rejected', 'flagged', 'recheck'].map(k => ({ k, v: qcount(k), label: qcount(k) }))) + '</div><div class="card stack-s"><h4>Market analytics</h4><p class="small muted">The public Market Insights dashboard uses the same observations.</p><a class="btn" href="#insights">Open Market Insights</a></div></div>';
  };
  B.analytics = function () {
    const m = new Map(); const from = N.TODAY - 59 * DAY;
    for (let d = 0; d < 60; d++) m.set(from + d * DAY, 0);
    N.obs.forEach(o => { if (o.t >= from) { const k = from + Math.floor((o.t - from) / DAY) * DAY; m.set(k, (m.get(k) || 0) + 1); } });
    N.lineChart(document.getElementById('aFig'), { label: 'Observations per day', series: [{ pts: Array.from(m.entries()).map(([t, v]) => ({ t: t + DAY / 2, v })), color: 'var(--ink)', w: 2 }], yFmt: v => v.toFixed(0), tipFmt: p => p.v + ' observations' });
  };
  P.reports = function () { return '<div class="card stack-s"><h4>Market transparency reports</h4><p class="small muted">Monthly summaries, product comparisons, store-type benchmarking and category variation are generated from current observations.</p><a class="btn pri" href="#insights" data-report>Open report builder</a></div>'; };
  B.reports = function () { app().querySelector('[data-report]').addEventListener('click', () => { N.scrollToId = 'report'; }); };
  /* users */
  P.users = function () {
    return '<div class="tbl"><table class="stack"><thead><tr><th>Name</th><th>Email</th><th>Registered</th><th>Role</th></tr></thead><tbody>' + D.USERS.map(u => '<tr><td><b>' + esc(u.name) + '</b></td><td>' + esc(u.email) + '</td><td>' + esc(u.joined) + '</td><td><select data-role="' + u.id + '" style="max-width:200px" aria-label="Role for ' + esc(u.name) + '">' + [['admin', 'Administrator'], ['collector', 'Data collector'], ['retailer', 'Retailer'], ['consumer', 'Consumer']].map(([k, l]) => '<option value="' + k + '"' + ((S.userRoles[u.id] || u.role) === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></td></tr>').join('') + '</tbody></table></div><p class="tiny muted" style="margin-top:8px">Demo users with placeholder emails. Roles map to database policies: collectors can add observations; retailers can submit prices only for their own stores; consumers can submit community reports.</p>';
  };
  B.users = function () { app().querySelectorAll('[data-role]').forEach(s => s.addEventListener('change', () => { S.userRoles[s.dataset.role] = s.value; N.audit('Changed role', D.USERS.find(u => u.id === s.dataset.role).name + ' → ' + s.value); N.save(); N.toast('Role updated'); })); };
  P.audit = function () { return S.audit.length ? '<div class="tbl"><table class="stack"><thead><tr><th>Time</th><th>User</th><th>Action</th><th>Detail</th></tr></thead><tbody>' + S.audit.map(a => '<tr><td class="nowrap">' + esc(N.dt(a.t)) + '</td><td>' + esc(a.who) + '</td><td><b>' + esc(a.action) + '</b></td><td>' + esc(a.detail) + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="empty card"><h3>No changes recorded yet</h3><p>Approvals, edits, merges and imports are logged here with time and user.</p></div>'; };

  /* ---------- ABOUT ---------- */
  const DDL = `-- NARX relational schema (PostgreSQL / Supabase)
create table categories (id text primary key, name text not null, parent_id text references categories(id));
create table products (
  id text primary key, name text not null, brand text, manufacturer text, description text,
  category_id text not null references categories(id), family text not null, variant text not null,
  package_quantity numeric not null check (package_quantity > 0),
  unit text not null check (unit in ('g','ml','pcs')), image_url text, barcode text unique,
  merged_into text references products(id), created_at timestamptz default now());
create table retailers (id uuid primary key default gen_random_uuid(), business_name text not null, website text, partner boolean not null default false,
  retailer_type text not null check (retailer_type in ('chain','independent','bazaar')), parent_id uuid references retailers(id), -- e.g. Korzinka Mahalla under Korzinka
  verification_status text not null default 'none' check (verification_status in ('none','pending','verified','suspended')));
create table store_locations (id uuid primary key default gen_random_uuid(), retailer_id uuid not null references retailers(id),
  branch_name text, address text, district text, lat numeric, lng numeric, verified_location boolean not null default false);
create table import_batches (id text primary key, retailer_id uuid references retailers(id), source_type text not null, source_url text,
  collected_at timestamptz not null, file_name text, created_by uuid references auth.users(id), report jsonb, status text not null default 'review');
create table price_observations (id uuid primary key default gen_random_uuid(),
  product_id text not null references products(id), retailer_id uuid not null references retailers(id),
  store_location_id uuid references store_locations(id),        -- null = chain-wide catalogue / website listing, never a branch claim
  regular_price numeric check (regular_price > 0), promotional_price numeric check (promotional_price > 0),
  currency char(3) not null default 'UZS' check (currency = 'UZS'), quantity numeric, unit text check (unit in ('g','ml','pcs')),
  normalized_unit_price numeric, normalized_unit text,           -- per kg / litre / 10 eggs / piece, stored with its basis
  source_type text not null check (source_type in ('official_catalogue','official_online','aggregator','community','store_verified','estimated','demo')),
  source_url text, observed_at timestamptz not null check (observed_at <= now()), valid_from date, valid_until date check (valid_until >= valid_from),
  verification_status text not null check (verification_status in ('auto','needs_review','approved','rejected','outdated')),
  availability_status text not null default 'listed' check (availability_status in ('listed','unavailable','unknown')),
  conditions jsonb,                                              -- multi-buy mechanic, limited quantity, loyalty card, format restriction
  import_batch_id text references import_batches(id), submission_id uuid, created_by uuid references auth.users(id),
  check (regular_price is not null or promotional_price is not null));
-- observations are append-only: corrections create a new row and an audit entry, nothing is overwritten
create table price_observation_changes (id bigserial primary key, observation_id uuid not null references price_observations(id), at timestamptz default now(),
  actor uuid not null, field text not null, old_value text, new_value text, reason text not null);
create index on price_observations (product_id, location_id, observed_at desc);
create index on price_observations (observed_at);
create table users (id uuid primary key references auth.users(id), name text, email text, role text not null default 'consumer', registered_at timestamptz default now());
create table shopping_baskets (id uuid primary key default gen_random_uuid(), user_id uuid not null references users(id), basket_name text not null);
create table shopping_basket_items (id uuid primary key default gen_random_uuid(), basket_id uuid not null references shopping_baskets(id) on delete cascade,
  product_id text not null references products(id), quantity int not null check (quantity between 1 and 99));
create table user_submissions (id uuid primary key default gen_random_uuid(), user_id uuid references users(id), product_id text not null references products(id),
  reported_price numeric, store_id uuid not null references store_locations(id), submitted_at timestamptz default now(), note text,
  verification_status text not null default 'pending' check (verification_status in ('pending','approved','rejected','flagged','recheck')));
create table audit_log (id bigserial primary key, at timestamptz default now(), actor uuid, action text not null, entity text, entity_id text, detail jsonb);
-- Row-level security: consumers read public prices and write only their own baskets/submissions;
-- retailers write submissions only for their own store_locations; collectors/admins write observations.`;
})();
