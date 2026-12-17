/* =====================================================================
   canvas-editor.js — หน้าแก้ไขเทมเพลต "แคนวาสอิสระ"
   - แตะบล็อกเพื่อเลือก / ลากเพื่อย้าย / ลากมุมเพื่อย่อ-ขยาย
   - เพิ่มบล็อกได้ไม่จำกัด: ข้อความ โลโก้ รูป วิดีโอ เมนู กล่องสี
   - ตั้งค่าพื้นหลังได้ (สีเดียว / ไล่สี / รูปภาพ)
   - บันทึกอัตโนมัติ และหน้าทีวีอัปเดตตาม
   ===================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  if (!StoreDB.currentStoreId()) return;
  const esc = StoreDB.escapeHtml;
  const $ = (id) => document.getElementById(id);

  const screenId = StoreDB.getSelectedScreenId();
  const screen = StoreDB.getScreen(screenId);
  if (!screen) { window.location.replace('dashboard.html'); return; }
  StoreDB.setSelectedScreen(screenId);

  const [rw, rh] = String(screen.ratio || '16:9').split(':').map(Number);
  const ratio = (rw && rh) ? rw / rh : 16 / 9;

  $('ce-title').textContent = screen.name;
  $('ce-tpl').href = `template-select.html?screen=${encodeURIComponent(screenId)}`;
  $('ce-open-tv').addEventListener('click', () => window.open(StoreDB.tvUrl(screenId, screen.ratio), '_blank'));

  const cv = $('cv');
  const wrap = $('ce-wrap');
  const panel = $('ce-panel');
  const fileInput = $('ce-file');

  /* ---------- ข้อมูล ---------- */
  let products = StoreDB.ensureProducts();
  const getCtx = () => ({ store: StoreDB.getStore(), products, videos: StoreDB.getVideos(), live: false, warn: true });

  let state = StoreDB.getScreenState(screenId);
  if (!state || state.kind !== 'free-canvas') {
    state = CanvasRender.defaultState(getCtx());
    try { StoreDB.saveScreenState(screenId, state); } catch (_) {}
  }
  state.blocks = state.blocks || [];
  state.bg = state.bg || { type: 'color', color: '#222222' };

  let selectedId = null;
  let tab = 'blocks';
  let menuFilter = 'all';
  let uploadTarget = null;

  const getBlock = (id) => state.blocks.find(b => b.id === id) || null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round1 = (v) => Math.round(v * 10) / 10;

  /* ---------- บันทึกอัตโนมัติ ---------- */
  let saveTimer = null;
  function setStatus(msg, err) {
    const el = $('ce-save');
    el.textContent = msg;
    el.classList.toggle('err', !!err);
  }
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
  }
  function persistNow() {
    try {
      StoreDB.saveScreenState(screenId, state);
      setStatus('✓');
    } catch (_) {
      setStatus('บันทึกไม่สำเร็จ (พื้นที่เต็ม)', true);
      toast('บันทึกไม่สำเร็จ — พื้นที่เก็บข้อมูลเต็ม ลองลดจำนวนรูปที่อัปโหลด');
    }
  }
  function schedulePersist() {
    setStatus('กำลังบันทึก…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persistNow, 300);
  }

  /* ---------- แคนวาส ---------- */
  CanvasRender.watchSize(cv);
  function fitCanvas() {
    const w = wrap.clientWidth - 12;
    const h = wrap.clientHeight - 12;
    if (w <= 0 || h <= 0) return;
    const cw = Math.min(w, h * ratio);
    cv.style.width = cw + 'px';
    cv.style.height = (cw / ratio) + 'px';
  }
  if (window.ResizeObserver) new ResizeObserver(() => { fitCanvas(); }).observe(wrap);
  window.addEventListener('resize', fitCanvas);
  fitCanvas();

  function decorate() {
    cv.querySelectorAll('.cv-sel').forEach(e => { e.classList.remove('cv-sel'); e.querySelectorAll('.cv-h').forEach(h => h.remove()); });
    if (!selectedId) return;
    const el = cv.querySelector(`.cb[data-id="${selectedId}"]`);
    if (!el) { selectedId = null; return; }
    el.classList.add('cv-sel');
    ['nw', 'ne', 'sw', 'se'].forEach(k => {
      const h = document.createElement('i');
      h.className = 'cv-h cv-h-' + k; h.dataset.h = k;
      el.appendChild(h);
    });
  }
  function redraw() {
    CanvasRender.render(cv, state, getCtx());
    decorate();
  }

  /* ---------- เลือก / ลาก / ย่อขยาย ---------- */
  function select(id, switchTab) {
    selectedId = id;
    decorate();
    if (id && switchTab) tab = 'settings';
    renderTabs();
    renderPanel();
  }

  let drag = null;
  const MIN = 3;
  cv.addEventListener('pointerdown', (e) => {
    const handle = e.target.closest('.cv-h');
    const blockEl = e.target.closest('.cb');
    if (!blockEl) { if (selectedId) select(null); return; }
    const id = blockEl.dataset.id;
    const b = getBlock(id);
    if (!b) return;
    if (selectedId !== id) select(id, true);
    drag = {
      mode: handle ? 'resize' : 'move', h: handle ? handle.dataset.h : '',
      id, b, sx: e.clientX, sy: e.clientY, rect: cv.getBoundingClientRect(),
      orig: { x: b.x, y: b.y, w: b.w, h: b.h }, moved: false
    };
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag.sx) / drag.rect.width * 100;
    const dy = (e.clientY - drag.sy) / drag.rect.height * 100;
    if (Math.abs(dx) + Math.abs(dy) > 0.3) drag.moved = true;
    const o = drag.orig, b = drag.b;
    if (drag.mode === 'move') {
      b.x = round1(clamp(o.x + dx, 0, 100 - o.w));
      b.y = round1(clamp(o.y + dy, 0, 100 - o.h));
    } else {
      const h = drag.h;
      let l = o.x, r = o.x + o.w, t = o.y, bt = o.y + o.h;
      if (h.includes('w')) l = clamp(o.x + dx, 0, r - MIN);
      if (h.includes('e')) r = clamp(o.x + o.w + dx, l + MIN, 100);
      if (h.includes('n')) t = clamp(o.y + dy, 0, bt - MIN);
      if (h.includes('s')) bt = clamp(o.y + o.h + dy, t + MIN, 100);
      b.x = round1(l); b.y = round1(t); b.w = round1(r - l); b.h = round1(bt - t);
    }
    const el = cv.querySelector(`.cb[data-id="${drag.id}"]`);
    if (el) CanvasRender.applyGeometry(el, b);
  });
  function endDrag() {
    if (!drag) return;
    const wasResize = drag.mode === 'resize';
    const moved = drag.moved;
    drag = null;
    if (moved) {
      schedulePersist();
      if (wasResize) redraw(); // คำนวณคำเตือน "เมนูเกินพื้นที่" ใหม่
    }
  }
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);

  /* ---------- เพิ่ม / ลบ / จัดลำดับบล็อก ---------- */
  $('ce-addbar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const type = btn.dataset.add;
    const ctx = getCtx();
    if (type === 'video' && !ctx.videos.length) toast('ยังไม่มีวิดีโอในคลัง — เพิ่มได้ที่เมนู "จัดการวิดีโอ"');
    const b = CanvasRender.newBlock(type, ctx);
    state.blocks.push(b);
    redraw();
    schedulePersist();
    select(b.id, true);
  });

  function blockLabel(b) {
    if (b.type === 'text') return (b.text || 'ข้อความ').replace(/\s+/g, ' ').slice(0, 22);
    if (b.type === 'menu') return 'เมนู: ' + (b.title || `${(b.items || []).length} รายการ`);
    return CanvasRender.BLOCK_LABELS[b.type] || b.type;
  }
  const ICON = { text: 'T', logo: 'L', image: '▣', video: '▶', menu: '☰', shape: '■' };

  function doAction(act) {
    const i = state.blocks.findIndex(b => b.id === selectedId);
    if (i < 0) return;
    if (act === 'up' && i < state.blocks.length - 1) {
      [state.blocks[i], state.blocks[i + 1]] = [state.blocks[i + 1], state.blocks[i]];
    } else if (act === 'down' && i > 0) {
      [state.blocks[i], state.blocks[i - 1]] = [state.blocks[i - 1], state.blocks[i]];
    } else if (act === 'dup') {
      const c = JSON.parse(JSON.stringify(state.blocks[i]));
      c.id = CanvasRender.uid();
      c.x = round1(clamp(c.x + 3, 0, 100 - c.w)); c.y = round1(clamp(c.y + 3, 0, 100 - c.h));
      state.blocks.push(c);
      selectedId = c.id;
    } else if (act === 'del') {
      if (!confirm('ลบบล็อกนี้?')) return;
      state.blocks.splice(i, 1);
      selectedId = null;
      tab = 'blocks';
    }
    redraw();
    schedulePersist();
    renderTabs();
    renderPanel();
  }

  /* ---------- แท็บและแผงตั้งค่า ---------- */
  function renderTabs() {
    document.querySelectorAll('#ce-tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  }
  $('ce-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    tab = b.dataset.tab;
    renderTabs(); renderPanel();
  });

  const f = {
    text: (label, p, v, scope) => `<div class="pf"><label>${label}</label><input type="text" data-p="${p}" ${scope ? `data-scope="${scope}"` : ''} value="${esc(v)}"></div>`,
    area: (label, p, v) => `<div class="pf"><label>${label}</label><textarea data-p="${p}" rows="2">${esc(v)}</textarea></div>`,
    color: (label, p, v, scope) => `<div class="pf"><label>${label}</label><input type="color" data-p="${p}" ${scope ? `data-scope="${scope}"` : ''} value="${esc(v || '#ffffff')}"></div>`,
    range: (label, p, v, min, max, step, scope) => `<div class="pf"><label>${label}<span class="rv">${v}</span></label><input type="range" data-p="${p}" data-num="1" ${scope ? `data-scope="${scope}"` : ''} min="${min}" max="${max}" step="${step}" value="${v}"></div>`,
    select: (label, p, v, opts, extra) => `<div class="pf"><label>${label}</label><select data-p="${p}" ${extra || ''}>${opts.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(v) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></div>`,
    check: (label, p, v) => `<div class="pf pf-check"><input type="checkbox" data-p="${p}" ${v ? 'checked' : ''}><label>${label}</label></div>`
  };

  function panelBlocks() {
    const rows = [...state.blocks].reverse().map(b => `
      <button type="button" class="ce-row${b.id === selectedId ? ' on' : ''}" data-sel="${b.id}">
        <span class="ce-ic">${ICON[b.type] || '?'}</span><span class="ce-rl">${esc(blockLabel(b))}</span>
      </button>`).join('');
    return `<p class="ce-hint">แตะที่จอเพื่อเลือก • ลากเพื่อย้าย • ลากมุมเพื่อย่อ/ขยาย • บล็อกบนสุดของรายการ = อยู่ชั้นหน้าสุด</p>`
      + (rows || '<p class="ce-hint">ยังไม่มีบล็อก กดปุ่ม “＋” ใต้จอเพื่อเพิ่ม</p>');
  }

  function menuPicker(b) {
    const labels = { all: 'ทั้งหมด', drink: 'เครื่องดื่ม', bakery: 'เบเกอรี่', other: 'อื่นๆ' };
    const chips = Object.keys(labels).map(k => `<button type="button" class="ce-mini${menuFilter === k ? ' on' : ''}" data-filter="${k}">${labels[k]}</button>`).join('');
    const list = products.filter(p => menuFilter === 'all' || p.type === menuFilter).map(p => {
      const idx = (b.items || []).indexOf(p.id);
      return `<button type="button" class="ce-pick${idx >= 0 ? ' on' : ''}" data-pick="${esc(p.id)}"><i>${idx >= 0 ? idx + 1 : ''}</i><span>${esc(p.name)}</span><small>${esc(p.price)}</small></button>`;
    }).join('');
    return `
      <p class="ce-hint">เลือกเมนูที่จะแสดง (ตัวเลข = ลำดับที่แสดง) ขนาดและรูปของเมนูแก้ที่หน้า <a href="menu.html">จัดการเมนู</a></p>
      <div class="ce-chips">${chips}</div>
      <div class="ce-chips"><button type="button" class="ce-mini" data-pickall="1">เลือกทั้งหมวด</button><button type="button" class="ce-mini" data-pickclear="1">ล้างที่เลือก</button></div>
      <div class="ce-picklist">${list}</div>`;
  }

  function panelSettings() {
    const b = getBlock(selectedId);
    if (!b) return '<p class="ce-hint">ยังไม่ได้เลือกบล็อก แตะบล็อกบนจอ หรือเลือกจากแท็บ “บล็อก”</p>';
    let h = `
      <div class="ce-sethead"><b>${esc(CanvasRender.BLOCK_LABELS[b.type] || b.type)}</b>
        <div class="ce-tools">
          <button type="button" data-act="up" title="เลื่อนขึ้นชั้นหน้า">↑</button>
          <button type="button" data-act="down" title="เลื่อนลงชั้นหลัง">↓</button>
          <button type="button" data-act="dup" title="คัดลอก">⧉</button>
          <button type="button" data-act="del" class="danger" title="ลบ">🗑</button>
        </div>
      </div>`;
    const fonts = Object.keys(CanvasRender.FONTS).map(k => [k, CanvasRender.FONT_LABELS[k]]);
    if (b.type === 'text') {
      h += f.area('ข้อความ', 'text', b.text)
        + f.range('ขนาดตัวอักษร', 'size', b.size, 1, 14, 0.1)
        + f.color('สีตัวอักษร', 'color', b.color)
        + `<div class="pf-row">${f.select('ความหนา', 'weight', b.weight, [[400, 'ปกติ'], [600, 'หนา'], [800, 'หนามาก']])}${f.select('จัดวาง', 'align', b.align, [['left', 'ซ้าย'], ['center', 'กลาง'], ['right', 'ขวา']])}</div>`
        + f.select('ฟอนต์', 'font', b.font, fonts)
        + f.check('เงาตัวอักษร', 'shadow', b.shadow);
    } else if (b.type === 'logo') {
      h += `<p class="ce-hint">โลโก้ดึงจากหน้า <a href="settings.html">ตั้งค่า</a> ถ้ายังไม่ได้อัปโหลด จะแสดงข้อความแบรนด์แทน</p>`
        + f.range('ขนาดข้อความแบรนด์', 'size', b.size, 1, 12, 0.1)
        + f.color('สีข้อความแบรนด์', 'color', b.color);
    } else if (b.type === 'image') {
      h += (b.src ? `<div class="ce-thumb" style="background-image:url('${b.src.startsWith('data:') ? b.src : esc(b.src)}')"></div>` : '')
        + `<button type="button" class="ce-mini" data-upload="src">เลือกรูปจากเครื่อง</button>${b.src ? '<button type="button" class="ce-mini" data-clearimg="src">ลบรูป</button>' : ''}`
        + f.text('หรือวางลิงก์รูป (https://...)', 'src', b.src && !b.src.startsWith('data:') ? b.src : '')
        + f.select('การแสดงรูป', 'fit', b.fit, [['cover', 'เต็มกรอบ (ตัดขอบ)'], ['contain', 'เห็นทั้งรูป']])
        + f.range('ความมนของมุม', 'radius', b.radius, 0, 8, 0.1);
    } else if (b.type === 'video') {
      const vids = StoreDB.getVideos();
      h += vids.length
        ? f.select('เลือกวิดีโอ', 'videoId', b.videoId, [['', '— ไม่เลือก —'], ...vids.map(v => [v.id, v.title])])
        : '<p class="ce-hint">ยังไม่มีวิดีโอในคลัง เพิ่มได้ที่หน้า <a href="video.html">จัดการวิดีโอ</a></p>';
      h += f.range('ความมนของมุม', 'radius', b.radius, 0, 8, 0.1)
        + '<p class="ce-hint">ในหน้านี้แสดงเป็นภาพตัวอย่าง วิดีโอจะเล่นจริงบนหน้าทีวี</p>';
    } else if (b.type === 'menu') {
      h += f.text('หัวข้อ (เว้นว่าง = ไม่แสดง)', 'title', b.title)
        + `<div class="pf-row">${f.color('สีหัวข้อ', 'titleColor', b.titleColor)}${f.color('สีชื่อเมนู', 'textColor', b.textColor)}</div>`
        + `<div class="pf-row">${f.color('สีราคา', 'priceColor', b.priceColor)}${f.select('พื้นช่องเมนู', 'cell', b.cell, [['dark', 'เข้มโปร่ง'], ['light', 'สว่างโปร่ง'], ['none', 'ไม่มีพื้น']])}</div>`
        + f.check('แสดงราคา', 'showPrice', b.showPrice !== false)
        + '<hr class="ce-sep">' + menuPicker(b);
    } else if (b.type === 'shape') {
      h += f.color('สีกล่อง', 'color', b.color)
        + f.range('ความมนของมุม', 'radius', b.radius, 0, 12, 0.1)
        + f.range('ความหนาขอบ', 'borderW', b.borderW, 0, 1.5, 0.05)
        + f.color('สีขอบ', 'borderColor', b.borderColor);
    }
    h += '<hr class="ce-sep">' + f.range('ความโปร่งใส (%)', 'opacity', b.opacity == null ? 100 : b.opacity, 5, 100, 1);
    return h;
  }

  const PRESETS = [
    ['#3B2314', '#1B100A', 135], ['#0F2027', '#2C5364', 160], ['#232526', '#414345', 135],
    ['#8E2DE2', '#4A00E0', 140], ['#F6D365', '#FDA085', 135], ['#134E5E', '#71B280', 135],
    ['#FFFFFF', '#F1E2CC', 180], ['#B91C1C', '#450A0A', 150], ['#111827', '#000000', 180]
  ];
  function panelBg() {
    const bg = state.bg;
    let h = `<p class="ce-hint">ชุดสีสำเร็จรูป (แตะเพื่อใช้)</p><div class="ce-swatches">`
      + PRESETS.map((p, i) => `<button type="button" class="ce-swatch" data-preset="${i}" style="background:linear-gradient(${p[2]}deg,${p[0]},${p[1]})"></button>`).join('')
      + '</div>';
    h += f.select('ชนิดพื้นหลัง', 'type', bg.type, [['color', 'สีเดียว'], ['gradient', 'ไล่สี'], ['image', 'รูปภาพ']], 'data-scope="bg" data-rerender="1"');
    h += f.color(bg.type === 'gradient' ? 'สีที่ 1' : 'สี', 'color', bg.color, 'bg');
    if (bg.type === 'gradient') {
      h += f.color('สีที่ 2', 'color2', bg.color2, 'bg') + f.range('ทิศทางไล่สี (องศา)', 'angle', bg.angle || 0, 0, 360, 5, 'bg');
    }
    if (bg.type === 'image') {
      h += (bg.image ? `<div class="ce-thumb" style="background-image:url('${bg.image.startsWith('data:') ? bg.image : esc(bg.image)}')"></div>` : '')
        + `<button type="button" class="ce-mini" data-upload="bgimage">เลือกรูปจากเครื่อง</button>${bg.image ? '<button type="button" class="ce-mini" data-clearimg="bgimage">ลบรูป</button>' : ''}`
        + f.text('หรือวางลิงก์รูป (https://...)', 'image', bg.image && !bg.image.startsWith('data:') ? bg.image : '', 'bg')
        + f.range('ความมืดทับรูป (%)', 'dim', bg.dim == null ? 0 : bg.dim, 0, 90, 5, 'bg')
        + '<p class="ce-hint">ถ้ายังไม่มีรูป จะแสดงสีที่เลือกไว้แทน</p>';
    }
    return h;
  }

  function renderPanel() {
    const scroll = panel.scrollTop;
    panel.innerHTML = tab === 'blocks' ? panelBlocks() : (tab === 'settings' ? panelSettings() : panelBg());
    panel.scrollTop = scroll;
  }

  /* ---------- ปฏิกิริยาในแผง ---------- */
  panel.addEventListener('input', (e) => {
    const t = e.target;
    const p = t.dataset.p;
    if (!p || t.type === 'file') return;
    const target = t.dataset.scope === 'bg' ? state.bg : getBlock(selectedId);
    if (!target) return;
    let v;
    if (t.type === 'checkbox') v = t.checked;
    else if (t.dataset.num || t.type === 'range') v = Number(t.value);
    else if (p === 'weight') v = Number(t.value);
    else v = t.value;
    target[p] = v;
    if (t.type === 'range') {
      const rv = t.parentElement.querySelector('.rv');
      if (rv) rv.textContent = v;
    }
    redraw();
    schedulePersist();
    if (t.dataset.rerender) renderPanel();
  });

  panel.addEventListener('click', (e) => {
    const t = e.target;
    const sel = t.closest('[data-sel]');
    if (sel) { select(sel.dataset.sel, true); return; }
    const act = t.closest('[data-act]');
    if (act) { doAction(act.dataset.act); return; }

    const pick = t.closest('[data-pick]');
    if (pick) {
      const b = getBlock(selectedId); if (!b) return;
      b.items = b.items || [];
      const id = pick.dataset.pick;
      const i = b.items.indexOf(id);
      if (i >= 0) b.items.splice(i, 1); else b.items.push(id);
      redraw(); schedulePersist(); renderPanel(); return;
    }
    const flt = t.closest('[data-filter]');
    if (flt) { menuFilter = flt.dataset.filter; renderPanel(); return; }
    if (t.closest('[data-pickall]')) {
      const b = getBlock(selectedId); if (!b) return;
      b.items = b.items || [];
      products.filter(p => menuFilter === 'all' || p.type === menuFilter).forEach(p => { if (!b.items.includes(p.id)) b.items.push(p.id); });
      redraw(); schedulePersist(); renderPanel(); return;
    }
    if (t.closest('[data-pickclear]')) {
      const b = getBlock(selectedId); if (!b) return;
      b.items = (b.items || []).filter(id => {
        const p = products.find(x => x.id === id);
        return p && !(menuFilter === 'all' || p.type === menuFilter);
      });
      redraw(); schedulePersist(); renderPanel(); return;
    }
    const preset = t.closest('[data-preset]');
    if (preset) {
      const p = PRESETS[Number(preset.dataset.preset)];
      state.bg = { ...state.bg, type: 'gradient', color: p[0], color2: p[1], angle: p[2] };
      redraw(); schedulePersist(); renderPanel(); return;
    }
    const up = t.closest('[data-upload]');
    if (up) { uploadTarget = up.dataset.upload; fileInput.value = ''; fileInput.click(); return; }
    const clr = t.closest('[data-clearimg]');
    if (clr) {
      if (clr.dataset.clearimg === 'bgimage') state.bg.image = '';
      else { const b = getBlock(selectedId); if (b) b.src = ''; }
      redraw(); schedulePersist(); renderPanel();
    }
  });

  /* ---------- อัปโหลดรูป (ย่อขนาดก่อนเก็บ) ---------- */
  function fileToDataUrl(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onerror = reject;
      r.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const s = Math.min(1, maxDim / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * s));
          c.height = Math.max(1, Math.round(img.height * s));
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
      if (uploadTarget === 'bgimage') {
        state.bg.image = await fileToDataUrl(file, 1400, 0.8);
      } else {
        const b = getBlock(selectedId);
        if (b) b.src = await fileToDataUrl(file, 1000, 0.8);
      }
      redraw(); schedulePersist(); renderPanel();
    } catch (_) {
      toast('เปิดรูปนี้ไม่ได้ ลองรูปอื่น');
    }
  });

  /* ---------- เริ่มต้น ---------- */
  redraw();
  renderTabs();
  renderPanel();
  setStatus('✓');
});
