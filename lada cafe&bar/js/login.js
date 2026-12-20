document.addEventListener('DOMContentLoaded', () => {
  if (StoreDB.currentStoreId() && StoreDB.getStore()) {
    window.location.replace('dashboard.html');
    return;
  }
  const $ = (id) => document.getElementById(id);
  const esc = (t) => StoreDB.escapeHtml(t);

  /* ---------------- เข้าสู่ระบบของร้าน ---------------- */
  const err = $('login-error');
  const btn = $('btn-submit');
  let busy = false;

  async function submit() {
    if (busy) return;
    busy = true;
    btn.disabled = true;
    btn.textContent = 'กำลังดำเนินการ...';
    err.textContent = '';
    let res;
    try {
      res = await StoreDB.login($('inp-store-id').value, $('inp-password').value);
    } catch (e) {
      res = { ok: false, error: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง' };
    }
    busy = false;
    btn.disabled = false;
    btn.textContent = 'เข้าสู่ระบบ';
    if (!res.ok) { err.textContent = res.error; return; }
    window.location.href = 'dashboard.html';
  }
  btn.addEventListener('click', submit);
  ['inp-store-id', 'inp-password'].forEach(i =>
    $(i).addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); }));

  /* ---------------- ป๊อปอัปผู้ดูแลระบบ (Master Key) ---------------- */
  const modal = $('master-modal');
  const stepKey = $('master-step-key');
  const stepPanel = $('master-step-panel');
  const keyErr = $('master-key-error');
  const addErr = $('master-add-error');
  const addOk = $('master-add-ok');
  const listEl = $('master-store-list');

  function showKeyStep() {
    stepKey.style.display = '';
    stepPanel.style.display = 'none';
    $('inp-master-key').value = '';
    keyErr.textContent = '';
    setTimeout(() => $('inp-master-key').focus(), 50);
  }
  function openModal() {
    modal.classList.add('open');
    showKeyStep();
  }
  async function closeModal() {
    modal.classList.remove('open');
    $('inp-new-pass').value = '';
    if (StoreDB.isMaster()) { try { await StoreDB.masterLogout(); } catch (_) {} }
  }

  let keyBusy = false;
  async function enterMaster() {
    if (keyBusy) return;
    keyBusy = true;
    const b = $('btn-master-enter');
    b.disabled = true;
    keyErr.textContent = '';
    let res;
    try { res = await StoreDB.masterLogin($('inp-master-key').value); }
    catch (e) { res = { ok: false, error: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง' }; }
    keyBusy = false;
    b.disabled = false;
    if (!res.ok) { keyErr.textContent = res.error; return; }
    $('inp-master-key').value = '';
    stepKey.style.display = 'none';
    stepPanel.style.display = '';
    addErr.textContent = '';
    addOk.textContent = '';
    refreshList();
  }

  async function refreshList() {
    listEl.innerHTML = '<div class="ui-hint">กำลังโหลด...</div>';
    try {
      const stores = await StoreDB.masterListStores();
      $('master-count').textContent = '(' + stores.length + ')';
      if (!stores.length) {
        listEl.innerHTML = '<div class="ui-hint">ยังไม่มีร้าน เพิ่มร้านแรกได้ที่ฝั่งขวา</div>';
        return;
      }
      listEl.innerHTML = stores.map(s =>
        `<div class="master-row"><div class="master-row-info"><b>${esc(s.name)}</b><span>รหัส: ${esc(s.id)}</span></div>` +
        `<button type="button" class="ui-btn ui-btn-danger ui-btn-sm" data-del="${esc(s.id)}" data-name="${esc(s.name)}">ลบ</button></div>`
      ).join('');
    } catch (e) {
      listEl.innerHTML = '<div class="ui-error">โหลดรายการร้านไม่สำเร็จ (ตรวจสอบ Firestore Rules)</div>';
    }
  }

  listEl.addEventListener('click', async (e) => {
    const del = e.target.closest('[data-del]');
    if (!del || del.disabled) return;
    const id = del.getAttribute('data-del');
    const name = del.getAttribute('data-name') || id;
    if (!window.confirm(`ลบร้าน "${name}" (${id}) ?\nเมนู จอ วิดีโอ และรูปทั้งหมดของร้านนี้จะหายถาวร และร้านจะล็อกอินไม่ได้อีก`)) return;
    del.disabled = true;
    del.textContent = 'กำลังลบ...';
    addErr.textContent = '';
    addOk.textContent = '';
    const res = await StoreDB.masterDeleteStore(id);
    if (!res.ok) addErr.textContent = res.error;
    else addOk.textContent = `ลบร้าน ${id} แล้ว`;
    refreshList();
  });

  let addBusy = false;
  async function addStore() {
    if (addBusy) return;
    addBusy = true;
    const b = $('btn-add-store');
    b.disabled = true;
    b.textContent = 'กำลังเพิ่มร้าน...';
    addErr.textContent = '';
    addOk.textContent = '';
    const id = $('inp-new-id').value;
    let res;
    try {
      res = await StoreDB.masterCreateStore({ id, name: $('inp-new-name').value, password: $('inp-new-pass').value });
    } catch (e) { res = { ok: false, error: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง' }; }
    addBusy = false;
    b.disabled = false;
    b.textContent = 'เพิ่มร้าน';
    if (!res.ok) { addErr.textContent = res.error; return; }
    addOk.textContent = `เพิ่มร้านแล้ว: ${id.trim().toLowerCase()} (ส่งรหัสร้านและรหัสผ่านให้เจ้าของร้าน)`;
    $('inp-new-id').value = '';
    $('inp-new-name').value = '';
    $('inp-new-pass').value = '';
    refreshList();
  }

  $('btn-master-open').addEventListener('click', openModal);
  $('btn-master-cancel').addEventListener('click', closeModal);
  $('btn-master-close').addEventListener('click', closeModal);
  $('btn-master-enter').addEventListener('click', enterMaster);
  $('btn-add-store').addEventListener('click', addStore);
  $('inp-master-key').addEventListener('keydown', (e) => { if (e.key === 'Enter') enterMaster(); });
  ['inp-new-id', 'inp-new-name', 'inp-new-pass'].forEach(i =>
    $(i).addEventListener('keydown', (e) => { if (e.key === 'Enter') addStore(); }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });
});
