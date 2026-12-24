/* =====================================================================
   canvas-editor.js v2 — ตัวแก้ไขแคนวาสอิสระ (ชุดทำป้ายโฆษณา/บิลบอร์ด)
   ===================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  if (!StoreDB.currentStoreId()) return;
  const esc = StoreDB.escapeHtml;
  const $ = (id) => document.getElementById(id);
  const CR = CanvasRender;

  const screenId = StoreDB.getSelectedScreenId();
  const screen = StoreDB.getScreen(screenId);
  if (!screen) { window.location.replace('dashboard.html'); return; }
  StoreDB.setSelectedScreen(screenId);

  const [rw, rh] = String(screen.ratio || '16:9').split(':').map(Number);
  const ratio = (rw && rh) ? rw / rh : 16 / 9;

  $('ce-title').textContent = screen.name;
  $('ce-tpl').href = `template-select.html?screen=${encodeURIComponent(screenId)}`;
  $('ce-open-tv').addEventListener('click', () => window.open(StoreDB.tvUrl(screenId, screen.ratio), '_blank'));

  const cv = $('cv'), wrap = $('ce-wrap'), panel = $('ce-panel');
  const fileInput = $('ce-file'), filesInput = $('ce-files');

  /* ---------- ข้อมูล ---------- */
  const products = StoreDB.ensureProducts();
  const getCtx = (live) => ({ store: StoreDB.getStore(), products, videos: StoreDB.getVideos(), live: !!live, warn: !live, editor: !live, ar: ratio });

  // เอกสารของจอ = หลายหน้า (pages) ส่วน state = หน้าที่กำลังแก้อยู่
  let doc = StoreDB.getScreenState(screenId);
  const tplPreset = CR.templatePreset(screen.templateId);
  let upgraded = false;
  const urlTpl = new URLSearchParams(window.location.search).get('tpl');
  if (doc && doc.kind === 'free-canvas' && doc.tpl && urlTpl && doc.tpl !== urlTpl && CR.templatePreset(urlTpl)) { doc = null; }
  if (!doc || doc.kind !== 'free-canvas') {
    doc = tplPreset ? CR.presetState(tplPreset, getCtx()) : CR.defaultState(getCtx());
    upgraded = true;
  }
  if (!Array.isArray(doc.pages)) upgraded = true;
  doc = CR.normalizeDoc(doc);
  if (!doc.tpl && screen.templateId) { doc.tpl = screen.templateId; upgraded = true; }
  if (upgraded) { try { StoreDB.saveScreenState(screenId, doc); } catch (_) {} }
  let pageIdx = 0;
  let state = doc.pages[0];

  let selectedId = null, tab = 'blocks', menuFilter = 'all', uploadTarget = null;
  let libCat = 0, libReplace = false, snapOn = true;
  const openSecs = new Set(['main']);

  const getBlock = (id) => state.blocks.find(b => b.id === id) || null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const r1 = (v) => Math.round(v * 10) / 10;

  /* ---------- บันทึก + ประวัติ (ย้อนกลับ/ทำซ้ำ) ---------- */
  const hist = { undo: [], redo: [], last: JSON.stringify(doc) };
  let saveTimer = null;
  function setStatus(msg, err) { const el = $('ce-save'); el.textContent = msg; el.classList.toggle('err', !!err); }
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); }
  function updateHistBtns() { $('ce-undo').disabled = !hist.undo.length; $('ce-redo').disabled = !hist.redo.length; }
  function saveOnly() {
    try { StoreDB.saveScreenState(screenId, doc); setStatus('✓'); }
    catch (_) { setStatus('บันทึกไม่สำเร็จ (พื้นที่เต็ม)', true); toast('บันทึกไม่สำเร็จ — พื้นที่เก็บข้อมูลเต็ม ลองลบรูปที่ไม่ใช้'); }
  }
  function persistNow() {
    saveOnly();
    const snap = JSON.stringify(doc);
    if (snap !== hist.last) { hist.undo.push(hist.last); if (hist.undo.length > 40) hist.undo.shift(); hist.redo = []; hist.last = snap; updateHistBtns(); }
  }
  function schedulePersist() { setStatus('กำลังบันทึก…'); clearTimeout(saveTimer); saveTimer = setTimeout(persistNow, 350); refreshThumbSoon(); }
  function flushPersist() { if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; persistNow(); } }
  function restore(str) {
    doc = JSON.parse(str); hist.last = str;
    pageIdx = Math.min(pageIdx, doc.pages.length - 1); state = doc.pages[pageIdx];
    if (selectedId && !getBlock(selectedId)) selectedId = null;
    redraw(); renderPanel(); renderPages(); saveOnly(); updateHistBtns();
  }
  $('ce-undo').addEventListener('click', () => { flushPersist(); if (!hist.undo.length) return; hist.redo.push(hist.last); restore(hist.undo.pop()); });
  $('ce-redo').addEventListener('click', () => { flushPersist(); if (!hist.redo.length) return; hist.undo.push(hist.last); restore(hist.redo.pop()); });
  $('ce-snap').addEventListener('click', () => { snapOn = !snapOn; $('ce-snap').classList.toggle('on', snapOn); toast(snapOn ? 'เปิดแม่เหล็กช่วยจัดชิด' : 'ปิดแม่เหล็กช่วยจัดชิด'); });

  /* ---------- แคนวาส ---------- */
  function fitCanvas() {
    const w = wrap.clientWidth - 12, h = wrap.clientHeight - 12;
    if (w <= 0 || h <= 0) return;
    const cw = Math.min(w, h * ratio);
    cv.style.width = cw + 'px'; cv.style.height = (cw / ratio) + 'px';
  }
  if (window.ResizeObserver) new ResizeObserver(fitCanvas).observe(wrap);
  window.addEventListener('resize', fitCanvas);
  fitCanvas();
  CR.watchSize(cv);

  let guideV, guideH;
  function decorate() {
    cv.querySelectorAll('.cv-sel').forEach(e => { e.classList.remove('cv-sel'); e.querySelectorAll('.cv-h').forEach(h => h.remove()); });
    guideV = document.createElement('div'); guideV.className = 'cv-guide cv-guide-v';
    guideH = document.createElement('div'); guideH.className = 'cv-guide cv-guide-h';
    cv.appendChild(guideV); cv.appendChild(guideH);
    if (!selectedId) return;
    const el = cv.querySelector(`.cb[data-id="${selectedId}"]`);
    const b = getBlock(selectedId);
    if (!el || !b) { selectedId = null; return; }
    el.classList.add('cv-sel');
    if (b.locked) return;
    ['nw', 'ne', 'sw', 'se'].forEach(k => { const h = document.createElement('i'); h.className = 'cv-h cv-h-' + k; h.dataset.h = k; el.appendChild(h); });
  }
  function redraw() { CR.render(cv, state, getCtx(false)); decorate(); }

  /* ---------- เลือก / ลาก / ย่อขยาย ---------- */
  function select(id, switchTab) {
    selectedId = id; decorate();
    if (id && switchTab) tab = 'settings';
    renderTabs(); renderPanel();
  }

  let drag = null;
  const MIN = 2;
  function snapMove(b, nx, ny) {
    const TH = 1.3, xs = [0, 50, 100], ys = [0, 50, 100];
    state.blocks.forEach(o => { if (o.id === b.id || o.hidden) return; xs.push(o.x, o.x + o.w / 2, o.x + o.w); ys.push(o.y, o.y + o.h / 2, o.y + o.h); });
    const best = (offs, pos, targets) => {
      let r = null;
      offs.forEach(off => targets.forEach(t => { const d = t - (pos + off); if (Math.abs(d) <= TH && (!r || Math.abs(d) < Math.abs(r.d))) r = { d, t }; }));
      return r;
    };
    const bx = best([0, b.w / 2, b.w], nx, xs), by = best([0, b.h / 2, b.h], ny, ys);
    return { x: bx ? nx + bx.d : nx, y: by ? ny + by.d : ny, gx: bx ? bx.t : null, gy: by ? by.t : null };
  }
  cv.addEventListener('pointerdown', (e) => {
    const handle = e.target.closest('.cv-h'), blockEl = e.target.closest('.cb');
    if (!blockEl) { if (selectedId) select(null); return; }
    const id = blockEl.dataset.id, b = getBlock(id);
    if (!b) return;
    if (selectedId !== id) select(id, true);
    if (b.locked) { e.preventDefault(); return; }
    drag = { mode: handle ? 'resize' : 'move', h: handle ? handle.dataset.h : '', id, b, sx: e.clientX, sy: e.clientY,
      rect: cv.getBoundingClientRect(), orig: { x: b.x, y: b.y, w: b.w, h: b.h }, moved: false };
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag.sx) / drag.rect.width * 100, dy = (e.clientY - drag.sy) / drag.rect.height * 100;
    if (Math.abs(dx) + Math.abs(dy) > 0.3) drag.moved = true;
    const o = drag.orig, b = drag.b;
    if (drag.mode === 'move') {
      let nx = clamp(o.x + dx, -o.w * 0.6, 100 - o.w * 0.4), ny = clamp(o.y + dy, -o.h * 0.6, 100 - o.h * 0.4);
      let gx = null, gy = null;
      if (snapOn) { const s = snapMove(b, nx, ny); nx = s.x; ny = s.y; gx = s.gx; gy = s.gy; }
      b.x = r1(nx); b.y = r1(ny);
      if (guideV) { guideV.style.display = gx == null ? 'none' : 'block'; if (gx != null) guideV.style.left = gx + '%'; }
      if (guideH) { guideH.style.display = gy == null ? 'none' : 'block'; if (gy != null) guideH.style.top = gy + '%'; }
    } else {
      const h = drag.h;
      let l = o.x, r = o.x + o.w, t = o.y, bt = o.y + o.h;
      if (h.includes('w')) l = clamp(o.x + dx, -20, r - MIN);
      if (h.includes('e')) r = clamp(o.x + o.w + dx, l + MIN, 120);
      if (h.includes('n')) t = clamp(o.y + dy, -20, bt - MIN);
      if (h.includes('s')) bt = clamp(o.y + o.h + dy, t + MIN, 120);
      b.x = r1(l); b.y = r1(t); b.w = r1(r - l); b.h = r1(bt - t);
    }
    const el = cv.querySelector(`.cb[data-id="${drag.id}"]`);
    if (el) CR.applyGeometry(el, b);
  });
  function endDrag() {
    if (!drag) return;
    const wasResize = drag.mode === 'resize', moved = drag.moved;
    drag = null;
    if (guideV) guideV.style.display = 'none';
    if (guideH) guideH.style.display = 'none';
    if (moved) { schedulePersist(); if (wasResize) redraw(); if (tab === 'settings') renderPanel(); }
  }
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);

  /* ---------- เพิ่ม / ลบ / จัดลำดับ ---------- */
  function addBlock(b, stay) {
    state.blocks.push(b); redraw(); schedulePersist();
    if (stay) { selectedId = b.id; decorate(); renderPanel(); } else select(b.id, true);
  }
  $('ce-addbar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (btn) {
      const type = btn.dataset.add, ctx = getCtx();
      if (type === 'video' && !ctx.videos.length) toast('ยังไม่มีวิดีโอในคลัง — เพิ่มได้ที่เมนู "จัดการวิดีโอ"');
      addBlock(CR.newBlock(type, ctx));
      return;
    }
    if (e.target.closest('[data-openlib]')) { tab = 'lib'; libReplace = false; libCat = 0; renderTabs(); renderPanel(); }
  });
  // เพิ่มองค์ประกอบทั้งหมด
  // หน้าต่าง "อื่นๆ": แสดงเฉพาะเครื่องมือที่ปรับแต่งได้จริง (ไม่ซ้ำกับปุ่มด้านล่าง และไม่มีสติกเกอร์ธรรมดา)
  const SHEET_GROUPS = [
    ['เครื่องมือจัดหน้าแบบมืออาชีพ', ['title', 'menulist', 'infobar']], ['เครื่องมือแสดงสินค้า (ใหม่)', ['photo', 'hero', 'shelf', 'combo', 'pricetable', 'pricetag', 'wave', 'tabs', 'legend']],
    ['เครื่องมือตกแต่ง', ['frame', 'divider', 'heading', 'banner', 'hang', 'curve', 'card', 'glass', 'glow', 'arrow', 'note', 'shape']],
    ['ป้ายข้อมูลร้าน', ['chalk', 'wifi', 'hours', 'logo', 'clock', 'countdown', 'ticker']],
    ['สื่อและลิงก์', ['slideshow', 'qr']]
  ];
  $('ce-sheet-grid').innerHTML = SHEET_GROUPS.map(([title, types]) => {
    const items = types.map(t => CR.BLOCK_INFO.find(x => x[0] === t)).filter(Boolean);
    return `<div class="ce-sheet-h">${esc(title)}</div>` + items.map(([t, ic, name, desc]) => `<button type="button" class="ce-sheet-item" data-type="${t}"><i>${esc(ic)}</i><b>${esc(name)}</b><span>${esc(desc)}</span></button>`).join('');
  }).join('');
  $('ce-more').addEventListener('click', () => $('ce-sheet').classList.add('open'));
  $('ce-sheet-close').addEventListener('click', () => $('ce-sheet').classList.remove('open'));
  $('ce-sheet').addEventListener('click', (e) => {
    const it = e.target.closest('[data-type]');
    if (it) {
      $('ce-sheet').classList.remove('open');
      const ctx = getCtx();
      if (it.dataset.type === 'video' && !ctx.videos.length) toast('ยังไม่มีวิดีโอในคลัง — เพิ่มได้ที่เมนู "จัดการวิดีโอ"');
      addBlock(CR.newBlock(it.dataset.type, ctx));
    } else if (e.target === $('ce-sheet')) $('ce-sheet').classList.remove('open');
  });

  const LOCK_SVG = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-.14em"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>', UNLOCK_SVG = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-.14em"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/></svg>', TRASH_SVG = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-.14em"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
  const ICON = { menulist: '☷', title: 'Aa', infobar: '▬', pricetable: '▦', wave: '〰', hero: '★', shelf: '▤', combo: '▣', pricetag: '◈', tabs: '☰', legend: '☺', text: 'T', logo: 'L', image: '▣', video: '▶', menu: '☰', shape: '■', sticker: '☺', badge: '★', clock: '◷', ticker: '↔', countdown: '◔', slideshow: '▦', qr: '▩', frame: '▢', divider: '―', chalk: '▤', wifi: '≋', hours: '◐', banner: '▭', steamcup: '♨', seal: '◎', note: '▤', band: '▦', stars: '★', heading: 'H', card: '▣', glass: '◫', glow: '✺', arrow: '➜', hang: '⌂', curve: '⌒' };
  function blockLabel(b) {
    if (b.type === 'text' || b.type === 'badge') return (b.text || CR.BLOCK_LABELS[b.type]).replace(/\s+/g, ' ').slice(0, 20);
    if (b.type === 'sticker') return 'สติกเกอร์: ' + (CR.STICKER_NAMES[CR.STICKER_KEY(b.emoji)] || '');
    if (b.type === 'menu') return 'เมนู: ' + (b.title || `${(b.items || []).length} รายการ`);
    if (b.type === 'chalk') return 'ชอล์ก: ' + String(b.text || '').split('\n')[0].slice(0, 14);
    if (b.type === 'ticker') return 'วิ่ง: ' + String(b.text || '').slice(0, 14);
    return CR.BLOCK_LABELS[b.type] || b.type;
  }

  function doAction(act) {
    const i = state.blocks.findIndex(b => b.id === selectedId);
    if (i < 0) return;
    const b = state.blocks[i];
    if (act === 'up' && i < state.blocks.length - 1) [state.blocks[i], state.blocks[i + 1]] = [state.blocks[i + 1], state.blocks[i]];
    else if (act === 'down' && i > 0) [state.blocks[i], state.blocks[i - 1]] = [state.blocks[i - 1], state.blocks[i]];
    else if (act === 'dup') { const c = JSON.parse(JSON.stringify(b)); c.id = CR.uid(); c.x = r1(b.x + 3); c.y = r1(b.y + 3); c.locked = false; state.blocks.push(c); selectedId = c.id; }
    else if (act === 'del') { if (!confirm('ลบบล็อกนี้?')) return; state.blocks.splice(i, 1); selectedId = null; tab = 'blocks'; }
    else if (act === 'hide') b.hidden = !b.hidden;
    else if (act === 'lock') b.locked = !b.locked;
    redraw(); schedulePersist(); renderTabs(); renderPanel();
  }

  /* ---------- ฟอร์ม ---------- */
  const f = {
    text: (l, p, v, scope) => `<div class="pf"><label>${l}</label><input type="text" data-p="${p}" ${scope ? `data-scope="${scope}"` : ''} value="${esc(v)}"></div>`,
    area: (l, p, v) => `<div class="pf"><label>${l}</label><textarea data-p="${p}" rows="2">${esc(v)}</textarea></div>`,
    color: (l, p, v, scope) => `<div class="pf"><label>${l}</label><input type="color" data-p="${p}" ${scope ? `data-scope="${scope}"` : ''} value="${esc(/^#[0-9a-fA-F]{6}$/.test(v || '') ? v : '#ffffff')}"></div>`,
    range: (l, p, v, min, max, step, scope) => `<div class="pf"><label>${l}<span class="rv">${v}</span></label><input type="range" data-p="${p}" data-num="1" ${scope ? `data-scope="${scope}"` : ''} min="${min}" max="${max}" step="${step}" value="${v}"></div>`,
    select: (l, p, v, opts, extra) => `<div class="pf"><label>${l}</label><select data-p="${p}" ${extra || ''}>${opts.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(v) ? 'selected' : ''}${/font/i.test(p) && CR.FONTS[o[0]] ? ` style="font-family:${CR.FONTS[o[0]]};font-size:16px"` : ''}>${esc(o[1])}</option>`).join('')}</select></div>`,
    check: (l, p, v) => `<div class="pf pf-check"><input type="checkbox" data-p="${p}" ${v ? 'checked' : ''}><label>${l}</label></div>`,
    dt: (l, p, v) => `<div class="pf"><label>${l}</label><input type="datetime-local" data-p="${p}" value="${esc(v || '')}"></div>`
  };
  const sec = (id, title, body) => `<details class="ce-sec" data-sec="${id}" ${openSecs.has(id) ? 'open' : ''}><summary>${title}</summary><div class="ce-sec-b">${body}</div></details>`;
  const fontOpts = () => Object.keys(CR.FONTS).map(k => [k, CR.FONT_LABELS[k]]);
  const animSelect = (b) => `<div class="pf"><label>เลือกลูกเล่น</label><select data-p="anim"><option value="">— ไม่มี —</option>${CR.ANIM_GROUPS.map(([g, list]) => `<optgroup label="${esc(g)}">${list.map(([k, n]) => `<option value="${k}" ${b.anim === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select></div>`;

  /* ---------- แผง: บล็อก ---------- */
  function panelBlocks() {
    const rows = [...state.blocks].reverse().map(b => `
      <div class="ce-rowwrap">
        <button type="button" class="ce-row${b.id === selectedId ? ' on' : ''}" data-sel="${b.id}"><span class="ce-ic">${ICON[b.type] || '?'}</span><span class="ce-rl">${esc(blockLabel(b))}</span></button>
        <button type="button" class="ce-eye${b.hidden ? ' off' : ''}" data-togg="hide" data-id="${b.id}" title="ซ่อน/แสดง">${b.hidden ? '○' : '◉'}</button>
        <button type="button" class="ce-eye${b.locked ? '' : ' off'}" data-togg="lock" data-id="${b.id}" title="ล็อกไม่ให้ขยับ">${b.locked ? LOCK_SVG : UNLOCK_SVG}</button>
      </div>`).join('');
    return `<p class="ce-hint">แตะที่จอเพื่อเลือก • ลากย้าย • ลากมุมย่อ/ขยาย • บนสุดของรายการ = ชั้นหน้าสุด • ◉ ซ่อนบล็อก • ไอคอนกุญแจ = ล็อกตำแหน่ง</p>`
      + (rows || '<p class="ce-hint">ยังไม่มีบล็อก กดปุ่ม “＋” ใต้จอ หรือเปิดแท็บ “คลัง” เพื่อเริ่ม</p>');
  }

  /* ---------- แผง: ตั้งค่าบล็อก ---------- */
  const DECOR_ORN = [['bean', 'เมล็ดกาแฟ'], ['beans', 'เมล็ดกาแฟโปรย'], ['latte', 'ลาเต้อาร์ต'], ['takeaway', 'แก้วกาแฟ'], ['cupcake', 'คัพเค้ก'], ['donut', 'โดนัท'], ['macaron', 'มาการอง'], ['croissant', 'ครัวซองต์'], ['bread', 'ขนมปัง'], ['egg', 'ไข่ดาว'], ['strawberry', 'สตรอว์เบอร์รี่'], ['lemon', 'เลมอน'], ['cherry', 'เชอร์รี่'], ['sprout', 'ใบอ่อน'], ['daisy', 'ดอกเดซี่'], ['tulip', 'ทิวลิป'], ['wheat', 'รวงข้าว'], ['starline', 'ดาว (เส้น)'], ['heartline', 'หัวใจ (เส้น)'], ['cupline', 'ถ้วยกาแฟ (เส้น)'], ['icedline', 'แก้วเย็น (เส้น)'], ['beanline', 'เมล็ดกาแฟ (เส้น)']];
  const MENU_LAYOUTS = [
    ['grid', 'ช่อง (มีรูป)', '<rect x="4" y="4" width="11" height="13" rx="2"/><rect x="18" y="4" width="11" height="13" rx="2"/><rect x="32" y="4" width="11" height="13" rx="2"/><rect x="46" y="4" width="11" height="13" rx="2"/><rect x="4" y="20" width="11" height="13" rx="2"/><rect x="18" y="20" width="11" height="13" rx="2"/><rect x="32" y="20" width="11" height="13" rx="2"/><rect x="46" y="20" width="11" height="13" rx="2"/>'],
    ['list', 'บรรทัด (มีจุดไข่ปลา)', '<rect x="4" y="5" width="20" height="3" rx="1.5"/><rect x="48" y="5" width="8" height="3" rx="1.5"/><circle cx="29" cy="7.5" r="1" /><circle cx="34" cy="7.5" r="1"/><circle cx="39" cy="7.5" r="1"/><rect x="4" y="16" width="16" height="3" rx="1.5"/><rect x="48" y="16" width="8" height="3" rx="1.5"/><circle cx="26" cy="18.5" r="1"/><circle cx="31" cy="18.5" r="1"/><circle cx="36" cy="18.5" r="1"/><circle cx="41" cy="18.5" r="1"/><rect x="4" y="27" width="22" height="3" rx="1.5"/><rect x="48" y="27" width="8" height="3" rx="1.5"/>'],
    ['featured', 'เมนูเด่น (ใหญ่ 1 + รายการ)', '<rect x="3" y="3" width="28" height="30" rx="3"/><rect x="34" y="3" width="23" height="8" rx="2" opacity=".6"/><rect x="34" y="14" width="23" height="8" rx="2" opacity=".6"/><rect x="34" y="25" width="23" height="8" rx="2" opacity=".6"/><rect x="3" y="7" width="12" height="4" rx="2" fill="#fff" opacity=".7"/>'],
    ['cards', 'การ์ดแนวนอน (รูป+ชื่อ)', '<rect x="3" y="3" width="26" height="14" rx="3" opacity=".35"/><rect x="5" y="5" width="10" height="10" rx="2"/><rect x="18" y="7" width="9" height="2.5" rx="1"/><rect x="18" y="11" width="6" height="2.5" rx="1"/><rect x="31" y="3" width="26" height="14" rx="3" opacity=".35"/><rect x="33" y="5" width="10" height="10" rx="2"/><rect x="46" y="7" width="9" height="2.5" rx="1"/><rect x="46" y="11" width="6" height="2.5" rx="1"/><rect x="3" y="20" width="26" height="14" rx="3" opacity=".35"/><rect x="5" y="22" width="10" height="10" rx="2"/><rect x="18" y="24" width="9" height="2.5" rx="1"/><rect x="31" y="20" width="26" height="14" rx="3" opacity=".35"/><rect x="33" y="22" width="10" height="10" rx="2"/><rect x="46" y="24" width="9" height="2.5" rx="1"/>'],
    ['spotlight', 'สไลด์ขยายใหญ่ (สลับทีละเมนู)', '<rect x="4" y="4" width="26" height="24" rx="3"/><rect x="35" y="8" width="20" height="4" rx="2"/><rect x="35" y="15" width="13" height="6" rx="2" opacity=".6"/><circle cx="26" cy="33" r="1.6" opacity=".4"/><circle cx="30" cy="33" r="1.6"/><circle cx="34" cy="33" r="1.6" opacity=".4"/>'],
    ['tag', 'ป้ายราคา (ราคาลอยบนรูป)', '<rect x="4" y="6" width="15" height="24" rx="3" opacity=".5"/><rect x="22" y="6" width="15" height="24" rx="3" opacity=".5"/><rect x="40" y="6" width="15" height="24" rx="3" opacity=".5"/><rect x="10" y="3" width="11" height="6" rx="3"/><rect x="28" y="3" width="11" height="6" rx="3"/><rect x="46" y="3" width="11" height="6" rx="3"/>'],
    ['ranked', 'อันดับขายดี (เลข 1,2,3)', '<circle cx="8" cy="7" r="4.5"/><rect x="16" y="4" width="14" height="6" rx="2" opacity=".6"/><rect x="40" y="5.5" width="14" height="3" rx="1.5"/><circle cx="8" cy="18" r="4.5"/><rect x="16" y="15" width="18" height="6" rx="2" opacity=".6"/><rect x="40" y="16.5" width="14" height="3" rx="1.5"/><circle cx="8" cy="29" r="4.5" opacity=".5"/><rect x="16" y="26" width="12" height="6" rx="2" opacity=".6"/><rect x="40" y="27.5" width="14" height="3" rx="1.5"/>'],
    ['bubbles', 'ภาพวงกลม', '<circle cx="11" cy="12" r="7"/><circle cx="30" cy="12" r="7"/><circle cx="49" cy="12" r="7"/><rect x="5" y="23" width="12" height="3" rx="1.5" opacity=".6"/><rect x="24" y="23" width="12" height="3" rx="1.5" opacity=".6"/><rect x="43" y="23" width="12" height="3" rx="1.5" opacity=".6"/>'],
    ['marquee', 'แถบเลื่อนอัตโนมัติ', '<rect x="2" y="8" width="16" height="20" rx="3" opacity=".6"/><rect x="21" y="8" width="16" height="20" rx="3"/><rect x="40" y="8" width="16" height="20" rx="3" opacity=".6"/><path d="M57 18 l-3 -3 v6z" opacity=".9"/>'],
    ['duo', 'คู่เด่น (ใหญ่ 2 ใบ สลับหน้า)', '<rect x="3" y="3" width="26" height="26" rx="3"/><rect x="31" y="3" width="26" height="26" rx="3"/><circle cx="26" cy="33" r="1.5"/><circle cx="30" cy="33" r="1.5" opacity=".4"/><circle cx="34" cy="33" r="1.5" opacity=".4"/>'],
    ['receipt', 'ใบเสร็จ (กระดาษขอบหยัก)', '<path d="M14 2 H46 V30 l-2 3 l-2 -3 l-2 3 l-2 -3 l-2 3 l-2 -3 l-2 3 l-2 -3 l-2 3 l-2 -3 l-2 3 l-2 -3 l-2 3 l-2 -3 H14z" opacity=".35"/><rect x="19" y="7" width="14" height="2.5" rx="1"/><rect x="38" y="7" width="3" height="2.5" rx="1"/><rect x="19" y="14" width="10" height="2.5" rx="1"/><rect x="38" y="14" width="3" height="2.5" rx="1"/><rect x="19" y="21" width="12" height="2.5" rx="1"/><rect x="38" y="21" width="3" height="2.5" rx="1"/>'],
    ['polaroid', 'โพลารอยด์ (ภาพเอียงเล็กน้อย)', '<g transform="rotate(-5 17 18)"><rect x="6" y="5" width="20" height="25" rx="1.5"/><rect x="8" y="7" width="16" height="15" fill="#fff" opacity=".45"/></g><g transform="rotate(5 43 18)"><rect x="33" y="5" width="20" height="25" rx="1.5" opacity=".7"/><rect x="35" y="7" width="16" height="15" fill="#fff" opacity=".45"/></g>']
  ];
  function menuOpts(b) {
    const lay = b.layout || 'grid';
    const chips = '<div class="pf"><label>รูปแบบเมนู (กดเลือกได้)</label><div class="ce-lays">' + MENU_LAYOUTS.map(([k, n, svg]) => `<button type="button" class="ce-lay${k === lay ? ' on' : ''}" data-lay="${k}"><svg viewBox="0 0 60 36" fill="currentColor">${svg}</svg><span>${n}</span></button>`).join('') + '</div></div>';
    const colMax = lay === 'cards' ? 3 : lay === 'ranked' ? 2 : lay === 'list' ? 3 : 0;
    return chips
      + (['grid', 'featured', 'cards', 'tag', 'marquee', 'duo'].includes(lay) ? f.select('พื้นช่อง', 'cell', b.cell, [['dark', 'เข้มโปร่ง'], ['light', 'สว่างโปร่ง'], ['none', 'ไม่มีพื้น']]) : '')
      + (colMax ? f.range('จำนวนคอลัมน์', 'cols', b.cols || (lay === 'cards' ? 2 : 1), 1, colMax, 1) : '')
      + (['featured', 'spotlight'].includes(lay) ? f.text('ป้ายพิเศษบนเมนูแรก (เช่น เมนูแนะนำ / ขายดี)', 'ribbon', b.ribbon) : '')
      + (lay === 'receipt' ? f.text('ข้อความท้ายใบเสร็จ', 'ribbon', b.ribbon) + `<div class="pf-row">${f.color('สีกระดาษ', 'paper', b.paper || '#FBF7EE')}${f.color('สีหมึก', 'ink', b.ink || '#3B2A1E')}</div>` : '')
      + (lay === 'polaroid' ? f.color('สีตัวอักษรโพลารอยด์', 'ink', b.ink || '#3B2A1E') : '')
      + (lay === 'marquee' ? f.range('ความเร็วเลื่อน', 'speed', b.speed || 4, 1, 12, 1) : '')
      + ((lay === 'spotlight' || lay === 'duo') ? f.range('สลับเมนูทุกกี่วินาที', 'interval', b.interval || (lay === 'duo' ? 6 : 5), 2, 20, 1) : '')
      + (['featured', 'spotlight', 'tag', 'ranked', 'bubbles', 'duo', 'polaroid'].includes(lay) ? f.color('สีเน้น (ป้าย/ขอบ/ราคา)', 'accent', b.accent || (lay === 'polaroid' ? '#C2410C' : '#E0A33A')) : '')
      + (lay !== 'grid' && lay !== 'list' ? f.range('ขนาดตัวอักษรเมนู', 'scale', b.scale || 1, 0.6, 1.8, 0.05) : '');
  }

  const LANGS = [['both', 'อังกฤษเด่น + ไทยตัวเล็ก'], ['en', 'อังกฤษอย่างเดียว'], ['th', 'ไทยอย่างเดียว']];
  /* เลือกสินค้า 1 รายการ (แตะเลือกได้ มีตัวกรองหมวด) — ใช้กับ โชว์สินค้า / กล่องคอมโบ */
  function heroPicker(b, key, allowNone) {
    const labels = { all: 'ทั้งหมด', drink: 'เครื่องดื่ม', bakery: 'เบเกอรี่', other: 'อื่นๆ' };
    const chips = Object.keys(labels).map(k => `<button type="button" class="ce-mini${menuFilter === k ? ' on' : ''}" data-filter="${k}">${labels[k]}</button>`).join('');
    const cur = String(b[key] || '');
    const rows = products.filter(p => menuFilter === 'all' || p.type === menuFilter).map(p => { const on = String(p.id) === cur; return `<button type="button" class="ce-pick${on ? ' on' : ''}" data-pickone="${esc(p.id)}" data-key="${key}"><i>${on ? '✓' : ''}</i><span>${esc(p.name)}</span><small>${esc(p.price)}</small></button>`; }).join('');
    const none = allowNone ? `<button type="button" class="ce-pick${cur === '' ? ' on' : ''}" data-pickone="" data-key="${key}"><i>${cur === '' ? '✓' : ''}</i><span>ไม่ใช้รูปสินค้า</span><small></small></button>` : '';
    return `<p class="ce-hint">แตะเพื่อเลือกสินค้า (รูป ชื่อ ราคา ดึงจากหน้าเมนูอัตโนมัติ)</p><div class="ce-chips">${chips}</div><div class="ce-picklist">${none}${rows || '<p class="ce-hint">ยังไม่มีสินค้า — เพิ่มที่หน้าเมนู</p>'}</div>`;
  }
  function menuPicker(b) {
    const labels = { all: 'ทั้งหมด', drink: 'เครื่องดื่ม', bakery: 'เบเกอรี่', other: 'อื่นๆ' };
    const chips = Object.keys(labels).map(k => `<button type="button" class="ce-mini${menuFilter === k ? ' on' : ''}" data-filter="${k}">${labels[k]}</button>`).join('');
    const list = products.filter(p => menuFilter === 'all' || p.type === menuFilter).map(p => {
      const idx = (b.items || []).indexOf(p.id);
      return `<button type="button" class="ce-pick${idx >= 0 ? ' on' : ''}" data-pick="${esc(p.id)}"><i>${idx >= 0 ? idx + 1 : ''}</i><span>${esc(p.name)}</span><small>${esc(p.price)}</small></button>`;
    }).join('');
    return `<p class="ce-hint">เลือกเมนูที่จะแสดง (ตัวเลข = ลำดับ) ขนาดและรูปของเมนูแก้ที่หน้า <a href="menu.html">จัดการเมนู</a></p>
      <div class="ce-chips">${chips}</div>
      <div class="ce-chips"><button type="button" class="ce-mini" data-pickall="1">เลือกทั้งหมวด</button><button type="button" class="ce-mini" data-pickclear="1">ล้างที่เลือก</button></div>
      <div class="ce-picklist">${list}</div>`;
  }
  const textAdv = (b) => sec('tadv', 'สไตล์ตัวอักษรขั้นสูง',
    `<div class="pf-row">${f.check('ตัวเอียง', 'italic', b.italic)}${f.check('ขีดเส้นใต้', 'underline', b.underline)}</div>`
    + f.check('ตัวพิมพ์ใหญ่ (อังกฤษ)', 'upper', b.upper)
    + f.range('ระยะห่างตัวอักษร', 'ls', b.ls || 0, -0.3, 3, 0.05) + f.range('ระยะห่างบรรทัด', 'lh', b.lh == null ? 1.25 : b.lh, 0.8, 2.2, 0.05)
    + f.range('ขอบตัวอักษร (หนา)', 'ow', b.ow || 0, 0, 1.2, 0.05) + f.color('สีขอบตัวอักษร', 'oc', b.oc || '#000000')
    + f.select('เงาตัวอักษร', 'tshadow', b.tshadow || (b.shadow ? 'soft' : 'none'), [['none', 'ไม่มี'], ['soft', 'นุ่ม'], ['hard', 'แข็ง (โปสเตอร์)'], ['neon', 'เรืองแสง (นีออน)']])
    + f.color('สีเงา/นีออน', 'tsc', b.tsc || '#000000')
    + f.check('ไล่สีตัวอักษร', 'tg', b.tg) + (b.tg ? f.color('สีปลายไล่สี', 'color2', b.color2 || '#FFD27A') + f.range('ทิศไล่สี (องศา)', 'tga', b.tga == null ? 90 : b.tga, 0, 360, 5) : '')
    + f.check('พื้นหลังไฮไลต์หลังข้อความ', 'hl', b.hl) + (b.hl ? f.color('สีไฮไลต์', 'hlColor', b.hlColor || '#E11D48') + f.range('ความมนไฮไลต์', 'hlRadius', b.hlRadius == null ? 0.6 : b.hlRadius, 0, 3, 0.1) : '')
    + f.check('ปรับขนาดตัวอักษรให้เต็มกล่องอัตโนมัติ', 'fit', b.fit));

  function typeFields(b) {
    const fonts = fontOpts();
    let h = '';
    switch (b.type) {
      case 'text':
        h += f.area('ข้อความ', 'text', b.text) + f.range('ขนาดตัวอักษร', 'size', b.size, 1, 30, 0.1) + f.color('สีตัวอักษร', 'color', b.color)
          + `<div class="pf-row">${f.select('ความหนา', 'weight', b.weight, [[400, 'ปกติ'], [600, 'หนา'], [800, 'หนามาก']])}${f.select('จัดแนวนอน', 'align', b.align, [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']])}</div>`
          + f.select('จัดแนวตั้ง', 'valign', b.valign || 'middle', [['top', 'บน'], ['middle', 'กลาง'], ['bottom', 'ล่าง']]) + f.select('ฟอนต์', 'font', b.font, fonts) + textAdv(b);
        break;
      case 'badge':
        h += f.select('รูปทรงป้าย', 'kind', b.kind, [['burst', 'ดาวระเบิด'], ['circle', 'วงกลม'], ['ribbon', 'ริบบิ้น'], ['tag', 'ป้ายราคา'], ['bubble', 'ฟองคำพูด'], ['pill', 'แคปซูล'], ['rect', 'สี่เหลี่ยม'], ['arrow', 'ลูกศร'], ['diamond', 'เพชร']])
          + f.area('ข้อความบนป้าย', 'text', b.text) + f.range('ขนาดตัวอักษร', 'size', b.size, 0.8, 14, 0.1) + f.color('สีตัวอักษร', 'color', b.color)
          + f.select('ฟอนต์', 'font', b.font, fonts)
          + f.color('สีป้าย', 'fill', b.fill) + f.check('ไล่สีป้าย', 'fgrad', b.fgrad) + (b.fgrad ? f.color('สีปลายไล่สี', 'fill2', b.fill2) : '')
          + f.range('ขอบป้าย (หนา)', 'sw', b.sw || 0, 0, 1.5, 0.05) + f.color('สีขอบป้าย', 'sc', b.sc || '#ffffff')
          + (b.kind === 'rect' ? f.range('ความมนมุม', 'radius', b.radius == null ? 1 : b.radius, 0, 8, 0.1) : '') + textAdv(b);
        break;
      case 'sticker':
        h += `<div class="ce-bigemoji">${CR.STICKER_SVG(b.emoji)}</div><button type="button" class="ce-mini" data-replace="1">เปลี่ยนสติกเกอร์ (เปิดคลัง)</button>` + f.check('กลับด้านซ้าย-ขวา', 'flip', b.flip);
        break;
      case 'logo':
        h += `<p class="ce-hint">โลโก้ดึงจากหน้า <a href="settings.html">ตั้งค่า</a> ถ้ายังไม่ได้อัปโหลดจะแสดงข้อความแบรนด์</p>` + f.range('ขนาดข้อความแบรนด์', 'size', b.size, 1, 14, 0.1) + f.color('สีข้อความแบรนด์', 'color', b.color);
        break;
      case 'image':
        h += (b.src ? `<div class="ce-thumb" style="background-image:url('${b.src.startsWith('data:') ? b.src : esc(b.src)}')"></div>` : '')
          + `<button type="button" class="ce-mini" data-upload="src">เลือกรูปจากเครื่อง</button>${b.src ? '<button type="button" class="ce-mini" data-clearimg="src">ลบรูป</button>' : ''}`
          + f.text('หรือวางลิงก์รูป (https://...)', 'src', b.src && !b.src.startsWith('data:') ? b.src : '')
          + f.select('การแสดงรูป', 'fit', b.fit, [['cover', 'เต็มกรอบ (ตัดขอบ)'], ['contain', 'เห็นทั้งรูป']]) + f.range('ความมนของมุม', 'radius', b.radius, 0, 10, 0.1)
          + sec('imgfx', 'ฟิลเตอร์รูป', f.range('ความสว่าง %', 'bri', b.bri == null ? 100 : b.bri, 30, 200, 1) + f.range('คอนทราสต์ %', 'con', b.con == null ? 100 : b.con, 30, 200, 1)
            + f.range('ความสด %', 'sat', b.sat == null ? 100 : b.sat, 0, 250, 1) + f.range('ขาว-ดำ %', 'gray', b.gray || 0, 0, 100, 1)
            + f.range('เปลี่ยนโทนสี (องศา)', 'hue', b.hue || 0, 0, 360, 5) + f.range('เบลอ', 'blur', b.blur || 0, 0, 4, 0.1) + f.check('กลับด้านซ้าย-ขวา', 'flip', b.flip));
        break;
      case 'slideshow': {
        const imgs = b.images || [];
        h += `<div class="ce-slidethumbs">${imgs.map((s, i) => `<div class="ce-slidethumb" style="background-image:url('${s.startsWith('data:') ? s : esc(s)}')"><button type="button" data-delslide="${i}">×</button></div>`).join('')}</div>`
          + `<button type="button" class="ce-mini" data-uploadmulti="1">＋ เพิ่มรูปสไลด์ (${imgs.length}/8)</button>`
          + f.range('เวลาต่อรูป (วินาที)', 'interval', b.interval || 4, 1, 15, 0.5) + f.select('เอฟเฟกต์', 'trans', b.trans, [['fade', 'เฟด'], ['zoom', 'เฟด + ซูมช้าๆ']])
          + f.select('การแสดงรูป', 'fit', b.fit, [['cover', 'เต็มกรอบ'], ['contain', 'เห็นทั้งรูป']]) + f.range('ความมนของมุม', 'radius', b.radius, 0, 10, 0.1)
          + '<p class="ce-hint">ในหน้านี้โชว์รูปแรก สไลด์จะเปลี่ยนจริงบนหน้าทีวี/ตัวอย่าง</p>';
        break; }
      case 'video': {
        const vids = StoreDB.getVideos();
        h += (vids.length ? f.select('เลือกวิดีโอ', 'videoId', b.videoId, [['', '— ไม่เลือก —'], ...vids.map(v => [v.id, v.title])]) : '<p class="ce-hint">ยังไม่มีวิดีโอในคลัง เพิ่มที่หน้า <a href="video.html">จัดการวิดีโอ</a></p>')
          + f.select('การแสดงวิดีโอ', 'vfit', b.vfit || 'cover', [['cover', 'เต็มกรอบ (ตัดขอบ)'], ['contain', 'เห็นทั้งภาพ']]) + f.range('ความมนของมุม', 'radius', b.radius, 0, 10, 0.1)
          + '<p class="ce-hint">ในหน้านี้เป็นภาพตัวอย่าง วิดีโอเล่นจริงบนทีวี/ตัวอย่าง</p>';
        break; }
      case 'menu':
        h += f.text('หัวข้อ (เว้นว่าง = ไม่แสดง)', 'title', b.title) + menuOpts(b)
          + `<div class="pf-row">${f.color('สีหัวข้อ', 'titleColor', b.titleColor)}${f.color('สีชื่อเมนู', 'textColor', b.textColor)}</div>`
          + `<div class="pf-row">${f.color('สีราคา', 'priceColor', b.priceColor)}${f.check('แสดงราคา', 'showPrice', b.showPrice !== false)}</div>`
          + sec('mfont', 'ฟอนต์/หัวข้อ', f.select('ฟอนต์เมนู', 'font', b.font || 'prompt', fonts) + f.select('ฟอนต์หัวข้อ', 'titleFont', b.titleFont || '', [['', 'เหมือนเมนู'], ...fonts])
            + f.range('ขนาดหัวข้อ', 'titleSize', b.titleSize || 2.3, 1, 8, 0.1) + f.select('จัดหัวข้อ', 'titleAlign', b.titleAlign || 'left', [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']]))
          + f.select('ภาษาชื่อเมนู', 'lang', b.lang || 'th', [['th', 'ไทย (เดิม)'], ['en', 'อังกฤษ'], ['both', 'อังกฤษเด่น + ไทยตัวเล็ก']])
          + sec('mtune', 'ปรับแต่งภายในกรอบ (ขนาด/ตำแหน่ง)',
            f.range('ระยะขอบด้านใน', 'pad', b.pad || 0, 0, 10, 0.1) + f.range('ซูมเนื้อหาทั้งหมด', 'cscale', b.cscale || 1, 0.5, 1.6, 0.02)
            + `<div class="pf-row">${f.range('เลื่อนซ้าย-ขวา (%)', 'offX', b.offX || 0, -40, 40, 1)}${f.range('เลื่อนขึ้น-ลง (%)', 'offY', b.offY || 0, -40, 40, 1)}</div>`
            + f.select('จัดแนวตั้งในกรอบ', 'valign', b.valign || 'top', [['top', 'ชิดบน'], ['center', 'กึ่งกลาง'], ['bottom', 'ชิดล่าง']])
            + f.range('ขนาดชื่อเมนู (x)', 'ns', b.ns || 1, 0.5, 2.2, 0.05) + f.range('ขนาดราคา (x)', 'ps', b.ps || 1, 0.5, 2.2, 0.05)
            + f.range('ขนาดรูปสินค้า (x)', 'is', b.is || 1, 0.5, 1.8, 0.05) + f.range('ความโค้งของรูป (%)', 'imgR', b.imgR || 0, 0, 50, 1)
            + f.range('ระยะห่างระหว่างรายการ (x)', 'gs', b.gs || 1, 0.3, 3, 0.05)
            + f.select('รูปแบบมิติของรูป', 'img3d', b.img3d || 'none', [['none', 'ปกติ'], ['soft', 'เงานุ่ม'], ['float', 'ลอยเอียงมีเงา'], ['plate', 'จานกลมขอบขาว']]))
          + sec('mpanel', 'แผงพื้นหลังหลังเมนู', f.color('สีแผง (ว่าง = ไม่มี)', 'pbg', b.pbg || '#000000') + f.range('ความทึบแผง (%)', 'pbgOp', b.pbgOp == null ? 70 : b.pbgOp, 0, 100, 5) + f.range('ความโค้งมุมแผง', 'pradius', b.pradius == null ? 1.2 : b.pradius, 0, 6, 0.1) + f.check('เบลอพื้นหลังหลังแผง', 'pblur', b.pblur))
          + '<hr class="ce-sep">' + menuPicker(b);
        break;
      case 'shape':
        h += f.color('สีกล่อง', 'color', b.color) + f.check('ไล่สี', 'fgrad', b.fgrad) + (b.fgrad ? f.color('สีปลายไล่สี', 'color2', b.color2 || '#FFD27A') + f.range('ทิศไล่สี (องศา)', 'angle', b.angle == null ? 135 : b.angle, 0, 360, 5) : '')
          + f.range('ความมนของมุม', 'radius', b.radius, 0, 14, 0.1);
        break;
      case 'clock':
        h += `<div class="pf-row">${f.select('แสดง', 'mode', b.mode, [['both', 'เวลา+วันที่'], ['time', 'เวลา'], ['date', 'วันที่']])}${f.select('ภาษา', 'lang', b.lang, [['th', 'ไทย (พ.ศ.)'], ['en', 'อังกฤษ']])}</div>`
          + `<div class="pf-row">${f.check('แสดงวินาที', 'seconds', b.seconds)}${f.check('24 ชั่วโมง', 'h24', b.h24 !== false)}</div>`
          + f.range('ขนาดตัวอักษร', 'size', b.size, 1, 14, 0.1) + f.color('สีตัวอักษร', 'color', b.color)
          + `<div class="pf-row">${f.select('จัดวาง', 'align', b.align, [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']])}${f.select('ความหนา', 'weight', b.weight, [[400, 'ปกติ'], [600, 'หนา'], [800, 'หนามาก']])}</div>`
          + f.select('ฟอนต์', 'font', b.font, fonts) + textAdv(b);
        break;
      case 'ticker':
        h += f.area('ข้อความวิ่ง', 'text', b.text) + f.range('ขนาดตัวอักษร', 'size', b.size, 1, 12, 0.1) + f.color('สีตัวอักษร', 'color', b.color)
          + f.color('สีแถบพื้นหลัง', 'bg', b.bg || '#B91C1C') + '<button type="button" class="ce-mini" data-tickclear="1">ไม่ใส่พื้นหลัง (โปร่งใส)</button>'
          + f.range('ความเร็ววิ่ง', 'speed', b.speed || 4, 1, 12, 1) + f.select('ทิศทาง', 'dir', b.dir || 'left', [['left', '← วิ่งไปทางซ้าย'], ['right', '→ วิ่งไปทางขวา']])
          + f.select('ฟอนต์', 'font', b.font, fonts) + f.select('ความหนา', 'weight', b.weight, [[400, 'ปกติ'], [600, 'หนา'], [800, 'หนามาก']])
          + '<p class="ce-hint">ในหน้านี้หยุดนิ่งไว้ให้แก้ง่าย จะวิ่งจริงบนทีวี/ตัวอย่าง</p>';
        break;
      case 'countdown':
        h += f.dt('เวลาที่โปรโมชันสิ้นสุด', 'target', b.target) + f.text('ข้อความบนหัว', 'label', b.label) + f.text('ข้อความเมื่อหมดเวลา', 'endText', b.endText)
          + f.range('ขนาด', 'size', b.size, 1.5, 12, 0.1) + `<div class="pf-row">${f.color('สีตัวเลข', 'color', b.color)}${f.color('สีกล่องตัวเลข', 'boxColor', b.boxColor)}</div>`
          + f.select('ฟอนต์', 'font', b.font, fonts);
        break;
      case 'qr':
        h += f.text('ลิงก์หรือข้อความใน QR', 'data', b.data) + f.text('ข้อความใต้ QR (ไม่บังคับ)', 'label', b.label)
          + `<div class="pf-row">${f.color('สี QR', 'fg', b.fg)}${f.color('สีพื้น', 'bg', b.bg)}</div>` + f.range('ขอบขาวรอบ QR', 'pad', b.pad == null ? 0.8 : b.pad, 0, 3, 0.1) + f.range('ความมนของมุม', 'radius', b.radius || 0, 0, 5, 0.1)
          + '<p class="ce-hint">QR สร้างผ่านบริการออนไลน์ (api.qrserver.com) ต้องมีอินเทอร์เน็ต ข้อความใน QR ควรเป็นข้อมูลสาธารณะ เช่น ลิงก์ LINE/Facebook</p>';
        break;
      case 'frame':
        h += f.select('ลายกรอบ', 'fstyle', b.fstyle || 'double', [['double', 'เส้นคู่'], ['corners', 'มุมวงเล็บ'], ['stitch', 'เส้นเย็บ'], ['neon', 'นีออนเรืองแสง'], ['ornate', 'ลายหรู (มุมเพชร)'], ['coupon', 'คูปอง (รอยบากข้าง)'], ['bulbs', 'หลอดไฟกะพริบ']])
          + f.color('สีเส้น', 'fc', b.fc || '#F2C98A') + f.range('ความหนาเส้น', 'fw', b.fw == null ? 0.35 : b.fw, 0.1, 1.5, 0.05) + f.range('ความมนมุม', 'fr', b.fr == null ? 1.5 : b.fr, 0, 8, 0.1)
          + ((b.fstyle === 'corners' || b.fstyle === 'coupon') ? f.range(b.fstyle === 'coupon' ? 'ขนาดรอยบาก' : 'ความยาวมุม', 'flen', b.flen || 5, 2, 14, 0.5) : '')
          + f.color('สีพื้นในกรอบ', 'fill', b.fill || '#000000') + f.range('ความทึบพื้นในกรอบ (%)', 'fillOp', b.fillOp || 0, 0, 100, 1)
          + '<p class="ce-hint">กรอบโปร่งตรงกลาง แตะที่เส้นกรอบเพื่อเลือก หรือเลือกจากแท็บ “บล็อก”</p>';
        break;
      case 'divider':
        h += f.select('ลายเส้นคั่น', 'dstyle', b.dstyle || 'ornament', [['ornament', 'เส้น + ลายกลาง'], ['solid', 'เส้นเดี่ยว'], ['double', 'เส้นคู่'], ['dashed', 'เส้นประ'], ['dots', 'จุดไข่ปลา'], ['wave', 'คลื่น'], ['zigzag', 'ซิกแซก']])
          + ((b.dstyle || 'ornament') === 'ornament' ? f.select('ลายตรงกลาง', 'orn', b.orn || 'bean', [['bean', 'เมล็ดกาแฟ'], ['beans', 'เมล็ดกาแฟโปรย'], ['diamond', 'เพชร'], ['dot', 'จุดกลม'], ['sprout', 'ใบอ่อน'], ['wheat', 'รวงข้าว'], ['daisy', 'ดอกเดซี่'], ['tulip', 'ทิวลิป'], ['cupcake', 'คัพเค้ก'], ['strawberry', 'สตรอว์เบอร์รี่'], ['latte', 'ลาเต้อาร์ต']]) : '')
          + f.color('สีเส้น', 'color', b.color || '#F2C98A') + f.range('ความหนา', 'th', b.th || 0.3, 0.1, 1.2, 0.05);
        break;
      case 'heading':
        h += f.text('ข้อความหัวข้อ', 'text', b.text) + f.select('ลายตกแต่ง', 'hstyle', b.hstyle || 'both', [['both', 'เส้นจางสองข้าง'], ['dots', 'จุดไข่ปลาสองข้าง'], ['under', 'ขีดเส้นใต้'], ['bar', 'แถบสีด้านหน้า'], ['pill', 'ป้ายสีโค้งมน']])
          + `<div class="pf-row">${f.color('สีตัวอักษร', 'color', b.color || '#FFFFFF')}${f.color('สีเส้น/ป้าย', 'lc', b.lc || '#F2C98A')}</div>`
          + ((b.hstyle === 'pill') ? f.color('สีตัวอักษรบนป้าย', 'pillText', b.pillText || '#1B1209') : '')
          + f.range('ขนาดตัวอักษร', 'size', b.size || 2.6, 1, 8, 0.1) + f.range('ความหนาเส้น', 'th', b.th || 0.25, 0.1, 1, 0.05)
          + (['under', 'bar', 'pill'].includes(b.hstyle) ? f.select('จัดตำแหน่ง', 'align', b.align || 'left', [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']]) : '')
          + f.select('ฟอนต์', 'font', b.font || 'mitr', fonts);
        break;
      case 'card':
        h += f.text('หัวข้อการ์ด', 'title', b.title) + f.area('รายละเอียด', 'text', b.text)
          + f.range('ขนาดตัวอักษร', 'size', b.size || 2, 1, 6, 0.1) + f.select('จัดข้อความ', 'align', b.align || 'left', [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']])
          + `<div class="pf-row">${f.color('สีตัวอักษร', 'color', b.color || '#FFFFFF')}${f.color('สีหัวข้อ', 'tcolor', b.tcolor || '#F2C98A')}</div>`
          + `<div class="pf-row">${f.color('สีพื้นการ์ด', 'bg', b.bg || '#000000')}${f.range('ความทึบ (%)', 'bgOp', b.bgOp == null ? 45 : b.bgOp, 0, 100, 1)}</div>`
          + f.check('พื้นไล่สี', 'grad', b.grad) + (b.grad ? f.color('สีปลายไล่สี', 'bg2', b.bg2 || '#000000') : '')
          + f.select('แถบสี', 'accSide', b.accSide || 'left', [['left', 'แถบซ้าย'], ['top', 'แถบบน'], ['none', 'ไม่มีแถบ']]) + f.color('สีแถบ', 'acc', b.acc || '#F2C98A')
          + `<div class="pf-row">${f.color('สีขอบ', 'cbc', b.cbc || '#F2C98A')}${f.range('หนาขอบ (0=ไม่มี)', 'cbw', b.cbw == null ? 0.15 : b.bw, 0, 1, 0.05)}</div>`
          + f.range('ความมนมุม', 'radius', b.radius == null ? 1.4 : b.radius, 0, 6, 0.1) + f.check('มีเงา', 'shadow', b.shadow !== false) + f.select('ฟอนต์', 'font', b.font || 'prompt', fonts);
        break;
      case 'glass':
        h += f.color('สีแผ่น', 'tint', b.tint || '#FFFFFF') + f.range('ความเข้มสีแผ่น (%)', 'tintOp', b.tintOp == null ? 14 : b.tintOp, 0, 80, 1) + f.range('ความเบลอพื้นหลัง', 'blur', b.blur == null ? 8 : b.blur, 0, 30, 1)
          + f.range('ความมนมุม', 'radius', b.radius == null ? 2 : b.radius, 0, 8, 0.1) + `<div class="pf-row">${f.color('สีขอบ', 'gbc', b.gbc || '#FFFFFF')}${f.range('ความเข้มขอบ (%)', 'gbcOp', b.gbcOp == null ? 40 : b.gbcOp, 0, 100, 1)}</div>`
          + f.range('หนาขอบ (0=ไม่มี)', 'gbw', b.gbw == null ? 0.12 : b.gbw, 0, 1, 0.02) + f.check('มีเงา', 'shadow', b.shadow !== false)
          + '<p class="ce-hint">วางไว้ใต้เมนูหรือข้อความ (ปุ่ม ↓ ที่แท็บบล็อก) เพื่อให้พื้นหลังดูเบลอแบบกระจกฝ้า</p>';
        break;
      case 'glow':
        h += f.color('สีแสง', 'color', b.color || '#FFB347') + f.range('ความสว่าง (%)', 'op', b.op == null ? 55 : b.op, 5, 100, 1) + f.range('ความคมตรงกลาง', 'hard', b.hard || 0, 0, 80, 1)
          + f.select('รูปทรง', 'shape', b.shape || 'ellipse', [['ellipse', 'วงรี (ตามกรอบ)'], ['circle', 'วงกลม']]) + f.check('ผสมแสง (สว่างขึ้นแบบไฟ)', 'blend', b.blend !== false)
          + f.check('เต้นเบาๆ', 'pulse', b.pulse) + (b.pulse ? f.range('ความเร็ว', 'speed', b.speed || 1, 0.4, 3, 0.1) : '')
          + '<p class="ce-hint">วางไว้ใต้ข้อความหรือเมนู เพื่อให้เหมือนมีไฟส่องหลังตัวหนังสือ</p>';
        break;
      case 'arrow':
        h += f.select('รูปลูกศร', 'astyle', b.astyle || 'curve', [['curve', 'โค้ง'], ['straight', 'ตรง'], ['wave', 'คลื่น'], ['hook', 'ตวัดวน']]) + f.select('หัวลูกศร', 'head', b.head || 'arrow', [['arrow', 'ลูกศร'], ['dot', 'จุดกลม'], ['none', 'ไม่มี']])
          + f.color('สีเส้น', 'color', b.color || '#FFE600') + f.range('ความหนา', 'th', b.th || 1.2, 0.3, 3, 0.1) + f.check('เส้นประ', 'dash', b.dash)
          + '<p class="ce-hint">หมุนทิศทางได้ที่แท็บ “ตั้งค่า” → การหมุน</p>';
        break;
      case 'hang':
        h += f.area('ข้อความบนป้าย', 'text', b.text) + f.range('ขนาดตัวอักษร', 'size', b.size || 2.6, 1, 8, 0.1) + f.select('จัดข้อความ', 'align', b.align || 'center', [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']])
          + `<div class="pf-row">${f.color('สีป้าย', 'board', b.board || '#B9803F')}${f.color('สีตัวอักษร', 'color', b.color || '#FFF6E5')}</div>` + f.color('สีเชือก', 'rope', b.rope || '#6B4A25')
          + f.range('ความมนมุม', 'radius', b.radius == null ? 1 : b.radius, 0, 4, 0.1) + f.check('ลายเสี้ยนไม้', 'grain', b.grain !== false) + f.select('ฟอนต์', 'font', b.font || 'itim', fonts)
          + '<p class="ce-hint">ตั้งการเคลื่อนไหว “แกว่ง” ที่แท็บตั้งค่า ป้ายจะแกว่งเหมือนห้อยจริง</p>';
        break;
      case 'curve':
        h += f.text('ข้อความ', 'text', b.text) + f.range('ความโค้ง (ลบ = โค้งลง)', 'bend', b.bend == null ? 50 : b.bend, -100, 100, 1) + f.range('ขนาดตัวอักษร', 'fs', b.fs || 30, 12, 60, 1)
          + f.color('สีตัวอักษร', 'color', b.color || '#F2C98A') + f.select('เส้นขอบตัวอักษร', 'oc', b.oc || '', [['', 'ไม่มี'], ['#FFFFFF', 'ขาว'], ['#000000', 'ดำ'], ['#3B2A1E', 'น้ำตาลเข้ม'], ['#FFD27A', 'ทอง']])
          + f.range('ระยะห่างตัวอักษร', 'ls', b.ls == null ? 1 : b.ls, 0, 8, 0.5) + f.select('ฟอนต์', 'font', b.font || 'mitr', fonts);
        break;
      case 'banner':
        h += f.text('ข้อความ', 'text', b.text) + `<div class="pf-row">${f.color('สีริบบิ้น', 'fill', b.fill || '#B5446E')}${f.color('สีตัวอักษร', 'color', b.color || '#FFFFFF')}</div>`
          + f.range('ขนาดตัวอักษร', 'size', b.size || 3, 1, 8, 0.1) + f.range('ระยะห่างตัวอักษร', 'ls', b.ls || 0, 0, 0.4, 0.01) + f.select('ฟอนต์', 'font', b.font || 'mitr', fonts);
        break;
      case 'steamcup':
        h += `<div class="pf-row">${f.color('สีถ้วย', 'cup', b.cup || '#FFFFFF')}${f.color('สีกาแฟ', 'coffee', b.coffee || '#6B3F1D')}</div>` + f.color('สีไอน้ำ', 'steam', b.steam || '#FFFFFF') + f.range('ความเร็วไอน้ำ', 'speed', b.speed || 1, 0.4, 3, 0.1);
        break;
      case 'seal':
        h += f.text('ข้อความวนรอบวง', 'text', b.text) + f.select('ภาพตรงกลาง', 'orn', b.orn || 'bean', [['none', 'ไม่มี']].concat(DECOR_ORN))
          + `<div class="pf-row">${f.color('สีพื้น', 'fill', b.fill || '#2B170D')}${f.color('สีขอบ/ตัวอักษร', 'color', b.color || '#F2C98A')}</div>` + f.check('หมุนช้าๆ', 'spin', b.spin !== false) + f.select('ฟอนต์', 'font', b.font || 'prompt', fonts);
        break;
      case 'note':
        h += f.area('ข้อความ', 'text', b.text) + f.range('ขนาดตัวอักษร', 'size', b.size || 2.2, 1, 6, 0.1) + f.select('จัดข้อความ', 'align', b.align || 'center', [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']])
          + `<div class="pf-row">${f.color('สีกระดาษ', 'paper', b.paper || '#FFE680')}${f.color('สีตัวอักษร', 'color', b.color || '#4A3B12')}</div>` + f.check('มีเทปติดด้านบน', 'tape', b.tape !== false) + f.select('ฟอนต์', 'font', b.font || 'itim', fonts)
          + '<p class="ce-hint">หมุนเอียงได้ที่แท็บ “ตั้งค่า” → การหมุน</p>';
        break;
      case 'band':
        h += f.select('ลายที่ 1', 'orn', b.orn || 'bean', DECOR_ORN) + f.select('ลายที่ 2 (สลับกัน)', 'orn2', b.orn2 || 'none', [['none', 'ไม่ใช้']].concat(DECOR_ORN))
          + f.range('ระยะห่างระหว่างลาย', 'gap', b.gap == null ? 0.6 : b.gap, 0, 3, 0.1) + f.check('เลื่อนวนอัตโนมัติ', 'scroll', b.scroll !== false) + f.range('ความเร็วเลื่อน', 'speed', b.speed || 3, 1, 10, 0.5);
        break;
      case 'pricetable':
        h += f.text('หัวตาราง เช่น Boba tea', 'title', b.title) + f.text('หัวคอลัมน์ราคา คั่นด้วย | เช่น S|M|L', 'cols', b.cols)
          + f.area('รายการ (บรรทัดละ 1 เมนู: ชื่อ|ราคา1|ราคา2|ราคา3)', 'rows', b.rows)
          + f.check('เส้นจุดไข่ปลา', 'dots', b.dots !== false) + f.check('เส้นคั่นระหว่างแถว', 'rowLine', !!b.rowLine) + f.range('ขนาดตัวอักษร', 'size', b.size || 1.9, 0.8, 5, 0.1)
          + `<div class="pf-row">${f.color('สีชื่อเมนู', 'color', b.color || '#3A2415')}${f.color('สีหัวตาราง/ขนาด', 'acc', b.acc || '#C2410C')}</div>` + f.color('สีราคา', 'priceColor', b.priceColor || '#3A2415') + f.select('ฟอนต์', 'font', b.font || 'kanit', fonts);
        break;
      case 'wave':
        h += f.select('รูปแบบ', 'wstyle', b.wstyle || 'drip', [['drip', 'หยดน้ำ'], ['wave', 'คลื่น'], ['scallop', 'ขอบหยัก']]) + f.select('ตำแหน่งขอบ', 'pos', b.pos || 'top', [['top', 'ขอบบน'], ['bottom', 'ขอบล่าง']])
          + f.color('สี', 'fill', b.fill || '#F5A343') + f.check('เงา', 'shadow', b.shadow !== false);
        break;
      case 'menulist':
        h += menuPicker(b) + '<hr class="ce-sep">'
          + f.select('ภาษาชื่อเมนู', 'lang', b.lang || 'both', LANGS)
          + f.select('รูปแบบแถว', 'style', b.style || 'dots', [['dots', 'จุดไข่ปลาไปหาราคา'], ['line', 'เส้นใต้บาง'], ['index', 'เลขลำดับ 01 02 03'], ['plain', 'เรียบ']])
          + f.select('จำนวนคอลัมน์', 'cols', String(b.cols || 1), [['1', '1 คอลัมน์'], ['2', '2 คอลัมน์'], ['3', '3 คอลัมน์']])
          + f.range('ขนาดชื่อเมนู', 'nameSize', b.nameSize || 1.8, 0.8, 3.5, 0.05) + f.range('ขนาดชื่อไทย (เทียบชื่ออังกฤษ)', 'subRatio', b.subRatio || 0.62, 0.4, 0.9, 0.02)
          + `<div class="pf-row">${f.color('สีชื่อ', 'color', b.color || '#FFFFFF')}${f.color('สีชื่อไทย', 'subColor', b.subColor || '#CFC6B8')}</div>`
          + `<div class="pf-row">${f.color('สีราคา', 'priceColor', b.priceColor || '#D9B26A')}${f.color('สีเส้น/จุด', 'lineColor', b.lineColor || '#FFFFFF')}</div>`
          + f.range('ความเข้มเส้น (%)', 'lineOp', b.lineOp == null ? 40 : b.lineOp, 5, 100, 5)
          + f.select('ฟอนต์ชื่อ', 'font', b.font || 'montserrat', fonts) + f.select('ฟอนต์ราคา', 'priceFont', b.priceFont || b.font || 'montserrat', fonts)
          + f.check('ชื่ออังกฤษตัวพิมพ์ใหญ่', 'caps', b.caps) + f.check('รูปกลมเล็กหน้าชื่อ', 'thumb', b.thumb) + f.check('แสดงราคา', 'showPrice', b.showPrice !== false) + f.check('กระจายแถวให้เต็มกรอบ', 'spread', b.spread !== false)
          + '<p class="ce-hint">ถ้ารายการเยอะจนล้นกรอบ ระบบจะย่อตัวอักษรให้พอดีเอง ชื่ออังกฤษมาจากช่อง "ชื่ออังกฤษ" ในหน้าเมนู (ถ้าว่างจะแปลชื่อทั่วไปให้อัตโนมัติ)</p>';
        break;
      case 'title':
        h += f.text('ตัวเล็กบนหัวข้อ (เช่น SPECIALTY COFFEE)', 'eyebrow', b.eyebrow) + f.text('หัวข้อใหญ่', 'text', b.text) + f.text('คำบรรยายใต้หัวข้อ', 'sub', b.sub)
          + f.select('เส้นประดับ', 'line', b.line || 'none', [['none', 'ไม่มี'], ['line', 'เส้นสั้น'], ['dual', 'เส้น + ข้าวหลามตัด']]) + f.select('จัดแนว', 'align', b.align || 'left', [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']])
          + f.range('ขนาดหัวข้อ', 'size', b.size || 5, 1.2, 12, 0.1) + f.range('ขนาดตัวเล็กบนหัวข้อ', 'eyeSize', b.eyeSize || 1.25, 0.7, 3, 0.05) + f.range('ขนาดคำบรรยาย', 'subSize', b.subSize || 1.6, 0.8, 4, 0.05)
          + `<div class="pf-row">${f.color('สีหัวข้อ', 'color', b.color || '#FFFFFF')}${f.color('สีเน้น/เส้น', 'accent', b.accent || '#D9B26A')}</div>` + f.color('สีคำบรรยาย', 'subColor', b.subColor || '#E8DCC8')
          + f.select('ฟอนต์หัวข้อ', 'font', b.font || 'playfair', fonts) + f.select('ฟอนต์ตัวเล็กบนหัวข้อ', 'eyeFont', b.eyeFont || 'montserrat', fonts) + f.select('ฟอนต์คำบรรยาย', 'subFont', b.subFont || 'lora', fonts)
          + f.check('หัวข้อตัวพิมพ์ใหญ่', 'caps', b.caps);
        break;
      case 'infobar':
        h += f.area('ข้อความ (คั่นด้วย | จะมีจุดประดับคั่นให้)', 'text', b.text) + f.range('ขนาด', 'size', b.size || 1.1, 0.6, 3, 0.05)
          + `<div class="pf-row">${f.color('สีพื้นแถบ', 'bg', b.bg || '#000000')}${f.color('สีตัวอักษร', 'color', b.color || '#FFFFFF')}</div>` + f.color('สีเน้น/เส้นบน', 'accent', b.accent || '#D9B26A')
          + f.range('ความทึบพื้น (%)', 'bgOp', b.bgOp == null ? 55 : b.bgOp, 0, 100, 5) + f.select('ฟอนต์', 'font', b.font || 'montserrat', fonts);
        break;
      case 'photo':
        h += heroPicker(b, 'pid', false) + f.select('ภาษาชื่อเมนู', 'lang', b.lang || 'both', LANGS) + '<hr class="ce-sep">'
          + f.text('ชื่อที่แสดง (ว่าง = ใช้ชื่อสินค้า)', 'name', b.name) + f.text('ราคาที่แสดง (ว่าง = ใช้ราคาสินค้า)', 'price', b.price)
          + f.select('รูปแบบข้อความ', 'label', b.label || 'bottom', [['bottom', 'แถบล่าง (ชื่อซ้าย ราคาขวา)'], ['overlay', 'ซ้อนบนรูป (ไล่เฉดดำ)'], ['below', 'การ์ดใต้รูป (ชื่อ+ราคากลาง)'], ['none', 'ไม่มีข้อความ (รูปล้วน)']])
          + `<div class="pf-row">${f.color('สีการ์ด', 'bg', b.bg || '#FFFFFF')}${f.color('สีแถบ', 'barColor', b.barColor || '#FFFFFF')}</div>`
          + `<div class="pf-row">${f.color('สีชื่อ', 'color', b.color || '#2B1B10')}${f.color('สีราคา', 'priceColor', b.priceColor || '#C2410C')}</div>`
          + f.range('ขนาดข้อความ', 'nameSize', b.nameSize || 1.6, 0.7, 4, 0.05) + f.range('ความโค้งมุม', 'radius', b.radius == null ? 1.8 : b.radius, 0, 12, 0.1) + f.check('เงาใต้การ์ด', 'pshadow', b.pshadow !== false)
          + sec('pbd', 'ป้ายราคามุมรูป', f.select('รูปทรง', 'pbadge', b.pbadge || 'none', [['none', 'ไม่ใช้'], ['burst', 'ระเบิด'], ['circle', 'วงกลม'], ['pill', 'แคปซูล']]) + f.select('ตำแหน่ง', 'pbpos', b.pbpos || 'tr', [['tr', 'บนขวา'], ['tl', 'บนซ้าย'], ['br', 'ล่างขวา'], ['bl', 'ล่างซ้าย']]) + `<div class="pf-row">${f.color('สีป้าย', 'pbColor', b.pbColor || '#E11D48')}${f.color('สีตัวเลข', 'pbText', b.pbText || '#FFFFFF')}</div>`)
          + f.select('ฟอนต์', 'font', b.font || 'kanit', fonts);
        break;
      case 'shelf':
        h += f.select('ภาษาชื่อเมนู', 'lang', b.lang || 'en', LANGS) + `<div class="pf-row">${f.select('จานรอง', 'plate', b.plate || 'disc', [['disc', 'จานขาวเงา'], ['ring', 'วงแหวน'], ['glow', 'แสงเรือง'], ['none', 'ไม่มี (เงาพื้น)']])}${f.select('การวางรูป', 'fit', b.fit || 'contain', [['contain', 'ทั้งรูป'], ['circle', 'ตัดวงกลม']])}</div>`
          + `<div class="pf-row">${f.color('สีจาน', 'plateColor', b.plateColor || '#FFFFFF')}${f.color('สีขอบจาน', 'plateColor2', b.plateColor2 || '#D9D2C5')}</div>`
          + f.check('วางบนชั้นไม้', 'plank', b.plank !== false) + f.color('สีชั้น', 'plankColor', b.plankColor || '#8A5A33') + f.range('เอียงรูป', 'tilt', b.tilt == null ? -4 : b.tilt, -20, 20, 1)
          + f.check('แสดงราคา', 'showPrice', b.showPrice !== false) + f.range('ขนาดข้อความ', 'nameSize', b.nameSize || 1.6, 0.8, 4, 0.1)
          + `<div class="pf-row">${f.color('สีชื่อ', 'color', b.color || '#FFFFFF')}${f.color('สีราคา', 'priceColor', b.priceColor || '#FFD27A')}</div>` + f.select('ฟอนต์', 'font', b.font || 'kanit', fonts)
          + '<hr class="ce-sep">' + menuPicker(b);
        break;
      case 'combo':
        h += f.text('ชื่อชุด', 'title', b.title) + f.area('รายการในชุด (บรรทัดละ 1 รายการ)', 'text', b.text)
          + `<div class="pf-row">${f.text('ราคาใหม่', 'price', b.price)}${f.text('ราคาเดิม (ขีดฆ่า)', 'oldPrice', b.oldPrice)}</div>` + f.text('ป้ายประหยัด เช่น ประหยัด 30.-', 'save', b.save) + f.text('ป้ายมุมหัวข้อ เช่น ขายดี', 'tag', b.tag)
          + sec('cpid', 'รูปสินค้าในกล่อง', heroPicker(b, 'pid', true))
          + `<div class="pf-row">${f.color('พื้นกล่อง', 'bg', b.bg || '#FFFFFF')}${f.color('สีข้อความ', 'color', b.color || '#2B1B10')}</div>` + `<div class="pf-row">${f.color('สีหลัก/หัวข้อ', 'acc', b.acc || '#C8924B')}${f.color('สีราคา', 'priceColor', b.priceColor || '#C2410C')}</div>`
          + f.range('ขนาด', 'size', b.size || 2.4, 1, 6, 0.1) + f.range('ความโค้งมุม', 'radius', b.radius == null ? 2 : b.radius, 0, 8, 0.1) + f.select('ฟอนต์', 'font', b.font || 'mitr', fonts);
        break;
      case 'pricetag':
        h += f.text('ข้อความบน', 'label', b.label) + `<div class="pf-row">${f.text('ราคา', 'price', b.price)}${f.text('หน่วย', 'unit', b.unit)}</div>`
          + f.select('ทรงป้าย', 'shape', b.shape || 'tag', [['tag', 'แท็กราคา'], ['ribbon', 'ริบบิ้น'], ['circle', 'วงกลม'], ['sign', 'ป้ายเย็บขอบ']])
          + `<div class="pf-row">${f.color('สีป้าย', 'fill', b.fill || '#E11D48')}${f.color('สีตัวอักษร', 'color', b.color || '#FFFFFF')}</div>` + f.select('ฟอนต์', 'font', b.font || 'mitr', fonts);
        break;
      case 'tabs':
        h += f.area('ชื่อหมวด (คั่นด้วย | หรือขึ้นบรรทัดใหม่)', 'text', b.text) + f.select('รูปแบบ', 'style', b.style || 'pill', [['pill', 'แคปซูล'], ['box', 'กล่อง'], ['line', 'ขีดเส้นใต้']])
          + f.check('ไฮไลต์สลับอัตโนมัติ', 'auto', b.auto !== false) + f.range('สลับทุกกี่วินาที', 'interval', b.interval || 4, 1, 20, 1) + f.range('หมวดที่เลือก (ถ้าไม่สลับ)', 'active', b.active || 0, 0, 9, 1)
          + `<div class="pf-row">${f.color('สีไฮไลต์', 'acc', b.acc || '#C8924B')}${f.color('สีตัวอักษร', 'color', b.color || '#FFFFFF')}</div>` + f.color('สีตัวอักษรที่เลือก', 'actColor', b.actColor || '#2B1B10')
          + f.range('ขนาด', 'size', b.size || 2, 1, 6, 0.1) + f.select('จัดแนว', 'align', b.align || 'left', [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']]) + f.select('ฟอนต์', 'font', b.font || 'kanit', fonts);
        break;
      case 'legend':
        h += f.area('สัญลักษณ์ (คั่นด้วย | ใส่อีโมจิได้)', 'text', b.text) + f.range('ขนาด', 'size', b.size || 1.5, 0.8, 4, 0.1)
          + `<div class="pf-row">${f.color('สีตัวอักษร', 'color', b.color || '#FFFFFF')}${f.color('สีป้ายเล็ก', 'chip', b.chip || '#FFFFFF')}</div>` + f.range('ความทึบป้ายเล็ก (%)', 'chipOp', b.chipOp == null ? 14 : b.chipOp, 0, 100, 2)
          + f.select('จัดแนว', 'align', b.align || 'left', [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']]) + f.select('ฟอนต์', 'font', b.font || 'kanit', fonts);
        break;
      case 'hero':
        h += heroPicker(b, 'pid', false) + f.select('ภาษาชื่อเมนู', 'lang', b.lang || 'both', LANGS) + '<hr class="ce-sep">'
          + f.text('ชื่อที่แสดง (ว่าง = ใช้ชื่อสินค้า)', 'name', b.name) + f.text('คำอธิบายสั้น', 'desc', b.desc) + f.text('แคลอรี่/ข้อมูลเสริม เช่น 180 kcal', 'cal', b.cal) + f.text('ป้ายมุมบน เช่น ขายดี / ใหม่', 'tag', b.tag)
          + `<div class="pf-row">${f.select('จัดวาง', 'hlay', b.hlay || 'v', [['v', 'รูปบน-ข้อความล่าง'], ['h', 'รูปซ้าย-ข้อความขวา']])}${f.select('จานรอง', 'plate', b.plate || 'disc', [['disc', 'จานขาวเงา'], ['ring', 'วงแหวน'], ['glow', 'แสงเรือง'], ['board', 'ถาดไม้'], ['none', 'ไม่มี (เงาพื้น)']])}</div>`
          + `<div class="pf-row">${f.color('สีจาน', 'plateColor', b.plateColor || '#FFFFFF')}${f.color('สีจานเงา', 'plateColor2', b.plateColor2 || '#D9D2C5')}</div>`
          + f.select('การวางรูป', 'fit', b.fit || 'contain', [['contain', 'ทั้งรูป (PNG พื้นใส สวยสุด)'], ['circle', 'ตัดวงกลมเต็มจาน']])
          + f.range('ขนาดรูป', 'pscale', b.pscale || 1, 0.5, 1.4, 0.02) + f.range('เอียงรูป (องศา)', 'tilt', b.tilt == null ? -5 : b.tilt, -25, 25, 1)
          + sec('hprice', 'ป้ายราคา', f.check('แสดงราคา', 'showPrice', b.showPrice !== false) + `<div class="pf-row">${f.select('รูปทรง', 'pbadge', b.pbadge || 'burst', [['burst', 'ระเบิด'], ['circle', 'วงกลม'], ['pill', 'แคปซูล']])}${f.select('ตำแหน่ง', 'pbpos', b.pbpos || 'tr', [['tr', 'บนขวา'], ['tl', 'บนซ้าย'], ['br', 'ล่างขวา'], ['bl', 'ล่างซ้าย']])}</div>` + `<div class="pf-row">${f.color('สีป้าย', 'pbColor', b.pbColor || '#E11D48')}${f.color('สีตัวเลข', 'pbText', b.pbText || '#FFFFFF')}</div>` + f.range('ขนาดป้ายราคา', 'pbSize', b.pbSize || 2.2, 1, 6, 0.1))
          + sec('htext', 'ข้อความ', f.check('แสดงชื่อ', 'showName', b.showName !== false) + f.range('ขนาดชื่อ', 'nameSize', b.nameSize || 2.4, 1, 7, 0.1) + f.color('สีข้อความ', 'color', b.color || '#FFFFFF') + f.select('ฟอนต์', 'font', b.font || 'mitr', fonts));
        break;
      case 'stars':
        h += f.range('คะแนน (0–5)', 'rating', b.rating == null ? 4.9 : b.rating, 0, 5, 0.1) + f.text('ข้อความข้างดาว', 'label', b.label) + f.range('ขนาด', 'size', b.size || 3, 1, 8, 0.1)
          + `<div class="pf-row">${f.color('สีดาว', 'color', b.color || '#FFC107')}${f.color('สีข้อความ', 'tcolor', b.tcolor || '#FFFFFF')}</div>` + f.select('จัดวาง', 'align', b.align || 'left', [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']]) + f.select('ฟอนต์', 'font', b.font || 'prompt', fonts);
        break;
      case 'chalk':
        h += f.area('ข้อความ (บรรทัดแรกเป็นหัวข้อ)', 'text', b.text) + f.check('บรรทัดแรกเป็นหัวข้อ + ขีดเส้นใต้', 'head', b.head !== false)
          + f.range('ขนาดตัวอักษร', 'size', b.size || 2.2, 1, 8, 0.1) + f.select('จัดข้อความ', 'align', b.align || 'center', [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']])
          + `<div class="pf-row">${f.color('สีชอล์ก', 'color', b.color || '#F5F1E4')}${f.color('สีกระดาน', 'board', b.board || '#27382E')}</div>`
          + f.color('สีกรอบไม้', 'wood', b.wood || '#A9743A') + f.range('ความหนากรอบไม้ (0 = ไม่มี)', 'fw', b.fw == null ? 0.9 : b.fw, 0, 2.5, 0.05)
          + f.select('ฟอนต์', 'font', b.font || 'itim', fonts);
        break;
      case 'wifi':
        h += f.text('หัวข้อ', 'label', b.label) + f.text('ชื่อไวไฟ (SSID)', 'ssid', b.ssid) + f.text('รหัสผ่าน (เว้นว่าง = ไม่มีรหัส)', 'pass', b.pass)
          + f.check('แสดง QR สแกนเชื่อมต่อไวไฟ (ต้องมีอินเทอร์เน็ต)', 'qr', b.qr) + f.range('ขนาดตัวอักษร', 'size', b.size || 2.2, 1, 6, 0.1)
          + `<div class="pf-row">${f.color('สีไอคอน/หัวข้อ', 'accent', b.accent || '#2F6BFF')}${f.color('สีตัวอักษร', 'color', b.color || '#3B2A1E')}</div>`
          + f.color('สีการ์ด', 'bg', b.bg || '#FFFFFF') + f.range('ความทึบการ์ด (%)', 'bgOp', b.bgOp == null ? 92 : b.bgOp, 0, 100, 1) + f.range('ความมนมุม', 'radius', b.radius == null ? 1.2 : b.radius, 0, 6, 0.1)
          + f.select('ฟอนต์', 'font', b.font || 'prompt', fonts);
        break;
      case 'hours':
        h += f.text('หัวข้อ', 'title', b.title) + `<div class="pf-row"><div class="pf"><label>เวลาเปิด</label><input type="time" data-p="open" value="${esc(b.open || '08:00')}"></div><div class="pf"><label>เวลาปิด</label><input type="time" data-p="close" value="${esc(b.close || '20:00')}"></div></div>`
          + '<p class="ce-hint">ติ๊กวันที่ร้านหยุด</p><div class="pf-row" style="flex-wrap:wrap">' + ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map((n, i) => f.check(n, 'cd' + i, b['cd' + i])).join('') + '</div>'
          + f.text('ข้อความเพิ่มเติม (ไม่บังคับ)', 'note', b.note) + f.check('แสดงสถานะ “เปิดอยู่ตอนนี้/ปิดอยู่ตอนนี้” อัตโนมัติ', 'live', b.live !== false)
          + f.range('ขนาดตัวอักษร', 'size', b.size || 2.2, 1, 6, 0.1) + `<div class="pf-row">${f.color('สีตัวอักษร', 'color', b.color || '#FFFFFF')}${f.color('สีหัวข้อ', 'accent', b.accent || '#F2C98A')}</div>`
          + f.color('สีการ์ด', 'bg', b.bg || '#000000') + f.range('ความทึบการ์ด (%)', 'bgOp', b.bgOp == null ? 30 : b.bgOp, 0, 100, 1) + f.range('ความมนมุม', 'radius', b.radius == null ? 1.2 : b.radius, 0, 6, 0.1)
          + f.select('ฟอนต์', 'font', b.font || 'prompt', fonts);
        break;
    }
    return h;
  }

  function panelSettings() {
    const b = getBlock(selectedId);
    if (!b) return '<p class="ce-hint">ยังไม่ได้เลือกบล็อก แตะบล็อกบนจอ หรือเลือกจากแท็บ “บล็อก”</p>';
    let h = `<div class="ce-sethead"><b>${esc(CR.BLOCK_LABELS[b.type] || b.type)}</b>
      <div class="ce-tools">
        <button type="button" data-act="up" title="เลื่อนขึ้นชั้นหน้า">↑</button><button type="button" data-act="down" title="เลื่อนลงชั้นหลัง">↓</button>
        <button type="button" data-act="dup" title="คัดลอก">⧉</button><button type="button" data-act="del" class="danger" title="ลบ">${TRASH_SVG}</button>
      </div></div>`;
    h += typeFields(b);
    const maskable = ['image', 'video', 'slideshow', 'shape', 'qr', 'logo'].includes(b.type);
    h += sec('pos', 'ตำแหน่ง ขนาด และหมุน',
      `<div class="ce-aligns">${[['l', 'ซ้าย'], ['c', 'กลางนอน'], ['r', 'ขวา'], ['t', 'บน'], ['m', 'กลางตั้ง'], ['b', 'ล่าง'], ['full', 'เต็มจอ']].map(([k, n]) => `<button type="button" class="ce-mini" data-align="${k}">${n}</button>`).join('')}</div>`
      + f.range('หมุน (องศา)', 'rot', b.rot || 0, -180, 180, 1) + f.range('ความโปร่งใส (%)', 'opacity', b.opacity == null ? 100 : b.opacity, 5, 100, 1)
      + `<div class="pf-row"><button type="button" class="ce-mini${b.locked ? ' on' : ''}" data-act="lock">${b.locked ? LOCK_SVG + ' ล็อกอยู่' : UNLOCK_SVG + ' ล็อกตำแหน่ง'}</button><button type="button" class="ce-mini${b.hidden ? ' on' : ''}" data-act="hide">${b.hidden ? '○ ซ่อนอยู่' : '◉ แสดงอยู่'}</button></div>`);
    h += sec('fx', 'เงา กรอบ รูปทรง',
      f.select('เงาของบล็อก', 'fx', b.fx || 'none', [['none', 'ไม่มี'], ['soft', 'นุ่ม'], ['hard', 'แข็ง'], ['glow', 'เรืองแสง']]) + f.color('สีเงา/แสง', 'shadowColor', b.shadowColor || '#000000')
      + f.range('ความหนากรอบ', 'bw', b.bw || 0, 0, 2.5, 0.05) + f.color('สีกรอบ', 'bc', b.bc || '#ffffff') + f.select('ลายกรอบ', 'bstyle', b.bstyle || 'solid', [['solid', 'เส้นทึบ'], ['dashed', 'เส้นประ'], ['dotted', 'จุด'], ['double', 'เส้นคู่']])
      + (maskable ? f.select('ตัดรูปทรง', 'mask', b.mask || 'none', Object.keys(CR.MASK_LABELS).map(k => [k, CR.MASK_LABELS[k]])) : ''));
    h += sec('shine', 'แสงสะท้อนวิ่งผ่าน (เหมือนโฆษณา)', f.select('ทิศทางแสง', 'shine', b.shine || 'none', [['none', 'ปิด'], ['ltr', 'ซ้าย → ขวา'], ['rtl', 'ขวา → ซ้าย'], ['both', 'สลับไป-กลับ']])
      + (['hero', 'shelf', 'combo'].includes(b.type) ? f.select('ขอบเขตแสง', 'shineMode', b.shineMode || 'product', [['product', 'เฉพาะตัวสินค้า (ตามรูปทรง PNG พื้นใส)'], ['frame', 'ทั้งกรอบ']]) : '')
      + f.range('วิ่งทุกกี่วินาที', 'shineEvery', b.shineEvery || 7, 2, 30, 1) + f.range('เริ่มครั้งแรกหลังกี่วินาที', 'shineDelay', b.shineDelay == null ? 1 : b.shineDelay, 0, 15, 0.5)
      + f.range('ความกว้างลำแสง (%)', 'shineW', b.shineW || 38, 10, 80, 1) + f.range('ความสว่าง (%)', 'shineOp', b.shineOp || 70, 10, 100, 5) + f.color('สีแสง', 'shineColor', b.shineColor || '#FFFFFF')
      + '<p class="ce-hint">แสงจะวิ่งผ่านแป๊บเดียวแล้วพัก ไม่ขยับตัวสินค้า — โหมด "เฉพาะตัวสินค้า" ใช้รูปที่ตัดพื้นหลังออกแล้ว (PNG พื้นใส) จะเนียนที่สุด และสีแสงใช้กับโหมดทั้งกรอบ (ในโหมดแก้ไขอาจไม่เห็น ให้กด "ตัวอย่าง")</p>');
  h += sec('anim', 'ลูกเล่น (Animation)', animSelect(b) + f.range('ความเร็ว (วินาที/รอบ)', 'animSpeed', b.animSpeed || 1.5, 0.3, 8, 0.1) + f.range('หน่วงก่อนเริ่ม (วินาที)', 'animDelay', b.animDelay || 0, 0, 6, 0.1)
      + '<p class="ce-hint">ดูลูกเล่นจริงได้ที่ปุ่ม “▶ ตัวอย่าง” ด้านบน</p>');
    return h;
  }

  /* ---------- แผง: พื้นหลัง ---------- */
  const PRESETS = [['#3B2314', '#1B100A', 135], ['#0F2027', '#2C5364', 160], ['#232526', '#414345', 135], ['#8E2DE2', '#4A00E0', 140], ['#F6D365', '#FDA085', 135], ['#134E5E', '#71B280', 135], ['#FFFFFF', '#F1E2CC', 180], ['#B91C1C', '#450A0A', 150], ['#FF512F', '#DD2476', 135]];
  function panelBg() {
    const bg = state.bg, S = 'bg';
    let h = `<p class="ce-hint">ชุดสีสำเร็จรูป (แตะเพื่อใช้)</p><div class="ce-swatches">${PRESETS.map((p, i) => `<button type="button" class="ce-swatch" data-preset="${i}" style="background:linear-gradient(${p[2]}deg,${p[0]},${p[1]})"></button>`).join('')}</div>`;
    h += f.select('ชนิดพื้นหลัง', 'type', bg.type, [['color', 'สีเดียว'], ['gradient', 'ไล่สี'], ['image', 'รูปภาพ'], ['video', 'วิดีโอ (เล่นวนอยู่หลัง)']], 'data-scope="bg" data-rerender="1"');
    h += f.color(bg.type === 'gradient' ? 'สีที่ 1' : 'สี', 'color', bg.color, S);
    if (bg.type === 'gradient') h += f.color('สีที่ 2', 'color2', bg.color2, S) + f.range('ทิศทางไล่สี (องศา)', 'angle', bg.angle || 0, 0, 360, 5, S) + f.check('ไล่สีเคลื่อนไหวช้าๆ', 'animate', bg.animate).replace('data-p=', 'data-scope="bg" data-p=');
    if (bg.type === 'image') {
      h += (bg.image ? `<div class="ce-thumb" style="background-image:url('${bg.image.startsWith('data:') ? bg.image : esc(bg.image)}')"></div>` : '')
        + `<button type="button" class="ce-mini" data-upload="bgimage">เลือกรูปจากเครื่อง</button>${bg.image ? '<button type="button" class="ce-mini" data-clearimg="bgimage">ลบรูป</button>' : ''}`
        + f.text('หรือวางลิงก์รูป (https://...)', 'image', bg.image && !bg.image.startsWith('data:') ? bg.image : '', S)
        + f.range('เบลอรูป', 'blur', bg.blur || 0, 0, 5, 0.1, S) + '<p class="ce-hint">ถ้ายังไม่มีรูป จะแสดงสีที่เลือกไว้แทน</p>';
    }
    if (bg.type === 'video') {
      const vids = StoreDB.getVideos();
      h += (vids.length ? f.select('เลือกวิดีโอ', 'videoId', bg.videoId, [['', '— ไม่เลือก —'], ...vids.map(v => [v.id, v.title])]).replace('<select', '<select data-scope="bg"') : '<p class="ce-hint">ยังไม่มีวิดีโอในคลัง เพิ่มที่หน้า <a href="video.html">จัดการวิดีโอ</a></p>')
        + '<p class="ce-hint">วิดีโอพื้นหลังเล่นจริงบนทีวี/ตัวอย่าง (ในหน้านี้แสดงสีพื้น)</p>';
    }
    if (bg.type === 'image' || bg.type === 'video') h += f.range('ความมืดทับพื้นหลัง (%)', 'dim', bg.dim == null ? 0 : bg.dim, 0, 90, 5, S);
    const patBody = f.select('ลวดลาย', 'pattern', bg.pattern || 'none', [['none', 'ไม่มี'], ['dots', 'จุด'], ['stripes', 'ริ้วตั้ง'], ['diagonal', 'ริ้วเฉียง'], ['grid', 'ตาราง'], ['checker', 'หมากรุก'], ['rays', 'แสงพุ่ง (Sunburst)']], 'data-scope="bg" data-rerender="1"')
      + (bg.pattern && bg.pattern !== 'none' ? f.color('สีลวดลาย', 'patColor', bg.patColor || '#ffffff', S) + f.range('ความเข้มลวดลาย (%)', 'patOp', bg.patOp == null ? 15 : bg.patOp, 2, 60, 1, S) + f.range(bg.pattern === 'rays' ? 'ความกว้างลำแสง' : 'ขนาดลาย', 'patSize', bg.patSize || 4, 1, 20, 0.5, S)
        + (bg.pattern === 'rays' ? f.check('หมุนแสงช้าๆ', 'patSpin', bg.patSpin).replace('data-p=', 'data-scope="bg" data-p=') : '') : '');
    const fxBody = f.select('เอฟเฟกต์ลอย', 'fx', bg.fx || 'none', [['none', 'ไม่มี'], ['beans', 'เมล็ดกาแฟร่วง'], ['leaves', 'ใบไม้ปลิว'], ['hearts', 'หัวใจลอยขึ้น'], ['bubbles', 'ฟองอากาศ'], ['steam', 'ไอน้ำร้อนลอย'], ['sparkle', 'ประกายระยิบ'], ['snow', 'หิมะตก'], ['confetti', 'คอนเฟตติร่วง'], ['petals', 'กลีบซากุระปลิว'], ['embers', 'ถ่านไฟลอย'], ['stars', 'ดาวระยิบ'], ['coins', 'เหรียญร่วง']], 'data-scope="bg" data-rerender="1"')
      + (bg.fx && bg.fx !== 'none' ? f.range('จำนวน', 'fxCount', bg.fxCount || 14, 3, 40, 1, S) + f.range('ขนาด', 'fxSize', bg.fxSize || 4, 1, 12, 0.5, S) + f.range('ความเร็ว', 'fxSpeed', bg.fxSpeed || 4, 1, 12, 0.5, S) + f.range('ความเข้ม (%)', 'fxOp', bg.fxOp == null ? 70 : bg.fxOp, 10, 100, 5, S) + '<p class="ce-hint">ในหน้านี้หยุดนิ่งไว้ แต่จะลอยจริงบนทีวี/ตัวอย่าง</p>' : '');
    h += sec('bgtex', 'พื้นผิวร้านคาเฟ่ (ไม้ / กระดานดำ / หินอ่อน ...)', f.select('วัสดุ', 'texture', bg.texture || 'none', CR.TEXTURES, 'data-scope="bg" data-rerender="1"') + (bg.texture && bg.texture !== 'none' ? f.range('ขนาดลายวัสดุ', 'texSize', bg.texSize || 1, 0.4, 3, 0.1, S) + f.range('ความเข้มลาย (%)', 'texOp', bg.texOp == null ? 100 : bg.texOp, 10, 100, 5, S) + '<p class="ce-hint">สีพื้นหลัง = สีโทนของวัสดุ (เปลี่ยนสีได้เลย) · สีที่ 2 ใช้กับลายหมากรุก/กันสาด</p>' : '')) + sec('bgpat', 'ลวดลายพื้นหลัง', patBody) + sec('bgfloat', 'เอฟเฟกต์ลอย (เมล็ดกาแฟ/หัวใจ/ประกาย)', fxBody) + sec('bgfx', 'เอฟเฟกต์', f.range('ขอบมืด (Vignette) %', 'vig', bg.vig || 0, 0, 90, 5, S));
    return h;
  }

  /* ---------- แผง: คลัง ---------- */
  function panelLib() {
    const cat = CR.STICKER_CATS[libCat] || CR.STICKER_CATS[0];
    let h = '';
    if (libReplace) h += '<p class="ce-hint" style="color:#B45309;font-weight:700;">เลือกสติกเกอร์ใหม่เพื่อแทนที่ตัวที่เลือกอยู่</p>';
    else {
      const DECO_GROUPS = [['กรอบและเส้นคั่น', ['frame', 'divider']], ['หัวข้อ ริบบิ้น และป้าย', ['heading', 'banner', 'hang', 'curve']], ['การ์ดและแผ่นรอง', ['card', 'glass', 'note', 'chalk']], ['แสงและลูกศรชี้', ['glow', 'arrow']], ['ป้ายข้อมูลร้าน', ['wifi', 'hours']]];
      DECO_GROUPS.forEach(([title, types]) => {
        h += `<div class="ce-lib-h">${esc(title)}</div><div class="ce-deco">` + CR.DECOR_TOOLS.map((t, i) => types.includes(t.type) ? `<button type="button" class="ce-deco-btn" data-tool="${i}"><i>${esc(ICON[t.type] || '•')}</i><span>${esc(t.name)}</span></button>` : '').join('') + '</div>';
      });
      h += '<div class="ce-lib-h">ป้ายโปรโมชันสำเร็จรูป (แตะเพื่อเพิ่ม)</div><div class="ce-badges">' + CR.BADGE_PRESETS.map((p, i) => `<button type="button" class="ce-badge-chip" data-badge="${i}" style="background:linear-gradient(135deg,${esc(p.o.fill)},${esc(p.o.fill2 || p.o.fill)});color:${esc(p.o.color)}">${esc(p.name)}</button>`).join('') + '</div>';
      h += '<p class="ce-hint">อยากเปลี่ยนแบบทั้งหน้า? กดปุ่ม “เทมเพลต” ด้านบน แล้วเลือกจากแบบสำเร็จรูปได้เลย</p>';
    }
    h += '<div class="ce-lib-h">สติกเกอร์</div><div class="ce-chips">' + CR.STICKER_CATS.map((c, i) => `<button type="button" class="ce-mini${i === libCat ? ' on' : ''}" data-stcat="${i}">${esc(c[0])}</button>`).join('') + '</div>';
    h += '<div class="ce-emojis">' + cat[1].map(em => `<button type="button" class="ce-emoji" data-emoji="${esc(em)}" title="${esc(CR.STICKER_NAMES[em] || '')}">${CR.STICKER_SVG(em)}</button>`).join('') + '</div>';
    h += '<p class="ce-hint" style="margin-top:6px;">สติกเกอร์เป็นภาพเวกเตอร์ ขยายใหญ่แค่ไหนก็คมชัด และหน้าตาเหมือนกันทุกอุปกรณ์/ทีวี</p>';
    return h;
  }

  /* ---------- แท็บ ---------- */
  function renderTabs() { document.querySelectorAll('#ce-tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab)); }
  $('ce-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]'); if (!b) return;
    tab = b.dataset.tab; if (tab !== 'lib') libReplace = false;
    renderTabs(); renderPanel();
  });
  function renderPanel() {
    const sc = panel.scrollTop;
    panel.innerHTML = tab === 'page' ? panelPage() : tab === 'blocks' ? panelBlocks() : tab === 'settings' ? panelSettings() : tab === 'bg' ? panelBg() : panelLib();
    panel.scrollTop = sc;
    if (tab === 'page') startTrDemo(); else stopTrDemo();
  }
  panel.addEventListener('toggle', (e) => {
    const d = e.target;
    if (d && d.dataset && d.dataset.sec) { if (d.open) openSecs.add(d.dataset.sec); else openSecs.delete(d.dataset.sec); }
  }, true);

  /* ---------- ปฏิกิริยาในแผง ---------- */
  panel.addEventListener('input', (e) => {
    const t = e.target, p = t.dataset.p;
    if (!p || t.type === 'file') return;
    const target = t.dataset.scope === 'bg' ? state.bg : t.dataset.scope === 'page' ? state : t.dataset.scope === 'trans' ? (state.transition = state.transition || {}) : getBlock(selectedId);
    if (!target) return;
    let v;
    if (t.type === 'checkbox') v = t.checked;
    else if (t.dataset.num || t.type === 'range') { v = Number(t.value); if (t.type === 'number' && t.value === '') return; }
    else if (p === 'weight') v = Number(t.value);
    else v = t.value;
    target[p] = v;
    if (t.type === 'range') { const rv = t.parentElement.querySelector('.rv'); if (rv) rv.textContent = v; }
    if (t.dataset.scope === 'trans') { schedulePersist(); return; }
    if (t.dataset.scope === 'page') {
      if (p === 'duration') { const tt = $('ce-pg-total'); if (tt) tt.textContent = fmtDur(totalDur()); }
      schedulePersist(); return;
    }
    redraw(); schedulePersist();
    if (t.dataset.rerender || t.type === 'checkbox' || ['kind', 'layout', 'type', 'pattern', 'fstyle', 'dstyle', 'fx'].includes(p)) renderPanel();
  });

  const needBlock = () => { const b = getBlock(selectedId); return b || null; };
  panel.addEventListener('click', (e) => {
    const t = e.target;
    const trb = t.closest('[data-trans]');
    if (trb) { state.transition = { ...(state.transition || {}), type: trb.dataset.trans }; schedulePersist(); renderPanel(); return; }
    const pga = t.closest('[data-pgact]');
    if (pga) { pageAction(pga.dataset.pgact); return; }
    const sel = t.closest('[data-sel]');
    if (sel) { select(sel.dataset.sel, true); return; }
    const tg = t.closest('[data-togg]');
    if (tg) { const b = getBlock(tg.dataset.id); if (b) { if (tg.dataset.togg === 'hide') b.hidden = !b.hidden; else b.locked = !b.locked; redraw(); schedulePersist(); renderPanel(); } return; }
    const act = t.closest('[data-act]');
    if (act) { doAction(act.dataset.act); return; }
    const al = t.closest('[data-align]');
    if (al) {
      const b = needBlock(); if (!b) return;
      const k = al.dataset.align;
      if (k === 'l') b.x = 0; else if (k === 'c') b.x = r1((100 - b.w) / 2); else if (k === 'r') b.x = r1(100 - b.w);
      else if (k === 't') b.y = 0; else if (k === 'm') b.y = r1((100 - b.h) / 2); else if (k === 'b') b.y = r1(100 - b.h);
      else if (k === 'full') { b.x = 0; b.y = 0; b.w = 100; b.h = 100; }
      redraw(); schedulePersist(); renderPanel(); return;
    }
    const one = t.closest('[data-pickone]');
    if (one) { const b = needBlock(); if (!b) return; b[one.dataset.key || 'pid'] = one.dataset.pickone; redraw(); schedulePersist(); renderPanel(); return; }
    const pick = t.closest('[data-pick]');
    if (pick) { const b = needBlock(); if (!b) return; b.items = b.items || []; const i = b.items.indexOf(pick.dataset.pick); if (i >= 0) b.items.splice(i, 1); else b.items.push(pick.dataset.pick); redraw(); schedulePersist(); renderPanel(); return; }
    const flt = t.closest('[data-filter]');
    if (flt) { menuFilter = flt.dataset.filter; renderPanel(); return; }
    if (t.closest('[data-pickall]')) { const b = needBlock(); if (!b) return; b.items = b.items || []; products.filter(p => menuFilter === 'all' || p.type === menuFilter).forEach(p => { if (!b.items.includes(p.id)) b.items.push(p.id); }); redraw(); schedulePersist(); renderPanel(); return; }
    if (t.closest('[data-pickclear]')) { const b = needBlock(); if (!b) return; b.items = (b.items || []).filter(id => { const p = products.find(x => x.id === id); return p && !(menuFilter === 'all' || p.type === menuFilter); }); redraw(); schedulePersist(); renderPanel(); return; }
    const preset = t.closest('[data-preset]');
    if (preset) { const p = PRESETS[Number(preset.dataset.preset)]; state.bg = { ...state.bg, type: 'gradient', color: p[0], color2: p[1], angle: p[2] }; redraw(); schedulePersist(); renderPanel(); return; }
    const up = t.closest('[data-upload]');
    if (up) { uploadTarget = up.dataset.upload; fileInput.value = ''; fileInput.click(); return; }
    if (t.closest('[data-uploadmulti]')) { const b = needBlock(); if (b && (b.images || []).length >= 8) { toast('ใส่ได้สูงสุด 8 รูป'); return; } filesInput.value = ''; filesInput.click(); return; }
    const ds = t.closest('[data-delslide]');
    if (ds) { const b = needBlock(); if (b) { b.images.splice(Number(ds.dataset.delslide), 1); redraw(); schedulePersist(); renderPanel(); } return; }
    const clr = t.closest('[data-clearimg]');
    if (clr) { if (clr.dataset.clearimg === 'bgimage') state.bg.image = ''; else { const b = needBlock(); if (b) b.src = ''; } redraw(); schedulePersist(); renderPanel(); return; }
    if (t.closest('[data-tickclear]')) { const b = needBlock(); if (b) { b.bg = ''; redraw(); schedulePersist(); renderPanel(); } return; }
    if (t.closest('[data-replace]')) { libReplace = true; tab = 'lib'; renderTabs(); renderPanel(); return; }

    // คลัง
    const lay = t.closest('[data-layout]');
    if (lay) {
      if (state.blocks.length && !confirm('ใช้แบบสำเร็จรูปนี้? บล็อกและพื้นหลังเดิมของหน้านี้จะถูกแทนที่ (กด ↶ ย้อนกลับได้)')) return;
      const ns = CR.presetState(lay.dataset.layout, getCtx()); state.bg = ns.bg; state.blocks = ns.blocks; selectedId = null; tab = 'blocks';
      redraw(); schedulePersist(); renderTabs(); renderPanel(); toast('ใช้แบบสำเร็จรูปแล้ว'); return;
    }
    const tl = t.closest('[data-tool]');
    if (tl) { const d = CR.DECOR_TOOLS[Number(tl.dataset.tool)]; if (d) { const nbk = { ...CR.newBlock(d.type, getCtx()), ...d.o }; if (d.o.x == null) { nbk.x = r1(clamp((100 - nbk.w) / 2, 0, 100 - nbk.w)); nbk.y = r1(clamp(30 + Math.random() * 10, 0, 100 - nbk.h)); } addBlock(nbk, true); toast('เพิ่ม ' + d.name + ' แล้ว — ลากบนจอเพื่อย้าย'); } return; }
    const bd = t.closest('[data-badge]');
    if (bd) { addBlock(CR.makeBadge(Number(bd.dataset.badge), getCtx()), true); toast('เพิ่มป้ายแล้ว — ลากบนจอเพื่อย้าย'); return; }
    const sc = t.closest('[data-stcat]');
    if (sc) { libCat = Number(sc.dataset.stcat); renderPanel(); return; }
    const layBtn = t.closest('[data-lay]');
    if (layBtn) { const mb = getBlock(selectedId); if (mb) { mb.layout = layBtn.dataset.lay; redraw(); schedulePersist(); renderPanel(); } return; }
    const em = t.closest('[data-emoji]');
    if (em) {
      const cur = getBlock(selectedId);
      if (libReplace && cur && cur.type === 'sticker') { cur.emoji = em.dataset.emoji; libReplace = false; tab = 'settings'; redraw(); schedulePersist(); renderTabs(); renderPanel(); return; }
      const nbk = CR.newBlock('sticker', getCtx()); nbk.emoji = em.dataset.emoji;
      nbk.x = r1(clamp(40 + Math.random() * 14, 0, 88)); nbk.y = r1(clamp(25 + Math.random() * 20, 0, 70));
      addBlock(nbk, true); toast('เพิ่มสติกเกอร์แล้ว — ลากบนจอเพื่อย้าย'); return;
    }
  });

  /* ---------- อัปโหลดรูป (ย่อก่อนเก็บ) ---------- */
  function fileToDataUrl(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      const r = new FileReader(); r.onerror = reject;
      r.onload = () => {
        const img = new Image(); img.onerror = reject;
        img.onload = () => {
          const s = Math.min(1, maxDim / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', quality));
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file || !uploadTarget) return;
    try {
      if (uploadTarget === 'bgimage') state.bg.image = await fileToDataUrl(file, 1400, 0.8);
      else { const b = getBlock(selectedId); if (b) b.src = await fileToDataUrl(file, 1000, 0.8); }
      redraw(); schedulePersist(); renderPanel();
    } catch (_) { toast('เปิดรูปนี้ไม่ได้ ลองรูปอื่น'); }
  });
  filesInput.addEventListener('change', async () => {
    const b = getBlock(selectedId); const files = Array.from(filesInput.files || []);
    if (!b || !files.length) return;
    b.images = b.images || [];
    try {
      for (const file of files) { if (b.images.length >= 8) break; b.images.push(await fileToDataUrl(file, 900, 0.75)); }
      redraw(); schedulePersist(); renderPanel();
    } catch (_) { toast('เปิดรูปบางไฟล์ไม่ได้'); }
  });

  /* ---------- ตัวอย่างเต็มจอ ---------- */
  const pv = $('ce-preview'), pvc = $('cv-pv');
  function fitPreview() {
    const w = pv.clientWidth, h = pv.clientHeight;
    const cw = Math.min(w, h * ratio);
    pvc.style.width = cw + 'px'; pvc.style.height = (cw / ratio) + 'px';
  }
  $('ce-preview-btn').addEventListener('click', () => {
    flushPersist(); pv.hidden = false; fitPreview(); CR.watchSize(pvc);
    CR.play(pvc, doc, { ...getCtx(true), startPage: pageIdx });
  });
  function closePreview() {
    pv.hidden = true;
    if (pvc._player) { pvc._player.stop(); pvc._player = null; }
    (pvc._timers || []).forEach(t => clearInterval(t)); pvc._timers = []; pvc.textContent = ''; pvc.classList.remove('cv-show');
  }
  $('ce-pv-close').addEventListener('click', closePreview);
  window.addEventListener('resize', () => { if (!pv.hidden) fitPreview(); });

  window.addEventListener('beforeunload', flushPersist);


  /* ---------- หลายหน้า (สไลด์โชว์): แถบหน้า + แผง "หน้า" ---------- */
  const pagesEl = $('ce-pages');
  const totalDur = () => doc.pages.reduce((a, p) => a + (Number(p.duration) || 0), 0);
  const fmtDur = (s) => s >= 60 ? `${Math.floor(s / 60)} นาที${s % 60 ? ' ' + (s % 60) + ' วินาที' : ''}` : `${s} วินาที`;

  function paintThumb(i) {
    const host = pagesEl.querySelector(`[data-th="${i}"]`), p = doc.pages[i];
    if (!host || !p) return;
    host.style.setProperty('--u', ((host.clientWidth || 76) / 100) + 'px');
    try { CR.render(host, p, { ...getCtx(false), editor: false, warn: false }); } catch (_) {}
  }
  function renderPages() {
    pagesEl.innerHTML = doc.pages.map((p, i) =>
      `<button type="button" class="ce-pg${i === pageIdx ? ' on' : ''}" data-pg="${i}" title="${esc(p.name)}"><span class="ce-pg-th cv-noanim" data-th="${i}" style="aspect-ratio:${rw || 16} / ${rh || 9}"></span><span class="ce-pg-n">${i + 1}</span><span class="ce-pg-d">${p.duration} วิ</span></button>`
    ).join('') + '<button type="button" class="ce-pg-add" id="ce-pg-add"><span>＋</span><small>เพิ่มหน้า</small></button>';
    doc.pages.forEach((_, i) => paintThumb(i));
  }
  function markActive() {
    pagesEl.querySelectorAll('.ce-pg').forEach(el => el.classList.toggle('on', Number(el.dataset.pg) === pageIdx));
    const el = pagesEl.querySelector(`.ce-pg[data-pg="${pageIdx}"]`);
    if (el) { const l = el.offsetLeft - 40, r = el.offsetLeft + el.offsetWidth + 40; if (l < pagesEl.scrollLeft) pagesEl.scrollLeft = l; else if (r > pagesEl.scrollLeft + pagesEl.clientWidth) pagesEl.scrollLeft = r - pagesEl.clientWidth; }
  }
  let thTimer = null;
  function refreshThumbSoon() {
    clearTimeout(thTimer);
    thTimer = setTimeout(() => {
      paintThumb(pageIdx);
      const d = pagesEl.querySelector(`[data-pg="${pageIdx}"] .ce-pg-d`); if (d) d.textContent = state.duration + ' วิ';
    }, 450);
  }
  function setPage(i) {
    i = clamp(i, 0, doc.pages.length - 1);
    flushPersist();
    pageIdx = i; state = doc.pages[i]; selectedId = null;
    redraw(); renderTabs(); renderPanel(); markActive();
  }
  function insertPage(src) {
    const pg = CR.newPage(src, doc.pages.length);
    pg.name = 'หน้า ' + (doc.pages.length + 1);
    flushPersist();
    doc.pages.splice(pageIdx + 1, 0, pg);
    pageIdx += 1; state = pg; selectedId = null;
    redraw(); persistNow(); renderPages(); markActive(); renderTabs(); renderPanel();
    toast('เพิ่มหน้าใหม่แล้ว — ตั้งเวลาและเอฟเฟกต์ได้ที่แท็บ “หน้า”');
  }
  function pageAction(act) {
    const n = doc.pages.length;
    if (act === 'alltime') { doc.pages.forEach(p => { p.duration = state.duration; }); persistNow(); renderPages(); toast('ตั้งเวลาเท่ากันทุกหน้าแล้ว'); return; }
    if (act === 'alltrans') { const t = { ...(state.transition || {}) }; doc.pages.forEach(p => { p.transition = { ...t }; }); persistNow(); toast('ใช้เอฟเฟกต์นี้กับทุกหน้าแล้ว'); return; }
    if (act === 'dup') { insertPage(state); return; }
    if (act === 'left' || act === 'right') {
      const j = pageIdx + (act === 'left' ? -1 : 1);
      if (j < 0 || j >= n) return;
      flushPersist();
      [doc.pages[pageIdx], doc.pages[j]] = [doc.pages[j], doc.pages[pageIdx]];
      pageIdx = j; persistNow(); renderPages(); markActive(); renderPanel(); return;
    }
    if (act === 'del') {
      if (n < 2) { toast('ต้องมีอย่างน้อย 1 หน้า'); return; }
      if (!confirm(`ลบหน้า ${pageIdx + 1} ?  (กด ↶ ย้อนกลับได้)`)) return;
      flushPersist();
      doc.pages.splice(pageIdx, 1);
      pageIdx = Math.min(pageIdx, doc.pages.length - 1); state = doc.pages[pageIdx]; selectedId = null;
      redraw(); persistNow(); renderPages(); markActive(); renderTabs(); renderPanel(); return;
    }
    if (act === 'play') { $('ce-preview-btn').click(); }
  }
  function panelPage() {
    const t = state.transition || {}, n = doc.pages.length;
    const chips = CR.TRANSITIONS.map(([id, name]) =>
      `<button type="button" class="ce-tr${id === (t.type || 'fade') ? ' on' : ''}" data-trans="${id}"><span class="ce-tr-demo" data-demo="${id}"><i class="a"></i><i class="b"></i></span><b>${esc(name)}</b></button>`).join('');
    return `<div class="ce-pg-head"><b>หน้า ${pageIdx + 1} จาก ${n}</b><span>วนครบรอบ <em id="ce-pg-total">${fmtDur(totalDur())}</em></span></div>`
      + f.text('ชื่อหน้า', 'name', state.name, 'page')
      + f.range('เวลาแสดงหน้านี้ (วินาที)', 'duration', state.duration, 2, 120, 1, 'page')
      + '<div class="ce-pg-row"><button type="button" class="ce-mini" data-pgact="alltime">ใช้เวลานี้กับทุกหน้า</button></div>'
      + '<div class="ce-lib-h">เอฟเฟกต์ตอนเปลี่ยนไปหน้าถัดไป' + (n < 2 ? ' (ใช้เมื่อมีหลายหน้า)' : '') + '</div>'
      + `<div class="ce-trgrid">${chips}</div>`
      + f.range('ความเร็วเอฟเฟกต์ (วินาที)', 'dur', t.dur == null ? 0.8 : t.dur, 0.3, 2.5, 0.1, 'trans')
      + '<div class="ce-pg-row"><button type="button" class="ce-mini" data-pgact="alltrans">ใช้เอฟเฟกต์นี้กับทุกหน้า</button><button type="button" class="ce-mini" data-pgact="play">▶ ดูของจริง</button></div>'
      + '<div class="ce-lib-h">จัดการหน้า</div>'
      + `<div class="ce-pg-acts"><button type="button" data-pgact="left" ${pageIdx === 0 ? 'disabled' : ''}>← เลื่อนซ้าย</button><button type="button" data-pgact="right" ${pageIdx === n - 1 ? 'disabled' : ''}>เลื่อนขวา →</button><button type="button" data-pgact="dup">⧉ คัดลอก</button><button type="button" data-pgact="del" class="danger">ลบหน้า</button></div>`
      + '<p class="ce-hint">ทีวีจะเล่นทุกหน้าวนซ้ำตามลำดับ แต่ละหน้าอยู่ตามเวลาที่ตั้ง แล้วเปลี่ยนด้วยเอฟเฟกต์ที่เลือกไว้ที่หน้านั้น</p>';
  }
  let demoStop = null;
  function stopTrDemo() { if (demoStop) { demoStop(); demoStop = null; } }
  function startTrDemo() {
    stopTrDemo();
    const box = panel.querySelector('.ce-tr.on .ce-tr-demo');
    if (!box) return;
    const type = box.dataset.demo;
    let from = box.querySelector('.a'), to = box.querySelector('.b'), alive = true, timer = null, run = null;
    function step() {
      if (!alive) return;
      from.style.visibility = 'visible'; from.style.zIndex = 1; to.style.visibility = 'hidden';
      timer = setTimeout(() => {
        if (!alive) return;
        run = CR.runTransition(from, to, type, 900, () => { from.style.visibility = 'hidden'; to.style.zIndex = 1; const tmp = from; from = to; to = tmp; timer = setTimeout(step, 450); });
      }, 500);
    }
    step();
    demoStop = () => { alive = false; clearTimeout(timer); if (run) run.cancel(); };
  }

  // หน้าต่าง "เพิ่มหน้า"
  function openPageSheet() {
    const sheet = $('ce-pgsheet'); sheet.classList.add('open');
    const grid = $('ce-pgtpl');
    if (grid.dataset.ready) return;
    grid.innerHTML = CR.TEMPLATES.map((t, i) => t.hidden ? '' : `<button type="button" class="ce-pgtpl-item" data-tpl="${i}"><span class="ce-pgtpl-th cv-noanim" data-tth="${i}" style="aspect-ratio:${rw || 16} / ${rh || 9}"></span><b>${esc(t.name)}</b></button>`).join('');
    grid.querySelectorAll('[data-tth]').forEach(h => {
      const t = CR.TEMPLATES[Number(h.dataset.tth)];
      h.style.setProperty('--u', ((h.clientWidth || 100) / 100) + 'px');
      try { const c = { ...getCtx(false), editor: false, warn: false }; CR.render(h, CR.presetState(t.preset, c), c); } catch (_) {}
    });
    grid.dataset.ready = '1';
  }
  pagesEl.addEventListener('click', (e) => {
    if (e.target.closest('#ce-pg-add')) { openPageSheet(); return; }
    const b = e.target.closest('[data-pg]'); if (!b) return;
    const i = Number(b.dataset.pg);
    if (i === pageIdx) { tab = 'page'; renderTabs(); renderPanel(); } else setPage(i);
  });
  $('ce-pgsheet').addEventListener('click', (e) => {
    if (e.target === $('ce-pgsheet') || e.target.closest('#ce-pgsheet-close')) { $('ce-pgsheet').classList.remove('open'); return; }
    const blank = e.target.closest('[data-newpage]');
    const tp = e.target.closest('[data-tpl]');
    if (blank) {
      $('ce-pgsheet').classList.remove('open');
      insertPage(blank.dataset.newpage === 'dup' ? state : { bg: JSON.parse(JSON.stringify(state.bg)), blocks: [], duration: state.duration, transition: { ...(state.transition || {}) } });
    } else if (tp) {
      $('ce-pgsheet').classList.remove('open');
      const t = CR.TEMPLATES[Number(tp.dataset.tpl)], ns = CR.presetState(t.preset, getCtx());
      insertPage({ bg: ns.bg, blocks: ns.blocks, duration: state.duration, transition: { ...(state.transition || {}) } });
    }
  });

  /* ---------- เริ่มต้น ---------- */
  redraw(); renderTabs(); renderPanel(); renderPages(); setStatus('✓'); updateHistBtns();
});
