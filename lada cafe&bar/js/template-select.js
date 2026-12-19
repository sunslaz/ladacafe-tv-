document.addEventListener('DOMContentLoaded', () => {
  if (!StoreDB.currentStoreId()) return;
  const screenId = StoreDB.getSelectedScreenId();
  const screen = StoreDB.getScreen(screenId);
  if (!screen) { window.location.replace('dashboard.html'); return; }
  StoreDB.setSelectedScreen(screenId);

  const titleEl = document.getElementById('target-screen-title');
  if (titleEl) titleEl.textContent = `เลือกเทมเพลต • ${screen.name}`;

  const tplCards = document.querySelectorAll('.tpl-card');

  // ไฮไลต์เทมเพลตที่จอนี้ใช้อยู่
  tplCards.forEach(c => c.classList.toggle('selected', c.getAttribute('data-tpl-id') === screen.templateId));

  const EDITORS = {
    'free-canvas': 'canvas-editor.html',
    'coffee-menu': 'canvas-editor.html',
    'dessert-menu': 'canvas-editor.html',
    'lada-cafe': 'template-editor.html'
  };

  tplCards.forEach(card => {
    card.addEventListener('click', () => {
      const tplId = card.getAttribute('data-tpl-id');
      const tplName = card.getAttribute('data-tpl-name');

      if (EDITORS[tplId]) {
        // ถ้าจอนี้มีเนื้อหาของเทมเพลตอื่นอยู่ การเปลี่ยนจะแทนที่เนื้อหาเดิม
        const saved = StoreDB.getScreenState(screenId);
        const canvasTpls = ['free-canvas', 'coffee-menu', 'dessert-menu'];
        const savedKind = saved ? (saved.kind === 'free-canvas' ? (canvasTpls.includes(screen.templateId) ? screen.templateId : 'free-canvas') : 'lada-cafe') : null;
        if (savedKind && savedKind !== tplId) {
          if (!confirm('จอนี้มีเนื้อหาจากเทมเพลตอื่นอยู่\nถ้าเปลี่ยนเทมเพลต เนื้อหาเดิมจะถูกแทนที่ ดำเนินการต่อ?')) return;
          StoreDB.clearScreenState(screenId);
        }
        StoreDB.updateScreen(screenId, { templateId: tplId });
        window.location.href = `${EDITORS[tplId]}?screen=${encodeURIComponent(screenId)}&tpl=${tplId}`;
      } else {
        tplCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        alert(`เทมเพลต "${tplName}" เตรียมไว้สร้างในขั้นถัดไปครับ ตอนนี้ลองใช้ "แคนวาสอิสระ" หรือ "LaDa Cafe" ได้เลย`);
      }
    });
  });
});
