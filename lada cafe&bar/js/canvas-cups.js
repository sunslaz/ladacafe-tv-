/* เครื่องมือ "ขนาดแก้ว" — โหลดต่อจาก canvas-render.js (ไม่แก้โค้ดเดิม) */
(function () {
  const CR = window.CanvasRender;
  if (!CR) return;

  const STYLES = [['classic', 'แก้วกระดาษ (หลัก)'], ['iced', 'แก้วเย็น + หลอด'], ['mug', 'แก้วมัค'],
    ['line', 'ลายเส้นมินิมอล'], ['chalk', 'กระดานชอล์ก'], ['circle', 'ป้ายวงกลม']];
  const DEF = { style: 'classic', oz: ['8', '16', '22'], letters: ['S', 'M', 'L'], price: ['', '', ''] };
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const txt = (x, y, s, size, fill, edge) => {
    const t = (attr) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" font-family="Arial,sans-serif" text-anchor="middle" ${attr}>${esc(s)}</text>`;
    // วาดขอบก่อนแล้วค่อยวาดตัวหนังสือทับ
    return (edge ? t('fill="#2E1A0E" stroke="#2E1A0E" stroke-width="4" stroke-linejoin="round"') : '') + t(`fill="${fill}"`);
  };

  // cx = กึ่งกลาง, w/h = ขนาดแก้ว, ฐานแก้วอยู่ที่ y=150
  function cup(style, cx, w, h) {
    const t = 150 - h, l = cx - w / 2, r = cx + w / 2, k = w * .12;
    const body = `M${l} ${t}H${r}L${r - k} 150H${l + k}Z`;
    const lid = (c1, c2) => `<rect x="${l - 3}" y="${t - 9}" width="${w + 6}" height="10" rx="4" fill="${c1}"/><rect x="${l + 5}" y="${t - 17}" width="${w - 10}" height="10" rx="4" fill="${c2}"/>`;
    const band = (c) => `<path d="M${l + k * .25} ${t + h * .28}H${r - k * .25}L${r - k * .7} ${t + h * .7}H${l + k * .7}Z" fill="${c}"/>`;
    if (style === 'iced') return `<path d="M${cx + 4} ${t - 8}L${cx + 14} ${t - 30}" stroke="#2E7D5B" stroke-width="5"/><path d="${body}" fill="#E8F4F6" stroke="#7FA9B0" stroke-width="2"/><path d="M${l + k * .3} ${t + h * .3}H${r - k * .3}L${r - k} 148H${l + k}Z" fill="#C08A5A"/><path d="M${l} ${t}Q${cx} ${t - 24} ${r} ${t}Z" fill="#fff" fill-opacity=".7" stroke="#7FA9B0" stroke-width="2"/>`;
    if (style === 'mug') return `<path d="M${r - 4} ${t + h * .2}q${w * .34} 0 ${w * .02} ${h * .48}" fill="none" stroke="#7A4A2E" stroke-width="6"/><path d="M${l} ${t}H${r}V${140}Q${r} 150 ${r - 10} 150H${l + 10}Q${l} 150 ${l} 140Z" fill="#7A4A2E"/><ellipse cx="${cx}" cy="${t}" rx="${w / 2}" ry="5" fill="#C9A27A"/>`;
    if (style === 'line' || style === 'chalk') {
      const c = style === 'line' ? '#E8BC74' : '#FFFFFF';
      const shape = `<path d="${body}"/><rect x="${l - 3}" y="${t - 9}" width="${w + 6}" height="9" rx="3"/><path d="M${l + 5} ${t - 9}v-7h${w - 10}v7"/>`;
      return `<g fill="none" stroke="#2E1A0E" stroke-width="5" stroke-linejoin="round">${shape}</g><g fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"${style === 'chalk' ? ' stroke-dasharray="9 2"' : ''}>${shape}</g>`;
    }
    return `<ellipse cx="${cx + 5}" cy="150" rx="${w * .52}" ry="4" fill="#000" fill-opacity=".15"/><path d="${body}" fill="#F3EBDD"/>${band('#B98F5E')}${lid('#4A2C1A', '#3A2114')}`;
  }

  function svg(o) {
    const ink = '#FFFFFF';
    let s = '';   // ไม่มีกรอบพื้นหลัง โปร่งใสทั้งหมด
    [[50, 56, 68], [140, 68, 88], [240, 78, 108]].forEach(([cx, w, h], i) => {
      const num = o.oz[i] + ' oz', mid = 150 - h * .46;
      if (o.style === 'circle') {
        const rad = 26 + i * 9;
        s += `<circle cx="${cx}" cy="${150 - rad}" r="${rad}" fill="#6B3F24"/>` + txt(cx, 156 - rad, num, 14 + i * 2, '#FFF4E2');
      } else {
        const outline = o.style === 'line' || o.style === 'chalk';
        const color = (o.style === 'mug' || outline) ? '#FFF4E2' : '#2E1A0E';
        s += cup(o.style, cx, w, h) + txt(cx, mid + 5, num, 13 + i * 2, color, outline);
      }
      s += txt(cx, o.price[i] ? 172 : 180, o.letters[i], 20, ink, true);
      if (o.price[i]) s += txt(cx, 192, '฿' + o.price[i], 15, ink, true);
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" width="600" height="400">${s}</svg>`;
  }
  const uri = (o) => 'data:image/svg+xml,' + encodeURIComponent(svg(o));

  // pos: 'br' ขวาล่าง, 'bl' ซ้ายล่าง
  function cupBlock(ctx, o, pos) {
    const tall = ((ctx && ctx.ar) || 16 / 9) < 1;
    const w = tall ? 40 : 22, h = tall ? 15 : 26;
    return { ...newBlock('image', ctx), x: pos === 'bl' ? 2 : 98 - w, y: 98 - h, w, h, src: uri(o), fit: 'contain', radius: 0, cups: o };
  }

  const newBlock = CR.newBlock, presetState = CR.presetState, defaultState = CR.defaultState;
  let choice = { o: DEF, pos: 'br' };
  CR.newBlock = (type, ctx) => type === 'cups' ? cupBlock(ctx, choice.o, choice.pos) : newBlock(type, ctx);

  // ใส่ขนาดแก้วให้เทมเพลตสำเร็จรูปทุกแบบ (หน้าที่บันทึกไว้แล้วไม่ถูกแก้)
  const withCups = (state, ctx) => {
    if (state && state.blocks && state.blocks.length && !state.blocks.some(b => b.cups)) state.blocks.push(cupBlock(ctx, DEF, 'br'));
    return state;
  };
  CR.presetState = (id, ctx) => withCups(presetState(id, ctx), ctx);
  CR.defaultState = (ctx) => withCups(defaultState(ctx), ctx);

  // แก้วที่บันทึกไว้ก่อนหน้านี้ (มีพื้นหลัง) ให้วาดใหม่แบบโปร่งใส
  const refresh = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.cups && node.type === 'image') node.src = uri(node.cups);
    Object.values(node).forEach(refresh);
  };
  ['render', 'play'].forEach(k => {
    const fn = CR[k];
    CR[k] = (root, state, ctx) => { refresh(state); return fn(root, state, ctx); };
  });

  // ปุ่มและหน้าต่างเลือกแบบ (เฉพาะหน้าแก้ไขแคนวาส)
  const bar = document.getElementById('ce-addbar');
  if (!bar) return;
  const real = document.createElement('button');
  real.type = 'button'; real.dataset.add = 'cups'; real.hidden = true;
  const open = document.createElement('button');
  open.type = 'button'; open.textContent = '＋ ขนาดแก้ว';
  const label = bar.querySelector('.ce-add-label');
  if (label) label.after(open); else bar.prepend(open);
  bar.append(real);

  // ย้าย รูป / ป้าย / สติกเกอร์ เข้าไปในหน้าต่าง "อื่นๆ"
  const sheet = document.getElementById('ce-sheet');
  const grid = document.getElementById('ce-sheet-grid');
  const more = document.getElementById('ce-more');
  if (sheet && grid && more) {
    const head = document.createElement('div');
    head.className = 'ce-sheet-h'; head.textContent = 'รูป ป้าย และสติกเกอร์';
    const items = [['[data-add="image"]', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4"/></svg>', 'รูป', 'เพิ่มรูปภาพ'], ['[data-add="badge"]', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01"/></svg>', 'ป้าย', 'ป้ายข้อความ'], ['[data-openlib]', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>', 'สติกเกอร์', 'เปิดคลังสติกเกอร์']].map(([sel, ic, name, desc]) => {
      const old = bar.querySelector(sel);
      if (!old) return null;
      old.style.display = 'none';
      const it = document.createElement('button');
      it.type = 'button'; it.className = 'ce-sheet-item';
      it.innerHTML = `<i>${ic}</i><b>${name}</b><span>${desc}</span>`;
      it.addEventListener('click', () => { sheet.classList.remove('open'); old.click(); });
      return it;
    }).filter(Boolean);
    grid.prepend(head, ...items);
    bar.append(more);   // "อื่นๆ" อยู่หลังสุด
  }

  open.addEventListener('click', () => {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px';
    const row = (key, label) => `<div style="display:flex;gap:6px;margin:6px 0;align-items:center"><span style="width:60px">${label}</span>${DEF[key].map((v, i) => `<input data-k="${key}" data-i="${i}" value="${v}" style="width:0;flex:1;padding:6px">`).join('')}</div>`;
    box.innerHTML = `<div style="background:#fff;color:#222;border-radius:12px;padding:14px;width:420px;max-width:100%;max-height:90vh;overflow:auto">
      <b>เลือกแบบขนาดแก้ว</b>${row('oz', 'ออนซ์')}${row('letters', 'ตัวอักษร')}${row('price', 'ราคา')}
      <label>วางที่ <select><option value="br">ขวาล่าง</option><option value="bl">ซ้ายล่าง</option></select></label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">${STYLES.map(([id, name]) => `<button type="button" data-style="${id}" style="border:1px solid #ccc;border-radius:8px;background:#8a7561;color:#fff;padding:6px"><img alt="" src="${uri({ ...DEF, style: id })}" style="width:100%;display:block">${name}</button>`).join('')}</div>
      <button type="button" data-close style="margin-top:10px;width:100%;padding:8px">ปิด</button></div>`;
    box.addEventListener('click', (e) => {
      const pick = e.target.closest('[data-style]');
      if (pick) {
        const o = { style: pick.dataset.style };
        ['oz', 'letters', 'price'].forEach(k => { o[k] = [...box.querySelectorAll(`[data-k="${k}"]`)].map(i => i.value.trim()); });
        choice = { o, pos: box.querySelector('select').value };
        real.click(); box.remove();
      } else if (e.target === box || e.target.closest('[data-close]')) box.remove();
    });
    document.body.appendChild(box);
  });
})();

