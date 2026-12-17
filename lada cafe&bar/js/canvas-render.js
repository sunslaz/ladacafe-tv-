/* =====================================================================
   canvas-render.js — ตัวแสดงผลเทมเพลต "แคนวาสอิสระ" (Free Canvas)
   ใช้ร่วมกันทั้งหน้าแก้ไข (canvas-editor) และหน้าทีวี (tv-display)
   เพื่อให้สิ่งที่เห็นตอนแก้ไข = สิ่งที่ขึ้นทีวีเป๊ะ

   พิกัดของทุกบล็อกเป็น % ของพื้นที่จอ (x, y, w, h)
   ขนาดตัวอักษรเป็นหน่วย "u" = 1% ของความกว้างจอ (จึงย่อ/ขยายตามจอเอง)
   ===================================================================== */
(function () {
  const FONTS = {
    prompt: "'Prompt', sans-serif",
    kanit: "'Kanit', 'Prompt', sans-serif",
    mitr: "'Mitr', 'Prompt', sans-serif",
    sarabun: "'Sarabun', 'Prompt', sans-serif"
  };
  const FONT_LABELS = { prompt: 'Prompt (มาตรฐาน)', kanit: 'Kanit (หนาเรียบ)', mitr: 'Mitr (กลมโดดเด่น)', sarabun: 'Sarabun (ทางการ)' };
  const BLOCK_LABELS = { text: 'ข้อความ', logo: 'โลโก้ร้าน', image: 'รูปภาพ', video: 'วิดีโอ', menu: 'เมนู', shape: 'กล่องสี' };

  const ICON_CUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h12l-1.5 13h-9L6 6z"/><path d="M5 6h14"/><path d="M9 10h6"/></svg>';
  const ICON_CAKE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M12 8v3"/></svg>';

  // รูปเมนูจากโฟลเดอร์ assets (ผูกตามชื่อเมนู เหมือนเทมเพลตเดิม)
  const assetFiles = ['Blueberry Soda.jpg', 'Cappuccino.jpg', 'Cocoa.jpg', 'Green Tea.jpg', 'Latte.jpg',
    'Lemon Soda.jpg', 'Matcha Latte.jpg', 'Pink Milk.jpg', 'Red Soda.jpg', 'Thai Tea.jpg'];
  const nameToFile = {
    'ลาเต้เย็น': 'Latte.jpg', 'คาปูชิโน่': 'Cappuccino.jpg', 'มัทฉะลาเต้': 'Matcha Latte.jpg',
    'มัทฉะครีม': 'Matcha Latte.jpg', 'ชาไทย': 'Thai Tea.jpg', 'โกโก้': 'Cocoa.jpg', 'ชาเขียว': 'Green Tea.jpg',
    'เลมอนโซดา': 'Lemon Soda.jpg', 'นมชมพูสตรอว์เบอร์รี่': 'Pink Milk.jpg', 'บลูเบอร์รี่โซดา': 'Blueberry Soda.jpg',
    'แดงโซดา': 'Red Soda.jpg', 'สตรอว์เบอร์รี่โซดา': 'Red Soda.jpg'
  };

  function productImageUrl(item) {
    const name = String((item && item.name) || '').trim();
    let f = nameToFile[name] || '';
    if (!f && item && item.image) f = String(item.image).split('/').pop();
    if (!f) {
      for (const [k, v] of Object.entries(nameToFile)) { if (name.includes(k)) { f = v; break; } }
    }
    return f && assetFiles.includes(f) ? encodeURI('../assets/' + f) : '';
  }

  function uid() { return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function mk(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }
  const U = (n) => `calc(var(--u) * ${Number(n) || 0})`;

  /* ---------- ค่าเริ่มต้น ---------- */
  function newBlock(type, ctx) {
    const base = { id: uid(), type, opacity: 100 };
    switch (type) {
      case 'text':
        return { ...base, x: 30, y: 40, w: 40, h: 14, text: 'ข้อความใหม่', size: 3.5, color: '#FFFFFF', weight: 600, align: 'center', font: 'prompt', shadow: false };
      case 'logo':
        return { ...base, x: 3, y: 4, w: 20, h: 16, size: 4, color: '#FFFFFF' };
      case 'image':
        return { ...base, x: 30, y: 25, w: 30, h: 45, src: '', fit: 'cover', radius: 1.2 };
      case 'video': {
        const v = ((ctx && ctx.videos) || [])[0];
        return { ...base, x: 62, y: 20, w: 34, h: 40, videoId: v ? v.id : '', radius: 1.2 };
      }
      case 'menu': {
        const ids = ((ctx && ctx.products) || []).slice(0, 6).map(p => p.id);
        return { ...base, x: 4, y: 24, w: 54, h: 62, title: 'เมนูแนะนำ', titleColor: '#F6D9A8', textColor: '#FFFFFF', priceColor: '#F6D9A8', cell: 'dark', showPrice: true, items: ids };
      }
      case 'shape':
        return { ...base, x: 35, y: 30, w: 30, h: 30, color: '#FFFFFF', opacity: 15, radius: 1.5, borderColor: '#FFFFFF', borderW: 0 };
      default:
        return base;
    }
  }

  function defaultState(ctx) {
    const blocks = [];
    blocks.push({ ...newBlock('logo', ctx), x: 3, y: 4, w: 18, h: 14 });
    blocks.push({ ...newBlock('text', ctx), x: 24, y: 5, w: 50, h: 12, text: 'เมนูแนะนำประจำวัน', size: 4.2, align: 'left', weight: 700, color: '#F6D9A8', shadow: true });
    blocks.push({ ...newBlock('menu', ctx), x: 3, y: 22, w: 58, h: 64, title: 'เครื่องดื่มยอดนิยม' });
    if (((ctx && ctx.videos) || []).length) blocks.push({ ...newBlock('video', ctx), x: 65, y: 22, w: 31, h: 64 });
    blocks.push({ ...newBlock('text', ctx), x: 3, y: 89, w: 94, h: 7, text: 'ขอบคุณที่มาอุดหนุน • Thank you', size: 2, align: 'center', weight: 400, color: '#E8D2B5' });
    return {
      kind: 'free-canvas', v: 1,
      bg: { type: 'gradient', color: '#3B2314', color2: '#1B100A', angle: 135, image: '', dim: 35 },
      blocks
    };
  }

  /* ---------- วิดีโอ ---------- */
  function ytId(url) {
    const m = String(url || '').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }
  function mountVideo(host, video) {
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
    const candidates = raw
      ? [raw]
      : ['../assets/promo.mp4', 'assets/promo.mp4', './assets/promo.mp4', '/assets/promo.mp4'];
    let i = 0;
    const next = () => {
      if (i >= candidates.length) { host.textContent = 'ไม่พบไฟล์วิดีโอ'; host.classList.add('cb-video-err'); return; }
      const v = document.createElement('video');
      v.src = candidates[i++];
      v.autoplay = true; v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      v.addEventListener('error', () => { v.remove(); next(); }, { once: true });
      v.addEventListener('loadeddata', () => { v.play().catch(() => {}); }, { once: true });
      host.textContent = '';
      host.appendChild(v);
    };
    next();
  }

  /* ---------- วาดแต่ละชนิดบล็อก ---------- */
  const fillers = {
    text(inn, b) {
      inn.style.justifyContent = b.align === 'center' ? 'center' : (b.align === 'right' ? 'flex-end' : 'flex-start');
      const t = mk('div', 'cb-text');
      t.textContent = b.text || '';
      t.style.fontSize = U(b.size || 3);
      t.style.color = b.color || '#fff';
      t.style.fontWeight = b.weight || 600;
      t.style.textAlign = b.align || 'left';
      t.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      if (b.shadow) t.style.textShadow = `0 ${U(0.15)} ${U(0.6)} rgba(0,0,0,.6)`;
      inn.appendChild(t);
    },
    logo(inn, b, ctx) {
      const store = ctx.store || {};
      if (store.logo) {
        const img = mk('img', 'cb-img');
        img.src = store.logo; img.alt = store.name || '';
        img.style.objectFit = 'contain';
        inn.appendChild(img);
      } else {
        const wrap = mk('div', 'cb-brand');
        const m = mk('div', 'cb-brand-main');
        m.textContent = store.brandMain || store.name || 'LOGO';
        m.style.fontSize = U(b.size || 4); m.style.color = b.color || '#fff';
        wrap.appendChild(m);
        if (store.brandSub) {
          const s = mk('div', 'cb-brand-sub');
          s.textContent = store.brandSub;
          s.style.fontSize = U((b.size || 4) * 0.42); s.style.color = b.color || '#fff';
          wrap.appendChild(s);
        }
        inn.appendChild(wrap);
      }
    },
    image(inn, b, ctx) {
      inn.style.borderRadius = U(b.radius);
      if (b.src) {
        const img = mk('img', 'cb-img');
        img.src = b.src; img.alt = '';
        img.style.objectFit = b.fit === 'contain' ? 'contain' : 'cover';
        inn.appendChild(img);
      } else if (!ctx.live) {
        const ph = mk('div', 'cb-placeholder');
        ph.textContent = 'ยังไม่ได้เลือกรูป';
        inn.appendChild(ph);
      }
    },
    video(inn, b, ctx) {
      inn.style.borderRadius = U(b.radius);
      inn.style.background = '#120c08';
      const video = (ctx.videos || []).find(v => v.id === b.videoId);
      if (!ctx.live) {
        const ph = mk('div', 'cb-placeholder cb-video-ph');
        ph.innerHTML = '<span class="cb-play">▶</span>';
        const cap = mk('span', 'cb-cap');
        cap.textContent = video ? video.title : 'ยังไม่ได้เลือกวิดีโอ';
        ph.appendChild(cap);
        inn.appendChild(ph);
        return;
      }
      if (!video) return;
      const host = mk('div', 'cb-video-host');
      inn.appendChild(host);
      mountVideo(host, video);
    },
    menu(inn, b, ctx) {
      inn.classList.add('cb-menu-in');
      if (b.title) {
        const h = mk('div', 'cb-menu-title');
        h.textContent = b.title;
        h.style.fontSize = U(2.3); h.style.color = b.titleColor || '#fff';
        inn.appendChild(h);
      }
      const grid = mk('div', 'cb-menu-grid');
      const map = {};
      (ctx.products || []).forEach(p => { map[p.id] = p; });
      const items = (b.items || []).map(id => map[id]).filter(Boolean);
      if (!items.length && !ctx.live) {
        const ph = mk('div', 'cb-placeholder');
        ph.textContent = 'ยังไม่ได้เลือกเมนู';
        inn.appendChild(ph);
        return;
      }
      items.forEach(p => {
        const cell = mk('div', 'cb-cell cb-cell-' + (b.cell || 'dark'));
        const pic = mk('div', 'cb-cell-pic');
        const url = productImageUrl(p);
        const fallback = () => { pic.innerHTML = p.type === 'bakery' ? ICON_CAKE : ICON_CUP; pic.classList.add('cb-cell-icon'); pic.style.color = b.priceColor || '#fff'; };
        if (url) {
          const img = document.createElement('img');
          img.alt = ''; img.src = url;
          img.addEventListener('error', () => { img.remove(); fallback(); }, { once: true });
          pic.appendChild(img);
        } else { fallback(); }
        const nm = mk('div', 'cb-cell-name');
        nm.textContent = p.name || '';
        nm.style.color = b.textColor || '#fff';
        cell.appendChild(pic); cell.appendChild(nm);
        if (b.showPrice !== false) {
          const pr = mk('div', 'cb-cell-price');
          pr.textContent = p.price || '';
          pr.style.color = b.priceColor || '#fff';
          cell.appendChild(pr);
        }
        grid.appendChild(cell);
      });
      inn.appendChild(grid);
    },
    shape(inn, b) {
      inn.style.background = b.color || '#fff';
      inn.style.borderRadius = U(b.radius);
      if (b.borderW > 0) inn.style.border = `${U(b.borderW)} solid ${b.borderColor || '#fff'}`;
    }
  };

  function applyGeometry(el, b) {
    el.style.left = b.x + '%';
    el.style.top = b.y + '%';
    el.style.width = b.w + '%';
    el.style.height = b.h + '%';
    el.style.opacity = (b.opacity == null ? 100 : b.opacity) / 100;
  }

  function renderBlock(b, ctx) {
    const d = mk('div', 'cb cb-' + b.type);
    d.dataset.id = b.id;
    applyGeometry(d, b);
    const inn = mk('div', 'cb-in');
    d.appendChild(inn);
    if (fillers[b.type]) fillers[b.type](inn, b, ctx);
    return d;
  }

  function bgCss(bg) {
    if (bg.type === 'image' && bg.image) return { image: `url("${bg.image}")`, color: bg.color || '#222', size: 'cover' };
    if (bg.type === 'gradient') return { image: `linear-gradient(${Number(bg.angle) || 0}deg, ${bg.color || '#333'}, ${bg.color2 || '#111'})`, color: bg.color || '#222', size: 'auto' };
    return { image: 'none', color: bg.color || '#222', size: 'auto' };
  }

  // วาดทั้งแคนวาส (พื้นหลัง + ทุกบล็อกตามลำดับชั้น)
  function render(root, state, ctx) {
    ctx = ctx || {};
    root.classList.add('cv-canvas');
    root.textContent = '';
    const bg = state.bg || {};
    const css = bgCss(bg);
    const layer = mk('div', 'cv-bg');
    layer.style.backgroundColor = css.color;
    layer.style.backgroundImage = css.image;
    layer.style.backgroundSize = css.size;
    layer.style.backgroundPosition = 'center';
    root.appendChild(layer);
    if (bg.type === 'image' && bg.image && bg.dim > 0) {
      const dim = mk('div', 'cv-dim');
      dim.style.background = `rgba(0,0,0,${Math.min(90, bg.dim) / 100})`;
      root.appendChild(dim);
    }
    (state.blocks || []).forEach(b => root.appendChild(renderBlock(b, ctx)));
    if (ctx.warn) {
      root.querySelectorAll('.cb-menu').forEach(el => {
        const g = el.querySelector('.cb-menu-grid');
        el.classList.toggle('cb-overflow', !!g && g.scrollHeight > g.clientHeight + 2);
      });
    }
  }

  // ตั้งค่า --u (1% ของความกว้าง) ให้ย่อ/ขยายตามขนาดจริง
  function watchSize(root) {
    const set = () => root.style.setProperty('--u', (root.clientWidth / 100) + 'px');
    set();
    if (window.ResizeObserver) new ResizeObserver(set).observe(root);
    window.addEventListener('resize', set);
    return set;
  }

  window.CanvasRender = {
    FONTS, FONT_LABELS, BLOCK_LABELS, uid, newBlock, defaultState,
    render, applyGeometry, watchSize, productImageUrl
  };
})();
