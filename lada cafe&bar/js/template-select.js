document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const screenId = urlParams.get('screen') || localStorage.getItem('selectedScreenId') || '1';
  const screenName = localStorage.getItem('selectedScreenName') || `จอที่ ${screenId}`;

  const titleEl = document.getElementById('target-screen-title');
  if (titleEl) {
    titleEl.textContent = `เลือกเทมเพลต • ${screenName}`;
  }

  const tplCards = document.querySelectorAll('.tpl-card');

  tplCards.forEach(card => {
    card.addEventListener('click', () => {
      const tplId = card.getAttribute('data-tpl-id');
      const tplName = card.getAttribute('data-tpl-name');

      localStorage.setItem('selectedScreenId', screenId);
      localStorage.setItem('selectedTemplateId', tplId);
      localStorage.setItem('selectedTemplateName', tplName);

      if (tplId === 'lada-cafe') {
        window.location.href = `template-editor.html?screen=${screenId}&tpl=${tplId}`;
      } else {
        tplCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        alert(`เทมเพลต "${tplName}" เตรียมไว้สร้างในขั้นถัดไปครับ ตอนนี้ลองกดเทมเพลตแรก (LaDa Cafe) ได้เลย!`);
      }
    });
  });
});