/* หมวด "ปรับแต่งภายในกรอบ" ของเมนู: เพิ่มเฉพาะที่ยังไม่มี (ขนาดการ์ด, เลื่อนรูปขึ้นลง) */
(function () {
  const CR = window.CanvasRender;
  if (!CR) return;
  const blocks = new Map();
  const css = document.createElement('style');
  document.head.appendChild(css);

  const rules = () => {
    let out = '';
    blocks.forEach((b, id) => {
      if (b.type !== 'menu' || !/^[\w-]+$/.test(id)) return;
      const q = `.cb[data-id="${id}"] .cb-menu-in`;
      const k = (Number(b.cardSize) || 100) / 100, y = Number(b.imgY) || 0;
      if (y) out += `${q} .cb-cell-pic img{translate:0 ${y}%}`;
      if (k === 1) return;
      const u = (n) => `calc(var(--u)*${n * k})`;
      out += `${q}{--mx:${k * (Number(b.scale) || 1)}!important}`
        + `${q} .cb-menu-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,${u(11)}),1fr))}`
        + `${q} .cb-cell{padding:${u(0.6)}}${q} .cb-cell-pic{height:${u(7)}}`
        + `${q} .cb-cell-icon svg{width:${u(4)};height:${u(4)}}`
        + [['cell-name', 1.3, '--ns'], ['cell-price', 1.4, '--ps'], ['row-nm', 1.8, '--ns'], ['row-pr', 1.9, '--ps']]
          .map(([c, n, v]) => `${q} .cb-${c}{font-size:calc(var(--u)*${n * k}*var(${v},1))}`).join('');
    });
    if (css.textContent !== out) css.textContent = out;
  };
  const collect = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.id && node.type) blocks.set(String(node.id), node);
    Object.values(node).forEach(collect);
  };
  ['render', 'play'].forEach(name => {
    const fn = CR[name];
    CR[name] = (root, state, ctx) => { collect(state); rules(); return fn(root, state, ctx); };
  });

  const panel = document.getElementById('ce-panel');
  if (!panel) return;
  const slider = (label, key, v, min, max) => `<div class="pf"><label>${label}<span class="rv">${v}</span></label><input type="range" data-p="${key}" data-num="1" min="${min}" max="${max}" step="5" value="${v}"></div>`;
  new MutationObserver(() => {
    const body = panel.querySelector('[data-sec="mtune"] .ce-sec-b');
    const sel = document.querySelector('.cv-sel[data-id]');
    if (!body || !sel || body.querySelector('[data-p="cardSize"]')) return;
    const b = blocks.get(sel.dataset.id);
    if (!b) return;
    body.insertAdjacentHTML('afterbegin', slider('ขนาดการ์ดเมนู (%)', 'cardSize', b.cardSize || 100, 50, 300)
      + slider('เลื่อนรูปสินค้า ขึ้น-ลง (%)', 'imgY', b.imgY || 0, -50, 50));
  }).observe(panel, { childList: true });
})();

