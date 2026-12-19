
document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);

  // ===== FULLSCREEN IMAGE CROP STYLE =====
  const cropFullscreenStyle = document.createElement('style');
  cropFullscreenStyle.textContent = `
    .menu-crop-backdrop{position:fixed!important;inset:0!important;padding:0!important;align-items:stretch!important;justify-content:stretch!important;background:#080808!important;z-index:99999!important}
    .menu-crop-box{width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#080808!important;color:#fff!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}
    .menu-crop-head{flex:0 0 42px!important;min-height:42px!important;box-sizing:border-box!important;padding:5px 14px!important;background:#111!important;color:#fff!important;border-bottom:1px solid rgba(255,255,255,.12)!important}
    .menu-crop-head strong,.menu-crop-head button{color:#fff!important}
    .menu-crop-head small{display:none!important}
    .menu-crop-body{flex:1 1 auto!important;min-height:0!important;padding:0!important;margin:0!important;overflow:hidden!important;display:flex!important;flex-direction:column!important}
    .crop-preset-section,.crop-fit-section,.crop-hint,.crop-controls,.crop-mm-note,.crop-ruler-bottom{display:none!important}
    .crop-stage-wrap{flex:1 1 auto!important;min-width:0!important;min-height:0!important;width:100%!important;height:100%!important;box-sizing:border-box!important;padding:4px 5px!important;display:grid!important;grid-template-columns:23px minmax(0,1fr) 23px!important;grid-template-rows:22px minmax(0,1fr)!important;gap:3px!important;align-items:center!important;justify-items:center!important;overflow:hidden!important}
    .crop-ruler-top{grid-column:2!important;grid-row:1!important;width:100%!important;min-height:20px!important;padding:0 5px!important;box-sizing:border-box!important;color:rgba(255,255,255,.85)!important;font-size:11px!important}
    .crop-ruler-top strong{color:#fff!important;font-size:12px!important}
    .crop-side-label{color:rgba(255,255,255,.85)!important;font-size:11px!important;font-variant-numeric:tabular-nums!important}
    .crop-side-left{grid-column:1!important;grid-row:2!important}
    .crop-side-right{grid-column:3!important;grid-row:2!important}
    .crop-stage{grid-column:2!important;grid-row:2!important;position:relative!important;box-sizing:border-box!important;max-width:none!important;max-height:none!important;min-width:1px!important;min-height:1px!important;flex:none!important;overflow:hidden!important;border:2px solid #f7f7f7!important;outline:1px solid rgba(211,154,74,.95)!important;border-radius:2px!important;background-color:#171717!important;touch-action:none!important;cursor:grab!important}
    .crop-stage>img{position:absolute!important;max-width:none!important;max-height:none!important;user-select:none!important;pointer-events:none!important}
    .crop-grid{position:absolute!important;inset:0!important;display:block!important;pointer-events:none!important;background-image:
      linear-gradient(to right,transparent calc(25% - .5px),rgba(255,255,255,.48) calc(25% - .5px),rgba(255,255,255,.48) calc(25% + .5px),transparent calc(25% + .5px)),
      linear-gradient(to right,transparent calc(50% - .5px),rgba(255,255,255,.62) calc(50% - .5px),rgba(255,255,255,.62) calc(50% + .5px),transparent calc(50% + .5px)),
      linear-gradient(to right,transparent calc(75% - .5px),rgba(255,255,255,.48) calc(75% - .5px),rgba(255,255,255,.48) calc(75% + .5px),transparent calc(75% + .5px)),
      linear-gradient(to bottom,transparent calc(25% - .5px),rgba(255,255,255,.48) calc(25% - .5px),rgba(255,255,255,.48) calc(25% + .5px),transparent calc(25% + .5px)),
      linear-gradient(to bottom,transparent calc(50% - .5px),rgba(255,255,255,.62) calc(50% - .5px),rgba(255,255,255,.62) calc(50% + .5px),transparent calc(50% + .5px)),
      linear-gradient(to bottom,transparent calc(75% - .5px),rgba(255,255,255,.48) calc(75% - .5px),rgba(255,255,255,.48) calc(75% + .5px),transparent calc(75% + .5px))!important}
    .crop-grid i{display:none!important}
    .crop-corners b{width:24px!important;height:24px!important;border-color:#fff!important;filter:drop-shadow(0 1px 2px #000)!important}
    .menu-crop-foot{flex:0 0 auto!important;min-height:58px!important;box-sizing:border-box!important;padding:8px 14px calc(8px + env(safe-area-inset-bottom))!important;background:#111!important;border-top:1px solid rgba(255,255,255,.12)!important;justify-content:flex-end!important;gap:10px!important}
    .menu-crop-foot .btn-cancel{background:#333!important;color:#fff!important;padding:10px 18px!important;font-size:13px!important}
    .menu-crop-foot .btn-save{background:#c58a37!important;color:#fff!important;padding:10px 20px!important;font-size:13px!important}
    @media(max-width:600px){.crop-stage-wrap{grid-template-columns:20px minmax(0,1fr) 20px!important;padding:3px 2px!important}}
  `;
  document.head.appendChild(cropFullscreenStyle);

  const svgIcons = {
    cup: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h12l-1.5 13h-9L6 6z"/><path d="M5 6h14"/><path d="M9 10h6"/></svg>`,
    coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><path d="M6 2v2M10 2v2M14 2v2"/></svg>`,
    matcha: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    citrus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8"/></svg>`,
    cake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1M2 21h20"/></svg>`,
    croissant: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15c0-4 3.5-7 8-7s8 3 8 7c0 2-2 3-4 3H8c-2 0-4-1-4-3z"/><path d="M8 9v9M16 9v9"/></svg>`,
    water: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`
  };

  const typeLabelMap = {
    drink: 'เครื่องดื่ม',
    bakery: 'เบเกอรี่',
    other: 'อื่นๆ'
  };

  const presets = {
    '1:1': [100, 100],
    '3:4': [75, 100],
    '4:5': [80, 100],
    '9:16': [56.25, 100],
    '4:3': [100, 75],
    '16:9': [160, 90],
    '21:9': [210, 90]
  };

  let products = StoreDB.getProducts();

  if (!Array.isArray(products) || !products.length) {
    products = StoreDB.ensureProducts().map(p => ({ ...p }));
  }

  let activeFilter = 'all';
  let searchQuery = '';
  let editingId = null;

  let currentImage = '';
  let sourceImage = null;

  let zoom = 1;
  let panX = 0;
  let panY = 0;

  let fitMode = 'contain';
  let dragging = false;
  let dragStart = null;

  let ratioLocked = true;
  let currentRatio = 1;

  const gridEl = $('menu-grid-container');
  const modalEl = $('menu-form-modal');
  const modalTitleEl = $('menu-modal-title');

  const inpIcon = $('inp-icon');
  const inpType = $('inp-type');
  const inpName = $('inp-name');
  const inpNameEn = $('inp-name-en');
  const inpPrice = $('inp-price');

  const imageInput = $('inp-menu-image');
  const imagePreview = $('menu-image-preview');

  const cropModal = $('menu-crop-modal');
  const cropStage = $('crop-stage');
  const cropImg = $('crop-source-image');

  const widthInput = $('crop-width-mm');
  const heightInput = $('crop-height-mm');
  const zoomInput = $('crop-zoom');
  const presetInput = $('crop-preset');
  const lockInput = $('crop-lock-ratio');

  const esc = value =>
    String(value == null ? '' : value).replace(
      /[&<>"']/g,
      c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[c])
    );

  const saveProducts = () => StoreDB.saveProducts(products);
  const getIconSvg = key => svgIcons[key] || svgIcons.cup;

  // =====================================
  // แสดงรายการเมนู
  // =====================================

  function renderProducts() {
    const filtered = products.filter(item => {
      const text =
        `${item.name || ''} ${item.nameEn || ''}`.toLowerCase();

      return (
        (activeFilter === 'all' || item.type === activeFilter) &&
        text.includes(searchQuery.trim().toLowerCase())
      );
    });

    $('menu-count-label').textContent = `${filtered.length} รายการ`;

    if (!filtered.length) {
      gridEl.innerHTML =
        '<div class="menu-empty">ไม่พบรายการเมนูที่ค้นหา ลองเพิ่มเมนูใหม่ได้เลยครับ</div>';
      return;
    }

    gridEl.innerHTML = filtered.map(item => `
      <div class="product-card" data-id="${esc(item.id)}">
        <div class="product-top">
          <div class="product-icon-box ${item.image ? 'has-photo' : ''}">
            ${
              item.image
                ? `<img src="${item.image}" alt="${esc(item.name)}">`
                : getIconSvg(item.icon)
            }
          </div>

          <div class="product-meta">
            <div class="product-name" title="${esc(item.name)}">
              ${esc(item.name)}
            </div>

            ${
              item.nameEn
                ? `<div class="product-name-en">${esc(item.nameEn)}</div>`
                : ''
            }

            <span class="product-cat-tag">
              ${typeLabelMap[item.type] || 'อื่นๆ'}
            </span>
          </div>
        </div>

        <div class="product-bottom">
          <span class="product-price">${esc(item.price)}</span>

          <div class="product-actions">
            <button type="button"
              class="btn-item-edit"
              data-action="edit"
              data-id="${esc(item.id)}">แก้ไข</button>

            <button type="button"
              class="btn-item-del"
              data-action="delete"
              data-id="${esc(item.id)}">ลบ</button>
          </div>
        </div>
      </div>
    `).join('');

    gridEl.querySelectorAll('[data-action="edit"]').forEach(btn => {
      btn.addEventListener('click', () => {
        openEditModal(btn.dataset.id);
      });
    });

    gridEl.querySelectorAll('[data-action="delete"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = products.find(
          p => String(p.id) === String(btn.dataset.id)
        );

        if (!target || !confirm(
          `ยืนยันลบเมนู "${target.name}" หรือไม่ครับ?`
        )) return;

        products = products.filter(
          p => String(p.id) !== String(btn.dataset.id)
        );

        try {
          saveProducts();
          renderProducts();
        } catch (err) {
          alert('ลบเมนูไม่สำเร็จ กรุณาลองใหม่');
        }
      });
    });
  }

  // =====================================
  // หน้าต่างเพิ่มและแก้ไขเมนูเดิม
  // =====================================

  function showImagePreview(src) {
    imagePreview.innerHTML = src
      ? `<img src="${src}" alt="ตัวอย่างรูปเมนู">
         <span class="image-ready-tag">มีรูปภาพแล้ว</span>`
      : '<span>ยังไม่มีรูปภาพ</span>';
  }

  function resetForm() {
    inpIcon.value = 'cup';
    inpType.value = activeFilter !== 'all' ? activeFilter : 'drink';

    inpName.value = '';
    inpNameEn.value = '';
    inpPrice.value = '';

    currentImage = '';
    showImagePreview('');
  }

  function openAddModal() {
    editingId = null;
    modalTitleEl.textContent = 'เพิ่มเมนูใหม่';
    resetForm();
    modalEl.classList.add('open');
  }

  function openEditModal(id) {
    const item = products.find(
      p => String(p.id) === String(id)
    );

    if (!item) return;

    editingId = id;
    modalTitleEl.textContent = 'แก้ไขรายการเมนู';

    inpIcon.value = svgIcons[item.icon] ? item.icon : 'cup';
    inpType.value = item.type || 'drink';

    inpName.value = item.name || '';
    inpNameEn.value = item.nameEn || item.englishName || '';
    inpPrice.value = item.price || '';

    currentImage = item.image || '';

    showImagePreview(currentImage);
    modalEl.classList.add('open');
  }

  function closeModal() {
    modalEl.classList.remove('open');
  }

  // =====================================
  // คำนวณขนาดพื้นที่จัดรูป
  // =====================================

  function getStageMaxSize() {
    const viewport = window.visualViewport;
    const viewportWidth = viewport ? viewport.width : window.innerWidth;
    const viewportHeight = viewport ? viewport.height : window.innerHeight;

    return {
      width: Math.max(160, viewportWidth - 58),
      height: Math.max(160, viewportHeight - 132)
    };
  }

  function resizeCropStage() {
    const w = Math.max(1, Number(widthInput.value) || 50);
    const h = Math.max(1, Number(heightInput.value) || 50);
    const ratio = w / h;
    const max = getStageMaxSize();

    let stageW = max.width;
    let stageH = stageW / ratio;

    if (stageH > max.height) {
      stageH = max.height;
      stageW = stageH * ratio;
    }

    cropStage.style.width = `${Math.max(1, Math.floor(stageW))}px`;
    cropStage.style.height = `${Math.max(1, Math.floor(stageH))}px`;
    cropStage.style.aspectRatio = `${w} / ${h}`;
    cropStage.style.setProperty('--crop-ratio', `${w}/${h}`);

    updateCropLabels();
    updateCropImage();
  }

  // =====================================
  // ตัวเลขระยะรอบกรอบ
  // =====================================

  function updateCropLabels() {
    const w = Math.max(1, Number(widthInput.value) || 50);
    const h = Math.max(1, Number(heightInput.value) || 50);

    $('crop-width-label').textContent = `${w} mm`;
    $('crop-top-right-label').textContent = `${w} mm`;
    $('crop-height-label').textContent = `${h} mm`;
    $('crop-bottom-label').textContent = `${w} × ${h} mm`;
  }

  // =====================================
  // แสดงรูปในกรอบ
  // =====================================

  function updateCropImage() {
    if (
      !sourceImage ||
      !cropStage.clientWidth ||
      !cropStage.clientHeight
    ) return;

    const sw = cropStage.clientWidth;
    const sh = cropStage.clientHeight;

    const sx = sw / sourceImage.width;
    const sy = sh / sourceImage.height;

    const base = fitMode === 'cover'
      ? Math.max(sx, sy)
      : Math.min(sx, sy);

    const scale = base * zoom;

    cropImg.style.width =
      `${sourceImage.width * scale}px`;

    cropImg.style.height =
      `${sourceImage.height * scale}px`;

    cropImg.style.left = `calc(50% + ${panX}px)`;
    cropImg.style.top = `calc(50% + ${panY}px)`;
    cropImg.style.transform = 'translate(-50%, -50%)';
  }

  // =====================================
  // เปิดหน้าปรับรูปโดยเฉพาะ
  // =====================================

  function openCropper(file) {
    if (!file || !file.type.startsWith('image/')) {
      alert('กรุณาเลือกรูปภาพ');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      alert('รูปภาพมีขนาดใหญ่เกิน 20 MB กรุณาเลือกรูปที่เล็กลง');
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        sourceImage = img;
        cropImg.src = reader.result;

        zoom = 1;
        panX = 0;
        panY = 0;
        fitMode = 'contain';

        widthInput.value = '100';
        heightInput.value = '100';

        presetInput.value = '1:1';

        ratioLocked = true;
        currentRatio = 1;
        lockInput.checked = true;

        zoomInput.value = '100';
        $('crop-zoom-value').textContent = '100%';

        document.querySelectorAll('.crop-fit-btn').forEach(b => {
          b.classList.toggle(
            'active',
            b.dataset.fit === 'contain'
          );
        });

        cropModal.classList.add('open');

        requestAnimationFrame(() => {
          resizeCropStage();
        });
      };

      img.onerror = () => {
        alert('ไม่สามารถเปิดรูปภาพนี้ได้');
      };

      img.src = reader.result;
    };

    reader.onerror = () => {
      alert('อ่านไฟล์รูปภาพไม่สำเร็จ');
    };

    reader.readAsDataURL(file);
  }

  // =====================================
  // เลือกขนาดสำเร็จรูป
  // =====================================

  function setPreset(value) {
    if (!presets[value]) return;

    const [w, h] = presets[value];

    widthInput.value = w;
    heightInput.value = h;

    ratioLocked = true;
    lockInput.checked = true;
    currentRatio = w / h;

    resizeCropStage();
  }

  // =====================================
  // ปรับขนาดเอง
  // =====================================

  function updateDimension(changed) {
    let w = Math.max(
      1,
      Math.min(1000, Number(widthInput.value) || 1)
    );

    let h = Math.max(
      1,
      Math.min(1000, Number(heightInput.value) || 1)
    );

    if (ratioLocked && currentRatio > 0) {
      if (changed === 'width') {
        h = w / currentRatio;
        heightInput.value = Number(h.toFixed(2));
      } else {
        w = h * currentRatio;
        widthInput.value = Number(w.toFixed(2));
      }
    } else {
      currentRatio = w / h;
    }

    presetInput.value = 'custom';

    resizeCropStage();
  }

  // =====================================
  // เลือกวิธีแสดงรูป
  // =====================================

  function setFitMode(mode) {
    fitMode = mode;

    panX = 0;
    panY = 0;

    document.querySelectorAll('.crop-fit-btn').forEach(b => {
      b.classList.toggle(
        'active',
        b.dataset.fit === mode
      );
    });

    updateCropImage();
  }

  // =====================================
  // บันทึกภาพที่จัดตำแหน่งแล้ว
  // =====================================

  function applyCrop() {
    if (!sourceImage) return;

    const stageW = cropStage.clientWidth;
    const stageH = cropStage.clientHeight;

    if (!stageW || !stageH) {
      alert('ไม่สามารถคำนวณขนาดกรอบได้ กรุณาลองใหม่');
      return;
    }

    const base = fitMode === 'cover'
      ? Math.max(
          stageW / sourceImage.width,
          stageH / sourceImage.height
        )
      : Math.min(
          stageW / sourceImage.width,
          stageH / sourceImage.height
        );

    const scale = base * zoom;

    const drawW = sourceImage.width * scale;
    const drawH = sourceImage.height * scale;

    const x = (stageW - drawW) / 2 + panX;
    const y = (stageH - drawH) / 2 + panY;

    const maxSide = 1600;
    const ratio = stageW / stageH;

    let outW = Math.min(
      maxSide,
      Math.max(400, Math.round(maxSide * Math.min(1, ratio)))
    );

    let outH = Math.round(outW / ratio);

    if (outH > maxSide) {
      outH = maxSide;
      outW = Math.round(outH * ratio);
    }

    const canvas = document.createElement('canvas');

    canvas.width = outW;
    canvas.height = outH;

    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, outW, outH);

    const outputScale = outW / stageW;

    ctx.drawImage(
      sourceImage,
      x * outputScale,
      y * outputScale,
      drawW * outputScale,
      drawH * outputScale
    );

    currentImage = canvas.toDataURL('image/png');

    showImagePreview(currentImage);

    cropModal.classList.remove('open');
    sourceImage = null;
  }

  // =====================================
  // ปุ่มและเหตุการณ์ต่าง ๆ
  // =====================================

  $('btn-open-add-modal').addEventListener(
    'click',
    openAddModal
  );

  $('btn-close-menu-modal').addEventListener(
    'click',
    closeModal
  );

  $('btn-cancel-menu-modal').addEventListener(
    'click',
    closeModal
  );

  $('btn-select-menu-image').addEventListener('click', () => {
    imageInput.value = '';
    imageInput.click();
  });

  imageInput.addEventListener('change', e => {
    openCropper(e.target.files && e.target.files[0]);
  });

  $('btn-clear-menu-image').addEventListener('click', () => {
    currentImage = '';
    showImagePreview('');
  });

  $('btn-close-crop').addEventListener('click', () => {
    cropModal.classList.remove('open');
    sourceImage = null;
  });

  $('btn-cancel-crop').addEventListener('click', () => {
    cropModal.classList.remove('open');
    sourceImage = null;
  });

  $('btn-apply-crop').addEventListener(
    'click',
    applyCrop
  );

  presetInput.addEventListener('change', () => {
    setPreset(presetInput.value);
  });

  widthInput.addEventListener('input', () => {
    updateDimension('width');
  });

  heightInput.addEventListener('input', () => {
    updateDimension('height');
  });

  lockInput.addEventListener('change', () => {
    ratioLocked = lockInput.checked;

    currentRatio =
      (Number(widthInput.value) || 1) /
      (Number(heightInput.value) || 1);
  });

  zoomInput.addEventListener('input', () => {
    zoom = Number(zoomInput.value) / 100;

    $('crop-zoom-value').textContent =
      `${zoomInput.value}%`;

    updateCropImage();
  });

  document.querySelectorAll('.crop-fit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setFitMode(btn.dataset.fit);
    });
  });

  // =====================================
  // ลากรูปด้วยนิ้ว
  // =====================================

  cropStage.addEventListener('pointerdown', e => {
    if (!sourceImage) return;

    dragging = true;

    dragStart = {
      x: e.clientX - panX,
      y: e.clientY - panY
    };

    cropStage.setPointerCapture(e.pointerId);
  });

  cropStage.addEventListener('pointermove', e => {
    if (!dragging || !dragStart) return;

    panX = e.clientX - dragStart.x;
    panY = e.clientY - dragStart.y;

    updateCropImage();
  });

  const stopDrag = () => {
    dragging = false;
    dragStart = null;
  };

  cropStage.addEventListener('pointerup', stopDrag);
  cropStage.addEventListener('pointercancel', stopDrag);

  // ปรับขนาดกรอบเมื่อหมุนหน้าจอ
  window.addEventListener('resize', () => {
    if (cropModal.classList.contains('open')) {
      resizeCropStage();
    }
  });

  // =====================================
  // บันทึกเมนู
  // =====================================

  $('btn-save-menu-item').addEventListener('click', () => {
    const name = inpName.value.trim();
    const nameEn = inpNameEn.value.trim();
    const price = inpPrice.value.trim();

    if (!name) {
      alert('กรุณากรอกชื่อเมนูภาษาไทยก่อนครับ');
      inpName.focus();
      return;
    }

    const data = {
      icon: inpIcon.value || 'cup',
      type: inpType.value,
      name,
      nameEn,
      price: price || '0.-',
      image: currentImage || ''
    };

    try {
      if (editingId !== null) {
        products = products.map(p =>
          String(p.id) === String(editingId)
            ? { ...p, ...data }
            : p
        );
      } else {
        products.unshift({
          id: 'm_' + Date.now(),
          ...data
        });
      }

      saveProducts();
      renderProducts();
      closeModal();

    } catch (err) {
      console.error('Menu save error:', err);

      alert(
        'บันทึกไม่สำเร็จ พื้นที่จัดเก็บรูปอาจเต็ม กรุณาใช้รูปที่มีขนาดเล็กลง'
      );
    }
  });

  // =====================================
  // กรองและค้นหาเมนู
  // =====================================

  document.querySelectorAll('.filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach(b => {
        b.classList.remove('active');
      });

      btn.classList.add('active');

      activeFilter = btn.dataset.type;

      renderProducts();
    });
  });

  $('search-menu-input').addEventListener('input', e => {
    searchQuery = e.target.value;
    renderProducts();
  });

  renderProducts();
});
