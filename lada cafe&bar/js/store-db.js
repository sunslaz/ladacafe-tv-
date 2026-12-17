/* =====================================================================
   store-db.js — ชั้นข้อมูลกลางของระบบหลายร้าน (Multi-store)
   ---------------------------------------------------------------------
   ทุกหน้าในระบบเรียกข้อมูลผ่าน window.StoreDB เท่านั้น
   ตอนนี้เก็บใน localStorage แยกตามรหัสร้าน (ladasys:{storeId}:...)
   เมื่อจะต่อ Firebase ให้แก้เฉพาะไฟล์นี้ไฟล์เดียว:
     - login/logout/registerStore  -> Firebase Auth
     - getXxx / saveXxx             -> Firestore  (stores/{storeId}/...)
     - subscribe                   -> onSnapshot
     - รูป/วิดีโอ                    -> Firebase Storage
   ===================================================================== */
(function () {
  const NS = 'ladasys';
  const K_STORES = `${NS}:stores`;
  const K_SESSION = `${NS}:session`;

  /* ---------- helpers ---------- */
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }
  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
  function remove(key) {
    localStorage.removeItem(key);
  }

  let storeOverride = null; // ใช้ในหน้า TV ที่ไม่ล็อกอิน (ระบุร้านจาก URL)

  function currentStoreId() {
    if (storeOverride) return storeOverride;
    const s = read(K_SESSION, null);
    return s && s.storeId ? s.storeId : null;
  }
  function k(name, storeId) {
    return `${NS}:${storeId || currentStoreId()}:${name}`;
  }

  /* ---------- ข้อมูลตั้งต้น (ร้านตัวอย่าง) ---------- */
  const LADA_VIDEOS = [
    { id: 'v1', title: 'วิดีโอแนะนำร้าน', duration: 'ค่าเริ่มต้น', legacy: true },
    { id: 'v2', title: 'คลิปชงกาแฟสดยามเช้า', duration: '0:15', legacy: true },
    { id: 'v3', title: 'คลิปเค้กและเบเกอรี่อบใหม่', duration: '0:20', legacy: true },
    { id: 'v4', title: 'คลิปโปรโมชันเครื่องดื่มคู่ขนม', duration: '0:12', legacy: true }
  ];
  const LADA_SCREENS = [
    { id: '1', name: 'จอที่ 1 • หน้าร้าน (Counter)', ratio: '16:9', templateId: 'lada-cafe' },
    { id: '2', name: 'จอที่ 2 • เมนูหลัก (Menu Board)', ratio: '16:9', templateId: 'lada-cafe' }
  ];

  function seedIfNeeded() {
    if (read(K_STORES, null)) return;
    const now = Date.now();
    write(K_STORES, {
      lada: {
        id: 'lada', name: "LaDaCafe' Bar", password: '1234',
        brandMain: 'LaDa', brandSub: 'Café Bar', logo: '', createdAt: now
      },
      demo: {
        id: 'demo', name: 'ร้านตัวอย่าง (Demo)', password: '1234',
        brandMain: 'Demo', brandSub: 'Coffee', logo: '', createdAt: now
      }
    });

    // ร้าน lada: ย้ายข้อมูลเก่าจากเวอร์ชันร้านเดียว (ถ้ามี) + ตั้งค่าจอ/วิดีโอเริ่มต้น
    write(k('screens', 'lada'), LADA_SCREENS);
    write(k('videos', 'lada'), LADA_VIDEOS);
    const oldProducts = read('lada_all_products', null);
    if (Array.isArray(oldProducts) && oldProducts.length) write(k('products', 'lada'), oldProducts);
    LADA_SCREENS.forEach(sc => {
      const oldState = read(`lada_tpl1_state_${sc.id}`, null);
      if (oldState) write(k(`screen:${sc.id}:state`, 'lada'), oldState);
    });
  }
  seedIfNeeded();

  /* ---------- ร้านและการล็อกอิน ---------- */
  function getStores() { return read(K_STORES, {}); }
  function getStore(id) { return getStores()[id || currentStoreId()] || null; }

  function normalizeId(raw) {
    return String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  }

  function login(storeId, password) {
    const id = normalizeId(storeId);
    const store = getStores()[id];
    if (!store || store.password !== String(password)) {
      return { ok: false, error: 'รหัสร้านหรือรหัสผ่านไม่ถูกต้อง' };
    }
    write(K_SESSION, { storeId: id, at: Date.now() });
    return { ok: true, store };
  }

  function registerStore({ id, name, password }) {
    const sid = normalizeId(id);
    const storeName = String(name || '').trim();
    if (sid.length < 3) return { ok: false, error: 'รหัสร้านต้องมี 3 ตัวอักษรขึ้นไป (a-z, 0-9, - , _)' };
    if (!storeName) return { ok: false, error: 'กรุณากรอกชื่อร้าน' };
    if (String(password || '').length < 4) return { ok: false, error: 'รหัสผ่านต้องมีอย่างน้อย 4 ตัว' };
    const stores = getStores();
    if (stores[sid]) return { ok: false, error: 'รหัสร้านนี้ถูกใช้แล้ว' };
    stores[sid] = {
      id: sid, name: storeName, password: String(password),
      brandMain: storeName.slice(0, 12), brandSub: '', logo: '', createdAt: Date.now()
    };
    write(K_STORES, stores);
    write(k('screens', sid), []);
    write(k('videos', sid), []);
    write(K_SESSION, { storeId: sid, at: Date.now() });
    return { ok: true, store: stores[sid] };
  }

  function logout() { remove(K_SESSION); }

  // ใช้ในทุกหน้าหลังบ้าน: ถ้ายังไม่ล็อกอินให้เด้งไปหน้า login
  function requireLogin() {
    const id = currentStoreId();
    if (id && getStores()[id]) return true;
    window.location.replace('login.html');
    return false;
  }

  function updateStore(patch) {
    const stores = getStores();
    const id = currentStoreId();
    if (!id || !stores[id]) return null;
    const safe = { ...patch };
    delete safe.id;
    stores[id] = { ...stores[id], ...safe };
    write(K_STORES, stores);
    return stores[id];
  }

  // หน้า TV ไม่ต้องล็อกอิน แต่ต้องรู้ว่าเป็นร้านไหนจาก ?store=
  function useStore(id) { storeOverride = normalizeId(id) || null; }

  /* ---------- จอแสดงผล ---------- */
  function getScreens() { return read(k('screens'), []); }
  function saveScreens(list) { write(k('screens'), list); }
  function getScreen(id) { return getScreens().find(s => String(s.id) === String(id)) || null; }

  function addScreen({ name, ratio }) {
    const list = getScreens();
    const maxId = list.reduce((m, s) => Math.max(m, parseInt(s.id, 10) || 0), 0);
    const screen = {
      id: String(maxId + 1),
      name: String(name || '').trim() || `จอที่ ${maxId + 1}`,
      ratio: ratio === '21:9' ? '21:9' : '16:9',
      templateId: ''
    };
    list.push(screen);
    saveScreens(list);
    return screen;
  }
  function updateScreen(id, patch) {
    const list = getScreens();
    const i = list.findIndex(s => String(s.id) === String(id));
    if (i < 0) return null;
    const safe = { ...patch };
    delete safe.id;
    list[i] = { ...list[i], ...safe };
    saveScreens(list);
    return list[i];
  }
  function removeScreen(id) {
    saveScreens(getScreens().filter(s => String(s.id) !== String(id)));
    remove(k(`screen:${id}:state`));
    remove(k(`screen:${id}:published`));
  }

  // จอที่กำลังแก้ไข (จำเฉพาะแท็บนี้)
  function setSelectedScreen(id) { sessionStorage.setItem(`${NS}:selectedScreen`, String(id)); }
  function getSelectedScreenId() {
    const fromUrl = new URLSearchParams(window.location.search).get('screen');
    return fromUrl || sessionStorage.getItem(`${NS}:selectedScreen`) || (getScreens()[0] || {}).id || '';
  }

  /* ---------- เมนูสินค้า ---------- */
  function getProducts() {
    const list = read(k('products'), null);
    return Array.isArray(list) ? list : null;
  }
  function saveProducts(list) { write(k('products'), list); }

  // เมนูตัวอย่างสำหรับร้านที่ยังไม่เคยเปิดหน้าจัดการเมนู (ชุดเดียวกับ menu.js)
  function defaultProducts() {
    const d = (id, icon, name, price, type) => ({ id, icon, name, price, type });
    return [
      d('d1','cup','ลาเต้เย็น','75.-','drink'), d('d2','coffee','อเมริกาโน่','65.-','drink'),
      d('d3','cup','คาปูชิโน่','75.-','drink'), d('d4','matcha','มัทฉะลาเต้','85.-','drink'),
      d('d5','cup','ชาไทย','65.-','drink'), d('d6','coffee','โกโก้','70.-','drink'),
      d('d7','matcha','ชาเขียว','65.-','drink'), d('d8','citrus','เลมอนโซดา','65.-','drink'),
      d('d9','citrus','ยูซุโซดา','70.-','drink'), d('d10','citrus','สตรอว์เบอร์รี่โซดา','70.-','drink'),
      d('d11','cup','คาราเมลมัคคิอาโต','85.-','drink'), d('d12','cup','นมชมพูสตรอว์เบอร์รี่','75.-','drink'),
      d('d13','matcha','มัทฉะครีม','95.-','drink'), d('b1','cake','เค้กช็อกโกแลต','95.-','bakery'),
      d('b2','cake','ชีสเค้ก','100.-','bakery'), d('b3','croissant','ครัวซองต์','80.-','bakery'),
      d('b4','cake','บราวนี่','75.-','bakery'), d('o1','water','น้ำเปล่า','15.-','other'),
      d('o2','water','โซดา','20.-','other'), d('o3','cake','วิปครีม','15.-','other')
    ];
  }
  function ensureProducts() {
    let list = getProducts();
    if (!Array.isArray(list) || !list.length) { list = defaultProducts(); saveProducts(list); }
    return list;
  }

  /* ---------- คลังวิดีโอ ---------- */
  function getVideos() { return read(k('videos'), []); }
  function saveVideos(list) { write(k('videos'), list); }

  /* ---------- สถานะเนื้อหาของแต่ละจอ ---------- */
  function getScreenState(screenId) { return read(k(`screen:${screenId}:state`), null); }
  function saveScreenState(screenId, state) { write(k(`screen:${screenId}:state`), state); }
  function clearScreenState(screenId) { remove(k(`screen:${screenId}:state`)); }
  function publish(screenId) { write(k(`screen:${screenId}:published`), Date.now()); }

  // ฟังการเปลี่ยนแปลงของจอ (ตอนนี้ใช้ storage event => Firebase จะเป็น onSnapshot)
  function subscribe(screenId, callback) {
    const watch = [k(`screen:${screenId}:state`), k(`screen:${screenId}:published`), k('screens'), k('videos'), k('products'), K_STORES];
    const handler = (e) => { if (watch.includes(e.key)) callback(); };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }

  /* ---------- ลิงก์ TV / แบรนด์ ---------- */
  function tvUrl(screenId, ratio) {
    const u = new URL('tv-display.html', window.location.href);
    u.search = '';
    u.searchParams.set('store', currentStoreId());
    u.searchParams.set('screen', screenId);
    if (ratio) u.searchParams.set('ratio', ratio);
    return u.toString();
  }

  // ใส่ชื่อ/โลโก้ร้านลงในกรอบแบรนด์ (ถ้ามีโลโก้รูป จะใช้รูปแทนข้อความ)
  function applyBrand(containerEl, titleSel, subSel) {
    const store = getStore();
    if (!containerEl || !store) return;
    if (store.logo) {
      containerEl.innerHTML = `<img src="${store.logo}" alt="${store.name}" style="max-width:100%;max-height:100%;object-fit:contain;display:block;margin:0 auto;">`;
      return;
    }
    const t = containerEl.querySelector(titleSel);
    const s = containerEl.querySelector(subSel);
    if (t) t.textContent = store.brandMain || store.name;
    if (s) {
      s.textContent = store.brandSub || '';
      s.style.display = store.brandSub ? '' : 'none';
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  window.StoreDB = {
    currentStoreId, getStores, getStore, login, registerStore, logout, requireLogin, updateStore, useStore,
    getScreens, saveScreens, getScreen, addScreen, updateScreen, removeScreen, setSelectedScreen, getSelectedScreenId,
    getProducts, saveProducts, ensureProducts, getVideos, saveVideos,
    getScreenState, saveScreenState, clearScreenState, publish, subscribe,
    tvUrl, applyBrand, escapeHtml
  };
})();