/* "ปรับแต่งภายในกรอบ" สำหรับเครื่องมือเมนูชนิดอื่น (เพิ่มเฉพาะที่แต่ละชนิดยังไม่มี) */
(function () {
  const CR = window.CanvasRender;
  if (!CR) return;
  // รายการตัวปรับแบบเดียวกับเมนูธรรมดา
  const PIC = ['is', 'imgY', 'imgR', 'img3d'], BASE = ['cardSize', 'pad', 'cscale', 'offX', 'offY', 'ns', 'ps'], BG = ['pbg', 'pbgOp', 'pradius'];
  const NEED = {
    photo: [...BASE, ...PIC, ...BG], hero: [...BASE, ...PIC, ...BG],
    shelf: [...BASE, 'valign', ...PIC, 'gs', ...BG], combo: [...BASE, 'valign', ...PIC, ...BG],
    menulist: [...BASE, 'valign', ...PIC, 'gs', ...BG], pricetable: [...BASE, 'valign', 'gs', ...BG]
  };
  const RANGE = {
    cardSize: ['ขนาดกรอบการ์ด (%)', 50, 250, 5, 100], pad: ['ระยะขอบด้านใน', 0, 10, 0.1, 0], cscale: ['ซูมเนื้อหาทั้งหมด', 0.5, 1.6, 0.02, 1],
    offX: ['เลื่อนซ้าย-ขวา (%)', -40, 40, 1, 0], offY: ['เลื่อนขึ้น-ลง (%)', -40, 40, 1, 0],
    ns: ['ขนาดชื่อเมนู (x)', 0.4, 2.2, 0.05, 1], ps: ['ขนาดราคา (x)', 0.4, 2.2, 0.05, 1], is: ['ขนาดรูปสินค้า (x)', 0.4, 2, 0.05, 1],
    imgY: ['เลื่อนรูป ขึ้น-ลง (%)', -50, 50, 1, 0], imgR: ['ความโค้งของรูป (%)', 0, 50, 1, 0], gs: ['ระยะห่างระหว่างรายการ (x)', 0.3, 3, 0.05, 1],
    pbgOp: ['ความทึบแผง (%)', 0, 100, 5, 70], pradius: ['ความโค้งมุมแผง', 0, 6, 0.1, 1.2]
  };
  const SELECT = {
    valign: ['จัดแนวตั้งในกรอบ', [['', 'ตามเดิม'], ['flex-start', 'ชิดบน'], ['center', 'กึ่งกลาง'], ['flex-end', 'ชิดล่าง']]],
    img3d: ['รูปแบบมิติของรูป', [['none', 'ปกติ'], ['soft', 'เงานุ่ม'], ['float', 'ลอยเอียงมีเงา'], ['plate', 'จานกลมขอบขาว']]]
  };
  const NAME = ['.pht-nm', '.pht-sub', '.shf-nm', '.ml-nm', '.ml-sb', '.hero-name', '.cmb-line', '.ptb-nm'];
  const PRICE = ['.pht-pr', '.shf-pr', '.cmb-pr', '.ml-pr', '.hero-price', '.ptb-c'];
  const ITEM = { shelf: '.shf-cell', menulist: '.ml-row', pricetable: '.ptb-row' };
  const blocks = new Map();
  const css = document.createElement('style');
  document.head.appendChild(css);

  const rules = () => {
    let out = '';
    blocks.forEach((b, id) => {
      const need = NEED[b.type];
      if (!need || !/^[\w-]+$/.test(id)) return;
      const cb = `.cb[data-id="${id}"]`, q = `${cb} .cb-in`;
      const val = (k) => need.includes(k) && b[k] != null && isFinite(b[k]) ? Number(b[k]) : RANGE[k][4];
      const each = (list) => list.map(c => `${q} ${c}`).join(',');
      let pic = '';
      if (val('is') !== 1) pic += `scale:${val('is')};`;
      if (val('imgY')) pic += `translate:0 ${val('imgY')}%;`;
      if (val('imgR')) pic += `border-radius:${val('imgR')}%!important;`;
      if (need.includes('img3d')) {
        if (b.img3d === 'soft') pic += 'filter:drop-shadow(0 .22em .3em rgba(0,0,0,.45));';
        if (b.img3d === 'float') pic += 'filter:drop-shadow(0 .55em .45em rgba(0,0,0,.5));rotate:-4deg;';
        if (b.img3d === 'plate') pic += 'border-radius:50%!important;box-shadow:0 0 0 .2em rgba(255,255,255,.9),0 .45em .9em rgba(0,0,0,.5);';
      }
      if (pic) out += `${q} img:not(.cb-qr-img){${pic}}`;
      // ขนาดกรอบการ์ด: รายการแบบหลายช่องขยายทีละช่อง การ์ดเดี่ยวขยายทั้งใบ
      const k = val('cardSize') / 100;
      if (k !== 1) out += ITEM[b.type] ? `${q} ${ITEM[b.type]}{zoom:${k}}` : `${cb}{scale:${k}}`;
      if (val('ns') !== 1) out += `${each(NAME)}{zoom:${val('ns')}}`;
      if (val('ps') !== 1) out += `${each(PRICE)}{zoom:${val('ps')}}`;
      if (val('pad')) out += `${q}{box-sizing:border-box;padding:calc(var(--u)*${val('pad')})!important}`;
      if (val('cscale') !== 1) out += `${cb}{overflow:hidden}${q}{scale:${val('cscale')}}`;
      if (val('offX') || val('offY')) out += `${q}>*{translate:calc(var(--u)*${val('offX') / 2}) calc(var(--u)*${val('offY') / 2})}`;
      if (need.includes('valign') && /^(flex-start|center|flex-end)$/.test(b.valign)) out += `${q}{display:flex!important;flex-direction:column;justify-content:${b.valign}!important}`;
      if (val('gs') !== 1) out += `${q} .ml-row,${q} .ptb-row{margin-bottom:calc(var(--u)*${(val('gs') - 1) * 1.2})}${q} .shf-row,${q} .ml-grid{gap:calc(var(--u)*${val('gs')})}`;
      if (/^#[0-9a-f]{6}$/i.test(b.pbg)) out += `${q}{background:${b.pbg}${Math.round(val('pbgOp') * 2.55).toString(16).padStart(2, '0')}!important;border-radius:calc(var(--u)*${val('pradius')})}`;
    });
    if (css.textContent !== out) css.textContent = out;
  };
  const collect = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.id && node.type) blocks.set(String(node.id), node);
    Object.values(node).forEach(collect);
  };
  ['render', 'play'].forEach(name => {
    const fn = CR[name];
    CR[name] = (root, state, ctx) => { collect(state); rules(); return fn(root, state, ctx); };
  });

  const panel = document.getElementById('ce-panel');
  if (!panel) return;
  let opened = false;
  new MutationObserver(() => {
    const sel = document.querySelector('.cv-sel[data-id]');
    const first = panel.querySelector('.ce-sec');
    if (!sel || !first || !panel.querySelector('.ce-sethead') || panel.querySelector('[data-sec="ptune"]')) return;
    const b = blocks.get(sel.dataset.id);
    if (!b || !NEED[b.type]) return;
    const body = NEED[b.type].map(k => {
      if (k === 'pbg') return `<div class="pf"><label>สีแผงพื้นหลัง</label><input type="color" data-p="pbg" value="${b.pbg || '#000000'}"></div>`;
      if (SELECT[k]) return `<div class="pf"><label>${SELECT[k][0]}</label><select data-p="${k}">${SELECT[k][1].map(([v, n]) => `<option value="${v}"${b[k] === v ? ' selected' : ''}>${n}</option>`).join('')}</select></div>`;
      const [label, min, max, step, def] = RANGE[k], v = b[k] == null ? def : Number(b[k]);
      return `<div class="pf"><label>${label}<span class="rv">${v}</span></label><input type="range" data-p="${k}" data-num="1" min="${min}" max="${max}" step="${step}" value="${v}"></div>`;
    }).join('');
    first.insertAdjacentHTML('beforebegin', `<details class="ce-sec" data-sec="ptune"${opened ? ' open' : ''}><summary>ปรับแต่งภายในกรอบ (ขนาด/ตำแหน่ง)</summary><div class="ce-sec-b">${body}</div></details>`);
    const mine = panel.querySelector('[data-sec="ptune"]');
    mine.addEventListener('toggle', () => { opened = mine.open; });
  }).observe(panel, { childList: true });
})();

