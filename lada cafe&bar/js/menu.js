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

  const defaultProducts = [
    { id: 'd1', icon: 'cup', name: 'ลาเต้เย็น', price: '75.-', type: 'drink' },
    { id: 'd2', icon: 'coffee', name: 'อเมริกาโน่', price: '65.-', type: 'drink' },
    { id: 'd3', icon: 'cup', name: 'คาปูชิโน่', price: '75.-', type: 'drink' },
    { id: 'd4', icon: 'matcha', name: 'มัทฉะลาเต้', price: '85.-', type: 'drink' },
    { id: 'd5', icon: 'cup', name: 'ชาไทย', price: '65.-', type: 'drink' },
    { id: 'd6', icon: 'coffee', name: 'โกโก้', price: '70.-', type: 'drink' },
    { id: 'd7', icon: 'matcha', name: 'ชาเขียว', price: '65.-', type: 'drink' },
    { id: 'd8', icon: 'citrus', name: 'เลมอนโซดา', price: '65.-', type: 'drink' },
    { id: 'd9', icon: 'citrus', name: 'ยูซุโซดา', price: '70.-', type: 'drink' },
    { id: 'd10', icon: 'citrus', name: 'สตรอว์เบอร์รี่โซดา', price: '70.-', type: 'drink' },
    { id: 'd11', icon: 'cup', name: 'คาราเมลมัคคิอาโต', price: '85.-', type: 'drink' },
    { id: 'd12', icon: 'cup', name: 'นมชมพูสตรอว์เบอร์รี่', price: '75.-', type: 'drink' },
    { id: 'd13', icon: 'matcha', name: 'มัทฉะครีม', price: '95.-', type: 'drink' },
    { id: 'b1', icon: 'cake', name: 'เค้กช็อกโกแลต', price: '95.-', type: 'bakery' },
    { id: 'b2', icon: 'cake', name: 'ชีสเค้ก', price: '100.-', type: 'bakery' },
    { id: 'b3', icon: 'croissant', name: 'ครัวซองต์', price: '80.-', type: 'bakery' },
    { id: 'b4', icon: 'cake', name: 'บราวนี่', price: '75.-', type: 'bakery' },
    { id: 'o1', icon: 'water', name: 'น้ำเปล่า', price: '15.-', type: 'other' },
    { id: 'o2', icon: 'water', name: 'โซดา', price: '20.-', type: 'other' },
    { id: 'o3', icon: 'cake', name: 'วิปครีม', price: '15.-', type: 'other' }
  ];

  const STORAGE_KEY = 'lada_all_products';

  let products = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (!Array.isArray(products) || products.length === 0) {
    products = defaultProducts;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }

  const typeLabelMap = {
    drink: 'เครื่องดื่ม',
    bakery: 'เบเกอรี่',
    other: 'อื่นๆ'
  };

  let activeFilter = 'all';
  let searchQuery = '';
  let editingId = null;

  const gridEl = document.getElementById('menu-grid-container');
  const countLabel = document.getElementById('menu-count-label');
  const modalEl = document.getElementById('menu-form-modal');
  const modalTitleEl = document.getElementById('menu-modal-title');

  const inpIcon = document.getElementById('inp-icon');
  const inpType = document.getElementById('inp-type');
  const inpName = document.getElementById('inp-name');
  const inpPrice = document.getElementById('inp-price');

  function saveProducts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }

  function renderProducts() {
    const filtered = products.filter(item => {
      const matchType = activeFilter === 'all' || item.type === activeFilter;
      const matchSearch = item.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchType && matchSearch;
    });

    countLabel.textContent = `${filtered.length} รายการ`;

    if (filtered.length === 0) {
      gridEl.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 28px; color: var(--text-brown-mid); font-size: 12px;">
          ไม่พบรายการเมนูที่ค้นหา ลองกด "+ เพิ่มเมนูใหม่" เพื่อเพิ่มสินค้าได้เลยครับ
        </div>
      `;
      return;
    }

    gridEl.innerHTML = filtered.map(item => `
      <div class="product-card" data-id="${item.id}">
        <div class="product-top">
          <div class="product-icon-box">${getIconSvg(item.icon)}</div>
          <div class="product-meta">
            <div class="product-name" title="${item.name}">${item.name}</div>
            <span class="product-cat-tag">${typeLabelMap[item.type] || 'อื่นๆ'}</span>
          </div>
        </div>
        <div class="product-bottom">
          <span class="product-price">${item.price}</span>
          <div class="product-actions">
            <button type="button" class="btn-item-edit" data-action="edit" data-id="${item.id}">แก้ไข</button>
            <button type="button" class="btn-item-del" data-action="delete" data-id="${item.id}">ลบ</button>
          </div>
        </div>
      </div>
    `).join('');

    gridEl.querySelectorAll('[data-action="edit"]').forEach(btn => {
      btn.addEventListener('click', () => openEditModal(btn.getAttribute('data-id')));
    });

    gridEl.querySelectorAll('[data-action="delete"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const target = products.find(p => p.id === id);
        if (target && confirm(`ยืนยันลบเมนู "${target.name}" ออกจากรายการหรือไม่ครับ?`)) {
          products = products.filter(p => p.id !== id);
          saveProducts();
          renderProducts();
        }
      });
    });
  }

  function openAddModal() {
    editingId = null;
    modalTitleEl.textContent = 'เพิ่มเมนูใหม่';
    inpIcon.value = 'cup';
    inpType.value = activeFilter !== 'all' ? activeFilter : 'drink';
    inpName.value = '';
    inpPrice.value = '';
    modalEl.classList.add('open');
    inpName.focus();
  }

  function openEditModal(id) {
    const target = products.find(p => p.id === id);
    if (!target) return;
    editingId = id;
    modalTitleEl.textContent = 'แก้ไขรายการเมนู';
    inpIcon.value = svgIcons[target.icon] ? target.icon : 'cup';
    inpType.value = target.type || 'drink';
    inpName.value = target.name;
    inpPrice.value = target.price;
    modalEl.classList.add('open');
  }

  function closeModal() {
    modalEl.classList.remove('open');
  }

  document.getElementById('btn-open-add-modal').addEventListener('click', openAddModal);
  document.getElementById('btn-close-menu-modal').addEventListener('click', closeModal);
  document.getElementById('btn-cancel-menu-modal').addEventListener('click', closeModal);

  document.getElementById('btn-save-menu-item').addEventListener('click', () => {
    const name = inpName.value.trim();
    const price = inpPrice.value.trim();
    const icon = inpIcon.value || 'cup';
    const type = inpType.value;

    if (!name) {
      alert('กรุณากรอกชื่อเมนูก่อนครับ');
      return;
    }

    const formattedPrice = price || '0.-';

    if (editingId) {
      products = products.map(p => p.id === editingId ? { ...p, icon, type, name, price: formattedPrice } : p);
    } else {
      products.unshift({
        id: 'm_' + Date.now(),
        icon,
        type,
        name,
        price: formattedPrice
      });
    }

    saveProducts();
    renderProducts();
    closeModal();
  });

  document.querySelectorAll('.filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-type');
      renderProducts();
    });
  });

  document.getElementById('search-menu-input').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });

  renderProducts();
});
