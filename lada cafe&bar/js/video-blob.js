/* คลังไฟล์วิดีโอที่อัปโหลดจากเครื่อง (เก็บใน IndexedDB ของเบราว์เซอร์)
   ใช้ร่วมกับหน้าอื่นได้: await VideoBlob.url(id) → ลิงก์สำหรับใส่ใน <video src> */
(function () {
  const DB_NAME = 'tv-video-blobs';
  const STORE = 'files';
  const urlCache = {};

  function open() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('เบราว์เซอร์นี้ไม่รองรับการเก็บไฟล์')); return; }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function run(mode, fn) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => { db.close(); resolve(req ? req.result : undefined); };
      tx.onerror = () => { db.close(); reject(tx.error); };
      tx.onabort = () => { db.close(); reject(tx.error || new Error('บันทึกไม่สำเร็จ')); };
    });
  }

  window.VideoBlob = {
    isLocalUrl: u => /^local:/.test(String(u || '')),
    idFromUrl: u => String(u || '').replace(/^local:/, ''),
    put: (id, blob) => run('readwrite', s => s.put(blob, id)),
    get: id => run('readonly', s => s.get(id)),
    async remove(id) {
      if (urlCache[id]) { URL.revokeObjectURL(urlCache[id]); delete urlCache[id]; }
      return run('readwrite', s => s.delete(id));
    },
    async url(id) {
      if (urlCache[id]) return urlCache[id];
      const blob = await this.get(id);
      if (!blob) return '';
      urlCache[id] = URL.createObjectURL(blob);
      return urlCache[id];
    }
  };
})();