/* แตะตัวเลขเพื่อพิมพ์เอง + กันตัวเลื่อนขยับตอนปัดขึ้นลง */
(function () {
  const panel = document.getElementById('ce-panel');
  if (!panel) return;
  const css = document.createElement('style');
  css.textContent = '#ce-panel input[type=range]{pointer-events:none}#ce-panel .pf,#ce-panel .pf-row{touch-action:pan-y}'
    + '#ce-panel .rv{cursor:pointer}'
    + '#ce-panel .rv-edit{width:64px;font:inherit;text-align:right;border:0;background:transparent;color:inherit;padding:0}';
  document.head.appendChild(css);

  const send = (range) => ['input', 'change'].forEach(t => range.dispatchEvent(new Event(t, { bubbles: true })));

  panel.addEventListener('click', (e) => {
    const rv = e.target.closest('.rv');
    const range = rv && rv.closest('.pf') && rv.closest('.pf').querySelector('input[type=range]');
    if (!range) return;
    e.preventDefault();
    const box = document.createElement('input');
    box.type = 'text'; box.className = 'rv-edit'; box.inputMode = 'decimal'; box.value = range.value;
    rv.style.display = 'none';
    rv.after(box);
    box.focus(); box.select();
    let done = false;
    const finish = (save) => {
      if (done) return;
      done = true;
      const n = Number(box.value.trim().replace(',', '.'));
      box.remove(); rv.style.display = '';
      if (!save || box.value.trim() === '' || !isFinite(n)) return;
      range.value = n;               // เกินช่วง ระบบจะปัดเข้าค่าต่ำสุด/สูงสุดให้
      rv.textContent = range.value;
      send(range);
    };
    // ช่องพิมพ์ต้องไม่ส่งค่าไปให้ระบบเอง
    box.addEventListener('input', (ev) => ev.stopPropagation());
    box.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') finish(true); if (ev.key === 'Escape') finish(false); });
    box.addEventListener('blur', () => finish(true));
  });

  // เปลี่ยนค่าได้เมื่อ "ลากซ้าย-ขวา" เท่านั้น โดยนับจากค่าเดิม
  let drag = null;
  panel.addEventListener('pointerdown', (e) => {
    const el = [...panel.querySelectorAll('input[type=range]')].find(r => {
      const b = r.getBoundingClientRect();
      return b.width && e.clientX >= b.left - 14 && e.clientX <= b.right + 14 && e.clientY >= b.top - 14 && e.clientY <= b.bottom + 14;
    });
    drag = el ? { el, x: e.clientX, y: e.clientY, from: Number(el.value), on: false } : null;
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, el = drag.el;
    if (!drag.on) {
      if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) { drag = null; return; }   // กำลังเลื่อนหน้าจอ
      if (Math.abs(dx) < 8) return;
      drag.on = true;
      drag.x = e.clientX;
      return;
    }
    const min = Number(el.min || 0), max = Number(el.max || 100), step = Number(el.step) || 1;
    const raw = drag.from + (dx / el.getBoundingClientRect().width) * (max - min);
    const next = String(Number((Math.round((Math.min(max, Math.max(min, raw)) - min) / step) * step + min).toFixed(4)));
    if (next === el.value) return;
    el.value = next;
    const rv = el.closest('.pf') && el.closest('.pf').querySelector('.rv');
    if (rv) rv.textContent = el.value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const stop = () => {
    if (drag && drag.on) drag.el.dispatchEvent(new Event('change', { bubbles: true }));
    drag = null;
  };
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
})();

/* เครื่องมือ "ตารางร้อน/เย็น/ปั่น" (อังกฤษ + ไทย) */
(function () {
  const CR = window.CanvasRender;
  if (!CR) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = (x, y, s, size, o = {}) => `<text x="${x}" y="${y}" font-family="Futura,'Century Gothic',Kanit,sans-serif" font-size="${size}" fill="${o.fill || '#26211d'}" text-anchor="${o.a || 'start'}" font-weight="${o.w || 500}"${o.len ? ` textLength="${o.len}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(s)}</text>`;
  const COLS = [[420, 'HOT', 'ร้อน'], [500, 'ICED', 'เย็น'], [578, 'FRAPPE', 'ปั่น']];
  const num = (v, def) => (v == null || v === '' || !isFinite(v) ? def : Number(v));
  const hex = (v) => (/^#[0-9a-f]{6}$/i.test(v) ? v : '');
  const metrics = (d) => {
    const o = d.st || {};
    const ns = num(o.ns, 1), ps = num(o.ps, 1), th = num(o.thS, 1), hd = num(o.hdS, 1), gs = num(o.gs, 1);
    const pad = 16 + num(o.pad, 0) * 8, colW = 90 * num(o.colS, 1) * Math.max(1, ps * 0.8), nameW = 370;
    const head = 62 * hd + 12, rowH = (29 * ns + 19 * th + 24) * gs, foot = d.foot ? 70 : 0;
    let W = nameW + colW * 3 + pad * 2, H = head + d.rows.length * rowH + foot + pad * 2, name = nameW, row = rowH;
    // ให้สัดส่วนตารางเท่ากับกรอบ: กว้างเกินก็ดันราคาไปชิดขวา สูงเกินก็กระจายแถวลงมา
    if (d.ratio > W / H) { name += H * d.ratio - W; W = H * d.ratio; }
    else if (d.ratio > 0) { const extra = W / d.ratio - H; H += extra; row += extra / Math.max(1, d.rows.length); }
    return { o, ns, ps, th, hd, pad, colW, nameW: name, head, rowH: row, W, H };
  };
  const size = metrics;

  // ชื่อไทยอยู่ใต้ชื่ออังกฤษ ราคาอยู่แนวเดียวกับชื่อ พื้นหลังแต่งเองได้
  function svg(d) {
    const { o, ns, ps, th: ts, hd, pad, colW, nameW, head, rowH, W, H } = metrics(d);
    const ink = d.ink || '#FFF6E6', money = d.money || '#F4D08A';
    const rx = num(o.hbgR, 18), c1 = hex(o.hbg), c2 = hex(o.hbg2), img = /^data:image\//.test(o.himg) ? o.himg : '';
    const rect = (extra) => `<rect width="${W}" height="${H}" rx="${rx}" ${extra}/>`;
    let s = `<defs><clipPath id="c">${rect('')}</clipPath><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2 || c1}"/></linearGradient></defs>`;
    if (img) s += `<image href="${esc(img)}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c)"/>`;
    if (c1) s += rect(`fill="url(#g)" fill-opacity="${num(o.hbgOp, img ? 40 : 100) / 100}"`);
    if (hex(o.hbd)) s += rect(`fill="none" stroke="${o.hbd}" stroke-width="4"`);
    const cx = (c) => pad + nameW + colW * (c + 0.5);
    COLS.forEach(([, en, thName], c) => { s += T(cx(c), pad + 24 * hd, en, 21 * hd, { a: 'middle', w: 600, fill: ink }) + T(cx(c), pad + 52 * hd, thName, 19 * hd, { a: 'middle', fill: ink }); });
    d.rows.forEach((r, i) => {
      const y = pad + head + i * rowH + 29 * ns, en = r.en || r.th, thName = r.en ? r.th : '';
      s += T(pad, y, en, 29 * ns, { len: en.length * 15 * ns > nameW - 10 ? nameW - 10 : 0, fill: ink });
      if (thName) s += T(pad, y + 19 * ts + 8, thName, 19 * ts, { fill: ink });
      [r.h, r.i, r.f].forEach((v, c) => { if (v) s += T(cx(c), y, v, 26 * ps, { a: 'middle', w: 600, fill: money }); });
    });
    if (d.foot) s += T(pad, H - pad - 16, d.foot, 28, { fill: ink }) + (d.footPrice ? T(W - pad, H - pad - 16, '+ ' + d.footPrice, 28, { a: 'end', w: 700, fill: money }) : '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${Math.round(W * 2)}" height="${Math.round(H * 2)}">${s}</svg>`;
  }
  const uri = (d) => 'data:image/svg+xml,' + encodeURIComponent(svg(d));

  // วาดใหม่ทุกครั้ง และอัปเดตชื่อเมนูตามหน้าจัดการเมนู
  const blocks = new Map();
  const refresh = (node, products) => {
    if (!node || typeof node !== 'object') return;
    if (node.board && node.type === 'image') {
      node.board.rows.forEach(r => {
        const p = (products || []).find(x => x.id === r.id);
        if (p) { r.th = p.name; r.en = p.nameEn || ''; }
      });
      node.src = uri(node.board);
      blocks.set(String(node.id), node);
    }
    Object.values(node).forEach(v => refresh(v, products));
  };
  ['render', 'play'].forEach(k => {
    const fn = CR[k];
    CR[k] = (root, state, ctx) => { refresh(state, ctx && ctx.products); return fn(root, state, ctx); };
  });


  function dialog(data, done) {
    const all = (window.StoreDB.getProducts && window.StoreDB.getProducts()) || [];
    const products = data ? all.filter(p => data.rows.some(r => r.id === p.id)) : all;
    const d = data || { title: 'Coffee', shop: '', foot: 'Add More Shot', footPrice: '', rows: [] };
    const inp = 'style="box-sizing:border-box;width:100%;min-width:0;padding:6px;border:1px solid #b98a4a;border-radius:6px"';
    const field = (k, label) => `<label style="display:block;margin:6px 0">${label}<input data-k="${k}" value="${esc(d[k])}" ${inp}></label>`;
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;justify-content:center;align-items:center;padding:10px';
    box.innerHTML = `<div style="background:#fff;color:#222;border-radius:12px;padding:12px;width:460px;max-width:100%;max-height:92vh;overflow:auto">
      <b>ตารางร้อน / เย็น / ปั่น</b>
      ${products.length ? '' : '<p>ยังไม่มีเมนู กรุณาเพิ่มที่หน้าจัดการเมนูก่อน</p>'}
      ${products.map(p => {
        const r = d.rows.find(x => x.id === p.id);
        return `<div data-id="${esc(p.id)}" style="border-top:1px solid #ddd;padding:6px 0"><label><input type="checkbox"${r ? ' checked' : ''}> ${esc(p.name)} ${esc(p.nameEn || '')}</label>
          <div style="display:flex;gap:6px;margin-top:4px">${[['h', 'ร้อน', ''], ['i', 'เย็น', p.price], ['f', 'ปั่น', '']].map(([k, n, def]) => `<input data-p3="${k}" inputmode="numeric" placeholder="${n}" value="${esc(r ? r[k] : def)}" ${inp}>`).join('')}</div></div>`;
      }).join('')}
      ${field('foot', 'บรรทัดท้าย (เว้นว่างได้)')}${field('footPrice', 'ราคาบรรทัดท้าย')}
      <button type="button" data-ok style="width:100%;padding:10px;margin-top:6px">ตกลง</button>
      <button type="button" data-close style="width:100%;padding:8px;margin-top:6px">ยกเลิก</button></div>`;
    box.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) return box.remove();
      if (!e.target.closest('[data-ok]')) return;
      const out = { rows: [] };
      box.querySelectorAll('[data-k]').forEach(i => { out[i.dataset.k] = i.value.trim(); });
      box.querySelectorAll('[data-id]').forEach(row => {
        if (!row.querySelector('[type=checkbox]').checked) return;
        const p = products.find(x => String(x.id) === row.dataset.id);
        const r = { id: p.id, th: p.name, en: p.nameEn || '' };
        row.querySelectorAll('[data-p3]').forEach(i => { r[i.dataset.p3] = i.value.trim(); });
        out.rows.push(r);
      });
      box.remove();
      done(out);
    });
    document.body.appendChild(box);
  }

  // รูปแบบ "ร้อน/เย็น/ปั่น" ของเครื่องมือเมนู (ใช้รายการเมนูที่ติ๊กไว้ตามปกติ)
  const style = document.createElement('style');
  document.head.appendChild(style);
  const menus = new Map();
  const boardOf = (b, products) => {
    const o = b.hot || {};
    const rows = (b.items || []).map(id => (products || []).find(p => p.id === id)).filter(Boolean)
      .map(p => ({ id: p.id, th: p.name, en: p.nameEn || '', ...((o.p3 || {})[p.id] || { h: '', i: p.price, f: '' }) }));
    return { st: b, ink: b.textColor, money: b.priceColor, foot: o.foot || '', footPrice: o.footPrice || '', rows };
  };
  const paint = (node, products) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'menu' && node.id) menus.set(String(node.id), { b: node, products });
    Object.values(node).forEach(v => paint(v, products));
  };
  ['render', 'play'].forEach(k => {
    const fn = CR[k];
    CR[k] = (root, state, ctx) => {
      paint(state, ctx && ctx.products);
      const ar = (root && root.clientWidth && root.clientHeight) ? root.clientWidth / root.clientHeight : ((ctx && ctx.ar) || 16 / 9);
      let out = '';
      menus.forEach(({ b, products }, id) => {
        if (b.layout !== 'hotice' || !/^[\w-]+$/.test(id)) return;
        const q = `.cb[data-id="${id}"] .cb-in`;
        out += `${q}>*{visibility:hidden}${q}{background:url("${uri({ ...boardOf(b, products), ratio: Number(b.h) ? b.w * ar / b.h : 0 }).replace(/'/g, '%27')}") center/100% 100% no-repeat!important}`;
      });
      style.textContent = out;
      return fn(root, state, ctx);
    };
  });

  // ส่วนต่อไปนี้ใช้เฉพาะหน้าแก้ไข (หน้าจอ TV ไม่มีแผงตั้งค่า)
  const panel = document.getElementById('ce-panel');
  if (!panel) return;

  const ICON = '<path d="M4 6h16v4H4zM4 15h20v3H4zM4 23h20v3H4zM36 6h4v20h-4zM45 6h4v20h-4zM54 6h4v20h-4z"/>';
  new MutationObserver(() => {
    const lays = panel.querySelector('.ce-lays'), sel = document.querySelector('.cv-sel[data-id]');
    const m = sel && menus.get(sel.dataset.id);
    if (!lays || !m || lays.querySelector('[data-lay="hotice"]')) return;
    const on = m.b.layout === 'hotice';
    lays.insertAdjacentHTML('afterbegin', `<button type="button" class="ce-lay${on ? ' on' : ''}" data-lay="hotice"><svg viewBox="0 0 60 36" fill="currentColor">${ICON}</svg><span>ร้อน/เย็น/ปั่น</span></button>`);
    if (!on) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.textContent = 'ใส่ราคา ร้อน / เย็น / ปั่น';
    btn.style.cssText = 'width:100%;padding:10px;margin:8px 0';
    btn.addEventListener('click', () => {
      const { b, products } = m;
      if (!boardOf(b, products).rows.length) { btn.textContent = 'กรุณาติ๊กเลือกเมนูด้านล่างก่อน'; return; }
      dialog(boardOf(b, products), (d) => {
        const p3 = { ...((b.hot || {}).p3 || {}) };
        d.rows.forEach(r => { p3[r.id] = { h: r.h, i: r.i, f: r.f }; });
        b.hot = { foot: d.foot, footPrice: d.footPrice, p3 };
        save();
      });
    });
    lays.after(btn);
    btn.after(tools(m.b));
  }).observe(panel, { childList: true });

  // ตัวปรับตารางและพื้นหลังแต่งเอง
  let opened = true;
  function tools(b) {
    const box = document.createElement('details');
    box.className = 'ce-sec'; box.open = opened;
    const range = (label, key, min, max, step, def) => `<div class="pf"><label>${label}<span class="rv">${num(b[key], def)}</span></label><input type="range" data-p="${key}" data-num="1" min="${min}" max="${max}" step="${step}" value="${num(b[key], def)}"></div>`;
    const color = (label, key, def) => `<div class="pf"><label>${label}</label><input type="color" data-p="${key}" value="${hex(b[key]) || def}"></div>`;
    box.innerHTML = '<summary>แต่งตารางราคาและพื้นหลัง</summary><div class="ce-sec-b">'
      + range('ขนาดชื่ออังกฤษ', 'ns', 0.5, 2.2, 0.05, 1) + range('ขนาดชื่อไทย', 'thS', 0.5, 2.2, 0.05, 1)
      + range('ขนาดราคา', 'ps', 0.5, 2.2, 0.05, 1) + range('ขนาดหัวตาราง', 'hdS', 0.5, 2, 0.05, 1)
      + range('ระยะห่างแถว', 'gs', 0.6, 2.5, 0.05, 1) + range('ระยะห่างคอลัมน์ราคา', 'colS', 0.7, 2, 0.05, 1)
      + range('ระยะขอบ', 'pad', 0, 10, 0.1, 0)
      + color('สีพื้นหลัง', 'hbg', '#3b2418') + color('สีไล่เฉด (สีที่สอง)', 'hbg2', '#1d120c')
      + range('ความทึบสีพื้น (%)', 'hbgOp', 0, 100, 5, b.himg ? 40 : 100) + range('ความโค้งมุม', 'hbgR', 0, 80, 2, 18)
      + color('สีเส้นกรอบ', 'hbd', '#d9a75f')
      + '<div class="pf"><label>รูปพื้นหลังของคุณ</label><input type="file" accept="image/*"></div>'
      + '<button type="button" style="width:100%;padding:10px">ลบพื้นหลังและเส้นกรอบ</button></div>';
    box.addEventListener('toggle', () => { opened = box.open; });
    box.querySelector('button').addEventListener('click', () => { Object.assign(b, { hbg: '', hbg2: '', hbd: '', himg: '' }); save(); });
    box.querySelector('[type=file]').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        // ย่อรูปก่อนบันทึก ไม่ให้ข้อมูลหน้าจอใหญ่เกิน
        const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        b.himg = c.toDataURL('image/jpeg', 0.7);
        URL.revokeObjectURL(url);
        save();
      };
      img.src = url;
    });
    return box;
  }

  // ให้ระบบเดิมวาดใหม่และบันทึก
  function save() {
    const t = document.createElement('input');
    t.type = 'hidden'; t.dataset.p = 'boardRev'; t.dataset.num = '1'; t.value = Date.now();
    panel.appendChild(t);
    ['input', 'change'].forEach(n => t.dispatchEvent(new Event(n, { bubbles: true })));
    t.remove();
  }

  // ปุ่มแก้ไขรายการ/ราคา ในแท็บตั้งค่า
  new MutationObserver(() => {
    const head = panel.querySelector('.ce-sethead'), sel = document.querySelector('.cv-sel[data-id]');
    const b = sel && blocks.get(sel.dataset.id);
    if (!head || !b || panel.querySelector('#board-edit')) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'board-edit'; btn.textContent = 'แก้ไขรายการและราคา';
    btn.style.cssText = 'width:100%;padding:10px;margin:8px 0';
    btn.addEventListener('click', () => dialog(b.board, (d) => {
      b.board = d;
      save();
    }));
    head.after(btn);
  }).observe(panel, { childList: true });
})();

