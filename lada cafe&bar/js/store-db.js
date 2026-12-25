/* =====================================================================
   store-db.js — ชั้นข้อมูลกลางของระบบหลายร้าน (เวอร์ชันเชื่อม Firebase)
   ---------------------------------------------------------------------
   ทุกหน้าเรียกข้อมูลผ่าน window.StoreDB เหมือนเดิม (ฟังก์ชันอ่านข้อมูลยังเป็นแบบ sync)
   ภายในไฟล์นี้:
     - ล็อกอิน/สมัครร้าน   -> Firebase Authentication (อีเมล+รหัสผ่าน)
     - ข้อมูลร้าน/จอ/เมนู/วิดีโอ -> Cloud Firestore  (stores/{storeId}/...)
     - อัปเดตสดบนจอ TV      -> onSnapshot
     - รูปใหญ่และวิดีโอ        -> Firebase Storage
   ก่อนหน้าสคริปต์ของแต่ละหน้าจะทำงาน ไฟล์นี้จะโหลดข้อมูลของร้านจาก Firebase ให้เสร็จก่อน
   ===================================================================== */
(function () {
  'use strict';

  /* ============ 1) วางค่า firebaseConfig ของคุณตรงนี้ ============
     Firebase Console > Project settings > Your apps > (เว็บ </>) > firebaseConfig */
  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyAqbd3n9Zh5dQCQ2up4dj-pPefJpV7df8Y',
    authDomain: 'tv-display-1d20f.firebaseapp.com',
    projectId: 'tv-display-1d20f',
    storageBucket: 'tv-display-1d20f.firebasestorage.app',
    messagingSenderId: '577724074127',
    appId: '1:577724074127:web:e18a4531cf7535b3e4c8fa'
  };
  /* ============================================================= */

  const FB_VER = '10.14.1';
  const SDK = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
  const NS = 'ladasys';
  // Firebase Auth ต้องใช้อีเมล: เราแปลง "รหัสร้าน" เป็นอีเมลภายใน เช่น lada@store.ladasys.app
  const EMAIL_DOMAIN = 'store.ladasys.app';
  const MASTER_ID = 'master';     // บัญชีผู้ดูแล = master@store.ladasys.app (สร้างเองใน Firebase Console)
  const RESERVED_IDS = ['master', 'admin'];
  const OFFLOAD_MIN = 12000;     // สตริงรูป data: ที่ยาวเกินนี้จะถูกอัปโหลดไป Storage
  const MAX_DOC_BYTES = 950000;  // Firestore จำกัด 1 MiB ต่อเอกสาร

  /* ---------- ตัวแปรสถานะ ---------- */
  let fb = null;                 // { app, auth, db, storage, A, F, S }
  let user = null;
  let sessionStoreId = null;
  let storeOverride = null;      // หน้า TV ระบุร้านจาก ?store=
  let storeDoc = null;           // ข้อมูลร้าน (ชื่อ/แบรนด์/โลโก้)
  const cache = {};              // key -> JSON string
  const dirty = new Set();
  const inflight = new Set();
  const watchers = new Set();
  const uploaded = {};           // hash -> url (กันอัปโหลดรูปเดิมซ้ำ)
  let lastWriteError = null;
  let storeGone = false;         // ยืนยันจากเซิร์ฟเวอร์แล้วว่าร้านนี้ถูกลบ
  let uploading = 0;             // จำนวนงานอัปโหลดรูป/วิดีโอที่กำลังทำอยู่
  let notifyTimer = null;
  let notifyKeys = new Set();

  const origAdd = document.addEventListener.bind(document);

  /* ---------- helpers ---------- */
  function normalizeId(raw) {
    return String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  }
  const emailOf = (sid) => `${sid}@${EMAIL_DOMAIN}`;
  function idFromUser(u) {
    const suffix = '@' + EMAIL_DOMAIN;
    return u && u.email && u.email.endsWith(suffix) ? u.email.slice(0, -suffix.length) : null;
  }
  function configured() {
    return !!(FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.apiKey && !/วาง/.test(FIREBASE_CONFIG.apiKey));
  }
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const currentStoreId = () => storeOverride || sessionStoreId;

  function hash53(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  function banner(msg, sticky) {
    const show = () => {
      let el = document.getElementById('storedb-banner');
      if (!el) {
        el = document.createElement('div');
        el.id = 'storedb-banner';
        el.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483647;background:#7a1f1f;color:#fff;padding:10px 14px;border-radius:10px;font:600 14px/1.4 Prompt,sans-serif;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,.4)';
        document.documentElement.appendChild(el);
      }
      el.textContent = msg;
      el.style.display = 'block';
      clearTimeout(el._t);
      if (!sticky) el._t = setTimeout(() => { el.style.display = 'none'; }, 7000);
    };
    if (document.body) show(); else origAdd('DOMContentLoaded', show);
  }

  function friendlyError(e) {
    const code = (e && e.code) || '';
    if (code === 'too-large') return 'ข้อมูลใหญ่เกินไป ลองลดจำนวน/ขนาดรูปภาพ';
    if (code.includes('permission-denied') || code === 'storage/unauthorized') return 'ไม่มีสิทธิ์บันทึก (ตรวจสอบ Rules ของ Firebase หรือล็อกอินหมดอายุ)';
    if (code === 'storage/retry-limit-exceeded' || code === 'unavailable') return 'เชื่อมต่ออินเทอร์เน็ตไม่ได้';
    return (e && e.message) || 'เกิดข้อผิดพลาด';
  }

  /* ---------- อ่าน/เขียนแคช (แทน localStorage เดิม) ---------- */
  function rd(key, fallback) {
    const raw = cache[key];
    if (raw === undefined) return fallback;
    try { return JSON.parse(raw); } catch (_) { return fallback; }
  }
  function wr(key, value) {
    cache[key] = JSON.stringify(value);
    schedule(key);
  }
  function rm(key) {
    if (cache[key] === undefined && !dirty.has(key)) return;
    delete cache[key];
    schedule(key);
  }

  /* ---------- คิวเขียนขึ้น Firebase (รวมการบันทึกถี่ๆ ให้เหลือครั้งล่าสุด) ---------- */
  function schedule(key) {
    dirty.add(key);
    if (inflight.has(key)) return;
    runKey(key);
  }
  async function runKey(key) {
    inflight.add(key);
    try {
      while (dirty.has(key)) {
        dirty.delete(key);
        try {
          await commit(key);
          lastWriteError = null;
        } catch (e) {
          lastWriteError = e;
          console.error('StoreDB write failed:', key, e);
          banner('บันทึกขึ้นระบบไม่สำเร็จ: ' + friendlyError(e));
        }
      }
    } finally {
      inflight.delete(key);
    }
  }
  function flush(ms) {
    const limit = ms || 25000;
    const t0 = Date.now();
    return new Promise((resolve) => {
      (function check() {
        if (!dirty.size && !inflight.size) return resolve(!lastWriteError);
        if (Date.now() - t0 > limit) return resolve(false);
        setTimeout(check, 100);
      })();
    });
  }
  window.addEventListener('beforeunload', (e) => {
    if (uploading > 0) { e.preventDefault(); e.returnValue = ''; }
  });
  // กดลิงก์เปลี่ยนหน้าตอนที่ยังบันทึกไม่เสร็จ -> รอให้บันทึกเสร็จก่อนค่อยไป
  origAdd('click', (e) => {
    if (!(dirty.size || inflight.size)) return;
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const raw = a.getAttribute('href') || '';
    if ((a.target && a.target !== '_self') || /^(#|javascript:|mailto:|tel:)/i.test(raw)) return;
    e.preventDefault();
    flush(8000).then(() => { window.location.href = a.href; });
  }, true);

  function canWrite() {
    return !!(fb && user && sessionStoreId && sessionStoreId === currentStoreId());
  }

  // หาสตริงรูป data: ขนาดใหญ่ในข้อมูล แล้วอัปโหลดไป Storage แทนที่ด้วยลิงก์
  async function offloadDeep(node, sid) {
    let changed = false;
    const keys = Array.isArray(node) ? node.map((_, i) => i) : Object.keys(node);
    for (const k of keys) {
      const v = node[k];
      if (typeof v === 'string') {
        if (v.length > OFFLOAD_MIN && /^data:[a-z]+\/[a-z0-9.+-]+;base64,/i.test(v)) {
          node[k] = await uploadDataUrl(v, sid);
          changed = true;
        }
      } else if (v && typeof v === 'object') {
        if (await offloadDeep(v, sid)) changed = true;
      }
    }
    return changed;
  }
  async function uploadDataUrl(str, sid) {
    const h = hash53(str) + '-' + str.length.toString(36);
    if (uploaded[h]) return uploaded[h];
    const mime = (str.match(/^data:([^;]+);/) || [])[1] || 'image/jpeg';
    const ext = (mime.split('/')[1] || 'bin').replace('jpeg', 'jpg').replace(/[^a-z0-9]/gi, '');
    const r = fb.S.ref(fb.storage, `stores/${sid}/media/${h}.${ext}`);
    uploading++;
    try {
      await fb.S.uploadString(r, str, 'data_url', { contentType: mime, cacheControl: 'public,max-age=31536000' });
      const url = await fb.S.getDownloadURL(r);
      uploaded[h] = url;
      return url;
    } finally { uploading--; }
  }
  const byteLen = (s) => new TextEncoder().encode(s).length;

  async function commit(key) {
    if (!canWrite()) throw new Error('ยังไม่ได้เข้าสู่ระบบ หรือไม่ใช่เจ้าของร้านนี้');
    const sid = sessionStoreId;
    const F = fb.F;

    if (key === '__profile__') {
      const snap = { ...storeDoc };
      let logo = snap.logo || '';
      if (logo.length > OFFLOAD_MIN && logo.startsWith('data:')) {
        try {
          logo = await uploadDataUrl(logo, sid);
          if (storeDoc && storeDoc.logo === snap.logo) storeDoc.logo = logo;
        } catch (e) { console.warn('อัปโหลดโลโก้ไม่สำเร็จ ใช้แบบฝังในเอกสารแทน', e); }
      }
      await F.setDoc(F.doc(fb.db, 'stores', sid), {
        name: snap.name || sid,
        brandMain: snap.brandMain || '',
        brandSub: snap.brandSub || '',
        logo,
        updatedAt: F.serverTimestamp()
      }, { merge: true });
      return;
    }

    const ref = F.doc(fb.db, 'stores', sid, 'data', key);
    const raw = cache[key];
    if (raw === undefined) { await F.deleteDoc(ref); return; }

    let out = raw;
    if (raw.length > OFFLOAD_MIN) {
      try {
        const obj = JSON.parse(raw);
        if (await offloadDeep(obj, sid)) out = JSON.stringify(obj);
      } catch (e) {
        console.warn('อัปโหลดรูปไป Storage ไม่สำเร็จ (ยังไม่ได้เปิด Storage?)', e);
        out = raw;
      }
    }
    if (byteLen(out) > MAX_DOC_BYTES) { const e = new Error('too-large'); e.code = 'too-large'; throw e; }
    if (out !== raw && cache[key] === raw) cache[key] = out;
    await F.setDoc(ref, { json: out, updatedAt: F.serverTimestamp() });
  }

  /* ---------- ซิงก์ข้อมูลร้านจาก Firestore (อ่านครั้งแรก + ฟังการเปลี่ยนแปลง) ---------- */
  function notify(key) {
    notifyKeys.add(key);
    if (notifyTimer) return;
    notifyTimer = setTimeout(() => {
      const keys = notifyKeys; notifyKeys = new Set(); notifyTimer = null;
      watchers.forEach(w => { try { if (w.match(keys)) w.cb(); } catch (e) { console.error(e); } });
    }, 50);
  }

  function startSync(sid) {
    return new Promise((resolve) => {
      const F = fb.F;
      let first1 = true, first2 = true, count = 0;
      const done = () => { if (++count === 2) { clearTimeout(timer); resolve(); } };
      const finish1 = () => { if (first1) { first1 = false; done(); } };
      const finish2 = () => { if (first2) { first2 = false; done(); } };
      // เน็ตช้า/ออฟไลน์: รอ 3.5 วินาทีแล้วใช้ข้อมูลที่แคชในเครื่องไปก่อน
      const timer = setTimeout(() => { finish1(); finish2(); }, 3500);

      F.onSnapshot(F.doc(fb.db, 'stores', sid), (snap) => {
        if (!first1 && snap.metadata.hasPendingWrites) return;
        if (snap.exists()) {
          const d = snap.data();
          delete d.createdAt; delete d.updatedAt;
          storeDoc = { id: snap.id, ...d };
        } else {
          storeDoc = null;
          if (!snap.metadata.fromCache) storeGone = true;
        }
        if (first1) { if (!snap.metadata.fromCache) finish1(); } else notify('__profile__');
      }, (err) => {
        console.error('store listener', err);
        finish1();
      });

      F.onSnapshot(F.collection(fb.db, 'stores', sid, 'data'), (snap) => {
        const initial = first2;
        snap.docChanges().forEach((ch) => {
          const key = ch.doc.id;
          if (dirty.has(key) || inflight.has(key)) return;   // หน้านี้มีเวอร์ชันใหม่กว่า
          if (ch.type === 'removed') {
            if (key in cache) { delete cache[key]; if (!initial) notify(key.startsWith('img_') ? 'products' : key); }
          } else {
            const j = ch.doc.data().json;
            if (typeof j === 'string' && cache[key] !== j) { cache[key] = j; if (!initial) notify(key.startsWith('img_') ? 'products' : key); }
          }
        });
        if (initial && !snap.metadata.fromCache) finish2();
      }, (err) => {
        console.error('data listener', err);
        finish2();
      });
    });
  }

  /* ---------- ล้างเมนูของร้านเก่า (ทำครั้งเดียวต่อร้าน ตอนเจ้าของร้านเข้าสู่ระบบ) ---------- */
  const RESET_KEY = 'menuReset_v1';
  function clearMenuRefs(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(clearMenuRefs); return; }
    if (['menu', 'menulist', 'shelf'].includes(node.type)) node.items = [];
    if (['hero', 'photo', 'combo'].includes(node.type)) node.pid = '';
    if (['hero', 'photo'].includes(node.type)) ['name', 'desc', 'price', 'cal'].forEach(k => { if (k in node) node[k] = ''; });
    if (node.type === 'pricetable') node.rows = '';
    // เทมเพลตแบบเดิม (เก็บสินค้าไว้ในสถานะจอโดยตรง)
    ['beverages', 'bakery', 'recommended', 'others'].forEach(k => {
      if (Array.isArray(node[k])) node[k] = node[k].map(() => ({ id: '', icon: 'cup', name: '', price: '' }));
    });
    Object.values(node).forEach(clearMenuRefs);
  }
  async function resetOldMenus() {
    if (!canWrite() || sessionStoreId === MASTER_ID || !storeDoc) return;
    const F = fb.F, sid = sessionStoreId;
    try {
      // อ่านจากเซิร์ฟเวอร์เท่านั้น ป้องกันการล้างซ้ำเพราะแคชในเครื่องยังไม่ครบ
      const snap = await F.getDocsFromServer(F.collection(fb.db, 'stores', sid, 'data'));
      if (snap.docs.some(d => d.id === RESET_KEY)) return;
      const changes = { products: '[]', [RESET_KEY]: JSON.stringify(Date.now()) };
      snap.docs.forEach(d => {
        if (!d.id.startsWith('state:')) return;
        const obj = JSON.parse(d.data().json);
        clearMenuRefs(obj);
        changes[d.id] = JSON.stringify(obj);
      });
      const batch = F.writeBatch(fb.db);   // สำเร็จทั้งหมดหรือไม่เปลี่ยนเลย
      Object.entries(changes).forEach(([k, json]) => batch.set(F.doc(fb.db, 'stores', sid, 'data', k), { json, updatedAt: F.serverTimestamp() }));
      await batch.commit();
      Object.assign(cache, changes);
    } catch (e) {
      console.warn('ยังล้างเมนูเก่าไม่สำเร็จ จะลองใหม่ครั้งหน้า', e);
    }
  }

  /* ---------- เริ่มระบบ ---------- */
  async function boot() {
    if (!configured()) {
      banner('ยังไม่ได้ใส่ค่า firebaseConfig ในไฟล์ js/store-db.js', true);
      return;
    }
    try {
      const [appM, A, F, S] = await Promise.all([
        import(SDK + 'firebase-app.js'),
        import(SDK + 'firebase-auth.js'),
        import(SDK + 'firebase-firestore.js'),
        import(SDK + 'firebase-storage.js')
      ]);
      const app = appM.initializeApp(FIREBASE_CONFIG);
      const auth = A.getAuth(app);
      let db;
      try {
        // เก็บแคชในเครื่อง ทำให้จอ TV เปิดได้เร็วและทนเน็ตหลุดชั่วคราว
        db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
      } catch (_) { db = F.getFirestore(app); }
      const storage = S.getStorage(app);
      fb = { app, auth, db, storage, A, F, S, M: appM, creator: null };

      user = await new Promise((res) => { const off = A.onAuthStateChanged(auth, (u) => { off(); res(u); }); });
      sessionStoreId = idFromUser(user);

      const qs = normalizeId(new URLSearchParams(window.location.search).get('store'));
      if (qs) storeOverride = qs;

      const sid = currentStoreId();
      if (sid && sid !== MASTER_ID) await Promise.race([startSync(sid), sleep(12000)]);
      // ร้านถูกผู้ดูแลลบไปแล้ว -> ออกจากระบบอัตโนมัติ
      if (user && sessionStoreId && sessionStoreId !== MASTER_ID && !storeOverride && !storeDoc && storeGone) {
        try { await A.signOut(auth); } catch (_) {}
        user = null; sessionStoreId = null;
      }
      await resetOldMenus();
    } catch (e) {
      console.error('Firebase boot error', e);
      banner('เชื่อมต่อ Firebase ไม่สำเร็จ: ' + friendlyError(e), true);
    }
  }
  const ready = boot().catch(() => {});

  // ให้สคริปต์ของแต่ละหน้า (ที่ใช้ DOMContentLoaded) เริ่มทำงานหลังข้อมูลพร้อมแล้วเท่านั้น
  document.addEventListener = function (type, fn, opts) {
    if (type === 'DOMContentLoaded' && typeof fn === 'function') {
      return origAdd(type, function (ev) { ready.then(() => fn.call(document, ev)); }, opts);
    }
    return origAdd(type, fn, opts);
  };

  /* ---------- ร้านและการล็อกอิน ---------- */
  function getStores() { return storeDoc ? { [storeDoc.id]: { ...storeDoc } } : {}; }
  function getStore(id) {
    if (!storeDoc) return null;
    if (id && id !== storeDoc.id) return null;
    return { ...storeDoc };
  }

  function authError(e) {
    const code = (e && e.code) || '';
    if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email'].includes(code)) return 'รหัสร้านหรือรหัสผ่านไม่ถูกต้อง';
    if (code === 'auth/email-already-in-use') return 'รหัสร้านนี้ถูกใช้แล้ว';
    if (code === 'auth/weak-password') return 'รหัสผ่านต้องมีอย่างน้อย 6 ตัว';
    if (code === 'auth/network-request-failed') return 'เชื่อมต่ออินเทอร์เน็ตไม่ได้';
    if (code === 'auth/too-many-requests') return 'ลองผิดหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่';
    if (code === 'auth/operation-not-allowed') return 'ยังไม่ได้เปิดการล็อกอินแบบ Email/Password ใน Firebase Authentication';
    return 'เกิดข้อผิดพลาด (' + (code || (e && e.message) || 'unknown') + ')';
  }
  const notReady = () => ({ ok: false, error: 'ยังเชื่อมต่อ Firebase ไม่ได้ ตรวจสอบ firebaseConfig ใน js/store-db.js' });

  async function login(storeId, password) {
    await ready;
    if (!fb) return notReady();
    const id = normalizeId(storeId);
    if (!id) return { ok: false, error: 'กรุณากรอกรหัสร้าน' };
    if (RESERVED_IDS.includes(id)) return { ok: false, error: 'รหัสร้านหรือรหัสผ่านไม่ถูกต้อง' };
    try {
      const cred = await fb.A.signInWithEmailAndPassword(fb.auth, emailOf(id), String(password || ''));
      const snap = await fb.F.getDoc(fb.F.doc(fb.db, 'stores', id));
      if (!snap.exists()) {
        // บัญชีมีอยู่แต่ร้านถูกผู้ดูแลปิดไปแล้ว
        await fb.A.signOut(fb.auth);
        return { ok: false, error: 'ร้านนี้ถูกปิดใช้งานแล้ว กรุณาติดต่อผู้ดูแลระบบ' };
      }
      user = cred.user;
      sessionStoreId = id;
      return { ok: true };
    } catch (e) {
      return { ok: false, error: authError(e) };
    }
  }

  async function logout() {
    sessionStoreId = null;
    storeDoc = null;
    if (fb) { await flush(8000); await fb.A.signOut(fb.auth); }
    user = null;
  }

  /* ---------- โหมดผู้ดูแลระบบ (Master Key): เพิ่ม/ลบร้าน ---------- */
  const isMaster = () => !!(user && sessionStoreId === MASTER_ID);
  const needMaster = () => { if (!fb || !isMaster()) throw new Error('ต้องเข้าสู่ระบบผู้ดูแลก่อน'); };

  async function masterLogin(key) {
    await ready;
    if (!fb) return notReady();
    try {
      const cred = await fb.A.signInWithEmailAndPassword(fb.auth, emailOf(MASTER_ID), String(key || ''));
      user = cred.user;
      sessionStoreId = MASTER_ID;
      storeDoc = null;
      return { ok: true };
    } catch (e) {
      const code = (e && e.code) || '';
      if (code === 'auth/network-request-failed') return { ok: false, error: 'เชื่อมต่ออินเทอร์เน็ตไม่ได้' };
      if (code === 'auth/too-many-requests') return { ok: false, error: 'ลองผิดหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่' };
      return { ok: false, error: 'Master Key ไม่ถูกต้อง (หรือยังไม่ได้สร้างบัญชี ' + emailOf(MASTER_ID) + ' ใน Firebase Authentication)' };
    }
  }
  async function masterLogout() {
    if (fb) { try { await fb.A.signOut(fb.auth); } catch (_) {} }
    if (isMaster()) { user = null; sessionStoreId = null; }
  }

  async function masterListStores() {
    needMaster();
    const snap = await fb.F.getDocs(fb.F.collection(fb.db, 'stores'));
    const list = [];
    snap.forEach((d) => {
      const v = d.data();
      list.push({ id: d.id, name: v.name || d.id });
    });
    list.sort((x, y) => x.id.localeCompare(y.id));
    return list;
  }

  // บัญชีผู้ใช้ใหม่สร้างผ่านแอป Firebase ตัวที่สอง เพื่อไม่ให้เซสชันผู้ดูแลหลุด
  function creatorAuth() {
    if (!fb.creator) {
      const app = fb.M.initializeApp(FIREBASE_CONFIG, 'store-creator');
      fb.creator = fb.A.initializeAuth(app, { persistence: fb.A.inMemoryPersistence });
    }
    return fb.creator;
  }

  async function masterCreateStore({ id, name, password }) {
    try { needMaster(); } catch (e) { return { ok: false, error: e.message }; }
    const sid = normalizeId(id);
    const storeName = String(name || '').trim();
    const pw = String(password || '');
    if (sid.length < 3) return { ok: false, error: 'รหัสร้านต้องมี 3 ตัวอักษรขึ้นไป (a-z, 0-9, - , _)' };
    if (RESERVED_IDS.includes(sid)) return { ok: false, error: 'รหัสร้านนี้ถูกสงวนไว้ กรุณาใช้รหัสอื่น' };
    if (!storeName) return { ok: false, error: 'กรุณากรอกชื่อร้าน' };
    if (pw.length < 6) return { ok: false, error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัว' };
    const A = fb.A, F = fb.F;
    const cAuth = creatorAuth();
    let created = null;
    try {
      const exists = await F.getDoc(F.doc(fb.db, 'stores', sid));
      if (exists.exists()) return { ok: false, error: 'มีร้านรหัสนี้อยู่แล้ว' };
      try {
        created = (await A.createUserWithEmailAndPassword(cAuth, emailOf(sid), pw)).user;
      } catch (e) {
        if (e && e.code === 'auth/email-already-in-use') {
          // เคยมีบัญชีของร้านนี้ (ร้านที่ถูกลบไปแล้ว) -> ใช้ซ้ำได้ถ้ารหัสผ่านตรงกับของเดิม
          try { created = (await A.signInWithEmailAndPassword(cAuth, emailOf(sid), pw)).user; }
          catch (_) {
            return { ok: false, error: 'รหัสร้านนี้เคยมีบัญชีอยู่แล้ว ใช้รหัสผ่านเดิมของร้านนี้ หรือไปลบผู้ใช้ ' + emailOf(sid) + ' ในหน้า Authentication ของ Firebase ก่อน' };
          }
        } else {
          return { ok: false, error: authError(e) };
        }
      }
      try {
        await F.setDoc(F.doc(fb.db, 'stores', sid), {
          name: storeName, brandMain: storeName.slice(0, 12), brandSub: '', logo: '', createdAt: F.serverTimestamp()
        });
      } catch (e) {
        try { await A.deleteUser(created); } catch (_) {}
        return { ok: false, error: 'สร้างร้านไม่สำเร็จ: ' + friendlyError(e) };
      }
      return { ok: true };
    } finally {
      try { await A.signOut(cAuth); } catch (_) {}
    }
  }

  // ลบร้าน: ข้อมูลทั้งหมดใน Firestore + ไฟล์ใน Storage แล้วค่อยลบเอกสารร้าน (ร้านจะล็อกอินไม่ได้อีก)
  async function masterDeleteStore(id) {
    try { needMaster(); } catch (e) { return { ok: false, error: e.message }; }
    const sid = normalizeId(id);
    if (!sid || RESERVED_IDS.includes(sid)) return { ok: false, error: 'รหัสร้านไม่ถูกต้อง' };
    const F = fb.F;
    try {
      const data = await F.getDocs(F.collection(fb.db, 'stores', sid, 'data'));
      for (const d of data.docs) await F.deleteDoc(d.ref);
      for (const folder of ['media', 'videos']) {
        try {
          const list = await fb.S.listAll(fb.S.ref(fb.storage, `stores/${sid}/${folder}`));
          for (const item of list.items) { try { await fb.S.deleteObject(item); } catch (_) {} }
        } catch (_) { /* ยังไม่ได้เปิด Storage หรือไม่มีไฟล์ */ }
      }
      await F.deleteDoc(F.doc(fb.db, 'stores', sid));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: 'ลบร้านไม่สำเร็จ: ' + friendlyError(e) };
    }
  }

  // ใช้ในทุกหน้าหลังบ้าน: ถ้ายังไม่ล็อกอินให้เด้งไปหน้า login
  function requireLogin() {
    if (user && sessionStoreId && storeDoc && storeDoc.id === sessionStoreId) return true;
    window.location.replace('login.html');
    return false;
  }

  function updateStore(patch) {
    if (!storeDoc) return null;
    const safe = {};
    ['name', 'brandMain', 'brandSub', 'logo'].forEach(k => { if (patch && k in patch) safe[k] = patch[k]; });
    storeDoc = { ...storeDoc, ...safe };
    schedule('__profile__');
    return { ...storeDoc };
  }

  // หน้า TV ไม่ต้องล็อกอิน แต่ต้องรู้ว่าเป็นร้านไหนจาก ?store=
  function useStore(id) { storeOverride = normalizeId(id) || null; }

  /* ---------- จอแสดงผล ---------- */
  function getScreens() { return rd('screens', []); }
  function saveScreens(list) { wr('screens', list); }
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
    rm(`state:${id}`);
    rm(`published:${id}`);
  }

  // จอที่กำลังแก้ไข (จำเฉพาะแท็บนี้)
  function setSelectedScreen(id) { sessionStorage.setItem(`${NS}:selectedScreen`, String(id)); }
  function getSelectedScreenId() {
    const fromUrl = new URLSearchParams(window.location.search).get('screen');
    return fromUrl || sessionStorage.getItem(`${NS}:selectedScreen`) || (getScreens()[0] || {}).id || '';
  }

  /* ---------- เมนูสินค้า ---------- */
  // รูปแต่ละเมนูเก็บแยกคนละเอกสาร (img_...) เพราะเอกสารเดียวของ Firebase จุได้ไม่เกิน 1MB
  function imageKey(data) {
    let h = 5381;
    for (let i = 0; i < data.length; i++) h = ((h * 33) ^ data.charCodeAt(i)) >>> 0;
    return 'img_' + h.toString(36) + '_' + data.length.toString(36);
  }
  const refsOf = (list) => (Array.isArray(list) ? list : []).map(p => String((p && p.image) || '')).filter(v => v.startsWith('ref:')).map(v => v.slice(4));
  function getProducts() {
    const list = rd('products', null);
    if (!Array.isArray(list)) return null;
    return list.map(p => {
      const v = String((p && p.image) || '');
      // ถ้ารูปยังโหลดไม่มา คงค่าอ้างอิงไว้ จะได้ไม่หายตอนบันทึก
      return v.startsWith('ref:') ? { ...p, image: rd(v.slice(4), v) } : p;
    });
  }
  function saveProducts(list) {
    const before = refsOf(rd('products', []));
    const slim = (list || []).map(p => {
      const v = String((p && p.image) || '');
      if (!v.startsWith('data:')) return p;
      const key = imageKey(v);
      if (cache[key] === undefined) wr(key, v);
      return { ...p, image: 'ref:' + key };
    });
    wr('products', slim);
    const used = new Set(refsOf(slim));
    before.filter(k => !used.has(k)).forEach(rm);   // ลบรูปที่ไม่มีเมนูใช้แล้ว
  }

  // ร้านใหม่เริ่มแบบว่างเปล่า ไม่ใส่เมนูตัวอย่างให้
  function ensureProducts() { return getProducts() || []; }

  /* ---------- คลังวิดีโอ ---------- */
  function getVideos() { return rd('videos', []); }
  function saveVideos(list) { wr('videos', list); }

  // อัปโหลดไฟล์วิดีโอขึ้น Firebase Storage คืนค่า { url, path }
  async function uploadVideo(id, file, onProgress) {
    if (!canWrite()) throw new Error('ยังไม่ได้เข้าสู่ระบบ');
    const S = fb.S;
    const path = `stores/${sessionStoreId}/videos/${id}`;
    const task = S.uploadBytesResumable(S.ref(fb.storage, path), file, { contentType: file.type || 'video/mp4' });
    uploading++;
    try {
      await new Promise((resolve, reject) => {
        task.on('state_changed',
          (s) => { if (onProgress && s.totalBytes) onProgress(s.bytesTransferred / s.totalBytes); },
          reject, resolve);
      });
      const url = await S.getDownloadURL(task.snapshot.ref);
      return { url, path };
    } finally { uploading--; }
  }
  async function deleteFile(path) {
    if (!canWrite() || !path || !String(path).startsWith(`stores/${sessionStoreId}/`)) return;
    try { await fb.S.deleteObject(fb.S.ref(fb.storage, path)); }
    catch (e) { if (!e || e.code !== 'storage/object-not-found') throw e; }
  }

  /* ---------- สถานะเนื้อหาของแต่ละจอ ---------- */
  function getScreenState(screenId) { return rd(`state:${screenId}`, null); }
  function saveScreenState(screenId, state) { wr(`state:${screenId}`, state); }
  function clearScreenState(screenId) { rm(`state:${screenId}`); }
  function publish(screenId) { wr(`published:${screenId}`, Date.now()); }

  // ฟังการเปลี่ยนแปลงของจอ (เรียลไทม์ผ่าน Firestore onSnapshot)
  function subscribe(screenId, callback) {
    const sid = String(screenId);
    const w = {
      cb: callback,
      match: (keys) => ['screens', 'videos', 'products', '__profile__', `state:${sid}`, `published:${sid}`].some(k => keys.has(k))
    };
    watchers.add(w);
    return () => watchers.delete(w);
  }

  /* ---------- ลิงก์ TV / แบรนด์ ---------- */
  function tvUrl(screenId, ratio) {
    // ลิงก์สั้น: t/?รหัสร้าน (จอ 1) หรือ t/?รหัสร้าน.2 (จอ 2) — สัดส่วนจออ่านจากข้อมูลจอ
    const u = new URL('../t/', window.location.href);
    u.search = String(screenId) === '1' ? currentStoreId() : `${currentStoreId()}.${screenId}`;
    return u.toString();
  }

  // ใส่ชื่อ/โลโก้ร้านลงในกรอบแบรนด์ (ถ้ามีโลโก้รูป จะใช้รูปแทนข้อความ)
  function applyBrand(containerEl, titleSel, subSel) {
    const store = getStore();
    if (!containerEl || !store) return;
    if (store.logo) {
      containerEl.innerHTML = `<img src="${store.logo}" alt="${escapeHtml(store.name)}" style="max-width:100%;max-height:100%;object-fit:contain;display:block;margin:0 auto;">`;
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
    ready, flush,
    currentStoreId, getStores, getStore, login, logout, requireLogin, updateStore, useStore,
    isMaster, masterLogin, masterLogout, masterListStores, masterCreateStore, masterDeleteStore,
    getScreens, saveScreens, getScreen, addScreen, updateScreen, removeScreen, setSelectedScreen, getSelectedScreenId,
    getProducts, saveProducts, ensureProducts, getVideos, saveVideos, uploadVideo, deleteFile,
    getScreenState, saveScreenState, clearScreenState, publish, subscribe,
    tvUrl, applyBrand, escapeHtml
  };
})();
