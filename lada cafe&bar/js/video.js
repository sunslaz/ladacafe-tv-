document.addEventListener('DOMContentLoaded', () => {
  if (!StoreDB.currentStoreId()) return;

  const $ = id => document.getElementById(id);
  const esc = StoreDB.escapeHtml;

  const MAX_FILE_BYTES = 300 * 1024 * 1024;

  const listEl = $('video-list');
  const errEl = $('vid-error');
  const titleInp = $('inp-vid-title');
  const urlInp = $('inp-vid-url');
  const fileInp = $('inp-vid-file');
  const dropEl = $('vid-drop');
  const pickedEl = $('vid-picked');
  const addBtn = $('btn-add-video');
  const savingEl = $('vid-saving');

  let activeTab = 'upload';
  let activeFilter = 'all';
  let picked = null;   // { file, duration, durationText, thumb, objectUrl }
  let busy = false;

  // ---------- helpers ----------

  function ytId(url) {
    const m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }

  function fmtSize(bytes) {
    if (!bytes) return '0 MB';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
    return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
  }

  function fmtDuration(sec) {
    if (!isFinite(sec) || sec <= 0) return '';
    const s = Math.round(sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
  }

  function kindOf(v) {
    if (v.source === 'local' || v.source === 'cloud' || (window.VideoBlob && VideoBlob.isLocalUrl(v.url))) return 'local';
    if (ytId(v.url || '')) return 'youtube';
    return 'link';
  }

  const kindLabel = { local: 'จากเครื่อง', youtube: 'YouTube', link: 'ลิงก์วิดีโอ' };

  function showError(msg) { errEl.textContent = msg || ''; }

  // อ่านความยาวและจับภาพหน้าปกจากไฟล์วิดีโอ
  function inspectVideo(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      video.playsInline = true;

      let done = false;
      const finish = (ok, data) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        video.removeAttribute('src');
        video.load();
        if (ok) resolve({ ...data, objectUrl: url });
        else { URL.revokeObjectURL(url); reject(new Error('unreadable')); }
      };

      const timer = setTimeout(() => finish(false), 15000);

      video.onerror = () => finish(false);

      video.onloadedmetadata = () => {
        const duration = video.duration;
        const t = isFinite(duration) && duration > 0 ? Math.min(1, duration * 0.1) : 0;
        video.onseeked = () => {
          let thumb = '';
          try {
            const w = 320;
            const h = Math.max(1, Math.round(w * (video.videoHeight || 9) / (video.videoWidth || 16)));
            const c = document.createElement('canvas');
            c.width = w; c.height = h;
            c.getContext('2d').drawImage(video, 0, 0, w, h);
            thumb = c.toDataURL('image/jpeg', 0.72);
          } catch (e) {}
          finish(true, { duration, thumb });
        };
        try { video.currentTime = t; } catch (e) { finish(true, { duration, thumb: '' }); }
      };

      video.src = url;
    });
  }

  // ---------- tabs ----------

  function setTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.vid-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    $('pane-upload').classList.toggle('active', tab === 'upload');
    $('pane-link').classList.toggle('active', tab === 'link');
    $('vid-hint').style.display = tab === 'upload' ? '' : 'none';
    showError('');
  }

  document.querySelectorAll('.vid-tab').forEach(b => {
    b.addEventListener('click', () => setTab(b.dataset.tab));
  });

  // ---------- เลือกไฟล์ ----------

  function clearPicked() {
    if (picked && picked.objectUrl) URL.revokeObjectURL(picked.objectUrl);
    picked = null;
    fileInp.value = '';
    pickedEl.classList.remove('show');
    dropEl.style.display = '';
  }

  async function handleFile(file) {
    showError('');
    if (!file) return;

    if (file.type && !file.type.startsWith('video/')) {
      showError('กรุณาเลือกไฟล์วิดีโอเท่านั้น');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      showError(`ไฟล์ใหญ่เกินไป (${fmtSize(file.size)}) กรุณาเลือกไฟล์ไม่เกิน 300 MB`);
      return;
    }

    if (navigator.storage && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate();
        if (est.quota && est.quota - (est.usage || 0) < file.size * 1.1) {
          showError('พื้นที่เก็บข้อมูลในเบราว์เซอร์ไม่พอ ลองลบวิดีโอเก่าหรือเลือกไฟล์ที่เล็กลง');
          return;
        }
      } catch (e) {}
    }

    dropEl.classList.add('loading');

    try {
      const info = await inspectVideo(file);
      if (picked && picked.objectUrl) URL.revokeObjectURL(picked.objectUrl);

      picked = {
        file,
        duration: info.duration,
        durationText: fmtDuration(info.duration),
        thumb: info.thumb,
        objectUrl: info.objectUrl
      };

      $('picked-thumb').style.backgroundImage = info.thumb ? `url('${info.thumb}')` : '';
      $('picked-name').textContent = file.name;
      $('picked-meta').textContent =
        [fmtSize(file.size), picked.durationText].filter(Boolean).join(' · ');

      pickedEl.classList.add('show');
      dropEl.style.display = 'none';

      if (!titleInp.value.trim()) {
        titleInp.value = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      }
    } catch (e) {
      showError('เบราว์เซอร์อ่านไฟล์นี้ไม่ได้ แนะนำให้ใช้ไฟล์ MP4 (H.264)');
      fileInp.value = '';
    } finally {
      dropEl.classList.remove('loading');
    }
  }

  fileInp.addEventListener('change', e => handleFile(e.target.files && e.target.files[0]));
  $('btn-picked-clear').addEventListener('click', clearPicked);

  ['dragenter', 'dragover'].forEach(ev =>
    dropEl.addEventListener(ev, e => { e.preventDefault(); dropEl.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(ev =>
    dropEl.addEventListener(ev, e => { e.preventDefault(); dropEl.classList.remove('drag'); }));
  dropEl.addEventListener('drop', e => {
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleFile(f);
  });

  // ---------- เพิ่มวิดีโอ ----------

  function setBusy(on) {
    busy = on;
    addBtn.disabled = on;
    savingEl.classList.toggle('show', on);
    if (!on) savingEl.textContent = 'กำลังบันทึกไฟล์...';
  }

  async function addVideo() {
    if (busy) return;

    const title = titleInp.value.trim();
    if (!title) { showError('กรุณากรอกชื่อวิดีโอ'); titleInp.focus(); return; }

    if (activeTab === 'link') {
      const url = urlInp.value.trim();
      if (!/^https?:\/\//i.test(url)) {
        showError('ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://');
        return;
      }

      showError('');
      const videos = StoreDB.getVideos();
      videos.push({ id: 'v' + Date.now().toString(36), title, url, duration: '' });
      StoreDB.saveVideos(videos);

      titleInp.value = '';
      urlInp.value = '';
      render();
      return;
    }

    if (!picked) { showError('กรุณาเลือกไฟล์วิดีโอก่อน'); return; }

    showError('');
    setBusy(true);

    const id = 'v' + Date.now().toString(36);

    try {
      const up = await VideoBlob.put(id, picked.file, (p) => {
        savingEl.textContent = 'กำลังอัปโหลด... ' + Math.round(p * 100) + '%';
      });

      try {
        const videos = StoreDB.getVideos();
        videos.push({
          id,
          title,
          url: up.url,
          source: 'cloud',
          blobId: up.path,
          mime: picked.file.type || 'video/mp4',
          size: picked.file.size,
          duration: picked.durationText,
          thumb: picked.thumb || ''
        });
        StoreDB.saveVideos(videos);
      } catch (e) {
        await VideoBlob.remove(up.path).catch(() => {});
        throw e;
      }

      titleInp.value = '';
      clearPicked();
      render();
    } catch (e) {
      console.error('Video save error:', e);
      showError('อัปโหลดวิดีโอไม่สำเร็จ ตรวจสอบอินเทอร์เน็ต หรือการตั้งค่า Firebase Storage แล้วลองใหม่');
    } finally {
      setBusy(false);
    }
  }

  addBtn.addEventListener('click', addVideo);

  // ---------- รายการวิดีโอ ----------

  function thumbStyle(v) {
    const id = ytId(v.url || '');
    if (v.thumb) return `style="background-image:url('${v.thumb}')"`;
    if (id) return `style="background-image:url('https://img.youtube.com/vi/${id}/mqdefault.jpg')"`;
    return '';
  }

  function render() {
    const all = StoreDB.getVideos();
    const localList = all.filter(v => kindOf(v) === 'local');
    const totalBytes = localList.reduce((sum, v) => sum + (Number(v.size) || 0), 0);

    $('stat-count').textContent = all.length;
    $('stat-local').textContent = localList.length;
    $('stat-size').textContent = fmtSize(totalBytes);
    $('vid-count').textContent = all.length;

    const videos = activeFilter === 'all' ? all : all.filter(v => kindOf(v) === activeFilter);

    if (!videos.length) {
      listEl.innerHTML = `<div class="vid-empty">${
        all.length ? 'ไม่มีวิดีโอในหมวดนี้' : 'ยังไม่มีวิดีโอ เพิ่มวิดีโอแรกของร้านได้ด้านบน'
      }</div>`;
      return;
    }

    listEl.innerHTML = videos.map(v => {
      const kind = kindOf(v);
      const hasThumb = !!(v.thumb || ytId(v.url || ''));
      const sub = kind === 'local'
        ? [v.size ? fmtSize(v.size) : '', v.duration || ''].filter(Boolean).join(' · ')
        : (v.legacy ? 'ไฟล์ในเครื่อง (assets/promo.mp4)' : (v.url || ''));

      return `
        <article class="vcard">
          <button type="button" class="vcard-thumb ${hasThumb ? '' : 'no-img'}" data-play="${esc(v.id)}" ${thumbStyle(v)} aria-label="เล่นตัวอย่าง">
            <span class="vcard-play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>
            ${v.duration && kind !== 'link' ? `<span class="vcard-dur">${esc(v.duration)}</span>` : ''}
          </button>
          <div class="vcard-body">
            <div class="vcard-title" title="${esc(v.title)}">${esc(v.title)}</div>
            <div class="vcard-meta">
              <span class="vid-tag kind-${kind}">${v.legacy ? 'ไฟล์ในโปรเจกต์' : kindLabel[kind]}</span>
              <span class="vcard-sub">${esc(sub)}</span>
            </div>
          </div>
          <div class="vcard-actions">
            <button class="ui-btn ui-btn-sm" data-play="${esc(v.id)}" type="button">ดูตัวอย่าง</button>
            <button class="ui-btn ui-btn-danger ui-btn-sm" data-del="${esc(v.id)}" type="button">ลบ</button>
          </div>
        </article>`;
    }).join('');
  }

  document.querySelectorAll('.vid-filter').forEach(b => {
    b.addEventListener('click', () => {
      activeFilter = b.dataset.f;
      document.querySelectorAll('.vid-filter').forEach(x => x.classList.toggle('active', x === b));
      render();
    });
  });

  listEl.addEventListener('click', async e => {
    const del = e.target.closest('[data-del]');
    if (del) {
      const id = del.getAttribute('data-del');
      const target = StoreDB.getVideos().find(v => v.id === id);
      if (!confirm(`ลบวิดีโอ "${target ? target.title : ''}" ออกจากคลัง?`)) return;

      if (target && kindOf(target) === 'local') {
        try { await VideoBlob.remove(target.blobId || id); } catch (err) {}
      }

      StoreDB.saveVideos(StoreDB.getVideos().filter(v => v.id !== id));
      render();
      return;
    }

    const play = e.target.closest('[data-play]');
    if (play) openPlayer(play.getAttribute('data-play'));
  });

  // ---------- ดูตัวอย่าง ----------

  const player = document.createElement('div');
  player.className = 'vid-player';
  player.innerHTML = `
    <div class="vid-player-box">
      <div class="vid-player-head"><strong id="vp-title"></strong><button type="button" id="vp-close" aria-label="ปิด">×</button></div>
      <div class="vid-player-stage" id="vp-stage"></div>
    </div>`;
  // ไว้นอก wrapper ของหน้าเว็บ เพื่อให้เต็มจอจริง
  document.documentElement.appendChild(player);

  function closePlayer() {
    player.classList.remove('open');
    $('vp-stage').innerHTML = '';
    document.body.style.overflow = '';
  }

  async function openPlayer(id) {
    const v = StoreDB.getVideos().find(x => x.id === id);
    if (!v) return;

    $('vp-title').textContent = v.title;
    const stage = $('vp-stage');
    stage.innerHTML = '<div class="vp-msg">กำลังโหลด...</div>';
    player.classList.add('open');
    document.body.style.overflow = 'hidden';

    const kind = kindOf(v);

    if (kind === 'youtube') {
      stage.innerHTML = `<iframe src="https://www.youtube.com/embed/${ytId(v.url)}?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
      return;
    }

    let src = v.url;

    if (kind === 'local' && v.source !== 'cloud') {
      try {
        src = await VideoBlob.url(v.blobId || id);
      } catch (e) { src = ''; }

      if (!src) {
        stage.innerHTML = '<div class="vp-msg">ไม่พบไฟล์วิดีโอนี้ในเบราว์เซอร์เครื่องนี้<br>(อาจอัปโหลดไว้จากเครื่องอื่น)</div>';
        return;
      }
    }

    stage.innerHTML = '';
    const video = document.createElement('video');
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.src = src;
    video.onerror = () => { stage.innerHTML = '<div class="vp-msg">เล่นวิดีโอนี้ไม่ได้</div>'; };
    stage.appendChild(video);
  }

  $('vp-close').addEventListener('click', closePlayer);
  player.addEventListener('click', e => { if (e.target === player) closePlayer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePlayer(); });

  setTab('upload');
  render();
});
