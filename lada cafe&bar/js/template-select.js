document.addEventListener('DOMContentLoaded', () => {
  if (!StoreDB.currentStoreId()) return;
  const screenId = StoreDB.getSelectedScreenId();
  const screen = StoreDB.getScreen(screenId);
  if (!screen) { window.location.replace('dashboard.html'); return; }
  StoreDB.setSelectedScreen(screenId);

  const titleEl = document.getElementById('target-screen-title');
  if (titleEl) titleEl.textContent = `เลือกเทมเพลต • ${screen.name}`;

  // สร้างการ์ดเทมเพลตสำเร็จรูปจากรายการกลาง พร้อมตัวอย่างจริง (เรนเดอร์ย่อส่วน)
  const grid = document.getElementById('tpl-grid');
  const escH = StoreDB.escapeHtml;
  // ถ้ายังไม่มีสินค้าในร้าน ใช้รายการตัวอย่างเพื่อให้ตัวอย่างเทมเพลตดูครบ
  const SAMPLE = [['ลาเต้เย็น', '75.-', 'drink'], ['คาปูชิโน่', '75.-', 'drink'], ['มัทฉะลาเต้', '85.-', 'drink'], ['ชาไทย', '65.-', 'drink'], ['โกโก้', '70.-', 'drink'], ['เลมอนโซดา', '60.-', 'drink'], ['เค้กช็อกโกแลต', '95.-', 'bakery'], ['ครัวซองต์', '80.-', 'bakery']].map((x, i) => ({ id: 'sample' + i, name: x[0], price: x[1], type: x[2] }));
  const realProducts = StoreDB.getProducts() || [];
  const prevCtx = { store: StoreDB.getStore(), products: realProducts.length >= 6 ? realProducts : SAMPLE, videos: StoreDB.getVideos(), live: false, ar: 16 / 9 };
  if (window.CanvasRender && grid) {
    CanvasRender.TEMPLATES.forEach(t => {
    if (t.hidden) return;
      const card = document.createElement('div');
      card.className = 'tpl-card'; card.setAttribute('data-tpl-id', t.id); card.setAttribute('data-tpl-name', t.name);
      card.innerHTML = `<div class="tpl-preview tpl-live"><div class="tpl-cv cv-noanim"></div><div class="selected-mark">✓</div></div>
        <div class="tpl-info"><div><h3>${escH(t.name)}</h3><p>${escH(t.desc)}</p>
        <div class="tpl-tools">${(t.tools || []).map(x => `<span>${escH(x)}</span>`).join('')}</div></div>
        <button type="button" class="btn-choose-tpl">ใช้เทมเพลตนี้</button></div>`;
      grid.appendChild(card);
      const root = card.querySelector('.tpl-cv');
      try {
        CanvasRender.watchSize(root);
        const st = CanvasRender.presetState(t.preset, prevCtx);
        CanvasRender.render(root, st, { ...prevCtx });
        (root._timers || []).forEach(x => { clearInterval(x); clearTimeout(x); });
      } catch (e) { root.textContent = ''; }
    });
  }
  const tplCards = document.querySelectorAll('.tpl-card');

  // ไฮไลต์เทมเพลตที่จอนี้ใช้อยู่
  tplCards.forEach(c => c.classList.toggle('selected', c.getAttribute('data-tpl-id') === screen.templateId));

  const EDITORS = {
    'free-canvas': 'canvas-editor.html',
    'lada-cafe': 'template-editor.html'   // เทมเพลตแบบเดิม (เก็บไว้ให้จอเก่าเปิดได้) ไม่แสดงในรายการเลือกแล้ว
  };
  if (window.CanvasRender) CanvasRender.TEMPLATES.forEach(t => { EDITORS[t.id] = 'canvas-editor.html'; });

  tplCards.forEach(card => {
    card.addEventListener('click', () => {
      const tplId = card.getAttribute('data-tpl-id');
      const tplName = card.getAttribute('data-tpl-name');

      if (EDITORS[tplId]) {
        // ถ้าจอนี้มีเนื้อหาของเทมเพลตอื่นอยู่ การเปลี่ยนจะแทนที่เนื้อหาเดิม
        const saved = StoreDB.getScreenState(screenId);
        const canvasTpls = window.CanvasRender ? ['free-canvas'].concat(CanvasRender.TEMPLATES.map(x => x.id)) : ['free-canvas'];
        const savedKind = saved ? (saved.kind === 'free-canvas' ? (saved.tpl ? saved.tpl : (canvasTpls.includes(screen.templateId) ? screen.templateId : 'free-canvas')) : 'lada-cafe') : null;
        if (savedKind && savedKind !== tplId) {
          if (!confirm('จอนี้มีเนื้อหาจากเทมเพลตอื่นอยู่\nถ้าเปลี่ยนเทมเพลต เนื้อหาเดิม (ทุกหน้า) จะถูกแทนที่\n\nอยากเพิ่มเทมเพลตนี้เป็น “หน้าที่ 2” แทน? ให้กดยกเลิก แล้วไปที่ตัวแก้ไข → ปุ่ม ＋ เพิ่มหน้า\n\nดำเนินการต่อและแทนที่ทั้งหมด?')) return;
          StoreDB.clearScreenState(screenId);
        }
        StoreDB.updateScreen(screenId, { templateId: tplId });
        window.location.href = `${EDITORS[tplId]}?screen=${encodeURIComponent(screenId)}&tpl=${tplId}`;
      } else {
        tplCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        alert(`เทมเพลต "${tplName}" เตรียมไว้สร้างในขั้นถัดไปครับ ตอนนี้ลองใช้ "แคนวาสอิสระ" หรือเทมเพลตสำเร็จรูปอื่นได้เลย`);
      }
    });
  });
});
