document.addEventListener('DOMContentLoaded', () => {
  if (!StoreDB.currentStoreId()) return;
  StoreDB.applyBrand(document.querySelector('.cafe-brand-badge'), '.brand-main', '.brand-sub');
  const svgIcons = {
    cup: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h12l-1.5 13h-9L6 6z"/><path d="M5 6h14"/><path d="M9 10h6"/></svg>`,
    coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
    matcha: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    citrus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/></svg>`,
    cake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/></svg>`,
    croissant: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15c0-4 3.5-7 8-7s8 3 8 7c0 2-2 3-4 3H8c-2 0-4-1-4-3z"/><path d="M8 8.7V18"/><path d="M16 8.7V18"/></svg>`,
    water: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`
  };

  // รายชื่อไฟล์รูปในโฟลเดอร์ assets/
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

  // ลองโหลดทีละ candidate url จนกว่าจะเจอ หรือหมดแล้วค่อย fallback เป็นไอคอน
  function mountSmartImages(container) {
    container.querySelectorAll('[data-img-candidates]').forEach(holder => {
      const candidates = JSON.parse(holder.getAttribute('data-img-candidates') || '[]');
      const fallbackIcon = holder.getAttribute('data-fallback-icon') || 'cup';
      const altText = holder.getAttribute('data-alt') || '';
      const mode = holder.getAttribute('data-mode') || 'slot';

      if (!candidates.length) return;

      let idx = 0;
      const tryNext = () => {
        if (idx >= candidates.length) {
          if (mode === 'slot') {
            holder.outerHTML = `<span class="slot-icon-svg">${getIconSvg(fallbackIcon)}</span>`;
          } else {
            holder.outerHTML = getIconSvg(fallbackIcon);
          }
          return;
        }
        const url = candidates[idx++];
        const testImg = new Image();
        testImg.onload = () => {
          if (!holder.isConnected) return;
          if (mode === 'slot') {
            holder.innerHTML = `<img src="${url}" alt="${altText}">`;
          } else {
            holder.outerHTML = `<img src="${url}" alt="${altText}">`;
          }
        };
        testImg.onerror = tryNext;
        testImg.src = url;
      };

      tryNext();
    });
  }

  function renderSlotVisual(item) {
    const urls = getCandidateUrls(item);
    if (!urls.length) {
      return `<span class="slot-icon-svg">${getIconSvg(item.icon)}</span>`;
    }
    const safeAttr = JSON.stringify(urls).replace(/"/g, '&quot;');
    return `
      <div class="slot-media-box" data-mode="slot" data-img-candidates="${safeAttr}" data-fallback-icon="${item.icon || 'cup'}" data-alt="${item.name || ''}">
        <span class="slot-icon-svg">${getIconSvg(item.icon)}</span>
      </div>
    `;
  }

  function renderSmallVisual(item) {
    const urls = getCandidateUrls(item);
    if (!urls.length) {
      return getIconSvg(item.icon);
    }
    const safeAttr = JSON.stringify(urls).replace(/"/g, '&quot;');
    return `<span data-mode="small" data-img-candidates="${safeAttr}" data-fallback-icon="${item.icon || 'cup'}" data-alt="${item.name || ''}">${getIconSvg(item.icon)}</span>`;
  }

  const fallbackCatalog = [
    { id: 'd1', icon: 'coffee', image: 'assets/Latte.jpg', name: 'ลาเต้เย็น', sub: 'Iced Latte', price: '75.-', cat: 'coffee' },
    { id: 'd2', icon: 'coffee', name: 'อเมริกาโน่', sub: 'Americano', price: '65.-', cat: 'coffee' },
    { id: 'd3', icon: 'coffee', image: 'assets/Cappuccino.jpg', name: 'คาปูชิโน่', sub: 'Cappuccino', price: '75.-', cat: 'coffee' },
    { id: 'd11', icon: 'coffee', name: 'คาราเมลมัคคิอาโต', sub: 'Caramel Macchiato', price: '85.-', cat: 'coffee' },
    { id: 'd4', icon: 'matcha', image: 'assets/Matcha Latte.jpg', name: 'มัทฉะลาเต้', sub: 'Matcha Latte', price: '85.-', cat: 'milk-tea' },
    { id: 'd5', icon: 'cup', image: 'assets/Thai Tea.jpg', name: 'ชาไทย', sub: 'Thai Tea', price: '65.-', cat: 'milk-tea' },
    { id: 'd6', icon: 'cup', image: 'assets/Cocoa.jpg', name: 'โกโก้', sub: 'Cocoa', price: '70.-', cat: 'milk-tea' },
    { id: 'd7', icon: 'matcha', image: 'assets/Green Tea.jpg', name: 'ชาเขียว', sub: 'Green Tea', price: '65.-', cat: 'milk-tea' },
    { id: 'd8', icon: 'citrus', image: 'assets/Lemon Soda.jpg', name: 'เลมอนโซดา', sub: 'Lemon Soda', price: '65.-', cat: 'milk-tea' },
    { id: 'd9', icon: 'citrus', image: 'assets/Blueberry Soda.jpg', name: 'บลูเบอร์รี่โซดา', sub: 'Blueberry Soda', price: '70.-', cat: 'milk-tea' },
    { id: 'd10', icon: 'citrus', image: 'assets/Red Soda.jpg', name: 'แดงโซดา', sub: 'Red Soda', price: '65.-', cat: 'milk-tea' },
    { id: 'd12', icon: 'cup', image: 'assets/Pink Milk.jpg', name: 'นมชมพูสตรอว์เบอร์รี่', sub: 'Pink Milk', price: '75.-', cat: 'milk-tea' },
    { id: 'd13', icon: 'matcha', image: 'assets/Matcha Latte.jpg', name: 'มัทฉะครีม', sub: 'Matcha Cream', price: '95.-', cat: 'milk-tea' },
    { id: 'b1', icon: 'cake', name: 'เค้กช็อกโกแลต', sub: 'Chocolate Cake', price: '95.-', cat: 'bakery' },
    { id: 'b2', icon: 'cake', name: 'ชีสเค้ก', sub: 'Cheese Cake', price: '100.-', cat: 'bakery' },
    { id: 'b3', icon: 'croissant', name: 'ครัวซองต์', sub: 'Croissant', price: '80.-', cat: 'bakery' },
    { id: 'b4', icon: 'cake', name: 'บราวนี่', sub: 'Brownie', price: '75.-', cat: 'bakery' },
    { id: 'o1', icon: 'water', name: 'น้ำเปล่า', sub: 'Drinking Water', price: '15.-', cat: 'other' },
    { id: 'o2', icon: 'water', name: 'โซดา', sub: 'Soda', price: '20.-', cat: 'other' },
    { id: 'o3', icon: 'cake', name: 'วิปครีม', sub: 'Whipped Cream', price: '15.-', cat: 'other' }
  ];

  function inferCat(item) {
    if (item.cat) return item.cat;
    const n = (item.name || '').toLowerCase();
    if (n.includes('กาแฟ') || n.includes('ลาเต้') || n.includes('อเมริกาโน่') || n.includes('คาปู') || n.includes('มัคคิอาโต')) {
      return 'coffee';
    }
    if (item.type === 'bakery' || n.includes('เค้ก') || n.includes('ครัวซองต์') || n.includes('บราวนี่')) {
      return 'bakery';
    }
    if (item.type === 'other' || n.includes('น้ำ') || n.includes('โซดา') || n.includes('วิป')) {
      return 'other';
    }
    return 'milk-tea';
  }

  let savedProducts = StoreDB.getProducts();
  const baseList = Array.isArray(savedProducts) && savedProducts.length > 0 ? savedProducts : fallbackCatalog;
  const allProducts = baseList.map(p => ({
    ...p,
    cat: inferCat(p)
  }));

  fallbackCatalog.forEach(fb => {
    if (!allProducts.some(p => p.name === fb.name)) {
      allProducts.push({ ...fb });
    }
  });

  // คลังวิดีโอของร้าน (จัดการที่หน้า "จัดการวิดีโอ")
  const videoClips = StoreDB.getVideos();
  const NO_VIDEO = { id: 'none', title: 'ยังไม่ได้เลือกวิดีโอ' };

  const screenId = StoreDB.getSelectedScreenId();
  const screenObj = StoreDB.getScreen(screenId);
  if (!screenObj) { window.location.replace('dashboard.html'); return; }
  const screenName = screenObj.name;

  const defaultState = {
    video: videoClips[0] || NO_VIDEO,
    beverages: allProducts.filter(p => p.cat === 'coffee' || p.cat === 'milk-tea').slice(0, 10),
    bakery: allProducts.filter(p => p.cat === 'bakery').slice(0, 4),
    recommended: allProducts.slice(0, 3),
    others: allProducts.filter(p => p.cat === 'other').slice(0, 3)
  };

  while (defaultState.beverages.length < 10) defaultState.beverages.push(allProducts[0]);
  while (defaultState.bakery.length < 4) defaultState.bakery.push(allProducts[13] || allProducts[0]);
  while (defaultState.recommended.length < 3) defaultState.recommended.push(allProducts[1] || allProducts[0]);
  while (defaultState.others.length < 3) defaultState.others.push(allProducts[17] || allProducts[0]);

  let screenState = StoreDB.getScreenState(screenId) || defaultState;

  function persistState() {
    StoreDB.saveScreenState(screenId, screenState);
  }

  // จอที่ยังไม่เคยตั้งค่า: บันทึกค่าเริ่มต้นทันที เพื่อให้หน้า TV มีเนื้อหาแสดง
  if (!StoreDB.getScreenState(screenId)) persistState();

  const headerTitle = document.getElementById('editor-header-title');
  if (headerTitle) {
    headerTitle.textContent = `จัดการเมนูหน้าจอ • ${screenName}`;
  }

  let targetSlotGroup = null;
  let targetSlotIndex = null;
  let activeModalCat = 'all';

  const pickModal = document.getElementById('pick-product-modal');
  const pickListEl = document.getElementById('pick-product-list');
  const pickModalTitle = document.getElementById('pick-modal-title');

  function renderModalProducts() {
    const list = activeModalCat === 'all'
      ? allProducts
      : allProducts.filter(p => p.cat === activeModalCat);

    if (list.length === 0) {
      pickListEl.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:14px; font-size:11px; color:var(--text-brown-mid);">ไม่มีสินค้าในหมวดนี้</div>`;
      return;
    }

    pickListEl.innerHTML = list.map(prod => `
      <button type="button" class="pick-card-btn" data-prod-id="${prod.id}">
        <span class="pick-card-left">
          ${renderSmallVisual(prod)}
          <span>${prod.name}</span>
        </span>
        <strong>${prod.price}</strong>
      </button>
    `).join('');

    mountSmartImages(pickListEl);

    pickListEl.querySelectorAll('.pick-card-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = allProducts.find(p => p.id === btn.getAttribute('data-prod-id'));
        if (chosen && targetSlotGroup !== null) {
          screenState[targetSlotGroup][targetSlotIndex] = { ...chosen };
          persistState();
          renderCanvas();
        }
        pickModal.classList.remove('open');
      });
    });
  }

  function openProductPicker(groupKey, index, currentItem) {
    targetSlotGroup = groupKey;
    targetSlotIndex = index;
    activeModalCat = 'all';

    document.querySelectorAll('.m-cat-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-mcat') === 'all');
    });

    pickModalTitle.textContent = `เปลี่ยนช่อง "${currentItem.name}" — เลือกหมวดหมู่ก่อน`;
    renderModalProducts();
    pickModal.classList.add('open');
  }

  document.querySelectorAll('.m-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.m-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeModalCat = btn.getAttribute('data-mcat');
      renderModalProducts();
    });
  });

  document.getElementById('btn-close-pick').addEventListener('click', () => {
    pickModal.classList.remove('open');
  });

  function renderCanvas() {
    const drawGrid = (groupKey, elId) => {
      const box = document.getElementById(elId);
      if (!box) return;
      box.innerHTML = '';
      screenState[groupKey].forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = 'slot-card';
        card.title = `คลิกเพื่อเปลี่ยน "${item.name}"`;
        card.innerHTML = `
          ${renderSlotVisual(item)}
          <span class="slot-name">${item.name}</span>
          <span class="slot-price">${item.price}</span>
        `;
        card.addEventListener('click', () => openProductPicker(groupKey, idx, item));
        box.appendChild(card);
      });
      mountSmartImages(box);
    };

    drawGrid('beverages', 'grid-beverages');
    drawGrid('bakery', 'grid-bakery');
    drawGrid('recommended', 'grid-recommended');

    const othersBox = document.getElementById('grid-others');
    if (othersBox) {
      othersBox.innerHTML = '';
      screenState.others.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'other-slot-row';
        row.title = `คลิกเพื่อเปลี่ยน "${item.name}"`;
        row.innerHTML = `
          <span class="other-left">${renderSmallVisual(item)}<span>${item.name}</span></span>
          <strong>${item.price}</strong>
        `;
        row.addEventListener('click', () => openProductPicker('others', idx, item));
        othersBox.appendChild(row);
      });
      mountSmartImages(othersBox);
    }

    const vid = screenState.video || videoClips[0] || NO_VIDEO;
    document.getElementById('preview-video-title').textContent = vid.title;
  }
  renderCanvas();

  const videoModal = document.getElementById('pick-video-modal');
  const videoListEl = document.getElementById('pick-video-list');

  function openVideoPicker() {
    videoListEl.innerHTML = videoClips.length ? videoClips.map(v => `
      <button type="button" class="video-choice-btn" data-vid="${v.id}">
        <span>${StoreDB.escapeHtml(v.title)}</span>
        <small>${StoreDB.escapeHtml(v.duration || (v.url ? 'ลิงก์วิดีโอ' : ''))}</small>
      </button>
    `).join('') : '<p style="padding:10px;font-size:12px;">ยังไม่มีวิดีโอในคลัง — ไปเพิ่มที่เมนู "จัดการวิดีโอ" ก่อนครับ</p>';

    videoListEl.querySelectorAll('.video-choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const found = videoClips.find(v => v.id === btn.getAttribute('data-vid'));
        if (found) {
          screenState.video = found;
          persistState();
          renderCanvas();
        }
        videoModal.classList.remove('open');
      });
    });

    videoModal.classList.add('open');
  }

  document.getElementById('preview-video-slot').addEventListener('click', openVideoPicker);
  document.getElementById('btn-close-video').addEventListener('click', () => {
    videoModal.classList.remove('open');
  });

  const btnFullscreen = document.getElementById('btn-toggle-fullscreen');
  function getFsElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement || null;
  }
  function updateFsButton() {
    if (!btnFullscreen) return;
    btnFullscreen.textContent = getFsElement() ? 'ออกจากเต็มจอ' : 'เต็มจอ';
  }
  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', () => {
      const target = document.documentElement;
      if (!getFsElement()) {
        const req = target.requestFullscreen || target.webkitRequestFullscreen || target.msRequestFullscreen;
        if (typeof req === 'function') {
          try {
            const res = req.call(target);
            if (res && typeof res.catch === 'function') res.catch(() => {});
          } catch (_) {}
        }
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
        if (typeof exit === 'function') {
          try {
            const res = exit.call(document);
            if (res && typeof res.catch === 'function') res.catch(() => {});
          } catch (_) {}
        }
      }
    });
  }
  ['fullscreenchange', 'webkitfullscreenchange', 'MSFullscreenChange'].forEach((evt) => {
    document.addEventListener(evt, updateFsButton);
  });

  document.getElementById('btn-test-screen').addEventListener('click', () => {
    persistState();
    const targetUrl = StoreDB.tvUrl(screenId, screenObj.ratio);
    const win = window.open(targetUrl, '_blank');
    if (!win) {
      window.location.href = targetUrl;
    }
  });

  document.getElementById('btn-publish-live').addEventListener('click', () => {
    persistState();
    StoreDB.publish(screenId);
    alert(`ส่งข้อมูลขึ้นโชว์บน "${screenName}" แบบเรียลไทม์เรียบร้อยแล้วครับ`);
  });

  document.getElementById('btn-refresh-data').addEventListener('click', () => {
    screenState = StoreDB.getScreenState(screenId) || screenState;
    renderCanvas();
    alert('รีเฟรชข้อมูลหน้าจอเรียบร้อยแล้วครับ');
  });
});