/* กล่องสี: ตัวปรับ ชัด/จาง และเบลอฉากหลัง */
(function () {
  const CR = window.CanvasRender;
  if (!CR) return;
  const blocks = new Map();
  const css = document.createElement('style');
  document.head.appendChild(css);
  const rules = () => {
    let out = '';
    blocks.forEach((b, id) => {
      const n = Number(b.boxBlur) || 0;
      if (n && /^[\w-]+$/.test(id)) out += `.cb[data-id="${id}"]{-webkit-backdrop-filter:blur(${n}px);backdrop-filter:blur(${n}px)}`;
    });
    if (css.textContent !== out) css.textContent = out;
  };
  const collect = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.id && node.type === 'shape') blocks.set(String(node.id), node);
    Object.values(node).forEach(collect);
  };
  ['render', 'play'].forEach(name => {
    const fn = CR[name];
    CR[name] = (root, state, ctx) => { collect(state); rules(); return fn(root, state, ctx); };
  });

  const panel = document.getElementById('ce-panel');
  if (!panel) return;
  const slider = (label, key, v, min, max) => `<div class="pf"><label>${label}<span class="rv">${v}</span></label><input type="range" data-p="${key}" data-num="1" min="${min}" max="${max}" step="1" value="${v}"></div>`;
  new MutationObserver(() => {
    const head = panel.querySelector('.ce-sethead'), sel = document.querySelector('.cv-sel[data-id]');
    const b = sel && blocks.get(sel.dataset.id);
    if (!head || !b || panel.querySelector('#box-tune')) return;
    const box = document.createElement('div');
    box.id = 'box-tune';
    box.innerHTML = slider('ความชัดของสี (น้อย = จาง)', 'opacity', b.opacity == null ? 100 : b.opacity, 5, 100)
      + slider('เบลอฉากหลังหลังกล่อง', 'boxBlur', b.boxBlur || 0, 0, 30);
    head.after(box);
  }).observe(panel, { childList: true });
})();

