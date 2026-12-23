/* NARX store locator: real grocery store locations on an interactive map with a synchronised list.
   Locations come from js/stores-data.js (window.NARX_LOC), kept separate from price data. The map is drawn in SVG
   from map geometry shipped with the page, because the hosting page cannot load map tiles or the Google Maps script. */
(function () {
  'use strict';
  const N = window.NARX, S = N.S, R = N.routes, esc = N.esc, t = N.t;
  const EMPTY = { stores: [], districts: [], lines: [], meta: {} };
  let prepped = null;
  /* stores-data.js keeps values shared by a whole source in meta.defaults; expand them once. */
  function prep(L) {
    const D = (L.meta && L.meta.defaults) || {};
    L.stores.forEach(s => { const d = D[s.src]; if (d) Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; }); if (s.verified === undefined) s.verified = true; s.pin = typeof s.lat === 'number' && typeof s.lng === 'number'; });
    L.byId = new Map(L.stores.map(s => [s.id, s])); L.areaById = new Map((L.districts || []).map(d => [d.id, d]));
  }
  const LOC = () => { const L = window.NARX_LOC; if (!L || !L.stores) return EMPTY; if (prepped !== L) { prep(L); prepped = L; } return L; };
  const BRANDS = {
    korzinka: { name: 'Korzinka', color: '#E30613', prices: 'korzinka' }, 'korzinka-mahalla': { name: 'Korzinka Mahalla', color: '#F07A1A', prices: null },
    makro: { name: 'Makro', color: '#0B62B8', prices: 'makro' }, magnit: { name: 'Magnit', color: '#0AA39A', prices: 'magnit' },
    havas: { name: 'Havas', color: '#6A2C91', prices: null }, other: { name: '', color: '#3F6B52', prices: null }
  };
  N.LOC_BRANDS = BRANDS;
  const F = { q: '', brands: new Set(), verified: false, district: '', sel: null, me: null, meSrc: null, view: 'map', pick: false, sort: 'name' };
  const brandOf = s => BRANDS[s.brand] || BRANDS.other;
  const brandName = s => s.brand === 'other' || !BRANDS[s.brand] ? (s.brandName || s.name) : BRANDS[s.brand].name;
  const LI = () => ({ en: 0, ru: 1, uz: 2 })[S.lang] || 0;
  const dname = d => (d && d.name ? d.name[LI()] || d.name[0] : '');
  const distOf = id => (id && LOC().areaById ? LOC().areaById.get(id) : null);
  const tx = v => Array.isArray(v) ? (v[LI()] || v[0] || v[1] || v[2] || '') : (v || '');
  // Some official store lists publish names and addresses in Russian only (most Havas stores, some Makro).
  // In English and Uzbek they are shown in Latin letters: common words translated, the rest transliterated letter by letter.
  const LAT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o‘', қ: 'q', ғ: 'g‘', ҳ: 'h' };
  const CY = 'А-Яа-яЁё';
  // whole words only: the letter before a match is looked at by swap() (a look back inside the expression is not understood by iPhones older than iOS 16.4)
  const w = re => new RegExp('(?:' + re + ')(?![' + CY + '])', 'gi'), CYR = new RegExp('[' + CY + ']');
  const swap = (s, re, to) => { let o = '', at = 0, m; re.lastIndex = 0; while ((m = re.exec(s))) { if (m.index && CYR.test(s[m.index - 1])) { re.lastIndex = m.index + 1; continue; } o += s.slice(at, m.index) + (typeof to === 'function' ? to(...m) : to); at = m.index + m[0].length; if (!m[0]) re.lastIndex++; } return o + s.slice(at); };
  const adjDist = (m, a) => a.replace(/ий$/, 'и');
  const WORDS = {
    en: [[w('Ташкентская\\s+обл(?:асть|\\.)?'), 'Tashkent Region'], [w('(?:город|г\\.)\\s*Ташкент(?:а)?'), 'Tashkent'], [w('([' + CY + '-]+?)ская\\s+обл(?:асть|\\.)?'), (m, a) => a + 'skaya Region'],
      [w('([' + CY + '-]+?)ский\\s+(?:р-н|район)\\.?'), (m, a) => adjDist(m, a) + ' district'], [w('(?:р-н|район)\\.?'), 'district'], [w('г\\.\\s*|город\\s+'), ''], [w('массив'), 'massif'], [w('микрорайон|мкр\\.?'), 'microdistrict'],
      [w('кв(?:артал|\\.)'), 'block'], [w('ул(?:ица|\\.)?'), 'st.'], [w('пр(?:оспект|-т|\\.)'), 'ave.'], [w('пер(?:еулок|\\.)'), 'lane'], [w('дом|д\\.'), ''], [w('МСГ|МФЙ|махалля'), 'MFY'], [w('рынок|рынка'), 'market'],
      [w('ТЦ'), 'mall'], [w('продуктовый\\s+магазин|магазин\\s+продуктов'), 'grocery shop'], [w('магазин'), 'shop']],
    uz: [[w('Ташкентская\\s+обл(?:асть|\\.)?'), 'Toshkent viloyati'], [w('(?:город|г\\.)\\s*Ташкент(?:а)?'), 'Toshkent'], [w('([' + CY + '-]+?)ская\\s+обл(?:асть|\\.)?'), (m, a) => a + ' viloyati'],
      [w('([' + CY + '-]+?)ский\\s+(?:р-н|район)\\.?'), (m, a) => adjDist(m, a) + ' tumani'], [w('(?:р-н|район)\\.?'), 'tumani'], [w('г\\.\\s*|город\\s+'), ''], [w('массив'), 'mavzesi'], [w('микрорайон|мкр\\.?'), 'mavzesi'],
      [w('кв(?:артал|\\.)'), 'kvartal'], [w('ул(?:ица|\\.)?'), 'ko‘ch.'], [w('пр(?:оспект|-т|\\.)'), 'shoh ko‘ch.'], [w('пер(?:еулок|\\.)'), 'tor ko‘ch.'], [w('дом|д\\.'), ''], [w('МСГ|МФЙ|махалля'), 'MFY'], [w('рынок|рынка'), 'bozori'],
      [w('ТЦ'), 'SM'], [w('продуктовый\\s+магазин|магазин\\s+продуктов'), 'oziq-ovqat do‘koni'], [w('магазин'), 'do‘kon']]
  };
  function lat(str) { let o = ''; for (const ch of str) { const lo = ch.toLowerCase(), v = LAT[lo]; o += v == null ? ch : (ch !== lo ? (v.charAt(0).toUpperCase() + v.slice(1)) : v); } return o; }
  function latin(str) {
    if (!/[А-Яа-яЁёЎўҚқҒғҲҳ]/.test(str) || S.lang === 'ru') return str;
    let s = String(str).replace(/[аеорсухАВЕКМНОРСТХ]/g, (c, i, all) => (/[A-Za-z]/.test((all[i - 1] || '') + (all[i + 1] || '')) ? 'aeopcyxABEKMHOPCTX'['аеорсухАВЕКМНОРСТХ'.indexOf(c)] : c)); // Cyrillic look-alike letters inside Latin words
    if (!/[А-Яа-яЁё]/.test(s)) return s;
    (WORDS[S.lang] || WORDS.en).forEach(([re, to]) => { s = swap(s, re, to); });
    return lat(s).replace(/\.{2,}/g, '.').replace(/\.(?=[A-Za-z])/g, '. ').replace(/,(?=\S)/g, ', ').replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/\s{2,}/g, ' ').trim();
  }
  N.latin = latin;
  const sname = s => latin(tx(s.name)), saddr = s => latin(tx(s.address));
  N.locName = sname; N.locAddr = saddr;
  const inArea = s => { if (!F.district) return true; if (s.district === F.district) return true; const d = distOf(s.district); return !!(d && d.parent === F.district); };

  /* ---------- geometry ---------- */
  const R_E = 6371.0088;
  const rad = x => x * Math.PI / 180;
  N.haversine = (a, b) => { const dLat = rad(b[0] - a[0]), dLng = rad(b[1] - a[1]); const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2; return 2 * R_E * Math.asin(Math.min(1, Math.sqrt(h))); };
  const fmtKm = km => km < 1 ? t('loc.m', { n: N.fmt(Math.round(km * 1000 / 10) * 10) }) : t('loc.km', { n: (Math.round(km * 10) / 10).toLocaleString(S.lang === 'en' ? 'en' : S.lang === 'ru' ? 'ru' : 'uz') });
  function inPoly(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [yi, xi] = poly[i], [yj, xj] = poly[j]; if (((yi > pt[0]) !== (yj > pt[0])) && (pt[1] < (xj - xi) * (pt[0] - yi) / (yj - yi) + xi)) c = !c; } return c; }
  N.districtAt = pt => { const d = LOC().districts.find(x => (x.polys || [x.poly]).some(p => p && inPoly(pt, p))); return d ? d.id : null; };

  /* ---------- filtering ---------- */
  const norm = s => N.norm(s || '');
  function list() {
    const q = norm(F.q).split(' ').filter(Boolean);
    let out = LOC().stores.filter(s => (!F.brands.size || F.brands.has(BRANDS[s.brand] ? s.brand : 'other')) && (!F.verified || s.verified) && inArea(s));
    if (q.length) out = out.filter(s => { if (!s._hay) { const d = distOf(s.district), p = d && distOf(d.parent); s._hay = norm([].concat(s.name, s.address, brandName(s), d ? d.name : [], p ? p.name : []).filter(Boolean).join(' ')); } return q.every(w => s._hay.includes(w)); });
    if (F.me) { out.forEach(s => { s._d = s.pin ? N.haversine(F.me, [s.lat, s.lng]) : null; }); out.sort((a, b) => (a._d == null) - (b._d == null) || a._d - b._d); }
    else { const ord = Object.keys(BRANDS), key = x => sname(x).replace(/^[\s"'«“]+/, '').replace(/\s*[-–—]\s*/g, ' '); out.sort((a, b) => (b.verified - a.verified) || ord.indexOf(BRANDS[a.brand] ? a.brand : 'other') - ord.indexOf(BRANDS[b.brand] ? b.brand : 'other') || key(a).localeCompare(key(b))); }
    return out;
  }

  /* ---------- map ---------- */
  const M = { cx: 0, cy: 0, k: 1, W: 800, H: 600, lat0: 41.31, el: null, svg: null, raf: 0 };
  const KMIN = 0.03, KMAX = 80, KCITY = 1.6; // KCITY: zoom at which Tashkent district names replace region names
  const proj = (lat, lng) => [(lng - 69.24) * Math.cos(rad(M.lat0)) * 1000, -(lat - M.lat0) * 1000];
  const unproj = (x, y) => [M.lat0 - y / 1000, 69.24 + x / 1000 / Math.cos(rad(M.lat0))];
  const toScreen = (x, y) => [(x - M.cx) * M.k + M.W / 2, (y - M.cy) * M.k + M.H / 2];
  const toWorld = (sx, sy) => [(sx - M.W / 2) / M.k + M.cx, (sy - M.H / 2) / M.k + M.cy];
  function fitTo(pts, pad) {
    if (!pts.length) return;
    const xs = pts.map(p => proj(p[0], p[1])); let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    xs.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    M.cx = (x0 + x1) / 2; M.cy = (y0 + y1) / 2; const w = Math.max(x1 - x0, 2), h = Math.max(y1 - y0, 2);
    M.k = Math.min(60, Math.max(KMIN, Math.min((M.W - (pad || 60)) / w, (M.H - (pad || 60)) / h)));
  }
  const pathOf = pts => pts.map((p, i) => { const [x, y] = proj(p[0], p[1]); return (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); }).join('');
  let baseSvg = null;
  function buildBase() {
    const L = LOC();
    const ar = kind => (L.districts || []).filter(d => (d.kind || 'district') === kind).map(d => (d.polys || [d.poly]).filter(Boolean).map(p => '<path class="' + (kind === 'region' ? 'lm-r' : 'lm-d') + '" d="' + pathOf(p) + 'Z"/>').join('')).join('');
    const ds = ar('region') + ar('district');
    const ln = (L.lines || []).map(l => '<path class="lm-' + esc(l.kind) + '" d="' + pathOf(l.pts) + '"/>').join('');
    baseSvg = '<g class="lm-base">' + ds + ln + '</g>';
  }
  // dark or white figures, whichever reads better on a chain's colour
  const inkOn = hex => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4))), l = .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; return 1.05 / (l + .05) >= 4.5 ? '#fff' : '#12201A'; };
  function clusterize(stores) {
    const cell = 58 / M.k, out = new Map();
    stores.forEach(s => { const [x, y] = proj(s.lat, s.lng); const k = M.k >= 9 ? s.id : Math.floor(x / cell) + ':' + Math.floor(y / cell); if (!out.has(k)) out.set(k, []); out.get(k).push(s); });
    return Array.from(out.values());
  }
  function drawMap() {
    if (!M.svg) return;
    const L = LOC(), stores = list().filter(s => s.pin);
    if (!baseSvg) buildBase();
    const tf = 'translate(' + (M.W / 2 - M.cx * M.k) + ' ' + (M.H / 2 - M.cy * M.k) + ') scale(' + M.k + ')';
    const city = M.k >= KCITY;
    const labels = (L.districts || []).map(d => { if (!d.label) return ''; const kind = d.kind || 'district'; if (kind === 'district' ? !city : (city || d.id === 'UZ-TK' && M.k < 0.6)) return ''; const [sx, sy] = toScreen.apply(null, proj(d.label[0], d.label[1])); if (sx < -80 || sy < -20 || sx > M.W + 80 || sy > M.H + 20) return ''; return '<text class="lm-dl' + (kind === 'region' ? ' rg' : '') + '" x="' + sx.toFixed(1) + '" y="' + sy.toFixed(1) + '">' + esc(dname(d)) + '</text>'; }).join('');
    const groups = clusterize(stores);
    const pins = groups.map(g => {
      if (g.length > 1) { const lat = g.reduce((a, s) => a + s.lat, 0) / g.length, lng = g.reduce((a, s) => a + s.lng, 0) / g.length; const [sx, sy] = toScreen.apply(null, proj(lat, lng)); const r = Math.min(24, 13 + Math.sqrt(g.length) * 1.7);
        const cols = Array.from(new Set(g.map(s => brandOf(s).color))), one = cols.length === 1;
        return '<g class="lm-cl' + (one ? ' one" style="--c:' + cols[0] + ';--t:' + inkOn(cols[0]) : '') + '" data-cl="' + g.map(s => s.id).join(',') + '" transform="translate(' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')" role="button" tabindex="-1" aria-label="' + esc(t('loc.cluster', { n: g.length })) + '"><circle class="hl" r="' + (r + 6).toFixed(1) + '"/><circle class="cr" r="' + r.toFixed(1) + '"/><text dy="4.5">' + g.length + '</text></g>'; }
      const s = g[0], [sx, sy] = toScreen.apply(null, proj(s.lat, s.lng)), b = brandOf(s), on = F.sel === s.id;
      const lab = M.k >= 14 || on ? '<text class="lm-lb' + (on ? ' on' : '') + '" x="14" y="-18">' + esc(sname(s)) + '</text>' : '';
      return '<g class="lm-pin' + (on ? ' on' : '') + (s.verified ? '' : ' unv') + '" data-sid="' + esc(s.id) + '" transform="translate(' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')" role="button" tabindex="-1" aria-label="' + esc(sname(s) + ', ' + saddr(s)) + '">' +
        '<path d="M0 0c-6-8-11-12.5-11-19a11 11 0 0 1 22 0c0 6.5-5 11-11 19z" fill="' + b.color + '" stroke="#fff" stroke-width="2"/><circle cy="-19" r="4.2" fill="#fff"/>' + lab + '</g>';
    }).join('');
    const me = F.me ? (() => { const [sx, sy] = toScreen.apply(null, proj(F.me[0], F.me[1])); return '<g class="lm-me" transform="translate(' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')"><circle r="16" class="halo"/><circle r="7"/></g>'; })() : '';
    M.svg.innerHTML = '<rect class="lm-bg" x="0" y="0" width="' + M.W + '" height="' + M.H + '"/><g transform="' + tf + '" style="--k:' + M.k + '">' + baseSvg + '</g>' + labels + me + pins;
    const sc = scaleBar(); const sb = M.el.querySelector('.lm-scale'); if (sb) sb.innerHTML = sc;
    const cnt = M.el.querySelector('.lm-count'); if (cnt) cnt.textContent = t('loc.shown', { n: stores.length });
  }
  function scaleBar() {
    const a = unproj.apply(null, toWorld(0, M.H - 20)), b = unproj.apply(null, toWorld(100, M.H - 20)), km100 = N.haversine(a, b);
    const nice = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].find(v => v >= km100 * 0.6) || 500, px = 100 * nice / km100;
    return '<span style="width:' + px.toFixed(0) + 'px"></span>' + (nice < 1 ? N.fmt(nice * 1000) + ' ' + t('loc.mUnit') : nice + ' ' + t('loc.kmUnit'));
  }
  function animateTo(lat, lng, k) {
    const [tx, ty] = proj(lat, lng), sx = M.cx, sy = M.cy, sk = M.k, tk = k || Math.max(M.k, 16), t0 = performance.now(), dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420;
    cancelAnimationFrame(M.raf);
    const step = now => { const p = dur ? Math.min(1, (now - t0) / dur) : 1, e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2; M.cx = sx + (tx - sx) * e; M.cy = sy + (ty - sy) * e; M.k = sk + (tk - sk) * e; drawMap(); if (p < 1) M.raf = requestAnimationFrame(step); };
    M.raf = requestAnimationFrame(step);
  }
  function zoomAt(f, sx, sy) {
    const [wx, wy] = toWorld(sx, sy); M.k = Math.min(KMAX, Math.max(KMIN, M.k * f)); const [nx, ny] = toWorld(sx, sy); M.cx += wx - nx; M.cy += wy - ny; drawMap();
  }
  function bindMap() {
    const el = M.el, svg = M.svg;
    const size = () => { const r = el.getBoundingClientRect(); M.W = Math.max(200, r.width); M.H = Math.max(200, r.height); svg.setAttribute('viewBox', '0 0 ' + M.W + ' ' + M.H); drawMap(); };
    const ro = new ResizeObserver(size); ro.observe(el); M.ro = ro;
    const pts = new Map(); let drag = null, moved = false, pinch = null;
    const pos = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    svg.addEventListener('pointerdown', e => { try { svg.setPointerCapture(e.pointerId); } catch (x) { } const [ox, oy] = pos(e); pts.set(e.pointerId, [ox, oy]); moved = false; if (pts.size === 1) drag = { x: ox, y: oy, cx: M.cx, cy: M.cy }; if (pts.size === 2) { const [a, b] = Array.from(pts.values()); pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: M.k }; drag = null; } });
    svg.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const [ox, oy] = pos(e); pts.set(e.pointerId, [ox, oy]);
      if (pinch && pts.size === 2) { const [a, b] = Array.from(pts.values()), d = Math.hypot(a[0] - b[0], a[1] - b[1]); const f = (pinch.k * d / pinch.d) / M.k; zoomAt(f, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); moved = true; return; }
      if (drag) { const dx = ox - drag.x, dy = oy - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true; M.cx = drag.cx - dx / M.k; M.cy = drag.cy - dy / M.k; drawMap(); } });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { const wasDrag = moved; drag = null; if (!wasDrag) clickAt(e); } };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', e => { pts.delete(e.pointerId); drag = null; pinch = null; });
    svg.addEventListener('wheel', e => { e.preventDefault(); const [ox, oy] = pos(e); zoomAt(Math.exp(-e.deltaY * 0.0018), ox, oy); }, { passive: false });
    el.addEventListener('keydown', e => { const st = 60 / M.k; const k = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
      if (k) { e.preventDefault(); M.cx += k[0]; M.cy += k[1]; drawMap(); } else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomAt(1.4, M.W / 2, M.H / 2); } else if (e.key === '-') { e.preventDefault(); zoomAt(1 / 1.4, M.W / 2, M.H / 2); } });
    el.querySelector('[data-z=in]').addEventListener('click', () => zoomAt(1.5, M.W / 2, M.H / 2));
    el.querySelector('[data-z=out]').addEventListener('click', () => zoomAt(1 / 1.5, M.W / 2, M.H / 2));
    el.querySelector('[data-z=fit]').addEventListener('click', () => { fitTo(list().filter(s => s.pin).map(s => [s.lat, s.lng]).concat(F.me ? [F.me] : [])); drawMap(); });
    function clickAt(e) {
      const tgt = document.elementFromPoint(e.clientX, e.clientY), pin = tgt && tgt.closest('[data-sid]'), cl = tgt && tgt.closest('[data-cl]');
      if (pin) { select(pin.dataset.sid, { fromMap: true }); return; }
      if (cl) { const ids = cl.dataset.cl.split(','), ss = ids.map(id => LOC().byId.get(id)).filter(Boolean); const k0 = M.k; fitTo(ss.map(s => [s.lat, s.lng]), 120); if (M.k <= k0 * 1.2) M.k = Math.min(KMAX, k0 * 2.2); drawMap(); return; }
      if (F.pick) { const [ox, oy] = pos(e), ll = unproj.apply(null, toWorld(ox, oy)); setMe(ll, 'map'); F.pick = false; el.classList.remove('picking'); }
    }
  }

  /* ---------- selection, list, card ---------- */
  const fmtHours = h => { if (!h) return ''; if (h === '24h') return t('loc.h24'); const m = /^(\d\d:\d\d)-(\d\d:\d\d)$/.exec(h); return m ? t('loc.daily', { h: m[1] + '–' + m[2] }) : h; };
  const gmLink = s => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.pin ? s.lat.toFixed(6) + ',' + s.lng.toFixed(6) : [brandName(s), saddr(s) || sname(s)].join(', '));
  function cardHtml(s) {
    const b = brandOf(s), d = distOf(s.district), pr = BRANDS[s.brand] && BRANDS[s.brand].prices;
    const note = s.issue ? t('loc.issue.' + s.issue) : (s.verified ? '' : t('loc.unvNote'));
    return '<div class="lc-head"><span class="lc-dot" style="background:' + b.color + '"></span><div><h3>' + esc(sname(s)) + '</h3><div class="tiny muted">' + esc(brandName(s)) + (d ? ' · ' + esc(dname(d)) : '') + '</div></div>' +
      '<button type="button" class="as-ib lc-x" data-close-card aria-label="' + esc(t('loc.closeCard')) + '">×</button></div>' +
      '<div class="lc-badges">' + (s.verified ? '<span class="chip official">' + t('loc.verified') + '</span>' : '<span class="chip warn">' + t('loc.unverified') + '</span>') + (s.status ? '<span class="chip warn">' + t('loc.st.' + s.status) + '</span>' : '') + (!s.pin ? '<span class="chip plain">' + t('loc.noPinChip') + '</span>' : '') + (F.me && s._d != null ? '<span class="chip plain">' + esc(t('loc.away', { d: fmtKm(s._d) })) + '</span>' : '') + '</div>' +
      '<dl class="lc-dl"><dt>' + t('loc.address') + '</dt><dd>' + (saddr(s) ? esc(saddr(s)) : '<span class="muted">' + t('loc.noAddress') + '</span>') + '</dd>' +
      '<dt>' + t('loc.hours') + '</dt><dd>' + (s.hours ? esc(fmtHours(s.hours)) + (s.hoursSrc ? ' <span class="tiny muted">(' + esc(t('loc.src.' + s.hoursSrc)) + ')</span>' : '') : '<span class="muted">' + t('loc.notVerified') + '</span>') + '</dd>' +
      '<dt>' + t('loc.phone') + '</dt><dd>' + (s.phone ? '<a href="tel:' + esc(s.phone.replace(/[^\d+]/g, '')) + '">' + esc(s.phone) + '</a>' + (s.phoneKind === 'chain' ? ' <span class="tiny muted">(' + t('loc.phoneChain') + ')</span>' : '') : '<span class="muted">' + t('loc.noPhone') + '</span>') + '</dd>' +
      '<dt>' + t('loc.source') + '</dt><dd>' + esc(t('loc.src.' + s.source)) + (s.sourceUrl ? ' · <a href="' + esc(s.sourceUrl) + '" target="_blank" rel="noopener">' + t('loc.sourceLink') + '</a>' : '') + (s.checked ? '<br><span class="tiny muted">' + esc(t('loc.checked', { d: N.isoDate(s.checked) })) + '</span>' : '') + '</dd></dl>' +
      (note ? '<p class="tiny lc-note">' + note + '</p>' : '') +
      '<div class="row" style="gap:8px"><a class="btn pri sm" href="' + gmLink(s) + '" target="_blank" rel="noopener">' + t(s.pin ? 'loc.gmaps' : 'loc.gmapsSearch') + '</a>' + (pr ? '<a class="btn sm" href="#products" data-loc-prices="' + esc(pr) + '">' + t('loc.prices') + '</a>' : '') + '</div>' +
      '<p class="tiny muted" style="margin-top:8px">' + (pr ? t(s.brand !== 'magnit' ? 'loc.priceNote' : s.id === 'mg-tc' ? 'loc.priceNoteTc' : 'loc.priceNoteMg') : t('loc.noPrices')) + '</p>';
  }
  function rowHtml(s) {
    const b = brandOf(s), d = distOf(s.district);
    return '<li><button type="button" class="lr' + (F.sel === s.id ? ' on' : '') + '" data-pick="' + esc(s.id) + '" aria-pressed="' + (F.sel === s.id) + '"><span class="lr-dot" style="background:' + b.color + '"></span><span class="lr-b"><b>' + esc(sname(s)) + '</b><span class="tiny muted">' + esc([saddr(s), d ? dname(d) : null].filter(Boolean).join(' · ') || t('loc.noAddress')) + '</span>' +
      '<span class="lr-m">' + (s.verified ? '<span class="tiny lr-v">' + t('loc.verified') + '</span>' : '<span class="tiny lr-u">' + t('loc.unverified') + '</span>') + (s.status ? '<span class="tiny lr-u">' + t('loc.st.' + s.status) + '</span>' : '') + (!s.pin ? '<span class="tiny muted">' + t('loc.noPinChip') + '</span>' : '') + '</span></span>' + (F.me && s._d != null ? '<span class="lr-d num">' + esc(fmtKm(s._d)) + '</span>' : '') + '</button></li>';
  }
  function renderList() {
    const ul = document.getElementById('locList'); if (!ul) return;
    const ls = list(); const max = 400;
    ul.innerHTML = ls.length ? ls.slice(0, max).map(rowHtml).join('') : '<li class="empty"><h3>' + t('loc.none') + '</h3><p class="muted small">' + t('loc.noneD') + '</p></li>';
    const c = document.getElementById('locCount'); if (c) c.textContent = t('loc.count', { n: ls.length });
  }
  function renderCard() {
    const box = document.getElementById('locCard'); if (!box) return;
    const s = LOC().byId && LOC().byId.get(F.sel);
    if (!s) { box.hidden = true; box.innerHTML = ''; return; }
    if (F.me && s.pin) s._d = N.haversine(F.me, [s.lat, s.lng]);
    box.hidden = false; box.innerHTML = cardHtml(s);
  }
  function select(id, o) {
    o = o || {}; F.sel = id; const s = LOC().byId && LOC().byId.get(id); if (!s) return;
    try { history.replaceState(null, '', '#stores-' + id); } catch (e) { }
    renderList(); renderCard();
    if (!o.fromMap && s.pin) animateTo(s.lat, s.lng, Math.max(M.k, 18)); else drawMap();
    const row = document.querySelector('[data-pick="' + CSS.escape(id) + '"]'); if (row && o.fromMap) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (F.view === 'list' && window.matchMedia('(max-width: 860px)').matches) setView('map');
  }
  function setMe(ll, src) {
    F.me = ll; F.meSrc = src; renderList(); renderCard();
    const near = list().filter(s => s.pin).slice(0, 5).map(s => [s.lat, s.lng]); fitTo(near.concat([ll]), 90); if (M.k < 6) M.k = 6; drawMap();
    const st = document.getElementById('locMeSt'); if (st) st.textContent = src === 'gps' ? t('loc.meGps') : t('loc.meMap');
  }
  function setView(v) { F.view = v; const w = document.querySelector('.loc'); if (w) w.dataset.view = v; document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v))); if (v === 'map') requestAnimationFrame(() => drawMap()); }

  /* ---------- page ---------- */
  function areaOptions(L) {
    const has = new Set(L.stores.map(s => s.district)), opt = d => '<option value="' + esc(d.id) + '"' + (F.district === d.id ? ' selected' : '') + '>' + esc(dname(d)) + '</option>';
    const by = kind => (L.districts || []).filter(d => (d.kind || 'district') === kind && (has.has(d.id) || kind === 'region' && L.districts.some(x => x.parent === d.id && has.has(x.id)))).sort((a, b) => (b.id === 'UZ-TK') - (a.id === 'UZ-TK') || dname(a).localeCompare(dname(b)));
    const rg = by('region'), ds = by('district');
    return (rg.length ? '<optgroup label="' + esc(t('loc.regionsG')) + '">' + rg.map(opt).join('') + '</optgroup>' : '') + (ds.length ? '<optgroup label="' + esc(t('loc.tashDistrictsG')) + '">' + ds.map(opt).join('') + '</optgroup>' : '');
  }
  /* Tashkent first: the opening view shows the capital, the fit button shows everything that matches. */
  const tashkentPts = stores => stores.filter(s => s.pin && (s.district === 'UZ-TK' || (distOf(s.district) || {}).parent === 'UZ-TK')).map(s => [s.lat, s.lng]);
  R.stores = function (param) {
    const L = LOC(), stores = L.stores;
    document.title = t('loc.title') + ' · NARX';
    const brands = Object.keys(BRANDS).filter(k => stores.some(s => (BRANDS[s.brand] ? s.brand : 'other') === k));
    const counts = k => stores.filter(s => (BRANDS[s.brand] ? s.brand : 'other') === k).length;
    const ver = stores.filter(s => s.verified).length;
    N.view(`<div class="wrap page-head loc-head">${N.crumbs([['', t('nav.stores')]])}
<h1>${t('loc.title')}</h1>
<p class="lst-sub">${stores.length ? t('loc.lead', { n: N.fmt(stores.length), v: N.fmt(ver), c: esc(L.meta.area ? L.meta.area[LI()] : '') }) : t('loc.empty')}</p></div>
<div class="wrap loc" data-view="${F.view}">
<div class="loc-tools">
  <label class="loc-search"><span class="sr">${t('loc.searchL')}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="locQ" type="search" autocomplete="off" placeholder="${esc(t('loc.searchPh'))}" value="${esc(F.q)}"></label>
  <div class="loc-chips" role="group" aria-label="${esc(t('loc.brandsL'))}">${brands.map(k => '<button type="button" class="loc-chip" data-brand="' + k + '" aria-pressed="' + F.brands.has(k) + '"><span style="background:' + BRANDS[k].color + '"></span>' + esc(k === 'other' ? t('loc.other') : BRANDS[k].name) + ' <span class="tiny muted">' + counts(k) + '</span></button>').join('')}</div>
  <div class="loc-row">
    <label class="f sm"><span class="sr">${t('loc.districtL')}</span><select id="locD"><option value="">${t('loc.allDistricts')}</option>${areaOptions(L)}</select></label>
    <label class="loc-tg"><input type="checkbox" id="locV"${F.verified ? ' checked' : ''}> ${t('loc.onlyVerified')}</label>
    <button type="button" class="btn sm" id="locMe"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8"/></svg> ${t('loc.nearMe')}</button>
    <button type="button" class="btn sm ghost" id="locPick">${t('loc.pick')}</button>
  </div>
  <p class="tiny muted" id="locMeSt" role="status">${F.me ? (F.meSrc === 'gps' ? t('loc.meGps') : t('loc.meMap')) : ''}</p>
  <div class="seg loc-vt" role="group" aria-label="${esc(t('loc.viewL'))}"><button type="button" data-view="map" aria-pressed="${F.view === 'map'}">${t('loc.map')}</button><button type="button" data-view="list" aria-pressed="${F.view === 'list'}">${t('loc.list')}</button></div>
</div>
<aside class="loc-side" aria-label="${esc(t('loc.listL'))}"><div class="loc-lh"><b id="locCount"></b>${F.me ? '<span class="tiny muted">' + t('loc.byDistance') + '</span>' : ''}</div><ul class="loc-list" id="locList"></ul></aside>
<div class="loc-map" id="locMap" tabindex="0" aria-label="${esc(t('loc.mapL'))}" aria-describedby="locMapHelp">
  <svg id="locSvg" role="group" aria-label="${esc(t('loc.mapL'))}"></svg>
  <div class="lm-ctl"><button type="button" data-z="in" aria-label="${esc(t('loc.zin'))}">+</button><button type="button" data-z="out" aria-label="${esc(t('loc.zout'))}">−</button><button type="button" data-z="fit" aria-label="${esc(t('loc.zfit'))}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
  <div class="lm-scale" aria-hidden="true"></div><div class="lm-count tiny" aria-hidden="true"></div>
  <p class="sr" id="locMapHelp">${t('loc.mapHelp')}</p>
  <div class="lm-attr tiny">${esc(L.meta.attribution || '')}</div>
  <section class="loc-card card" id="locCard" hidden aria-live="polite"></section>
</div>
</div>
<!--later-->
<div class="wrap loc-more"><p class="loc-sep">${t('loc.sepNote')}</p>${N.realRetailersHtml ? N.realRetailersHtml() : ''}
<section class="loc-src" aria-labelledby="locSrcT"><h2 id="locSrcT">${t('loc.srcT')}</h2><ul>${(L.meta.sources || []).map(s => '<li>' + esc(s.name[LI()] || s.name[0]) + (s.url ? ' — <a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + '</a>' : '') + (s.date ? ' <span class="muted">(' + esc(t('loc.collected', { d: N.isoDate(s.date) })) + ')</span>' : '') + '</li>').join('')}</ul></section></div>`, 'parts');
    M.el = document.getElementById('locMap'); M.svg = document.getElementById('locSvg'); baseSvg = null;
    if (param && L.byId && L.byId.has(param)) F.sel = param;
    const r = M.el.getBoundingClientRect(); M.W = r.width || 800; M.H = r.height || 600;
    const startPts = F.district ? list().filter(s => s.pin).map(s => [s.lat, s.lng]) : tashkentPts(stores);
    fitTo(startPts.length ? startPts : stores.filter(s => s.pin).map(s => [s.lat, s.lng]));
    bindMap(); renderList(); renderCard();
    if (F.sel) { const s = L.byId.get(F.sel); if (s && s.pin) { const [x, y] = proj(s.lat, s.lng); M.cx = x; M.cy = y; M.k = Math.max(M.k, 16); } }
    drawMap();
    const rerender = () => { renderList(); drawMap(); };
    let qt = 0;
    document.getElementById('locQ').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { F.q = e.target.value; rerender(); const ls = list().filter(s => s.pin); if (F.q && ls.length && ls.length <= 60) { fitTo(ls.map(s => [s.lat, s.lng]), 80); drawMap(); } }, 120); });
    document.querySelectorAll('[data-brand]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.brand; if (F.brands.has(k)) F.brands.delete(k); else F.brands.add(k); b.setAttribute('aria-pressed', String(F.brands.has(k))); rerender(); }));
    document.getElementById('locD').addEventListener('change', e => { F.district = e.target.value; rerender(); const ls = list().filter(s => s.pin); if (ls.length) { fitTo(ls.map(s => [s.lat, s.lng]), 80); drawMap(); } });
    document.getElementById('locV').addEventListener('change', e => { F.verified = e.target.checked; rerender(); });
    document.getElementById('locList').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) select(b.dataset.pick); });
    document.getElementById('locCard').addEventListener('click', e => {
      if (e.target.closest('[data-close-card]')) { F.sel = null; try { history.replaceState(null, '', '#stores'); } catch (x) { } renderCard(); renderList(); drawMap(); }
      const pr = e.target.closest('[data-loc-prices]'); if (pr && N.openProducts) { e.preventDefault(); N.openProducts({ ret: pr.dataset.locPrices }); }
    });
    document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
    document.getElementById('locPick').addEventListener('click', () => { F.pick = true; M.el.classList.add('picking'); setView('map'); document.getElementById('locMeSt').textContent = t('loc.pickNow'); M.el.focus({ preventScroll: true }); });
    document.getElementById('locMe').addEventListener('click', () => {
      const st = document.getElementById('locMeSt');
      if (!navigator.geolocation) { st.textContent = t('loc.geoNo'); return; }
      st.textContent = t('loc.geoAsk');
      try {
        navigator.geolocation.getCurrentPosition(p => setMe([p.coords.latitude, p.coords.longitude], 'gps'), err => { st.textContent = (err && err.code === 1 ? t('loc.geoDenied') : t('loc.geoFail')) + ' ' + t('loc.geoAlt'); }, { enableHighAccuracy: false, timeout: 9000, maximumAge: 300000 });
      } catch (e) { st.textContent = t('loc.geoFail') + ' ' + t('loc.geoAlt'); }
    });
  };
  /* Small static preview for the home page: Tashkent district outlines and one dot per Tashkent store, no interaction. */
  N.locMini = function (w, h) {
    const L = LOC(); if (!L.stores.length) return '';
    const inCity = s => s.pin && (s.district === 'UZ-TK' || (distOf(s.district) || {}).parent === 'UZ-TK');
    const shapes = []; L.districts.filter(d => d.kind === 'district' || d.id === 'UZ-TK').forEach(d => (d.polys || [d.poly]).forEach(p => p && shapes.push(p)));
    const city = L.stores.filter(inCity);
    const pts = (shapes.length ? [].concat.apply([], shapes) : city.map(s => [s.lat, s.lng])).map(p => proj(p[0], p[1]));
    if (!pts.length) return '';
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    const k = Math.min((w - 16) / Math.max(1, x1 - x0), (h - 16) / Math.max(1, y1 - y0)), ox = (w - (x1 - x0) * k) / 2, oy = (h - (y1 - y0) * k) / 2;
    const sc = (lat, lng) => { const [x, y] = proj(lat, lng); return [(ox + (x - x0) * k).toFixed(1), (oy + (y - y0) * k).toFixed(1)]; };
    const dpath = shapes.map(p => p.map((q, i) => (i ? 'L' : 'M') + sc(q[0], q[1]).join(' ')).join('') + 'Z').join('');
    const order = city.slice().sort((a, b) => (a.verified === b.verified ? 0 : a.verified ? 1 : -1));
    return '<svg class="lmini" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(t('home.locMap', { n: city.length })) + '">' + (dpath ? '<path class="lmini-d" d="' + dpath + '"/>' : '') + '<g class="lmini-p">' +
      order.map(s => { const [x, y] = sc(s.lat, s.lng); return '<circle cx="' + x + '" cy="' + y + '" r="' + (s.verified ? 3 : 2.4) + '" fill="' + brandOf(s).color + '"' + (s.verified ? '' : ' fill-opacity=".5"') + '/>'; }).join('') + '</g></svg>';
  };
  /* Lookup used by the assistant: brand and area are read from the question; never guesses a location. */
  N.locFind = function (text, o) {
    const L = LOC(); if (!L.stores.length) return null; o = o || {};
    const q = ' ' + norm(text) + ' ';
    let brand = o.brand || null;
    if (!brand) brand = /mahall/.test(q) ? 'korzinka-mahalla' : /korzink/.test(q) ? 'korzinka' : /\bmakro/.test(q) ? 'makro' : /\bmagnit/.test(q) ? 'magnit' : /\bxavas|\bhavas|\bkhavas/.test(q) ? 'havas' : null;
    const stem = w => w.slice(0, Math.max(4, w.length - 2));
    const key = n => { const ws = norm(n).split(' ').filter(Boolean); return ws[0] && ws[0].length <= 5 && ws[1] ? ws[0] + ' ' + ws[1] : ws[0] || ''; };
    const hit = x => x.name.some(n => { const w = key(n); return w.length >= 4 && q.includes(' ' + stem(w)); });
    const areas = L.districts || [], regionWord = /regi|oblast|viloyat|vil\b|област|вилоят/.test(q);
    const d = o.district ? areas.find(x => x.id === o.district || x.name.some(n => norm(n) === norm(o.district) || key(n) === key(o.district))) :
      (areas.filter(x => x.kind !== 'region').find(hit) || (regionWord && /tashk|toshk/.test(q) ? areas.find(x => x.id === 'UZ-TO') : null) || areas.filter(x => x.kind === 'region' && x.id !== 'UZ-TO').find(hit) || null);
    const okB = s => !brand || s.brand === brand || (brand === 'korzinka' && /^korzinka/.test(s.brand));
    const okA = s => !d || s.district === d.id || (distOf(s.district) || {}).parent === d.id;
    const ss = L.stores.filter(s => okB(s) && okA(s)).sort((a, b) => (b.verified - a.verified) || sname(a).localeCompare(sname(b)));
    return { brand, brandName: brand ? (BRANDS[brand] || BRANDS.other).name : null, district: d ? d.id : null, districtName: d ? dname(d) : null, total: ss.length, stores: ss.slice(0, o.limit || 5) };
  };
  N.locLoaded = () => !!(window.NARX_LOC && window.NARX_LOC.stores && window.NARX_LOC.stores.length);
  /* Home-page teaser; rendered again once js/stores-data.js has loaded (it loads after the page, not before). */
  N.locTeaserHtml = function () {
    const ok = N.locLoaded(), ls = N.locStats(), L = LOC();
    const tash = L.stores.filter(s => s.district === 'UZ-TK' || (distOf(s.district) || {}).parent === 'UZ-TK').length;
    const chips = Object.keys(ls.by).sort((x, y) => (x === 'other') - (y === 'other') || ls.by[y] - ls.by[x]).map(b => '<a class="loc-chip" href="#stores"><span aria-hidden="true" style="background:' + (BRANDS[b] || BRANDS.other).color + '"></span>' + esc(b === 'other' ? t('loc.other') : BRANDS[b].name) + ' <b>' + N.fmt(ls.by[b]) + '</b></a>').join('');
    return '<a class="bt-mapbg" href="#stores" tabindex="-1" aria-hidden="true">' + (ok ? N.locMini(560, 520) : '') + '</a><div class="bt-mt"><h3 class="fxh" id="stT">' + t('home.locT') + '</h3><p>' +
      (ok ? t('home.locSub', { n: N.fmt(ls.n), t: N.fmt(tash), v: N.fmt(ls.verified) }) : t('loc.loading')) + '</p>' + (chips ? '<div class="bt-chips">' + chips + '</div>' : '') + '<a class="btn" href="#stores">' + t('home.locCta') + '</a><p class="tiny">' + t('loc.sepNote') + '</p></div>';
  };
  N.locBrandName = s => brandName(s);
  N.locDistrictName = id => dname(distOf(id));
  N.locStats = () => { const s = LOC().stores, by = {}; s.forEach(x => { const b = BRANDS[x.brand] && x.brand !== 'other' ? x.brand : 'other'; by[b] = (by[b] || 0) + 1; }); return { n: s.length, verified: s.filter(x => x.verified).length, brands: Object.keys(by), by }; };
})();
