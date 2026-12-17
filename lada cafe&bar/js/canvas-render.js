/* =====================================================================
   canvas-render.js — ตัวแสดงผลเทมเพลต "แคนวาสอิสระ" (Free Canvas) v2
   ใช้ร่วมกันทั้งหน้าแก้ไข (canvas-editor) และหน้าทีวี (tv-display)
   พิกัดบล็อกเป็น % ของจอ (x,y,w,h) / ขนาดตัวอักษรเป็นหน่วย u (1% ความกว้างจอ)
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- ข้อมูลคงที่ ---------- */
  const FONTS = {
    prompt: "'Prompt', sans-serif", kanit: "'Kanit', 'Prompt', sans-serif", mitr: "'Mitr', 'Prompt', sans-serif",
    sarabun: "'Sarabun', 'Prompt', sans-serif", pridi: "'Pridi', 'Prompt', serif", chonburi: "'Chonburi', 'Prompt', serif",
    itim: "'Itim', 'Prompt', cursive", sriracha: "'Sriracha', 'Prompt', cursive", pattaya: "'Pattaya', 'Prompt', sans-serif",
    mali: "'Mali', 'Prompt', cursive", bai: "'Bai Jamjuree', 'Prompt', sans-serif", anton: "'Anton', 'Prompt', sans-serif",
    bebas: "'Bebas Neue', 'Prompt', sans-serif", lobster: "'Lobster', 'Prompt', cursive", pacifico: "'Pacifico', 'Prompt', cursive",
    playfair: "'Playfair Display', 'Prompt', serif"
  };
  const FONT_LABELS = {
    prompt: 'Prompt (มาตรฐาน)', kanit: 'Kanit (หนาเรียบ)', mitr: 'Mitr (กลมเด่น)', sarabun: 'Sarabun (ทางการ)',
    pridi: 'Pridi (มีหัว/เชิง)', chonburi: 'Chonburi (โปสเตอร์หนา)', itim: 'Itim (ลายมือ)', sriracha: 'Sriracha (พู่กัน)',
    pattaya: 'Pattaya (ป้ายร้านสนุก)', mali: 'Mali (น่ารัก)', bai: 'Bai Jamjuree (โมเดิร์น)', anton: 'Anton (อังกฤษหนาแคบ)',
    bebas: 'Bebas Neue (อังกฤษพาดหัว)', lobster: 'Lobster (อังกฤษเขียนมือ)', pacifico: 'Pacifico (อังกฤษสบายๆ)', playfair: 'Playfair (อังกฤษหรู)'
  };
  const BLOCK_LABELS = {
    text: 'ข้อความ', logo: 'โลโก้ร้าน', image: 'รูปภาพ', video: 'วิดีโอ', menu: 'เมนู', shape: 'กล่องสี',
    sticker: 'สติกเกอร์', badge: 'ป้าย/ป้ายโปร', clock: 'นาฬิกา/วันที่', ticker: 'ข้อความวิ่ง', countdown: 'นับถอยหลัง',
    slideshow: 'สไลด์รูป', qr: 'QR Code'
  };
  const BLOCK_INFO = [
    ['text', 'T', 'ข้อความ', 'พาดหัว คำบรรยาย ใส่ขอบ/เงา/ไล่สีได้'],
    ['badge', '★', 'ป้ายโปรโมชัน', 'ดาวระเบิด ริบบิ้น ป้ายราคา ฟองคำพูด'],
    ['sticker', '☺', 'สติกเกอร์', 'อีโมจิอาหาร เครื่องดื่ม ตกแต่ง'],
    ['image', '▣', 'รูปภาพ', 'อัปโหลด ใส่ฟิลเตอร์ กรอบรูปทรงต่างๆ'],
    ['slideshow', '▦', 'สไลด์รูป', 'หลายรูปเปลี่ยนอัตโนมัติ'],
    ['video', '▶', 'วิดีโอ', 'เลือกจากคลังวิดีโอของร้าน'],
    ['menu', '☰', 'เมนู', 'เลือกรายการ แสดงแบบช่อง/บรรทัด'],
    ['logo', 'L', 'โลโก้ร้าน', 'ดึงจากหน้าตั้งค่า'],
    ['ticker', '↔', 'ข้อความวิ่ง', 'แถบประกาศวิ่งซ้าย-ขวา'],
    ['countdown', '⏱', 'นับถอยหลัง', 'โปรโมชันหมดเวลาใน...'],
    ['clock', '🕒', 'นาฬิกา/วันที่', 'เวลาสดและวันที่ภาษาไทย'],
    ['qr', '▩', 'QR Code', 'ลิงก์ LINE/Facebook/เมนู'],
    ['shape', '■', 'กล่องสี', 'แผ่นพื้นหลัง กรอบ ไล่สี']
  ];
  const MASKS = (function () {
    const star = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 20 : 50, a = -Math.PI / 2 + i * Math.PI / 5;
      star.push((50 + r * Math.cos(a)).toFixed(1) + '% ' + (50 + r * Math.sin(a)).toFixed(1) + '%');
    }
    return {
      none: '', ellipse: 'ellipse(50% 50% at 50% 50%)', diamond: 'polygon(50% 0,100% 50%,50% 100%,0 50%)',
      hexagon: 'polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%)', triangle: 'polygon(50% 0,100% 100%,0 100%)',
      pentagon: 'polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%)', star: 'polygon(' + star.join(',') + ')',
      arrow: 'polygon(0 20%,60% 20%,60% 0,100% 50%,60% 100%,60% 80%,0 80%)'
    };
  })();
  const MASK_LABELS = { none: 'ไม่มี (สี่เหลี่ยม)', ellipse: 'วงกลม/วงรี', diamond: 'เพชร', hexagon: 'หกเหลี่ยม', triangle: 'สามเหลี่ยม', pentagon: 'ห้าเหลี่ยม', star: 'ดาว', arrow: 'ลูกศร' };
  const ANIM_GROUPS = [
    ['วนลูป', [['pulse', 'เต้นตุบๆ'], ['bounce', 'เด้ง'], ['float', 'ลอยขึ้นลง'], ['shake', 'สั่น'], ['swing', 'แกว่ง'], ['spin', 'หมุนรอบตัว'], ['blink', 'กะพริบ'], ['heartbeat', 'หัวใจเต้น'], ['wiggle', 'ส่ายไปมา'], ['glowpulse', 'สว่างวาบ']]],
    ['เข้าฉาก (เล่นครั้งเดียว)', [['fadeIn', 'ค่อยๆ ชัด'], ['zoomIn', 'ซูมเข้า'], ['popIn', 'เด้งเข้า'], ['slideLeft', 'เลื่อนจากซ้าย'], ['slideRight', 'เลื่อนจากขวา'], ['slideUp', 'เลื่อนจากล่าง'], ['slideDown', 'เลื่อนจากบน'], ['flipIn', 'พลิกเข้า']]]
  ];
  const STICKER_CATS = [
    ['โปรโมชัน', '🔥 ⭐ 🌟 ✨ 💥 💯 🆕 🎉 🎊 🎁 🏷️ 💰 🔔 📢 👑 ❤️ 💖 ⚡ 🎈 🏆 👍 😋 🤤 🥳 🤩'],
    ['เครื่องดื่ม', '☕ 🍵 🧋 🥤 🍹 🍸 🍷 🍺 🥂 🧃 🍼 🥛 🫖 🧊 🍶 🍾'],
    ['ขนม', '🍰 🎂 🧁 🥐 🍩 🍪 🍫 🍬 🍭 🍦 🍨 🍧 🥧 🍮 🍯 🍞 🥨 🥯 🍡 🥞'],
    ['อาหาร', '🍔 🍟 🍕 🌭 🌮 🌯 🥪 🍜 🍝 🍣 🍱 🍛 🥗 🍳 🧇 🥓 🍗 🍖 🥩 🍤 🥟 🍲 🥘 🍚'],
    ['ผลไม้', '🍓 🍒 🍑 🍋 🍊 🍎 🍉 🍇 🍍 🥭 🍌 🥝 🍈 🫐 🥥 🌽'],
    ['สัญลักษณ์', '✅ ❌ ➡️ ⬅️ ⬆️ ⬇️ ❗ ❓ 💬 📍 📞 📶 🕒 🚗 🅿️ 📷 🎵 🌐 ♻️ 🚭'],
    ['ธรรมชาติ/เทศกาล', '🌸 🌺 🌻 🌿 🍀 🌴 🌈 ☀️ 🌙 ❄️ ☔ 🎄 🎅 🎃 🧧 🐉 🎆 🪔 🦋 🌊']
  ].map(([name, s]) => [name, s.split(' ')]);
  const BADGE_PRESETS = [
    { name: 'ลดราคา!', o: { kind: 'burst', text: 'ลดราคา!', fill: '#FFD400', fgrad: false, color: '#D90429', font: 'chonburi', size: 2.6, anim: 'pulse', animSpeed: 1.2 } },
    { name: 'NEW', o: { kind: 'circle', text: 'NEW', fill: '#22C55E', fill2: '#15803D', fgrad: true, color: '#FFFFFF', font: 'anton', size: 3.4, sw: 0.3, sc: '#FFFFFF', anim: 'bounce', animSpeed: 1.2 } },
    { name: 'HOT', o: { kind: 'burst', text: 'HOT', fill: '#FF7A00', fill2: '#E11D48', fgrad: true, color: '#FFFFFF', font: 'anton', size: 3.6, anim: 'heartbeat', animSpeed: 1.1 } },
    { name: '-50%', o: { kind: 'ribbon', text: '-50%', fill: '#E11D48', color: '#FFFFFF', font: 'anton', size: 4, sw: 0.25, sc: '#FFFFFF' } },
    { name: '1 แถม 1', o: { kind: 'pill', text: '1 แถม 1', fill: '#7C3AED', fill2: '#DB2777', fgrad: true, color: '#FFFFFF', font: 'mitr', size: 2.4, anim: 'wiggle', animSpeed: 1.6 } },
    { name: 'แนะนำ', o: { kind: 'ribbon', text: 'เมนูแนะนำ', fill: '#F59E0B', fill2: '#B45309', fgrad: true, color: '#FFFFFF', font: 'mitr', size: 2.2 } },
    { name: 'ราคาพิเศษ', o: { kind: 'tag', text: 'ราคา\n59.-', fill: '#FFFFFF', color: '#B91C1C', font: 'chonburi', size: 2.6, sw: 0.3, sc: '#B91C1C', rot: -8 } },
    { name: 'อร่อยมาก!', o: { kind: 'bubble', text: 'อร่อยมาก!', fill: '#FDE68A', color: '#9A3412', font: 'pattaya', size: 2.4, sw: 0.3, sc: '#9A3412', anim: 'float', animSpeed: 2.2 } }
  ];

  const assetFiles = ['Blueberry Soda.jpg', 'Cappuccino.jpg', 'Cocoa.jpg', 'Green Tea.jpg', 'Latte.jpg', 'Lemon Soda.jpg', 'Matcha Latte.jpg', 'Pink Milk.jpg', 'Red Soda.jpg', 'Thai Tea.jpg'];
  const nameToFile = {
    'ลาเต้เย็น': 'Latte.jpg', 'คาปูชิโน่': 'Cappuccino.jpg', 'มัทฉะลาเต้': 'Matcha Latte.jpg', 'มัทฉะครีม': 'Matcha Latte.jpg',
    'ชาไทย': 'Thai Tea.jpg', 'โกโก้': 'Cocoa.jpg', 'ชาเขียว': 'Green Tea.jpg', 'เลมอนโซดา': 'Lemon Soda.jpg',
    'นมชมพูสตรอว์เบอร์รี่': 'Pink Milk.jpg', 'บลูเบอร์รี่โซดา': 'Blueberry Soda.jpg', 'แดงโซดา': 'Red Soda.jpg', 'สตรอว์เบอร์รี่โซดา': 'Red Soda.jpg'
  };
  const ICON_CUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h12l-1.5 13h-9L6 6z"/><path d="M5 6h14"/><path d="M9 10h6"/></svg>';
  const ICON_CAKE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M12 8v3"/></svg>';

  /* ---------- ตัวช่วย ---------- */
  function productImageUrl(item) {
    const name = String((item && item.name) || '').trim();
    let f = nameToFile[name] || '';
    if (!f && item && item.image) f = String(item.image).split('/').pop();
    if (!f) { for (const [k, v] of Object.entries(nameToFile)) { if (name.includes(k)) { f = v; break; } } }
    return f && assetFiles.includes(f) ? encodeURI('../assets/' + f) : '';
  }
  function uid() { return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function mk(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function num(v, d) { const n = Number(v); return isFinite(n) && v !== '' && v != null ? n : d; }
  const U = (n) => `calc(var(--u) * ${num(n, 0)})`;
  function safeColor(c, d) {
    c = String(c == null ? '' : c).trim();
    return (/^#[0-9a-fA-F]{3,8}$/.test(c) || /^rgba?\([\d\s.,%]+\)$/.test(c)) ? c : d;
  }
  function rgba(c, a) {
    let h = safeColor(c, '#000000');
    if (h[0] !== '#') return h;
    h = h.slice(1);
    if (h.length === 3) h = h.split('').map(x => x + x).join('');
    const n = parseInt(h.slice(0, 6), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  function hex6(c, d) { c = safeColor(c, d); if (c[0] !== '#') return d.replace('#', ''); c = c.slice(1); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return c.slice(0, 6); }
  const jc = (a) => a === 'center' ? 'center' : (a === 'right' ? 'flex-end' : 'flex-start');
  const ai = (v) => v === 'top' ? 'flex-start' : (v === 'bottom' ? 'flex-end' : 'center');
  const cssUrl = (s) => String(s).replace(/["\\\n\r]/g, '');

  /* ---------- ค่าเริ่มต้นของบล็อก ---------- */
  function newBlock(type, ctx) {
    const ar = (ctx && ctx.ar) || 16 / 9;
    const sq = (w) => Math.round(w * ar * 10) / 10; // สูง % ให้เป็นจัตุรัส
    const base = { id: uid(), type, opacity: 100 };
    switch (type) {
      case 'text': return { ...base, x: 30, y: 40, w: 40, h: 14, text: 'ข้อความใหม่', size: 3.5, color: '#FFFFFF', weight: 600, align: 'center', valign: 'middle', font: 'prompt', tshadow: 'none' };
      case 'logo': return { ...base, x: 3, y: 4, w: 20, h: 16, size: 4, color: '#FFFFFF' };
      case 'image': return { ...base, x: 30, y: 25, w: 30, h: 45, src: '', fit: 'cover', radius: 1.2 };
      case 'video': { const v = ((ctx && ctx.videos) || [])[0]; return { ...base, x: 62, y: 20, w: 34, h: 40, videoId: v ? v.id : '', radius: 1.2, vfit: 'cover' }; }
      case 'menu': { const ids = ((ctx && ctx.products) || []).slice(0, 6).map(p => p.id);
        return { ...base, x: 4, y: 24, w: 54, h: 62, title: 'เมนูแนะนำ', titleColor: '#F6D9A8', textColor: '#FFFFFF', priceColor: '#F6D9A8', cell: 'dark', showPrice: true, items: ids, layout: 'grid' }; }
      case 'shape': return { ...base, x: 35, y: 30, w: 30, h: 30, color: '#FFFFFF', color2: '#FFD27A', fgrad: false, angle: 135, opacity: 15, radius: 1.5 };
      case 'sticker': return { ...base, x: 44, y: 30, w: 12, h: sq(12), emoji: '⭐' };
      case 'badge': return { ...base, x: 40, y: 25, w: 18, h: sq(18), kind: 'burst', text: 'SALE', size: 3.2, color: '#FFFFFF', fill: '#E11D48', fill2: '#F97316', fgrad: false, sw: 0, sc: '#FFFFFF', font: 'anton', weight: 700, align: 'center', valign: 'middle' };
      case 'clock': return { ...base, x: 70, y: 3, w: 27, h: 12, mode: 'both', size: 4, color: '#FFFFFF', font: 'prompt', weight: 600, align: 'right', seconds: false, h24: true, lang: 'th', tshadow: 'soft' };
      case 'ticker': return { ...base, x: 0, y: 90, w: 100, h: 8, text: 'ยินดีต้อนรับ • โปรโมชันพิเศษวันนี้ • ขอบคุณที่มาอุดหนุน', size: 3, color: '#FFFFFF', bg: '#B91C1C', speed: 4, font: 'prompt', weight: 600, dir: 'left' };
      case 'countdown': { const d = new Date(Date.now() + 3 * 86400000); const p = (n) => String(n).padStart(2, '0');
        return { ...base, x: 55, y: 62, w: 42, h: 24, target: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`, label: 'โปรโมชันหมดเวลาใน', endText: 'หมดเวลาแล้ว', size: 4, color: '#FFFFFF', boxColor: '#B91C1C', font: 'kanit' }; }
      case 'slideshow': return { ...base, x: 30, y: 22, w: 36, h: 52, images: [], interval: 4, trans: 'fade', fit: 'cover', radius: 1.2 };
      case 'qr': return { ...base, x: 84, y: 66, w: 12, h: sq(12), data: '', fg: '#000000', bg: '#FFFFFF', pad: 0.8, label: '', radius: 0.8 };
      default: return base;
    }
  }
  function makeBadge(i, ctx) {
    const p = BADGE_PRESETS[i]; const b = newBlock('badge', ctx);
    return { ...b, ...p.o };
  }

  /* ---------- แบบสำเร็จรูปทั้งหน้า ---------- */
  function presetState(id, ctx) {
    const nb = (t, o) => ({ ...newBlock(t, ctx), ...o });
    const prods = ((ctx && ctx.products) || []);
    const firstIds = (n, type) => prods.filter(p => !type || p.type === type).slice(0, n).map(p => p.id);
    const hasVid = ((ctx && ctx.videos) || []).length > 0;
    if (id === 'promo') {
      return { kind: 'free-canvas', v: 2,
        bg: { type: 'gradient', color: '#FF512F', color2: '#DD2476', angle: 135, animate: true, pattern: 'rays', patColor: '#FFFFFF', patOp: 10, patSize: 6, patSpin: true, vig: 35 },
        blocks: [
          nb('text', { x: 4, y: 3, w: 52, h: 38, text: 'ลดใหญ่\nสุดคุ้ม!!', size: 8.5, font: 'chonburi', color: '#FFE600', oc: '#7A0F2E', ow: 0.3, tshadow: 'hard', tsc: '#4A0A1D', align: 'left', lh: 1.2, anim: 'popIn', animSpeed: 0.9 }),
          nb('badge', { x: 66, y: 6, w: 28, h: 50, kind: 'burst', text: 'ลด\n30%', fill: '#FFE600', color: '#D90429', font: 'chonburi', size: 5.2, anim: 'pulse', animSpeed: 1.1, rot: 10, fx: 'soft' }),
          nb('text', { x: 4, y: 38, w: 55, h: 10, text: 'ทุกเมนูเครื่องดื่ม วันนี้ - สิ้นเดือน', size: 3.2, color: '#FFFFFF', align: 'left', font: 'mitr', tshadow: 'soft' }),
          nb('menu', { x: 4, y: 52, w: 54, h: 34, title: '', items: firstIds(4, 'drink'), cell: 'light', textColor: '#FFFFFF', priceColor: '#FFE600' }),
          nb('countdown', { x: 62, y: 58, w: 34, h: 24, size: 3.2, boxColor: '#4A0A1D', label: 'โปรโมชันหมดเวลาใน' }),
          nb('sticker', { x: 57, y: 4, w: 8, h: Math.round(8 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: '🔥', anim: 'bounce', animSpeed: 1 }),
          nb('sticker', { x: 52, y: 40, w: 9, h: Math.round(9 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: '☕', anim: 'float', animSpeed: 2.4, rot: -12 }),
          nb('ticker', { text: 'ลดใหญ่ประจำเดือน • 1 แถม 1 ทุกวันพุธ • สั่งก่อนหมด • ขอบคุณที่มาอุดหนุน', bg: '#4A0A1D' })
        ] };
    }
    if (id === 'welcome') {
      return { kind: 'free-canvas', v: 2,
        bg: { type: 'gradient', color: '#0F2027', color2: '#2C5364', angle: 160, pattern: 'dots', patColor: '#FFFFFF', patOp: 8, patSize: 3, vig: 40 },
        blocks: [
          nb('logo', { x: 4, y: 5, w: 18, h: 14 }),
          nb('clock', { x: 66, y: 4, w: 30, h: 16 }),
          nb('text', { x: 8, y: 30, w: 84, h: 20, text: 'ยินดีต้อนรับ', size: 11, font: 'mitr', color: '#F6D9A8', tshadow: 'soft', anim: 'fadeIn', animSpeed: 1.2 }),
          nb('text', { x: 15, y: 52, w: 70, h: 10, text: 'Welcome • สั่งได้ที่เคาน์เตอร์ ได้เลยค่ะ', size: 3.2, font: 'prompt', weight: 400, color: '#FFFFFF' }),
          nb('sticker', { x: 8, y: 66, w: 9, h: Math.round(9 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: '☕', anim: 'float', animSpeed: 2.6 }),
          nb('sticker', { x: 83, y: 66, w: 9, h: Math.round(9 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: '🍰', anim: 'float', animSpeed: 3, animDelay: 0.6 }),
          nb('ticker', { bg: '#0B3C49' })
        ] };
    }
    if (id === 'menuvideo') return defaultState(ctx);
    // เมนูบอร์ดแบบบรรทัด
    return { kind: 'free-canvas', v: 2,
      bg: { type: 'color', color: '#1B1B1B', pattern: 'stripes', patColor: '#FFFFFF', patOp: 4, patSize: 3, vig: 30 },
      blocks: [
        nb('text', { x: 4, y: 4, w: 60, h: 12, text: 'MENU', size: 8, font: 'bebas', color: '#FFD27A', align: 'left', ls: 0.4, tshadow: 'none' }),
        nb('shape', { x: 4, y: 17, w: 20, h: 1, color: '#FFD27A', opacity: 100, radius: 0.4 }),
        nb('menu', { x: 4, y: 22, w: 44, h: 68, title: 'เครื่องดื่ม', layout: 'list', items: firstIds(8, 'drink'), cell: 'none', priceColor: '#FFD27A', titleFont: 'pattaya' }),
        nb('menu', { x: 52, y: 22, w: 44, h: 40, title: 'เบเกอรี่', layout: 'list', items: firstIds(5, 'bakery'), cell: 'none', priceColor: '#FFD27A', titleFont: 'pattaya' }),
        nb('badge', { x: 76, y: 66, w: 20, h: Math.round(20 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10 * 0.9, kind: 'tag', text: 'แนะนำ!', fill: '#FFD27A', color: '#5A2D0C', font: 'chonburi', size: 2.8, rot: -6 })
      ] };
  }
  const PRESETS = [
    { id: 'promo', name: 'โปรโมชันบิลบอร์ด', desc: 'พาดหัวใหญ่ + ป้ายลด + นับถอยหลัง + ข้อความวิ่ง' },
    { id: 'welcome', name: 'ต้อนรับ + นาฬิกา', desc: 'โลโก้ นาฬิกา ข้อความต้อนรับ ข้อความวิ่ง' },
    { id: 'menuboard', name: 'เมนูบอร์ดแบบบรรทัด', desc: 'รายการเมนูพร้อมราคา สไตล์เมนูร้านอาหาร' },
    { id: 'menuvideo', name: 'เมนู + วิดีโอ', desc: 'โลโก้ เมนูช่อง วิดีโอ ข้อความท้าย' }
  ];
  function defaultState(ctx) {
    const nb = (t, o) => ({ ...newBlock(t, ctx), ...o });
    const blocks = [
      nb('logo', { x: 3, y: 4, w: 18, h: 14 }),
      nb('text', { x: 24, y: 5, w: 50, h: 12, text: 'เมนูแนะนำประจำวัน', size: 4.2, align: 'left', weight: 700, color: '#F6D9A8', tshadow: 'soft' }),
      nb('menu', { x: 3, y: 22, w: 58, h: 64, title: 'เครื่องดื่มยอดนิยม' })
    ];
    if (((ctx && ctx.videos) || []).length) blocks.push(nb('video', { x: 65, y: 22, w: 31, h: 64 }));
    blocks.push(nb('text', { x: 3, y: 89, w: 94, h: 7, text: 'ขอบคุณที่มาอุดหนุน • Thank you', size: 2, align: 'center', weight: 400, color: '#E8D2B5' }));
    return { kind: 'free-canvas', v: 2, bg: { type: 'gradient', color: '#3B2314', color2: '#1B100A', angle: 135, dim: 35 }, blocks };
  }

  /* ---------- วิดีโอ ---------- */
  function ytId(url) {
    const m = String(url || '').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }
  function mountVideo(host, video, fitMode) {
    const raw = String((video && video.url) || '').trim();
    const id = ytId(raw);
    host.textContent = '';
    if (id) {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&rel=0&modestbranding=1`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.style.cssText = 'width:100%;height:100%;border:0;display:block;';
      host.appendChild(f);
      return;
    }
    const candidates = raw ? [raw] : ['../assets/promo.mp4', 'assets/promo.mp4', './assets/promo.mp4', '/assets/promo.mp4'];
    let i = 0;
    const next = () => {
      if (i >= candidates.length) { host.textContent = 'ไม่พบไฟล์วิดีโอ'; return; }
      const v = document.createElement('video');
      v.src = candidates[i++];
      v.autoplay = true; v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.style.cssText = `width:100%;height:100%;object-fit:${fitMode || 'cover'};display:block;`;
      v.addEventListener('error', () => { v.remove(); next(); }, { once: true });
      v.addEventListener('loadeddata', () => { v.play().catch(() => {}); }, { once: true });
      host.textContent = '';
      host.appendChild(v);
    };
    next();
  }

  /* ---------- สไตล์ตัวอักษร (ใช้ร่วมกันหลายบล็อก) ---------- */
  const DIRS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]];
  function applyTextStyle(t, s, b, sizeOverride) {
    t.style.fontSize = U(sizeOverride != null ? sizeOverride : (b.size || 3));
    t.style.fontWeight = b.weight || 600;
    t.style.textAlign = b.align || 'left';
    t.style.fontFamily = FONTS[b.font] || FONTS.prompt;
    t.style.lineHeight = num(b.lh, 1.25);
    if (b.ls) t.style.letterSpacing = U(b.ls);
    if (b.italic) t.style.fontStyle = 'italic';
    if (b.underline) t.style.textDecoration = 'underline';
    if (b.upper) t.style.textTransform = 'uppercase';
    const color = safeColor(b.color, '#ffffff');
    const tsType = b.tshadow || (b.shadow === true ? 'soft' : 'none');
    const tsc = safeColor(b.tsc, '#000000');
    if (b.tg) {
      s.style.backgroundImage = `linear-gradient(${num(b.tga, 90)}deg, ${color}, ${safeColor(b.color2, '#FFD27A')})`;
      s.style.webkitBackgroundClip = 'text'; s.style.backgroundClip = 'text';
      s.style.color = 'transparent'; s.style.webkitTextFillColor = 'transparent';
      if (tsType !== 'none') s.style.filter = `drop-shadow(0 ${U(.2)} ${U(.5)} ${rgba(tsc, .7)})`;
    } else {
      t.style.color = color;
      const sh = [];
      if (num(b.ow, 0) > 0) { const w = b.ow, c = safeColor(b.oc, '#000000'); DIRS8.forEach(([dx, dy]) => sh.push(`${U(dx * w)} ${U(dy * w)} 0 ${c}`)); }
      if (tsType === 'soft') sh.push(`0 ${U(.15)} ${U(.6)} ${rgba(tsc, .65)}`);
      else if (tsType === 'hard') sh.push(`${U(.3)} ${U(.3)} 0 ${tsc}`);
      else if (tsType === 'neon') { const c = safeColor(b.tsc, color); sh.push(`0 0 ${U(.4)} ${c}`, `0 0 ${U(1)} ${c}`, `0 0 ${U(2.2)} ${c}`); }
      if (sh.length) t.style.textShadow = sh.join(',');
    }
    if (b.hl && !b.tg) {
      s.style.background = safeColor(b.hlColor, '#E11D48');
      s.style.padding = `${U(.15)} ${U(.8)}`;
      s.style.borderRadius = U(num(b.hlRadius, 0.6));
      s.style.webkitBoxDecorationBreak = 'clone'; s.style.boxDecorationBreak = 'clone';
    }
  }
  function fitText(inn, t, b) {
    let lo = 0.6, hi = Math.max(2, num(b.fitMax, 40));
    for (let i = 0; i < 11; i++) {
      const mid = (lo + hi) / 2;
      t.style.fontSize = U(mid);
      if (t.offsetHeight <= inn.clientHeight + 0.5 && t.scrollWidth <= inn.clientWidth + 0.5) lo = mid; else hi = mid;
    }
    t.style.fontSize = U(lo);
  }

  /* ---------- ป้าย (Badge) ---------- */
  function burstPoints(n, ro, ri) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? ri : ro, a = -Math.PI / 2 + i * Math.PI / n;
      pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }
  const SVG_SHAPES = {
    burst: `<polygon points="${burstPoints(14, 50, 40)}"/>`,
    ribbon: '<polygon points="0,12 100,12 91,50 100,88 0,88 9,50"/>',
    tag: '<path fill-rule="evenodd" d="M0 50 L16 10 H100 V90 H16 Z M9 50 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0Z"/>',
    bubble: '<path d="M6 4H94Q100 4 100 10V62Q100 68 94 68H42L24 94L28 68H6Q0 68 0 62V10Q0 4 6 4Z"/>',
    arrow: '<polygon points="0,22 62,22 62,2 100,50 62,98 62,78 0,78"/>',
    diamond: '<polygon points="50,0 100,50 50,100 0,50"/>'
  };
  function badgeShape(b) {
    const kind = b.kind || 'burst';
    const f1 = safeColor(b.fill, '#E11D48'), f2 = safeColor(b.fill2, '#F97316');
    const sw = num(b.sw, 0), sc = safeColor(b.sc, '#ffffff');
    if (SVG_SHAPES[kind]) {
      const gid = 'g' + Math.random().toString(36).slice(2, 8);
      const defs = b.fgrad ? `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${f1}"/><stop offset="1" stop-color="${f2}"/></linearGradient></defs>` : '';
      const wrap = mk('div', 'cb-badge-svg');
      wrap.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%;display:block;overflow:visible">${defs}<g fill="${b.fgrad ? `url(#${gid})` : f1}" stroke="${sw > 0 ? sc : 'none'}" stroke-linejoin="round" style="stroke-width:${U(sw)}">${SVG_SHAPES[kind]}</g></svg>`;
      return wrap;
    }
    const d = mk('div', 'cb-badge-div');
    d.style.background = b.fgrad ? `linear-gradient(135deg, ${f1}, ${f2})` : f1;
    d.style.borderRadius = kind === 'circle' ? '50%' : (kind === 'pill' ? '999px' : U(num(b.radius, 1)));
    if (sw > 0) d.style.border = `${U(sw)} solid ${sc}`;
    return d;
  }

  /* ---------- วาดแต่ละชนิดบล็อก ---------- */
  const fillers = {
    text(inn, b, ctx) {
      inn.style.justifyContent = jc(b.align); inn.style.alignItems = ai(b.valign);
      const t = mk('div', 'cb-text'); const s = mk('span', 'cb-text-in');
      s.textContent = b.text || ''; t.appendChild(s);
      applyTextStyle(t, s, b);
      inn.appendChild(t);
      if (b.fit && ctx.fits) ctx.fits.push(() => fitText(inn, t, b));
    },
    badge(inn, b, ctx) {
      inn.style.overflow = 'visible';
      inn.appendChild(badgeShape(b));
      const box = mk('div', 'cb-badge-text');
      box.style.justifyContent = jc(b.align || 'center'); box.style.alignItems = ai(b.valign || 'middle');
      const t = mk('div', 'cb-text'); const s = mk('span', 'cb-text-in');
      s.textContent = b.text || ''; t.appendChild(s);
      applyTextStyle(t, s, { align: 'center', ...b });
      box.appendChild(t); inn.appendChild(box);
      if (b.fit && ctx.fits) ctx.fits.push(() => fitText(box, t, b));
    },
    logo(inn, b, ctx) {
      const store = ctx.store || {};
      if (store.logo) {
        const img = mk('img', 'cb-img'); img.src = store.logo; img.alt = store.name || ''; img.style.objectFit = 'contain';
        inn.appendChild(img);
      } else {
        const wrap = mk('div', 'cb-brand');
        const m = mk('div', 'cb-brand-main');
        m.textContent = store.brandMain || store.name || 'LOGO';
        m.style.fontSize = U(b.size || 4); m.style.color = safeColor(b.color, '#fff'); wrap.appendChild(m);
        if (store.brandSub) {
          const s = mk('div', 'cb-brand-sub'); s.textContent = store.brandSub;
          s.style.fontSize = U((b.size || 4) * 0.42); s.style.color = safeColor(b.color, '#fff'); wrap.appendChild(s);
        }
        inn.appendChild(wrap);
      }
    },
    image(inn, b, ctx) {
      inn.style.borderRadius = U(b.radius);
      if (b.src) {
        const img = mk('img', 'cb-img'); img.src = b.src; img.alt = '';
        img.style.objectFit = b.fit === 'contain' ? 'contain' : 'cover';
        const fl = [];
        if (num(b.bri, 100) !== 100) fl.push(`brightness(${num(b.bri, 100)}%)`);
        if (num(b.con, 100) !== 100) fl.push(`contrast(${num(b.con, 100)}%)`);
        if (num(b.sat, 100) !== 100) fl.push(`saturate(${num(b.sat, 100)}%)`);
        if (num(b.gray, 0) > 0) fl.push(`grayscale(${num(b.gray, 0)}%)`);
        if (num(b.hue, 0) !== 0) fl.push(`hue-rotate(${num(b.hue, 0)}deg)`);
        if (num(b.blur, 0) > 0) fl.push(`blur(${U(b.blur)})`);
        if (fl.length) img.style.filter = fl.join(' ');
        if (b.flip) img.style.transform = 'scaleX(-1)';
        inn.appendChild(img);
      } else if (!ctx.live) {
        const ph = mk('div', 'cb-placeholder'); ph.textContent = 'ยังไม่ได้เลือกรูป'; inn.appendChild(ph);
      }
    },
    video(inn, b, ctx) {
      inn.style.borderRadius = U(b.radius); inn.style.background = '#120c08';
      const video = (ctx.videos || []).find(v => v.id === b.videoId);
      if (!ctx.live) {
        const ph = mk('div', 'cb-placeholder cb-video-ph'); ph.innerHTML = '<span class="cb-play">▶</span>';
        const cap = mk('span', 'cb-cap'); cap.textContent = video ? video.title : 'ยังไม่ได้เลือกวิดีโอ';
        ph.appendChild(cap); inn.appendChild(ph); return;
      }
      if (!video) return;
      const host = mk('div', 'cb-video-host'); inn.appendChild(host); mountVideo(host, video, b.vfit === 'contain' ? 'contain' : 'cover');
    },
    menu(inn, b, ctx) {
      inn.classList.add('cb-menu-in');
      inn.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      if (b.title) {
        const h = mk('div', 'cb-menu-title'); h.textContent = b.title;
        h.style.fontSize = U(b.titleSize || 2.3); h.style.color = safeColor(b.titleColor, '#fff');
        h.style.textAlign = b.titleAlign || 'left';
        if (b.titleFont) h.style.fontFamily = FONTS[b.titleFont] || '';
        inn.appendChild(h);
      }
      const list = b.layout === 'list';
      const grid = mk('div', list ? 'cb-menu-list' : 'cb-menu-grid');
      if (list && num(b.cols, 1) > 1) grid.style.columnCount = Math.round(b.cols);
      const map = {}; (ctx.products || []).forEach(p => { map[p.id] = p; });
      const items = (b.items || []).map(id => map[id]).filter(Boolean);
      if (!items.length && !ctx.live) { const ph = mk('div', 'cb-placeholder'); ph.textContent = 'ยังไม่ได้เลือกเมนู'; inn.appendChild(ph); return; }
      const tc = safeColor(b.textColor, '#fff'), pc = safeColor(b.priceColor, '#fff');
      items.forEach(p => {
        if (list) {
          const row = mk('div', 'cb-row');
          const nm = mk('span', 'cb-row-nm'); nm.textContent = p.name || ''; nm.style.color = tc;
          const dots = mk('span', 'cb-row-dots'); dots.style.borderBottomColor = rgba(tc, .45);
          row.appendChild(nm); row.appendChild(dots);
          if (b.showPrice !== false) { const pr = mk('span', 'cb-row-pr'); pr.textContent = p.price || ''; pr.style.color = pc; row.appendChild(pr); }
          grid.appendChild(row); return;
        }
        const cell = mk('div', 'cb-cell cb-cell-' + (b.cell || 'dark'));
        const pic = mk('div', 'cb-cell-pic');
        const url = productImageUrl(p);
        const fallback = () => { pic.innerHTML = p.type === 'bakery' ? ICON_CAKE : ICON_CUP; pic.classList.add('cb-cell-icon'); pic.style.color = pc; };
        if (url) {
          const img = document.createElement('img'); img.alt = ''; img.src = url;
          img.addEventListener('error', () => { img.remove(); fallback(); }, { once: true });
          pic.appendChild(img);
        } else fallback();
        const nm = mk('div', 'cb-cell-name'); nm.textContent = p.name || ''; nm.style.color = tc;
        cell.appendChild(pic); cell.appendChild(nm);
        if (b.showPrice !== false) { const pr = mk('div', 'cb-cell-price'); pr.textContent = p.price || ''; pr.style.color = pc; cell.appendChild(pr); }
        grid.appendChild(cell);
      });
      inn.appendChild(grid);
    },
    shape(inn, b) {
      inn.style.background = b.fgrad ? `linear-gradient(${num(b.angle, 135)}deg, ${safeColor(b.color, '#fff')}, ${safeColor(b.color2, '#FFD27A')})` : safeColor(b.color, '#fff');
      inn.style.borderRadius = U(b.radius);
      if (num(b.borderW, 0) > 0) inn.style.border = `${U(b.borderW)} solid ${safeColor(b.borderColor, '#fff')}`;
    },
    sticker(inn, b) {
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      svg.style.cssText = 'width:100%;height:100%;display:block;overflow:visible;' + (b.flip ? 'transform:scaleX(-1);' : '');
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', '50'); t.setAttribute('y', '53'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central');
      t.setAttribute('font-size', '80');
      t.style.fontFamily = "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
      t.textContent = b.emoji || '⭐';
      svg.appendChild(t); inn.appendChild(svg); inn.style.overflow = 'visible';
    },
    clock(inn, b, ctx) {
      inn.style.justifyContent = jc(b.align); inn.style.alignItems = ai(b.valign);
      const t = mk('div', 'cb-text cb-clock'); const s = mk('span', 'cb-text-in');
      const timeEl = mk('div', 'cb-clock-time'); const dateEl = mk('div', 'cb-clock-date');
      s.appendChild(timeEl); s.appendChild(dateEl); t.appendChild(s);
      applyTextStyle(t, s, b);
      const mode = b.mode || 'both';
      const loc = b.lang === 'en' ? 'en-GB' : 'th-TH';
      timeEl.style.display = mode === 'date' ? 'none' : '';
      dateEl.style.display = mode === 'time' ? 'none' : '';
      dateEl.style.fontSize = mode === 'date' ? '1em' : '.42em';
      const tick = () => {
        const d = new Date();
        timeEl.textContent = d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', second: b.seconds ? '2-digit' : undefined, hour12: b.h24 === false });
        dateEl.textContent = d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      };
      tick(); if (ctx.timers) ctx.timers.push(setInterval(tick, 1000));
      inn.appendChild(t);
    },
    ticker(inn, b) {
      inn.style.background = b.bg ? safeColor(b.bg, 'transparent') : 'transparent';
      const size = num(b.size, 3), len = String(b.text || '').length;
      const track = mk('div', 'cb-tk');
      const mkGroup = () => {
        const g = mk('div', 'cb-tk-g');
        for (let i = 0; i < 4; i++) { const sp = mk('span', 'cb-tk-i'); sp.textContent = b.text || ''; sp.style.paddingRight = U(size * 2.5); g.appendChild(sp); }
        return g;
      };
      track.appendChild(mkGroup()); track.appendChild(mkGroup());
      track.style.fontSize = U(size); track.style.color = safeColor(b.color, '#fff');
      track.style.fontWeight = b.weight || 600; track.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      const groupW = 4 * (len + 5) * size * 0.5;
      const dur = Math.min(300, Math.max(4, groupW / (Math.max(1, num(b.speed, 4)) * 5)));
      track.style.animationDuration = dur + 's';
      if (b.dir === 'right') track.style.animationDirection = 'reverse';
      inn.appendChild(track);
    },
    countdown(inn, b, ctx) {
      inn.classList.add('cb-cd');
      inn.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      const color = safeColor(b.color, '#fff'), size = num(b.size, 4);
      inn.style.color = color;
      const lab = mk('div', 'cb-cd-label'); lab.textContent = b.label || ''; lab.style.fontSize = U(size * 0.45);
      const row = mk('div', 'cb-cd-row'); const boxes = {};
      [['d', 'วัน'], ['h', 'ชม.'], ['m', 'นาที'], ['s', 'วินาที']].forEach(([k, u]) => {
        const bx = mk('div', 'cb-cd-box'); bx.style.background = safeColor(b.boxColor, '#B91C1C'); bx.style.borderRadius = U(size * 0.2);
        const n = mk('div', 'cb-cd-n'); n.style.fontSize = U(size);
        const l = mk('div', 'cb-cd-u'); l.textContent = u; l.style.fontSize = U(size * 0.3);
        bx.appendChild(n); bx.appendChild(l); row.appendChild(bx); boxes[k] = n;
      });
      const end = mk('div', 'cb-cd-end'); end.textContent = b.endText || ''; end.style.fontSize = U(size * 0.9); end.style.display = 'none';
      inn.appendChild(lab); inn.appendChild(row); inn.appendChild(end);
      const target = new Date(b.target).getTime();
      const tick = () => {
        let diff = Math.floor((target - Date.now()) / 1000);
        if (!isFinite(diff) || diff <= 0) { row.style.display = 'none'; lab.style.display = 'none'; end.style.display = ''; return; }
        row.style.display = ''; lab.style.display = b.label ? '' : 'none'; end.style.display = 'none';
        const p = (n) => String(n).padStart(2, '0');
        boxes.d.textContent = p(Math.floor(diff / 86400)); diff %= 86400;
        boxes.h.textContent = p(Math.floor(diff / 3600)); diff %= 3600;
        boxes.m.textContent = p(Math.floor(diff / 60)); boxes.s.textContent = p(diff % 60);
      };
      tick(); if (ctx.timers) ctx.timers.push(setInterval(tick, 1000));
    },
    slideshow(inn, b, ctx) {
      inn.style.borderRadius = U(b.radius);
      const imgs = (b.images || []).filter(Boolean);
      if (!imgs.length) { if (!ctx.live) { const ph = mk('div', 'cb-placeholder'); ph.textContent = 'ยังไม่ได้เลือกรูปสไลด์'; inn.appendChild(ph); } return; }
      const els = imgs.map((src, i) => {
        const im = mk('img', 'cb-slide' + (b.trans === 'zoom' ? ' cb-slide-zoom' : '') + (i === 0 ? ' on' : ''));
        im.src = src; im.alt = ''; im.style.objectFit = b.fit === 'contain' ? 'contain' : 'cover';
        inn.appendChild(im); return im;
      });
      if (!ctx.live && ctx.editor) { const tag = mk('span', 'cb-cap cb-slide-tag'); tag.textContent = `สไลด์ ${imgs.length} รูป`; inn.appendChild(tag); }
      if (ctx.live && els.length > 1) {
        let i = 0;
        const iv = Math.max(1, num(b.interval, 4)) * 1000;
        ctx.timers && ctx.timers.push(setInterval(() => { els[i].classList.remove('on'); i = (i + 1) % els.length; els[i].classList.add('on'); }, iv));
      }
    },
    qr(inn, b, ctx) {
      inn.classList.add('cb-qr');
      inn.style.background = safeColor(b.bg, '#fff'); inn.style.padding = U(num(b.pad, 0.8)); inn.style.borderRadius = U(b.radius);
      if (!b.data) { if (!ctx.live) { const ph = mk('div', 'cb-placeholder cb-qr-ph'); ph.textContent = 'ใส่ลิงก์/ข้อความ QR'; inn.appendChild(ph); } return; }
      const img = mk('img', 'cb-qr-img');
      img.src = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&margin=0&format=png&color=${hex6(b.fg, '#000000')}&bgcolor=${hex6(b.bg, '#FFFFFF')}&data=${encodeURIComponent(b.data)}`;
      img.alt = 'QR';
      img.addEventListener('error', () => { img.remove(); const e = mk('div', 'cb-placeholder'); e.textContent = 'โหลด QR ไม่ได้ (ต้องมีอินเทอร์เน็ต)'; inn.appendChild(e); }, { once: true });
      inn.appendChild(img);
      if (b.label) { const l = mk('div', 'cb-qr-label'); l.textContent = b.label; l.style.color = hex6(b.fg, '#000000') ? '#' + hex6(b.fg, '#000000') : '#000'; inn.appendChild(l); }
    }
  };

  /* ---------- ประกอบบล็อก ---------- */
  function applyGeometry(el, b) {
    el.style.left = b.x + '%'; el.style.top = b.y + '%';
    el.style.width = b.w + '%'; el.style.height = b.h + '%';
    el.style.opacity = (b.opacity == null ? 100 : b.opacity) / 100;
    el.style.transform = num(b.rot, 0) ? `rotate(${num(b.rot, 0)}deg)` : '';
  }
  function shadowFilter(b) {
    const c = safeColor(b.shadowColor, '#000000');
    switch (b.fx) {
      case 'soft': return `drop-shadow(0 ${U(.4)} ${U(1)} ${rgba(c, .5)})`;
      case 'hard': return `drop-shadow(${U(.6)} ${U(.6)} 0 ${rgba(c, .85)})`;
      case 'glow': return `drop-shadow(0 0 ${U(.8)} ${c}) drop-shadow(0 0 ${U(2)} ${c})`;
      default: return '';
    }
  }
  function renderBlock(b, ctx) {
    const d = mk('div', 'cb cb-' + b.type);
    d.dataset.id = b.id;
    applyGeometry(d, b);
    const f = shadowFilter(b); if (f) d.style.filter = f;
    if (b.hidden && ctx.editor) d.classList.add('cb-hidden');
    const inn = mk('div', 'cb-in');
    d.appendChild(inn);
    if (fillers[b.type]) fillers[b.type](inn, b, ctx);
    if (num(b.bw, 0) > 0) inn.style.border = `${U(b.bw)} ${['dashed', 'dotted', 'double'].includes(b.bstyle) ? b.bstyle : 'solid'} ${safeColor(b.bc, '#ffffff')}`;
    if (b.mask && MASKS[b.mask]) { inn.style.clipPath = MASKS[b.mask]; inn.style.webkitClipPath = MASKS[b.mask]; }
    if (b.anim && /^[a-zA-Z]+$/.test(b.anim)) {
      inn.classList.add('an-' + b.anim);
      inn.style.setProperty('--ad', num(b.animSpeed, 1.5) + 's');
      inn.style.setProperty('--adl', num(b.animDelay, 0) + 's');
    }
    d.appendChild(inn);
    return d;
  }

  /* ---------- พื้นหลัง ---------- */
  function paintBackground(root, bg, ctx) {
    const layer = mk('div', 'cv-bg'); root.appendChild(layer);
    layer.style.backgroundColor = safeColor(bg.color, '#222222');
    if (bg.type === 'gradient') {
      layer.style.backgroundImage = `linear-gradient(${num(bg.angle, 0)}deg, ${safeColor(bg.color, '#333')}, ${safeColor(bg.color2, '#111')})`;
      if (bg.animate) { layer.style.backgroundSize = '300% 300%'; layer.classList.add('cv-grad-anim'); }
    } else if (bg.type === 'image' && bg.image) {
      layer.style.backgroundImage = `url("${cssUrl(bg.image)}")`; layer.style.backgroundSize = 'cover'; layer.style.backgroundPosition = 'center';
      if (num(bg.blur, 0) > 0) { layer.style.filter = `blur(${U(bg.blur)})`; layer.style.transform = 'scale(1.15)'; }
    } else if (bg.type === 'video') {
      const v = (ctx.videos || []).find(x => x.id === bg.videoId);
      if (ctx.live && v) { const host = mk('div', 'cb-video-host'); layer.appendChild(host); mountVideo(host, v, 'cover'); }
    }
    if (bg.pattern && bg.pattern !== 'none') {
      const p = mk('div', 'cv-pattern');
      const pc = rgba(bg.patColor || '#ffffff', num(bg.patOp, 15) / 100), s = Math.max(.5, num(bg.patSize, 4));
      let img = '', size = '';
      switch (bg.pattern) {
        case 'dots': img = `radial-gradient(circle, ${pc} 18%, transparent 20%)`; size = `${U(s)} ${U(s)}`; break;
        case 'stripes': img = `repeating-linear-gradient(90deg, ${pc} 0, ${pc} ${U(s / 2)}, transparent ${U(s / 2)}, transparent ${U(s)})`; break;
        case 'diagonal': img = `repeating-linear-gradient(45deg, ${pc} 0, ${pc} ${U(s / 2)}, transparent ${U(s / 2)}, transparent ${U(s)})`; break;
        case 'grid': img = `linear-gradient(${pc} 1px, transparent 1px), linear-gradient(90deg, ${pc} 1px, transparent 1px)`; size = `${U(s)} ${U(s)}`; break;
        case 'checker': img = `conic-gradient(${pc} 25%, transparent 0 50%, ${pc} 0 75%, transparent 0)`; size = `${U(s * 2)} ${U(s * 2)}`; break;
        case 'rays': { const a = Math.max(1, s * 1.5); img = `repeating-conic-gradient(from 0deg at 50% 50%, ${pc} 0deg ${a}deg, transparent ${a}deg ${a * 2}deg)`; p.classList.add('cv-rays'); if (bg.patSpin) p.classList.add('cv-rays-spin'); break; }
      }
      p.style.backgroundImage = img; if (size) p.style.backgroundSize = size;
      root.appendChild(p);
    }
    if (bg.type !== 'color' && num(bg.dim, 0) > 0 && (bg.type === 'image' || bg.type === 'video')) {
      const dim = mk('div', 'cv-dim'); dim.style.background = `rgba(0,0,0,${Math.min(90, bg.dim) / 100})`; root.appendChild(dim);
    }
    if (num(bg.vig, 0) > 0) {
      const v = mk('div', 'cv-vig'); v.style.background = `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${Math.min(90, bg.vig) / 100}) 100%)`; root.appendChild(v);
    }
  }

  function render(root, state, ctx) {
    ctx = ctx || {};
    (root._timers || []).forEach(t => { clearInterval(t); clearTimeout(t); });
    root._timers = []; ctx.timers = root._timers;
    root.classList.add('cv-canvas');
    root.textContent = '';
    paintBackground(root, state.bg || {}, ctx);
    const fits = []; ctx.fits = fits;
    (state.blocks || []).forEach(b => {
      if (b.hidden && !ctx.editor) return;
      root.appendChild(renderBlock(b, ctx));
    });
    fits.forEach(fn => fn());
    ctx.fits = null;
    if (ctx.warn) {
      root.querySelectorAll('.cb-menu').forEach(el => {
        const g = el.querySelector('.cb-menu-grid, .cb-menu-list');
        el.classList.toggle('cb-overflow', !!g && g.scrollHeight > g.clientHeight + 2);
      });
    }
  }

  function watchSize(root) {
    const set = () => root.style.setProperty('--u', (root.clientWidth / 100) + 'px');
    set();
    if (window.ResizeObserver) new ResizeObserver(set).observe(root);
    window.addEventListener('resize', set);
    return set;
  }

  window.CanvasRender = {
    FONTS, FONT_LABELS, BLOCK_LABELS, BLOCK_INFO, MASKS, MASK_LABELS, ANIM_GROUPS, STICKER_CATS, BADGE_PRESETS, PRESETS,
    uid, newBlock, makeBadge, presetState, defaultState, render, applyGeometry, watchSize, productImageUrl
  };
})();
