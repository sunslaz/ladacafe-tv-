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
    const items = [['[data-add="image"]', '🖼', 'รูป', 'เพิ่มรูปภาพ'], ['[data-add="badge"]', '🏷', 'ป้าย', 'ป้ายข้อความ'], ['[data-openlib]', '★', 'สติกเกอร์', 'เปิดคลังสติกเกอร์']].map(([sel, ic, name, desc]) => {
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
