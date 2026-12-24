/* =====================================================================
   layout.js — แถบเมนูซ้าย (Sidebar) ของหน้าหลังบ้านทุกหน้า
   ปรับให้ "แถบเมนูขึ้นก่อนทุกอย่าง":
     • เดิม store-db.js สั่งให้โค้ดที่รอ DOMContentLoaded ทุกตัว (รวมตัวนี้) รอจน Firebase โหลดเสร็จ
       แถบเมนูเลยโผล่หลังสุด ตอนนี้วาดแถบเมนูทันทีที่ไฟล์นี้ทำงาน ไม่รอ Firebase
     • ชื่อร้าน/โลโก้ แสดงจากค่าที่จำไว้ครั้งก่อน (แคชในเครื่อง) แล้วอัปเดตให้ตรงเมื่อ Firebase พร้อม
     • ตรวจการล็อกอิน (ถ้ายังไม่ล็อกอินให้ไปหน้า login) ยังทำหลัง Firebase พร้อมเหมือนเดิม
   ===================================================================== */
(function () {
  'use strict';

  const CACHE_KEY = 'ladasys:sidebar-cache';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- ค่าที่จำไว้จากครั้งก่อน (ชื่อร้าน/รหัสร้าน/โลโก้) ---------- */
  function readCache() {
    try { const o = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); return o && typeof o === 'object' ? o : null; } catch (_) { return null; }
  }
  function writeCache(info) {
    try {
      const o = { id: info.id || '', name: info.name || '', logo: (info.logo && String(info.logo).length < 200000) ? info.logo : '' };
      localStorage.setItem(CACHE_KEY, JSON.stringify(o));
    } catch (_) {}
  }
  function clearCache() { try { localStorage.removeItem(CACHE_KEY); } catch (_) {} }

  /* ---------- รายการเมนู ---------- */
  const menuItems = [
    {
      href: 'dashboard.html',
      label: 'หน้าหลัก',
      icon: '<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>'
    },
    {
      href: 'menu.html',
      label: 'จัดการเมนู',
      icon: '<path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z"/>'
    },
    {
      href: 'video.html',
      label: 'จัดการวิดีโอ',
      icon: '<path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z"/>'
    },
    {
      href: 'settings.html',
      label: 'ตั้งค่าการแสดงผล',
      icon: '<path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>'
    },
    {
      href: 'stats.html',
      label: 'สถิติการใช้งาน',
      icon: '<path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z"/>'
    }
  ];


  const currentFile = window.location.pathname.split('/').pop() || 'dashboard.html';

  const navLinksHTML = menuItems.map(item => {
    const isActive = currentFile === item.href ? 'active' : '';
    return `
      <a href="${item.href}" class="nav-item ${isActive}">
        <svg viewBox="0 0 24 24" fill="currentColor">${item.icon}</svg>
        <span>${item.label}</span>
      </a>
    `;
  }).join('');

  const markHTML = (logo) => logo
    ? `<span class="brand-mark has-img"><img src="${esc(logo)}" alt=""></span>`
    : `<span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M8 21h8M12 17v4"/></svg></span>`;

  function sidebarHTML(info) {
    const known = !!(info && (info.name || info.id));
    return `
      <div class="brand-logo">
        <span id="sb-mark">${markHTML(info && info.logo)}</span>
        <span class="brand-text"><b id="sb-name" class="${known ? '' : 'sb-skel'}">${known ? esc(info.name) : '&nbsp;'}</b><small>ScreenHub · ระบบจอเมนูกลาง</small></span>
      </div>

      <div class="user-profile">
        <div class="avatar">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
          </svg>
        </div>
        <div class="user-info">
          <div class="user-name ${known ? '' : 'sb-skel'}" id="sb-id">${known ? esc(info.id) : '&nbsp;'}</div>
          <div class="user-status"><span class="dot-online"></span> ออนไลน์</div>
        </div>
      </div>

      <nav class="nav-menu">
        ${navLinksHTML}
      </nav>

      <button type="button" id="btn-logout" class="nav-item" style="border:none;background:transparent;cursor:pointer;width:100%;font-family:inherit;">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>
        <span>ออกจากระบบ</span>
      </button>

      <div class="system-status-card">
        <div class="status-header">
          <span class="dot-online"></span> สถานะระบบ
        </div>
        <div class="status-badge">ออนไลน์</div>
        <div class="status-time" id="last-update-time">อัปเดตล่าสุด<br>${nowThai()}</div>
      </div>
    `;
  }

  function nowThai() {
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${p(now.getDate())}/${p(now.getMonth() + 1)}/${now.getFullYear() + 543} ${p(now.getHours())}:${p(now.getMinutes())} น.`;
  }

  /* ---------- 1) วาดแถบเมนูทันที (ไม่รอ Firebase) ---------- */
  let mounted = false;
  function mount() {
    if (mounted) return true;
    const el = document.getElementById('app-sidebar');
    if (!el || !document.body) return false;
    mounted = true;

    if (!document.getElementById('rotate-overlay')) {
      const rotateHTML = `
    <div id="rotate-overlay" class="rotate-overlay">
      <div class="rotate-box">
        <svg class="rotate-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
          <path d="M12 18h.01"></path>
        </svg>
        <h2>กรุณาหมุนหน้าจอเป็นแนวนอน</h2>
        <p>ระบบจัดการเมนูหลังบ้านออกแบบมาสำหรับการใช้งานบนเดสก์ท็อปและหน้าจอแนวนอนเท่านั้น</p>
      </div>
    </div>
  `;
      document.body.insertAdjacentHTML('afterbegin', rotateHTML);
    }

    el.className = 'sidebar';
    el.innerHTML = sidebarHTML(readCache());

    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
      btnLogout.addEventListener('click', async () => {
        clearCache();
        try { await StoreDB.logout(); } catch (_) {}
        window.location.href = 'login.html';
      });
    }
    return true;
  }

  if (!mount()) {
    // ไฟล์นี้ถูกโหลดก่อน <aside> (เช่นวางไว้ใน <head>): รอจนเจอแล้ววาดทันที
    const mo = new MutationObserver(() => { if (mount()) mo.disconnect(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', () => { mount(); mo.disconnect(); });
  }

  /* ---------- 2) พอ Firebase พร้อม: เช็กล็อกอิน + อัปเดตชื่อร้าน/โลโก้ให้ตรงของจริง ---------- */
  function live() {
    if (!window.StoreDB || !StoreDB.requireLogin()) return;
    mount();
    const store = StoreDB.getStore();
    if (!store) return;

    writeCache(store);

    const nameEl = document.getElementById('sb-name');
    if (nameEl) { nameEl.textContent = store.name || ''; nameEl.classList.remove('sb-skel'); }
    const idEl = document.getElementById('sb-id');
    if (idEl) { idEl.textContent = store.id || ''; idEl.classList.remove('sb-skel'); }
    const markEl = document.getElementById('sb-mark');
    if (markEl) {
      const hadImg = !!markEl.querySelector('img');
      const curSrc = hadImg ? markEl.querySelector('img').getAttribute('src') : '';
      if ((store.logo || '') !== curSrc) markEl.innerHTML = markHTML(store.logo);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    // ถ้าไฟล์นี้อยู่ใน <head> (ก่อน store-db.js) ตัวรอของ store-db ยังไม่ทำงาน จึงรอ ready เองด้วย
    const r = window.StoreDB && StoreDB.ready;
    if (r && typeof r.then === 'function') r.then(live, live); else live();
  });
})();
