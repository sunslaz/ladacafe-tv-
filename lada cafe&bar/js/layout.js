document.addEventListener('DOMContentLoaded', () => {
  if (!window.StoreDB || !StoreDB.requireLogin()) return;
  const store = StoreDB.getStore();
  const esc = StoreDB.escapeHtml;

  // 1. สร้างหน้าจอแจ้งเตือนให้หมุนแนวนอนอัตโนมัติในทุกหน้า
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

  // 2. เช็กชื่อไฟล์ปัจจุบันเพื่อไฮไลต์เมนูที่เลือกอยู่
  const currentFile = window.location.pathname.split('/').pop() || 'dashboard.html';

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

  const navLinksHTML = menuItems.map(item => {
    const isActive = currentFile === item.href ? 'active' : '';
    return `
      <a href="${item.href}" class="nav-item ${isActive}">
        <svg viewBox="0 0 24 24" fill="currentColor">${item.icon}</svg>
        <span>${item.label}</span>
      </a>
    `;
  }).join('');

  // 3. วาดแถบ Sidebar ลงใน <aside id="app-sidebar">
  const sidebarContainer = document.getElementById('app-sidebar');
  if (sidebarContainer) {
    sidebarContainer.className = 'sidebar';
    sidebarContainer.innerHTML = `
      <div class="brand-logo">
        ${store.logo
          ? `<span class="brand-mark has-img"><img src="${store.logo}" alt=""></span>`
          : `<span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M8 21h8M12 17v4"/></svg></span>`}
        <span class="brand-text"><b>${esc(store.name)}</b><small>ScreenHub · ระบบจอเมนูกลาง</small></span>
      </div>

      <div class="user-profile">
        <div class="avatar">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
          </svg>
        </div>
        <div class="user-info">
          <div class="user-name">${esc(store.id)}</div>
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
        <div class="status-time" id="last-update-time">อัปเดตล่าสุด<br>กำลังโหลด...</div>
      </div>
    `;
  }

  const btnLogout = document.getElementById('btn-logout');
  if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
      try { await StoreDB.logout(); } catch (_) {}
      window.location.href = 'login.html';
    });
  }

  // 4. อัปเดตเวลาปัจจุบันแบบไทย (พ.ศ.)
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear() + 543;
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');

  const timeEl = document.getElementById('last-update-time');
  if (timeEl) {
    timeEl.innerHTML = `อัปเดตล่าสุด<br>${day}/${month}/${year} ${hours}:${minutes} น.`;
  }
});
