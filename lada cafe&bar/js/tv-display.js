document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);

  /* =====================================================================
     โหมดจอทีวี (ใช้กับทุกเทมเพลต)
       • แตะหน้าจอ 1 ครั้ง            → เข้าโหมดเต็มจอ
       • แตะ 2 ครั้งติดกัน (ตอนเต็มจอ) → ออกจากโหมดเต็มจอ
       • กันหน้าจอดับ/เข้าโหมดพักหน้าจอ (Screen Wake Lock + สำรองด้วยวิดีโอจิ๋ว)
     ปิดข้อความแนะนำได้ด้วย ?hint=0 ต่อท้ายลิงก์จอ
     ===================================================================== */
  (function setupKiosk() {
    const root = document.documentElement;
    const showHint = params.get('hint') !== '0';

    // กันซูมจากการแตะสองครั้ง / กันเลือกข้อความ / ซ่อนเมาส์เมื่อไม่ได้ขยับ
    const css = document.createElement('style');
    css.textContent =
      'html,body{touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}' +
      'html.kiosk-idle,html.kiosk-idle *{cursor:none!important}' +
      '.kiosk-toast{position:fixed;left:50%;bottom:4%;transform:translateX(-50%);z-index:100000;max-width:90vw;' +
      'background:rgba(0,0,0,.74);color:#fff;font:500 clamp(13px,1.5vw,20px)/1.4 Prompt,sans-serif;text-align:center;' +
      'padding:.6em 1.3em;border-radius:999px;opacity:0;transition:opacity .35s;pointer-events:none}' +
      '.kiosk-toast.show{opacity:1}';
    document.head.appendChild(css);

    let toastEl = null, toastTimer = 0;
    function toast(msg, ms) {
      if (!showHint) return;
      if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'kiosk-toast'; document.body.appendChild(toastEl); }
      toastEl.textContent = msg;
      void toastEl.offsetWidth;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms || 3000);
    }

    /* ---------- เต็มจอ ---------- */
    const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement || null;
    function enterFullscreen() {
      const req = root.requestFullscreen || root.webkitRequestFullscreen || root.msRequestFullscreen;
      if (!req) { toast('เบราว์เซอร์นี้ไม่รองรับโหมดเต็มจอ (iPhone: กดแชร์ → เพิ่มลงหน้าจอโฮม)', 5000); return; }
      try {
        const p = req.call(root);
        if (p && p.catch) p.catch(() => toast('เปิดโหมดเต็มจอไม่สำเร็จ ลองแตะอีกครั้ง', 3000));
      } catch (_) { toast('เปิดโหมดเต็มจอไม่สำเร็จ ลองแตะอีกครั้ง', 3000); }
    }
    function exitFullscreen() {
      const ex = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
      if (!ex) return;
      try { const p = ex.call(document); if (p && p.catch) p.catch(() => {}); } catch (_) {}
    }

    const isInteractive = (t) => !!(t && t.closest && t.closest('video,audio,iframe,a,button,input,select,textarea,label,[contenteditable],[data-no-fs]'));
    let lastTap = 0, requestedAt = 0;
    document.addEventListener('click', (e) => {
      if (isInteractive(e.target)) return;         // ปุ่ม/วิดีโอ ใช้งานตามปกติ ไม่นับเป็นการแตะหน้าจอเปล่า
      const now = Date.now();
      if (now - requestedAt < 800) return;         // แตะรัวๆ ตอนเพิ่งเข้าเต็มจอ ไม่ให้ออกทันที
      if (!fsElement()) { requestedAt = now; lastTap = 0; enterFullscreen(); return; }
      if (now - lastTap < 400) { lastTap = 0; exitFullscreen(); } else lastTap = now;
    });

    /* ---------- ซ่อนเมาส์ตอนเต็มจอเมื่อไม่ได้ขยับ ---------- */
    let idleTimer = 0, shownEnterHint = false;
    function wakeCursor() {
      root.classList.remove('kiosk-idle');
      clearTimeout(idleTimer);
      if (fsElement()) idleTimer = setTimeout(() => root.classList.add('kiosk-idle'), 3000);
    }
    ['mousemove', 'mousedown', 'touchstart'].forEach(ev => document.addEventListener(ev, wakeCursor, { passive: true }));
    ['fullscreenchange', 'webkitfullscreenchange', 'MSFullscreenChange'].forEach(ev => document.addEventListener(ev, () => {
      wakeCursor();
      if (fsElement() && !shownEnterHint) { shownEnterHint = true; toast('แตะ 2 ครั้งติดกันเพื่อออกจากโหมดเต็มจอ', 3500); }
      keepAwake();
    }));
    if (!fsElement()) toast('แตะหน้าจอ 1 ครั้งเพื่อเข้าโหมดเต็มจอ', 5000);

    /* ---------- กันจอดับ ---------- */
    const NS_WEBM = 'data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAJHEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHYTbuMU6uEElTDZ1OsggEeTbuMU6uEHFO7a1OsggIf7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsirXsYMPQkBNgI1MYXZmNjAuMTYuMTAwV0GNTGF2ZjYwLjE2LjEwMESJiECfQAAAAAAAFlSua8GuAQAAAAAAADjXgQFzxYhg7bQjE6EKdZyBACK1nIN1bmSIgQCGhVZfVlA4g4EBI+ODhB3NZQDgibCBELqBEJqBAhJUw2f8c3OgY8CAZ8iaRaOHRU5DT0RFUkSHjUxhdmY2MC4xNi4xMDBzc9ZjwItjxYhg7bQjE6EKdWfIoUWjh0VOQ09ERVJEh5RMYXZjNjAuMzEuMTAyIGxpYnZweGfIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDIuMDAwMDAwMDAwAB9DtnX754EAo6OBAACAEAIAnQEqEAAQAABHCIWFiIWEiAICAAwNYAD+/6tQgKOVgQH0ALEBAAEQEAAYABhYL/QACAAAo6OBA+iAEAIAnQEqEAAQAABHCIWFiIWEiAICAAwNYAD+/6tQgKOVgQXcALEBAAEQEAAYABhYL/QACAAAHFO7a6O7j7OBALeK94EB8YIBn/CBA7uQs4ID6LeK94EB8YIBn/CBPw==';
    const NS_MP4 = 'data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAM0bW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAB9AAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAl50cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAB9AAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAfQAAAAAAABAAAAAAHWbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAAAgABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABgW1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAUFzdGJsAAAAuXN0c2QAAAAAAAAAAQAAAKlhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAAL2F2Y0MBQsAK/+EAF2dCwAqmEXsBEAAAAwAQAAADAEDxImEYAQAFaMhCMsgAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAAKsAAACrAAAAAYc3R0cwAAAAAAAAABAAAABAAAIAAAAAAUc3RzcwAAAAAAAAABAAAAAQAAABxzdHNjAAAAAAAAAAEAAAABAAAABAAAAAEAAAAkc3RzegAAAAAAAAAAAAAABAAAApEAAAAJAAAACQAAAAkAAAAUc3RjbwAAAAAAAAABAAADZAAAAGJ1ZHRhAAAAWm1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALWlsc3QAAAAlqXRvbwAAAB1kYXRhAAAAAQAAAABMYXZmNjAuMTYuMTAwAAAACGZyZWUAAAK0bWRhdAAAAn8GBf//e9xF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxMDggMzFlMTlmOSAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjMgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0wIHJlZj0xNiBkZWJsb2NrPTE6MDowIGFuYWx5c2U9MHgxOjB4MTMxIG1lPXVtaCBzdWJtZT0xMCBwc3k9MSBwc3lfcmQ9MS4wMDowLjAwIG1peGVkX3JlZj0xIG1lX3JhbmdlPTI0IGNocm9tYV9tZT0xIHRyZWxsaXM9MiA4eDhkY3Q9MCBjcW09MCBkZWFkem9uZT0yMSwxMSBmYXN0X3Bza2lwPTEgY2hyb21hX3FwX29mZnNldD0tMiB0aHJlYWRzPTEgbG9va2FoZWFkX3RocmVhZHM9MSBzbGljZWRfdGhyZWFkcz0wIG5yPTAgZGVjaW1hdGU9MSBpbnRlcmxhY2VkPTAgYmx1cmF5X2NvbXBhdD0wIHN0aXRjaGFibGU9MSBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MCB3ZWlnaHRwPTAga2V5aW50PTI1MCBrZXlpbnRfbWluPTIgc2NlbmVjdXQ9NDAgaW50cmFfcmVmcmVzaD0wIHJjX2xvb2thaGVhZD02MCByYz1jcmYgbWJ0cmVlPTEgY3JmPTQwLjAgcWNvbXA9MC42MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjAwAIAAAAAKZYiCDeTFAAEgfAAAAAVBmhwb1AAAAAVBmioG9QAAAAVBmjsE9Q==';
    let wakeLock = null, noSleepVideo = null;

    // สำรอง: เล่นวิดีโอเงียบจิ๋ววนลูป (เบราว์เซอร์/ทีวีที่ไม่รองรับ Wake Lock หรือเปิดผ่าน http)
    function startNoSleepVideo() {
      if (!noSleepVideo) {
        const v = document.createElement('video');
        v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true');
        v.muted = true; v.loop = true;
        v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.02;pointer-events:none;z-index:-1';
        v.src = v.canPlayType('video/webm; codecs="vp8"') ? NS_WEBM : NS_MP4;
        document.body.appendChild(v);
        noSleepVideo = v;
      }
      if (noSleepVideo.paused) { const p = noSleepVideo.play(); if (p && p.catch) p.catch(() => {}); }
    }

    async function keepAwake() {
      if (document.visibilityState === 'hidden') return;
      if (navigator.wakeLock && navigator.wakeLock.request) {
        if (wakeLock && !wakeLock.released) return;
        try {
          wakeLock = await navigator.wakeLock.request('screen');
          wakeLock.addEventListener('release', () => { wakeLock = null; });
          return;
        } catch (_) { wakeLock = null; }
      }
      startNoSleepVideo();
    }

    keepAwake();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(); });
    ['click', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, keepAwake, { passive: true }));  // บางเบราว์เซอร์ต้องมีการแตะก่อน
    setInterval(keepAwake, 20000);   // ถ้าระบบปล่อยล็อกไปเอง (เช่น โหมดประหยัดแบตเตอรี่) จะขอใหม่อัตโนมัติ
  })();
  // หน้า TV ไม่ต้องล็อกอิน: ระบุร้านและจอจาก URL ?store=...&screen=...
  if (params.get('store')) StoreDB.useStore(params.get('store'));
  const screenId = params.get('screen') || '';
  const storeInfo = StoreDB.getStore();
  const screenInfo = StoreDB.getScreen(screenId);
  const ratio = params.get('ratio') || (screenInfo && screenInfo.ratio) || '16:9';

  function showOverlay(msg) {
    let ov = document.getElementById('tv-wait-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'tv-wait-overlay';
      ov.style.cssText = 'white-space:pre-line;position:fixed;inset:0;z-index:9999;background:#2D1B0F;color:#F6E4CA;display:flex;align-items:center;justify-content:center;text-align:center;font-family:Prompt,sans-serif;font-size:22px;padding:24px;';
      document.body.appendChild(ov);
    }
    ov.textContent = msg;
    ov.style.display = 'flex';
  }
  function hideOverlay() {
    const ov = document.getElementById('tv-wait-overlay');
    if (ov) ov.style.display = 'none';
  }
  if (!storeInfo || !screenInfo) {
    showOverlay('ไม่พบร้านหรือจอนี้ กรุณาตรวจสอบลิงก์ (?store=...&screen=...)');
    return;
  }

  // เทมเพลต "แคนวาสอิสระ": ใช้ตัวแสดงผลกลางแทนโครงเดิม
  if (CanvasRender.isCanvasTpl(screenInfo.templateId)) {
    const legacyRoot = document.getElementById('display-root');
    if (legacyRoot) legacyRoot.style.display = 'none';
    const holder = document.createElement('div');
    holder.className = 'cv-tv-root';
    const cvEl = document.createElement('div');
    holder.appendChild(cvEl);
    document.body.appendChild(holder);

    const [rw, rh] = String(ratio).split(':').map(Number);
    const ar = (rw && rh) ? rw / rh : 16 / 9;
    function fitCanvas() {
      // ขยาย/ย่อด้วยสัดส่วนเดิมเสมอ (contain) -> หน้าตาเหมือนกัน 100% ทุกจอ ทั้งมือถือ คอม และทีวี
      const w = Math.min(window.innerWidth, window.innerHeight * ar);
      cvEl.style.width = w + 'px';
      cvEl.style.height = (w / ar) + 'px';
    }
    function paintLetterbox(st) {
      // พื้นที่ว่างรอบผืนผ้าใบ (เมื่อสัดส่วนจอต่างจากที่ตั้งไว้) ใช้สีพื้นหลังของเทมเพลตแทนสีดำ/ครีม
      try {
        const bg = (st && ((st.pages && st.pages[0] && st.pages[0].bg) || st.bg)) || null;
        const c = bg && (bg.type === 'gradient' ? bg.color2 || bg.color : bg.color);
        if (c && /^#[0-9a-fA-F]{3,8}$/.test(c)) { document.documentElement.style.background = c; document.body.style.background = c; holder.style.background = c; }
      } catch (_) {}
    }
    fitCanvas();
    window.addEventListener('resize', fitCanvas);
    CanvasRender.watchSize(cvEl);

    let lastSig = null;
    function renderCanvasTV() {
      let st = StoreDB.getScreenState(screenId);
      if (st && st.kind === 'free-canvas') st = CanvasRender.normalizeDoc(st);
      if ((!st || st.kind !== 'free-canvas') && CanvasRender.templatePreset(screenInfo.templateId)) {
        st = CanvasRender.presetState(CanvasRender.templatePreset(screenInfo.templateId), { store: StoreDB.getStore(), products: StoreDB.getProducts() || [], videos: StoreDB.getVideos(), ar: ar });
      }
      if (!st || st.kind !== 'free-canvas') {
        lastSig = null;
        showOverlay(`${storeInfo.name} • ${screenInfo.name}\nรอการตั้งค่าเนื้อหาจากหลังบ้าน...`);
        return;
      }
      hideOverlay();
      paintLetterbox(st);
      const ctx = { store: StoreDB.getStore(), products: StoreDB.getProducts() || [], videos: StoreDB.getVideos(), live: true };
      const sig = JSON.stringify([st, ctx.store && ctx.store.logo, ctx.products, ctx.videos]);
      if (sig === lastSig) return; // ไม่มีอะไรเปลี่ยน ไม่ต้องวาดใหม่ (วิดีโอจะได้ไม่รีสตาร์ต)
      lastSig = sig;
      CanvasRender.play(cvEl, st, ctx);   // หลายหน้า: เล่นวนพร้อมเอฟเฟกต์ / หน้าเดียว: วาดนิ่ง
    }
    renderCanvasTV();
    StoreDB.subscribe(screenId, renderCanvasTV);
    return;
  }

  StoreDB.applyBrand(document.getElementById('brand-slot'), '.brand-title', '.brand-subtitle');

  const stage = document.getElementById('tv-display-stage');
  if (stage && ratio === '21:9') {
    stage.style.aspectRatio = '21 / 9';
  }

  const oldStyle = document.getElementById('tv-layout-fix');
  if (oldStyle) oldStyle.remove();

  const svgIcons = {
    cup: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h12l-1.5 13h-9L6 6z"/><path d="M5 6h14"/><path d="M9 10h6"/></svg>`,
    coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
    matcha: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    citrus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/></svg>`,
    cake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/></svg>`,
    croissant: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15c0-4 3.5-7 8-7s8 3 8 7c0 2-2 3-4 3H8c-2 0-4-1-4-3z"/><path d="M8 8.7V18"/><path d="M16 8.7V18"/></svg>`,
    water: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`
  };

  const assetFiles = [
    'Blueberry Soda.jpg',
    'Cappuccino.jpg',
    'Cocoa.jpg',
    'Green Tea.jpg',
    'Latte.jpg',
    'Lemon Soda.jpg',
    'Matcha Latte.jpg',
    'Pink Milk.jpg',
    'Red Soda.jpg',
    'Thai Tea.jpg'
  ];

  const nameToFile = {
    'ลาเต้เย็น': 'Latte.jpg',
    'คาปูชิโน่': 'Cappuccino.jpg',
    'มัทฉะลาเต้': 'Matcha Latte.jpg',
    'มัทฉะครีม': 'Matcha Latte.jpg',
    'ชาไทย': 'Thai Tea.jpg',
    'โกโก้': 'Cocoa.jpg',
    'ชาเขียว': 'Green Tea.jpg',
    'เลมอนโซดา': 'Lemon Soda.jpg',
    'นมชมพูสตรอว์เบอร์รี่': 'Pink Milk.jpg',
    'บลูเบอร์รี่โซดา': 'Blueberry Soda.jpg',
    'แดงโซดา': 'Red Soda.jpg',
    'สตรอว์เบอร์รี่โซดา': 'Red Soda.jpg'
  };

  const nameToSub = {
    'ลาเต้เย็น': 'Iced Latte',
    'อเมริกาโน่': 'Americano',
    'คาปูชิโน่': 'Cappuccino',
    'คาราเมลมัคคิอาโต': 'Caramel Macchiato',
    'มัทฉะลาเต้': 'Matcha Latte',
    'ชาไทย': 'Thai Tea',
    'โกโก้': 'Cocoa',
    'ชาเขียว': 'Green Tea',
    'เลมอนโซดา': 'Lemon Soda',
    'ยูซุโซดา': 'Yuzu Soda',
    'สตรอว์เบอร์รี่โซดา': 'Strawberry Soda',
    'นมชมพูสตรอว์เบอร์รี่': 'Strawberry Milk',
    'มัทฉะครีม': 'Matcha Cream',
    'เค้กช็อกโกแลต': 'Chocolate Cake',
    'ชีสเค้ก': 'Cheese Cake',
    'ครัวซองต์': 'Croissant',
    'บราวนี่': 'Brownie',
    'น้ำเปล่า': 'Drinking Water',
    'โซดา': 'Soda',
    'วิปครีม': 'Whipped Cream'
  };

  function getSubText(item) {
    if (item && item.sub) return item.sub;
    const name = ((item && item.name) || '').trim();
    if (nameToSub[name]) return nameToSub[name];
    for (const [k, v] of Object.entries(nameToSub)) {
      if (name.includes(k)) return v;
    }
    return '';
  }

  function getCandidateUrls(item) {
    if (!item) return [];
    const name = (item.name || '').trim();
    let filename = nameToFile[name] || '';
    if (!filename && item.image) {
      filename = String(item.image).split('/').pop();
    }
    if (!filename) {
      for (const [k, f] of Object.entries(nameToFile)) {
        if (name.includes(k)) {
          filename = f;
          break;
        }
      }
    }
    if (!filename || !assetFiles.includes(filename)) return [];

    const prefixes = ['assets/', './assets/', '../assets/', '/assets/'];
    const variants = [filename, filename.toLowerCase()];
    const urls = [];
    prefixes.forEach(p => {
      variants.forEach(v => {
        urls.push(encodeURI(p + v));
      });
    });
    return [...new Set(urls)];
  }

  function getIconSvg(key) {
    return svgIcons[key] || svgIcons.cup;
  }

  function extractYouTubeId(url) {
    if (!url || typeof url !== 'string') return '';
    const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }

  function resolveVideoCandidates(videoData) {
    if (videoData && typeof videoData === 'object') {
      const raw = videoData.url || videoData.src || videoData.videoUrl || videoData.file || '';
      if (raw) {
        const clean = String(raw).trim();
        if (/^https?:\/\//i.test(clean)) return [clean];
        const baseName = clean.split('/').pop();
        return [...new Set([
          encodeURI(clean),
          encodeURI('./' + clean.replace(/^\.?\//, '')),
          encodeURI('assets/' + baseName),
          encodeURI('./assets/' + baseName),
          encodeURI('../assets/' + baseName),
          encodeURI('/assets/' + baseName)
        ])];
      }
    }

    const localVideoFiles = ['promo.mp4', 'video.mp4', 'intro.mp4'];
    const prefixes = [
      './assets/',
      'assets/',
      '../assets/',
      '/assets/',
      './',
      '../'
    ];
    const candidates = [];
    localVideoFiles.forEach(f => {
      prefixes.forEach(p => candidates.push(encodeURI(p + f)));
    });
    return [...new Set(candidates)];
  }

  function getVideoBox() {
    const byId = document.getElementById('tv-video') || document.getElementById('tv-video-box') || document.querySelector('[data-tv-video]');
    if (byId) return byId;

    const stageRect = (stage || document.body).getBoundingClientRect();
    const maxRight = stageRect.left + stageRect.width * 0.45;

    const candidates = Array.from(document.querySelectorAll('div')).filter(d => {
      const st = window.getComputedStyle(d);
      const r = d.getBoundingClientRect();
      const hasBackdrop = st.backdropFilter && st.backdropFilter !== 'none';
      const isLeftSide = r.left < maxRight && r.width > 160 && r.height > 160;
      return hasBackdrop && isLeftSide;
    });

    return candidates.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      return (rb.width * rb.height) - (ra.width * ra.height);
    })[0] || null;
  }

  function mountVideoPlayer(videoData) {
    const box = getVideoBox();
    if (!box) return;
    if (!videoData || videoData.id === 'none') {
      const old = box.querySelector('.tv-live-video-host');
      if (old) old.remove();
      return;
    }

    const titleText = (videoData && videoData.title) || 'วิดีโอแนะนำร้าน';
    const vidTitle = document.getElementById('tv-video-title');
    if (vidTitle) vidTitle.textContent = titleText;

    let playerHost = box.querySelector('.tv-live-video-host');
    if (!playerHost) {
      playerHost = document.createElement('div');
      playerHost.className = 'tv-live-video-host';
      playerHost.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:10;pointer-events:auto;overflow:hidden;border-radius:inherit;background:transparent;';
      const curPos = window.getComputedStyle(box).position;
      if (!curPos || curPos === 'static') {
        box.style.position = 'relative';
      }
      box.appendChild(playerHost);
    }

    const rawUrl = (videoData && (videoData.url || videoData.src || videoData.videoUrl || videoData.file)) || '';
    const ytId = extractYouTubeId(String(rawUrl));
    if (ytId) {
      playerHost.style.background = '#120c08';
      playerHost.innerHTML = `
        <iframe
          src="https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=1&rel=0"
          title="${titleText}"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen
          style="width:100%;height:100%;border:0;display:block;"
        ></iframe>
      `;
      return;
    }

    const candidates = resolveVideoCandidates(videoData);
    if (!candidates.length) return;

    let idx = 0;
    const trySrc = () => {
      if (idx >= candidates.length) {
        playerHost.style.background = 'transparent';
        playerHost.innerHTML = `
          <div style="position:absolute;bottom:8px;left:8px;right:8px;background:rgba(30,18,10,0.72);color:#fff;font-size:9px;padding:4px 6px;border-radius:6px;text-align:center;pointer-events:none;">
            ไม่พบไฟล์ promo.mp4 ใน path ที่ลอง (${candidates.slice(0, 3).join(', ')})
          </div>
        `;
        return;
      }

      const url = candidates[idx++];
      playerHost.style.background = '#120c08';
      playerHost.innerHTML = `
        <video
          src="${url}"
          autoplay
          muted
          loop
          playsinline
          controls
          preload="auto"
          style="width:100%;height:100%;object-fit:cover;display:block;background:#120c08;"
        ></video>
      `;

      const vidEl = playerHost.querySelector('video');
      if (!vidEl) return;

      vidEl.addEventListener('error', trySrc, { once: true });
      vidEl.addEventListener('loadeddata', () => {
        vidEl.play().catch(() => {});
      }, { once: true });
    };

    trySrc();
  }

  function mountTvImages(container) {
    container.querySelectorAll('[data-tv-candidates]').forEach(holder => {
      const candidates = JSON.parse(holder.getAttribute('data-tv-candidates') || '[]');
      const fallbackIcon = holder.getAttribute('data-fallback-icon') || 'cup';
      const altText = holder.getAttribute('data-alt') || '';
      const mode = holder.getAttribute('data-mode') || 'card';
      const zoom = parseFloat(holder.getAttribute('data-zoom') || '1.35');

      if (!candidates.length) return;

      let idx = 0;
      const tryNext = () => {
        if (idx >= candidates.length) {
          if (mode === 'card') {
            holder.innerHTML = `<span style="width:18px;height:18px;color:#5E3419;display:flex;align-items:center;justify-content:center;">${getIconSvg(fallbackIcon)}</span>`;
          } else {
            holder.outerHTML = `<span style="width:12px;height:12px;color:#5E3419;display:inline-flex;align-items:center;justify-content:center;">${getIconSvg(fallbackIcon)}</span>`;
          }
          return;
        }
        const url = candidates[idx++];
        const testImg = new Image();
        testImg.onload = () => {
          if (!holder.isConnected) return;
          if (mode === 'card') {
            holder.innerHTML = `<img src="${url}" alt="${altText}" style="max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;transform:scale(${zoom});transform-origin:center center;mix-blend-mode:multiply;background:transparent;display:block;pointer-events:none;">`;
          } else {
            holder.outerHTML = `<img src="${url}" alt="${altText}" style="width:14px;height:18px;object-fit:contain;mix-blend-mode:multiply;background:transparent;flex-shrink:0;">`;
          }
        };
        testImg.onerror = tryNext;
        testImg.src = url;
      };

      tryNext();
    });
  }

  function renderTvVisual(item, zoom) {
    const urls = getCandidateUrls(item);
    const frameStyle = 'width:100%;flex:1 1 auto;min-height:0;padding:1px;background:transparent;border:none;box-shadow:none;overflow:hidden;display:flex;align-items:center;justify-content:center;position:relative;';
    if (!urls.length) {
      return `<div class="tv-photo-frame" style="${frameStyle}"><span style="width:18px;height:18px;color:#5E3419;display:flex;align-items:center;justify-content:center;">${getIconSvg(item.icon)}</span></div>`;
    }
    const safeAttr = JSON.stringify(urls).replace(/"/g, '&quot;');
    return `
      <div class="tv-photo-frame" style="${frameStyle}" data-mode="card" data-zoom="${zoom}" data-tv-candidates="${safeAttr}" data-fallback-icon="${item.icon || 'cup'}" data-alt="${item.name || ''}">
        <span style="width:18px;height:18px;color:#5E3419;display:flex;align-items:center;justify-content:center;">${getIconSvg(item.icon)}</span>
      </div>
    `;
  }

  const fallbackState = {
    video: { title: 'วิดีโอแนะนำร้าน', url: '' },
    beverages: [
      { icon: 'coffee', name: 'ลาเต้เย็น', sub: 'Iced Latte', price: '75.-' },
      { icon: 'coffee', name: 'อเมริกาโน่', sub: 'Americano', price: '65.-' },
      { icon: 'coffee', name: 'คาปูชิโน่', sub: 'Cappuccino', price: '75.-' },
      { icon: 'matcha', name: 'มัทฉะลาเต้', sub: 'Matcha Latte', price: '85.-' },
      { icon: 'cup', name: 'ชาไทย', sub: 'Thai Tea', price: '65.-' },
      { icon: 'cup', name: 'โกโก้', sub: 'Cocoa', price: '70.-' },
      { icon: 'matcha', name: 'ชาเขียว', sub: 'Green Tea', price: '65.-' },
      { icon: 'citrus', name: 'เลมอนโซดา', sub: 'Lemon Soda', price: '65.-' },
      { icon: 'citrus', name: 'ยูซุโซดา', sub: 'Yuzu Soda', price: '70.-' },
      { icon: 'citrus', name: 'สตรอว์เบอร์รี่โซดา', sub: 'Strawberry Soda', price: '70.-' }
    ],
    bakery: [
      { icon: 'cake', name: 'เค้กช็อกโกแลต', sub: 'Chocolate Cake', price: '95.-' },
      { icon: 'cake', name: 'ชีสเค้ก', sub: 'Cheese Cake', price: '100.-' },
      { icon: 'croissant', name: 'ครัวซองต์', sub: 'Croissant', price: '80.-' },
      { icon: 'cake', name: 'บราวนี่', sub: 'Brownie', price: '75.-' }
    ],
    recommended: [
      { icon: 'coffee', name: 'คาราเมลมัคคิอาโต', sub: 'Caramel Macchiato', price: '85.-' },
      { icon: 'cup', name: 'นมชมพูสตรอว์เบอร์รี่', sub: 'Strawberry Milk', price: '75.-' },
      { icon: 'matcha', name: 'มัทฉะครีม', sub: 'Matcha Cream', price: '95.-' }
    ],
    others: [
      { icon: 'water', name: 'น้ำเปล่า', sub: 'Drinking Water', price: '15.-' },
      { icon: 'water', name: 'โซดา', sub: 'Soda', price: '20.-' },
      { icon: 'cake', name: 'วิปครีม', sub: 'Whipped Cream', price: '15.-' }
    ]
  };

  function getRightMenuBoxes() {
    const stageRect = (stage || document.body).getBoundingClientRect();
    const minLeft = stageRect.left + stageRect.width * 0.25;

    const candidates = Array.from(document.querySelectorAll('div')).filter(d => {
      const st = window.getComputedStyle(d);
      const r = d.getBoundingClientRect();
      const hasBackdrop = st.backdropFilter && st.backdropFilter !== 'none';
      const isRightSide = r.left >= minLeft && r.width > 120 && r.height > 60;
      if (!hasBackdrop || !isRightSide) return false;

      const insideAnotherGlass = d.parentElement && d.parentElement.closest('div') && Array.from(d.parentElement.querySelectorAll('div')).some(sib => {
        if (sib === d || !sib.contains(d)) return false;
        const sSt = window.getComputedStyle(sib);
        return sSt.backdropFilter && sSt.backdropFilter !== 'none';
      });
      return !insideAnotherGlass;
    });

    candidates.forEach(box => {
      box.querySelectorAll('.tv-clean-inner').forEach(old => old.remove());
    });

    const sorted = candidates.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const rowDiff = ra.top - rb.top;
      if (Math.abs(rowDiff) > 40) return rowDiff;
      return ra.left - rb.left;
    });

    return {
      beveragesBox: document.getElementById('tv-beverages') || sorted[0] || null,
      bakeryBox: document.getElementById('tv-bakery') || sorted[1] || null,
      recommendedBox: document.getElementById('tv-recommended') || sorted[2] || null,
      othersBox: document.getElementById('tv-others') || sorted[3] || null
    };
  }

  function prepareHost(el, slotName) {
    if (!el) return null;
    if (el.id === `tv-${slotName}`) {
      el.style.background = 'transparent';
      el.style.overflow = 'visible';
      return el;
    }
    let inner = el.querySelector(`.tv-clean-inner[data-slot="${slotName}"]`);
    if (!inner) {
      inner = document.createElement('div');
      inner.className = 'tv-clean-inner';
      inner.setAttribute('data-slot', slotName);
      el.style.overflow = 'visible';
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.justifyContent = 'center';
      el.appendChild(inner);
    }
    return inner;
  }

  function adjustTopBottomBalance(boxes) {
    [boxes.beveragesBox, boxes.bakeryBox].forEach(topBox => {
      if (!topBox) return;
      topBox.style.overflow = 'visible';
      topBox.style.paddingBottom = '10px';
      topBox.style.transform = 'translateY(4px)';
      topBox.style.transformOrigin = 'top center';

      const prevEl = topBox.previousElementSibling;
      if (prevEl && prevEl.getBoundingClientRect().height < 70) {
        prevEl.style.transform = 'translateY(3px)';
      }
    });

    [boxes.recommendedBox, boxes.othersBox].forEach(botBox => {
      if (!botBox) return;
      botBox.style.transform = 'translateY(7px) scale(0.92)';
      botBox.style.transformOrigin = 'bottom center';

      const prevEl = botBox.previousElementSibling;
      if (prevEl && prevEl.getBoundingClientRect().height < 70) {
        prevEl.style.position = 'relative';
        prevEl.style.zIndex = '5';
        prevEl.style.transform = 'translateY(7px)';
      }
    });
  }

  function renderTV() {
    const saved = StoreDB.getScreenState(screenId);
    if (!saved) {
      showOverlay(`${storeInfo.name} • ${screenInfo.name}\nรอการตั้งค่าเนื้อหาจากหลังบ้าน...`);
      return;
    }
    hideOverlay();

    const data = {
      video: saved.video || null,
      beverages: Array.isArray(saved && saved.beverages) && saved.beverages.length ? saved.beverages : fallbackState.beverages,
      bakery: Array.isArray(saved && saved.bakery) && saved.bakery.length ? saved.bakery : fallbackState.bakery,
      recommended: Array.isArray(saved && saved.recommended) && saved.recommended.length ? saved.recommended : fallbackState.recommended,
      others: Array.isArray(saved && saved.others) && saved.others.length ? saved.others : fallbackState.others
    };

    mountVideoPlayer(data.video);

    const boxes = getRightMenuBoxes();
    adjustTopBottomBalance(boxes);
    const { beveragesBox, bakeryBox, recommendedBox, othersBox } = boxes;

    const fillGrid = (rawHost, slotName, list, zoom, cols, limit) => {
      const box = prepareHost(rawHost, slotName);
      if (!box) return;
      const items = list.slice(0, limit);
      box.style.cssText = `width:100%;height:100%;padding:2px 4px;overflow:visible;display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:2px 4px;align-items:stretch;justify-items:center;background:transparent;box-sizing:border-box;`;
      box.innerHTML = items.map(item => {
        const sub = getSubText(item);
        return `
          <div class="tv-item" style="background:transparent;border:none;box-shadow:none;padding:0;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:1px;text-align:center;min-width:0;width:100%;height:100%;">
            ${renderTvVisual(item, zoom)}
            <div class="tv-text-zone" style="flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:0.5px;width:100%;padding-bottom:1px;z-index:2;background:transparent;">
              <div class="tv-item-name" style="font-size:8.4px;font-weight:800;color:#3E2414;line-height:1.05;width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px rgba(255,255,255,0.92);">${item.name || ''}</div>
              <div class="tv-item-sub" style="font-size:6.6px;font-weight:600;color:#5C3A21;line-height:1.05;width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px rgba(255,255,255,0.92);">${sub}</div>
              <div class="tv-item-price" style="background:#5E3419;color:#FFFDF9;font-size:7.6px;font-weight:700;padding:0 6px;border-radius:99px;line-height:1.25;margin-top:0.5px;">${item.price || ''}</div>
            </div>
          </div>
        `;
      }).join('');
      mountTvImages(box);
    };

    fillGrid(beveragesBox, 'beverages', data.beverages, 1.35, 5, 10);
    fillGrid(bakeryBox, 'bakery', data.bakery, 1.35, 2, 4);
    fillGrid(recommendedBox, 'recommended', data.recommended, 1.3, 3, 3);

    const othersHost = prepareHost(othersBox, 'others');
    if (othersHost) {
      const items = data.others.slice(0, 3);
      othersHost.style.cssText = 'width:100%;height:100%;padding:4px 8px;overflow:hidden;display:flex;flex-direction:column;justify-content:center;gap:4px;background:transparent;box-sizing:border-box;';
      othersHost.innerHTML = items.map(item => {
        const sub = getSubText(item);
        const urls = getCandidateUrls(item);
        const safeAttr = JSON.stringify(urls).replace(/"/g, '&quot;');
        const leadEl = urls.length
          ? `<span data-mode="row" data-tv-candidates="${safeAttr}" data-fallback-icon="${item.icon || 'cup'}" data-alt="${item.name || ''}"><span style="width:12px;height:12px;color:#5E3419;display:inline-flex;">${getIconSvg(item.icon)}</span></span>`
          : `<span style="width:12px;height:12px;color:#5E3419;display:inline-flex;">${getIconSvg(item.icon)}</span>`;
        return `
          <div class="tv-other-row" style="display:flex;align-items:center;justify-content:space-between;gap:6px;background:transparent;padding:1px 2px;font-size:8px;font-weight:700;color:#3E2414;line-height:1.1;min-width:0;">
            <span class="tv-other-left" style="display:flex;align-items:center;gap:4px;min-width:0;flex:1 1 auto;">
              ${leadEl}
              <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.name || ''}</span>
              <small style="font-size:6.4px;font-weight:600;color:#5C3A21;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${sub}</small>
            </span>
            <strong style="color:#5E3419;font-size:8.2px;white-space:nowrap;flex-shrink:0;">${item.price || ''}</strong>
          </div>
        `;
      }).join('');
      mountTvImages(othersHost);
    }
  }

  renderTV();

  // อัปเดตสดเมื่อหลังบ้านแก้ไข (ต่อ Firebase แล้วจะเป็น onSnapshot)
  StoreDB.subscribe(screenId, renderTV);
});
