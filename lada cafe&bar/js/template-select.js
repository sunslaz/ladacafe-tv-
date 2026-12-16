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

  tplCards.forEach(card => {
    card.addEventListener('click', () => {
      const tplId = card.getAttribute('data-tpl-id');
      const tplName = card.getAttribute('data-tpl-name');

      if (tplId === 'lada-cafe') {
        StoreDB.updateScreen(screenId, { templateId: tplId });
        window.location.href = `template-editor.html?screen=${encodeURIComponent(screenId)}&tpl=${tplId}`;
      } else {
        tplCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        alert(`เทมเพลต "${tplName}" เตรียมไว้สร้างในขั้นถัดไปครับ ตอนนี้ลองกดเทมเพลตแรก (LaDa Cafe) ได้เลย!`);
      }
    });
  });
});
