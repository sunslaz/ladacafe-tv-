document.addEventListener('DOMContentLoaded', () => {
  const svgIcons = {
    cup: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h12l-1.5 13h-9L6 6z"/><path d="M5 6h14"/><path d="M9 10h6"/></svg>`,
    coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
    matcha: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    citrus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/></svg>`,
    cake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/></svg>`,
    croissant: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15c0-4 3.5-7 8-7s8 3 8 7c0 2-2 3-4 3H8c-2 0-4-1-4-3z"/><path d="M8 8.7V18"/><path d="M16 8.7V18"/></svg>`,
    water: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`
  };

  function getIconSvg(key) {
    return svgIcons[key] || svgIcons.cup;
  }

  function applyBackgroundImage(imgPath) {
    const bgLayer = document.getElementById('bg-artwork-layer');
    if (!bgLayer || !imgPath) return;
    bgLayer.style.backgroundImage = `
      linear-gradient(180deg, rgba(255, 249, 238, 0.14) 0%, rgba(56, 33, 15, 0.12) 100%),
      url('${imgPath}'),
      linear-gradient(135deg, #F8E8CE 0%, #EAD0A8 55%, #DFBC8B 100%)
    `;
  }

  const params = new URLSearchParams(window.location.search);
  const screenId = params.get('screen') || localStorage.getItem('selectedScreenId') || '1';
  const customBg = params.get('bg') || localStorage.getItem('lada_tv_bg_url');
  if (customBg) {
    applyBackgroundImage(customBg);
  }

  const fallbackBoard = {
    videoTitle: 'วิดีโอแนะนำร้าน',
    beverages: Array.from({ length: 10 }, (_, idx) => ({
      icon: idx % 3 === 0 ? 'coffee' : idx % 3 === 1 ? 'matcha' : 'cup',
      name: `เครื่องดื่ม ${idx + 1}`,
      sub: `Beverage ${idx + 1}`,
      price: '70.-'
    })),
    bakery: Array.from({ length: 4 }, (_, idx) => ({
      icon: idx === 2 ? 'croissant' : 'cake',
      name: `เบเกอรี่ ${idx + 1}`,
      sub: `Bakery ${idx + 1}`,
      price: '85.-'
    })),
    recommended: Array.from({ length: 3 }, (_, idx) => ({
      icon: idx === 1 ? 'citrus' : 'cup',
      name: `เมนูแนะนำ ${idx + 1}`,
      sub: `Special ${idx + 1}`,
      price: '80.-'
    })),
    others: Array.from({ length: 3 }, (_, idx) => ({
      icon: idx === 2 ? 'cake' : 'water',
      name: `เพิ่มเติม ${idx + 1}`,
      sub: `Extra ${idx + 1}`,
      price: '15.-'
    }))
  };

  function getBoardData() {
    try {
      const raw = JSON.parse(localStorage.getItem(`lada_tpl1_state_${screenId}`));
      if (!raw) return fallbackBoard;
      return {
        videoTitle: raw.video?.title || fallbackBoard.videoTitle,
        beverages: Array.isArray(raw.beverages) && raw.beverages.length ? raw.beverages : fallbackBoard.beverages,
        bakery: Array.isArray(raw.bakery) && raw.bakery.length ? raw.bakery : fallbackBoard.bakery,
        recommended: Array.isArray(raw.recommended) && raw.recommended.length ? raw.recommended : fallbackBoard.recommended,
        others: Array.isArray(raw.others) && raw.others.length ? raw.others : fallbackBoard.others
      };
    } catch (_) {
      return fallbackBoard;
    }
  }

  function renderGridSlots(containerId, items, limit) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const list = items.slice(0, limit);
    el.innerHTML = list.map(item => `
      <div class="sub-slot-card">
        <div class="sub-slot-art">${getIconSvg(item.icon)}</div>
        <div class="sub-slot-title">${item.name}</div>
        <div class="sub-slot-sub">${item.sub || ''}</div>
        <div class="sub-slot-price">${item.price}</div>
      </div>
    `).join('');
  }

  function renderOthersSlots(containerId, items) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = items.slice(0, 3).map(item => `
      <div class="sub-other-item">
        <div class="sub-other-left">
          ${getIconSvg(item.icon)}
          <span class="sub-other-name">${item.name}</span>
          <span class="sub-other-en">${item.sub || ''}</span>
        </div>
        <span class="sub-other-price">${item.price}</span>
      </div>
    `).join('');
  }

  function renderBoard() {
    const data = getBoardData();
    renderGridSlots('subgrid-beverages', data.beverages, 10);
    renderGridSlots('subgrid-bakery', data.bakery, 4);
    renderGridSlots('subgrid-recommended', data.recommended, 3);
    renderOthersSlots('sublist-others', data.others);

    const vidCaption = document.getElementById('video-slot-caption');
    if (vidCaption) {
      vidCaption.textContent = data.videoTitle;
    }
  }

  renderBoard();

  window.addEventListener('storage', (e) => {
    if (e.key === `lada_tpl1_state_${screenId}` || e.key === `lada_live_published_${screenId}`) {
      renderBoard();
    }
  });
});
