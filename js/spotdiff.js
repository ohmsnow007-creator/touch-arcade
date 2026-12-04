/* จับผิดภาพ คู่บ่าวสาว — เลือกรูปเองได้ ระบบแก้ภาพจริง (โคลนพื้นที่/ลงสี/ลบ/สติกเกอร์) */
(function () {
  'use strict';
  const { el, rand, pick } = A;

  const LEVEL = { easy: 1.45, normal: 1, hard: 0.7 };
  const TINT = ['#E4472A', '#EBB02D', '#17776A', '#2F5DA8'];
  const GLYPH = ['♥', '★', '✦'];

  // ---------- ภาพตัวอย่าง (ใช้เมื่อยังไม่เลือกรูป) ----------
  function sampleCanvas() {
    const c = document.createElement('canvas');
    c.width = 960; c.height = 640;
    const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 640);
    sky.addColorStop(0, '#F7E7D3'); sky.addColorStop(1, '#F0B8BE');
    g.fillStyle = sky; g.fillRect(0, 0, 960, 640);
    g.fillStyle = '#9CC5A1'; g.beginPath(); g.ellipse(250, 650, 520, 190, 0, 0, 7); g.fill();
    g.fillStyle = '#6FAE86'; g.beginPath(); g.ellipse(760, 660, 480, 170, 0, 0, 7); g.fill();
    g.lineWidth = 16; g.strokeStyle = '#FBF6EA';
    g.beginPath(); g.moveTo(300, 560); g.lineTo(300, 260); g.arc(480, 260, 180, Math.PI, 0); g.lineTo(660, 560); g.stroke();
    const cols = ['#E4472A', '#EBB02D', '#FBF6EA', '#17776A', '#2F5DA8', '#F0B8BE'];
    for (let i = 0; i < 46; i++) {
      const t = i / 45, ang = Math.PI + t * Math.PI;
      const x = 480 + Math.cos(ang) * 180 + ((i * 37) % 17) - 8, y = 260 + Math.sin(ang) * 180 + ((i * 53) % 15) - 7;
      g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(x, y, 15 + (i % 4) * 3, 0, 7); g.fill();
    }
    [[300, 540], [660, 540], [300, 400], [660, 400]].forEach(([x, y], i) => { g.fillStyle = cols[i]; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); });
    // เจ้าสาว-เจ้าบ่าวแบบนามธรรม
    g.fillStyle = '#FBF6EA'; g.beginPath(); g.moveTo(420, 560); g.lineTo(450, 420); g.lineTo(480, 560); g.fill();
    g.fillStyle = '#1C1917'; g.fillRect(500, 420, 44, 140);
    g.fillStyle = '#F2D2B6'; g.beginPath(); g.arc(450, 395, 26, 0, 7); g.fill(); g.beginPath(); g.arc(522, 392, 26, 0, 7); g.fill();
    g.fillStyle = '#E4472A'; g.font = 'bold 54px serif'; g.fillText('♥', 458, 330);
    g.lineWidth = 9; g.strokeStyle = '#EBB02D';
    g.beginPath(); g.arc(150, 120, 34, 0, 7); g.stroke(); g.beginPath(); g.arc(196, 120, 34, 0, 7); g.stroke();
    for (let i = 0; i < 18; i++) {
      g.fillStyle = cols[i % cols.length];
      g.beginPath(); g.moveTo(60 + i * 50, 30); g.lineTo(85 + i * 50, 30); g.lineTo(72 + i * 50, 80); g.fill();
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = cols[(i * 7) % cols.length]; g.fillRect((i * 173) % 940, 100 + ((i * 97) % 200), 8, 8); }
    return c;
  }

  function loadImage(src) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => rej(new Error('image'));
      im.src = src;
    });
  }
  function toCanvas(img, maxW) {
    const k = Math.min(1, maxW / img.width);
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  }
  function getPhotoSrc() {
    return A.spotPhoto || A.store.get('spot:photo', null);
  }

  // ---------- สร้างภาพที่ถูกแก้ ----------
  function modify(base, diffs, r) {
    const c = document.createElement('canvas');
    c.width = base.width; c.height = base.height;
    const g = c.getContext('2d');
    g.drawImage(base, 0, 0);
    diffs.forEach((d, i) => {
      const x = d.x * c.width, y = d.y * c.height;
      g.save();
      if (d.kind === 'clone') {
        g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
        g.drawImage(base, d.sx * c.width - x, d.sy * c.height - y); // วางเนื้อภาพจากที่อื่นทับ
        // ไม่ตีกรอบรอบแพตช์ เพื่อไม่ให้เห็นรอยต่อง่ายเกินไป
      } else if (d.kind === 'tint') {
        g.globalAlpha = 0.5; g.fillStyle = d.color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      } else if (d.kind === 'erase') {
        const t = document.createElement('canvas'); t.width = t.height = 1;
        t.getContext('2d').drawImage(base, Math.max(0, x - r * 2.2), Math.max(0, y - r * 2.2), r * 4.4, r * 4.4, 0, 0, 1, 1);
        const px = t.getContext('2d').getImageData(0, 0, 1, 1).data;
        const grad = g.createRadialGradient(x, y, r * 0.5, x, y, r);
        grad.addColorStop(0, 'rgba(' + px[0] + ',' + px[1] + ',' + px[2] + ',1)');
        grad.addColorStop(1, 'rgba(' + px[0] + ',' + px[1] + ',' + px[2] + ',0.15)');
        g.fillStyle = grad; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      } else {
        g.fillStyle = d.color; g.font = 'bold ' + Math.round(r * 2) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(d.glyph, x, y);
      }
      g.restore();
    });
    return c;
  }

  function decorate(d, i) {
    return { x: d.x, y: d.y, kind: ['clone', 'tint', 'erase', 'glyph'][i % 4], sx: rand(0.12, 0.88), sy: rand(0.12, 0.88), color: i % 4 === 3 ? pick(TINT) : TINT[i % TINT.length], glyph: GLYPH[i % GLYPH.length] };
  }
  function genDiffs(count, asp) {
    const out = [];
    let guard = 0;
    while (out.length < count && guard++ < 1500) {
      const p = { x: rand(0.1, 0.9), y: rand(0.14, 0.86) };
      if (out.every((q) => Math.hypot(q.x - p.x, (q.y - p.y) / asp) > 0.17)) out.push(p);
    }
    while (out.length < count) out.push({ x: rand(0.1, 0.9), y: rand(0.14, 0.86) });
    return out.map(decorate);
  }
  A.spot = { decorate, genDiffs, modify };

  async function prepare(session, S) {
    if (session.ready) return;
    const src = getPhotoSrc();
    let base;
    if (src) {
      try { base = toCanvas(await loadImage(src), 1000); } catch (e) { base = sampleCanvas(); }
    } else base = sampleCanvas();
    const asp = base.width / base.height;
    const manual = (A.store.get('spot:diffs', []) || []).slice(0, S.count);
    const diffs = manual.length === S.count ? manual.map(decorate) : genDiffs(S.count, asp);
    const r = base.width * 0.045 * LEVEL[S.level];
    session.base = base; session.diffs = diffs; session.r = r; session.mod = modify(base, diffs, r);
    session.ready = true;
  }

  function copyCanvas(src) {
    const c = document.createElement('canvas');
    c.width = src.width; c.height = src.height;
    c.getContext('2d').drawImage(src, 0, 0);
    c.style.cssText = 'width:100%;height:100%;display:block;pointer-events:none';
    return c;
  }

  A.register({
    id: 'spotdiff', title: 'จับผิดภาพ คู่บ่าวสาว', tag: 'WEDDING EDITION', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--blush)', on: 'var(--ink)',
    desc: 'เลือกรูปคู่บ่าวสาวเอง แล้วหาจุดที่ต่างกันให้ครบก่อนหมดเวลา',
    how: 'ภาพซ้ายคือต้นฉบับ ภาพขวามีจุดที่ถูกแก้ แตะจุดที่ต่างบนภาพไหนก็ได้ แตะผิดโดนหัก 15 คะแนน ถ้าเจอครบก่อนหมดเวลาได้โบนัสเวลา',
    settings: [
      { key: 'count', label: 'จำนวนจุดต่าง', opts: [[3, '3'], [5, '5'], [7, '7'], [10, '10']], def: 5 },
      { key: 'time', label: 'เวลา (วินาที)', opts: [[20, '20'], [30, '30'], [45, '45']], def: 45 },
      { key: 'level', label: 'ความยาก (ขนาดจุดต่าง)', opts: [['easy', 'ง่าย (ใหญ่)'], ['normal', 'ปกติ'], ['hard', 'ยาก (เล็ก)']], def: 'normal' },
    ],
    // ส่วนตั้งค่าของผู้จัดงาน: รูป, ชื่อ, วางจุดต่างเอง
    extra(card, checkReady, S) {
      const cfg = Object.assign({ title: 'Wedding Day', couple: '' }, A.store.get('spot:cfg', {}));
      const save = () => A.store.set('spot:cfg', cfg);
      const thumb = el('div', { id: 'spot-thumb', style: { width: '110px', height: '80px', border: '2.5px solid var(--ink)', borderRadius: '10px', overflow: 'hidden', background: 'var(--deep)', flex: 'none' } });
      const drawThumb = () => {
        thumb.innerHTML = '';
        const src = getPhotoSrc();
        if (src) thumb.append(el('img', { src, style: { width: '100%', height: '100%', objectFit: 'cover' } }));
        else thumb.append(el('div', { class: 'small center', style: { height: '100%', textAlign: 'center' } }, 'ใช้ภาพตัวอย่าง'));
      };
      drawThumb();
      const file = el('input', { type: 'file', accept: 'image/*', id: 'spot-file', style: { display: 'none' } });
      file.addEventListener('change', async () => {
        const f = file.files && file.files[0];
        if (!f) return;
        try {
          const url = URL.createObjectURL(f);
          const im = await loadImage(url);
          const c = toCanvas(im, 1000);
          URL.revokeObjectURL(url);
          const data = c.toDataURL('image/jpeg', 0.82);
          A.spotPhoto = data;
          A.store.set('spot:photo', data);
          A.store.del('spot:diffs');
          drawThumb(); status();
        } catch (e) { A.errors.push('photo: ' + e); }
        file.value = '';
      });
      const manualStatus = el('div', { class: 'small', id: 'spot-status' });
      const status = () => {
        const n = (A.store.get('spot:diffs', []) || []).length;
        manualStatus.textContent = n === S.count ? 'จุดต่าง: วางเองครบ ' + S.count + ' จุด' : n ? 'จุดต่าง: วางแล้ว ' + n + '/' + S.count + ' (ยังไม่ครบ ระบบจะสุ่มแทน)' : 'จุดต่าง: ระบบสุ่ม';
      };
      status();
      card.addEventListener('click', () => setTimeout(status, 0));
      const text = (label, key, ph) => {
        const inp = el('input', { type: 'text', maxlength: '40', value: cfg[key] || '', placeholder: ph, id: 'spot-' + key });
        inp.addEventListener('input', () => { cfg[key] = inp.value; save(); });
        return el('div', { class: 'field' }, el('div', { class: 'label' }, label), inp);
      };
      card.append(
        el('div', { class: 'row', style: { flexWrap: 'nowrap' } }, thumb,
          el('div', { class: 'col', style: { gap: '8px' } },
            el('button', { class: 'btn sm blush', type: 'button', id: 'spot-pick', onclick: () => file.click() }, 'เลือกรูปจากเครื่อง'),
            el('button', { class: 'btn sm cream', type: 'button', onclick: () => { A.spotPhoto = null; A.store.del('spot:photo'); A.store.del('spot:diffs'); drawThumb(); status(); } }, 'ใช้ภาพตัวอย่าง'))),
        file,
        text('ชื่อคู่บ่าวสาว', 'couple', 'เช่น ต้น & ใบเตย'),
        text('ชื่องาน', 'title', 'Wedding Day'),
        manualStatus,
        el('div', { class: 'row' },
          el('button', { class: 'btn sm cream', type: 'button', id: 'spot-edit', onclick: () => editor() }, 'วางจุดต่างเอง'),
          el('button', { class: 'btn sm cream', type: 'button', onclick: () => { A.store.del('spot:diffs'); status(); } }, 'ล้างจุดที่วาง')));

      // ตัวแก้ไขจุดต่าง (เต็มจอ)
      async function editor() {
        const src = getPhotoSrc();
        const base = src ? toCanvas(await loadImage(src), 1000) : sampleCanvas();
        const asp = base.width / base.height;
        let pts = (A.store.get('spot:diffs', []) || []).slice(0, S.count);
        const ov = el('div', { class: 'fill', id: 'spot-editor', style: { background: 'var(--paper)', zIndex: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '14px' } });
        const msg = el('div', { class: 'body', style: { textAlign: 'center' } });
        const wrap = el('div', { style: { position: 'relative', border: '2.5px solid var(--ink)', borderRadius: '8px', overflow: 'hidden', touchAction: 'none' } });
        const cv = copyCanvas(base);
        wrap.append(cv);
        const marks = el('div', { style: { position: 'absolute', inset: 0, pointerEvents: 'none' } });
        wrap.append(marks);
        const fit = () => {
          const W = Math.min(ov.clientWidth - 28 || 340, (ov.clientHeight - 150 || 400) * asp);
          wrap.style.width = W + 'px'; wrap.style.height = W / asp + 'px';
        };
        const draw = () => {
          msg.textContent = 'แตะบนรูปเพื่อวางจุดต่าง (' + pts.length + '/' + S.count + ') · แตะจุดเดิมเพื่อลบ';
          marks.innerHTML = '';
          pts.forEach((d, i) => marks.append(el('div', { style: { position: 'absolute', left: d.x * 100 + '%', top: d.y * 100 + '%', width: '34px', height: '34px', margin: '-17px 0 0 -17px', borderRadius: '50%', background: 'var(--tomato)', color: 'var(--cream)', border: '2.5px solid var(--ink)', font: '800 16px var(--d)', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, i + 1)));
        };
        wrap.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const r = wrap.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          const near = pts.findIndex((d) => Math.hypot((d.x - x) * r.width, (d.y - y) * r.height) < 26);
          if (near >= 0) pts = pts.filter((_, i) => i !== near);
          else if (pts.length < S.count) pts = [...pts, { x, y }];
          draw();
        });
        ov.append(msg, wrap, el('div', { class: 'row' },
          el('button', { class: 'btn sm cream', type: 'button', onclick: () => { pts = []; draw(); } }, 'ล้างทั้งหมด'),
          el('button', { class: 'btn sm teal', type: 'button', id: 'spot-editor-done', onclick: () => { A.store.set('spot:diffs', pts); ov.remove(); status(); } }, 'เสร็จ')));
        document.getElementById('view').append(ov);
        fit(); draw();
      }
    },
    create(ctx) {
      const { host, S } = ctx;
      host.classList.add('plain');
      const cfg = Object.assign({ title: 'Wedding Day', couple: '' }, A.store.get('spot:cfg', {}));
      const loading = el('div', { class: 'fill center small' }, 'กำลังเตรียมภาพ…');
      host.append(loading);
      prepare(ctx.session, S).then(() => {
        if (!ctx.alive()) return;
        loading.remove();
        build();
      }).catch((e) => { A.errors.push('spot prepare: ' + e); loading.textContent = 'โหลดภาพไม่สำเร็จ'; });

      function build() {
        const ss = ctx.session, diffs = ss.diffs, cw = ss.base.width, ch = ss.base.height, asp = cw / ch;
        const found = new Set();
        let wrong = 0, done = false;
        const head = el('div', { class: 'abs none', style: { top: '4px', left: 0, right: 0, height: '48px', textAlign: 'center', overflow: 'hidden' } },
          el('div', { style: { font: '800 21px var(--d)' } }, cfg.couple || cfg.title),
          cfg.couple ? el('div', { class: 'label' }, cfg.title) : null);
        const boxes = el('div', { class: 'abs', style: { left: 0, right: 0, top: '54px', bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px' } });
        const mk = (canvas, id) => {
          const w = el('div', { id, style: { position: 'relative', border: '2.5px solid var(--ink)', borderRadius: '8px', overflow: 'hidden', background: 'var(--deep)', touchAction: 'none', flex: 'none' } }, canvas);
          return w;
        };
        const wA = mk(copyCanvas(ss.base), 'spot-a'), wB = mk(copyCanvas(ss.mod), 'spot-b');
        boxes.append(wA, wB);
        host.append(head, boxes);
        const rings = [el('div', { class: 'fill none' }), el('div', { class: 'fill none' })];
        wA.append(rings[0]); wB.append(rings[1]);
        let W = 300, H = 200;
        ctx.fit((w, h) => {
          const land = w >= h * 1.1, availH = h - 54 - 14;
          W = land ? Math.min((w - 48) / 2, availH * asp) : Math.min(w - 28, ((availH - 14) / 2) * asp);
          W = Math.max(80, Math.floor(W)); H = Math.floor(W / asp);
          boxes.style.flexDirection = land ? 'row' : 'column';
          [wA, wB].forEach((b) => { b.style.width = W + 'px'; b.style.height = H + 'px'; });
        });
        const score = () => Math.max(0, found.size * 100 - wrong * 15);
        const show = () => ctx.hud.set({ score: score(), extra: 'พบ ' + found.size + '/' + diffs.length });
        show();
        A._spot = { diffs, found, get wrong() { return wrong; }, cw, ch, wA, wB };
        const finish = (all) => {
          if (done) return;
          done = true;
          ctx.end(score() + (all ? Math.ceil(ctx.left) * 3 : 0));
        };
        const hitR = Math.max(ss.r * 1.7, cw * 0.035);
        const onTap = (wrap) => (e) => {
          if (done) return;
          const r = wrap.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
          const idx = diffs.findIndex((d, i) => !found.has(i) && Math.hypot((nx - d.x) * cw, (ny - d.y) * ch) <= hitR);
          if (idx >= 0) {
            found.add(idx); A.sfx('good');
            const d = diffs[idx], rr = (hitR / cw) * 100;
            [wA, wB].forEach((w) => { A.fx.burst(w, d.x * cw, d.y * ch, { n: 12, spread: hitR * 2.2, size: 9 }); A.fx.ring(w, d.x * cw, d.y * ch, '#F6C44B', hitR * 2); });
            A.fx.float(wrap, nx * cw, ny * ch - 10, '+100', '#F6C44B');
            rings.forEach((layer) => layer.append(el('div', { class: 'abs', 'data-ring': idx, style: { left: d.x * 100 + '%', top: d.y * 100 + '%', width: rr * 2 + '%', aspectRatio: '1', transform: 'translate(-50%,-50%)', borderRadius: '50%', border: '4px solid var(--teal)', background: 'rgba(23,119,106,.15)' } })));
            show();
            if (found.size === diffs.length) finish(true);
          } else {
            wrong++; A.sfx('bad'); show(); A.fx.shake(host, 6); A.fx.flash(wrap, '#E5402A');
            const x = el('div', { class: 'abs none', style: { left: nx * 100 + '%', top: ny * 100 + '%', transform: 'translate(-50%,-50%)', font: '800 30px var(--d)', color: 'var(--tomato)' } }, '✕');
            wrap.append(x); setTimeout(() => x.remove(), 350);
          }
        };
        ctx.tap(wA, onTap(wA)); ctx.tap(wB, onTap(wB));
        ctx.timer(S.time, () => finish(false));
      }
    },
  });
})();
