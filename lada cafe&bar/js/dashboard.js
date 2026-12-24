document.addEventListener('DOMContentLoaded', () => {
  if (!StoreDB.currentStoreId()) return;
  const esc = StoreDB.escapeHtml;
  const store = StoreDB.getStore();
  const grid = document.getElementById('screens-grid');
  const modal = document.getElementById('screen-modal');
  const inpName = document.getElementById('inp-screen-name');
  const inpRatio = document.getElementById('inp-screen-ratio');
  const toastEl = document.getElementById('toast');
  let editingId = null;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  const TPL_NAMES = { 'lada-cafe': 'Classic Split Menu', 'free-canvas': 'แคนวาสอิสระ', 'tpl-splitmenu': 'Split Menu (วิดีโอ + เมนู)', 'tpl-sakura': 'Sakura Pastel', 'tpl-boba': 'Boba Pop', 'tpl-bistro': 'Green Bistro', 'tpl-happyhour': 'Happy Hour Countdown', 'tpl-grandopen': 'Grand Opening', 'tpl-vintage': 'Vintage Paper', 'tpl-videofull': 'Video Full + Ticker', 'tpl-nightmarket': 'Street Food Night', 'pr-noir': 'Noir Espresso', 'pr-ivory': 'Ivory Marble', 'pr-grid': 'Signature Grid', 'pr-bistro': 'Green Bistro', 'pr-sunrise': 'Sunrise Brunch', 'pr-burger': 'Burger & Co.', 'pr-matcha': 'Matcha Atelier', 'pr-thai': 'Thai Kitchen', 'pr-boba': 'Boba Bar', 'pr-craft': 'Craft Board', 'pr-rose': 'Pâtisserie Rose', 'pr-split': 'Photo & Menu Split', 'rf-boba': 'Boba Promo', 'rf-coffee': 'Coffee Cream Menu', 'rf-kfc': 'Lightbox 3 Panels', 'rf-burger': 'Chalk Burger Board', 'rf-combo': 'Make it a Combo', 'rf-orange': 'Photo Grid', 'rf-craft': 'Craft Wall Board', 'rf-bake': 'Bakery Showcase', 'cf-coffeebar': 'Coffee Bar Board', 'cf-mccafe': 'Café Panel + Value', 'cf-bucket': 'Red Combo Bucket', 'cf-chalk': 'Chalkboard Menu', 'cf-bakery': 'Bakery Marble', 'cf-combo': 'Fast Combo Board', 'cf-thai': 'Thai Kitchen Night', 'cf-matcha': 'Matcha Brunch', 'coffee-menu': 'Coffee Menu', 'dessert-menu': 'DESSERT MENU', 'tpl-promo': 'โปรโมชันบิลบอร์ด', 'tpl-welcome': 'ต้อนรับ + นาฬิกา', 'tpl-menuboard': 'เมนูบอร์ดแบบบรรทัด', 'tpl-menuvideo': 'เมนู + วิดีโอ', 'tpl-chalk': 'Chalkboard Classic', 'tpl-matcha': 'Matcha Green', 'tpl-brunch': 'Brunch & Bakery', 'tpl-summer': 'Cool Summer Drinks', 'tpl-night': 'Night Bar Neon', 'tpl-minimal': 'Minimal White', 'tpl-retro': 'Retro Diner' };
  const tplName = (id) => TPL_NAMES[id] || id;
  const ratioCss = (r) => String(r || '16:9').replace(':', ' / ');

  // จอที่มีเนื้อหาแบบแคนวาส -> แสดงตัวอย่างจริงย่อส่วน
  function hasLive(screen) {
    const st = StoreDB.getScreenState(screen.id);
    return !!(window.CanvasRender && st && st.kind === 'free-canvas');
  }

  function previewHtml(screen) {
    if (!screen.templateId) {
      return '<div class="tv-screen-preview theme-empty"><span>ยังไม่ได้เลือกเทมเพลต</span></div>';
    }
    if (hasLive(screen)) {
      return `<div class="tv-screen-preview" style="aspect-ratio:${ratioCss(screen.ratio)}"><div class="tv-cv cv-noanim" data-live="${esc(screen.id)}"></div></div>`;
    }
    return `
      <div class="tv-screen-preview theme-promo" style="aspect-ratio:${ratioCss(screen.ratio)}">
        <div class="mock-promo-left"><div class="mock-cup"></div></div>
        <div class="mock-promo-right">
          <span class="mock-brand">${esc(store.name)}</span>
          <strong>เมนูและวิดีโอ</strong>
          <small>${esc(tplName(screen.templateId))}</small>
        </div>
      </div>`;
  }

  function renderLive() {
    if (!window.CanvasRender) return;
    const ctxBase = { store, products: StoreDB.getProducts() || [], videos: StoreDB.getVideos(), live: false };
    grid.querySelectorAll('[data-live]').forEach((root) => {
      const id = root.getAttribute('data-live');
      const sc = StoreDB.getScreen(id);
      const st = StoreDB.getScreenState(id);
      if (!sc || !st) return;
      const [rw, rh] = String(sc.ratio || '16:9').split(':').map(Number);
      try {
        CanvasRender.watchSize(root);
        CanvasRender.render(root, st, { ...ctxBase, ar: (rw && rh) ? rw / rh : 16 / 9 });
        (root._timers || []).forEach((x) => { clearInterval(x); clearTimeout(x); });
      } catch (_) { root.textContent = ''; }
    });
  }

  function render() {
    const screens = StoreDB.getScreens();
    document.getElementById('dash-subtitle').textContent =
      screens.length ? `ร้านของคุณมี ${screens.length} จอ • คลิกการ์ดเพื่อเลือกเทมเพลตและแก้ไขเนื้อหา`
                     : 'ยังไม่มีจอ กด “เพิ่มจอ” เพื่อเริ่มสร้างจอแรกของร้าน';

    const cards = screens.map(sc => `
      <div class="screen-card" data-screen-id="${esc(sc.id)}">
        <div class="screen-card-top">
          <span class="screen-badge">${esc(sc.name)}</span>
          <span class="screen-ratio">${esc(sc.ratio)} แนวนอน</span>
        </div>
        <div class="tv-bezel">${previewHtml(sc)}<div class="tv-stand"></div></div>
        <div class="screen-meta"><span class="dot${sc.templateId ? '' : ' off'}"></span>${sc.templateId ? `<b>${esc(tplName(sc.templateId))}</b>` : 'ยังไม่ได้เลือกเทมเพลต'}</div>
        <div class="screen-card-bottom">
          <div class="card-tools">
            <button class="card-icon-btn" data-act="rename" title="เปลี่ยนชื่อ/สัดส่วน" type="button">✎</button>
            <button class="card-icon-btn" data-act="open" title="เปิดหน้าทีวี" type="button">▶</button>
            <button class="card-icon-btn" data-act="copy" title="คัดลอกลิงก์ทีวี" type="button">⧉</button>
            <button class="card-icon-btn danger" data-act="delete" title="ลบจอ" type="button"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-.14em"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>
          </div>
          <button class="btn-edit-screen" data-act="edit" type="button">
            <span>แก้ไขจอ</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>
      </div>`).join('');

    grid.innerHTML = cards + `
      <div class="screen-card add-screen-card" id="card-add" role="button">
        <div class="add-plus">+</div>
        <div>เพิ่มจอใหม่</div>
      </div>`;
    renderLive();
  }

  function openModal(screen) {
    editingId = screen ? screen.id : null;
    document.getElementById('screen-modal-title').textContent = screen ? 'แก้ไขจอ' : 'เพิ่มจอใหม่';
    inpName.value = screen ? screen.name : '';
    inpRatio.value = screen ? screen.ratio : '16:9';
    modal.classList.add('open');
    setTimeout(() => inpName.focus(), 50);
  }
  function closeModal() { modal.classList.remove('open'); }

  document.getElementById('btn-add-screen').addEventListener('click', () => openModal(null));
  document.getElementById('btn-screen-cancel').addEventListener('click', closeModal);
  document.getElementById('btn-screen-save').addEventListener('click', () => {
    if (editingId) {
      StoreDB.updateScreen(editingId, { name: inpName.value.trim() || 'จอไม่มีชื่อ', ratio: inpRatio.value });
    } else {
      const ns = StoreDB.addScreen({ name: inpName.value, ratio: inpRatio.value });
      // จอใหม่ -> ไปเลือกเทมเพลตก่อนเสมอ
      if (ns && ns.id) { closeModal(); StoreDB.setSelectedScreen(ns.id); window.location.href = `template-select.html?screen=${encodeURIComponent(ns.id)}`; return; }
    }
    closeModal();
    render();
  });
  inpName.addEventListener('keydown', (e) => { if (e.key === 'Enter') document.getElementById('btn-screen-save').click(); });

  grid.addEventListener('click', async (e) => {
    if (e.target.closest('#card-add')) { openModal(null); return; }
    const card = e.target.closest('.screen-card[data-screen-id]');
    if (!card) return;
    const id = card.getAttribute('data-screen-id');
    const screen = StoreDB.getScreen(id);
    const btn = e.target.closest('[data-act]');
    const act = btn ? btn.getAttribute('data-act') : 'edit';

    if (act === 'rename') { openModal(screen); return; }
    if (act === 'open') { window.open(StoreDB.tvUrl(id, screen.ratio), '_blank'); return; }
    if (act === 'copy') {
      const url = StoreDB.tvUrl(id, screen.ratio);
      try { await navigator.clipboard.writeText(url); toast('คัดลอกลิงก์ทีวีแล้ว'); }
      catch (_) { window.prompt('คัดลอกลิงก์นี้ไปเปิดบนทีวี', url); }
      return;
    }
    if (act === 'delete') {
      if (confirm(`ลบ "${screen.name}" ?\nเนื้อหาที่ตั้งค่าไว้ในจอนี้จะหายทั้งหมด`)) {
        StoreDB.removeScreen(id);
        render();
      }
      return;
    }
    StoreDB.setSelectedScreen(id);
    // จอที่เคยเลือกเทมเพลตแล้ว -> เข้าหน้าแก้ไขต่อทันที / ยังไม่เคยเลือก -> ไปเลือกเทมเพลต
    if (screen.templateId) window.location.href = `canvas-editor.html?screen=${encodeURIComponent(id)}&tpl=${encodeURIComponent(screen.templateId)}`;
    else window.location.href = `template-select.html?screen=${encodeURIComponent(id)}`;
  });

  render();
});
