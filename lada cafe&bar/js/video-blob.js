/* อัปโหลด/ลบไฟล์วิดีโอผ่าน Firebase Storage (ผ่าน StoreDB)
   ใช้ชื่อ VideoBlob เหมือนเดิมเพื่อให้หน้าอื่นไม่ต้องแก้ */
(function () {
  function need() {
    if (!window.StoreDB || !StoreDB.uploadVideo) throw new Error('ระบบยังไม่พร้อม โปรดโหลดหน้าใหม่');
  }
  window.VideoBlob = {
    isLocalUrl: u => /^local:/.test(String(u || '')),
    idFromUrl: u => String(u || '').replace(/^local:/, ''),
    // คืนค่า { url, path }
    put: (id, file, onProgress) => { need(); return StoreDB.uploadVideo(id, file, onProgress); },
    remove: (path) => { need(); return StoreDB.deleteFile(path); },
    url: async () => ''
  };
})();
