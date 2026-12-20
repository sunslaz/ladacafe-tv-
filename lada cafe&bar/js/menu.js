document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);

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

  // ขนาดสำเร็จรูป (px) — ปรับตัวเลขได้ตามต้องการ
  const SIZE_PRESETS = {
    '1:1':  [1000, 1000],
    '3:4':  [900, 1200],
    '4:5':  [960, 1200],
    '9:16': [720, 1280],
    '4:3':  [1200, 900],
    '16:9': [1280, 720],
    '21:9': [1260, 540]
  };

  const SIZE_MIN = 50;
  const SIZE_MAX = 2000;
  const OUTPUT_MAX_SIDE = 1600;    // ด้านยาวสุดของรูปที่บันทึก
  const MAX_IMG_CHARS = 260000;    // จำกัดขนาด data URL กันพื้นที่เก็บข้อมูลเต็ม
  const SNAP_PX = 10;              // ระยะที่แม่เหล็กเริ่มดูด (px)

  let products = StoreDB.getProducts();

  if (!Array.isArray(products) || !products.length) {
    products = StoreDB.ensureProducts().map(p => ({ ...p }));
  }

  let activeFilter = 'all';
  let searchQuery = '';
  let editingId = null;
  let currentImage = '';

  // ขนาดรูปที่เลือกไว้ก่อนเลือกไฟล์
  const imgSize = { preset: '1:1', w: 1000, h: 1000 };

  // สถานะหน้าปรับรูป
  let sourceImage = null;
  let sourceUrl = '';
  let fitMode = 'contain';
  let zoom = 1;
  let nx = 0;            // ตำแหน่งกึ่งกลางรูป เทียบกับขนาดกรอบ (สัดส่วน)
  let ny = 0;
  let snapOn = true;
  let snapping = false;  // true ระหว่างลากด้วยนิ้วเดียว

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

  const sizeChips = document.querySelectorAll('.size-chip');
  const sizeCustom = $('size-custom');
  const sizeW = $('size-w');
  const sizeH = $('size-h');
  const sizeLock = $('size-lock');
  const sizeSummary = $('size-summary');

  const cropModal = $('menu-crop-modal');

  // ย้ายหน้าปรับรูปไปไว้นอก wrapper ของหน้าเว็บ เพื่อให้เต็มจอจริง ไม่ถูก scale/transform ของหน้าเว็บบีบ
  document.documentElement.appendChild(cropModal);
  const cropArea = $('crop-area');
  const cropStage = $('crop-stage');
  const cropImg = $('crop-source-image');
  const zoomInput = $('crop-zoom');
  const snapV = $('snap-v');
  const snapH = $('snap-h');
  const snapBtn = $('crop-snap-toggle');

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
  // ขั้นที่ 1 : เลือกขนาดรูปก่อนเลือกไฟล์
  // =====================================

  const clampSize = v =>
    Math.max(SIZE_MIN, Math.min(SIZE_MAX, Math.round(Number(v) || SIZE_MIN)));

  function updateSizeSummary() {
    sizeSummary.textContent = `ขนาดที่เลือก: ${imgSize.w} × ${imgSize.h} px`;
  }

  function selectPreset(key) {
    imgSize.preset = key;

    sizeChips.forEach(c =>
      c.classList.toggle('active', c.dataset.preset === key)
    );

    if (key === 'custom') {
      sizeCustom.classList.add('open');
      imgSize.w = clampSize(sizeW.value);
      imgSize.h = clampSize(sizeH.value);
    } else {
      const [w, h] = SIZE_PRESETS[key];
      imgSize.w = w;
      imgSize.h = h;
      sizeW.value = w;
      sizeH.value = h;
      sizeCustom.classList.remove('open');
    }

    updateSizeSummary();
  }

  sizeChips.forEach(chip => {
    chip.addEventListener('click', () => selectPreset(chip.dataset.preset));
  });

  let lockRatio = 1;

  sizeLock.addEventListener('change', () => {
    lockRatio = (Number(sizeW.value) || 1) / (Number(sizeH.value) || 1);
  });

  sizeW.addEventListener('input', () => {
    if (sizeLock.checked && lockRatio > 0) {
      sizeH.value = clampSize((Number(sizeW.value) || SIZE_MIN) / lockRatio);
    }
    imgSize.w = clampSize(sizeW.value);
    imgSize.h = clampSize(sizeH.value);
    updateSizeSummary();
  });

  sizeH.addEventListener('input', () => {
    if (sizeLock.checked && lockRatio > 0) {
      sizeW.value = clampSize((Number(sizeH.value) || SIZE_MIN) * lockRatio);
    }
    imgSize.w = clampSize(sizeW.value);
    imgSize.h = clampSize(sizeH.value);
    updateSizeSummary();
  });

  [sizeW, sizeH].forEach(el => {
    el.addEventListener('change', () => {
      sizeW.value = clampSize(sizeW.value);
      sizeH.value = clampSize(sizeH.value);
      imgSize.w = Number(sizeW.value);
      imgSize.h = Number(sizeH.value);
      updateSizeSummary();
    });
  });

  // =====================================
  // ขั้นที่ 2 : หน้าปรับรูปเต็มจอ + แม่เหล็กตาราง 10×10
  // =====================================

  function getLayout() {
    const sw = cropStage.clientWidth;
    const sh = cropStage.clientHeight;
    if (!sourceImage || !sw || !sh) return null;

    const base = fitMode === 'cover'
      ? Math.max(sw / sourceImage.width, sh / sourceImage.height)
      : Math.min(sw / sourceImage.width, sh / sourceImage.height);

    return {
      sw,
      sh,
      dw: sourceImage.width * base * zoom,
      dh: sourceImage.height * base * zoom
    };
  }

  // หาเส้นตารางที่ใกล้ขอบซ้าย/กลาง/ขวา (หรือบน/กลาง/ล่าง) ของรูปที่สุด
  function snapAxis(center, size, step) {
    let best = null;

    [center - size / 2, center, center + size / 2].forEach(edge => {
      const k = Math.round(edge / step);
      if (k < 0 || k > 10) return;

      const line = k * step;
      const d = line - edge;

      if (Math.abs(d) <= SNAP_PX && (!best || Math.abs(d) < Math.abs(best.d))) {
        best = { d, line };
      }
    });

    return best;
  }

  function computePos(useSnap) {
    const L = getLayout();
    if (!L) return null;

    let cx = L.sw / 2 + nx * L.sw;
    let cy = L.sh / 2 + ny * L.sh;
    let lineX = null;
    let lineY = null;

    if (useSnap && snapOn) {
      const sx = snapAxis(cx, L.dw, L.sw / 10);
      const sy = snapAxis(cy, L.dh, L.sh / 10);

      if (sx) { cx += sx.d; lineX = sx.line; }
      if (sy) { cy += sy.d; lineY = sy.line; }
    }

    return { ...L, cx, cy, lineX, lineY };
  }

  function updateCropImage() {
    const p = computePos(snapping);
    if (!p) return;

    cropImg.style.width = `${p.dw}px`;
    cropImg.style.height = `${p.dh}px`;
    cropImg.style.left = `${p.cx}px`;
    cropImg.style.top = `${p.cy}px`;
    cropImg.style.transform = 'translate(-50%, -50%)';

    snapV.style.display = p.lineX !== null ? 'block' : 'none';
    snapH.style.display = p.lineY !== null ? 'block' : 'none';
    if (p.lineX !== null) snapV.style.left = `${p.lineX}px`;
    if (p.lineY !== null) snapH.style.top = `${p.lineY}px`;
  }

  function resizeCropStage() {
    const aw = cropArea.clientWidth - 32;
    const ah = cropArea.clientHeight - 32;
    if (aw <= 0 || ah <= 0) return;

    const ratio = imgSize.w / imgSize.h;
    let w = aw;
    let h = w / ratio;

    if (h > ah) {
      h = ah;
      w = h * ratio;
    }

    cropStage.style.width = `${Math.max(1, Math.floor(w))}px`;
    cropStage.style.height = `${Math.max(1, Math.floor(h))}px`;

    updateCropImage();
  }

  function setZoom(z) {
    zoom = Math.max(0.3, Math.min(5, z));
    zoomInput.value = Math.round(zoom * 100);
    $('crop-zoom-value').textContent = `${Math.round(zoom * 100)}%`;
    updateCropImage();
  }

  function setFitMode(mode) {
    fitMode = mode;
    nx = 0;
    ny = 0;

    document.querySelectorAll('.crop-fit-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.fit === mode);
    });

    updateCropImage();
  }

  function closeCropper() {
    cropModal.classList.remove('open');
    document.body.style.overflow = '';
    sourceImage = null;
    pointers.clear();
    gesture = null;
    snapping = false;

    if (sourceUrl) {
      URL.revokeObjectURL(sourceUrl);
      sourceUrl = '';
    }
  }

  function openCropper(file) {
    if (!file) return;

    if (file.type && !file.type.startsWith('image/')) {
      alert('กรุณาเลือกไฟล์รูปภาพ');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      alert('รูปภาพมีขนาดใหญ่เกิน 25 MB กรุณาเลือกรูปที่เล็กลง');
      return;
    }

    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    sourceUrl = URL.createObjectURL(file);

    const img = new Image();

    img.onload = () => {
      sourceImage = img;
      cropImg.src = sourceUrl;

      fitMode = 'contain';
      nx = 0;
      ny = 0;
      snapping = false;

      document.querySelectorAll('.crop-fit-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.fit === 'contain');
      });

      $('crop-size-label').textContent = `${imgSize.w} × ${imgSize.h} px`;

      document.body.style.overflow = 'hidden';
      cropModal.classList.add('open');

      setZoom(1);

      // รอให้หน้าจอเต็มก่อนค่อยคำนวณขนาดกรอบ
      requestAnimationFrame(() => {
        resizeCropStage();
        requestAnimationFrame(resizeCropStage);
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(sourceUrl);
      sourceUrl = '';
      alert('ไม่สามารถเปิดรูปภาพนี้ได้ ลองใช้รูปแบบ JPG หรือ PNG');
    };

    img.src = sourceUrl;
  }

  // ย่อ/บีบรูปให้ไฟล์เล็กพอสำหรับเก็บในเครื่อง
  function exportCanvas(src) {
    let scale = 1;
    let q = 0.86;
    let url = '';

    for (let i = 0; i < 7; i++) {
      const w = Math.max(1, Math.round(src.width * scale));
      const h = Math.max(1, Math.round(src.height * scale));

      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;

      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(src, 0, 0, w, h);

      url = c.toDataURL('image/webp', q);

      // เบราว์เซอร์ที่ไม่รองรับ webp (เช่น Safari) → ใช้ jpeg พื้นขาว
      if (!url.startsWith('data:image/webp')) {
        const c2 = document.createElement('canvas');
        c2.width = w;
        c2.height = h;

        const ctx2 = c2.getContext('2d');
        ctx2.fillStyle = '#ffffff';
        ctx2.fillRect(0, 0, w, h);
        ctx2.drawImage(c, 0, 0);

        url = c2.toDataURL('image/jpeg', q);
      }

      if (url.length <= MAX_IMG_CHARS) break;

      scale *= 0.82;
      q = Math.max(0.6, q - 0.05);
    }

    return url;
  }

  function applyCrop() {
    const p = computePos(false);

    if (!p) {
      alert('ไม่สามารถคำนวณขนาดกรอบได้ กรุณาลองใหม่');
      return;
    }

    const down = Math.min(1, OUTPUT_MAX_SIDE / Math.max(imgSize.w, imgSize.h));
    const outW = Math.max(1, Math.round(imgSize.w * down));
    const outH = Math.max(1, Math.round(imgSize.h * down));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';

    const k = outW / p.sw;

    ctx.drawImage(
      sourceImage,
      (p.cx - p.dw / 2) * k,
      (p.cy - p.dh / 2) * k,
      p.dw * k,
      p.dh * k
    );

    currentImage = exportCanvas(canvas);
    showImagePreview(currentImage);
    closeCropper();
  }

  // =====================================
  // ลากรูป / บีบสองนิ้ว / ล้อเมาส์
  // =====================================

  const pointers = new Map();
  let gesture = null;

  function startGesture() {
    const pts = [...pointers.values()];
    const L = getLayout();
    if (!L || !pts.length) { gesture = null; return; }

    if (pts.length >= 2) {
      const [a, b] = pts;
      gesture = {
        type: 'pinch',
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        zoom,
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
        nx,
        ny
      };
      snapping = false;
    } else {
      gesture = { type: 'pan', x: pts[0].x, y: pts[0].y, nx, ny };
      snapping = true;
    }
  }

  cropStage.addEventListener('pointerdown', e => {
    if (!sourceImage) return;

    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    try { cropStage.setPointerCapture(e.pointerId); } catch (err) {}

    startGesture();
  });

  cropStage.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId) || !gesture) return;

    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const L = getLayout();
    if (!L) return;

    if (gesture.type === 'pinch' && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;

      nx = gesture.nx + (mx - gesture.mx) / L.sw;
      ny = gesture.ny + (my - gesture.my) / L.sh;

      setZoom(gesture.zoom * dist / gesture.dist);
    } else if (gesture.type === 'pan') {
      nx = gesture.nx + (e.clientX - gesture.x) / L.sw;
      ny = gesture.ny + (e.clientY - gesture.y) / L.sh;

      updateCropImage();
    }
  });

  function endPointer(e) {
    if (!pointers.has(e.pointerId)) return;

    // ล็อกตำแหน่งที่แม่เหล็กดูดไว้ แล้วค่อยปล่อยนิ้ว
    const p = snapping ? computePos(true) : null;
    if (p) {
      nx = (p.cx - p.sw / 2) / p.sw;
      ny = (p.cy - p.sh / 2) / p.sh;
    }

    pointers.delete(e.pointerId);
    snapping = false;

    if (pointers.size) {
      startGesture();   // เหลือนิ้วเดียว → ลากต่อได้
    } else {
      gesture = null;
    }

    updateCropImage();
  }

  cropStage.addEventListener('pointerup', endPointer);
  cropStage.addEventListener('pointercancel', endPointer);

  cropStage.addEventListener('wheel', e => {
    if (!sourceImage) return;
    e.preventDefault();
    setZoom(zoom * (e.deltaY < 0 ? 1.06 : 0.94));
  }, { passive: false });

  // =====================================
  // ปุ่มและเหตุการณ์ต่าง ๆ
  // =====================================

  $('btn-open-add-modal').addEventListener('click', openAddModal);
  $('btn-close-menu-modal').addEventListener('click', closeModal);
  $('btn-cancel-menu-modal').addEventListener('click', closeModal);

  $('btn-select-menu-image').addEventListener('click', () => {
    imageInput.value = '';
    imageInput.click();
  });

  imageInput.addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (file) openCropper(file);
  });

  $('btn-clear-menu-image').addEventListener('click', () => {
    currentImage = '';
    showImagePreview('');
  });

  $('btn-close-crop').addEventListener('click', closeCropper);
  $('btn-cancel-crop').addEventListener('click', closeCropper);
  $('btn-apply-crop').addEventListener('click', applyCrop);

  zoomInput.addEventListener('input', () => {
    setZoom(Number(zoomInput.value) / 100);
  });

  document.querySelectorAll('.crop-fit-btn').forEach(btn => {
    btn.addEventListener('click', () => setFitMode(btn.dataset.fit));
  });

  snapBtn.addEventListener('click', () => {
    snapOn = !snapOn;
    snapBtn.classList.toggle('active', snapOn);
    snapBtn.setAttribute('aria-pressed', String(snapOn));
    snapBtn.textContent = snapOn ? 'แม่เหล็ก: เปิด' : 'แม่เหล็ก: ปิด';
  });

  window.addEventListener('resize', () => {
    if (cropModal.classList.contains('open')) resizeCropStage();
  });

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      if (cropModal.classList.contains('open')) resizeCropStage();
    });
  }

  selectPreset('1:1');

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
