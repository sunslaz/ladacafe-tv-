document.addEventListener('DOMContentLoaded', () => {
  if (StoreDB.currentStoreId() && StoreDB.getStore()) {
    window.location.replace('dashboard.html');
    return;
  }
  let mode = 'login';
  let busy = false;
  const $ = (id) => document.getElementById(id);
  const err = $('login-error');
  const btn = $('btn-submit');

  function label() { return mode === 'login' ? 'เข้าสู่ระบบ' : 'สร้างร้านและเข้าสู่ระบบ'; }

  function setMode(m) {
    mode = m;
    $('tab-login').classList.toggle('active', m === 'login');
    $('tab-register').classList.toggle('active', m === 'register');
    $('row-name').style.display = m === 'register' ? '' : 'none';
    btn.textContent = label();
    err.textContent = '';
  }
  $('tab-login').addEventListener('click', () => setMode('login'));
  $('tab-register').addEventListener('click', () => setMode('register'));

  async function submit() {
    if (busy) return;
    busy = true;
    btn.disabled = true;
    btn.textContent = 'กำลังดำเนินการ...';
    err.textContent = '';
    const id = $('inp-store-id').value;
    const pw = $('inp-password').value;
    let res;
    try {
      res = mode === 'login'
        ? await StoreDB.login(id, pw)
        : await StoreDB.registerStore({ id, name: $('inp-store-name').value, password: pw });
    } catch (e) {
      res = { ok: false, error: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง' };
    }
    busy = false;
    btn.disabled = false;
    btn.textContent = label();
    if (!res.ok) { err.textContent = res.error; return; }
    window.location.href = 'dashboard.html';
  }
  btn.addEventListener('click', submit);
  ['inp-store-id', 'inp-store-name', 'inp-password'].forEach(i =>
    $(i).addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); }));
});
