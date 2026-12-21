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
    slideshow: 'สไลด์รูป', qr: 'QR Code',
    frame: 'กรอบตกแต่ง', divider: 'เส้นคั่นลวดลาย', chalk: 'ป้ายกระดานชอล์ก', wifi: 'การ์ด Wi-Fi', hours: 'เวลาเปิด-ปิด',
    heading: 'หัวข้อตกแต่ง', card: 'การ์ดข้อความ', glass: 'แผ่นกระจกฝ้า', glow: 'แสงเรืองรอง', arrow: 'ลูกศรชี้', hang: 'ป้ายห้อยเชือก', curve: 'ตัวอักษรโค้ง',
    banner: 'ริบบิ้นป้าย', steamcup: 'ถ้วยกาแฟมีไอ', seal: 'ตราประทับวงกลม', note: 'โน้ตกระดาษแปะ', band: 'แถบลายสติกเกอร์', stars: 'ดาวรีวิว'
  };
  const BLOCK_INFO = [
    ['text', 'T', 'ข้อความ', 'พาดหัว คำบรรยาย ใส่ขอบ/เงา/ไล่สีได้'],
    ['badge', '★', 'ป้ายโปรโมชัน', 'ดาวระเบิด ริบบิ้น ป้ายราคา ฟองคำพูด'],
    ['sticker', '✿', 'สติกเกอร์', 'ภาพอาหาร เครื่องดื่ม ต้นไม้ ตกแต่งร้าน'],
    ['image', '▣', 'รูปภาพ', 'อัปโหลด ใส่ฟิลเตอร์ กรอบรูปทรงต่างๆ'],
    ['slideshow', '▦', 'สไลด์รูป', 'หลายรูปเปลี่ยนอัตโนมัติ'],
    ['video', '▶', 'วิดีโอ', 'เลือกจากคลังวิดีโอของร้าน'],
    ['menu', '☰', 'เมนู', 'เลือกรายการ แสดงแบบช่อง/บรรทัด'],
    ['logo', 'L', 'โลโก้ร้าน', 'ดึงจากหน้าตั้งค่า'],
    ['ticker', '↔', 'ข้อความวิ่ง', 'แถบประกาศวิ่งซ้าย-ขวา'],
    ['countdown', '◔', 'นับถอยหลัง', 'โปรโมชันหมดเวลาใน...'],
    ['clock', '◷', 'นาฬิกา/วันที่', 'เวลาสดและวันที่ภาษาไทย'],
    ['qr', '▩', 'QR Code', 'ลิงก์ LINE/Facebook/เมนู'],
    ['shape', '■', 'กล่องสี', 'แผ่นพื้นหลัง กรอบ ไล่สี'],
    ['frame', '▢', 'กรอบตกแต่ง', 'เส้นคู่ มุม เย็บ นีออน คูปอง'],
    ['divider', '―', 'เส้นคั่นลวดลาย', 'เส้น คลื่น ซิกแซก ลายเมล็ดกาแฟ'],
    ['chalk', '▤', 'ป้ายกระดานชอล์ก', 'เขียนข้อความสไตล์ร้านคาเฟ่'],
    ['wifi', '≋', 'การ์ด Wi-Fi', 'ชื่อไวไฟ รหัสผ่าน + QR สแกนต่อ'],
    ['hours', '◐', 'เวลาเปิด-ปิด', 'บอกเวลา + สถานะเปิดอยู่ตอนนี้'],
    ['banner', '▭', 'ริบบิ้นป้าย', 'ริบบิ้นพับปลายสำหรับหัวข้อ'],
    ['note', '▤', 'โน้ตกระดาษแปะ', 'โพสต์อิทติดเทป เขียนโปรสั้นๆ'],
    ['heading', 'H', 'หัวข้อตกแต่ง', 'หัวข้อพร้อมเส้นประดับ 5 แบบ'],
    ['card', '▣', 'การ์ดข้อความ', 'กล่องหัวข้อ+รายละเอียด มีแถบสี'],
    ['glass', '◫', 'แผ่นกระจกฝ้า', 'แผ่นโปร่งแสงเบลอพื้นหลัง'],
    ['glow', '✺', 'แสงเรืองรอง', 'ลำแสง/สปอตไลต์ สีปรับได้'],
    ['arrow', '➜', 'ลูกศรชี้', 'ลูกศรโค้ง/ตรง/ประ ชี้จุดเด่น'],
    ['hang', '⌂', 'ป้ายห้อยเชือก', 'ป้ายไม้ห้อยพร้อมข้อความ'],
    ['curve', '⌒', 'ตัวอักษรโค้ง', 'ข้อความโค้งแบบโลโก้ร้าน']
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
  /* ---------- สติกเกอร์แบบภาพ (SVG ลายเส้นเข้ม + สีเรียบ) ---------- */
  const STK = (function () {
    const OL = '#3B2A1E', LT = '#F3ECE2';
    const ell = (cx, cy, rx, ry, fill, rot, pv) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${pv ? pv[0] : cx} ${pv ? pv[1] : cy})"` : ''}/>`;
    const circ = (cx, cy, r, fill, extra) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${extra || ''}/>`;
    const star = (cx, cy, R, r, n) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r : R; p.push((cx + d * Math.cos(a)).toFixed(1) + ',' + (cy + d * Math.sin(a)).toFixed(1)); } return p.join(' '); };
    const beanG = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke-width="${(3.5 / s).toFixed(2)}"><ellipse rx="22" ry="34" fill="#8B4A1F"/><path d="M0 -30 Q15 -10 0 0 Q-15 10 0 30" stroke="#4A2610" stroke-width="${(5 / s).toFixed(2)}" fill="none"/></g>`;
    const thick = (d, outer, inner, w1, w2) => `<path d="${d}" stroke="${outer}" stroke-width="${w1}" fill="none"/><path d="${d}" stroke="${inner}" stroke-width="${w2}" fill="none"/>`;
    const line = (inner) => `<g stroke="${LT}" stroke-width="4.5" fill="none">${inner}</g>`;
    const sprinkles = (pts, cols) => pts.map((p, i) => `<path d="M${p[0]} ${p[1]} l${p[2]} ${p[3]}" stroke="${cols[i % cols.length]}" stroke-width="3.5"/>`).join('');

    const wreath = () => {
      let s = '';
      for (const side of [-1, 1]) for (let i = 0; i < 10; i++) {
        const a = 18 + i * 16, rad = a * Math.PI / 180, R = 35 + (i % 2 ? 4 : -4);
        const x = 50 + side * R * Math.sin(rad), y = 52 - R * Math.cos(rad);
        const ang = side * a + (i % 2 ? 28 : -28);
        s += ell(x.toFixed(1), y.toFixed(1), 9, 4.6, i % 2 ? '#4FAE5A' : '#7CC76B', ang);
      }
      return s;
    };
    const fern = () => {
      let s = '<path d="M50 92 V8" stroke="#2F7D3A" stroke-width="4"/>';
      for (let i = 0; i < 9; i++) {
        const y = 84 - i * 8.4, len = 28 - i * 2.6, c = i % 2 ? '#3FA34D' : '#5CBF63';
        s += ell(50 - len / 2, y, len / 2, 3.8, c, 28, [50, y]) + ell(50 + len / 2, y, len / 2, 3.8, c, -28, [50, y]);
      }
      return s + ell(50, 10, 3.5, 7, '#5CBF63');
    };
    const wheat = () => {
      let s = '<path d="M50 94 V30" stroke="#B8872E" stroke-width="4"/>';
      for (let y = 72, i = 0; y >= 30; y -= 14, i++) s += ell(41, y, 5.5, 10, '#E3B341', -28) + ell(59, y, 5.5, 10, '#E3B341', 28);
      return s + ell(50, 16, 5.5, 11, '#E3B341');
    };
    const branch = () => {
      let s = '<path d="M12 90 L88 14" stroke="#5E6B25" stroke-width="4.5"/>';
      for (let i = 0; i < 6; i++) {
        const px = 22 + i * 11.5, py = 80 - i * 11.5, c = i % 2 ? '#8FA33C' : '#A9BE4F';
        s += ell(px + 10, py, 10, 4.6, c) + ell(px, py - 10, 10, 4.6, c, 90) + '';
      }
      return s + ell(92, 10, 9, 4.2, '#A9BE4F', -45);
    };
    const daisy = () => { let s = ''; for (let k = 0; k < 10; k++) s += ell(50, 29, 8, 18, '#FFFFFF', k * 36, [50, 50]); return s + circ(50, 50, 13, '#FFC107'); };
    const succ = () => {
      let s = ''; for (let k = 0; k < 8; k++) s += ell(50, 27, 11, 21, '#5FBF9A', k * 45, [50, 50]);
      for (let k = 0; k < 6; k++) s += ell(50, 36, 9, 14, '#86DDB5', k * 60 + 20, [50, 50]);
      for (let k = 0; k < 5; k++) s += ell(50, 43, 6, 8, '#B5F0D0', k * 72, [50, 50]);
      return s;
    };

    const I = {
      cupcake: `<path d="M26 54 H74 L68 90 H32 Z" fill="#F29A2E"/><path d="M42 58 L44 86 M58 58 L56 86" stroke="#B86A12" stroke-width="3"/><path d="M20 54 C14 42 26 36 32 36 C30 26 42 20 50 24 C56 18 70 24 68 36 C76 36 86 42 80 54 Z" fill="#F78FB3"/>${circ(50, 15, 6, '#E03131')}`,
      donut: `<path fill-rule="evenodd" d="M14 50 a36 36 0 1 0 72 0 a36 36 0 1 0 -72 0 M40 50 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0" fill="#F2A65A"/><path fill-rule="evenodd" d="M20 50 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0 M38 50 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0" fill="#F78FB3"/>${sprinkles([[30, 34, 6, -3], [64, 26, 5, 5], [72, 50, 6, 2], [60, 72, -5, 6], [30, 64, 5, 4], [44, 22, 6, 0]], ['#FFFFFF', '#FFE066', '#6EC6FF'])}`,
      cookie: `<circle cx="50" cy="50" r="38" fill="#D9A066"/>${[[34, 34, 6], [60, 30, 5], [70, 54, 6], [44, 60, 6], [28, 56, 5], [58, 74, 5], [50, 46, 4]].map(p => circ(p[0], p[1], p[2], '#5A3A22', ' stroke-width="2.5"')).join('')}`,
      icecream: `<path d="M28 52 L50 94 L72 52 Z" fill="#E9B766"/><path d="M38 58 L58 76 M50 54 L60 66 M36 72 L52 56 M64 58 L48 76" stroke="#B9822F" stroke-width="2.5"/><path d="M24 54 C16 28 34 10 50 10 C66 10 84 28 76 54 Z" fill="#F9A8C9"/><path d="M24 54 q6 8 13 0 q6 8 13 0 q6 8 13 0 q6 8 13 0" fill="#F9A8C9"/>${circ(50, 8, 5, '#E03131', ' ')}`,
      pancake: `<rect x="16" y="62" width="68" height="16" rx="8" fill="#E8A94F"/><rect x="18" y="48" width="64" height="16" rx="8" fill="#F0B965"/><rect x="16" y="34" width="68" height="16" rx="8" fill="#E8A94F"/><path d="M20 38 Q20 28 50 28 Q80 28 80 38 Q74 36 70 46 Q66 38 60 48 Q54 38 46 46 Q40 38 34 46 Q28 38 20 38Z" fill="#A5551D"/><rect x="42" y="16" width="16" height="11" rx="2" fill="#FFE066"/>`,
      macaron: `<path d="M16 46 Q16 22 50 22 Q84 22 84 46 Z" fill="#F7A8C4"/><rect x="18" y="46" width="64" height="12" rx="4" fill="#FFF3D6"/><path d="M16 58 Q16 80 50 80 Q84 80 84 58 Z" fill="#F7A8C4"/>`,
      candy: `<path d="M34 50 L8 32 V68 Z" fill="#FFD23F"/><path d="M66 50 L92 32 V68 Z" fill="#FFD23F"/>${circ(50, 50, 20, '#F2545B')}<path d="M36 42 Q50 52 64 40 M36 58 Q50 66 64 56" stroke="#FFFFFF" stroke-width="4" fill="none"/>`,
      burger: `<path d="M16 44 Q16 16 50 16 Q84 16 84 44 Z" fill="#E9A64B"/>${[[36, 28], [52, 24], [64, 32], [46, 36]].map(p => `<path d="M${p[0]} ${p[1]} l3 -2" stroke="#FFF3D6" stroke-width="3"/>`).join('')}<path d="M12 50 q9 9 19 0 q9 9 19 0 q9 9 19 0 q9 9 19 0 V44 H12 Z" fill="#59B94F"/><rect x="16" y="54" width="68" height="12" rx="6" fill="#7B4A2A"/><path d="M16 70 H84 V74 Q84 86 72 86 H28 Q16 86 16 74 Z" fill="#E9A64B"/>`,
      pizza: `<path d="M12 26 Q50 8 88 26 L50 92 Z" fill="#FFD36B"/><path d="M12 26 Q50 8 88 26 L83 35 Q50 18 17 35 Z" fill="#E39A3F"/>${circ(38, 46, 7, '#E03131')}${circ(62, 46, 7, '#E03131')}${circ(50, 66, 7, '#E03131')}`,
      fries: `${[[26, 14, 8], [36, 8, 8], [46, 12, 8], [56, 6, 8], [66, 12, 8], [74, 18, 8]].map((r, i) => `<rect x="${r[0]}" y="${r[1]}" width="9" height="46" rx="2" fill="${i % 2 ? '#FFD94A' : '#FFC928'}"/>`).join('')}<path d="M22 46 H78 L72 92 H28 Z" fill="#E03131"/><rect x="36" y="60" width="28" height="14" rx="3" fill="#FFFFFF"/>`,
      hotdog: `<g transform="rotate(-22 50 50)"><rect x="8" y="40" width="84" height="30" rx="15" fill="#F2B25B"/><rect x="4" y="34" width="92" height="22" rx="11" fill="#C4472B"/><path d="M12 45 q6 -8 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke="#FFD23F" stroke-width="4.5" fill="none"/></g>`,
      ramen: `<path d="M18 40 Q50 16 82 40 Z" fill="#FFE9B8"/><path d="M26 38 q6 -10 12 0 t12 0 t12 0" stroke="#E8A94F" stroke-width="3" fill="none"/><path d="M62 8 L44 40 M74 12 L54 42" stroke="#8B5A2B" stroke-width="4.5"/>${circ(34, 34, 8, '#FFFFFF')}${circ(34, 34, 4, '#FFB000', ' stroke-width="0"')}<path d="M12 46 H88 Q88 82 50 82 Q12 82 12 46Z" fill="#E03131"/><rect x="34" y="82" width="32" height="8" rx="3" fill="#8B5A2B"/>`,
      sushi: `<rect x="14" y="48" width="72" height="34" rx="14" fill="#FFFFFF"/><path d="M12 52 Q12 26 50 26 Q88 26 88 52 Q50 44 12 52Z" fill="#F56C7C"/><path d="M28 34 L38 48 M52 30 L60 46 M70 34 L78 46" stroke="#FFD2D8" stroke-width="3"/><rect x="42" y="30" width="16" height="52" fill="#2E2E2E"/>`,
      taco: `<path d="M12 52 Q12 24 28 28 Q36 14 48 24 Q58 14 68 26 Q84 22 88 52 Z" fill="#59B94F"/>${circ(34, 36, 4.5, '#E03131', ' stroke-width="2"')}${circ(60, 34, 4.5, '#E03131', ' stroke-width="2"')}<path d="M10 80 Q10 48 50 48 Q90 48 90 80 Z" fill="#FFC83D"/>`,
      egg: `<path d="M18 42 Q14 18 42 20 Q60 8 78 24 Q94 38 82 58 Q88 80 62 84 Q44 94 28 80 Q8 68 18 42Z" fill="#FFFFFF"/>${circ(50, 52, 17, '#FFB000')}<path d="M42 46 Q46 40 54 42" stroke="#FFF3C4" stroke-width="3.5" fill="none"/>`,
      bread: `<path d="M16 46 Q8 20 34 18 H66 Q92 20 84 46 V82 Q84 88 78 88 H22 Q16 88 16 82 Z" fill="#E8A94F"/><path d="M36 38 Q42 52 36 68 M50 36 Q56 52 50 68 M64 38 Q70 52 64 68" stroke="#A86A1E" stroke-width="3.5" fill="none"/>`,
      drumstick: `${thick('M46 56 L24 78', OL, '#FFF3D6', 13, 6)}${circ(20, 76, 7, '#FFF3D6')}${circ(26, 84, 7, '#FFF3D6')}<path d="M62 14 Q90 18 86 46 Q82 64 58 60 Q40 56 38 38 Q40 12 62 14Z" fill="#D9822B"/><path d="M56 30 Q66 24 74 32" stroke="#F4B46B" stroke-width="4" fill="none"/>`,
      strawberry: `<path d="M50 92 Q14 64 14 42 Q14 24 32 24 Q42 24 50 28 Q58 24 68 24 Q86 24 86 42 Q86 64 50 92Z" fill="#E83A4B"/><path d="M28 26 L38 12 L50 22 L62 12 L72 26 L50 34Z" fill="#4CAF50"/>${[[34, 46], [50, 46], [66, 46], [42, 60], [58, 60], [50, 74], [30, 58], [70, 58]].map(p => ell(p[0], p[1], 2.2, 3.4, '#FFE08A', 0).replace('<ellipse', '<ellipse stroke-width="0"')).join('')}`,
      lemon: `<circle cx="50" cy="50" r="40" fill="#FFD21F"/><circle cx="50" cy="50" r="32" fill="#FFE766"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path d="M50 50 L50 20" stroke="#FFF7CC" stroke-width="4" transform="rotate(${k * 45} 50 50)"/>`).join('')}${circ(50, 50, 5, '#FFF7CC', ' stroke-width="0"')}`,
      cherry: `<path d="M32 56 Q38 26 60 14 M70 56 Q66 30 60 14" fill="none"/><path d="M60 14 Q76 4 88 16 Q74 28 60 14Z" fill="#4CAF50"/>${circ(32, 72, 17, '#E03131')}${circ(70, 72, 17, '#E03131')}<path d="M24 66 Q27 60 33 60 M62 66 Q65 60 71 60" stroke="#FF9AA2" stroke-width="3.5" fill="none"/>`,
      bean: beanG(50, 50, 1.12, 35),
      watermelon: `<g transform="translate(0 -8)"><path d="M8 40 H92 Q92 88 50 88 Q8 88 8 40Z" fill="#3F9E4D"/><path d="M15 40 H85 Q85 80 50 80 Q15 80 15 40Z" fill="#FF5A6A"/><rect x="8" y="34" width="84" height="8" rx="4" fill="#FFF3D6"/>${[[32, 54], [50, 62], [68, 54], [42, 72], [60, 72]].map(p => ell(p[0], p[1], 2.6, 4.2, '#3B2A1E', 0).replace('<ellipse', '<ellipse stroke-width="0"')).join('')}</g>`,
      apple: `<path d="M50 30 Q36 20 24 30 Q10 44 18 66 Q28 90 44 88 Q50 86 56 88 Q72 90 82 66 Q90 44 76 30 Q64 20 50 30Z" fill="#E53935"/><path d="M50 30 Q50 20 56 12" stroke="${OL}" stroke-width="4.5" fill="none"/><path d="M54 22 Q66 8 80 16 Q72 32 54 22Z" fill="#4CAF50"/><path d="M26 46 Q24 56 28 64" stroke="#FF8A80" stroke-width="3.5" fill="none"/>`,
      sprout: `<path d="M50 92 V52" stroke="#7CB342" stroke-width="5" fill="none"/><path d="M50 56 Q22 58 14 30 Q44 22 50 56Z" fill="#4CAF50"/><path d="M50 52 Q54 16 88 12 Q88 46 50 52Z" fill="#8BC34A"/>`,
      croissant: `<path d="M10 66 Q8 38 34 26 Q50 18 66 26 Q92 38 90 66 Q84 78 74 68 Q70 52 50 50 Q30 52 26 68 Q16 78 10 66Z" fill="#E9A24A"/><path d="M36 28 Q44 42 34 58 M50 20 V48 M64 28 Q56 42 66 58 M20 44 Q28 50 26 64 M80 44 Q72 50 74 64" stroke="#A8651B" stroke-width="3" fill="none"/>`,
      wreath: wreath(),
      beans: beanG(30, 32, 0.52, -30) + beanG(70, 28, 0.52, 40) + beanG(50, 52, 0.52, 80) + beanG(28, 72, 0.52, 15) + beanG(72, 72, 0.52, -50),
      latte: `<circle cx="48" cy="52" r="42" fill="#FFF3DC"/><rect x="74" y="44" width="16" height="16" rx="8" fill="#FFFFFF"/><circle cx="48" cy="52" r="31" fill="#FFFFFF"/><circle cx="48" cy="52" r="25" fill="#B2733A"/><path d="M48 68 C32 58 32 42 41 42 Q48 42 48 49 Q48 42 55 42 C64 42 64 58 48 68Z" fill="#FFF3DC" stroke-width="0"/>`,
      takeaway: `<rect x="22" y="12" width="56" height="12" rx="4" fill="#3B2A1E"/><path d="M27 24 H73 L67 90 H33 Z" fill="#FFFFFF"/><path d="M29 42 H71 L69 70 H31 Z" fill="#8B5A2B"/><path d="M50 62 C42 56 42 48 47 48 Q50 48 50 52 Q50 48 53 48 C58 48 58 56 50 62Z" fill="#FFFFFF" stroke-width="0"/>`,
      moka: `<path d="M64 24 H82 Q88 24 88 32 V46 Q88 52 82 52 H62" fill="none" stroke="${OL}" stroke-width="12"/><path d="M64 24 H82 Q88 24 88 32 V46 Q88 52 82 52 H62" fill="none" stroke="#5A3A22" stroke-width="5"/><path d="M30 18 H62 L68 46 H24 Z" fill="#C3CCD6"/><path d="M30 18 L20 22 L30 26" fill="#C3CCD6"/>${circ(46, 12, 4, '#3B2A1E', ' stroke-width="0"')}<rect x="25" y="44" width="42" height="9" rx="2" fill="#8E9BA8"/><path d="M28 53 L22 88 H70 L64 53Z" fill="#C3CCD6"/>`,
      dripper: `<path d="M68 28 H84 Q90 28 90 36 Q90 44 82 44 H62" fill="none" stroke="${OL}" stroke-width="3.5"/><path d="M14 20 H72 L56 52 H32 Z" fill="#F2A33A"/><rect x="38" y="52" width="14" height="6" fill="#F2A33A"/><path d="M30 58 H60 L66 84 Q66 90 60 90 H30 Q24 90 24 84 Z" fill="#7B4A2A"/><path d="M32 68 V82" stroke="#B2733A" stroke-width="3.5"/>`,
      press: `${circ(47, 11, 6, '#E03131')}<path d="M47 16 V28" stroke-width="4"/><path d="M62 40 H78 Q86 40 86 48 V64 Q86 72 78 72 H62" fill="none" stroke="${OL}" stroke-width="3.5"/><rect x="26" y="34" width="40" height="52" rx="3" fill="#E1EEF6"/><rect x="26" y="54" width="40" height="32" fill="#7B4A2A"/><rect x="22" y="26" width="48" height="9" rx="3" fill="#3B2A1E"/><rect x="22" y="84" width="48" height="8" rx="3" fill="#3B2A1E"/>`,
      bag: `<path d="M24 24 H76 L80 88 Q80 90 78 90 H22 Q20 90 20 88Z" fill="#8B5A2B"/><rect x="24" y="12" width="52" height="14" rx="3" fill="#A8703A"/><rect x="33" y="42" width="34" height="34" rx="6" fill="#FFF3DC"/>${beanG(50, 59, 0.38, 35)}`,
      jar: `<rect x="26" y="12" width="48" height="16" rx="4" fill="#F7B6B0"/><rect x="22" y="28" width="56" height="62" rx="10" fill="#E8473D"/><rect x="30" y="46" width="40" height="30" rx="3" fill="#FFE9B8"/><path d="M36 56 H64 M36 66 H56" stroke="#B8793A" stroke-width="3"/>`,
      syrup: `<rect x="40" y="6" width="20" height="9" rx="2" fill="#D7A441"/><path d="M42 15 H58 V30 Q72 36 72 54 V84 Q72 91 65 91 H35 Q28 91 28 84 V54 Q28 36 42 30Z" fill="#5A3A22"/><rect x="33" y="52" width="34" height="28" rx="3" fill="#FFF3DC"/><path d="M38 61 H62 M38 70 H56" stroke="#B8793A" stroke-width="3"/>`,
      sugar: `<g transform="rotate(-10 30 30)"><rect x="30" y="12" width="36" height="36" rx="7" fill="#FFFFFF"/></g><rect x="12" y="50" width="36" height="36" rx="7" fill="#FFFFFF" transform="rotate(-6 30 68)"/><rect x="50" y="52" width="36" height="36" rx="7" fill="#FFFFFF" transform="rotate(8 68 70)"/><path d="M20 60 Q22 56 26 55 M58 62 Q60 58 64 57 M40 22 Q42 18 46 17" stroke="#BFD0DC" stroke-width="3" fill="none"/>`,
      chalkboard: `<path d="M28 72 L18 94 H27 L38 72Z M72 72 L82 94 H73 L62 72Z" fill="#B8793A"/><rect x="14" y="8" width="72" height="66" rx="4" fill="#C98B45"/><rect x="21" y="15" width="58" height="52" rx="2" fill="#2F4538"/><path d="M29 28 H71 M29 40 H71 M29 52 H56" stroke="#F3ECE2" stroke-width="3.5" fill="none"/>`,
      woodsign: `<path d="M30 40 L50 12 L70 40" fill="none" stroke-width="3"/>${circ(50, 12, 3.5, '#FFF3DC')}<rect x="8" y="38" width="84" height="30" rx="4" fill="#D79B58"/><path d="M16 48 H50 M60 48 H84 M16 58 H36 M46 58 H84" stroke="#A9692B" stroke-width="3" fill="none"/>${circ(14, 53, 2.5, '#3B2A1E', ' stroke-width="0"')}${circ(86, 53, 2.5, '#3B2A1E', ' stroke-width="0"')}`,
      open: `<path d="M26 32 L32 8 M74 32 L68 8" stroke-width="3"/><rect x="6" y="30" width="88" height="42" rx="6" fill="#1E1E1E"/><rect x="12" y="36" width="76" height="30" rx="4" fill="none" stroke="#F5B82E" stroke-width="3"/><text x="50" y="60" text-anchor="middle" font-size="24" font-weight="900" fill="#F5B82E" stroke="none" font-family="Anton,Impact,'Arial Black',sans-serif" letter-spacing="1">OPEN</text>`,
      wifi: `<path d="M12 42 A54 54 0 0 1 88 42 M27 58 A33 33 0 0 1 73 58 M40 72 A15 15 0 0 1 60 72" stroke="${OL}" stroke-width="15" fill="none"/><path d="M12 42 A54 54 0 0 1 88 42 M27 58 A33 33 0 0 1 73 58 M40 72 A15 15 0 0 1 60 72" stroke="#2F6BFF" stroke-width="8" fill="none"/>${circ(50, 84, 7, '#2F6BFF')}`,
      seal: `<circle cx="50" cy="50" r="42" fill="#D8A867"/><circle cx="50" cy="50" r="34" fill="none" stroke="#8B5A2B" stroke-width="3" stroke-dasharray="1 5"/><polygon points="${star(50, 52, 20, 8.5, 5)}" fill="#8B5A2B"/>`,
      tape: `<defs><clipPath id="stkw"><rect x="8" y="32" width="84" height="36"/></clipPath></defs><rect x="8" y="32" width="84" height="36" fill="#FFC0D9"/><g clip-path="url(#stkw)" stroke="#F06292" stroke-width="6">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path d="M${k * 14 - 6} 70 L${k * 14 + 14} 30"/>`).join('')}</g><rect x="8" y="32" width="84" height="36" fill="none"/>`,
      pin: `<path d="M50 44 V92" stroke="${OL}" stroke-width="9"/><path d="M50 44 V90" stroke="#C7CED6" stroke-width="3.5"/>${circ(50, 30, 20, '#E8283A')}<path d="M40 22 Q43 16 49 15" stroke="#FFB3B8" stroke-width="4" fill="none"/>`,
      clip: thick('M64 22 V64 Q64 86 46 86 Q28 86 28 64 V26 Q28 10 42 10 Q56 10 56 26 V62 Q56 72 46 72 Q36 72 36 62 V32', OL, '#B7C0CA', 11, 5),
      cupline: line('<path d="M22 48 H62 V62 Q62 78 42 78 Q22 78 22 62 Z"/><path d="M62 54 H70 Q78 54 78 62 Q78 70 68 70 H60"/><path d="M12 88 H72"/><path d="M31 38 Q27 32 31 26 Q35 20 31 14 M43 38 Q39 32 43 26 Q47 20 43 14 M55 38 Q51 32 55 26 Q59 20 55 14"/>'),
      icedline: line('<path d="M24 34 H76 L70 90 H30 Z"/><path d="M20 34 H80"/><path d="M52 34 L64 8 H74"/><rect x="38" y="48" width="14" height="14" rx="3" transform="rotate(-10 45 55)"/><rect x="52" y="62" width="14" height="14" rx="3" transform="rotate(12 59 69)"/>'),
      croissantline: line('<path d="M10 66 Q8 38 34 26 Q50 18 66 26 Q92 38 90 66 Q84 78 74 68 Q70 52 50 50 Q30 52 26 68 Q16 78 10 66Z"/><path d="M36 28 Q44 42 34 58 M50 20 V48 M64 28 Q56 42 66 58"/>'),
      cakeline: line('<path d="M14 54 Q14 46 22 46 H78 Q86 46 86 54 V84 H14Z"/><path d="M14 62 Q26 72 38 62 Q50 72 62 62 Q74 72 86 62"/>' + '<circle cx="50" cy="34" r="6"/><path d="M50 28 Q52 22 58 18"/>'),
      donutline: line('<circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="12"/><path d="M26 36 l6 -3 M66 24 l4 5 M74 50 l6 2 M60 74 l-3 6 M28 64 l5 4 M44 22 l6 0"/>'),
      beanline: line('<g transform="rotate(35 50 50)"><ellipse cx="50" cy="50" rx="24" ry="38"/><path d="M50 14 Q66 36 50 50 Q34 64 50 86"/></g>'),
      leafline: line('<path d="M18 82 Q12 32 66 18 Q86 14 84 34 Q80 82 18 82Z"/><path d="M16 86 Q46 56 74 26"/>'),
      heartline: line('<path d="M50 86 C8 58 12 20 36 20 Q46 20 50 32 Q54 20 64 20 C88 20 92 58 50 86Z"/>'),
      starline: line(`<polygon points="${star(44, 56, 32, 14, 5)}"/><path d="M82 10 V32 M71 21 H93 M84 66 V86 M74 76 H94"/>`),
      daisy: daisy(),
      tulip: `<path d="M50 62 V92" stroke="#2F7D3A" stroke-width="5" fill="none"/><path d="M50 90 Q22 82 26 54 Q48 62 50 90Z" fill="#4CAF50"/><path d="M28 28 L39 18 L50 28 L61 18 L72 28 Q76 60 50 66 Q24 60 28 28Z" fill="#F06292"/><path d="M50 28 Q46 48 50 64" stroke="#C2185B" stroke-width="3" fill="none"/>`,
      branch: branch(),
      fern: fern(),
      cactus: `${thick('M38 54 H26 V36', OL, '#4CAF50', 15, 8.5)}${thick('M62 46 H74 V28', OL, '#4CAF50', 15, 8.5)}<rect x="36" y="20" width="28" height="52" rx="14" fill="#4CAF50"/>${circ(50, 14, 7, '#F06292')}<path d="M44 38 V56 M56 38 V56" stroke="#2F7D3A" stroke-width="3" fill="none"/><path d="M28 70 H72 L67 92 H33 Z" fill="#D96C3B"/><rect x="26" y="64" width="48" height="9" rx="3" fill="#E5824F"/>`,
      wheat: wheat(),
      succulent: succ()
    };
    const NAMES = {
      cupcake: 'คัพเค้ก', donut: 'โดนัท', cookie: 'คุกกี้ช็อกชิป', icecream: 'ไอศกรีมโคน', pancake: 'แพนเค้ก', macaron: 'มาการอง', candy: 'ลูกอม',
      burger: 'เบอร์เกอร์', pizza: 'พิซซ่าชิ้น', fries: 'เฟรนช์ฟรายส์', hotdog: 'ฮอตดอก', ramen: 'ก๋วยเตี๋ยว/ราเมน', sushi: 'ซูชิ', taco: 'ทาโก้', egg: 'ไข่ดาว',
      bread: 'ขนมปังก้อน', drumstick: 'ไก่ทอด', strawberry: 'สตรอว์เบอร์รี่', lemon: 'เลมอนผ่าซีก', cherry: 'เชอร์รี่', bean: 'เมล็ดกาแฟ', watermelon: 'แตงโมชิ้น',
      apple: 'แอปเปิ้ล', sprout: 'ใบอ่อน', croissant: 'ครัวซองต์', wreath: 'พวงใบไม้ล้อมรอบ', beans: 'เมล็ดกาแฟโปรย', latte: 'ลาเต้อาร์ต', takeaway: 'แก้วกาแฟกระดาษ',
      moka: 'ไมคาพอต', dripper: 'กาดริปกาแฟ', press: 'เฟรนช์เพรส', bag: 'ถุงเมล็ดกาแฟ', jar: 'ขวดโหล', syrup: 'ขวดไซรัป', sugar: 'ก้อนน้ำตาล',
      chalkboard: 'ป้ายกระดานดำ', woodsign: 'ป้ายไม้แขวน', open: 'ป้าย OPEN', wifi: 'ไวไฟ', seal: 'ตราประทับ', tape: 'เทปวาชิ', pin: 'หมุดปักกระดาน', clip: 'คลิปหนีบกระดาษ',
      cupline: 'ถ้วยกาแฟ (เส้น)', icedline: 'แก้วเครื่องดื่มเย็น (เส้น)', croissantline: 'ครัวซองต์ (เส้น)', cakeline: 'เค้กชิ้น (เส้น)', donutline: 'โดนัท (เส้น)',
      beanline: 'เมล็ดกาแฟ (เส้น)', leafline: 'ใบไม้ (เส้น)', heartline: 'หัวใจ (เส้น)', starline: 'ดาวและประกาย (เส้น)', daisy: 'ดอกเดซี่', tulip: 'ทิวลิป',
      branch: 'กิ่งมะกอก', fern: 'ใบเฟิร์น', cactus: 'กระบองเพชร', wheat: 'รวงข้าวสาลี', succulent: 'ซัคคิวเลนต์'
    };
    const CATS = [
      ['ขนม', 'cupcake donut cookie icecream pancake macaron candy bread croissant'],
      ['อาหาร', 'burger pizza fries hotdog ramen sushi taco egg drumstick'],
      ['ผลไม้', 'strawberry lemon cherry watermelon apple'],
      ['กาแฟ', 'bean beans latte takeaway moka dripper press bag jar syrup sugar'],
      ['ป้ายและของตกแต่งร้าน', 'chalkboard woodsign open wifi seal tape pin clip wreath'],
      ['ไอคอนเส้น', 'cupline icedline croissantline cakeline donutline beanline leafline heartline starline'],
      ['ต้นไม้/ดอกไม้', 'sprout daisy tulip branch fern cactus wheat succulent']
    ].map(([n, s]) => [n, s.split(' ')]);
    /* ข้อมูลเก่าที่บันทึกไว้เป็นอิโมจิ → แปลงเป็นสติกเกอร์ภาพที่ใกล้เคียงที่สุด */
    const LEGACY = (function () {
      const m = {}, add = (key, cps) => cps.forEach(c => { m[String.fromCodePoint(c)] = key; });
      add('starline', [0x2B50, 0x1F31F, 0x2728, 0x1F4A5, 0x1F4AF, 0x1F195, 0x1F389, 0x1F38A, 0x1F381, 0x1F3F7, 0x1F514, 0x1F4E2, 0x1F451, 0x26A1, 0x1F388, 0x1F3C6, 0x1F44D, 0x1F525, 0x1F3B5]);
      add('heartline', [0x2764, 0x1F496, 0x1F60B, 0x1F924, 0x1F973, 0x1F929]);
      add('latte', [0x2615, 0x1F375]); add('moka', [0x1FAD6]); add('takeaway', [0x1F9CB, 0x1F964, 0x1F9C3]); add('icedline', [0x1F379, 0x1F378, 0x1F377, 0x1F37A, 0x1F942, 0x1F9CA, 0x1F376, 0x1F37E, 0x1F37C, 0x1F95B]);
      add('cupcake', [0x1F9C1, 0x1F382, 0x1F36C, 0x1F36D, 0x1F36B, 0x1F36F, 0x1F36E]); add('cakeline', [0x1F370, 0x1F967]); add('croissant', [0x1F950, 0x1F968, 0x1F96F]);
      add('donut', [0x1F369]); add('cookie', [0x1F36A]); add('icecream', [0x1F366, 0x1F368, 0x1F367]); add('bread', [0x1F35E]); add('pancake', [0x1F95E, 0x1F9C7]);
      add('burger', [0x1F354, 0x1F96A]); add('fries', [0x1F35F]); add('pizza', [0x1F355]); add('hotdog', [0x1F32D]); add('taco', [0x1F32E, 0x1F32F]);
      add('ramen', [0x1F35C, 0x1F35D, 0x1F372, 0x1F958, 0x1F35B, 0x1F35A, 0x1F957]); add('sushi', [0x1F363, 0x1F371, 0x1F364, 0x1F95F, 0x1F361]); add('egg', [0x1F373]); add('drumstick', [0x1F357, 0x1F356, 0x1F969, 0x1F953]);
      add('strawberry', [0x1F353, 0x1F351, 0x1F34D, 0x1F96D, 0x1FAD0, 0x1F965]); add('cherry', [0x1F352, 0x1F347]); add('lemon', [0x1F34B, 0x1F34A, 0x1F34C, 0x1F95D, 0x1F348]); add('apple', [0x1F34E]); add('watermelon', [0x1F349]); add('wheat', [0x1F33D]);
      add('tulip', [0x1F338, 0x1F33A]); add('daisy', [0x1F33B]); add('sprout', [0x1F33F, 0x1F340, 0x1F334, 0x1F384]); add('wifi', [0x1F4F6, 0x1F310]);
      add('open', [0x2705, 0x1F4CD, 0x1F4DE, 0x1F697, 0x1F17F]); add('seal', [0x274C, 0x267B, 0x1F6AD, 0x1F4AC, 0x1F4F7, 0x1F54A]);
      return m;
    })();
    const resolve = (k) => { k = String(k == null ? '' : k).replace(/\uFE0F/g, ''); return I[k] ? k : (LEGACY[k] || 'starline'); };
    const svg = (k, style) => `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" style="${style || 'width:100%;height:100%;display:block;overflow:visible;'}" aria-hidden="true"><g fill="none" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${I[resolve(k)]}</g></svg>`;
    const raw = (k) => `<g fill="none" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${I[resolve(k)]}</g>`;
    return { svg, raw, OL, CATS, NAMES, resolve };
  })();
  const STICKER_CATS = STK.CATS;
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
      case 'sticker': return { ...base, x: 44, y: 30, w: 12, h: sq(12), emoji: 'starline' };
      case 'badge': return { ...base, x: 40, y: 25, w: 18, h: sq(18), kind: 'burst', text: 'SALE', size: 3.2, color: '#FFFFFF', fill: '#E11D48', fill2: '#F97316', fgrad: false, sw: 0, sc: '#FFFFFF', font: 'anton', weight: 700, align: 'center', valign: 'middle' };
      case 'clock': return { ...base, x: 70, y: 3, w: 27, h: 12, mode: 'both', size: 4, color: '#FFFFFF', font: 'prompt', weight: 600, align: 'right', seconds: false, h24: true, lang: 'th', tshadow: 'soft' };
      case 'ticker': return { ...base, x: 0, y: 90, w: 100, h: 8, text: 'ยินดีต้อนรับ • โปรโมชันพิเศษวันนี้ • ขอบคุณที่มาอุดหนุน', size: 3, color: '#FFFFFF', bg: '#B91C1C', speed: 4, font: 'prompt', weight: 600, dir: 'left' };
      case 'countdown': { const d = new Date(Date.now() + 3 * 86400000); const p = (n) => String(n).padStart(2, '0');
        return { ...base, x: 55, y: 62, w: 42, h: 24, target: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`, label: 'โปรโมชันหมดเวลาใน', endText: 'หมดเวลาแล้ว', size: 4, color: '#FFFFFF', boxColor: '#B91C1C', font: 'kanit' }; }
      case 'slideshow': return { ...base, x: 30, y: 22, w: 36, h: 52, images: [], interval: 4, trans: 'fade', fit: 'cover', radius: 1.2 };
      case 'qr': return { ...base, x: 84, y: 66, w: 12, h: sq(12), data: '', fg: '#000000', bg: '#FFFFFF', pad: 0.8, label: '', radius: 0.8 };
      case 'heading': return { ...base, x: 25, y: 40, w: 50, h: 7, text: 'หัวข้อของคุณ', hstyle: 'both', color: '#FFFFFF', lc: '#F2C98A', th: 0.25, size: 2.6, font: 'mitr', ls: 0, align: 'left' };
      case 'card': return { ...base, x: 30, y: 30, w: 38, h: 28, title: 'โปรวันนี้', text: 'รายละเอียดโปรโมชัน\nเพิ่มได้หลายบรรทัด', bg: '#000000', bgOp: 45, color: '#FFFFFF', tcolor: '#F2C98A', acc: '#F2C98A', accSide: 'left', cbc: '#F2C98A', cbw: 0.15, radius: 1.4, size: 2, font: 'prompt', align: 'left', shadow: true };
      case 'glass': return { ...base, x: 20, y: 25, w: 60, h: 50, tint: '#FFFFFF', tintOp: 14, blur: 8, radius: 2, gbc: '#FFFFFF', gbcOp: 40, gbw: 0.12, shadow: true };
      case 'glow': return { ...base, x: 25, y: 20, w: 50, h: 60, color: '#FFB347', op: 55, hard: 0, shape: 'ellipse', blend: true, pulse: false, speed: 1 };
      case 'arrow': return { ...base, x: 40, y: 40, w: 16, h: 16, astyle: 'curve', color: '#FFE600', th: 1.2, head: 'arrow', dash: false };
      case 'hang': return { ...base, x: 35, y: 10, w: 30, h: 36, text: 'วันนี้มีอะไร\nอร่อยบ้าง', board: '#B9803F', color: '#FFF6E5', rope: '#6B4A25', size: 2.6, font: 'itim', align: 'center', radius: 1, grain: true };
      case 'curve': return { ...base, x: 25, y: 10, w: 50, h: 24, text: 'LADA CAFE', bend: 50, fs: 30, color: '#F2C98A', oc: '', ow: 1, font: 'mitr', ls: 1, weight: 700 };
      case 'banner': return { ...base, x: 30, y: 40, w: 40, h: 12, text: 'เมนูแนะนำ', fill: '#B5446E', color: '#FFFFFF', size: 3, font: 'mitr', ls: 0 };
      case 'steamcup': return { ...base, x: 42, y: 30, w: 14, h: 25, cup: '#FFFFFF', coffee: '#6B3F1D', steam: '#FFFFFF', speed: 1 };
      case 'seal': return { ...base, x: 70, y: 30, w: 18, h: sq(18), text: 'FRESH ROASTED • HAND MADE', orn: 'bean', fill: '#2B170D', color: '#F2C98A', font: 'prompt', spin: true };
      case 'note': return { ...base, x: 60, y: 30, w: 24, h: 28, text: 'เมนูพิเศษวันนี้\nลาเต้เย็น 65.-\nเค้กชิ้นละ 59.-', paper: '#FFE680', color: '#4A3B12', size: 2.2, font: 'itim', align: 'center', tape: true, rot: 3 };
      case 'band': return { ...base, x: 0, y: 90, w: 100, h: 8, orn: 'bean', orn2: 'beans', gap: 0.6, speed: 3, scroll: true };
      case 'stars': return { ...base, x: 30, y: 40, w: 40, h: 7, rating: 4.9, size: 3, color: '#FFC107', label: 'รีวิวจากลูกค้า', tcolor: '#FFFFFF', font: 'prompt', align: 'left' };
      case 'frame': return { ...base, x: 1.5, y: 2.5, w: 97, h: 95, fstyle: 'double', fc: '#F2C98A', fw: 0.35, fr: 1.5, flen: 5, fill: '#000000', fillOp: 0 };
      case 'divider': return { ...base, x: 20, y: 40, w: 60, h: 7, dstyle: 'ornament', orn: 'bean', color: '#F2C98A', th: 0.3 };
      case 'chalk': return { ...base, x: 62, y: 25, w: 32, h: 40, text: 'เมนูแนะนำวันนี้\nลาเต้เย็น 65.-\nมัทฉะลาเต้ 85.-\nขนมปังเนยสด 45.-', size: 2.2, font: 'itim', color: '#F5F1E4', board: '#27382E', wood: '#A9743A', fw: 0.9, align: 'center', head: true };
      case 'wifi': return { ...base, x: 62, y: 66, w: 34, h: 20, label: 'FREE WI-FI', ssid: 'LaDaCafe', pass: '12345678', bg: '#FFFFFF', bgOp: 92, color: '#3B2A1E', accent: '#2F6BFF', size: 1.6, qr: false, radius: 1.2 };
      case 'hours': return { ...base, x: 58, y: 22, w: 38, h: 40, title: 'เวลาเปิด-ปิด', open: '08:00', close: '20:00', note: '', live: true, color: '#FFFFFF', accent: '#F2C98A', bg: '#000000', bgOp: 30, size: 1.9, radius: 1.2 };
      default: return base;
    }
  }
  function makeBadge(i, ctx) {
    const p = BADGE_PRESETS[i]; const b = newBlock('badge', ctx);
    return { ...b, ...p.o };
  }

  /* ---------- แบบสำเร็จรูปทั้งหน้า ---------- */
  function presetStateBase(id, ctx) {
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
          nb('sticker', { x: 57, y: 4, w: 8, h: Math.round(8 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: 'starline', anim: 'bounce', animSpeed: 1 }),
          nb('sticker', { x: 52, y: 40, w: 9, h: Math.round(9 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: 'latte', anim: 'float', animSpeed: 2.4, rot: -12 }),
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
          nb('sticker', { x: 8, y: 66, w: 9, h: Math.round(9 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: 'latte', anim: 'float', animSpeed: 2.6 }),
          nb('sticker', { x: 83, y: 66, w: 9, h: Math.round(9 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: 'cupcake', anim: 'float', animSpeed: 3, animDelay: 0.6 }),
          nb('ticker', { bg: '#0B3C49' })
        ] };
    }

    const ar = (ctx && ctx.ar) || 16 / 9, sqr = (w) => Math.round(w * ar * 10) / 10;
    if (id === 'coffee') {
      return { kind: 'free-canvas', v: 2,
        bg: { type: 'gradient', color: '#2B170D', color2: '#0F0704', angle: 160, pattern: 'dots', patColor: '#F2C98A', patOp: 5, patSize: 2.5, vig: 45, fx: 'beans', fxCount: 9, fxSize: 3, fxSpeed: 2, fxOp: 35 },
        blocks: [
          nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'double', fc: '#C8924B', fw: 0.3, fr: 1.5 }),
          nb('logo', { x: 4, y: 5, w: 16, h: 11 }),
          nb('text', { x: 22, y: 3.5, w: 56, h: 17, text: 'COFFEE MENU', size: 7, font: 'bebas', color: '#F2C98A', ls: 0.4, tshadow: 'soft', anim: 'fadeIn', animSpeed: 1.2 }),
          nb('text', { x: 22, y: 19, w: 56, h: 6, text: 'FRESHLY ROASTED • เมล็ดคั่วสดทุกวัน', size: 1.9, font: 'prompt', weight: 400, color: '#E8D2B5', ls: 0.2 }),
          nb('clock', { x: 76, y: 5, w: 19, h: 12, size: 2.6, color: '#F2C98A' }),
          nb('divider', { x: 33, y: 26, w: 30, h: 5, dstyle: 'ornament', orn: 'bean', color: '#C8924B' }),
          nb('menu', { x: 4.5, y: 33, w: 57, h: 55, title: 'กาแฟและเครื่องดื่ม', items: firstIds(6, 'drink'), cell: 'dark', titleColor: '#F2C98A', priceColor: '#F2C98A' }),
          nb('chalk', { x: 65, y: 26, w: 30.5, h: 31, text: 'เมนูแนะนำวันนี้\nสั่ง 2 แก้ว ลด 10.-\nเพิ่มช็อตกาแฟ +15.-\nถามบาริสต้าได้เลย', size: 1.9, align: 'center', rot: 1.5 }),
          nb('wifi', { x: 65, y: 58.5, w: 30.5, h: 16, size: 1.4, accent: '#B4651F', ssid: 'LaDaCafe', pass: '12345678' }),
          nb('sticker', { x: 66, y: 76, w: 6.5, h: sqr(6.5), emoji: 'moka', anim: 'float', animSpeed: 2.6 }),
          nb('sticker', { x: 76, y: 76, w: 6.5, h: sqr(6.5), emoji: 'press', anim: 'float', animSpeed: 3, animDelay: 0.5 }),
          nb('sticker', { x: 86, y: 76, w: 6.5, h: sqr(6.5), emoji: 'bag', anim: 'float', animSpeed: 2.8, animDelay: 1 }),
          nb('ticker', { x: 2.4, y: 89, w: 95.2, h: 6, size: 1.8, bg: '#1A0E07', color: '#F2C98A', text: 'เปิดทุกวัน 08:00–20:00 • กาแฟสดคั่วเอง • Free Wi-Fi • ขอบคุณที่มาอุดหนุน' })
        ] };
    }
    if (id === 'dessert') {
      const bake = firstIds(8, 'bakery');
      return { kind: 'free-canvas', v: 2,
        bg: { type: 'gradient', color: '#FFF3E8', color2: '#FAD2DE', angle: 160, pattern: 'dots', patColor: '#E88AA8', patOp: 10, patSize: 3, vig: 10, fx: 'hearts', fxCount: 10, fxSize: 2.6, fxSpeed: 2.5, fxOp: 55 },
        blocks: [
          nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'stitch', fc: '#D9628B', fw: 0.25, fr: 2 }),
          nb('text', { x: 6, y: 4, w: 56, h: 16, text: 'DESSERT MENU', size: 5.2, font: 'lobster', color: '#B5446E', align: 'left', tshadow: 'hard', tsc: '#FFFFFF', anim: 'fadeIn', animSpeed: 1.2 }),
          nb('text', { x: 6.5, y: 20, w: 50, h: 6, text: 'ขนมอบสดใหม่ทุกวัน • หวานละมุน', size: 2, font: 'prompt', weight: 500, color: '#8A4B63', align: 'left' }),
          nb('divider', { x: 6.5, y: 27, w: 30, h: 4, dstyle: 'wave', color: '#E88AA8', th: 0.35 }),
          nb('shape', { x: 4, y: 32, w: 58, h: 57, color: '#FFFFFF', opacity: 72, radius: 2.5 }),
          nb('menu', { x: 5, y: 33, w: 56, h: 55, title: 'เบเกอรี่และของหวาน', items: bake.concat(firstIds(8).filter(i => !bake.includes(i))).slice(0, 8), cell: 'none', titleColor: '#B5446E', textColor: '#6B2D45', priceColor: '#C2410C' }),
          nb('hours', { x: 66, y: 8, w: 29, h: 36, color: '#6B2D45', accent: '#B5446E', bg: '#FFFFFF', bgOp: 75, size: 2 }),
          nb('badge', { x: 70, y: 47, w: 24, h: 12, kind: 'bubble', text: 'อร่อยมาก!', fill: '#B5446E', color: '#FFFFFF', font: 'chonburi', size: 2.6, rot: -4, anim: 'wiggle', animSpeed: 2.4 }),
          nb('sticker', { x: 66, y: 62, w: 9, h: sqr(9), emoji: 'cupcake', anim: 'float', animSpeed: 2.6 }),
          nb('sticker', { x: 77, y: 64, w: 9, h: sqr(9), emoji: 'donut', anim: 'float', animSpeed: 3, animDelay: 0.5 }),
          nb('sticker', { x: 87, y: 62, w: 8, h: sqr(8), emoji: 'macaron', anim: 'float', animSpeed: 2.8, animDelay: 1 }),
          nb('ticker', { x: 2.4, y: 89, w: 95.2, h: 6, size: 1.8, bg: '#B5446E', color: '#FFFFFF', text: 'ขนมอบใหม่ทุกวัน • สั่งเค้กวันเกิดล่วงหน้า 1 วัน • ขอบคุณที่มาอุดหนุน' })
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
    { id: 'menuvideo', name: 'เมนู + วิดีโอ', desc: 'โลโก้ เมนูช่อง วิดีโอ ข้อความท้าย' },
    { id: 'coffee', name: 'Coffee Menu (โทนเข้ม)', desc: 'กรอบทอง เมล็ดกาแฟลอย ป้ายชอล์ก Wi-Fi' },
    { id: 'dessert', name: 'Dessert Menu (โทนหวาน)', desc: 'พาสเทล หัวใจลอย เวลาเปิด-ปิด สติกเกอร์ขนม' }
  ];
  /* ---------- เทมเพลตสำเร็จรูป (แสดงในหน้าเลือกเทมเพลต) ---------- */
  const TEMPLATES = [
    { id: 'coffee-menu', preset: 'coffee', name: 'Coffee Menu', desc: 'โทนน้ำตาลเข้มสไตล์บาร์กาแฟ เมนูกาแฟและเครื่องดื่ม', tools: ['กรอบทอง', 'เส้นคั่น', 'ป้ายชอล์ก', 'Wi-Fi', 'แสงเรืองรอง'] },
    { id: 'dessert-menu', preset: 'dessert', name: 'DESSERT MENU', desc: 'ป้ายห้อยเชือกชมพู ภาพขนมแบบโพลารอยด์ โปรและเวลาเปิด-ปิด', tools: ['ป้ายห้อยเชือก', 'การ์ดโปร', 'เวลาเปิด-ปิด', 'กรอบเย็บ', 'เส้นคลื่น'] },
    { id: 'tpl-promo', preset: 'promo', name: 'โปรโมชันบิลบอร์ด', desc: 'พาดหัวใหญ่ ป้ายลดราคา นับถอยหลัง ข้อความวิ่ง', tools: ['กรอบหลอดไฟ', 'แสงเรืองรอง', 'ลูกศรชี้', 'ประกายลอย'] },
    { id: 'tpl-welcome', preset: 'welcome', name: 'ต้อนรับ + นาฬิกา', desc: 'หน้าจอต้อนรับ โลโก้ นาฬิกา Wi-Fi สำหรับลูกค้า', tools: ['กรอบมุม', 'แผ่นกระจกฝ้า', 'แสงเรืองรอง', 'การ์ด Wi-Fi', 'ไอน้ำลอย'] },
    { id: 'tpl-chalk', preset: 'chalk', name: 'Chalkboard Classic', desc: 'กระดานดำเขียนชอล์กแบบคาเฟ่ดั้งเดิม', tools: ['กรอบไม้', 'ป้ายชอล์ก', 'ริบบิ้น', 'เวลาเปิด-ปิด', 'หัวข้อจุดไข่ปลา'] },
    { id: 'tpl-matcha', preset: 'matcha', name: 'Matcha Green', desc: 'ชื่อร้านโค้งกลางจอ เมนูภาพวงกลมแถวเดียว โทนเขียวสดชื่น', tools: ['กรอบลายหรู', 'ตัวอักษรโค้ง', 'หัวข้อ', 'การ์ดข้อความ', 'การ์ด Wi-Fi'] },
    { id: 'tpl-brunch', preset: 'brunch', name: 'Brunch & Bakery', desc: 'ป้ายไม้ห้อย โน้ตโปร และการ์ดเมนูใหญ่ 2 ใบสลับหน้า', tools: ['ป้ายห้อยเชือก', 'โน้ตแปะ', 'ริบบิ้น', 'กรอบเย็บ', 'เส้นซิกแซก'] },
    { id: 'tpl-summer', preset: 'summer', name: 'Cool Summer Drinks', desc: 'แถบเมนูเลื่อนวนบนแผ่นกระจกฝ้า การ์ดโปรซัมเมอร์ ลูกศรชี้', tools: ['ตัวอักษรโค้ง', 'แผ่นกระจกฝ้า', 'การ์ดข้อความ', 'ลูกศรชี้', 'กรอบนีออน'] },
    { id: 'tpl-minimal', preset: 'minimal', name: 'Minimal White', desc: 'ขาวสะอาด สไลด์เมนูใหญ่ทีละอย่าง การ์ดโปรและเวลาเปิดปิด', tools: ['หัวข้อแถบสี', 'การ์ดข้อความ', 'เวลาเปิด-ปิด', 'เส้นคั่น'] },
    { id: 'tpl-retro', preset: 'retro', name: 'Retro Diner', desc: 'โทนแดงครีมสไตล์ร้านอาหารย้อนยุค เมนูแบบใบเสร็จ ป้ายห้อย', tools: ['กรอบสองชั้น', 'ริบบิ้น', 'ตัวอักษรโค้ง', 'ป้ายห้อยเชือก', 'ลูกศรชี้', 'โน้ตแปะ'] },
    { id: 'tpl-night', preset: 'night', name: 'Night Bar Neon', desc: 'นีออนม่วงชมพู เมนูจัดอันดับ การ์ดโปรกลางคืน เวลาเปิดเลยเที่ยงคืน', tools: ['กรอบนีออน', 'แผ่นกระจกฝ้า', 'แสงเรืองรอง', 'หัวข้อ', 'การ์ดข้อความ'] }
  ];
  const CANVAS_TPL_IDS = ['free-canvas', 'tpl-menuboard', 'tpl-menuvideo'].concat(TEMPLATES.map(t => t.id));
  const isCanvasTpl = (id) => CANVAS_TPL_IDS.includes(id);
  const templatePreset = (id) => { const t = TEMPLATES.find(x => x.id === id); return t ? t.preset : ({ 'tpl-menuboard': 'menuboard', 'tpl-menuvideo': 'menuvideo' }[id] || null); };

  function templateState(id, ctx) {
    const nb = (t, o) => ({ ...newBlock(t, ctx), ...o });
    const prods = ((ctx && ctx.products) || []);
    const ids = (n, type) => prods.filter(p => !type || p.type === type).slice(0, n).map(p => p.id);
    const ar = (ctx && ctx.ar) || 16 / 9, sqr = (w) => Math.round(w * ar * 10) / 10;
    const st = (x, y, w, emoji, o) => nb('sticker', { x, y, w, h: sqr(w), emoji, ...o });
    const mkS = (bg, blocks) => ({ kind: 'free-canvas', v: 2, bg, blocks });
    if (id === 'minimal') {
      return mkS({ type: 'gradient', color: '#FFFFFF', color2: '#EFEAE2', angle: 170, vig: 0 }, [
        nb('heading', { x: 6, y: 5, w: 40, h: 8, text: 'TODAY ON THE MENU', hstyle: 'bar', color: '#2B2B2B', lc: '#C8924B', size: 2.4, font: 'prompt', ls: 0.12 }),
        nb('menu', { x: 4, y: 16, w: 60, h: 72, title: '', layout: 'spotlight', items: ids(6), interval: 5, accent: '#C8924B', textColor: '#2B2B2B', priceColor: '#C8924B', ribbon: 'แนะนำวันนี้' }),
        nb('card', { x: 68, y: 16, w: 28, h: 34, title: 'วันนี้พิเศษ', text: 'สั่งเมนูแนะนำ\nแถมคุกกี้ 1 ชิ้น', bg: '#FFFFFF', bgOp: 100, color: '#2B2B2B', tcolor: '#C8924B', acc: '#C8924B', cbc: '#E5DDD0', size: 1.8, font: 'mitr' }),
        nb('hours', { x: 68, y: 54, w: 28, h: 34, size: 1.5, color: '#2B2B2B', accent: '#C8924B', bg: '#FFFFFF', bgOp: 100 }),
        nb('divider', { x: 6, y: 91, w: 88, h: 4, dstyle: 'solid', color: '#C8924B', th: 0.15 })
      ]);
    }
    if (id === 'retro') {
      return mkS({ type: 'gradient', color: '#F7E7C6', color2: '#F0D49B', angle: 160, pattern: 'stripes', patColor: '#C1272D', patOp: 6, patSize: 3, vig: 12 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'double', fc: '#C1272D', fw: 0.4, fr: 1 }),
        nb('banner', { x: 6, y: 4, w: 44, h: 13, text: 'RETRO DINER', fill: '#C1272D', color: '#FFF4D6', font: 'anton', size: 4, ls: 0.1 }),
        nb('curve', { x: 52, y: 2, w: 44, h: 22, text: 'OPEN DAILY', bend: 40, fs: 22, color: '#C1272D', font: 'anton', ls: 2 }),
        nb('menu', { x: 6, y: 22, w: 46, h: 68, title: 'เมนูของเรา', layout: 'receipt', items: ids(8), ribbon: 'ขอบคุณที่มาอุดหนุน', paper: '#FFFDF5', ink: '#5A1A1A' }),
        nb('hang', { x: 58, y: 28, w: 34, h: 30, text: 'วันนี้พิเศษ!\nเมนูชุดคู่ 99.-', board: '#C1272D', color: '#FFF4D6', rope: '#5A1A1A', size: 2.4, font: 'mitr', grain: false }),
        nb('arrow', { x: 66, y: 60, w: 14, h: 14, astyle: 'wave', color: '#C1272D', th: 1, rot: 90 }),
        nb('note', { x: 62, y: 72, w: 28, h: 18, text: 'ถามพนักงานเรื่อง\nเมนูลับได้นะ', rot: 3, size: 1.8 })
      ]);
    }
    if (id === 'dessert') {
      return mkS({ type: 'gradient', color: '#FFF3E8', color2: '#FAD2DE', angle: 160, pattern: 'dots', patColor: '#E88AA8', patOp: 10, patSize: 3, vig: 10, fx: 'hearts', fxCount: 10, fxSize: 2.6, fxSpeed: 2.5, fxOp: 55 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'stitch', fc: '#D9628B', fw: 0.25, fr: 2 }),
        nb('hang', { x: 4, y: 3, w: 32, h: 30, text: 'DESSERT\nขนมอบสดใหม่', board: '#E88AA8', color: '#FFFFFF', size: 3.2, font: 'pattaya', rope: '#9A4A66' }),
        nb('card', { x: 4, y: 37, w: 32, h: 26, title: 'โปรวันนี้', text: 'เค้กชิ้นที่ 2 ลด 20%\nเมื่อสั่งคู่กับเครื่องดื่ม', bg: '#FFFFFF', bgOp: 80, color: '#6B2D45', tcolor: '#B5446E', acc: '#E88AA8', cbc: '#E88AA8', size: 1.7, font: 'mitr' }),
        nb('hours', { x: 4, y: 66, w: 32, h: 24, size: 1.45, color: '#6B2D45', accent: '#B5446E', bg: '#FFFFFF', bgOp: 75 }),
        nb('menu', { x: 39, y: 5, w: 57, h: 83, title: '', layout: 'polaroid', items: ids(8, 'bakery').concat(ids(8).filter(i => !ids(8, 'bakery').includes(i))).slice(0, 8), ink: '#6B2D45', accent: '#C2410C', scale: 1.05 }),
        nb('divider', { x: 39, y: 89, w: 57, h: 4, dstyle: 'wave', color: '#E88AA8', th: 0.3 })
      ]);
    }
    if (id === 'chalk') {
      return mkS({ type: 'gradient', color: '#2D3E34', color2: '#1B2720', angle: 160, pattern: 'dots', patColor: '#FFFFFF', patOp: 5, patSize: 3, vig: 40, fx: 'sparkle', fxCount: 10, fxSize: 1.6, fxSpeed: 3, fxOp: 40 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'double', fc: '#B9803F', fw: 0.5, fr: 0.8 }),
        nb('banner', { x: 30, y: 3, w: 40, h: 12, text: "TODAY'S MENU", fill: '#B9803F', color: '#FFF6E5', font: 'bebas', size: 3.4, ls: 0.1 }),
        nb('shape', { x: 5, y: 20, w: 44, h: 66, color: '#1F2D25', borderW: 0.8, borderColor: '#B9803F', radius: 0.8 }),
        nb('menu', { x: 6, y: 21, w: 42, h: 64, title: 'เครื่องดื่ม', items: ids(8, 'drink'), layout: 'list', cell: 'none', titleFont: 'itim', font: 'itim', titleColor: '#FFD27A', textColor: '#F5F1E4', priceColor: '#FFD27A' }),
        nb('chalk', { x: 51, y: 20, w: 44, h: 30, text: 'เมนูแนะนำวันนี้\nสั่งครบ 2 แก้ว ลด 10.-\nขนมปังปิ้งเนยสด 45.-\nถามพนักงานได้เลย', size: 2.1 }),
        nb('divider', { x: 51, y: 51, w: 44, h: 2.5, dstyle: 'dashed', color: '#F5F1E4', th: 0.25 }),
        nb('hours', { x: 51, y: 55, w: 44, h: 26, size: 1.5, bg: '#1F2D25', bgOp: 90, color: '#F5F1E4', accent: '#FFD27A', title: 'เปิดบริการ' }),
        nb('heading', { x: 5, y: 89, w: 90, h: 6, text: 'ขอบคุณที่มาอุดหนุน', hstyle: 'dots', color: '#F5F1E4', lc: '#B9803F', size: 2, font: 'itim' })
      ]);
    }
    if (id === 'matcha') {
      return mkS({ type: 'gradient', color: '#EAF4DC', color2: '#BFDDA0', angle: 160, pattern: 'dots', patColor: '#4E7D32', patOp: 8, patSize: 3, vig: 10, fx: 'leaves', fxCount: 8, fxSize: 3.4, fxSpeed: 2, fxOp: 60 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'ornate', fc: '#4E7D32', fw: 0.28, fr: 2 }),
        nb('glow', { x: 20, y: -10, w: 60, h: 55, color: '#FFFFFF', op: 70, shape: 'ellipse' }),
        nb('curve', { x: 20, y: 2, w: 60, h: 28, text: 'MATCHA CAFE', bend: 55, fs: 25, color: '#2F5D1E', oc: '#FFFFFF', ow: 1.2, font: 'pattaya', ls: 1 }),
        nb('heading', { x: 25, y: 28, w: 50, h: 7, text: 'เมนูมัทฉะและชาเขียว', hstyle: 'both', color: '#2F5D1E', lc: '#4E7D32', size: 2.6, font: 'mitr' }),
        nb('menu', { x: 6, y: 37, w: 88, h: 30, title: '', layout: 'bubbles', items: ids(6, 'drink'), accent: '#4E7D32', textColor: '#254717', priceColor: '#2F5D1E' }),
        nb('card', { x: 6, y: 70, w: 42, h: 21, title: 'เพิ่มความอร่อย', text: 'เปลี่ยนเป็นนมโอ๊ต +10.-\nเพิ่มวิปครีม +10.-', bg: '#FFFFFF', bgOp: 75, color: '#254717', tcolor: '#2F5D1E', acc: '#4E7D32', cbc: '#4E7D32', size: 1.7, font: 'mitr' }),
        nb('wifi', { x: 52, y: 71, w: 42, h: 20, size: 1.6, accent: '#4E7D32', ssid: 'MatchaCafe', pass: '12345678' })
      ]);
    }
    if (id === 'brunch') {
      return mkS({ type: 'gradient', color: '#FFF8E7', color2: '#FBE3B8', angle: 160, pattern: 'checker', patColor: '#E07A1F', patOp: 4, patSize: 4, vig: 8 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'stitch', fc: '#E07A1F', fw: 0.25, fr: 1.6 }),
        nb('hang', { x: 4, y: 3, w: 29, h: 36, text: 'BRUNCH\nเสิร์ฟถึง 11:00', board: '#C8671A', color: '#FFF3E0', size: 3, font: 'bebas', rope: '#7A3E0B' }),
        nb('note', { x: 5, y: 45, w: 27, h: 30, text: 'เมนูพิเศษวันนี้\nไข่เบเนดิกต์ + กาแฟ\nเพียง 129.-', rot: -4, size: 2 }),
        nb('divider', { x: 5, y: 80, w: 27, h: 5, dstyle: 'zigzag', color: '#E07A1F', th: 0.28 }),
        nb('menu', { x: 36, y: 6, w: 60, h: 70, title: '', layout: 'duo', items: ids(6), cell: 'light', interval: 5, textColor: '#5A2D0C', priceColor: '#B8560E' }),
        nb('banner', { x: 38, y: 80, w: 56, h: 12, text: 'อาหารเช้าทุกวัน 07:00 - 11:00 น.', fill: '#B8560E', size: 2, font: 'mitr' })
      ]);
    }
    if (id === 'summer') {
      return mkS({ type: 'gradient', color: '#00B4DB', color2: '#0072A8', angle: 160, pattern: 'diagonal', patColor: '#FFFFFF', patOp: 5, patSize: 3, vig: 15, fx: 'bubbles', fxCount: 14, fxSize: 2.6, fxSpeed: 4, fxOp: 70 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'neon', fc: '#FFFFFF', fw: 0.3, fr: 2 }),
        nb('glow', { x: 15, y: -8, w: 70, h: 60, color: '#FFFFFF', op: 45 }),
        nb('curve', { x: 15, y: 1, w: 70, h: 32, text: 'COOL DRINKS', bend: 60, fs: 27, color: '#FFFFFF', oc: '#005F87', ow: 1.6, font: 'anton', ls: 2 }),
        nb('glass', { x: 3, y: 36, w: 94, h: 33, radius: 2, tint: '#FFFFFF', tintOp: 16 }),
        nb('menu', { x: 4, y: 38, w: 92, h: 29, title: '', layout: 'marquee', items: ids(8, 'drink'), cell: 'light', speed: 3, textColor: '#FFFFFF', priceColor: '#FFE066' }),
        nb('card', { x: 5, y: 72, w: 44, h: 20, title: 'ซัมเมอร์โปร', text: '1 แถม 1 ทุกวันพุธ\nเฉพาะเครื่องดื่มเย็น', bg: '#003F5C', bgOp: 70, color: '#FFFFFF', tcolor: '#FFD27A', acc: '#FF7A00', cbc: '#FFFFFF', size: 1.8, font: 'mitr' }),
        nb('arrow', { x: 51, y: 70, w: 14, h: 14, astyle: 'curve', color: '#FFE066', th: 0.9, rot: -35 }),
        nb('wifi', { x: 66, y: 73, w: 29, h: 18, size: 1.4, accent: '#0072A8', ssid: 'CoolCafe', pass: '12345678' })
      ]);
    }
    if (id === 'night') {
      return mkS({ type: 'gradient', color: '#120B24', color2: '#05030D', angle: 160, pattern: 'grid', patColor: '#8B5CF6', patOp: 6, patSize: 4, vig: 50, fx: 'sparkle', fxCount: 16, fxSize: 1.8, fxSpeed: 3, fxOp: 70 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'neon', fc: '#F472B6', fw: 0.3, fr: 2 }),
        nb('glow', { x: -5, y: -15, w: 60, h: 60, color: '#F472B6', op: 40 }),
        nb('text', { x: 6, y: 4, w: 60, h: 16, text: 'NIGHT BAR', size: 6.4, font: 'anton', color: '#F9A8D4', align: 'left', ls: 0.15, tshadow: 'neon', tsc: '#F472B6', anim: 'glowpulse', animSpeed: 2 }),
        nb('heading', { x: 6, y: 21, w: 52, h: 6, text: 'HAPPY HOUR 17:00 - 19:00', hstyle: 'both', color: '#FDE68A', lc: '#F472B6', size: 2, font: 'prompt' }),
        nb('glass', { x: 4, y: 29, w: 58, h: 62, radius: 2, tint: '#8B5CF6', tintOp: 12, gbc: '#F472B6' }),
        nb('menu', { x: 5, y: 31, w: 56, h: 58, title: 'เมนูแนะนำ', layout: 'ranked', items: ids(6), accent: '#F472B6', titleColor: '#F9A8D4', textColor: '#FFFFFF', priceColor: '#FDE68A' }),
        nb('card', { x: 66, y: 8, w: 29, h: 32, title: 'คืนนี้พิเศษ', text: 'ค็อกเทลแก้วที่ 2\nลด 50%\nถึงเที่ยงคืน', bg: '#1E1038', bgOp: 85, color: '#FFFFFF', tcolor: '#F9A8D4', acc: '#F472B6', cbc: '#F472B6', size: 1.8, font: 'mitr' }),
        nb('arrow', { x: 63, y: 42, w: 12, h: 12, astyle: 'curve', color: '#F9A8D4', th: 0.9, rot: 100 }),
        nb('hours', { x: 66, y: 60, w: 29, h: 28, size: 1.5, color: '#FFFFFF', accent: '#F9A8D4', bg: '#1E1038', bgOp: 85, open: '17:00', close: '02:00' })
      ]);
    }
    const s = presetStateBase(id, ctx);
    const drop = (fn) => { s.blocks = s.blocks.filter(b => !fn(b)); };
    if (id === 'coffee') {
      s.blocks.splice(1, 0, nb('glow', { x: 20, y: -12, w: 60, h: 50, color: '#FFB347', op: 35 }));
    } else if (id === 'promo') {
      s.bg.fx = 'sparkle'; s.bg.fxCount = 14; s.bg.fxSize = 2.4; s.bg.fxSpeed = 3; s.bg.fxOp = 70;
      drop(b => b.type === 'sticker' && b.emoji === 'latte');
      s.blocks.unshift(nb('glow', { x: 55, y: -5, w: 50, h: 85, color: '#FFE600', op: 55, pulse: true, speed: 1 }));
      s.blocks.unshift(nb('frame', { x: 0.8, y: 1.4, w: 98.4, h: 97.2, fstyle: 'bulbs', fc: '#FFE08A', fw: 0.3, fr: 1 }));
      s.blocks.push(nb('arrow', { x: 46, y: 41, w: 14, h: 14, astyle: 'curve', color: '#FFFFFF', th: 0.9, rot: 55, dash: true }));
    } else if (id === 'welcome') {
      s.bg.fx = 'steam'; s.bg.fxCount = 8; s.bg.fxSize = 3.4; s.bg.fxSpeed = 3; s.bg.fxOp = 45;
      s.blocks.unshift(nb('glass', { x: 6, y: 24, w: 88, h: 42, radius: 2.5, tint: '#FFFFFF', tintOp: 10 }));
      s.blocks.unshift(nb('glow', { x: 25, y: 10, w: 50, h: 70, color: '#4FD1E8', op: 30 }));
      s.blocks.unshift(nb('frame', { x: 1.5, y: 2.5, w: 97, h: 95, fstyle: 'corners', fc: '#F6D9A8', fw: 0.35, flen: 6, fr: 1.2 }));
      s.blocks.push(nb('wifi', { x: 25, y: 70, w: 50, h: 19, size: 1.6, ssid: 'LaDaCafe', pass: '12345678', qr: false }));
    } else if (id === 'menuboard') {
      s.bg.fx = 'sparkle'; s.bg.fxCount = 8; s.bg.fxSize = 1.6; s.bg.fxSpeed = 3; s.bg.fxOp = 50;
      s.blocks.unshift(nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'ornate', fc: '#FFD27A', fw: 0.28, fr: 1.2 }));
      s.blocks.push(nb('banner', { x: 66, y: 5, w: 28, h: 10, text: 'เมนูแนะนำ', fill: '#B45309', size: 2.6 }));
      s.blocks.push(nb('divider', { x: 52, y: 63.5, w: 22, h: 4, dstyle: 'wave', color: '#FFD27A', th: 0.3 }));
      s.blocks.push(nb('card', { x: 52, y: 70, w: 22, h: 20, title: 'ท็อปปิ้ง', text: 'ไข่มุก / เจลลี่ +10.-', bg: '#000000', bgOp: 35, color: '#FFFFFF', tcolor: '#FFD27A', acc: '#FFD27A', cbc: '#FFD27A', size: 1.4, font: 'mitr' }));
    } else if (id === 'menuvideo') {
      s.bg.fx = 'steam'; s.bg.fxCount = 6; s.bg.fxSize = 3; s.bg.fxSpeed = 3; s.bg.fxOp = 35;
      s.blocks.unshift(nb('glass', { x: 2.5, y: 20.5, w: 60, h: 68, radius: 2, tint: '#FFFFFF', tintOp: 8 }));
      s.blocks.unshift(nb('glow', { x: 55, y: -10, w: 45, h: 60, color: '#FFB347', op: 30 }));
      s.blocks.unshift(nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'corners', fc: '#F6D9A8', fw: 0.3, flen: 5, fr: 1 }));
      s.blocks.push(nb('heading', { x: 24, y: 17.5, w: 30, h: 5, text: 'เมนูวันนี้', hstyle: 'pill', lc: '#F2C98A', size: 1.9, font: 'mitr' }));
    }
    return s;
  }

  const presetState = (id, ctx) => templateState(id, ctx);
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
      if (MENU_X[b.layout] && items.length) { inn.style.setProperty('--mx', String(num(b.scale, 1))); MENU_X[b.layout](inn, b, ctx, items, tc, pc); return; }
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
      inn.innerHTML = STK.svg(b.emoji, 'width:100%;height:100%;display:block;overflow:visible;' + (b.flip ? 'transform:scaleX(-1);' : ''));
      inn.style.overflow = 'visible';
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

  /* ---------- ลูกเล่นตกแต่งใหม่: กรอบ / เส้นคั่น / กระดานชอล์ก / Wi-Fi / เวลาเปิด-ปิด ---------- */
  const encC = (c) => String(c).replace('#', '%23');
  const THAI_DAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const toMin = (s, d) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '')); return m ? Math.min(23, +m[1]) * 60 + Math.min(59, +m[2]) : d; };
  const hhmm = (s, d) => { const v = toMin(s, d); return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0'); };
  const wifiEsc = (s) => String(s || '').replace(/([\\;,:"])/g, '\\$1');
  const ORN_SHAPES = {
    diamond: (c) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><polygon points="50,12 88,50 50,88 12,50" fill="${c}"/><polygon points="50,30 70,50 50,70 30,50" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="4"/></svg>`,
    dot: (c) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><circle cx="50" cy="50" r="26" fill="${c}"/></svg>`
  };
  Object.assign(fillers, {
    frame(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const c = safeColor(b.fc, '#F2C98A'), w = Math.max(.05, num(b.fw, .35)), r = Math.max(0, num(b.fr, 1.5)), st = b.fstyle || 'double';
      const box = mk('div', 'fr-box'); inn.appendChild(box);
      const add = (css) => { const e = mk('div', 'fr-l'); e.style.cssText = css; box.appendChild(e); return e; };
      const fillA = num(b.fillOp, 0);
      if (fillA > 0) { box.style.background = rgba(b.fill || '#000000', fillA / 100); box.style.borderRadius = U(r); }
      switch (st) {
        case 'corners': { const L = U(Math.max(1.5, num(b.flen, 5)));
          [['top', 'left'], ['top', 'right'], ['bottom', 'left'], ['bottom', 'right']].forEach(([v, h]) => add(`${v}:0;${h}:0;width:${L};height:${L};border-${v}:${U(w)} solid ${c};border-${h}:${U(w)} solid ${c};border-${v}-${h}-radius:${U(r)}`));
          break; }
        case 'stitch':
          add(`inset:0;border:${U(w)} solid ${c};border-radius:${U(r)}`);
          add(`inset:${U(w * 3)};border:${U(w * .6)} dashed ${c};border-radius:${U(Math.max(0, r - w * 2))}`);
          break;
        case 'neon':
          add(`inset:0;border:${U(w)} solid ${c};border-radius:${U(r)};box-shadow:0 0 ${U(.5)} ${c},0 0 ${U(1.6)} ${c},inset 0 0 ${U(.8)} ${c}`);
          break;
        case 'ornate': { const d = U(Math.max(1.4, w * 4.5));
          add(`inset:0;border:${U(w)} solid ${c};border-radius:${U(r)}`);
          add(`inset:${U(w * 2.6)};border:${U(w * .4)} solid ${c};border-radius:${U(Math.max(0, r - w))}`);
          [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([x, y]) => add(`${x ? 'right' : 'left'}:0;${y ? 'bottom' : 'top'}:0;width:${d};height:${d};background:${c};transform:translate(${x ? '50%' : '-50%'},${y ? '50%' : '-50%'}) rotate(45deg)`));
          break; }
        case 'bulbs': { const s = Math.max(1.6, w * 5), dot = `radial-gradient(circle, ${c} 28%, ${rgba(c, .35)} 44%, transparent 64%)`;
          const side = (css, hor, off, delay) => add(`${css};background:${dot} ${hor ? off + ' 50%' : '50% ' + off} / ${hor ? U(s) + ' 100%' : '100% ' + U(s)} ${hor ? 'repeat-x' : 'repeat-y'};animation:cv-bulb 1.2s ease-in-out ${delay}s infinite alternate`);
          [[`left:0;right:0;top:0;height:${U(s)}`, 1], [`left:0;right:0;bottom:0;height:${U(s)}`, 1], [`top:0;bottom:0;left:0;width:${U(s)}`, 0], [`top:0;bottom:0;right:0;width:${U(s)}`, 0]].forEach(([css, hor]) => { side(css, hor, '0', 0); side(css, hor, U(s / 2), -1.2); });
          add(`inset:${U(s / 2)};border:${U(w * .35)} solid ${rgba(c, .5)};border-radius:${U(r)}`);
          break; }
        case 'coupon': { const R = U(Math.max(.8, num(b.flen, 5) * .3));
          const e = add(`inset:0;border:${U(w)} dashed ${c};border-radius:${U(r)}`);
          const m = `radial-gradient(circle at 0 50%, #0000 ${R}, #000 calc(${R} + .6px)) left/51% 100% no-repeat, radial-gradient(circle at 100% 50%, #0000 ${R}, #000 calc(${R} + .6px)) right/51% 100% no-repeat`;
          e.style.webkitMask = m; e.style.mask = m;
          if (fillA > 0) { box.style.webkitMask = m; box.style.mask = m; }
          break; }
        default:
          add(`inset:0;border:${U(w)} solid ${c};border-radius:${U(r)}`);
          add(`inset:${U(w * 3.2)};border:${U(w * .45)} solid ${c};border-radius:${U(Math.max(0, r - w * 2))}`);
      }
    },
    divider(inn, b) {
      inn.style.alignItems = 'center';
      const c = safeColor(b.color, '#F2C98A'), th = Math.max(.05, num(b.th, .3)), st = b.dstyle || 'ornament';
      const row = mk('div', 'dv-row'); inn.appendChild(row);
      const seg = (css) => { const e = mk('div', 'dv-seg'); e.style.cssText = css; row.appendChild(e); return e; };
      const tile = (path, vb, hMul, wMul) => seg(`height:${U(th * hMul)};background:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}'><path d='${path}' fill='none' stroke='${c}' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/></svg>`)}") center/${U(th * wMul)} 100% repeat-x`);
      switch (st) {
        case 'solid': seg(`height:${U(th)};background:${c};border-radius:${U(th)}`); break;
        case 'double': seg(`height:${U(th * 3.6)};border-top:${U(th)} solid ${c};border-bottom:${U(th)} solid ${c}`); break;
        case 'dashed': seg(`height:${U(th)};background:repeating-linear-gradient(90deg,${c} 0 ${U(th * 6)},transparent ${U(th * 6)} ${U(th * 10)})`); break;
        case 'dots': seg(`height:${U(th * 2.4)};background:radial-gradient(circle,${c} 36%,transparent 40%) 0 50%/${U(th * 4.8)} 100% repeat-x`); break;
        case 'wave': tile('M0 5 Q5 -1 10 5 T20 5', '0 0 20 10', 7, 14); break;
        case 'zigzag': tile('M0 8 L5 2 L10 8 L15 2 L20 8', '0 0 20 10', 7, 14); break;
        default: {
          const l = seg(`flex:1;height:${U(th)};background:linear-gradient(90deg,transparent,${c});border-radius:${U(th)}`);
          const o = mk('div', 'dv-orn'); const k = b.orn || 'bean';
          o.innerHTML = ORN_SHAPES[k] ? ORN_SHAPES[k](c) : STK.svg(k);
          row.appendChild(o);
          seg(`flex:1;height:${U(th)};background:linear-gradient(270deg,transparent,${c});border-radius:${U(th)}`);
        }
      }
    },
    chalk(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const board = safeColor(b.board, '#27382E'), chalkC = safeColor(b.color, '#F5F1E4'), wood = safeColor(b.wood, '#A9743A'), fw = Math.max(0, num(b.fw, .9));
      const fr = mk('div', 'ck-frame');
      fr.style.background = board; fr.style.border = fw > 0 ? `${U(fw)} solid ${wood}` : 'none';
      const tex = mk('div', 'ck-tex'); tex.style.backgroundImage = `radial-gradient(ellipse at 18% 28%, rgba(255,255,255,.09), transparent 55%), radial-gradient(ellipse at 82% 72%, rgba(255,255,255,.07), transparent 50%), repeating-linear-gradient(115deg, rgba(255,255,255,.035) 0 ${U(.3)}, transparent ${U(.3)} ${U(1.2)})`;
      fr.appendChild(tex);
      const t = mk('div', 'ck-txt');
      t.style.justifyContent = jc(b.align || 'center'); t.style.textAlign = b.align || 'center';
      t.style.fontFamily = FONTS[b.font] || FONTS.itim; t.style.fontSize = U(num(b.size, 2.2)); t.style.color = chalkC;
      t.style.textShadow = `0 0 ${U(.25)} ${rgba(chalkC, .55)}`; t.style.padding = U(num(b.size, 2.2) * .8);
      const lines = String(b.text || '').split('\n');
      const body = mk('div', 'ck-body');
      lines.forEach((ln, i) => {
        const d = mk('div', 'ck-line'); d.textContent = ln || '\u00A0';
        if (i === 0 && b.head !== false && lines.length > 1) {
          d.style.fontSize = '1.4em'; d.style.marginBottom = U(num(b.size, 2.2) * .25);
          const u = mk('i', 'ck-ul'); u.style.background = chalkC; u.style.height = U(.22); u.style.margin = `${U(num(b.size, 2.2) * .2)} ${b.align === 'left' ? '0' : 'auto'} ${U(num(b.size, 2.2) * .35)} ${b.align === 'right' ? 'auto' : (b.align === 'left' ? '0' : 'auto')}`;
          body.appendChild(d); body.appendChild(u);
        } else body.appendChild(d);
      });
      t.appendChild(body); fr.appendChild(t); inn.appendChild(fr);
    },
    wifi(inn, b, ctx) {
      inn.style.alignItems = 'stretch';
      const acc = safeColor(b.accent, '#2F6BFF'), col = safeColor(b.color, '#3B2A1E'), size = num(b.size, 2.2);
      const card = mk('div', 'wf-card');
      card.style.background = rgba(b.bg || '#FFFFFF', num(b.bgOp, 92) / 100); card.style.borderRadius = U(num(b.radius, 1.2));
      card.style.fontFamily = FONTS[b.font] || FONTS.prompt; card.style.color = col; card.style.padding = `${U(size * .55)} ${U(size * .8)}`; card.style.gap = U(size * .8);
      const ic = mk('div', 'wf-ic'); ic.style.color = acc;
      ic.innerHTML = `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"><path d="M10 38 A56 56 0 0 1 90 38"/><path d="M25 54 A35 35 0 0 1 75 54"/><path d="M39 69 A16 16 0 0 1 61 69"/><circle cx="50" cy="83" r="4.5" fill="currentColor" stroke="none"/></svg>`;
      const tx = mk('div', 'wf-tx');
      const lab = mk('div', 'wf-lab'); lab.textContent = b.label || ''; lab.style.color = acc; lab.style.fontSize = U(size * 1.05);
      tx.appendChild(lab);
      const row = (k, v) => { if (!v) return; const r = mk('div', 'wf-row'); const kk = mk('span', 'wf-k'); kk.textContent = k; kk.style.fontSize = U(size * .72); const vv = mk('b', 'wf-v'); vv.textContent = v; vv.style.fontSize = U(size); r.appendChild(kk); r.appendChild(vv); tx.appendChild(r); };
      row('ชื่อไวไฟ', b.ssid); row('รหัสผ่าน', b.pass);
      card.appendChild(ic); card.appendChild(tx);
      if (b.qr && b.ssid) {
        const q = mk('img', 'wf-qr'); q.alt = 'QR';
        q.src = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=0&format=png&color=${hex6(col, '#3B2A1E')}&bgcolor=${hex6(b.bg, '#FFFFFF')}&data=${encodeURIComponent(`WIFI:T:${b.pass ? 'WPA' : 'nopass'};S:${wifiEsc(b.ssid)};P:${wifiEsc(b.pass)};;`)}`;
        q.addEventListener('error', () => q.remove(), { once: true });
        card.appendChild(q);
      }
      inn.appendChild(card);
      const fitW = () => { const cs = getComputedStyle(card), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), avail = card.clientHeight - pad, need = tx.scrollHeight; if (avail > 0 && need > avail) { tx.style.transform = `scale(${(avail / need).toFixed(3)})`; tx.style.transformOrigin = 'left center'; } };
      if (ctx && ctx.fits) ctx.fits.push(fitW);
    },
    hours(inn, b, ctx) {
      inn.style.alignItems = 'stretch';
      const col = safeColor(b.color, '#FFFFFF'), acc = safeColor(b.accent, '#F2C98A'), size = num(b.size, 2.2);
      const card = mk('div', 'hr-card');
      card.style.background = rgba(b.bg || '#000000', num(b.bgOp, 30) / 100); card.style.borderRadius = U(num(b.radius, 1.2));
      card.style.fontFamily = FONTS[b.font] || FONTS.prompt; card.style.color = col; card.style.padding = U(size * .8); card.style.gap = U(size * .25);
      const closed = [0, 1, 2, 3, 4, 5, 6].map(i => !!b['cd' + i]);
      const nClosed = closed.filter(Boolean).length;
      const mk1 = (cls, txt, fs, extra) => { const e = mk('div', cls); e.textContent = txt; e.style.fontSize = U(fs); if (extra) e.style.cssText += extra; card.appendChild(e); return e; };
      if (b.title) mk1('hr-title', b.title, size * 1.15, `color:${acc};font-weight:700;`);
      mk1('hr-days', nClosed === 7 ? 'ปิดทุกวัน' : 'เปิดบริการ', size * .85, 'opacity:.9;');
      mk1('hr-time', `${hhmm(b.open, 480)} – ${hhmm(b.close, 1200)} น.`, size * 1.7, 'font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums;');
      if (nClosed > 0 && nClosed < 7) mk1('hr-off', 'หยุดวัน' + closed.map((c, i) => c ? THAI_DAYS[i] : '').filter(Boolean).join(' '), size * .8, 'opacity:.85;');
      else if (nClosed === 0) mk1('hr-off', 'ทุกวัน', size * .8, 'opacity:.85;');
      if (b.note) mk1('hr-note', b.note, size * .78, `color:${acc};`);
      if (b.live !== false) {
        const pill = mk('div', 'hr-pill'); pill.style.fontSize = U(size * .85); card.appendChild(pill);
        const tick = () => {
          const d = new Date(), mins = d.getHours() * 60 + d.getMinutes(), day = d.getDay();
          const o = toMin(b.open, 480), c = toMin(b.close, 1200);
          const open = c > o ? (!closed[day] && mins >= o && mins < c) : ((mins >= o && !closed[day]) || (mins < c && !closed[(day + 6) % 7]));
          pill.textContent = open ? 'เปิดอยู่ตอนนี้' : 'ปิดอยู่ตอนนี้';
          pill.style.background = open ? '#16A34A' : '#DC2626';
        };
        tick(); if (ctx && ctx.timers) ctx.timers.push(setInterval(tick, 30000));
      }
      const inner = mk('div', 'hr-in'); inner.style.gap = U(size * .25);
      while (card.firstChild) inner.appendChild(card.firstChild);
      card.style.gap = '0'; card.appendChild(inner); inn.appendChild(card);
      const fit = () => { const cs = getComputedStyle(card), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), avail = card.clientHeight - pad, need = inner.offsetHeight; if (avail > 0 && need > avail) { inner.style.transform = `scale(${(avail / need).toFixed(3)})`; inner.style.transformOrigin = 'center center'; } };
      if (ctx && ctx.fits) ctx.fits.push(fit);
    }
  });

  /* ---------- พื้นหลังเคลื่อนไหว (อนุภาคลอย) ---------- */
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const FX_DEFS = {
    beans: { mode: 'fall', base: 90, svg: () => STK.svg('bean') },
    leaves: { mode: 'fall', base: 80, svg: (i) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" stroke-linejoin="round" stroke-linecap="round"><path d="M15 86 Q8 32 70 14 Q92 10 86 36 Q80 88 15 86Z" fill="${['#6DBE5B', '#4FA34A', '#9BCB5A'][i % 3]}" stroke="#3B2A1E" stroke-width="4"/><path d="M15 86 Q46 56 78 24" stroke="#3B2A1E" stroke-width="3.5" fill="none"/></svg>` },
    hearts: { mode: 'rise', base: 70, svg: (i) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><path d="M50 88 C8 58 14 18 38 18 Q48 18 50 30 Q52 18 62 18 C86 18 92 58 50 88Z" fill="${['#F78FB3', '#FF6B8B', '#FFB3C7'][i % 3]}"/></svg>` },
    bubbles: { mode: 'rise', base: 60, svg: () => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" fill="none" stroke-linecap="round"><circle cx="50" cy="50" r="44" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.85)" stroke-width="4"/><path d="M28 42 Q33 30 46 25" stroke="#fff" stroke-width="6"/></svg>` },
    steam: { mode: 'rise', base: 50, soft: true, svg: () => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" fill="none" stroke-linecap="round"><path d="M50 96 C22 78 78 62 50 42 C34 30 64 20 50 4" stroke="rgba(255,255,255,.75)" stroke-width="10"/></svg>` },
    sparkle: { mode: 'twinkle', base: 14, svg: (i) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><path d="M50 2 Q54 46 98 50 Q54 54 50 98 Q46 54 2 50 Q46 46 50 2Z" fill="${['#FFE9A8', '#FFFFFF', '#FFD27A'][i % 3]}"/></svg>` }
  };
  function paintFx(root, bg) {
    const def = FX_DEFS[bg.fx]; if (!def) return;
    const n = Math.max(1, Math.min(60, Math.round(num(bg.fxCount, 14)))), size = Math.max(.5, num(bg.fxSize, 4)), spd = Math.max(.5, num(bg.fxSpeed, 4));
    const layer = mk('div', 'cv-fx'); layer.style.opacity = Math.max(.05, Math.min(1, num(bg.fxOp, 70) / 100));
    const rnd = mulberry(String(bg.fx).length * 977 + n * 31 + 7);
    for (let i = 0; i < n; i++) {
      const r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd(), r5 = rnd();
      const sz = size * (.55 + r1 * .9);
      const p = mk('i', 'cv-pt'); p.style.left = (r2 * 96).toFixed(1) + '%'; p.style.width = U(sz); p.style.height = U(sz);
      if (def.soft) p.style.filter = `blur(${U(.12)})`;
      const dur = (def.base / spd) * (.7 + r3 * .8), dl = -(r4 * dur);
      const inner = mk('span', 'cv-pt-in'); inner.innerHTML = def.svg(i); p.appendChild(inner);
      if (def.mode === 'twinkle') {
        p.style.top = (r4 * 96).toFixed(1) + '%';
        p.style.animation = `cv-twinkle ${dur.toFixed(2)}s ease-in-out ${dl.toFixed(2)}s infinite`;
      } else {
        p.style.top = (r4 * 100 - 6).toFixed(1) + '%';
        p.style.animation = `${def.mode === 'fall' ? 'cv-fall' : 'cv-rise'} ${dur.toFixed(2)}s linear ${dl.toFixed(2)}s infinite`;
        inner.style.setProperty('--sx', (1 + r5 * 2.5).toFixed(2)); inner.style.setProperty('--rot', def.mode === 'fall' ? (15 + r5 * 40).toFixed(0) : '8');
        inner.style.animation = `cv-sway ${(3 + r5 * 3).toFixed(2)}s ease-in-out ${(-r5 * 3).toFixed(2)}s infinite`;
      }
      layer.appendChild(p);
    }
    root.appendChild(layer);
  }

  /* ---------- เมนูรูปแบบใหม่ (เมนูเด่น / การ์ดแนวนอน / สไลด์ขยายใหญ่ / ป้ายราคา / อันดับขายดี) ---------- */
  const isDarkHex = (c) => { const m = /^#([0-9a-f]{6})$/i.exec(String(c)); if (!m) return false; const n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 150; };
  const onColor = (c) => isDarkHex(c) ? '#FFFFFF' : '#1B1209';
  function mxPic(p, pc, cls) {
    const pic = mk('div', 'mx-pic' + (cls && cls !== 'mx-pic' ? ' ' + cls : '')); const url = productImageUrl(p);
    const fb = () => { pic.innerHTML = p.type === 'bakery' ? ICON_CAKE : ICON_CUP; pic.classList.add('mx-pic-icon'); pic.style.color = pc; };
    if (url) { const img = document.createElement('img'); img.alt = ''; img.src = url; img.addEventListener('error', () => { img.remove(); fb(); }, { once: true }); pic.appendChild(img); } else fb();
    return pic;
  }
  const mxTxt = (cls, txt, color) => { const e = mk('div', cls); e.textContent = txt || ''; if (color) e.style.color = color; return e; };
  const MENU_X = {
    featured(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), cell = 'cb-cell-' + (b.cell || 'dark'), showP = b.showPrice !== false;
      const wrap = mk('div', 'mx-feat'), hero = mk('div', 'mx-hero ' + cell);
      if (b.ribbon) { const r = mxTxt('mx-ribbon', b.ribbon); r.style.background = acc; r.style.color = onColor(acc); hero.appendChild(r); }
      hero.appendChild(mxPic(items[0], pc, 'mx-hero-pic'));
      hero.appendChild(mxTxt('mx-hero-nm', items[0].name, tc));
      if (showP) hero.appendChild(mxTxt('mx-hero-pr', items[0].price, pc));
      wrap.appendChild(hero);
      const side = mk('div', 'mx-side');
      items.slice(1).forEach(p => {
        const r = mk('div', 'mx-srow ' + cell);
        r.appendChild(mxPic(p, pc, 'mx-pic')); r.appendChild(mxTxt('mx-srow-nm', p.name, tc));
        if (showP) r.appendChild(mxTxt('mx-srow-pr', p.price, pc));
        side.appendChild(r);
      });
      wrap.appendChild(side); inn.appendChild(wrap);
    },
    cards(inn, b, ctx, items, tc, pc) {
      const cols = Math.max(1, Math.min(3, Math.round(num(b.cols, 2)))), cell = 'cb-cell-' + (b.cell || 'dark');
      const g = mk('div', 'mx-cards'); g.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
      items.forEach(p => {
        const c = mk('div', 'mx-card ' + cell); c.appendChild(mxPic(p, pc, 'mx-card-pic'));
        const t = mk('div', 'mx-card-tx'); t.appendChild(mxTxt('mx-card-nm', p.name, tc));
        if (b.showPrice !== false) t.appendChild(mxTxt('mx-card-pr', p.price, pc));
        c.appendChild(t); g.appendChild(c);
      });
      inn.appendChild(g);
    },
    spotlight(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), wrap = mk('div', 'mx-spot'), dots = mk('div', 'mx-dots');
      const slides = items.map((p, i) => {
        const s = mk('div', 'mx-slide' + (i === 0 ? ' on' : ''));
        s.appendChild(mxPic(p, pc, 'mx-slide-pic'));
        const t = mk('div', 'mx-slide-tx');
        if (b.ribbon) { const r = mxTxt('mx-ribbon mx-ribbon-s', b.ribbon); r.style.background = acc; r.style.color = onColor(acc); t.appendChild(r); }
        t.appendChild(mxTxt('mx-slide-nm', p.name, tc));
        if (b.showPrice !== false) t.appendChild(mxTxt('mx-slide-pr', p.price, pc));
        s.appendChild(t); wrap.appendChild(s);
        const d = mk('i', 'mx-dot' + (i === 0 ? ' on' : '')); d.style.background = pc; dots.appendChild(d);
        return s;
      });
      if (items.length > 1) wrap.appendChild(dots);
      inn.appendChild(wrap);
      if (items.length > 1 && ctx.timers) {
        let k = 0;
        ctx.timers.push(setInterval(() => {
          k = (k + 1) % items.length;
          slides.forEach((s, i) => s.classList.toggle('on', i === k));
          [...dots.children].forEach((d, i) => d.classList.toggle('on', i === k));
        }, Math.max(2, num(b.interval, 5)) * 1000));
      }
    },
    tag(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), cell = 'cb-cell-' + (b.cell || 'dark');
      const g = mk('div', 'cb-menu-grid mx-tagg');
      items.forEach(p => {
        const c = mk('div', 'cb-cell mx-tagcell ' + cell); const pic = mxPic(p, pc, 'cb-cell-pic'); c.appendChild(pic);
        c.appendChild(mxTxt('cb-cell-name', p.name, tc));
        if (b.showPrice !== false && p.price) { const t = mxTxt('mx-pricetag', p.price); t.style.background = acc; t.style.color = onColor(acc); c.appendChild(t); }
        g.appendChild(c);
      });
      inn.appendChild(g);
    },
    ranked(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), cols = Math.max(1, Math.min(2, Math.round(num(b.cols, 1)))), rowsN = Math.ceil(items.length / cols);
      const g = mk('div', 'mx-rank'); g.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`; g.style.gridTemplateRows = `repeat(${rowsN}, minmax(0, 1fr))`;
      items.forEach((p, i) => {
        const r = mk('div', 'mx-rk'); const no = mxTxt('mx-rk-no', String(i + 1));
        if (i < 3) { no.style.background = acc; no.style.color = onColor(acc); } else { no.style.border = `${U(.18)} solid ${acc}`; no.style.color = acc; }
        r.appendChild(no); r.appendChild(mxPic(p, pc, 'mx-pic')); r.appendChild(mxTxt('mx-rk-nm', p.name, tc));
        if (b.showPrice !== false) r.appendChild(mxTxt('mx-rk-pr', p.price, pc));
        g.appendChild(r);
      });
      inn.appendChild(g);
    }
  };

  /* ---------- เมนูรูปแบบเพิ่มเติม: ภาพวงกลม / แถบเลื่อน / คู่เด่น / ใบเสร็จ / โพลารอยด์ ---------- */
  Object.assign(MENU_X, {
    bubbles(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), g = mk('div', 'mx-bubg');
      items.forEach(p => {
        const c = mk('div', 'mx-bub'), pic = mxPic(p, pc, 'mx-bub-pic'); pic.style.borderColor = acc;
        c.appendChild(pic); c.appendChild(mxTxt('mx-bub-nm', p.name, tc));
        if (b.showPrice !== false) c.appendChild(mxTxt('mx-bub-pr', p.price, pc));
        g.appendChild(c);
      });
      inn.appendChild(g);
    },
    marquee(inn, b, ctx, items, tc, pc) {
      const cell = 'cb-cell-' + (b.cell || 'dark'), wrap = mk('div', 'mx-mq'), track = mk('div', 'mx-mq-track');
      const group = () => { const gp = mk('div', 'mx-mq-group'); items.forEach(p => {
        const c = mk('div', 'mx-mqi ' + cell); c.appendChild(mxPic(p, pc, 'mx-mqi-pic')); c.appendChild(mxTxt('mx-mqi-nm', p.name, tc));
        if (b.showPrice !== false) c.appendChild(mxTxt('mx-mqi-pr', p.price, pc));
        gp.appendChild(c); }); return gp; };
      track.appendChild(group()); track.appendChild(group());
      track.style.animationDuration = Math.max(6, items.length * 5 / Math.max(.5, num(b.speed, 4) / 4)).toFixed(1) + 's';
      wrap.appendChild(track); inn.appendChild(wrap);
    },
    duo(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), cell = 'cb-cell-' + (b.cell || 'dark'), wrap = mk('div', 'mx-duo'), dots = mk('div', 'mx-dots');
      const pages = []; for (let i = 0; i < items.length; i += 2) pages.push(items.slice(i, i + 2));
      const slides = pages.map((pg, i) => {
        const s = mk('div', 'mx-duo-slide' + (i === 0 ? ' on' : ''));
        pg.forEach(p => {
          const h = mk('div', 'mx-hero ' + cell); h.appendChild(mxPic(p, pc, 'mx-hero-pic')); h.appendChild(mxTxt('mx-hero-nm', p.name, tc));
          if (b.showPrice !== false) h.appendChild(mxTxt('mx-hero-pr', p.price, pc));
          s.appendChild(h);
        });
        wrap.appendChild(s);
        const d = mk('i', 'mx-dot' + (i === 0 ? ' on' : '')); d.style.background = acc; dots.appendChild(d);
        return s;
      });
      if (pages.length > 1) wrap.appendChild(dots);
      inn.appendChild(wrap);
      if (pages.length > 1 && ctx.timers) {
        let k = 0;
        ctx.timers.push(setInterval(() => { k = (k + 1) % pages.length; slides.forEach((s, i) => s.classList.toggle('on', i === k)); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === k)); }, Math.max(2, num(b.interval, 6)) * 1000));
      }
    },
    receipt(inn, b, ctx, items) {
      const ink = safeColor(b.ink, '#3B2A1E'), paper = safeColor(b.paper, '#FBF7EE');
      const wrap = mk('div', 'mx-rcp-wrap'), p = mk('div', 'mx-rcp'); p.style.background = paper; p.style.color = ink;
      const t = inn.querySelector('.cb-menu-title');
      if (t) { t.style.color = ink; t.style.textAlign = 'center'; t.style.borderBottom = `${U(.2)} dashed ${rgba(ink, .5)}`; t.style.paddingBottom = U(.6); p.appendChild(t); }
      const body = mk('div', 'mx-rcp-body');
      items.forEach(it => {
        const r = mk('div', 'mx-rcp-row'); r.appendChild(mxTxt('mx-rcp-nm', it.name));
        const d = mk('span', 'mx-rcp-dash'); d.style.borderBottomColor = rgba(ink, .4); r.appendChild(d);
        if (b.showPrice !== false) r.appendChild(mxTxt('mx-rcp-pr', it.price));
        body.appendChild(r);
      });
      p.appendChild(body);
      if (b.ribbon) p.appendChild(mxTxt('mx-rcp-foot', b.ribbon));
      wrap.appendChild(p); inn.appendChild(wrap);
    },
    polaroid(inn, b, ctx, items) {
      const ink = safeColor(b.ink, '#3B2A1E'), acc = safeColor(b.accent, '#C2410C'), g = mk('div', 'mx-polg');
      items.forEach((p, i) => {
        const c = mk('div', 'mx-pol'); c.style.transform = `rotate(${i % 2 ? 1.8 : -2}deg)`;
        c.appendChild(mxPic(p, ink, 'mx-pol-pic')); c.appendChild(mxTxt('mx-pol-nm', p.name, ink));
        if (b.showPrice !== false) c.appendChild(mxTxt('mx-pol-pr', p.price, acc));
        g.appendChild(c);
      });
      inn.appendChild(g);
    }
  });

  /* ---------- เครื่องมือตกแต่งเพิ่มเติม: ริบบิ้น / ถ้วยกาแฟมีไอ / ตราประทับ / โน้ตแปะ / แถบลายซ้ำ / ดาวรีวิว ---------- */
  const STAR_PTS = '12,1.8 14.9,8.6 22.2,9.2 16.6,14 18.4,21.2 12,17.3 5.6,21.2 7.4,14 1.8,9.2 9.1,8.6';
  Object.assign(fillers, {
    banner(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const fill = safeColor(b.fill, '#B5446E'), col = safeColor(b.color, '#FFFFFF');
      const w = mk('div', 'bn-wrap');
      ['bn-l', 'bn-r', 'bn-fl', 'bn-fr'].forEach(c => { const e = mk('div', 'bn-p ' + c); e.style.background = fill; w.appendChild(e); });
      const m = mk('div', 'bn-main'); m.style.background = fill; m.style.color = col; m.textContent = b.text || '';
      m.style.fontFamily = FONTS[b.font] || FONTS.mitr; m.style.fontSize = U(num(b.size, 3)); m.style.letterSpacing = num(b.ls, 0) + 'em';
      w.appendChild(m); inn.appendChild(w);
    },
    steamcup(inn, b) {
      inn.style.overflow = 'visible';
      const cup = safeColor(b.cup, '#FFFFFF'), cof = safeColor(b.coffee, '#6B3F1D'), st = safeColor(b.steam, '#FFFFFF'), sp = Math.max(.4, num(b.speed, 1));
      const steam = [[36, 0], [50, .9], [64, 1.8]].map(([x, d]) => `<path d="M${x} 42 C${x - 7} 33 ${x + 7} 27 ${x} 16" stroke="${st}" stroke-width="5" opacity="0" style="animation:cv-steam ${(3.2 / sp).toFixed(2)}s ease-in-out ${(d / sp).toFixed(2)}s infinite"/>`).join('');
      inn.innerHTML = `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block;overflow:visible" fill="none" stroke="${STK.OL}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><g class="sc-steam">${steam}</g><ellipse cx="48" cy="90" rx="38" ry="7" fill="#E8E0D4"/><path d="M80 58 H86 Q95 58 95 67 Q95 77 84 77 H76" stroke-width="9"/><path d="M80 58 H86 Q95 58 95 67 Q95 77 84 77 H76" stroke="${cup}" stroke-width="3.5"/><path d="M18 50 H78 V68 Q78 88 48 88 Q18 88 18 68Z" fill="${cup}"/><ellipse cx="48" cy="50" rx="30" ry="6" fill="${cof}"/><path d="M26 60 Q28 72 34 78" stroke="rgba(0,0,0,.14)" stroke-width="3.5"/></svg>`;
    },
    seal(inn, b) {
      inn.style.overflow = 'visible';
      const fill = safeColor(b.fill, '#2B170D'), col = safeColor(b.color, '#F2C98A'), id = 'sp' + String(b.id || '').replace(/[^a-z0-9]/gi, '');
      let txt = String(b.text || 'FRESH ROASTED • HAND MADE'); const base = txt; while (txt.length < 26) txt += ' • ' + base;
      const wrap = mk('div', 'sl-wrap');
      wrap.innerHTML = `<svg viewBox="0 0 200 200" style="width:100%;height:100%;display:block;overflow:visible"><circle cx="100" cy="100" r="97" fill="${fill}" stroke="${col}" stroke-width="3"/><circle cx="100" cy="100" r="60" fill="none" stroke="${col}" stroke-width="1.6" opacity=".6"/><g style="transform-origin:100px 100px;${b.spin !== false ? 'animation:cv-spin 26s linear infinite' : ''}"><defs><path id="${id}" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0"/></defs><text font-size="19" font-weight="700" fill="${col}" font-family="${esc2(FONTS[b.font] || FONTS.prompt)}"><textPath href="#${id}" startOffset="0" textLength="484" lengthAdjust="spacing">${esc2(txt)}</textPath></text></g></svg>`;
      if (b.orn && b.orn !== 'none') { const c = mk('div', 'sl-c'); c.innerHTML = STK.svg(b.orn); wrap.appendChild(c); }
      inn.appendChild(wrap);
    },
    note(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const paper = safeColor(b.paper, '#FFE680'), col = safeColor(b.color, '#4A3B12'), size = num(b.size, 2.2);
      const p = mk('div', 'nt-paper'); p.style.background = paper; p.style.color = col;
      const t = mk('div', 'nt-txt'); t.style.fontFamily = FONTS[b.font] || FONTS.itim; t.style.fontSize = U(size); t.style.textAlign = b.align || 'center'; t.style.justifyContent = jc(b.align || 'center'); t.style.padding = U(size * .9);
      const body = mk('div', 'nt-body'); body.textContent = b.text || ''; t.appendChild(body); p.appendChild(t);
      p.appendChild(mk('div', 'nt-curl'));
      inn.appendChild(p);
      if (b.tape !== false) { const tp = mk('div', 'nt-tape'); inn.appendChild(tp); }
    },
    band(inn, b, ctx) {
      const gapU = Math.max(0, num(b.gap, .6)) * 100, ks = [b.orn || 'bean']; if (b.orn2 && b.orn2 !== 'none') ks.push(b.orn2);
      const cell = 100 + gapU, vbW = cell * ks.length;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbW} 100">${ks.map((k, i) => `<g transform="translate(${i * cell + gapU / 2} 0)">${STK.raw(k)}</g>`).join('')}</svg>`;
      const strip = mk('div', 'bd-strip'); strip.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
      strip.style.backgroundSize = 'auto 100%'; strip.style.backgroundRepeat = 'repeat-x';
      inn.appendChild(strip);
      if (b.scroll !== false) {
        const apply = () => { const h = strip.clientHeight; if (!h) return; strip.style.setProperty('--tw', (h * vbW / 100).toFixed(1) + 'px'); strip.style.animation = `bd-scroll ${(26 / Math.max(.5, num(b.speed, 3))).toFixed(1)}s linear infinite`; };
        if (ctx && ctx.fits) ctx.fits.push(apply); else apply();
      }
    },
    stars(inn, b) {
      const size = num(b.size, 3), rating = Math.max(0, Math.min(5, num(b.rating, 4.9))), col = safeColor(b.color, '#FFC107');
      inn.style.justifyContent = jc(b.align || 'left'); inn.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      const row = mk('div', 'st-wrap'); row.style.fontSize = U(size); row.style.gap = U(size * .5);
      const star = (c) => `<svg viewBox="0 0 24 24" class="st-s"><polygon points="${STAR_PTS}" fill="${c}"/></svg>`;
      const rs = mk('div', 'st-row');
      const base = mk('div', 'st-lay'); base.innerHTML = star('rgba(255,255,255,.28)').repeat(5);
      const top = mk('div', 'st-lay st-top'); top.style.width = (rating / 5 * 100).toFixed(1) + '%'; top.innerHTML = star(col).repeat(5);
      rs.appendChild(base); rs.appendChild(top); row.appendChild(rs);
      if (b.label) { const l = mk('div', 'st-lab'); l.textContent = b.label; l.style.color = safeColor(b.tcolor, '#FFFFFF'); l.style.fontSize = '.62em'; row.appendChild(l); }
      inn.appendChild(row);
    }
  });
  function esc2(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- เครื่องมือตกแต่งสำเร็จรูป (แตะเพื่อเพิ่มจากแท็บ "ตกแต่ง") ---------- */
  const DECOR_TOOLS = [
    { name: 'กรอบหลอดไฟกะพริบ', type: 'frame', o: { fstyle: 'bulbs', fc: '#FFE08A', fw: 0.3 } },
    { name: 'กรอบทองสองชั้น', type: 'frame', o: { fstyle: 'double', fc: '#C8924B' } },
    { name: 'กรอบนีออน', type: 'frame', o: { fstyle: 'neon', fc: '#6EE7F9' } },
    { name: 'กรอบคูปอง', type: 'frame', o: { fstyle: 'coupon', fc: '#F2C98A', x: 20, y: 30, w: 60, h: 40, fill: '#000000', fillOp: 25 } },
    { name: 'เส้นคั่นเมล็ดกาแฟ', type: 'divider', o: { dstyle: 'ornament', orn: 'bean' } },
    { name: 'เส้นคั่นคลื่น', type: 'divider', o: { dstyle: 'wave' } },
    { name: 'หัวข้อ เส้นสองข้าง', type: 'heading', o: { hstyle: 'both' } },
    { name: 'หัวข้อ ขีดเส้นใต้', type: 'heading', o: { hstyle: 'under', text: 'เมนูแนะนำ' } },
    { name: 'หัวข้อ ป้ายสี', type: 'heading', o: { hstyle: 'pill', text: 'ใหม่!', lc: '#FFD27A' } },
    { name: 'ริบบิ้น เมนูแนะนำ', type: 'banner', o: { text: 'เมนูแนะนำ', fill: '#B5446E' } },
    { name: 'ริบบิ้น ลดพิเศษ', type: 'banner', o: { text: 'ลดพิเศษ!', fill: '#D90429', color: '#FFE600', font: 'chonburi' } },
    { name: 'ริบบิ้น ทอง', type: 'banner', o: { text: 'BEST SELLER', fill: '#B9803F', color: '#2B170D', font: 'anton', ls: 0.08 } },
    { name: 'ป้ายห้อย ไม้', type: 'hang', o: {} },
    { name: 'ป้ายห้อย ชมพู', type: 'hang', o: { board: '#E88AA8', color: '#FFFFFF', rope: '#9A4A66', text: 'ขนมใหม่\nทุกวัน' } },
    { name: 'ตัวอักษรโค้ง', type: 'curve', o: {} },
    { name: 'การ์ด โปรวันนี้', type: 'card', o: {} },
    { name: 'การ์ด สว่าง', type: 'card', o: { bg: '#FFFFFF', bgOp: 85, color: '#3B2A1E', tcolor: '#B5446E', acc: '#B5446E', cbc: '#B5446E', title: 'แนะนำ' } },
    { name: 'แผ่นกระจกฝ้า', type: 'glass', o: {} },
    { name: 'โน้ตกระดาษเหลือง', type: 'note', o: { paper: '#FFE680' } },
    { name: 'โน้ตกระดาษชมพู', type: 'note', o: { paper: '#FFC2D4', color: '#6B2D45', text: 'วันนี้ขนมอบใหม่\nหมดแล้วหมดเลย!' } },
    { name: 'กระดานชอล์ก', type: 'chalk', o: {} },
    { name: 'แสงเรืองรอง อบอุ่น', type: 'glow', o: {} },
    { name: 'แสงเรืองรอง ชมพู', type: 'glow', o: { color: '#F472B6', pulse: true } },
    { name: 'ลูกศรโค้ง', type: 'arrow', o: {} },
    { name: 'ลูกศรประ', type: 'arrow', o: { astyle: 'wave', dash: true, color: '#FFFFFF' } },
    { name: 'การ์ด Wi-Fi', type: 'wifi', o: {} },
    { name: 'เวลาเปิด-ปิด', type: 'hours', o: {} }
  ];

  /* ---------- เครื่องมือตกแต่งที่ปรับแก้ได้จริง: หัวข้อ / การ์ด / แผ่นกระจก / แสงเรืองรอง / ลูกศร / ป้ายห้อย / ตัวอักษรโค้ง ---------- */
  Object.assign(fillers, {
    heading(inn, b) {
      const col = safeColor(b.color, '#FFFFFF'), lc = safeColor(b.lc, '#F2C98A'), th = Math.max(.08, num(b.th, .25)), st = b.hstyle || 'both', size = num(b.size, 2.6);
      const w = mk('div', 'hd-wrap'); w.style.fontFamily = FONTS[b.font] || FONTS.mitr; w.style.fontSize = U(size); w.style.color = col; w.style.letterSpacing = num(b.ls, 0) + 'em';
      w.style.justifyContent = (st === 'both' || st === 'dots') ? 'center' : jc(b.align || 'left');
      const t = mk('div', 'hd-t'); t.textContent = b.text || '';
      const seg = (right) => { const e = mk('i', 'hd-l'); if (st === 'dots') { e.style.height = U(th * 2.4); e.style.background = `radial-gradient(circle, ${lc} 36%, transparent 40%) 0 50% / ${U(th * 4.8)} 100% repeat-x`; } else { e.style.height = U(th); e.style.background = `linear-gradient(${right ? 270 : 90}deg, transparent, ${lc})`; e.style.borderRadius = U(th); } return e; };
      if (st === 'under') { w.style.flexDirection = 'column'; w.style.alignItems = b.align === 'center' ? 'center' : b.align === 'right' ? 'flex-end' : 'flex-start'; w.appendChild(t); const u = mk('i', 'hd-u'); u.style.height = U(th * 1.4); u.style.background = lc; u.style.borderRadius = U(th); u.style.marginTop = U(size * .2); w.appendChild(u); }
      else if (st === 'bar') { t.style.borderLeft = `${U(th * 3.2)} solid ${lc}`; t.style.paddingLeft = U(size * .5); w.appendChild(t); }
      else if (st === 'pill') { t.style.background = lc; t.style.color = safeColor(b.pillText, '#1B1209'); t.style.padding = `${U(size * .18)} ${U(size * .9)}`; t.style.borderRadius = '99px'; t.style.fontWeight = '700'; w.appendChild(t); }
      else { w.appendChild(seg(false)); t.style.margin = `0 ${U(size * .7)}`; w.appendChild(t); w.appendChild(seg(true)); }
      inn.appendChild(w);
    },
    card(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const size = num(b.size, 2), col = safeColor(b.color, '#FFFFFF'), tcol = safeColor(b.tcolor, '#F2C98A'), acc = safeColor(b.acc, '#F2C98A'), bw = Math.max(0, num(b.cbw, .15));
      const c = mk('div', 'cd-card'); c.style.background = b.grad ? `linear-gradient(${num(b.ga, 135)}deg, ${rgba(b.bg || '#000000', num(b.bgOp, 45) / 100)}, ${rgba(b.bg2 || '#000000', num(b.bgOp, 45) / 100)})` : rgba(b.bg || '#000000', num(b.bgOp, 45) / 100);
      c.style.borderRadius = U(num(b.radius, 1.4)); c.style.color = col; c.style.fontFamily = FONTS[b.font] || FONTS.prompt; c.style.fontSize = U(size);
      if (bw > 0) c.style.border = `${U(bw)} solid ${safeColor(b.cbc, '#F2C98A')}`;
      if (b.shadow !== false) c.style.boxShadow = `0 ${U(.4)} ${U(1.2)} rgba(0,0,0,.35)`;
      const side = b.accSide || 'left';
      if (side !== 'none') { const a = mk('i', 'cd-acc cd-acc-' + side); a.style.background = acc; a.style[side === 'top' ? 'height' : 'width'] = U(.7); c.appendChild(a); }
      const t = mk('div', 'cd-in'); t.style.textAlign = b.align || 'left'; t.style.padding = `${U(size * .8)} ${U(size * 1.1)}`; if (side === 'left') t.style.paddingLeft = U(size * 1.1 + .7); if (side === 'top') t.style.paddingTop = U(size * .8 + .7);
      if (b.title) { const h = mk('div', 'cd-t'); h.textContent = b.title; h.style.color = tcol; h.style.fontSize = '1.2em'; t.appendChild(h); }
      if (b.text) { const p = mk('div', 'cd-b'); p.textContent = b.text; t.appendChild(p); }
      c.appendChild(t); inn.appendChild(c);
    },
    glass(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const g = mk('div', 'gl-panel'), r = U(num(b.radius, 2)), blur = Math.max(0, num(b.blur, 8));
      g.style.background = rgba(b.tint || '#FFFFFF', num(b.tintOp, 14) / 100); g.style.borderRadius = r;
      const bf = `blur(${U(blur * .2)}) saturate(1.2)`; g.style.backdropFilter = bf; g.style.webkitBackdropFilter = bf;
      const bw = num(b.gbw, .12); if (bw > 0) g.style.border = `${U(bw)} solid ${rgba(b.gbc || '#FFFFFF', num(b.gbcOp, 40) / 100)}`;
      if (b.shadow !== false) g.style.boxShadow = `0 ${U(.6)} ${U(2)} rgba(0,0,0,.3), inset 0 ${U(.15)} 0 rgba(255,255,255,.25)`;
      inn.appendChild(g);
    },
    glow(inn, b) {
      inn.style.overflow = 'visible';
      const c = safeColor(b.color, '#FFB347'), op = num(b.op, 55) / 100, hard = Math.max(0, Math.min(80, num(b.hard, 0)));
      const g = mk('div', 'gw-spot'); g.style.background = `radial-gradient(${b.shape === 'circle' ? 'circle closest-side' : 'ellipse closest-side'} at 50% 50%, ${rgba(c, op)} ${hard}%, ${rgba(c, 0)} 100%)`;
      if (b.blend !== false) g.style.mixBlendMode = 'screen';
      if (b.pulse) g.style.animation = `cv-glowspot ${(4 / Math.max(.4, num(b.speed, 1))).toFixed(1)}s ease-in-out infinite`;
      inn.appendChild(g);
    },
    arrow(inn, b) {
      inn.style.overflow = 'visible';
      const c = safeColor(b.color, '#FFE600'), th = Math.max(.5, num(b.th, 1.2)) * 1.6, st = b.astyle || 'curve', head = b.head || 'arrow';
      const D = { straight: ['M4 30 L86 30', 90, 30, 0], curve: ['M4 52 C 28 -6, 66 -6, 86 36', 87, 38, 68], wave: ['M4 34 C 18 6, 32 54, 46 30 S 74 6, 86 28', 87, 29, 30], hook: ['M6 8 C 50 4, 86 20, 70 48 S 20 40, 40 54', 40, 54, 120] }[st] || ['M4 30 L86 30', 90, 30, 0];
      const hd = head === 'none' ? '' : head === 'dot' ? `<circle cx="${D[1]}" cy="${D[2]}" r="${th * 1.2}" fill="${c}" stroke="none"/>` : `<g transform="translate(${D[1]} ${D[2]}) rotate(${D[3]})"><polygon points="${th * 3.4},0 ${-th * 1.2},${-th * 2.2} ${-th * 1.2},${th * 2.2}" fill="${c}" stroke="none" /></g>`;
      inn.innerHTML = `<svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;overflow:visible" fill="none" stroke="${c}" stroke-width="${th}" stroke-linecap="round" stroke-linejoin="round"><path d="${D[0]}"${b.dash ? ` stroke-dasharray="${th * 2.2} ${th * 2.2}"` : ''}/>${hd}</svg>`;
    },
    hang(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const board = safeColor(b.board, '#B9803F'), col = safeColor(b.color, '#FFF6E5'), sc = safeColor(b.rope, '#6B4A25'), size = num(b.size, 2.6);
      const w = mk('div', 'hg-wrap');
      w.innerHTML = `<svg class="hg-rope" viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M24 30 L50 3 L76 30" stroke="${sc}" stroke-width="1.6" fill="none" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg><i class="hg-nail" style="background:${sc}"></i>`;
      const bd = mk('div', 'hg-board'); bd.style.background = board; bd.style.color = col; bd.style.fontFamily = FONTS[b.font] || FONTS.itim; bd.style.fontSize = U(size); bd.style.textAlign = b.align || 'center'; bd.style.borderRadius = U(num(b.radius, 1));
      bd.style.justifyContent = jc(b.align || 'center');
      if (b.grain !== false) bd.style.backgroundImage = `repeating-linear-gradient(90deg, rgba(0,0,0,.07) 0 ${U(.15)}, transparent ${U(.15)} ${U(1.1)}), linear-gradient(180deg, rgba(255,255,255,.16), rgba(0,0,0,.14))`;
      bd.style.boxShadow = `0 ${U(.5)} ${U(1.1)} rgba(0,0,0,.4), inset 0 0 0 ${U(.18)} rgba(0,0,0,.25)`;
      const tx = mk('div', 'hg-tx'); tx.textContent = b.text || ''; bd.appendChild(tx); w.appendChild(bd); inn.appendChild(w);
    },
    curve(inn, b) {
      const fs = num(b.fs, 30), bend = Math.max(-100, Math.min(100, num(b.bend, 50))), id = 'cv' + String(b.id || '').replace(/[^a-z0-9]/gi, '');
      const col = safeColor(b.color, '#F2C98A'), oc = b.oc ? safeColor(b.oc, '#000000') : '', y0 = 60 + bend * .35, cy = 60 - bend * 1.1;
      inn.innerHTML = `<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;overflow:visible"><defs><path id="${id}" d="M8 ${y0.toFixed(1)} Q100 ${cy.toFixed(1)} 192 ${y0.toFixed(1)}"/></defs><text font-size="${fs}" font-weight="${num(b.weight, 700)}" fill="${col}" ${oc ? `stroke="${oc}" stroke-width="${num(b.ow, 1)}" paint-order="stroke"` : ''} letter-spacing="${num(b.ls, 1)}" font-family="${esc2(FONTS[b.font] || FONTS.mitr)}" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${esc2(b.text || '')}</textPath></text></svg>`;
    }
  });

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
    if (bg.fx && bg.fx !== 'none') paintFx(root, bg);
    if (bg.type !== 'color' && num(bg.dim, 0) > 0 && (bg.type === 'image' || bg.type === 'video')) {
      const dim = mk('div', 'cv-dim'); dim.style.background = `rgba(0,0,0,${Math.min(90, bg.dim) / 100})`; root.appendChild(dim);
    }
    if (num(bg.vig, 0) > 0) {
      const v = mk('div', 'cv-vig'); v.style.background = `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${Math.min(90, bg.vig) / 100}) 100%)`; root.appendChild(v);
    }
  }

  function render(root, state, ctx) {
    ctx = ctx || {};
    if (state && Array.isArray(state.pages)) state = state.pages[Math.min(Math.max(0, ctx.pageIndex || 0), state.pages.length - 1)] || {};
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

  /* =====================================================================
     หลายหน้า (สไลด์โชว์) + เอฟเฟกต์ตอนเปลี่ยนหน้า
     รูปแบบข้อมูล:  { kind:'free-canvas', v:3, pages:[ { id, name, duration, transition:{type,dur}, bg, blocks } ] }
     ข้อมูลเก่า (หน้าเดียว: { bg, blocks }) แปลงเป็น 1 หน้าให้อัตโนมัติ
     ===================================================================== */
  const DEFAULT_TRANSITION = { type: 'fade', dur: 0.8 };
  function fixPage(p, i) {
    p = p || {};
    if (!p.id) p.id = uid();
    if (!p.name) p.name = 'หน้า ' + ((i || 0) + 1);
    p.duration = Math.min(300, Math.max(2, num(p.duration, 10)));
    p.transition = { ...DEFAULT_TRANSITION, ...(p.transition || {}) };
    p.bg = p.bg || { type: 'color', color: '#222222' };
    p.blocks = p.blocks || [];
    return p;
  }
  function pagesOf(state) {
    if (state && Array.isArray(state.pages) && state.pages.length) return state.pages.map((p, i) => fixPage({ ...p }, i));
    return [fixPage({ bg: (state && state.bg) || null, blocks: (state && state.blocks) || [] }, 0)];
  }
  function normalizeDoc(st) {
    if (st && Array.isArray(st.pages) && st.pages.length) { st.kind = 'free-canvas'; st.v = 3; st.pages.forEach(fixPage); return st; }
    const base = st || {};
    return { kind: 'free-canvas', v: 3, pages: [fixPage({ bg: base.bg || null, blocks: base.blocks || [] }, 0)] };
  }
  function newPage(src, i) {
    const p = src ? JSON.parse(JSON.stringify(src)) : {};
    p.id = uid(); delete p.name; delete p.kind; delete p.v;
    return fixPage(p, i);
  }

  const EASE = 'cubic-bezier(.65,0,.35,1)';
  const EASE_OUT = 'cubic-bezier(.22,.8,.26,1)';
  const slideIn = (from) => ({ in: [{ transform: `translate(${from})` }, { transform: 'translate(0,0)' }], easing: EASE_OUT });
  const pushBoth = (from, to) => ({ in: [{ transform: `translate(${from})` }, { transform: 'translate(0,0)' }], out: [{ transform: 'translate(0,0)' }, { transform: `translate(${to})` }], easing: EASE });
  const clipIn = (a, b) => ({ in: [{ clipPath: a }, { clipPath: b }], easing: EASE });
  // รายการเอฟเฟกต์: id → { name, icon, make() }
  const TRANSITIONS = [
    ['none', 'ตัดฉับ', '▮', () => ({})],
    ['fade', 'จางเข้า', '◐', () => ({ in: [{ opacity: 0 }, { opacity: 1 }], easing: 'ease-in-out' })],
    ['slide-left', 'เลื่อนจากขวา', '⇠', () => slideIn('100%,0')],
    ['slide-right', 'เลื่อนจากซ้าย', '⇢', () => slideIn('-100%,0')],
    ['slide-up', 'เลื่อนขึ้น', '⇡', () => slideIn('0,100%')],
    ['slide-down', 'เลื่อนลง', '⇣', () => slideIn('0,-100%')],
    ['push-left', 'ดันไปซ้าย', '⇇', () => pushBoth('100%,0', '-100%,0')],
    ['push-up', 'ดันขึ้น', '⇈', () => pushBoth('0,100%', '0,-100%')],
    ['zoom-in', 'ซูมเข้า', '⊕', () => ({ in: [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1)' }], out: [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.25)' }], easing: EASE })],
    ['zoom-out', 'ซูมออก', '⊖', () => ({ in: [{ opacity: 0, transform: 'scale(1.3)' }, { opacity: 1, transform: 'scale(1)' }], out: [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.75)' }], easing: EASE })],
    ['blur', 'เบลอจาง', '◌', () => ({ in: [{ opacity: 0, filter: 'blur(22px)' }, { opacity: 1, filter: 'blur(0px)' }], out: [{ opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(22px)' }], easing: 'ease-in-out' })],
    ['wipe-right', 'ม่านปัดไปขวา', '▶', () => clipIn('inset(0 100% 0 0)', 'inset(0 0 0 0)')],
    ['wipe-left', 'ม่านปัดไปซ้าย', '◀', () => clipIn('inset(0 0 0 100%)', 'inset(0 0 0 0)')],
    ['wipe-down', 'ม่านปัดลง', '▼', () => clipIn('inset(0 0 100% 0)', 'inset(0 0 0 0)')],
    ['wipe-up', 'ม่านปัดขึ้น', '▲', () => clipIn('inset(100% 0 0 0)', 'inset(0 0 0 0)')],
    ['circle', 'วงกลมขยาย', '●', () => clipIn('circle(0% at 50% 50%)', 'circle(75% at 50% 50%)')],
    ['diamond', 'เพชรขยาย', '◆', () => clipIn('polygon(50% 50%,50% 50%,50% 50%,50% 50%)', 'polygon(50% -60%,160% 50%,50% 160%,-60% 50%)')],
    ['split-h', 'เปิดจากกลาง (แนวนอน)', '⇔', () => clipIn('inset(0 50% 0 50%)', 'inset(0 0 0 0)')],
    ['split-v', 'เปิดจากกลาง (แนวตั้ง)', '⇕', () => clipIn('inset(50% 0 50% 0)', 'inset(0 0 0 0)')],
    ['flip', 'พลิกการ์ด', '⟲', () => ({
      in: [{ transform: 'rotateY(90deg)', offset: 0 }, { transform: 'rotateY(90deg)', offset: .5 }, { transform: 'rotateY(0deg)', offset: 1 }],
      out: [{ transform: 'rotateY(0deg)', offset: 0 }, { transform: 'rotateY(-90deg)', offset: .5 }, { transform: 'rotateY(-90deg)', offset: 1 }], easing: 'ease-in-out', persp: true })],
    ['cube', 'ลูกบาศก์หมุน', '⬡', () => ({
      in: [{ transform: 'translateX(100%) rotateY(90deg)', transformOrigin: 'left center' }, { transform: 'translateX(0) rotateY(0deg)', transformOrigin: 'left center' }],
      out: [{ transform: 'translateX(0) rotateY(0deg)', transformOrigin: 'right center' }, { transform: 'translateX(-100%) rotateY(-90deg)', transformOrigin: 'right center' }], easing: EASE, persp: true })],
    ['spin', 'หมุนซูม', '✺', () => ({ in: [{ opacity: 0, transform: 'rotate(-18deg) scale(.45)' }, { opacity: 1, transform: 'rotate(0deg) scale(1)' }], out: [{ opacity: 1 }, { opacity: 0 }], easing: EASE_OUT })],
    ['drop', 'ตกกระดอน', '⤓', () => ({ in: [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], easing: 'cubic-bezier(.34,1.45,.5,1)' })]
  ];
  const TRANS_MAP = {}; TRANSITIONS.forEach(t => { TRANS_MAP[t[0]] = t; });

  // เล่นเอฟเฟกต์: oldEl (หน้าเดิม) -> newEl (หน้าใหม่) แล้วเรียก done
  function runTransition(oldEl, newEl, type, durMs, done) {
    const def = (TRANS_MAP[type] || TRANS_MAP.fade)[3]();
    const host = newEl.parentNode;
    const finish = () => { try { anims.forEach(a => a.cancel()); } catch (_) {} if (host && def.persp) host.style.perspective = ''; if (done) done(); };
    const anims = [];
    if (!def.in && !def.out) { finish(); return { cancel() {} }; }
    if (host && def.persp) host.style.perspective = '1600px';
    if (oldEl) oldEl.style.zIndex = 1;
    newEl.style.zIndex = 2; newEl.style.visibility = 'visible';
    const opt = { duration: Math.max(150, durMs), easing: def.easing || EASE, fill: 'both' };
    if (def.in && newEl.animate) anims.push(newEl.animate(def.in, opt));
    if (def.out && oldEl && oldEl.animate) anims.push(oldEl.animate(def.out, opt));
    if (!anims.length) { finish(); return { cancel() {} }; }
    let left = anims.length, ended = false;
    anims.forEach(a => { a.onfinish = () => { if (--left <= 0 && !ended) { ended = true; finish(); } }; });
    return { cancel() { ended = true; try { anims.forEach(a => a.cancel()); } catch (_) {} } };
  }

  function clearLayer(l) { (l._timers || []).forEach(t => { clearInterval(t); clearTimeout(t); }); l._timers = []; }

  // เล่นทุกหน้าวนไปเรื่อยๆ (ใช้บนหน้าทีวีและตัวอย่าง) — ถ้ามีหน้าเดียวจะวาดนิ่งตามปกติ
  function play(root, state, ctx) {
    ctx = ctx || {};
    if (root._player) { root._player.stop(); root._player = null; }
    const pages = pagesOf(state);
    if (pages.length < 2) { render(root, pages[0], ctx); return null; }
    (root._timers || []).forEach(t => { clearInterval(t); clearTimeout(t); }); root._timers = [];
    root.textContent = '';
    root.classList.add('cv-canvas', 'cv-show');
    let idx = Math.min(Math.max(0, ctx.startPage || 0), pages.length - 1);
    let cur = null, pre = null, alive = true, tNext = null, tPre = null, tr = null;
    const mkLayer = (i, hidden) => {
      const l = mk('div', 'cv-layer');
      if (hidden) l.style.visibility = 'hidden';
      root.appendChild(l);
      try { render(l, pages[i], { ...ctx, pageIndex: i }); } catch (e) { console.error(e); }
      return l;
    };
    function schedule() {
      if (!alive) return;
      const p = pages[idx], dur = Math.max(2, num(p.duration, 10)) * 1000;
      const lead = Math.min(1800, dur / 2);
      const ni = (idx + 1) % pages.length;
      tPre = setTimeout(() => { if (alive && !pre) pre = { i: ni, l: mkLayer(ni, true) }; }, dur - lead);
      tNext = setTimeout(next, dur);
    }
    function next() {
      if (!alive) return;
      const ni = (idx + 1) % pages.length, t = pages[idx].transition || DEFAULT_TRANSITION;
      let nl;
      if (pre && pre.i === ni) { nl = pre.l; } else { if (pre) { clearLayer(pre.l); pre.l.remove(); } nl = mkLayer(ni, true); }
      pre = null;
      const old = cur;
      tr = runTransition(old, nl, t.type, num(t.dur, .8) * 1000, () => {
        if (old) { clearLayer(old); old.remove(); }
        nl.style.zIndex = 1; nl.style.visibility = 'visible';
        cur = nl; idx = ni; tr = null; schedule();
      });
    }
    cur = mkLayer(idx, false); cur.style.zIndex = 1;
    schedule();
    const player = {
      stop() {
        alive = false; clearTimeout(tNext); clearTimeout(tPre);
        if (tr) tr.cancel();
        Array.from(root.querySelectorAll(':scope > .cv-layer')).forEach(l => clearLayer(l));
        root.classList.remove('cv-show');
      },
      get index() { return idx; }
    };
    root._player = player;
    return player;
  }

  window.CanvasRender = {
    FONTS, FONT_LABELS, BLOCK_LABELS, BLOCK_INFO, MASKS, MASK_LABELS, ANIM_GROUPS, STICKER_CATS, STICKER_SVG: STK.svg, STICKER_KEY: STK.resolve, STICKER_NAMES: STK.NAMES, BADGE_PRESETS, PRESETS, TEMPLATES, DECOR_TOOLS, isCanvasTpl, templatePreset,
    uid, newBlock, makeBadge, presetState, defaultState, render, applyGeometry, watchSize, productImageUrl,
    pagesOf, normalizeDoc, newPage, TRANSITIONS, runTransition, play
  };
})();
