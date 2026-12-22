/* NARX admin: Retailer Price Management + 10-step import wizard. Translated (EN / RU / UZ).
   Prototype honesty: there is no server here, so every change is stored only in this browser and recorded in the
   audit log. Nothing is ever approved automatically from an image, and records with errors are held for review. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, esc = N.esc, R = N.routes, P = window.NARX_PARSE, RL = window.NARX_REAL, RAW = window.NARX_RAW;
  const X = N.adminExt; if (!X) return;
  const app = () => document.getElementById('app');
  // The admin shell is English-only; these two sections follow the visitor's language.
  const L = fn => function () { const prev = S.lang; S.lang = N.adminLang || prev; try { return fn.apply(this, arguments); } finally { S.lang = prev; } };
  const t = (k, v) => N.t(k, v);
  X.TABS.splice(1, 0, ['prices', L(() => t('ap.tab'))], ['import', L(() => t('iw.tab'))]);
  const guard = () => { if (!S.adminOk) { N.toast(t('ap.denied'), 'warn'); return false; } return true; };
  const commit = (msg, kind) => { N.rebuild({ real: true }); if (!N.save()) N.toast(t('ap.storageFull'), 'warn'); else if (msg) N.toast(msg, kind || 'ok'); R.admin(); };
  const allRecs = () => N.real ? N.real.obs.concat(N.real.upcoming, N.real.held) : [];
  const itemById = id => N.real.res.items.find(i => i.id === id);
  const recStatus = o => o.state === 'rejected' ? 'rejected' : o.state === 'review' ? 'review' : o.outdatedMark ? 'outdated' : o.promoStatus === 'upcoming' ? 'upcoming' : o.expired ? 'expired' : 'current';
  const ST_CHIP = { current: 'low', upcoming: 'aging', expired: 'outdated', outdated: 'outdated', review: 'aging', rejected: 'outdated' };
  const stChip = o => { const k = recStatus(o); return '<span class="chip ' + ST_CHIP[k] + '">' + t('ap.st.' + k) + '</span>' + (o.state === 'approved' ? ' <span class="chip plain">' + t('rp.approvedBy') + '</span>' : '') + (o.edited ? ' <span class="chip plain">' + t('rp.corrected') + '</span>' : ''); };
  const RET_IDS = ['korzinka', 'korzinka-mahalla', 'makro'];
  const OFFICIAL_CH = { korzinka: 'kz-cat', 'korzinka-mahalla': 'kzm-ch', makro: 'mk-net' };
  const PFX = { korzinka: 'kz', 'korzinka-mahalla': 'kzm', makro: 'mk' };
  const chFor = (r, type) => ({ community: PFX[r] + '-com', aggregator: PFX[r] + '-agg', store_verified: PFX[r] + '-ver' }[type] || OFFICIAL_CH[r]);
  const SRC_TYPES = ['official_catalogue', 'official_online', 'aggregator', 'community', 'store_verified'];
  const pname = o => { const p = N.P[o.p]; return p ? N.pname(p) : P.clean(o.titleRaw || ''); };
  const logChange = (id, entry) => { const st = S.realState[id] = S.realState[id] || {}; st.log = (st.log || []).concat([Object.assign({ t: Date.now(), who: 'Demo Admin' }, entry)]); };

  /* ---------------- Retailer Price Management ---------------- */
  const PS = { view: 'records', q: '', ret: '', cat: '', st: '', src: '', batch: '', page: 0 };
  N.adminPrices = PS;
  const filtered = () => {
    const qn = P.norm(PS.q);
    return allRecs().filter(o => (!PS.ret || o.r === PS.ret) && (!PS.src || o.src === PS.src) && (!PS.batch || o.batch === PS.batch) && (!PS.st || recStatus(o) === PS.st || (PS.st === 'edited' && o.edited))
      && (!PS.cat || (N.P[o.p] && (N.P[o.p].cat === PS.cat))) && (!qn || P.norm((o.titleRaw || '') + ' ' + (o.titleUzRaw || '') + ' ' + pname(o) + ' ' + (N.P[o.p] && N.P[o.p].brand || '') + ' ' + o.srcId).includes(qn)))
      .sort((a, b) => (b.t || 0) - (a.t || 0) || pname(a).localeCompare(pname(b)));
  };
  const counts = () => {
    const recs = allRecs();
    return { review: recs.filter(o => o.state === 'review').length + (S.realManual || []).filter(m => m.state === 'pending').length + (S.realUploads || []).filter(u => u.state === 'draft').length, matches: N.real ? N.real.possible.filter(m => !S.realMatches[m.a + '|' + m.b]).length : 0 };
  };
  X.P.prices = L(function () {
    const c = counts();
    const views = [['records', t('ap.v.records')], ['review', t('ap.v.review') + (c.review ? ' (' + c.review + ')' : '')], ['matches', t('ap.v.matches') + (c.matches ? ' (' + c.matches + ')' : '')], ['uploads', t('ap.v.uploads')], ['manual', t('ap.v.manual')], ['fresh', t('ap.v.fresh')]];
    return `<div class="row between"><h2 style="font-size:22px">${t('ap.title')}</h2></div>
<p class="small muted" style="margin-top:6px;max-width:90ch">${t('ap.intro')}</p>
<div class="seg" role="group" aria-label="${esc(t('ap.title'))}" style="margin:14px 0;flex-wrap:wrap">${views.map(([k, l]) => '<button data-pv="' + k + '" aria-pressed="' + (PS.view === k) + '">' + esc(l) + '</button>').join('')}</div>
<div id="apBody">${(V[PS.view] || V.records)()}</div>`;
  });
  const V = {}, VB = {};

  V.records = function () {
    const list = filtered(), per = 50, pages = Math.max(1, Math.ceil(list.length / per)); if (PS.page >= pages) PS.page = 0;
    const rows = list.slice(PS.page * per, PS.page * per + per);
    const batches = Array.from(new Set(allRecs().map(o => o.batch))).filter(Boolean);
    const cats = Array.from(new Set(allRecs().map(o => N.P[o.p] && N.P[o.p].cat).filter(Boolean))).sort((a, b) => N.cname(a).localeCompare(N.cname(b)));
    const kpi = s => allRecs().filter(o => recStatus(o) === s).length;
    return `<div class="kpi"><div><span>${t('ap.st.current')}</span><b>${kpi('current')}</b></div><div><span>${t('ap.st.upcoming')}</span><b>${kpi('upcoming')}</b></div><div><span>${t('ap.st.expired')}</span><b>${kpi('expired')}</b></div><div><span>${t('ap.st.review')}</span><b class="g">${kpi('review')}</b></div><div><span>${t('ap.st.rejected')}</span><b>${kpi('rejected')}</b></div><div><span>${t('ap.st.outdated')}</span><b>${kpi('outdated')}</b></div></div>
<div class="toolbar" style="margin-top:14px">
<label class="f"><span>${t('ap.search')}</span><input type="search" id="apQ" value="${esc(PS.q)}" placeholder="${esc(t('ap.searchPh'))}"></label>
<label class="f"><span>${t('c.retailer')}</span><select id="apR"><option value="">${t('pl.allRet')}</option>${RET_IDS.map(r => '<option value="' + r + '"' + (PS.ret === r ? ' selected' : '') + '>' + esc(N.rname(N.R[r])) + '</option>').join('')}</select></label>
<label class="f"><span>${t('pp.category')}</span><select id="apC"><option value="">${t('pl.allCats')}</option>${cats.map(c => '<option value="' + c + '"' + (PS.cat === c ? ' selected' : '') + '>' + esc(N.cname(c)) + '</option>').join('')}</select></label>
<label class="f"><span>${t('ap.status')}</span><select id="apS"><option value="">${t('ap.allStatus')}</option>${['current', 'upcoming', 'expired', 'review', 'rejected', 'outdated', 'edited'].map(s => '<option value="' + s + '"' + (PS.st === s ? ' selected' : '') + '>' + t('ap.st.' + s) + '</option>').join('')}</select></label>
<label class="f"><span>${t('ap.source')}</span><select id="apSrc"><option value="">${t('ap.allSrc')}</option>${SRC_TYPES.map(s => '<option value="' + s + '"' + (PS.src === s ? ' selected' : '') + '>' + esc(N.srcName(s)) + '</option>').join('')}</select></label>
<label class="f"><span>${t('rd.batch')}</span><select id="apB"><option value="">${t('ap.allBatches')}</option>${batches.map(b => '<option value="' + esc(b) + '"' + (PS.batch === b ? ' selected' : '') + '>' + esc(b) + '</option>').join('')}</select></label>
<button class="btn" id="apExp">${t('ap.export')}</button></div>
<p class="small muted" aria-live="polite">${t('ap.showing', { n: N.fmt(list.length), a: N.fmt(allRecs().length) })}</p>
<div class="tbl" style="margin-top:8px"><table class="stack"><thead><tr><th>${t('c.product')}</th><th>${t('rd.retailerCh')}</th><th class="r">${t('c.price')}</th><th class="r">${t('c.unitPrice')}</th><th>${t('pr.valid')}</th><th>${t('rd.collected')}</th><th>${t('ap.status')}</th><th>${t('ap.actions')}</th></tr></thead><tbody>
${rows.map(o => { const p = N.P[o.p], u = p ? N.unitInfo(p) : null, unit = p && isFinite(N.unitPrice(p, o.price)) ? N.uzs(N.unitPrice(p, o.price)) + ' / ' + esc(u.label) : '—', s = recStatus(o);
      return `<tr><td><b class="small">${esc(pname(o))}</b><br><span class="tiny muted">${p ? esc(N.brand(p) + ' · ' + N.pack(p)) : ''} · <code>${esc(o.srcId)}</code></span>${o.issues && o.issues.some(i => i.level === 'error') ? '<br><span class="tiny" style="color:var(--bad)">' + esc(o.issues.filter(i => i.level === 'error').map(i => t('is.' + i.code) + (i.detail ? ': ' + i.detail : '')).join('; ')) + '</span>' : ''}</td>
<td class="small"><b>${esc(N.rname(N.R[o.r]))}</b><br><span class="tiny muted">${esc(N.branch(N.ST[o.s] || { real: true, id: o.s }))}</span><br>${N.statusChip(o)}</td>
<td class="r">${N.priceCell(o)}</td><td class="r num small">${unit}</td><td class="small">${o.validFrom ? N.isoDate(o.validFrom) + ' – ' + N.isoDate(o.validUntil) : '—'}</td>
<td class="small">${esc(N.when(o))}<br><span class="tiny">${N.extLink(o.sourceUrl, t('ap.sourceLink'))}</span></td><td>${stChip(o)}</td>
<td><div class="row" style="gap:4px;flex-wrap:wrap"><button class="btn sm ghost" data-rh="${esc(o.id)}">${t('ap.history')}</button><button class="btn sm ghost" data-rc="${esc(o.p)}">${t('ap.compare')}</button><button class="btn sm ghost" data-re="${esc(o.id)}">${t('ap.edit')}</button>
${s === 'review' ? '<button class="btn sm pri" data-ra="' + esc(o.id) + '">' + t('ap.approve') + '</button>' : ''}${s === 'rejected' ? '<button class="btn sm" data-rx="' + esc(o.id) + '">' + t('ap.restore') + '</button>' : '<button class="btn sm ghost danger" data-rr="' + esc(o.id) + '">' + t('ap.reject') + '</button>'}
${s === 'outdated' ? '<button class="btn sm" data-ru="' + esc(o.id) + '">' + t('ap.unmark') + '</button>' : s === 'current' ? '<button class="btn sm ghost" data-ro="' + esc(o.id) + '">' + t('ap.markOld') + '</button>' : ''}</div></td></tr>`; }).join('') || '<tr><td colspan="8" class="muted">' + t('ap.none') + '</td></tr>'}
</tbody></table></div>
${pages > 1 ? '<div class="row" style="justify-content:center;gap:8px;margin-top:12px"><button class="btn sm" id="apPrev"' + (PS.page ? '' : ' disabled') + '>‹</button><span class="small">' + t('ap.page', { a: PS.page + 1, b: pages }) + '</span><button class="btn sm" id="apNext"' + (PS.page < pages - 1 ? '' : ' disabled') + '>›</button></div>' : ''}`;
  };
  VB.records = function (a) {
    const re = () => { PS.page = 0; R.admin(); };
    let tm; a.querySelector('#apQ').addEventListener('input', e => { clearTimeout(tm); tm = setTimeout(() => { PS.q = e.target.value; re(); const q = document.getElementById('apQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 250); });
    [['apR', 'ret'], ['apC', 'cat'], ['apS', 'st'], ['apSrc', 'src'], ['apB', 'batch']].forEach(([id, k]) => a.querySelector('#' + id).addEventListener('change', e => { PS[k] = e.target.value; re(); }));
    const pv = a.querySelector('#apPrev'), nx = a.querySelector('#apNext');
    if (pv) pv.addEventListener('click', () => { PS.page--; R.admin(); }); if (nx) nx.addEventListener('click', () => { PS.page++; R.admin(); });
    a.querySelector('#apExp').addEventListener('click', () => exportRecords(filtered()));
  };
  const exportRecords = L(function (list) {
    const head = ['observation_id', 'product_id', 'product_name_as_listed', 'brand', 'category', 'package', 'retailer', 'channel', 'price_uzs', 'regular_price_uzs', 'promotional_price_uzs', 'discount_pct', 'normalized_unit_price_uzs', 'normalized_unit', 'source_type', 'source_url', 'observed_at', 'valid_from', 'valid_until', 'promotion_status', 'verification_status', 'import_batch_id', 'corrected_from'];
    const lines = [N.csvLine(head)].concat(list.map(o => { const p = N.P[o.p] || {}, up = p.id ? N.unitPrice(p, o.price) : NaN;
      return N.csvLine([o.id, o.p, o.titleRaw, p.brand || '', p.cat || '', p.id ? N.packEn(p) : '', o.r, o.s, o.price, o.regular || '', o.promoPrice || '', o.discount != null ? o.discount : '', isFinite(up) ? Math.round(up) : '', p.id && !N.unitInfo(p).unknown ? (p.perKg || p.unit === 'g' ? 'kg' : p.unit === 'ml' ? 'L' : p.type === 'eggs' ? '10 eggs' : 'piece') : '', o.src, o.sourceUrl || '', o.t ? new Date(o.t).toISOString() : '', o.validFrom || '', o.validUntil || '', o.promoStatus, recStatus(o), o.batch || '', o.original ? o.original.price : '']); }));
    N.saveFile('narx-retailer-prices-' + new Date().toISOString().slice(0, 10) + '.csv', '﻿' + lines.join('\n'));
    N.audit('Exported retailer prices', list.length + ' records');
  });

  /* record actions */
  const histModal = L(function (id) {
    const o = allRecs().find(x => x.id === id); if (!o) return;
    const it = itemById(id), st = S.realState[id] || {};
    const aud = S.audit.filter(a => String(a.detail).includes(id)).slice(0, 12);
    N.modal(`<h3 id="modalTitle">${t('ap.histT')}</h3><p class="small muted" style="margin:6px 0 12px"><b>${esc(pname(o))}</b> · ${esc(N.rname(N.R[o.r]))} · <code>${esc(id)}</code></p>
<div class="grid2"><div class="small stack-s"><div><b>${t('ap.collected')}</b> ${esc(N.when(o))}</div><div><b>${t('ap.source')}</b> ${esc(N.srcName(o.src))} · ${N.extLink(o.sourceUrl)}</div><div><b>${t('rd.batch')}</b> ${esc(o.batch || '—')}</div><div><b>${t('pr.valid')}</b> ${o.validFrom ? N.isoDate(o.validFrom) + ' – ' + N.isoDate(o.validUntil) + ' (' + t(o.validityBasis === 'issue' ? 'pr.basisIssue' : 'pr.basisItem') + ')' : '—'}</div>
<div><b>${t('ap.matchedBy')}</b> ${esc(o.matchedBy ? t('mb.' + o.matchedBy) : t('mb.new'))}</div>${o.image ? '<div><b>' + t('rd.photo') + '</b> ' + N.extLink(o.image, t('rd.onRetailer')) + '</div>' : ''}</div>
<div class="small stack-s"><div><b>${t('ap.asCollected')}</b> ${N.uzs(o.original ? o.original.price : o.price)}${(o.original ? o.original.old : o.regular) ? ' / ' + t('pr.regular').toLowerCase() + ' ' + N.uzs(o.original ? o.original.old : o.regular) : ''}</div>${o.original ? '<div><b>' + t('ap.nowShown') + '</b> ' + N.uzs(o.price) + (o.regular ? ' / ' + N.uzs(o.regular) : '') + '</div>' : ''}
<div><b>${t('ap.issues')}</b> ${o.issues && o.issues.length ? o.issues.map(i => esc(t('is.' + i.code)) + (i.detail ? ' (' + esc(i.detail) + ')' : '')).join('; ') : t('ap.noIssues')}</div></div></div>
<h4 style="margin-top:14px">${t('ap.changes')}</h4>${(st.log || []).length ? '<ul class="small">' + st.log.map(l => '<li>' + esc(N.dt(l.t)) + ' — <b>' + esc(l.action) + '</b>' + (l.from != null ? ': ' + esc(l.from) + ' → ' + esc(l.to) : '') + (l.reason ? ' · ' + esc(l.reason) : '') + '</li>').join('') + '</ul>' : '<p class="small muted">' + t('ap.noChanges') + '</p>'}
${aud.length ? '<h4 style="margin-top:10px">' + t('ap.auditT') + '</h4><ul class="tiny muted">' + aud.map(a => '<li>' + esc(N.dt(a.t)) + ' · ' + esc(a.action) + '</li>').join('') + '</ul>' : ''}
<details style="margin-top:10px"><summary class="small" style="cursor:pointer;font-weight:700">${t('ap.raw')}</summary><pre class="ddl" style="white-space:pre-wrap;font-size:12px;max-height:200px;overflow:auto">${esc(JSON.stringify(it ? it.c.raw : null))}</pre></details>
<div class="row end" style="margin-top:14px"><button class="btn" data-close>${t('c.close')}</button></div>`, true);
  });
  const compareModal = L(function (pid) {
    const p = N.P[pid]; const recs = allRecs().filter(o => o.p === pid).sort((a, b) => a.price - b.price);
    N.modal(`<h3 id="modalTitle">${t('ap.cmpT')}</h3><p class="small muted" style="margin:6px 0 12px"><b>${esc(p ? N.pname(p) : pid)}</b>${p ? ' · ' + esc(N.pack(p)) : ''}</p>
<div class="tbl"><table class="stack"><thead><tr><th>${t('rd.retailerCh')}</th><th class="r">${t('c.price')}</th><th class="r">${t('c.unitPrice')}</th><th>${t('pr.valid')}</th><th>${t('ap.status')}</th></tr></thead><tbody>${recs.map(o => '<tr><td class="small"><b>' + esc(N.rname(N.R[o.r])) + '</b><br><span class="tiny muted">' + esc(N.branch(N.ST[o.s] || { real: true, id: o.s })) + ' · ' + esc(N.when(o)) + '</span></td><td class="r">' + N.priceCell(o) + '</td><td class="r num small">' + (p && isFinite(N.unitPrice(p, o.price)) ? N.uzs(N.unitPrice(p, o.price)) + ' / ' + esc(N.unitInfo(p).label) : '—') + '</td><td class="small">' + (o.validFrom ? N.isoDate(o.validFrom) + ' – ' + N.isoDate(o.validUntil) : '—') + '</td><td>' + stChip(o) + '</td></tr>').join('')}</tbody></table></div>
<p class="tiny muted" style="margin-top:8px">${t('ap.cmpNote')}</p><div class="row end" style="margin-top:14px"><a class="btn" href="#p-${esc(pid)}">${t('ap.openProduct')}</a><button class="btn" data-close>${t('c.close')}</button></div>`, true);
  });
  const editModal = L(function (id) {
    const o = allRecs().find(x => x.id === id); if (!o) return;
    const bx = N.modal(`<h3 id="modalTitle">${t('ap.editT')}</h3><p class="small muted" style="margin:6px 0 12px"><b>${esc(pname(o))}</b> · ${esc(N.rname(N.R[o.r]))}. ${t('ap.editD')}</p>
<form id="edF" class="stack-m" novalidate><div class="grid2"><label class="f"><span>${t('ap.fPrice')} *</span><input id="edP" type="number" inputmode="numeric" min="1" step="10" value="${o.price}" required></label>
<label class="f"><span>${t('ap.fRegular')}</span><input id="edO" type="number" inputmode="numeric" min="1" step="10" value="${o.regular || ''}"></label></div>
<label class="f"><span>${t('ap.fReason')} *</span><input id="edR" type="text" maxlength="200" required placeholder="${esc(t('ap.fReasonPh'))}"></label><div class="err" id="edE" role="alert"></div>
<div class="row end"><button type="button" class="btn" data-close>${t('c.cancel')}</button><button class="btn pri">${t('c.save')}</button></div></form>`);
    bx.querySelector('#edF').addEventListener('submit', L(function (e) {
      e.preventDefault(); if (!guard()) return;
      const pr = +bx.querySelector('#edP').value, oldV = bx.querySelector('#edO').value === '' ? null : +bx.querySelector('#edO').value, reason = bx.querySelector('#edR').value.trim(), err = bx.querySelector('#edE');
      if (!(pr > 0) || pr > 5e7) { err.textContent = t('ap.eBadPrice'); return; }
      if (oldV != null && !(oldV > 0)) { err.textContent = t('ap.eBadRegular'); return; }
      if (oldV != null && pr > oldV) { err.textContent = t('ap.ePromoAbove'); return; }
      if (reason.length < 3) { err.textContent = t('ap.eReason'); return; }
      if (pr === o.price && oldV === (o.regular || null)) { err.textContent = t('ap.eNoChange'); return; }
      const st = S.realState[id] = S.realState[id] || {};
      st.edit = { price: pr, old: oldV };
      logChange(id, { action: 'Corrected price', from: o.price + (o.regular ? ' / ' + o.regular : ''), to: pr + (oldV ? ' / ' + oldV : ''), reason });
      N.audit('Corrected retailer price', id + ': ' + o.price + ' → ' + pr + ' (' + reason + ')');
      N.closeModal(); commit(t('ap.saved'));
    }));
  });
  const setStatus = L(async function (id, status, action) {
    if (!guard()) return;
    const o = allRecs().find(x => x.id === id); if (!o) return;
    let reason = '';
    if (status === 'rejected' || status === 'outdated') {
      reason = await askReason(t(status === 'rejected' ? 'ap.rejectT' : 'ap.oldT'), t(status === 'rejected' ? 'ap.rejectD' : 'ap.oldD'));
      if (reason == null) return;
    }
    const st = S.realState[id] = S.realState[id] || {};
    if (status) st.status = status; else delete st.status;
    logChange(id, { action, reason });
    N.audit(action, id + ' · ' + pname(o) + (reason ? ' (' + reason + ')' : ''));
    commit(t('ap.done.' + (status || 'restored')));
  });
  const askReason = (title, body) => new Promise(res => {
    const bx = N.modal('<h3 id="modalTitle">' + esc(title) + '</h3><p class="small muted" style="margin:6px 0 12px">' + esc(body) + '</p><form id="rsF" class="stack-m"><label class="f"><span>' + t('ap.fReason') + ' *</span><input id="rsI" type="text" maxlength="200" required></label><div class="err" id="rsE" role="alert"></div><div class="row end"><button type="button" class="btn" id="rsC">' + t('c.cancel') + '</button><button class="btn pri">' + t('c.confirm') + '</button></div></form>');
    bx.querySelector('#rsC').addEventListener('click', () => { N.closeModal(); res(null); });
    bx.querySelector('#rsF').addEventListener('submit', e => { e.preventDefault(); const v = bx.querySelector('#rsI').value.trim(); if (v.length < 3) { bx.querySelector('#rsE').textContent = t('ap.eReason'); return; } N.closeModal(); res(v); });
  });
  const bindActions = a => {
    a.querySelectorAll('[data-rh]').forEach(b => b.addEventListener('click', () => histModal(b.dataset.rh)));
    a.querySelectorAll('[data-rc]').forEach(b => b.addEventListener('click', () => compareModal(b.dataset.rc)));
    a.querySelectorAll('[data-re]').forEach(b => b.addEventListener('click', () => { if (guard()) editModal(b.dataset.re); }));
    a.querySelectorAll('[data-ra]').forEach(b => b.addEventListener('click', () => setStatus(b.dataset.ra, 'approved', 'Approved held retailer price')));
    a.querySelectorAll('[data-rr]').forEach(b => b.addEventListener('click', () => setStatus(b.dataset.rr, 'rejected', 'Rejected retailer price')));
    a.querySelectorAll('[data-rx]').forEach(b => b.addEventListener('click', () => setStatus(b.dataset.rx, null, 'Restored retailer price')));
    a.querySelectorAll('[data-ro]').forEach(b => b.addEventListener('click', () => setStatus(b.dataset.ro, 'outdated', 'Marked retailer price outdated')));
    a.querySelectorAll('[data-ru]').forEach(b => b.addEventListener('click', () => setStatus(b.dataset.ru, null, 'Removed outdated mark')));
  };

  /* review queue: held pipeline records, pending manual / community entries, image transcriptions, unmatched aggregator rows */
  V.review = function () {
    const held = allRecs().filter(o => o.state === 'review');
    const man = (S.realManual || []).filter(m => m.state === 'pending');
    const agg = N.real ? N.real.aggUnmatched : [];
    return `<h3 style="font-size:18px">${t('ap.rv.held', { n: held.length })}</h3><p class="small muted">${t('ap.rv.heldD')}</p>
<div class="tbl" style="margin-top:8px"><table class="stack"><thead><tr><th>${t('c.product')}</th><th>${t('rd.retailerCh')}</th><th class="r">${t('c.price')}</th><th>${t('ap.issues')}</th><th>${t('ap.actions')}</th></tr></thead><tbody>
${held.map(o => '<tr><td class="small"><b>' + esc(pname(o)) + '</b>' + (o.titleRaw && o.titleRaw.trim() !== pname(o) ? '<br><span class="tiny muted">' + esc(o.titleRaw) + '</span>' : '') + '</td><td class="small">' + esc(N.rname(N.R[o.r])) + '</td><td class="r">' + N.priceCell(o) + '</td><td class="small" style="color:var(--bad)">' + esc((o.issues || []).filter(i => i.level === 'error').map(i => t('is.' + i.code) + (i.detail ? ': ' + i.detail : '')).join('; ')) + '</td><td><div class="row" style="gap:4px"><button class="btn sm ghost" data-rh="' + esc(o.id) + '">' + t('ap.history') + '</button><button class="btn sm ghost" data-re="' + esc(o.id) + '">' + t('ap.edit') + '</button><button class="btn sm pri" data-ra="' + esc(o.id) + '">' + t('ap.approve') + '</button><button class="btn sm ghost danger" data-rr="' + esc(o.id) + '">' + t('ap.reject') + '</button></div></td></tr>').join('') || '<tr><td colspan="5" class="muted">' + t('ap.none') + '</td></tr>'}
</tbody></table></div>
<h3 style="font-size:18px;margin-top:22px">${t('ap.rv.manual', { n: man.length })}</h3><p class="small muted">${t('ap.rv.manualD')}</p>
<div class="tbl" style="margin-top:8px"><table class="stack"><thead><tr><th>${t('c.product')}</th><th>${t('rd.retailerCh')}</th><th class="r">${t('c.price')}</th><th>${t('ap.source')}</th><th>${t('ap.issues')}</th><th>${t('ap.actions')}</th></tr></thead><tbody>
${man.map(m => { const chk = P.process([m.c], { today: N.TODAY }).items[0], errs = chk && chk.x ? chk.x.issues.filter(i => i.level !== 'info') : [];
      return '<tr><td class="small"><b>' + esc(m.c.titleRu) + '</b>' + (m.c.note ? '<br><span class="tiny muted">“' + esc(m.c.note) + '”</span>' : '') + (m.img ? '<br><button class="btn sm ghost" data-img="' + esc(m.img) + '">' + t('ap.viewImage') + '</button>' : '') + '</td><td class="small">' + esc(N.rname(N.R[m.c.retailer])) + '<br><span class="tiny muted">' + esc(N.branch(N.ST[m.c.store] || { real: true, id: m.c.store })) + '</span></td><td class="r num">' + N.uzs(m.c.price) + (m.c.old ? '<br><s class="tiny muted">' + N.uzs(m.c.old) + '</s>' : '') + '</td><td class="small">' + esc(N.srcName(m.c.sourceType)) + '<br><span class="tiny muted">' + esc(m.via === 'queue' ? t('ap.viaQueue') : m.via === 'image' ? t('ap.viaImage') : t('ap.viaManual')) + ' · ' + esc(N.dt(m.t)) + '</span></td><td class="small">' + (errs.length ? esc(errs.map(i => t('is.' + i.code)).join('; ')) : '<span class="muted">' + t('ap.noIssues') + '</span>') + '</td>' +
        '<td><div class="row" style="gap:4px"><button class="btn sm pri" data-ma="' + esc(m.id) + '">' + t('ap.approve') + '</button><button class="btn sm ghost danger" data-mr="' + esc(m.id) + '">' + t('ap.reject') + '</button></div></td></tr>'; }).join('') || '<tr><td colspan="6" class="muted">' + t('ap.none') + '</td></tr>'}
</tbody></table></div>
<h3 style="font-size:18px;margin-top:22px">${t('ap.rv.agg', { n: agg.length })}</h3><p class="small muted">${t('ap.rv.aggD')}</p>
${agg.length ? '<ul class="small">' + agg.map(a => '<li><b>' + esc(a.title) + '</b> — ' + N.uzs(a.price) + ' · Hopchik · ' + esc(a.collectedAt.replace('T', ' ')) + ' ' + N.extLink(a.url) + '</li>').join('') + '</ul>' : '<p class="small muted">' + t('ap.none') + '</p>'}`;
  };
  VB.review = function (a) {
    a.querySelectorAll('[data-ma],[data-mr]').forEach(b => b.addEventListener('click', L(async function () {
      if (!guard()) return;
      const id = b.dataset.ma || b.dataset.mr, m = (S.realManual || []).find(x => x.id === id); if (!m) return;
      const ok = !!b.dataset.ma;
      if (!ok) { const r = await askReason(t('ap.rejectT'), t('ap.rejectD')); if (r == null) return; m.reason = r; }
      m.state = ok ? 'approved' : 'rejected'; m.decided = Date.now();
      N.audit(ok ? 'Approved manual retailer price' : 'Rejected manual retailer price', m.id + ' · ' + m.c.titleRu + ' · ' + N.uzs(m.c.price) + (m.reason ? ' (' + m.reason + ')' : ''));
      commit(t(ok ? 'ap.done.approved' : 'ap.done.rejected'));
    })));
    a.querySelectorAll('[data-img]').forEach(b => b.addEventListener('click', () => { const u = (S.realUploads || []).find(x => x.id === b.dataset.img); if (u) N.modal('<h3 id="modalTitle">' + esc(u.name) + '</h3><img src="' + esc(u.img) + '" alt="' + esc(t('ap.upAlt', { n: u.name })) + '" style="max-width:100%;margin-top:10px;border-radius:10px"><div class="row end" style="margin-top:12px"><button class="btn" data-close>' + t('c.close') + '</button></div>', true); }));
  };

  /* product match decisions */
  V.matches = function () {
    const list = N.real ? N.real.possible : [];
    const prodOf = id => { const p = N.P[id]; if (p) return p; const it = N.real.res.items.find(i => i.pid === id); return it ? { id, nameRu: P.clean(it.c.titleRu), nameUz: P.clean(it.c.titleUz), real: true, brand: it.x.brand, qty: it.x.size.size && it.x.size.size.qty, unit: it.x.size.size && it.x.size.size.unit, retailers: [it.c.retailer] } : null; };
    return `<p class="small muted" style="max-width:90ch">${t('ap.mt.intro')}</p>
<div class="tbl" style="margin-top:10px"><table class="stack"><thead><tr><th>${t('ap.mt.a')}</th><th>${t('ap.mt.b')}</th><th>${t('ap.mt.score')}</th><th>${t('ap.mt.decision')}</th></tr></thead><tbody>
${list.map(m => { const a = prodOf(m.a), b = prodOf(m.b), k = m.a + '|' + m.b, d = S.realMatches[k]; if (!a || !b) return '';
      const cell = p => '<b class="small">' + esc(N.pname(p)) + '</b><br><span class="tiny muted">' + esc((p.brand || '—') + ' · ' + (p.qty ? N.pack(p) : '—') + ' · ' + (p.retailers || []).map(r => N.rname(N.R[r])).join(', ')) + '</span>';
      return '<tr><td>' + cell(a) + '</td><td>' + cell(b) + '</td><td class="num">' + Math.round(m.score * 100) + '%</td><td>' + (d ? '<span class="chip ' + (d.state === 'approved' ? 'low' : 'plain') + '">' + t('ap.mt.' + d.state) + '</span> <button class="btn sm ghost" data-mu="' + esc(k) + '">' + t('ap.mt.undo') + '</button>' : '<div class="row" style="gap:4px"><button class="btn sm" data-mok="' + esc(k) + '">' + t('ap.mt.same') + '</button><button class="btn sm ghost" data-mno="' + esc(k) + '">' + t('ap.mt.diff') + '</button></div>') + '</td></tr>'; }).join('') || '<tr><td colspan="4" class="muted">' + t('ap.none') + '</td></tr>'}
</tbody></table></div><p class="tiny muted" style="margin-top:8px">${t('ap.mt.note')}</p>`;
  };
  VB.matches = function (a) {
    const decide = L(async function (k, state) {
      if (!guard()) return;
      const [x, y] = k.split('|');
      if (state === 'approved' && !(await N.confirm({ title: t('ap.mt.confT'), body: t('ap.mt.confD'), ok: t('ap.mt.same') }))) return;
      if (state) S.realMatches[k] = { a: x, b: y, state, t: Date.now() }; else delete S.realMatches[k];
      N.audit(state === 'approved' ? 'Approved product match' : state === 'rejected' ? 'Kept products separate' : 'Reopened product match', x + ' ↔ ' + y);
      commit(t('ap.saved'));
    });
    a.querySelectorAll('[data-mok]').forEach(b => b.addEventListener('click', () => decide(b.dataset.mok, 'approved')));
    a.querySelectorAll('[data-mno]').forEach(b => b.addEventListener('click', () => decide(b.dataset.mno, 'rejected')));
    a.querySelectorAll('[data-mu]').forEach(b => b.addEventListener('click', () => decide(b.dataset.mu, null)));
  };

  /* manual entry */
  const entryForm = (prefix, retailer) => `<div class="grid3">
<label class="f"><span>${t('c.retailer')} *</span><select id="${prefix}R">${RET_IDS.map(r => '<option value="' + r + '"' + (r === retailer ? ' selected' : '') + '>' + esc(N.rname(N.R[r])) + '</option>').join('')}</select></label>
<label class="f"><span>${t('ap.source')} *</span><select id="${prefix}T">${SRC_TYPES.map(s => '<option value="' + s + '">' + esc(N.srcName(s)) + '</option>').join('')}</select></label>
<label class="f"><span>${t('ap.fUrl')}</span><input id="${prefix}U" type="url" maxlength="500" placeholder="https://"></label>
<label class="f" style="grid-column:span 2"><span>${t('ap.fName')} *</span><input id="${prefix}N" type="text" maxlength="160" placeholder="${esc(t('ap.fNamePh'))}"></label>
<label class="f"><span>${t('ap.fBrand')}</span><input id="${prefix}B" type="text" maxlength="60"></label>
<label class="f"><span>${t('ap.fSize')} *</span><input id="${prefix}Z" type="text" maxlength="40" placeholder="${t('ap.sizePh')}"></label>
<label class="f"><span>${t('ap.fPrice')} *</span><input id="${prefix}P" type="number" inputmode="numeric" min="1" step="10"></label>
<label class="f"><span>${t('ap.fRegular')}</span><input id="${prefix}O" type="number" inputmode="numeric" min="1" step="10"></label>
<label class="f"><span>${t('ap.fFrom')}</span><input id="${prefix}F" type="date"></label>
<label class="f"><span>${t('ap.fUntil')}</span><input id="${prefix}V" type="date"></label>
<label class="f"><span>${t('ap.fObserved')} *</span><input id="${prefix}W" type="datetime-local"></label>
<label class="f" style="grid-column:1/-1"><span>${t('ap.fNote')}</span><input id="${prefix}X" type="text" maxlength="300"></label></div>`;
  const readEntry = (a, prefix, extra) => {
    const g = id => a.querySelector('#' + prefix + id).value.trim();
    const retailer = g('R'), srcType = g('T'), name = g('N'), size = g('Z'), price = +g('P'), old = g('O') === '' ? null : +g('O'), from = g('F'), until = g('V'), obs = g('W'), url = g('U');
    const errs = [];
    if (name.length < 3) errs.push(t('ap.e.name'));
    if (!P.parseSize(size) && !/вес|kg|кг/i.test(size)) errs.push(t('ap.e.size'));
    if (!(price > 0) || price > 5e7) errs.push(t('ap.eBadPrice'));
    if (old != null && !(old > 0)) errs.push(t('ap.eBadRegular'));
    if (old != null && price > old) errs.push(t('ap.ePromoAbove'));
    if ((from && !until) || (!from && until)) errs.push(t('ap.e.dates'));
    if (from && until && until < from) errs.push(t('ap.e.dateOrder'));
    if (!obs) errs.push(t('ap.e.observed')); else if (new Date(obs).getTime() > Date.now() + 6e4) errs.push(t('ap.e.future'));
    if (url && !/^https:\/\/[^\s]+$/i.test(url)) errs.push(t('ap.e.url'));
    if ((srcType === 'official_catalogue' || srcType === 'official_online' || srcType === 'aggregator') && !url && !(extra && extra.img)) errs.push(t('ap.e.urlNeeded'));
    const store = chFor(retailer, srcType);
    const c = { src: 'manual', srcId: N.uid('man'), batch: 'manual', retailer, store, titleRu: name + (P.parseSize(name) ? '' : ', ' + size), titleUz: null, param: size, price, old, stated: null, mechanic: null,
      validity: from && until ? { from, until, basis: 'item' } : null, image: null, sourceUrl: url || (extra && extra.img ? 'upload:' + extra.img : null), sourceType: srcType, observedAt: obs ? new Date(obs).toISOString() : null,
      conditions: [], loyalty: 'none_stated', brandGiven: g('B') || null, note: g('X'), raw: { name, size, price, old, from, until, url } };
    return { c, errs };
  };
  V.manual = function () {
    return `<p class="small muted" style="max-width:90ch">${t('ap.mn.intro')}</p><form id="mnF" class="card stack-m" style="margin-top:12px" novalidate>${entryForm('mn', 'korzinka')}
<div class="err" id="mnE" role="alert"></div><div class="row end"><button class="btn pri">${t('ap.mn.save')}</button></div></form>`;
  };
  VB.manual = function (a) {
    const w = a.querySelector('#mnW'); const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); w.value = d.toISOString().slice(0, 16);
    a.querySelector('#mnF').addEventListener('submit', L(function (e) {
      e.preventDefault(); if (!guard()) return;
      const { c, errs } = readEntry(a, 'mn'); const box = a.querySelector('#mnE');
      if (errs.length) { box.innerHTML = '<ul style="margin:0;padding-left:18px">' + errs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>'; box.querySelector('li') && a.querySelector('#mnN').focus(); return; }
      S.realManual = S.realManual || []; S.realManual.unshift({ id: N.uid('m'), state: 'pending', t: Date.now(), via: 'manual', c });
      N.audit('Manual retailer price entered (pending review)', c.retailer + ' · ' + c.titleRu + ' · ' + N.uzs(c.price));
      PS.view = 'review'; commit(t('ap.mn.saved'));
    }));
  };

  /* uploads: images are transcribed by a person, then reviewed. No OCR. */
  V.uploads = function () {
    const ups = (S.realUploads || []).filter(u => u.state === 'draft');
    return `<div class="grid2"><div class="card stack-s"><h4>${t('ap.up.tableT')}</h4><p class="small muted">${t('ap.up.tableD')}</p><button class="btn" id="upGoWiz">${t('ap.up.toWizard')}</button></div>
<div class="card stack-s"><h4>${t('ap.up.imgT')}</h4><p class="small muted">${t('ap.up.imgD')}</p><label class="btn" style="align-self:flex-start">${t('ap.up.choose')}<input type="file" id="upImg" accept="image/png,image/jpeg,image/webp" class="sr"></label><div class="err" id="upE" role="alert"></div></div></div>
${ups.map(u => `<div class="card" style="margin-top:14px"><div class="grid2"><div><img src="${esc(u.img)}" alt="${esc(t('ap.upAlt', { n: u.name }))}" style="max-width:100%;max-height:420px;border-radius:10px;border:1px solid var(--line)"><p class="tiny muted" style="margin-top:6px">${esc(u.name)} · ${esc(N.dt(u.t))} · ${t('ap.up.noOcr')}</p></div>
<form class="stack-m" data-upf="${esc(u.id)}" novalidate><h4>${t('ap.up.transcribe')}</h4>${entryForm('u' + u.id.replace(/[^a-z0-9]/gi, ''), u.retailer || 'korzinka')}<div class="err" role="alert" data-upe></div>
<div class="row end"><button type="button" class="btn ghost danger" data-updel="${esc(u.id)}">${t('ap.up.discard')}</button><button class="btn pri">${t('ap.up.submit')}</button></div></form></div></div>`).join('')}`;
  };
  VB.uploads = function (a) {
    a.querySelector('#upGoWiz').addEventListener('click', () => { X.AS.tab = 'import'; W.step = 1; R.admin(); });
    a.querySelector('#upImg').addEventListener('change', L(function (e) {
      if (!guard()) return;
      const f = e.target.files[0], err = a.querySelector('#upE'); if (!f) return;
      if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { err.textContent = t('ap.up.eType'); return; }
      if (f.size > 8 * 1024 * 1024) { err.textContent = t('ap.up.eSize'); return; }
      const img = new Image(), url = URL.createObjectURL(f);
      img.onload = L(function () {
        const k = Math.min(1, 1000 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
        cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
        S.realUploads = S.realUploads || []; const id = N.uid('img');
        S.realUploads.unshift({ id, name: f.name.slice(0, 80), t: Date.now(), img: cv.toDataURL('image/jpeg', 0.78), state: 'draft' });
        N.audit('Uploaded image for transcription', id + ' · ' + f.name);
        commit(t('ap.up.added'));
      });
      img.onerror = L(function () { err.textContent = t('ap.up.eRead'); });
      img.src = url;
    }));
    a.querySelectorAll('[data-upf]').forEach(form => {
      const id = form.dataset.upf, pre = 'u' + id.replace(/[^a-z0-9]/gi, ''), w = form.querySelector('#' + pre + 'W'); const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); w.value = d.toISOString().slice(0, 16);
      form.addEventListener('submit', L(function (e) {
        e.preventDefault(); if (!guard()) return;
        const { c, errs } = readEntry(form, pre, { img: id }), box = form.querySelector('[data-upe]');
        if (errs.length) { box.innerHTML = '<ul style="margin:0;padding-left:18px">' + errs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>'; return; }
        c.src = 'image'; S.realManual.unshift({ id: N.uid('m'), state: 'pending', t: Date.now(), via: 'image', img: id, c });
        const u = S.realUploads.find(x => x.id === id); if (u) u.state = 'transcribed';
        N.audit('Image transcription submitted for review', id + ' · ' + c.titleRu + ' · ' + N.uzs(c.price));
        PS.view = 'review'; commit(t('ap.up.sent'));
      }));
    });
    a.querySelectorAll('[data-updel]').forEach(b => b.addEventListener('click', L(async function () {
      if (!(await N.confirm({ title: t('ap.up.discardT'), body: t('ap.up.discardD'), ok: t('ap.up.discard'), danger: true }))) return;
      S.realUploads = S.realUploads.filter(x => x.id !== b.dataset.updel); N.audit('Discarded uploaded image', b.dataset.updel); commit();
    })));
  };

  /* freshness rules */
  V.fresh = function () {
    const c = S.freshCfg;
    return `<p class="small muted" style="max-width:90ch">${t('ap.fr.intro')}</p><form id="frF" class="card stack-m" style="margin-top:12px;max-width:640px" novalidate><div class="grid3">
<label class="f"><span>${t('fr.fresh')} ≤</span><input id="frA" type="number" min="0" max="365" value="${c.fresh}"></label><label class="f"><span>${t('fr.recent')} ≤</span><input id="frB" type="number" min="0" max="365" value="${c.recent}"></label><label class="f"><span>${t('fr.aging')} ≤</span><input id="frC" type="number" min="1" max="365" value="${c.aging}"></label></div>
<p class="tiny muted">${t('ap.fr.unit')}</p><div class="err" id="frE" role="alert"></div><div class="row end"><button type="button" class="btn ghost" id="frD">${t('ap.fr.default')}</button><button class="btn pri">${t('c.save')}</button></div></form>`;
  };
  VB.fresh = function (a) {
    const save = L(function (v) {
      if (!guard()) return;
      const old = Object.assign({}, S.freshCfg); S.freshCfg = v;
      N.audit('Changed freshness rules', JSON.stringify(old) + ' → ' + JSON.stringify(v)); commit(t('ap.saved'));
    });
    a.querySelector('#frF').addEventListener('submit', L(function (e) {
      e.preventDefault();
      const v = { fresh: +a.querySelector('#frA').value, recent: +a.querySelector('#frB').value, aging: +a.querySelector('#frC').value };
      if (![v.fresh, v.recent, v.aging].every(n => Number.isInteger(n) && n >= 0 && n <= 365) || !(v.fresh <= v.recent && v.recent < v.aging)) { a.querySelector('#frE').textContent = t('ap.fr.err'); return; }
      save(v);
    }));
    a.querySelector('#frD').addEventListener('click', () => save({ fresh: 1, recent: 3, aging: 14 }));
  };

  X.B.prices = function () {
    const a = app();
    a.querySelectorAll('[data-pv]').forEach(b => b.addEventListener('click', () => { PS.view = b.dataset.pv; PS.page = 0; R.admin(); }));
    const body = a.querySelector('#apBody'); if (!body) return;
    L(function () { (VB[PS.view] || (() => { }))(body); bindActions(body); })();
  };

  /* ---------------- Import wizard ---------------- */
  const W = { step: 1, retailer: '', source: '', sourceType: '', url: '', collectedAt: '', fileName: '', rows: null, map: null, cands: null, res: null, approved: null, imported: null, err: '' };
  N.adminWizard = W;
  const STEPS = ['iw.s1', 'iw.s2', 'iw.s3', 'iw.s4', 'iw.s5', 'iw.s6', 'iw.s7', 'iw.s8', 'iw.s9', 'iw.s10'];
  const reset = keep => { Object.assign(W, { source: '', sourceType: '', url: '', collectedAt: '', fileName: '', rows: null, map: null, cands: null, res: null, approved: null, imported: null, err: '' }); if (!keep) W.retailer = ''; };
  const sourcesFor = r => r === 'korzinka-mahalla' ? ['file', 'paste'] : ['snapshot', 'file', 'paste'];
  const snapshotCands = r => RL.candidates(r === 'makro' ? 'makro' : 'korzinka').filter(c => r === 'korzinka' || r === 'makro' ? (r === 'korzinka' ? true : c.retailer === r) : c.retailer === r);
  const canNext = () => ({ 1: !!W.retailer, 2: !!W.source && (W.source === 'snapshot' || (W.sourceType && W.collectedAt)), 3: !!W.cands && W.cands.length > 0, 4: !!W.cands, 5: !!W.res, 6: !!W.res, 7: !!W.res, 8: !!W.res, 9: !!W.res, 10: false })[W.step];
  const runPipeline = () => {
    W.idx = RL.indexOf(N.real.res.items); W.ids = new Set(N.real.res.items.map(i => i.id));
    W.res = P.process(W.cands, { today: N.TODAY, existing: W.idx });
    W.approved = new Set(W.res.items.filter(i => i.state === 'ok' && !isUnchanged(i)).map(i => i.c.srcId));
  };
  // identical record (same batch, source id and channel) already in the database: nothing to import
  const isUnchanged = it => W.ids && W.ids.has(it.id);
  const rowState = it => {
    if (it.state === 'failed' || it.state === 'duplicate' || it.state === 'review') return it.state;
    if (isUnchanged(it)) return 'unchanged';
    if (!it.matchedBy) return 'new';
    const prev = W.idx && W.idx.bySrc.get(it.c.src + '|' + it.c.srcId);
    return prev && prev.price === it.c.price && prev.old === it.c.old ? 'confirmed' : 'updated';
  };
  X.P.import = L(function () {
    const nav = '<ol class="wsteps">' + STEPS.map((k, i) => '<li class="' + (i + 1 === W.step ? 'on' : i + 1 < W.step ? 'done' : '') + '"' + (i + 1 === W.step ? ' aria-current="step"' : '') + '><span>' + (i + 1) + '</span>' + t(k) + '</li>').join('') + '</ol>';
    return `<style>.wsteps{display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:12px 0 16px;list-style:none}.wsteps li{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--muted);padding:6px 10px;border-radius:999px;border:1px solid var(--line)}
.wsteps li span{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--sunk);font-size:11px}.wsteps li.on{border-color:var(--ink);color:var(--ink)}.wsteps li.on span{background:var(--ink);color:var(--bg)}.wsteps li.done span{background:var(--green);color:#fff}
.opt-card{display:flex;gap:10px;align-items:flex-start;padding:14px;border:1.5px solid var(--line);border-radius:14px;cursor:pointer}.opt-card:has(input:checked){border-color:var(--green);box-shadow:0 0 0 1px var(--green)}.opt-card input{margin-top:3px}</style>
<div class="row between"><h2 style="font-size:22px">${t('iw.title')}</h2><button class="btn sm ghost" id="iwReset">${t('iw.restart')}</button></div><p class="small muted" style="margin-top:6px;max-width:90ch">${t('iw.intro')}</p>${nav}
<div class="card stack-m" id="iwBody">${(WS[W.step] || WS[1])()}</div>
${W.err ? '<div class="notice warn" role="alert" style="margin-top:10px"><span>' + esc(W.err) + '</span></div>' : ''}
<div class="row between" style="margin-top:14px"><button class="btn" id="iwBack"${W.step > 1 ? '' : ' disabled'}>${t('iw.back')}</button>${W.step < 10 ? '<button class="btn pri" id="iwNext"' + (canNext() ? '' : ' disabled') + '>' + t('iw.next') + '</button>' : ''}</div>`;
  });
  const WS = {}, WB = {};
  WS[1] = () => `<h3>${t('iw.s1')}</h3><div class="grid2">${RET_IDS.map(r => '<label class="opt-card"><input type="radio" name="iwR" value="' + r + '"' + (W.retailer === r ? ' checked' : '') + '><span><b>' + esc(N.rname(N.R[r])) + '</b><br><span class="tiny muted">' + t('iw.r.' + r) + '</span></span></label>').join('')}</div>`;
  WB[1] = a => a.querySelectorAll('[name=iwR]').forEach(i => i.addEventListener('change', () => { reset(); W.retailer = i.value; R.admin(); }));
  WS[2] = () => `<h3>${t('iw.s2')}</h3><div class="grid2">${sourcesFor(W.retailer).map(s => '<label class="opt-card"><input type="radio" name="iwS" value="' + s + '"' + (W.source === s ? ' checked' : '') + '><span><b>' + t('iw.src.' + s) + '</b><br><span class="tiny muted">' + t('iw.src.' + s + 'D', { r: N.rname(N.R[W.retailer]), n: W.retailer === 'makro' ? RAW.makro.rows.length : RAW.korzinka.rows.length }) + '</span></span></label>').join('')}</div>
${W.source && W.source !== 'snapshot' ? `<div class="grid3"><label class="f"><span>${t('ap.source')} *</span><select id="iwT"><option value="">—</option>${SRC_TYPES.map(s => '<option value="' + s + '"' + (W.sourceType === s ? ' selected' : '') + '>' + esc(N.srcName(s)) + '</option>').join('')}</select></label>
<label class="f"><span>${t('ap.fUrl')}</span><input id="iwU" type="url" value="${esc(W.url)}" placeholder="https://"></label><label class="f"><span>${t('ap.fObserved')} *</span><input id="iwW" type="datetime-local" value="${esc(W.collectedAt)}"></label></div>` : ''}
<p class="tiny muted">${t('iw.liveNote')}</p>${W.retailer === 'korzinka-mahalla' ? '<div class="notice warn"><span>' + t('iw.mahallaNote') + '</span></div>' : ''}`;
  WB[2] = a => {
    a.querySelectorAll('[name=iwS]').forEach(i => i.addEventListener('change', () => { W.source = i.value; W.cands = null; W.res = null; R.admin(); }));
    const T = a.querySelector('#iwT'), U = a.querySelector('#iwU'), Wd = a.querySelector('#iwW');
    if (T) T.addEventListener('change', () => { W.sourceType = T.value; R.admin(); });
    if (U) U.addEventListener('change', () => { W.url = U.value.trim(); });
    if (Wd) Wd.addEventListener('change', () => { W.collectedAt = Wd.value; R.admin(); });
  };
  WS[3] = () => {
    if (W.source === 'snapshot') return `<h3>${t('iw.s3')}</h3><p class="small">${t('iw.snapD', { r: N.rname(N.R[W.retailer]) })}</p><button class="btn pri" id="iwLoad">${t('iw.loadSnap')}</button>${W.cands ? '<p class="small" style="margin-top:8px"><b>' + t('iw.loaded', { n: W.cands.length }) + '</b></p>' : ''}`;
    return `<h3>${t('iw.s3')}</h3>${W.source === 'file' ? '<label class="btn" style="align-self:flex-start">' + t('iw.chooseFile') + '<input type="file" id="iwF" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" class="sr"></label><p class="tiny muted">' + t('iw.fileHelp') + '</p>'
      : '<label class="f"><span>' + t('iw.paste') + '</span><textarea id="iwP" style="min-height:160px;font-family:ui-monospace,monospace;font-size:13px" placeholder="name,size,price,regular_price,valid_from,valid_until,source_url"></textarea></label><button class="btn" id="iwPOk">' + t('iw.parseBtn') + '</button>'}
${W.cands ? '<p class="small"><b>' + t('iw.loaded', { n: W.cands.length }) + '</b>' + (W.fileName ? ' · ' + esc(W.fileName) : '') + '</p>' : ''}<p class="tiny muted">${t('iw.template')}</p><button class="btn sm ghost" id="iwTpl">${t('iw.tplBtn')}</button>`;
  };
  const fromRows = rows => {
    if (!rows || rows.length < 2) throw new Error(t('iw.e.empty'));
    if (rows.length > 3001) throw new Error(t('iw.e.tooMany'));
    // unique per upload, so row-based source ids from two files can never collide
    let batch = 'up-' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, ''), k = 1; const used = new Set((S.realBatches || []).map(b => b.id));
    while (used.has(batch + (k > 1 ? '-' + k : ''))) k++; batch += k > 1 ? '-' + k : '';
    const ctx = { src: 'upload', batch, retailer: W.retailer, store: chFor(W.retailer, W.sourceType), sourceType: W.sourceType, url: W.url || null, observedAt: new Date(W.collectedAt).toISOString() };
    const out = P.fromTable(rows, ctx);
    if (out.map.name == null || out.map.price == null) throw new Error(t('iw.e.cols'));
    W.rows = rows; W.map = out.map; W.cands = out.cands; W.res = null;
  };
  WB[3] = a => {
    const ld = a.querySelector('#iwLoad'); if (ld) ld.addEventListener('click', () => { W.cands = snapshotCands(W.retailer); W.fileName = ''; W.res = null; W.err = ''; R.admin(); });
    const f = a.querySelector('#iwF'); if (f) f.addEventListener('change', L(async function (e) {
      const file = e.target.files[0]; if (!file) return; W.err = '';
      try {
        if (file.size > 5 * 1024 * 1024) throw new Error(t('iw.e.big'));
        let rows;
        if (/\.xlsx$/i.test(file.name)) rows = await N.readXlsx(await file.arrayBuffer());
        else if (/\.csv$/i.test(file.name) || /text\/csv/.test(file.type)) rows = N.csvParse(await file.text());
        else throw new Error(t('iw.e.type'));
        W.fileName = file.name.slice(0, 80); fromRows(rows);
        N.toast(t('iw.loaded', { n: W.cands.length }), 'ok');
      } catch (er) { W.cands = null; W.err = t('iw.e.invalid') + ' ' + (er && er.message || ''); N.toast(W.err, 'warn'); }
      R.admin();
    }));
    const po = a.querySelector('#iwPOk'); if (po) po.addEventListener('click', L(function () {
      W.err = ''; try { fromRows(N.csvParse(a.querySelector('#iwP').value)); W.fileName = t('iw.pasted'); N.toast(t('iw.loaded', { n: W.cands.length }), 'ok'); } catch (er) { W.cands = null; W.err = t('iw.e.invalid') + ' ' + (er && er.message || ''); }
      R.admin();
    }));
    const tpl = a.querySelector('#iwTpl'); if (tpl) tpl.addEventListener('click', () => N.saveFile('narx-price-import-template.csv', '﻿name,brand,size,price,regular_price,valid_from,valid_until,barcode,source_url\n"Молоко Musaffo 2%",Musaffo,1 л,11990,15490,03.12.2026,09.12.2026,,https://www.korzinka.uz/ru/catalog/\n'));
  };
  const parsedRow = c => { const z = P.resolveSize(c); return '<tr><td class="small">' + esc(c.titleRu) + (c.titleUz && c.titleUz !== c.titleRu ? '<br><span class="tiny muted">' + esc(c.titleUz) + '</span>' : '') + '</td><td class="small">' + (z.size ? esc(P.fmtSize(z.size)) : '<span style="color:var(--warn)">' + t('iw.noSize') + '</span>') + (z.conflict ? '<br><span class="tiny" style="color:var(--bad)">' + esc(z.conflict.values.join(' / ')) + '</span>' : '') + '</td><td class="r num">' + (isFinite(c.price) && c.price ? N.uzs(c.price) : '<span style="color:var(--bad)">' + t('iw.badPrice') + '</span>') + '</td><td class="r num">' + (c.old ? N.uzs(c.old) : '—') + '</td><td class="small">' + (c.validity ? N.isoDate(c.validity.from) + ' – ' + N.isoDate(c.validity.until) : c.badDate ? '<span style="color:var(--bad)">' + t('iw.badDate') + '</span>' : '—') + '</td></tr>'; };
  WS[4] = () => {
    const c = W.cands || [], withSize = c.filter(x => P.resolveSize(x).size).length, badPrice = c.filter(x => !(x.price > 0)).length, badDate = c.filter(x => x.badDate).length;
    return `<h3>${t('iw.s4')}</h3>${W.map ? '<p class="small">' + t('iw.mapping') + ' ' + Object.entries(W.map).map(([k, i]) => '<code>' + esc(k) + '</code> ← ' + esc(W.rows[0][i])).join(', ') + '</p>' : '<p class="small">' + t(W.retailer === 'makro' ? 'iw.snapFieldsMk' : 'iw.snapFields') + '</p>'}
<div class="kpi"><div><span>${t('iw.rows')}</span><b>${c.length}</b></div><div><span>${t('iw.withSize')}</span><b>${withSize}</b></div><div><span>${t('iw.badPrices')}</span><b>${badPrice}</b></div><div><span>${t('iw.badDates')}</span><b>${badDate}</b></div></div>
<div class="tbl"><table class="stack"><thead><tr><th>${t('ap.fName')}</th><th>${t('ap.fSize')}</th><th class="r">${t('c.price')}</th><th class="r">${t('pr.regular')}</th><th>${t('pr.valid')}</th></tr></thead><tbody>${c.slice(0, 15).map(parsedRow).join('')}</tbody></table></div>${c.length > 15 ? '<p class="tiny muted">' + t('iw.firstN', { n: 15, m: c.length }) + '</p>' : ''}`;
  };
  WS[5] = () => {
    if (!W.res) runPipeline();
    const by = {}; W.res.items.forEach(i => { const k = i.state === 'duplicate' ? 'duplicate' : i.matchedBy || 'new'; by[k] = (by[k] || 0) + 1; });
    return `<h3>${t('iw.s5')}</h3><p class="small muted">${t('iw.matchD')}</p><div class="kpi">${['source_id', 'reviewed_match', 'retailer_item_name', 'brand_size_variant', 'new', 'duplicate'].map(k => '<div><span>' + t('mb.' + k) + '</span><b>' + (by[k] || 0) + '</b></div>').join('')}</div>
<p class="tiny muted">${t('iw.matchRule')}</p>`;
  };
  const PV = { f: '', page: 0 };
  WS[6] = () => {
    const items = W.res.items.filter(i => !PV.f || rowState(i) === PV.f), per = 40, pages = Math.max(1, Math.ceil(items.length / per)); if (PV.page >= pages) PV.page = 0;
    return `<h3>${t('iw.s6')}</h3><label class="f" style="max-width:260px"><span>${t('ap.status')}</span><select id="pvF"><option value="">${t('ap.allStatus')}</option>${['new', 'updated', 'confirmed', 'unchanged', 'review', 'duplicate', 'failed'].map(s => '<option value="' + s + '"' + (PV.f === s ? ' selected' : '') + '>' + t('iw.st.' + s) + '</option>').join('')}</select></label>
<div class="tbl"><table class="stack"><thead><tr><th>${t('ap.fName')}</th><th>${t('ap.fSize')}</th><th class="r">${t('c.price')}</th><th class="r">${t('pr.discount')}</th><th class="r">${t('c.unitPrice')}</th><th>${t('ap.status')}</th></tr></thead><tbody>
${items.slice(PV.page * per, PV.page * per + per).map(i => '<tr><td class="small">' + esc(i.c.titleRu) + '</td><td class="small">' + (i.x && i.x.size.size ? esc(P.fmtSize(i.x.size.size)) : '—') + '</td><td class="r num">' + N.uzs(i.c.price) + (i.c.old ? '<br><s class="tiny muted">' + N.uzs(i.c.old) + '</s>' : '') + '</td><td class="r">' + (i.x && i.x.discount != null ? '−' + i.x.discount + '%' : '—') + '</td><td class="r num small">' + (i.x && i.x.unitPrice ? N.uzs(i.x.unitPrice) + ' / ' + esc(i.x.basis.label) : '—') + '</td><td><span class="chip ' + ({ new: 'low', updated: 'official', unchanged: 'plain', review: 'aging', duplicate: 'plain', failed: 'outdated' }[rowState(i)]) + '">' + t('iw.st.' + rowState(i)) + '</span></td></tr>').join('')}
</tbody></table></div>${pages > 1 ? '<div class="row" style="justify-content:center;gap:8px"><button class="btn sm" id="pvPrev"' + (PV.page ? '' : ' disabled') + '>‹</button><span class="small">' + t('ap.page', { a: PV.page + 1, b: pages }) + '</span><button class="btn sm" id="pvNext"' + (PV.page < pages - 1 ? '' : ' disabled') + '>›</button></div>' : ''}`;
  };
  WB[6] = a => { a.querySelector('#pvF').addEventListener('change', e => { PV.f = e.target.value; PV.page = 0; R.admin(); }); const p = a.querySelector('#pvPrev'), n = a.querySelector('#pvNext'); if (p) p.addEventListener('click', () => { PV.page--; R.admin(); }); if (n) n.addEventListener('click', () => { PV.page++; R.admin(); }); };
  WS[7] = () => {
    const g = {}; W.res.items.forEach(i => (i.x ? i.x.issues : [{ code: 'failed', level: 'error' }]).forEach(s => { const k = s.level + '|' + s.code; (g[k] = g[k] || []).push(i); }));
    const keys = Object.keys(g).sort((a, b) => (a.startsWith('error') ? 0 : a.startsWith('warn') ? 1 : 2) - (b.startsWith('error') ? 0 : b.startsWith('warn') ? 1 : 2));
    return `<h3>${t('iw.s7')}</h3><p class="small muted">${t('iw.valD')}</p>${keys.length ? '<div class="tbl"><table class="stack"><thead><tr><th>' + t('iw.level') + '</th><th>' + t('ap.issues') + '</th><th class="r">' + t('iw.count') + '</th><th>' + t('iw.examples') + '</th></tr></thead><tbody>' + keys.map(k => { const [lv, code] = k.split('|'); return '<tr><td><span class="chip ' + (lv === 'error' ? 'outdated' : lv === 'warn' ? 'aging' : 'plain') + '">' + t('iw.lv.' + lv) + '</span></td><td class="small">' + esc(t('is.' + code)) + '</td><td class="r">' + g[k].length + '</td><td class="tiny">' + g[k].slice(0, 3).map(i => esc(i.c.titleRu) + (i.x && i.x.issues.find(s => s.code === code && s.detail) ? ' (' + esc(i.x.issues.find(s => s.code === code).detail) + ')' : '')).join('<br>') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="small">' + t('iw.noIssues') + '</p>'}`;
  };
  WS[8] = () => {
    const dups = W.res.items.filter(i => i.state === 'duplicate'), conf = W.res.items.filter(i => i.conflictWith);
    return `<h3>${t('iw.s8')}</h3><h4>${t('iw.dupT', { n: dups.length })}</h4>${dups.length ? '<ul class="small">' + dups.map(i => '<li>' + esc(i.c.titleRu) + ' — ' + t('iw.dupOf', { id: esc(i.dupOf) }) + '</li>').join('') + '</ul>' : '<p class="small muted">' + t('ap.none') + '</p>'}
<h4>${t('iw.confT', { n: conf.length })}</h4>${conf.length ? '<ul class="small">' + conf.map(i => '<li>' + esc(i.c.titleRu) + ' — ' + N.uzs(i.c.price) + ' ↔ ' + esc(i.conflictWith) + '</li>').join('') + '</ul>' : '<p class="small muted">' + t('ap.none') + '</p>'}
<h4>${t('iw.possT', { n: W.res.possible.length })}</h4><p class="tiny muted">${t('iw.possD')}</p>`;
  };
  WS[9] = () => {
    const items = W.res.items.filter(i => i.x && i.state !== 'duplicate' && !isUnchanged(i));
    return `<h3>${t('iw.s9')}</h3><p class="small muted">${t('iw.revD')}</p><div class="row" style="gap:8px"><button class="btn sm" id="rvAll">${t('iw.selValid')}</button><button class="btn sm ghost" id="rvNone">${t('iw.selNone')}</button><span class="small">${t('iw.selected', { n: W.approved.size, m: items.length })}</span></div>
<div class="tbl"><table class="stack"><thead><tr><th></th><th>${t('ap.fName')}</th><th class="r">${t('c.price')}</th><th>${t('ap.status')}</th></tr></thead><tbody>${items.map(i => '<tr><td><input type="checkbox" data-ap="' + esc(i.c.srcId) + '"' + (W.approved.has(i.c.srcId) ? ' checked' : '') + ' aria-label="' + esc(t('iw.approveRow', { n: i.c.titleRu })) + '"></td><td class="small">' + esc(i.c.titleRu) + (i.state === 'review' ? '<br><span class="tiny" style="color:var(--warn)">' + t('iw.willHold') + ': ' + esc(i.x.errors.map(e => t('is.' + e.code)).join('; ')) + '</span>' : '') + '</td><td class="r num">' + N.uzs(i.c.price) + '</td><td><span class="chip ' + (i.state === 'review' ? 'aging' : 'low') + '">' + t('iw.st.' + rowState(i)) + '</span></td></tr>').join('') || '<tr><td colspan="4" class="muted">' + t('iw.nothingNew') + '</td></tr>'}</tbody></table></div>`;
  };
  WB[9] = a => {
    a.querySelectorAll('[data-ap]').forEach(c => c.addEventListener('change', () => { if (c.checked) W.approved.add(c.dataset.ap); else W.approved.delete(c.dataset.ap); R.admin(); }));
    a.querySelector('#rvAll').addEventListener('click', () => { W.approved = new Set(W.res.items.filter(i => i.state === 'ok' && !isUnchanged(i)).map(i => i.c.srcId)); R.admin(); });
    a.querySelector('#rvNone').addEventListener('click', () => { W.approved = new Set(); R.admin(); });
  };
  const reportOf = () => { const r = Object.assign({}, W.res.report); r.approvedForImport = W.approved.size; r.heldForReview = W.res.items.filter(i => i.state === 'review' && W.approved.has(i.c.srcId)).length; return r; };
  WS[10] = () => {
    const r = reportOf();
    return `<h3>${t('iw.s10')}</h3><p class="small muted">${t('iw.repD')}</p><div class="kpi">${P.REPORT_KEYS.filter(k => !['active', 'upcoming', 'expired'].includes(k)).map(k => '<div><span>' + t('ir.' + k) + '</span><b>' + r[k] + '</b></div>').join('')}<div><span>${t('ir.approvedForImport')}</span><b class="g">${r.approvedForImport}</b></div></div>
<p class="small">${t('iw.promoSplit', { a: r.active, u: r.upcoming, e: r.expired })}</p>
${W.imported ? '<div class="notice"><span><b>' + t('iw.importedOk', { n: W.imported.n, b: esc(W.imported.batch) }) + '</b> ' + (W.imported.held ? t('iw.importedHeld', { n: W.imported.held }) : '') + '</span></div>' : ''}
<div class="row" style="gap:8px">${W.imported ? '<button class="btn pri" id="iwSee">' + t('iw.seeRecords') + '</button>' : '<button class="btn pri" id="iwGo"' + (W.approved.size ? '' : ' disabled') + '>' + t('iw.importN', { n: W.approved.size }) + '</button>'}<button class="btn" id="iwRepCsv">${t('iw.repCsv')}</button><button class="btn ghost" id="iwRepJson">${t('iw.repJson')}</button></div>
${!W.approved.size && !W.imported ? '<p class="small muted">' + t('iw.nothingNew') + '</p>' : ''}`;
  };
  WB[10] = a => {
    const go = a.querySelector('#iwGo'); if (go) go.addEventListener('click', L(async function () {
      if (!guard()) return;
      if (!(await N.confirm({ title: t('iw.confT'), body: t('iw.confD', { n: W.approved.size }), ok: t('iw.importN', { n: W.approved.size }) }))) return;
      let batch = W.cands[0].batch || ('up-' + Date.now());
      if (S.realBatches && S.realBatches.some(b => b.id === batch)) { N.toast(t('iw.e.already'), 'warn'); return; }
      const held = W.res.items.filter(i => i.state === 'review' && W.approved.has(i.c.srcId)).length;
      const keep = W.cands.filter(c => W.approved.has(c.srcId)).map(c => Object.assign({}, c, { raw: Array.isArray(c.raw) ? c.raw.slice(0, 20) : c.raw }));
      S.realBatches = S.realBatches || [];
      S.realBatches.push({ id: batch, t: Date.now(), retailer: W.retailer, source: W.source, sourceType: W.sourceType || (W.retailer === 'makro' ? 'official_online' : 'official_catalogue'), url: W.url, fileName: W.fileName, cands: keep, approved: keep.map(c => c.srcId), report: reportOf() });
      N.audit('Import completed', batch + ' · ' + N.rname(N.R[W.retailer]) + ' · ' + keep.length + ' records approved (' + held + ' held for review)');
      W.imported = { n: keep.length, batch, held };
      if (!N.save()) { S.realBatches.pop(); W.imported = null; N.toast(t('ap.storageFull'), 'warn'); R.admin(); return; }
      N.rebuild({ real: true }); N.toast(t('iw.importedOk', { n: keep.length, b: batch }), 'ok'); R.admin();
    }));
    const see = a.querySelector('#iwSee'); if (see) see.addEventListener('click', () => { PS.view = 'records'; PS.batch = W.imported.batch; PS.ret = ''; PS.st = ''; X.AS.tab = 'prices'; R.admin(); });
    a.querySelector('#iwRepCsv').addEventListener('click', L(function () {
      const r = reportOf(), lines = [N.csvLine(['metric', 'value'])].concat(Object.keys(r).map(k => N.csvLine([k, r[k]])));
      lines.push('', N.csvLine(['row', 'name', 'size', 'price', 'regular_price', 'discount_pct', 'unit_price', 'unit', 'status', 'issues']));
      W.res.items.forEach((i, n) => lines.push(N.csvLine([n + 1, i.c.titleRu, i.x && i.x.size.size ? P.fmtSize(i.x.size.size) : '', i.c.price, i.c.old || '', i.x && i.x.discount != null ? i.x.discount : '', i.x && i.x.unitPrice || '', i.x && i.x.basis ? i.x.basis.label : '', rowState(i), i.x ? i.x.issues.map(s => s.code + (s.detail ? ':' + s.detail : '')).join('; ') : i.error])));
      N.saveFile('narx-import-report-' + (W.cands[0].batch || 'batch') + '.csv', '﻿' + lines.join('\n'));
    }));
    a.querySelector('#iwRepJson').addEventListener('click', () => N.saveFile('narx-import-report-' + (W.cands[0].batch || 'batch') + '.json', JSON.stringify({ retailer: W.retailer, source: W.source, sourceType: W.sourceType, url: W.url, file: W.fileName, report: reportOf(), possibleMatches: W.res.possible }, null, 2)));
  };
  X.B.import = function () {
    const a = app();
    const go = (d) => { if (d > 0 && !canNext()) return; W.step = Math.max(1, Math.min(10, W.step + d)); W.err = ''; if (W.step === 5 && !W.res) runPipeline(); R.admin(); const b = document.getElementById('iwBody'); if (b) b.scrollIntoView({ block: 'nearest' }); };
    const bk = a.querySelector('#iwBack'), nx = a.querySelector('#iwNext');
    if (bk) bk.addEventListener('click', () => go(-1)); if (nx) nx.addEventListener('click', () => go(1));
    a.querySelector('#iwReset').addEventListener('click', () => { reset(); W.step = 1; R.admin(); });
    const body = a.querySelector('#iwBody'); if (body && WB[W.step]) L(WB[W.step])(body);
  };

  /* ---------------- minimal .xlsx reader (no library): ZIP + inflate via DecompressionStream ---------------- */
  N.readXlsx = async function (buf) {
    const dv = new DataView(buf), u8 = new Uint8Array(buf);
    let eocd = -1; for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('not an .xlsx (zip) file');
    const n = dv.getUint16(eocd + 10, true); let off = dv.getUint32(eocd + 16, true); const files = {};
    for (let k = 0; k < n; k++) {
      if (dv.getUint32(off, true) !== 0x02014b50) throw new Error('damaged zip directory');
      const method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true), nl = dv.getUint16(off + 28, true), el = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true), lo = dv.getUint32(off + 42, true);
      const name = new TextDecoder().decode(u8.subarray(off + 46, off + 46 + nl)); files[name] = { method, csize, lo }; off += 46 + nl + el + cl;
    }
    const read = async name => {
      const f = files[name]; if (!f) return null;
      const ln = dv.getUint16(f.lo + 26, true), le = dv.getUint16(f.lo + 28, true), data = u8.subarray(f.lo + 30 + ln + le, f.lo + 30 + ln + le + f.csize);
      if (f.method === 0) return new TextDecoder().decode(data);
      if (f.method !== 8 || typeof DecompressionStream === 'undefined') throw new Error('unsupported compression');
      const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return await new Response(ds).text();
    };
    const sheetName = Object.keys(files).filter(f => /^xl\/worksheets\/sheet\d+\.xml$/.test(f)).sort()[0];
    if (!sheetName) throw new Error('no worksheet found');
    const sst = await read('xl/sharedStrings.xml'), strings = [];
    const dp = new DOMParser();
    if (sst) dp.parseFromString(sst, 'application/xml').querySelectorAll('si').forEach(si => strings.push(Array.from(si.querySelectorAll('t')).map(x => x.textContent).join('')));
    const doc = dp.parseFromString(await read(sheetName), 'application/xml'), rows = [];
    const colIdx = ref => { const m = /^([A-Z]+)/.exec(ref || ''); if (!m) return -1; let n2 = 0; for (const ch of m[1]) n2 = n2 * 26 + ch.charCodeAt(0) - 64; return n2 - 1; };
    doc.querySelectorAll('sheetData > row').forEach(r => {
      const row = []; let auto = 0;
      r.querySelectorAll('c').forEach(c => {
        let i = colIdx(c.getAttribute('r')); if (i < 0) i = auto; auto = i + 1;
        const ty = c.getAttribute('t'), v = c.querySelector('v'), is = c.querySelector('is');
        row[i] = ty === 's' ? strings[+(v && v.textContent)] || '' : ty === 'inlineStr' ? (is ? is.textContent : '') : v ? v.textContent : '';
      });
      for (let j = 0; j < row.length; j++) if (row[j] == null) row[j] = '';
      if (row.some(x => String(x).trim() !== '')) rows.push(row);
    });
    if (rows.length > 3001) throw new Error('too many rows');
    return rows;
  };
})();
