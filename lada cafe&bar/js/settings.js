document.addEventListener('DOMContentLoaded', () => {
  if (!StoreDB.currentStoreId()) return;
  const esc = StoreDB.escapeHtml;
  const store = StoreDB.getStore();
  const $ = (id) => document.getElementById(id);
  let logoData = store.logo || '';

  $('inp-store-code').value = store.id;
  $('inp-store-name').value = store.name;
  $('inp-brand-main').value = store.brandMain || '';
  $('inp-brand-sub').value = store.brandSub || '';

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 1800);
  }
  function renderLogo() {
    $('logo-preview').innerHTML = logoData
      ? `<img src="${logoData}" alt="logo" style="max-height:70px;max-width:200px;border-radius:8px;border:1px solid rgba(182,125,50,.3);background:#fff;padding:4px;">`
      : '<span class="ui-hint">ยังไม่มีโลโก้</span>';
  }

  // ย่อรูปให้เล็กก่อนเก็บ (ต่อ Firebase Storage แล้วจะอัปโหลดไฟล์จริงแทน)
  $('inp-logo').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        logoData = c.toDataURL('image/png');
        renderLogo();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
  $('btn-remove-logo').addEventListener('click', () => { logoData = ''; $('inp-logo').value = ''; renderLogo(); });

  $('btn-save-settings').addEventListener('click', async () => {
    const name = $('inp-store-name').value.trim();
    if (!name) { $('set-error').textContent = 'กรุณากรอกชื่อร้าน'; return; }
    $('set-error').textContent = '';
    try {
      StoreDB.updateStore({
        name,
        brandMain: $('inp-brand-main').value.trim(),
        brandSub: $('inp-brand-sub').value.trim(),
        logo: logoData
      });
      toast('กำลังบันทึก...');
      const ok = await StoreDB.flush();
      if (!ok) throw new Error('flush');
    } catch (_) {
      $('set-error').textContent = 'บันทึกไม่สำเร็จ (ตรวจสอบอินเทอร์เน็ตหรือขนาดรูป)';
      return;
    }
    toast('บันทึกแล้ว');
    setTimeout(() => window.location.reload(), 600);
  });

  function renderLinks() {
    const screens = StoreDB.getScreens();
    $('tv-links').innerHTML = screens.length ? screens.map(sc => `
      <div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px dashed rgba(182,125,50,.3);">
        <div style="flex:1;min-width:0;">
          <div style="font-size:12.5px;font-weight:600;">${esc(sc.name)}</div>
          <div class="ui-hint" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(StoreDB.tvUrl(sc.id, sc.ratio))}</div>
        </div>
        <button class="ui-btn ui-btn-ghost ui-btn-sm" data-copy="${esc(sc.id)}" type="button">คัดลอก</button>
        <button class="ui-btn ui-btn-primary ui-btn-sm" data-open="${esc(sc.id)}" type="button">เปิด</button>
      </div>`).join('') : '<p class="ui-hint">ยังไม่มีจอ ไปเพิ่มจอที่หน้าหลักก่อนครับ</p>';
  }
  $('tv-links').addEventListener('click', async (e) => {
    const c = e.target.closest('[data-copy]');
    const o = e.target.closest('[data-open]');
    const id = (c || o) && (c || o).getAttribute(c ? 'data-copy' : 'data-open');
    if (!id) return;
    const sc = StoreDB.getScreen(id);
    const url = StoreDB.tvUrl(id, sc.ratio);
    if (o) { window.open(url, '_blank'); return; }
    try { await navigator.clipboard.writeText(url); toast('คัดลอกลิงก์แล้ว'); }
    catch (_) { window.prompt('คัดลอกลิงก์นี้', url); }
  });

  renderLogo();
  renderLinks();
});
