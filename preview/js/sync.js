/* Shopping-list sync.
   Without sign-in: lists live only in this browser (localStorage), as before.
   When NARX runs on claude.ai for a signed-in viewer, the artifact platform offers a private per-person store
   (the `db` capability, path data/users/<viewer id>/…, unreadable by anyone else, the owner included).
   On first contact the browser's lists and the account's lists are merged: lists are matched by id, products by product id,
   and a product on both sides keeps the larger quantity, so nothing is lost and nothing is doubled. After that every change
   is written to the account, and changes made on another device arrive live. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, t = N.t;
  const SY = N.sync = { state: 'local', changed: () => { } };
  if (!S.deviceId) { S.deviceId = N.uid('d'); N.save(); }
  let ref = null, ready = false, writing = false, again = false, timer = 0, lastSig = '', tomb = [];
  const KEYS = { local: 'sync.local', on: 'sync.on', busy: 'sync.busy', err: 'sync.err' }, DESC = { local: 'sync.offD', on: 'sync.onD', busy: 'sync.onD', err: 'sync.errD' };

  function set(st) {
    SY.state = st;
    document.querySelectorAll('[data-sync]').forEach(e => { e.textContent = t(KEYS[st]); e.className = e.className.replace(/\b(local|on|busy|err)\b/g, '').trim() + ' ' + st; });
    document.querySelectorAll('[data-sync-d]').forEach(e => { e.textContent = t(DESC[st]); });
  }
  SY.label = () => t(KEYS[SY.state]);
  SY.desc = () => t(DESC[SY.state]);

  // only plain, bounded values leave the page (the stored body must be plain JSON)
  const str = (v, n) => (typeof v === 'string' && v.length <= n ? v : null);
  function clean(b) {
    const o = { id: String(b.id).slice(0, 60), name: b.name == null ? null : String(b.name).slice(0, 40), updated: +b.updated || 0, items: [] };
    if (b.def === 'mine') o.def = 'mine';
    const seen = new Set();
    (Array.isArray(b.items) ? b.items : []).forEach(i => {
      const p = i && str(i.p, 120); if (!p || seen.has(p) || o.items.length >= 300) return; seen.add(p);
      const it = { p, q: Math.max(1, Math.min(99, Math.round(+i.q) || 1)) };
      const s = str(i.s, 120); if (s) it.s = s; if (+i.at) it.at = +i.at;
      o.items.push(it);
    });
    return o;
  }
  const sig = lists => JSON.stringify(lists.map(clean));
  function merge(local, remote) {
    const gone = new Set(tomb), out = new Map();
    remote.filter(b => b && b.id != null && !gone.has(String(b.id))).forEach(b => out.set(String(b.id), clean(b)));
    local.filter(b => !gone.has(String(b.id))).forEach(b => {
      const l = clean(b), r = out.get(l.id);
      if (!r) { out.set(l.id, l); return; }
      const newer = l.updated >= r.updated ? l : r, older = newer === l ? r : l, items = newer.items.map(i => Object.assign({}, i));
      older.items.forEach(i => { const ex = items.find(x => x.p === i.p); if (ex) ex.q = Math.max(ex.q, i.q); else items.push(Object.assign({}, i)); });
      out.set(l.id, Object.assign({}, newer, { items, updated: Math.max(l.updated, r.updated) }));
    });
    let lists = Array.from(out.values());
    // an untouched empty starter list on this browser is not worth keeping next to the account's own lists
    if (lists.length > 1) lists = lists.filter(b => !(b.def === 'mine' && !b.items.length && !b.name && lists.some(x => x !== b && x.items.length)));
    return lists;
  }
  function adopt(lists) {
    S.baskets = lists.length ? lists : [{ id: 'b1', name: null, def: 'mine', items: [] }];
    if (!S.baskets.some(b => b.id === S.active)) S.active = S.baskets[0].id;
  }
  const body = () => ({ v: 1, device: S.deviceId, at: Date.now(), lists: S.baskets.map(clean), deleted: tomb.slice(-60) });

  async function push(retry) {
    if (!ready || !ref) return;
    if (writing) { again = true; return; }
    tomb = Array.from(new Set(tomb.concat(S.deletedLists || []))).slice(-60);
    const b = body(), s = JSON.stringify([b.lists, b.deleted]);
    if (s === lastSig) { set('on'); return; }
    writing = true; set('busy');
    try { await ref.set(b); lastSig = s; set('on'); }
    catch (e) {
      writing = false;
      // a viewer who may only look (a public link, view-only sharing) has no private store to write: stay on browser storage, quietly
      if (e && (e.code === 'invalid_argument' || e.code === 'not_granted' || e.code === 'capability_disabled' || e.code === 'revoked')) { ready = false; ref = null; set('local'); return; }
      if (!retry && e && (e.code === 'unavailable' || !e.code)) { setTimeout(() => push(true), 800 + Math.random() * 1200); return; }
      set('err'); return;
    }
    writing = false;
    if (again) { again = false; push(); }
  }
  SY.erase = async function () { if (!ref) return; ready = false; clearTimeout(timer); try { await ref.delete(); } catch (e) { } }; // "delete my data" removes the account copy too
  SY.changed = function () { if (!ready) return; clearTimeout(timer); timer = setTimeout(() => { timer = 0; push(); }, 700); };

  function first(snap) {
    const d = snap.exists ? snap.data() : null;
    const remote = d && Array.isArray(d.lists) ? d.lists : [];
    tomb = Array.from(new Set([].concat(d && Array.isArray(d.deleted) ? d.deleted : [], S.deletedLists || []).map(String))).slice(-60);
    const before = sig(S.baskets), hadLocal = S.baskets.some(b => b.items.length), hadRemote = remote.some(b => b && Array.isArray(b.items) && b.items.length);
    adopt(merge(S.baskets, remote));
    lastSig = d ? JSON.stringify([remote.map(clean), (d.deleted || []).map(String).slice(-60)]) : '';
    ready = true;
    if (sig(S.baskets) !== before) N.basketChanged('sync');
    if (hadLocal && hadRemote && sig(S.baskets) !== sig(remote)) N.toast(t('sync.merged'), 'ok');
    push();
  }
  function later(snap) {
    if (!snap.exists || (snap.metadata && snap.metadata.hasPendingWrites)) return;
    const d = snap.data(); if (!d || d.device === S.deviceId || !Array.isArray(d.lists)) return;
    const s = JSON.stringify([d.lists.map(clean), (Array.isArray(d.deleted) ? d.deleted : []).map(String).slice(-60)]);
    if (s === lastSig) return;
    tomb = Array.from(new Set(tomb.concat((d.deleted || []).map(String)))).slice(-60);
    const dirty = writing || !!timer;
    adopt(dirty ? merge(S.baskets, d.lists) : merge([], d.lists)); // another device changed the lists: take its version (merged if we have unsaved changes)
    lastSig = s;
    N.basketChanged('sync');
    if (dirty) SY.changed(); else set('on');
  }

  async function start() {
    const cl = window.claude;
    if (!cl || typeof cl.use !== 'function') return; // opened outside claude.ai: browser storage only
    let db = null, user = null;
    try { [db, user] = await Promise.all([cl.use('db'), cl.use('user')]); } catch (e) { return; }
    if (!db || !user) return;
    let id = null; try { id = await user.id(); } catch (e) { id = null; }
    if (!id) return; // not signed in, or no private store for this viewer
    try { ref = db.collection('data/users/' + id).doc('narx-lists'); } catch (e) { return; }
    set('busy');
    const to = setTimeout(() => { if (!ready) set('err'); }, 10000);
    ref.onSnapshot(snap => {
      if (!ready) { if (snap.metadata && snap.metadata.fromCache) return; clearTimeout(to); first(snap); return; }
      later(snap);
    }, () => { clearTimeout(to); set('err'); });
  }
  // the platform answers after the page's first run; nothing waits on it
  setTimeout(start, 0);
})();
