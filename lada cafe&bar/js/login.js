document.addEventListener('DOMContentLoaded', () => {
  if (StoreDB.currentStoreId() && StoreDB.getStore()) {
    window.location.replace('dashboard.html');
    return;
  }
  let mode = 'login';
  const $ = (id) => document.getElementById(id);
  const err = $('login-error');

  function setMode(m) {
    mode = m;
    $('tab-login').classList.toggle('active', m === 'login');
    $('tab-register').classList.toggle('active', m === 'register');
    $('row-name').style.display = m === 'register' ? '' : 'none';
    $('btn-submit').textContent = m === 'login' ? 'เข้าสู่ระบบ' : 'สร้างร้านและเข้าสู่ระบบ';
    err.textContent = '';
  }
  $('tab-login').addEventListener('click', () => setMode('login'));
  $('tab-register').addEventListener('click', () => setMode('register'));

  function submit() {
    const id = $('inp-store-id').value;
    const pw = $('inp-password').value;
    const res = mode === 'login'
      ? StoreDB.login(id, pw)
      : StoreDB.registerStore({ id, name: $('inp-store-name').value, password: pw });
    if (!res.ok) { err.textContent = res.error; return; }
    window.location.href = 'dashboard.html';
  }
  $('btn-submit').addEventListener('click', submit);
  ['inp-store-id', 'inp-store-name', 'inp-password'].forEach(i =>
    $(i).addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); }));
});