/* เมนู: ระยะห่างระหว่างการ์ด (ซ้าย-ขวา และ บน-ล่าง) */
(function () {
  const CR = window.CanvasRender;
  if (!CR) return;
  const BOXES = ['cb-menu-grid', 'cb-menu-list', 'mx-side', 'mx-cards', 'mx-rank', 'mx-bubg', 'mx-mq-group', 'mx-rcp-body', 'mx-polg', 'mx-duo-slide.on'];
  const blocks = new Map();
  const css = document.createElement('style');
  document.head.appendChild(css);
  // เริ่มต้น 0 และติดลบได้ (ใช้ margin เพราะ gap ของ CSS ติดลบไม่ได้)
  const rules = () => {
    let out = '';
    blocks.forEach((b, id) => {
      if (!/^[\w-]+$/.test(id) || b.layout === 'hotice') return;
      const x = Number(b.cardGapX) || 0, y = Number(b.cardGapY) || 0;
      const q = `.cb[data-id="${id}"] .cb-menu-in`, u = (v) => `calc(var(--u)*${v})`;
      const all = BOXES.map(c => `${q} .${c}`);
      out += all.join(',') + '{gap:0!important}';
      out += all.map(a => `${a}>*`).join(',') + `{margin:0 ${u(x)} ${u(y)} 0!important}`;
      // การ์ดแบบตาราง: กว้างคงที่ เรียงต่อกัน เพื่อให้ชิดหรือซ้อนกันได้จริง
      const k = (Number(b.cardSize) || 100) / 100;
      out += `${q} .cb-menu-grid:not(.mx-tagg){display:flex!important;flex-wrap:wrap;align-content:flex-start;justify-content:center}`
        + `${q} .cb-menu-grid:not(.mx-tagg)>.cb-cell{width:${u(11 * k)};flex:none}`;
    });
    if (css.textContent !== out) css.textContent = out;
  };
  const collect = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.id && node.type === 'menu') blocks.set(String(node.id), node);
    Object.values(node).forEach(collect);
  };
  ['render', 'play'].forEach(name => {
    const fn = CR[name];
    CR[name] = (root, state, ctx) => { collect(state); rules(); return fn(root, state, ctx); };
  });

  const panel = document.getElementById('ce-panel');
  if (!panel) return;
  const slider = (label, key, v) => `<div class="pf"><label>${label}<span class="rv">${v}</span></label><input type="range" data-p="${key}" data-num="1" min="-8" max="12" step="0.1" value="${v}"></div>`;
  new MutationObserver(() => {
    const lays = panel.querySelector('.ce-lays'), sel = document.querySelector('.cv-sel[data-id]');
    const b = sel && blocks.get(sel.dataset.id);
    if (!lays || !b || b.layout === 'hotice' || panel.querySelector('#card-gap')) return;
    const box = document.createElement('div');
    box.id = 'card-gap';
    box.innerHTML = slider('ระยะห่างการ์ด ซ้าย-ขวา', 'cardGapX', b.cardGapX || 0)
      + slider('ระยะห่างการ์ด บน-ล่าง', 'cardGapY', b.cardGapY || 0);
    lays.after(box);
  }).observe(panel, { childList: true });
})();

