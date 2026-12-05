/* ฟีเจอร์สำหรับใช้งานจริงที่งาน: หน้าโหลด, หน้าจอพัก (สไลด์โชว์), รหัส PIN, ชื่องาน, ส่งออกอันดับเป็นรูป */
(function () {
  'use strict';
  const { el } = A;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LOGO = 'icons/logo.png';
  // โลโก้ในหน้า (หน้าแรก/หน้าจอพัก/รูปสรุปอันดับ) เปลี่ยนได้ — ไอคอนแอปและหน้าโหลดยังเป็นโลโก้ 33PHOTO
  A.logoSrc = () => A.store.get('event:logo', '') || LOGO;
  const eventName = () => String(A.store.get('event:name', '') || '').trim();

  // ---------- ข้อความแจ้งเตือนสั้นๆ ----------
  let toastEl = null, toastT = 0;
  A.toast = function (text) {
    if (!toastEl) { toastEl = el('div', { class: 'toast', role: 'status' }); document.body.append(toastEl); }
    toastEl.textContent = text;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 4500);
  };

  // ---------- หน้าโหลด (ใช้ตอนเปิดแอปและตอนประมวลผลรูป) ----------
  const splash = document.getElementById('splash');
  A.loader = {
    show(text) {
      if (!splash) return;
      const t = document.getElementById('sp-txt');
      if (t) t.textContent = text || 'กำลังโหลด';
      splash.classList.remove('hide');
    },
    hide() { if (splash) splash.classList.add('hide'); },
  };

  // ---------- ที่เก็บรูปหน้าจอพัก (IndexedDB, สำรองในหน่วยความจำ) ----------
  let mem = [], memId = 1, dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    try {
      const r = indexedDB.open('ta-event', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id', autoIncrement: true });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  }));
  const tx = (mode, fn) => db().then((d) => new Promise((res, rej) => {
    const t = d.transaction('photos', mode), st = t.objectStore('photos'), rq = fn(st);
    t.oncomplete = () => res(rq && rq.result);
    t.onerror = t.onabort = () => rej(t.error);
  }));
  const photos = {
    async list() { try { return (await tx('readonly', (s) => s.getAll())) || []; } catch (e) { return mem; } },
    async add(blob) { try { await tx('readwrite', (s) => s.add({ blob, ts: Date.now() })); } catch (e) { mem.push({ id: memId++, blob }); } },
    async del(id) { try { await tx('readwrite', (s) => s.delete(id)); } catch (e) { mem = mem.filter((p) => p.id !== id); } },
    async clear() { try { await tx('readwrite', (s) => s.clear()); } catch (e) { mem = []; } },
  };
  const MAXP = 60;
  // ย่อรูปให้ด้านยาวไม่เกิน 1920px เป็น JPEG (พื้นดำรองรับ PNG โปร่งใส)
  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const k = Math.min(1, 1920 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      const x = c.getContext('2d');
      x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      return await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
    } finally { URL.revokeObjectURL(url); }
  }

  // ---------- หน้าจอพัก ----------
  const cfg = () => Object.assign({ after: 120, every: 6 }, A.store.get('idle:cfg', {}));
  let ov = null, urls = [], tm = 0, lastAct = Date.now();
  const idle = (A.idle = { photos, cfg, get shown() { return !!ov; } });

  idle.show = async function () {
    if (ov) return;
    const list = await photos.list();
    if (ov) return;
    ov = el('div', { id: 'attract', role: 'button', 'aria-label': 'แตะเพื่อเริ่มเล่น' });
    const tap = el('div', { class: 'at-tap' }, 'แตะหน้าจอเพื่อเริ่มเล่น');
    if (!list.length) {
      const page = el('div', { class: 'at-page' }, el('i', { class: 'amb a1' }), el('i', { class: 'amb a2' }), el('i', { class: 'at-ring' }),
        el('img', { class: 'at-logo', src: A.logoSrc(), alt: '33PHOTO GAME', draggable: 'false' }));
      for (let i = 0; i < 16; i++) {
        const s = A.rand(2, 5);
        page.append(el('i', { class: 'pt', style: { left: A.rand(0, 100) + '%', width: s + 'px', height: s + 'px', background: 'var(--p' + ((i % 3) + 1) + ')', animationDuration: A.rand(14, 26) + 's', animationDelay: -A.rand(0, 20) + 's', '--sw': A.rand(-30, 30) + 'px' } }));
      }
      ov.append(page);
      if (eventName()) ov.append(el('div', { class: 'at-event' }, eventName()));
    } else {
      urls = list.map((p) => URL.createObjectURL(p.blob));
      const layers = [el('img', { class: 'at-s', alt: '' }), el('img', { class: 'at-s', alt: '' })];
      ov.append(layers[0], layers[1], el('div', { class: 'at-shade' }), el('img', { class: 'at-mini', src: A.logoSrc(), alt: '', draggable: 'false' }));
      if (eventName()) ov.append(el('div', { class: 'at-event' }, eventName()));
      let i = Math.floor(Math.random() * urls.length), k = 0;
      const ms = Math.max(3, cfg().every) * 1000;
      const next = async () => {
        if (!ov) return;
        const cur = layers[k % 2], prev = layers[(k + 1) % 2];
        cur.getAnimations().forEach((a) => a.cancel());
        cur.src = urls[i];
        try { await cur.decode(); } catch (e) { /* แสดงต่อไป */ }
        if (!ov) return;
        const r = cur.naturalWidth / (cur.naturalHeight || 1), sr = innerWidth / innerHeight;
        cur.classList.toggle('contain', Math.abs(Math.log(r / sr)) > 0.45);
        cur.style.zIndex = 2; prev.style.zIndex = 1;
        if (reduce()) { cur.style.opacity = 1; prev.style.opacity = 0; }
        else {
          cur.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, fill: 'forwards' });
          const dx = A.rand(-2.5, 2.5), dy = A.rand(-2, 2);
          cur.animate([{ transform: 'scale(1) translate(0,0)' }, { transform: 'scale(1.08) translate(' + dx + '%,' + dy + '%)' }], { duration: ms + 1400, fill: 'forwards', easing: 'linear' });
          prev.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1200, fill: 'forwards' });
        }
        k++; i = (i + 1) % urls.length;
        tm = setTimeout(next, ms);
      };
      next();
    }
    ov.append(tap);
    ov.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); idle.hide(true); }, { once: true });
    document.body.append(ov);
  };
  idle.hide = function (goHome) {
    clearTimeout(tm);
    if (ov) { ov.remove(); ov = null; }
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls = [];
    lastAct = Date.now();
    if (goHome) { A.sfx('good'); A.home(); }
  };
  const poke = () => { lastAct = Date.now(); };
  ['pointerdown', 'pointermove', 'keydown'].forEach((t) => addEventListener(t, poke, { capture: true, passive: true }));
  setInterval(() => {
    const after = cfg().after;
    if (!after || ov || navigator.webdriver || document.body.classList.contains('shareview')) return;
    if (document.body.classList.contains('playing')) { lastAct = Date.now(); return; }
    if (document.querySelector('.modal') || document.activeElement && document.activeElement.tagName === 'INPUT') { lastAct = Date.now(); return; }
    if (Date.now() - lastAct > after * 1000) idle.show();
  }, 1000);

  // ---------- PIN ----------
  function ask(title, check) {
    return new Promise((resolve) => {
      let code = '';
      const dots = el('div', { class: 'pin-dots' }, [0, 1, 2, 3].map(() => el('i')));
      const msg = el('div', { class: 'small' });
      const box = el('div', { class: 'mbox' }, el('div', { class: 'title' }, title), dots);
      const sync = () => dots.childNodes.forEach((d, i) => d.classList.toggle('f', i < code.length));
      const m = el('div', { class: 'modal', id: 'pin-modal' }, box);
      const done = (v) => { m.remove(); resolve(v); };
      const press = (d) => {
        if (code.length >= 4) return;
        code += d; sync(); A.sfx('tick');
        if (code.length === 4) {
          const r = check ? check(code) : true;
          if (r === true) setTimeout(() => done(code), 120);
          else { msg.textContent = r || 'รหัสไม่ถูกต้อง'; box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); A.sfx('bad'); setTimeout(() => { code = ''; sync(); }, 250); }
        }
      };
      const keys = el('div', { class: 'keys' },
        [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => el('button', { type: 'button', 'data-k': String(n), onclick: () => press(String(n)) }, String(n))),
        el('button', { type: 'button', 'data-k': 'x', onclick: () => done(null), style: { fontSize: '15px' } }, 'ยกเลิก'),
        el('button', { type: 'button', 'data-k': '0', onclick: () => press('0') }, '0'),
        el('button', { type: 'button', 'data-k': 'b', onclick: () => { code = code.slice(0, -1); sync(); } }, '⌫'));
      box.append(keys, msg);
      document.body.append(m);
    });
  }
  const pin = () => String(A.store.get('pin', '') || '');
  A.guard = async function (fn) {
    const p = pin();
    if (!p) return fn();
    const c = await ask('ใส่รหัส PIN เพื่อเข้าตั้งค่า', (x) => x === p || 'รหัสไม่ถูกต้อง');
    if (c != null) fn();
  };

  // ---------- ส่งออกอันดับเป็นรูป ----------
  const FONT = '"Noto Sans Thai","Sarabun",system-ui,sans-serif';
  function logoImg() { return new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = A.logoSrc(); }); }
  A.exportBoard = async function (gameId) {
    const cs = getComputedStyle(document.body), v = (k, d) => cs.getPropertyValue(k).trim() || d;
    const bg = v('--bg', '#08090D'), bg2 = v('--bg2', '#141720'), acc = v('--acc', '#FF1744'), acc2 = v('--acc2', '#00D9FF');
    const games = gameId ? [A.byId(gameId)] : A.games.filter((g) => !g.studio && A.board.list(g.id).length);
    if (!games.length) return null;
    const W = 1080, per = gameId ? 10 : 3, colW = gameId ? 920 : 480, cols = gameId ? 1 : 2;
    const blockH = (g) => 70 + Math.min(per, A.board.list(g.id).length) * 54 + 30;
    let body = 0; const hs = games.map(blockH);
    if (cols === 1) body = hs[0]; else for (let i = 0; i < hs.length; i += 2) body += Math.max(hs[i], hs[i + 1] || 0);
    const H = Math.max(1350, 520 + body + 120);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, bg); gr.addColorStop(1, bg2); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    [[0, 0, acc], [W, H, acc2]].forEach(([cx, cy, col]) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, 700); g.addColorStop(0, col + '55'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
    const lg = await logoImg();
    if (lg) { const k = Math.min(320 / lg.naturalWidth, 320 / lg.naturalHeight), lw = lg.naturalWidth * k, lh = lg.naturalHeight * k; x.drawImage(lg, W / 2 - lw / 2, 30 + (320 - lh) / 2, lw, lh); }
    x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '800 54px ' + FONT;
    x.fillText(eventName() || 'อันดับคะแนน', W / 2, 410);
    x.fillStyle = acc2; x.font = '600 28px ' + FONT;
    x.fillText(gameId ? games[0].title : 'สรุปอันดับทุกเกม', W / 2, 456);
    const block = (g, ox, oy, w) => {
      x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '800 32px ' + FONT; x.fillText(g.title, ox, oy + 36);
      x.fillStyle = acc; x.fillRect(ox, oy + 48, 56, 4);
      A.board.top(g.id, per).forEach((e, i) => {
        const y = oy + 92 + i * 54;
        x.fillStyle = i === 0 ? '#FFD36B' : '#9aa0ad'; x.font = '800 26px ' + FONT; x.fillText('#' + (i + 1), ox, y);
        x.fillStyle = '#fff'; x.font = '600 26px ' + FONT; x.fillText(String(e.name).slice(0, 16), ox + 70, y);
        x.textAlign = 'right'; x.fillStyle = i === 0 ? '#FFD36B' : '#fff'; x.font = '800 28px ' + FONT; x.fillText(String(e.score), ox + w, y); x.textAlign = 'left';
      });
    };
    let y = 520;
    if (cols === 1) block(games[0], (W - colW) / 2, y, colW);
    else for (let i = 0; i < games.length; i += 2) {
      block(games[i], 60, y, colW); if (games[i + 1]) block(games[i + 1], 540, y, colW);
      y += Math.max(hs[i], hs[i + 1] || 0);
    }
    x.textAlign = 'center'; x.fillStyle = '#6b7080'; x.font = '600 22px ' + FONT; x.fillText('33PHOTO GAME', W / 2, H - 40);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    A._lastExport = blob;
    const file = new File([blob], '33photo-scoreboard.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && !navigator.webdriver) { try { await navigator.share({ files: [file] }); return blob; } catch (e) { /* ดาวน์โหลดแทน */ } }
    const a = el('a', { href: URL.createObjectURL(blob), download: '33photo-scoreboard.png' });
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    return blob;
  };

  // ---------- การ์ดตั้งค่าเพิ่มเติม (ธีม / ชื่องาน / หน้าจอพัก / PIN) ----------
  const row = (label, node) => el('div', { class: 'row', style: { justifyContent: 'space-between', flexWrap: 'nowrap' } }, el('div', { class: 'body' }, label), node);
  const optRow = (opts, cur, set, idp) => {
    const r = el('div', { class: 'row' });
    opts.forEach(([val, label]) => {
      const b = el('button', { class: 'opt' + (val === cur ? ' on' : ''), type: 'button', 'data-v': String(val), id: idp ? idp + '-' + val : null }, label);
      b.addEventListener('click', () => { r.querySelectorAll('.opt').forEach((x) => x.classList.remove('on')); b.classList.add('on'); set(val); });
      r.append(b);
    });
    return r;
  };
  A.prefsExtras = function () {
    // ธีม
    const grid = el('div', { class: 'tp-grid' });
    Object.keys(A.theme.list).forEach((id) => {
      const t = A.theme.list[id];
      const b = el('button', { class: 'tp' + (A.theme.cur === id ? ' on' : ''), type: 'button', 'data-theme': id },
        el('div', { class: 'dots' }, t.sw.map((c) => el('i', { style: { background: c } }))), el('b', null, t.name), el('span', null, t.note));
      b.addEventListener('click', () => { A.theme.set(id, true); grid.querySelectorAll('.tp').forEach((x) => x.classList.toggle('on', x === b)); A.sfx('good'); });
      grid.append(b);
    });
    const themeCard = el('div', { class: 'card col', style: { gap: '12px' } }, el('div', { class: 'label' }, 'ธีมสี'), grid);

    // ชื่องาน
    const inp = el('input', { type: 'text', maxlength: '28', id: 'event-name', placeholder: 'เช่น งานแต่ง ต้น & ใบเตย', value: eventName() });
    inp.addEventListener('input', () => A.store.set('event:name', inp.value));
    // โลโก้
    const lgPrev = el('img', { class: 'lg-prev', id: 'logo-prev', alt: 'โลโก้ปัจจุบัน', src: A.logoSrc() });
    const lgFile = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', id: 'logo-file', style: { display: 'none' } });
    const lgMsg = el('div', { class: 'small', id: 'logo-msg' });
    const lgSync = () => { lgPrev.src = A.logoSrc(); lgMsg.textContent = A.store.get('event:logo', '') ? 'ใช้โลโก้ที่อัปโหลด' : 'ใช้โลโก้ 33PHOTO GAME (ค่าเริ่มต้น)'; };
    lgFile.addEventListener('change', async () => {
      const f = lgFile.files && lgFile.files[0];
      lgFile.value = '';
      if (!f) return;
      const url = URL.createObjectURL(f);
      try {
        const img = new Image(); img.src = url; await img.decode();
        const k = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        // PNG เก็บพื้นโปร่งใสได้ ถ้าไฟล์ใหญ่เกินใช้ WebP แทน
        let data = c.toDataURL('image/png');
        if (data.length > 450000) data = c.toDataURL('image/webp', 0.9);
        if (A.store.set('event:logo', data)) lgSync();
      } catch (e) { lgMsg.textContent = 'เปิดรูปนี้ไม่ได้ ลองไฟล์ PNG หรือ JPG อื่น'; }
      finally { URL.revokeObjectURL(url); }
    });
    lgSync();
    const eventCard = el('div', { class: 'card col', style: { gap: '12px' } },
      el('div', { class: 'label' }, 'ชื่องานและโลโก้'), inp,
      el('div', { class: 'small' }, 'ชื่องานและโลโก้แสดงที่หน้าแรก หน้าจอพัก และรูปสรุปอันดับ (ไอคอนแอปยังเป็นโลโก้ 33PHOTO)'),
      el('div', { class: 'lg-row' }, lgPrev,
        el('div', { class: 'col', style: { gap: '8px', flex: 1 } },
          el('button', { class: 'btn sm', type: 'button', id: 'logo-up', onclick: () => lgFile.click() }, 'อัปโหลดโลโก้'),
          el('button', { class: 'btn sm cream', type: 'button', id: 'logo-reset', onclick: () => { A.store.del('event:logo'); lgSync(); } }, 'ใช้โลโก้ 33PHOTO'),
          lgMsg)),
      lgFile);

    // หน้าจอพัก
    const c0 = cfg();
    const save = (k, val) => A.store.set('idle:cfg', Object.assign(cfg(), { [k]: val }));
    const grid2 = el('div', { class: 'th-grid' });
    const count = el('div', { class: 'small', id: 'idle-count' });
    const file = el('input', { type: 'file', accept: 'image/png,image/jpeg', multiple: true, id: 'idle-file', style: { display: 'none' } });
    let thumbs = [];
    const draw = async () => {
      thumbs.forEach((u) => URL.revokeObjectURL(u)); thumbs = [];
      const list = await photos.list();
      grid2.innerHTML = '';
      list.forEach((p) => {
        const u = URL.createObjectURL(p.blob); thumbs.push(u);
        grid2.append(el('div', { class: 'th' }, el('img', { src: u, alt: '' }),
          el('button', { type: 'button', 'aria-label': 'ลบรูป', 'data-del': String(p.id), onclick: async () => { await photos.del(p.id); draw(); } }, '✕')));
      });
      count.textContent = list.length ? 'มี ' + list.length + ' รูป (สูงสุด ' + MAXP + ')' : 'ยังไม่มีรูป — จะแสดงหน้าโลโก้ 33PHOTO แทน';
    };
    file.addEventListener('change', async () => {
      const fs = [...file.files].filter((f) => /^image\/(png|jpeg)$/.test(f.type));
      file.value = '';
      if (!fs.length) return;
      const room = MAXP - (await photos.list()).length;
      A.loader.show('กำลังเตรียมรูป');
      try { for (const f of fs.slice(0, Math.max(0, room))) { const b = await shrink(f); if (b) await photos.add(b); } } catch (e) { A.errors.push('idle: ' + e); }
      A.loader.hide();
      draw();
    });
    draw();
    const idleCard = el('div', { class: 'card col', style: { gap: '14px' } }, el('div', { class: 'label' }, 'หน้าจอพัก / สไลด์โชว์'),
      el('div', { class: 'small' }, 'เมื่อไม่มีใครแตะ จะขึ้นสไลด์โชว์รูปของคุณ แตะหน้าจอเพื่อกลับไปเล่น'),
      el('div', { class: 'body' }, 'เริ่มหน้าจอพักหลังไม่มีการแตะ'),
      optRow([[0, 'ปิด'], [60, '1 นาที'], [120, '2 นาที'], [300, '5 นาที'], [600, '10 นาที']], c0.after, (x) => save('after', x), 'idle-after'),
      el('div', { class: 'body' }, 'เปลี่ยนรูปทุก'),
      optRow([[4, '4 วิ'], [6, '6 วิ'], [10, '10 วิ']], c0.every, (x) => save('every', x), 'idle-every'),
      el('div', { class: 'row' },
        el('button', { class: 'btn sm', type: 'button', id: 'idle-add', onclick: () => file.click() }, '+ เพิ่มรูป (PNG / JPG)'),
        el('button', { class: 'btn sm cream', type: 'button', id: 'idle-preview', onclick: () => idle.show() }, 'ดูตัวอย่าง'),
        A.confirmBtn('ล้างรูปทั้งหมด', 'แตะอีกครั้งเพื่อล้าง', 'cream', async () => { await photos.clear(); draw(); })),
      count, grid2, file);

    // PIN
    const pinState = el('div', { class: 'small', id: 'pin-state' });
    const pinBtns = el('div', { class: 'row' });
    const drawPin = () => {
      pinBtns.innerHTML = '';
      pinState.textContent = pin() ? 'ตั้งรหัสไว้แล้ว: ปุ่มตั้งค่า/เปิด-ปิดเกม/ล้างอันดับต้องใส่รหัส' : 'ยังไม่ได้ตั้งรหัส ทุกคนเข้าตั้งค่าได้';
      pinBtns.append(el('button', { class: 'btn sm', type: 'button', id: 'pin-set', onclick: async () => {
        const a = await ask('ตั้งรหัส PIN 4 หลัก'); if (a == null) return;
        const b = await ask('ยืนยันรหัสอีกครั้ง', (x) => x === a || 'ไม่ตรงกัน ลองใหม่'); if (b == null) return;
        A.store.set('pin', a); drawPin();
      } }, pin() ? 'เปลี่ยนรหัส' : 'ตั้งรหัส PIN'));
      if (pin()) pinBtns.append(el('button', { class: 'btn sm cream', type: 'button', id: 'pin-off', onclick: async () => {
        const c = await ask('ใส่รหัสเดิมเพื่อลบ', (x) => x === pin() || 'รหัสไม่ถูกต้อง'); if (c == null) return;
        A.store.del('pin'); drawPin();
      } }, 'ลบรหัส'));
    };
    drawPin();
    const pinCard = el('div', { class: 'card col', style: { gap: '10px' } }, el('div', { class: 'label' }, 'รหัส PIN กันแขกกดเข้าตั้งค่า'), pinState, pinBtns);
    return [themeCard, eventCard, idleCard, pinCard];
  };
})();
