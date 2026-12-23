/* =====================================================================
   stage.js — ปรับหน้าเว็บให้พอดีทุกหน้าจออัตโนมัติ
   หลักการ: ใช้ "หน้าจอเสมือน" ที่ออกแบบไว้ 800 x 450 แล้วขยาย/ย่อด้วยสัดส่วนเดียวกัน
   (หน้าจอใหญ่ขึ้น = ทุกอย่างใหญ่ตาม ไม่เหลือนิดเดียว)
   ต่างจากเดิม: ไม่ล็อกอัตราส่วน 16:9 อีกต่อไป — พื้นที่ที่เหลือ (จอยาวกว่า/สูงกว่า)
   จะถูกใช้เป็นพื้นที่ทำงานเพิ่ม ไม่มีแถบดำข้างหรือบน-ล่าง
   แนวตั้งบนมือถือยังขอให้หมุนจอ (เหมือนเดิม) เพราะหน้าแอดมินออกแบบเป็นแนวนอน
   ===================================================================== */
(function () {
  const BASE_W = 800;   // ความกว้างเสมือนขั้นต่ำ
  const BASE_H = 450;   // ความสูงเสมือนขั้นต่ำ
  const MAX_ASPECT = 2.6; // จอยาวมากเกินนี้ (เช่น 32:9) จะจำกัดความกว้างเสมือน แล้วจัดกึ่งกลาง

  // ---- โหมดโทรศัพท์: ตรวจจากจอสัมผัส + จอเล็ก (แท็บเล็ต/คอมไม่เข้าเงื่อนไข จึงเหมือนเดิมทุกประการ) ----
  // ทดสอบบังคับได้ด้วย ?ui=phone หรือ ?ui=desktop (จำไว้ในแท็บนั้น)
  const PHONE_W = 600, PHONE_H = 312;   // ขนาดเสมือนของมือถือ: เล็กกว่าเดิม = ทุกอย่างขยายใหญ่ขึ้นราว 40%
  const q = new URLSearchParams(location.search).get('ui');
  if (q === 'phone' || q === 'desktop') { try { sessionStorage.setItem('ui-mode', q); } catch (_) {} }
  function isPhone() {
    let force = null; try { force = sessionStorage.getItem('ui-mode'); } catch (_) {}
    if (force === 'phone') return true;
    if (force === 'desktop') return false;
    const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    return !!coarse && Math.min(window.innerWidth, window.innerHeight) <= 600;
  }
  const cssHref = (document.currentScript && document.currentScript.src || '').replace(/js\/stage\.js.*$/, 'css/mobile.css');
  let mobileLink = null;
  function setPhone(on) {
    document.documentElement.classList.toggle('phone-on', on);
    if (on && !mobileLink && cssHref) { mobileLink = document.createElement('link'); mobileLink.rel = 'stylesheet'; mobileLink.href = cssHref; mobileLink.addEventListener('load', () => window.dispatchEvent(new Event('resize'))); document.head.appendChild(mobileLink); }
  }

  const style = document.createElement('style');
  style.id = 'stage-style';
  document.head.appendChild(style);

  function apply() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const root = document.documentElement;

    // แนวตั้ง: ปิดโหมดนี้ (หน้าเว็บมีข้อความให้หมุนจอบนมือถืออยู่แล้ว)
    if (vw < vh) {
      setPhone(false);
      root.classList.remove('stage-on');
      style.textContent = '';
      return;
    }

    // สเกลเดียวกันทั้งแนวกว้างและแนวสูง = สัดส่วนของทุกอย่างเหมือนเดิม 100%
    const phone = isPhone(); setPhone(phone);
    const s = phone ? Math.min(vw / PHONE_W, vh / PHONE_H) : Math.min(vw / BASE_W, vh / BASE_H);
    let W = vw / s, H = vh / s;
    let left = 0;
    if (W / H > MAX_ASPECT) { W = H * MAX_ASPECT; left = Math.round((vw - W * s) / 2); }

    root.classList.add('stage-on');
    style.textContent = `
      html.stage-on { width: 100%; height: 100%; overflow: hidden; background: #F5EFE3; }
      html.stage-on body {
        position: absolute; left: ${left}px; top: 0;
        width: ${W.toFixed(2)}px; height: ${H.toFixed(2)}px;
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