/* จัดระเบียบแท็บ "ตั้งค่า": เนื้อหาอยู่บน เครื่องมือแต่งรวมเป็นหมวดหมู่ด้านล่าง */
(function () {
  const panel = document.getElementById('ce-panel');
  if (!panel) return;
  const icon = (d) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:8px"><path d="${d}"/></svg>`;
  const GROUPS = [
    ['size', icon('M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6') + 'ขนาด', /^(?!title).*size|^(ns|ps|is|thS|hdS|zoom|scale|pscale)$|Scale$/i],
    ['space', icon('M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4') + 'ระยะห่างและตำแหน่ง', /gap|^(gs|pad|offX|offY|colS|imgY|valign|align|cols|spread)$/i],
    ['frame', icon('M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4') + 'พื้นหลังและกรอบ', /^(pbg|pbgOp|pradius|pblur|hbg|hbg2|hbgOp|hbgR|hbd|imgR|img3d|boxBlur|opacity|radius|fit|cellBg|bgStyle|cell)$/i],
    ['text', icon('M5 7V5h14v2M12 5v14M9 19h6') + 'สีและตัวหนังสือ', /color|font|weight|caps|^title(Size|Align)$/i],
    ['more', icon('M4 7h16M4 12h16M4 17h16') + 'อื่นๆ', /./]
  ];
  // ช่องกรอกเนื้อหาให้อยู่ด้านบนเหมือนเดิม
  const CONTENT = /^(text|title|sub|subtitle|rows|name|desc|price|cal|badge|lang|pid|src|url|video|headline|label|items|foot|layout)$/i;
  const opened = new Set();
  const organize = () => {
    if (!panel.querySelector('.ce-sethead') || panel.querySelector('[data-grp]')) return;
    panel.querySelectorAll('details.ce-sec').forEach(d => {
      const sum = d.querySelector('summary');
      if (sum && sum.textContent.startsWith('แต่งตาราง')) d.dataset.sec = 'hot';
      if (sum && sum.textContent.startsWith('ฟอนต์')) d.dataset.sec = 'hot';
    });
    const merge = [...panel.querySelectorAll('[data-sec="mtune"],[data-sec="mpanel"],[data-sec="ptune"],[data-sec="hot"]')];
    panel.querySelectorAll('[data-p="cscale"]').forEach(i => i.closest('.pf').remove());
    const inOtherSection = (el) => { const d = el.closest('details'); return d && !merge.includes(d); };
    const seen = new Set(), bins = new Map();
    panel.querySelectorAll('.pf, .pf-row, .ce-sec-b > button').forEach(el => {
      if (inOtherSection(el)) return;
      if (el.querySelector('.ce-lays') || (!el.matches('.pf-row') && el.querySelector('.pf'))) return;                  // กล่องครอบ (เช่น รูปแบบเมนู) อยู่ที่เดิม
      if (!el.matches('.pf-row') && el.closest('.pf-row')) return;   // ย้ายทั้งแถวพร้อมกัน
      const input = el.querySelector('[data-p]');
      const file = el.querySelector('input[type=file]');
      const inMerged = el.closest('details');
      let key = input ? input.dataset.p : '';
      if (!key && !inMerged) return;                                 // ตัวเลือกเมนู/รูป อยู่ที่เดิม
      if (key && !inMerged && (CONTENT.test(key) || input.matches('textarea,input[type=text]'))) return;
      if (key) {
        const uid = key + '|' + (input.dataset.scope || '');
        if (seen.has(uid)) { el.remove(); return; }                  // ตัดตัวที่ซ้ำกัน
        seen.add(uid);
      }
      const group = !key ? 'frame' : GROUPS.find(g => g[2].test(key))[0];
      if (!bins.has(group)) bins.set(group, []);
      bins.get(group).push(el);
      if (file) el.dataset.file = '1';
    });
    // ไอคอนให้หมวดเดิมด้านล่าง
    panel.querySelectorAll('details.ce-sec:not([data-grp]) > summary').forEach(sum => {
      if (merge.includes(sum.parentElement) || sum.querySelector('svg')) return;
      const t = sum.textContent.trim();
      const found = [['ตำแหน่ง', 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3'], ['เงา', 'M4 4h12v12H4zM8 20h12V8'], ['แสง', 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2'], ['ลูกเล่น', 'M7 5l12 7-12 7z']].find(([k]) => t.startsWith(k));
      sum.innerHTML = `<span>${icon(found ? found[1] : 'M12 5v14M5 12h14')}</span>`;
      sum.firstChild.append(t);
    });
    if (!bins.size) return;
    const anchor = [...panel.children].find(c => c.matches('details.ce-sec') && !merge.includes(c) && c.textContent.trim().startsWith('ตำแหน่ง')) || null;
    GROUPS.forEach(([id, label]) => {
      if (!bins.has(id)) return;
      const d = document.createElement('details');
      d.className = 'ce-sec'; d.dataset.grp = id; d.dataset.sec = 'grp-' + id; d.open = opened.has(id);
      d.innerHTML = `<summary><span>${label}</span></summary><div class="ce-sec-b"></div>`;
      d.lastElementChild.append(...bins.get(id));
      d.addEventListener('toggle', () => { d.open ? opened.add(id) : opened.delete(id); });
      panel.insertBefore(d, anchor);
    });
    // กล่องที่ว่างแล้วซ่อนไว้ (ไม่ลบ เพื่อไม่ให้ถูกสร้างซ้ำ)
    merge.concat([...panel.querySelectorAll('#card-gap,#box-tune')]).forEach(el => { el.style.display = 'none'; });
  };
  new MutationObserver(() => setTimeout(organize, 0)).observe(panel, { childList: true });
})();

/* ตัด "ซูมเนื้อหาทั้งหมด": คืนค่าที่เคยเลื่อนไว้ให้เป็นปกติ */
(function () {
  const CR = window.CanvasRender;
  if (!CR) return;
  const reset = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.type && node.cscale != null) delete node.cscale;
    Object.values(node).forEach(reset);
  };
  ['render', 'play'].forEach(k => {
    const fn = CR[k];
    CR[k] = (root, state, ctx) => { reset(state); return fn(root, state, ctx); };
  });
})();
