document.addEventListener('DOMContentLoaded', () => {
  if (!StoreDB.currentStoreId()) return;
  const esc = StoreDB.escapeHtml;
  const listEl = document.getElementById('video-list');
  const errEl = document.getElementById('vid-error');

  function ytId(url) {
    const m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }

  function render() {
    const videos = StoreDB.getVideos();
    document.getElementById('vid-count').textContent = videos.length;
    if (!videos.length) {
      listEl.innerHTML = '<div class="vid-empty">ยังไม่มีวิดีโอ เพิ่มวิดีโอแรกของร้านได้ด้านบน</div>';
      return;
    }
    listEl.innerHTML = videos.map(v => {
      const id = ytId(v.url || '');
      const thumb = id ? `style="background-image:url('https://img.youtube.com/vi/${id}/mqdefault.jpg')"` : '';
      const kind = v.legacy ? 'ไฟล์ในเครื่อง (assets/promo.mp4)' : (id ? 'YouTube' : 'ไฟล์วิดีโอ');
      return `
        <div class="vid-row">
          <div class="vid-thumb" ${thumb}>${id ? '' : '▶'}</div>
          <div class="vid-info">
            <div class="vid-title">${esc(v.title)}</div>
            <div class="vid-sub"><span class="vid-tag">${kind}</span>${esc(v.url || '')}</div>
          </div>
          <button class="ui-btn ui-btn-danger ui-btn-sm" data-del="${esc(v.id)}" type="button">ลบ</button>
        </div>`;
    }).join('');
  }

  document.getElementById('btn-add-video').addEventListener('click', () => {
    const title = document.getElementById('inp-vid-title').value.trim();
    const url = document.getElementById('inp-vid-url').value.trim();
    if (!title) { errEl.textContent = 'กรุณากรอกชื่อวิดีโอ'; return; }
    if (!/^https?:\/\//i.test(url)) { errEl.textContent = 'ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://'; return; }
    errEl.textContent = '';
    const videos = StoreDB.getVideos();
    videos.push({ id: 'v' + Date.now().toString(36), title, url, duration: '' });
    StoreDB.saveVideos(videos);
    document.getElementById('inp-vid-title').value = '';
    document.getElementById('inp-vid-url').value = '';
    render();
  });

  listEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del]');
    if (!btn) return;
    if (!confirm('ลบวิดีโอนี้ออกจากคลัง?')) return;
    StoreDB.saveVideos(StoreDB.getVideos().filter(v => v.id !== btn.getAttribute('data-del')));
    render();
  });

  render();
});