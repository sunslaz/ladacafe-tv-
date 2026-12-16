/* =====================================================================
   stage.js — ล็อกขนาดหน้าเว็บหลังบ้านให้เท่ากันทุกอุปกรณ์
   หน้าเว็บถูกออกแบบบน "เวที" ขนาดคงที่ (STAGE_W × STAGE_H)
   แล้วย่อ/ขยายทั้งก้อนให้พอดีจอ (โทรศัพท์ / แท็บเล็ต / เดสก์ท็อป)
   อยากเปลี่ยนขนาดเวที แก้เลข 2 ตัวนี้ที่เดียว:
   ===================================================================== */
(function () {
  const STAGE_W = 800;
  const STAGE_H = 450;

  const style = document.createElement('style');
  style.id = 'stage-style';
  document.head.appendChild(style);

  function apply() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const root = document.documentElement;

    // แนวตั้ง: ไม่ย่อเวที เพื่อให้ขึ้นข้อความ "กรุณาหมุนหน้าจอ" ตามเดิม
    if (vw < vh) {
      root.classList.remove('stage-on');
      style.textContent = '';
      return;
    }

    const s = Math.min(vw / STAGE_W, vh / STAGE_H);
    const left = Math.round((vw - STAGE_W * s) / 2);
    const top = Math.round((vh - STAGE_H * s) / 2);
    root.classList.add('stage-on');
    style.textContent = `
      html.stage-on { width: 100%; height: 100%; overflow: hidden; background: #1F140B; }
      html.stage-on body {
        position: absolute; left: ${left}px; top: ${top}px;
        width: ${STAGE_W}px; height: ${STAGE_H}px;
        transform: scale(${s}); transform-origin: 0 0;
        overflow: hidden; margin: 0;
      }
      html.stage-on .app-container { min-height: 0; height: 100%; }
      html.stage-on .sidebar { overflow-y: auto; }
      html.stage-on .main-workspace { min-height: 0; overflow-y: auto; }
    `;
  }

  apply();
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', () => setTimeout(apply, 150));
})();
