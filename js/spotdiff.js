/* จับผิดภาพ คู่บ่าวสาว — เลือกรูปเองได้ ระบบแก้ภาพจริง (โคลนพื้นที่/ลงสี/ลบ/สติกเกอร์) */
(function () {
  'use strict';
  const { el, rand, pick } = A;

  const LEVEL = { easy: 1.45, normal: 1, hard: 0.7 };
  
  // ---------- ภาพตัวอย่าง: ฉากตัดเค้กแต่งงาน (วาดเองทั้งหมด) ----------
  // จุดต่างของภาพตัวอย่างคือ "เปลี่ยนสี" ของของในฉาก ไม่เพิ่ม/ลบของ
  const HOT = [
    { key: 'tie', x: 0.557, y: 0.497, alt: '#3B7DD8' }, { key: 'vest', x: 0.568, y: 0.6, alt: '#2F8F9D' },
    { key: 'crown', x: 0.4375, y: 0.28, alt: '#2563EB' }, { key: 'bouquet', x: 0.344, y: 0.605, alt: '#2563EB' },
    { key: 'band', x: 0.75, y: 0.81, alt: '#2563EB' }, { key: 'cakeFl', x: 0.823, y: 0.672, alt: '#1F7A4D' },
    { key: 'stand', x: 0.75, y: 0.88, alt: '#2563EB' }, { key: 'gift', x: 0.906, y: 0.8, alt: '#3B7DD8' },
    { key: 'balloon', x: 0.896, y: 0.47, alt: '#1E8A78' }, { key: 'flag', x: 0.594, y: 0.105, alt: '#6D28D9' },
    { key: 'sun', x: 0.875, y: 0.172, alt: '#6D4AFF' },
  ];
  function sampleCanvas(over) {
    const o = over || {};
    const K = (k, d) => o[k] || d;
    const c = document.createElement('canvas');
    c.width = 960; c.height = 640;
    const g = c.getContext('2d');
    const ell = (x, y, rx, ry, f, rot) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7); g.fill(); };
    const rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    const poly = (pts, f) => { g.fillStyle = f; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
    // ท้องฟ้า เนินเขา พื้นหญ้า
    const sky = g.createLinearGradient(0, 0, 0, 480); sky.addColorStop(0, '#9FD3E6'); sky.addColorStop(1, '#E4F3EC');
    g.fillStyle = sky; g.fillRect(0, 0, 960, 640);
    ell(840, 112, 52, 52, K('sun', '#F8D56B')); ell(840, 112, 66, 66, 'rgba(255,255,255,.28)');
    [[150, 96, 62, 20], [200, 84, 46, 24], [700, 74, 58, 18], [750, 64, 40, 20]].forEach(([x, y, rx, ry]) => ell(x, y, rx, ry, 'rgba(255,255,255,.9)'));
    ell(230, 470, 400, 170, '#5FA777'); ell(770, 480, 360, 150, '#82C08F');
    rr(150, 270, 560, 230, 120, '#3F8A5C');
    g.fillStyle = '#CDEBD2'; g.fillRect(0, 485, 960, 160);
    ell(480, 640, 700, 130, '#BFE4C7');
    // ธงราว
    g.strokeStyle = '#6B5A48'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(480, 100, 960, 30); g.stroke();
    const fl = ['#E5402A', '#F6C44B', '#FFF3DA', '#1E8A78', '#F5A3B5', '#3B7DD8'];
    for (let i = 0; i < 16; i++) {
      const x = 30 + i * 60, t = x / 960, y = 30 + 2 * 70 * t * (1 - t) * 1.0;
      poly([[x - 20, y], [x + 20, y], [x, y + 44]], i === 9 ? K('flag', '#F6C44B') : fl[i % fl.length]);
    }
    // หอแชมเปญ
    g.fillStyle = '#9AA0A6'; g.fillRect(203, 300, 10, 270); ell(208, 572, 46, 9, '#868C93');
    [[345, 30], [405, 58], [465, 88], [525, 118]].forEach(([y, hw]) => rr(208 - hw, y, hw * 2, 8, 4, '#8C9399'));
    const glass = (cx, by, bow) => {
      rr(cx - 2, by - 22, 4, 22, 1, '#CDD3D8'); ell(cx, by, 12, 3, '#CDD3D8');
      g.fillStyle = 'rgba(244,248,255,.92)'; g.beginPath(); g.moveTo(cx - 17, by - 66); g.lineTo(cx + 17, by - 66); g.quadraticCurveTo(cx + 15, by - 24, cx, by - 22); g.quadraticCurveTo(cx - 15, by - 24, cx - 17, by - 66); g.fill();
      g.fillStyle = '#F2DE8A'; g.beginPath(); g.moveTo(cx - 15, by - 48); g.lineTo(cx + 15, by - 48); g.quadraticCurveTo(cx + 13, by - 25, cx, by - 23); g.quadraticCurveTo(cx - 13, by - 25, cx - 15, by - 48); g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(cx - 11, by - 62, 3, 24);
      if (bow) { ell(cx - 8, by - 14, 9, 6, bow, -0.5); ell(cx + 8, by - 14, 9, 6, bow, 0.5); ell(cx, by - 14, 4, 4, bow); }
    };
    glass(208, 340, K('bowTop', '#E58AA3'));
    [182, 234].forEach((x) => glass(x, 398, K('bowMid', '#E58AA3')));
    [156, 208, 260].forEach((x) => glass(x, 458, '#E58AA3'));
    [130, 182, 234, 286].forEach((x) => glass(x, 518, '#E58AA3'));
    // ผ้าคลุมหน้าเจ้าสาว
    g.fillStyle = 'rgba(235,245,242,.85)'; g.beginPath(); g.moveTo(420, 190); g.quadraticCurveTo(290, 260, 300, 500); g.lineTo(540, 470); g.quadraticCurveTo(540, 260, 420, 190); g.fill();
    // เจ้าบ่าว
    poly([[472, 330], [596, 330], [616, 560], [462, 560]], '#2A2833');
    poly([[502, 330], [566, 330], [534, 470]], '#FFFDF6');
    poly([[516, 372], [552, 372], [534, 500], [520, 470]], K('vest', '#A64B63'));
    ell(534, 322, 34, 14, '#F2E9DA');
    ell(517, 330, 12, 8, K('tie', '#D96BA0'), -0.4); ell(551, 330, 12, 8, K('tie', '#D96BA0'), 0.4); ell(534, 331, 6, 6, K('tie', '#D96BA0'));
    g.strokeStyle = '#2A2833'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(590, 352); g.lineTo(648, 372); g.stroke();
    ell(652, 374, 11, 11, '#EBB98F');
    g.strokeStyle = '#D9DEE3'; g.lineWidth = 5; g.beginPath(); g.moveTo(658, 372); g.lineTo(700, 356); g.stroke();
    ell(534, 258, 52, 56, '#EBB98F'); ell(487, 262, 9, 14, '#E4AE84'); ell(581, 262, 9, 14, '#E4AE84');
    g.fillStyle = '#6B3A1D'; g.beginPath(); g.moveTo(480, 252); g.quadraticCurveTo(486, 190, 540, 196); g.quadraticCurveTo(592, 200, 588, 250); g.quadraticCurveTo(560, 222, 520, 226); g.quadraticCurveTo(494, 232, 480, 252); g.fill();
    ell(513, 262, 8, 12, '#1A1410'); ell(554, 262, 8, 12, '#1A1410'); ell(516, 257, 3, 3, '#fff'); ell(557, 257, 3, 3, '#fff');
    ell(500, 284, 9, 6, 'rgba(240,120,120,.55)'); ell(568, 284, 9, 6, 'rgba(240,120,120,.55)');
    g.strokeStyle = '#8A4A2A'; g.lineWidth = 3; g.beginPath(); g.arc(534, 282, 10, 0.15, Math.PI - 0.15); g.stroke();
    // เจ้าสาว: กระโปรง เอว แขน
    g.fillStyle = '#FFFDF4'; g.beginPath(); g.moveTo(392, 330); g.lineTo(452, 330); g.quadraticCurveTo(470, 420, 548, 548); g.quadraticCurveTo(420, 585, 292, 548); g.quadraticCurveTo(370, 420, 392, 330); g.fill();
    g.strokeStyle = '#EADFC8'; g.lineWidth = 3;
    [[422, 350, 372, 540], [422, 350, 420, 560], [422, 350, 470, 545], [410, 380, 330, 530]].forEach(([a, b, x, y]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + x) / 2 + 6, (b + y) / 2, x, y); g.stroke(); });
    for (let i = 0; i < 9; i++) ell(300 + i * 31, 548 + (i % 2) * 2, 18, 11, '#FFFDF4');
    rr(392, 292, 60, 52, 14, '#FFFFFF'); g.fillStyle = '#EDE3CF'; g.fillRect(392, 330, 60, 6);
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(446, 322); g.quadraticCurveTo(500, 352, 520, 382); g.stroke();
    ell(522, 386, 12, 11, '#F3CDA8');
    // เค้กสามชั้น + ฐานทอง
    ell(720, 558, 96, 15, K('stand', '#E9B24B')); rr(703, 546, 34, 34, 4, K('stand', '#E9B24B')); ell(720, 584, 44, 9, K('stand', '#E9B24B'));
    rr(640, 462, 160, 90, 14, '#FFF0CF'); rr(666, 396, 108, 70, 12, '#FFF0CF'); rr(692, 346, 56, 54, 10, '#FFF0CF');
    rr(640, 520, 160, 16, 4, K('band', '#E58AA3')); rr(666, 440, 108, 14, 4, K('band', '#E58AA3')); rr(692, 380, 56, 12, 3, K('band', '#E58AA3'));
    g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(640, 538, 160, 14);
    ell(706, 336, 5, 5, '#2A2833'); rr(702, 340, 8, 14, 2, '#2A2833'); ell(734, 336, 5, 5, '#F3CDA8'); poly([[730, 342], [738, 342], [742, 354], [726, 354]], '#fff');
    [[792, 440, 15], [778, 462, 12], [800, 470, 13], [770, 420, 11], [788, 492, 11]].forEach(([x, y, r], i) => {
      ell(x, y, r, r, K('cakeFl', '#F28FA8')); ell(x, y, r * 0.38, r * 0.38, '#FFF3DA');
      if (i % 2 === 0) ell(x + r, y - r * 0.4, 8, 5, '#3E9B4F', 0.6);
    });
    // กล่องของขวัญ + ลูกโป่ง
    rr(836, 486, 76, 76, 6, '#FFF1D6'); rr(866, 486, 16, 76, 2, K('gift', '#E5402A')); rr(836, 516, 76, 14, 2, K('gift', '#E5402A'));
    ell(858, 478, 16, 11, K('gift', '#E5402A'), -0.4); ell(890, 478, 16, 11, K('gift', '#E5402A'), 0.4); ell(874, 482, 7, 7, K('gift', '#E5402A'));
    g.strokeStyle = '#8B8B8B'; g.lineWidth = 2; g.beginPath(); g.moveTo(874, 480); g.quadraticCurveTo(868, 400, 860, 330); g.moveTo(874, 480); g.quadraticCurveTo(890, 380, 896, 300); g.stroke();
    ell(860, 300, 30, 36, K('balloon', '#F5A3B5')); ell(850, 288, 6, 10, 'rgba(255,255,255,.5)', 0.4); ell(898, 264, 28, 33, '#3B7DD8'); ell(889, 253, 6, 9, 'rgba(255,255,255,.45)', 0.4);
    // เจ้าสาว: หัว ผม มงกุฎดอกไม้ ช่อดอกไม้
    ell(420, 240, 60, 64, '#F3CDA8'); ell(363, 248, 9, 14, '#EDC49E'); ell(477, 248, 9, 14, '#EDC49E');
    g.fillStyle = '#8A4B2C'; g.beginPath(); g.moveTo(356, 250); g.quadraticCurveTo(352, 170, 420, 172); g.quadraticCurveTo(492, 172, 484, 250); g.quadraticCurveTo(470, 206, 420, 206); g.quadraticCurveTo(372, 206, 356, 250); g.fill();
    ell(420, 166, 30, 26, '#8A4B2C');
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + i * 0.13), x = 420 + Math.cos(a) * 56, y = 222 + Math.sin(a) * 52; ell(x, y, 11, 11, K('crown', '#F59BB5')); ell(x, y, 4, 4, '#FFF3DA'); }
    ell(395, 250, 11, 16, '#1A1410'); ell(445, 250, 11, 16, '#1A1410'); ell(399, 244, 4, 4, '#fff'); ell(449, 244, 4, 4, '#fff');
    ell(380, 278, 11, 7, 'rgba(240,110,120,.55)'); ell(462, 278, 11, 7, 'rgba(240,110,120,.55)');
    g.strokeStyle = '#B2543F'; g.lineWidth = 3; g.beginPath(); g.arc(420, 280, 11, 0.2, Math.PI - 0.2); g.stroke();
    [[330, 382, 18], [352, 396, 15], [314, 402, 14], [338, 414, 14], [358, 376, 13]].forEach(([x, y, r]) => { ell(x, y, r, r, K('bouquet', '#F6C44B')); ell(x, y, r * 0.36, r * 0.36, '#FFF3DA'); });
    ell(322, 428, 22, 8, '#3E9B4F', 0.5); ell(352, 430, 22, 8, '#3E9B4F', -0.5);
    g.strokeStyle = '#FFFDF4'; g.lineWidth = 14; g.beginPath(); g.moveTo(392, 340); g.quadraticCurveTo(358, 372, 344, 398); g.stroke();
    // หญ้า ดอกไม้ริมทาง
    [[60, 610], [330, 612], [600, 620], [920, 612]].forEach(([x, y]) => { poly([[x, y], [x + 8, y - 22], [x + 14, y]], '#4E9B6A'); poly([[x + 8, y], [x + 22, y - 26], [x + 26, y]], '#5FAF7A'); });
    [[112, 592], [128, 600], [120, 612]].forEach(([x, y], i) => { if (i === 0) { ell(x, y, 12, 12, K('flower', '#F5A3B5')); ell(x, y, 5, 5, '#FFF3DA'); } });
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

  // ---------- สร้างภาพที่ถูกแก้ (เปลี่ยนสีเท่านั้น ไม่เพิ่ม/ลบของ) ----------
  // สร้างแผ่นสีเปลี่ยน: strong = ทาสีทับครึ่งหนึ่ง ใช้กับบริเวณขาว/ดำ/เทาที่การเปลี่ยนแค่โทนสีมองไม่เห็น
  function tintTile(base, x, y, r, color, strong) {
    const s = Math.max(4, Math.round(r * 2)), t = document.createElement('canvas');
    t.width = t.height = s;
    const tg = t.getContext('2d');
    tg.drawImage(base, x - r, y - r, s, s, 0, 0, s, s);
    tg.globalCompositeOperation = 'color';
    tg.fillStyle = color; tg.fillRect(0, 0, s, s);
    if (strong) { tg.globalCompositeOperation = 'source-over'; tg.globalAlpha = 0.72; tg.fillRect(0, 0, s, s); tg.globalAlpha = 1; }
    tg.globalCompositeOperation = 'destination-in';
    const m = tg.createRadialGradient(s / 2, s / 2, s * 0.22, s / 2, s / 2, s / 2);
    m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    tg.fillStyle = m; tg.fillRect(0, 0, s, s);
    return t;
  }
  // ความต่างเฉลี่ย (0–765) ตรงกลางแผ่น เทียบกับภาพต้นฉบับ
  function tileDelta(base, t, x, y, r) {
    const s = t.width, k = Math.max(2, Math.round(s * 0.3)), o = Math.round(s / 2 - k / 2);
    const c = document.createElement('canvas'); c.width = c.height = k;
    const cg = c.getContext('2d');
    cg.drawImage(base, x - r + o, y - r + o, k, k, 0, 0, k, k);
    const a = cg.getImageData(0, 0, k, k).data;
    cg.clearRect(0, 0, k, k); cg.drawImage(base, x - r + o, y - r + o, k, k, 0, 0, k, k); cg.drawImage(t, o, o, k, k, 0, 0, k, k);
    const b = cg.getImageData(0, 0, k, k).data;
    let sum = 0;
    for (let i = 0; i < a.length; i += 4) sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    return sum / (a.length / 4);
  }
  const MIN_DELTA = 210; // ต้องต่างชัดจนเห็นได้ (เดิม 120 บางจุดสีใกล้ต้นฉบับเกินไป)
  // ลองทุกสี เลือกสีที่ต่างจากของเดิมมากที่สุด ถ้ายังต่างน้อยใช้แบบทาทับ
  function tintPatch(g, base, x, y, r, color, d) {
    const order = [color].concat(TINTS.filter((c) => c !== color));
    let best = null;
    for (const strong of [false, true]) {
      for (const c of order) {
        const t = tintTile(base, x, y, r, c, strong), v = tileDelta(base, t, x, y, r);
        if (!best || v > best.v) best = { t, v, c };
        if (v >= MIN_DELTA) break;
      }
      if (best.v >= MIN_DELTA) break;
    }
    if (d) { d.color = best.c; d.delta = Math.round(best.v); }
    g.drawImage(best.t, x - r, y - r);
  }
  function modify(base, diffs, r) {
    const keyed = diffs.filter((d) => d.key);
    if (keyed.length) { const over = {}; keyed.forEach((d) => { over[d.key] = d.alt; }); return sampleCanvas(over); }
    const c = document.createElement('canvas');
    c.width = base.width; c.height = base.height;
    const g = c.getContext('2d');
    g.drawImage(base, 0, 0);
    diffs.forEach((d) => tintPatch(g, base, d.x * c.width, d.y * c.height, r * 1.15, d.color, d));
    return c;
  }

  const TINTS = ['#E5402A', '#2563EB', '#1E8A78', '#F6C44B', '#7C3AED', '#111827'];
  function decorate(d, i) {
    return { x: d.x, y: d.y, kind: 'tint', color: TINTS[i % TINTS.length] };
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
  function sceneDiffs(count) {
    for (let t = 0; t < 400; t++) {
      const pool = A.shuffle(HOT), out = [];
      pool.forEach((h) => { if (out.length < count && out.every((q) => Math.hypot((q.x - h.x) * 960, (q.y - h.y) * 640) > 125)) out.push(h); });
      if (out.length === count) return out.map((h) => ({ x: h.x, y: h.y, kind: 'scene', key: h.key, alt: h.alt, color: h.alt }));
    }
    return A.shuffle(HOT).slice(0, count).map((h) => ({ x: h.x, y: h.y, kind: 'scene', key: h.key, alt: h.alt, color: h.alt }));
  }
  A.spot = { decorate, genDiffs, modify, scene: sampleCanvas };
  // ภาพหลักของงาน (รูปที่ผู้จัดเลือก หรือฉากตัวอย่าง) สำหรับจิ๊กซอว์
  A.spot.base = async (maxW) => {
    const src = getPhotoSrc();
    if (src) { try { return toCanvas(await loadImage(src), maxW || 900); } catch (e) { /* ใช้ฉากตัวอย่าง */ } }
    return sampleCanvas();
  };

  async function prepare(session, S) {
    if (session.ready) return;
    const src = getPhotoSrc();
    let base;
    if (src) {
      try { base = toCanvas(await loadImage(src), 1000); } catch (e) { base = sampleCanvas(); }
    } else base = sampleCanvas();
    const asp = base.width / base.height;
    const manual = (A.store.get('spot:diffs', []) || []).slice(0, S.count);
    const diffs = manual.length === S.count ? manual.map(decorate) : src ? genDiffs(S.count, asp) : sceneDiffs(S.count);
    const r = base.width * 0.045 * LEVEL[S.level];
    session.base = base; session.diffs = diffs; session.r = r; session.mod = modify(base, diffs, r);
    session.ready = true;
  }

  function copyCanvas(src) {
    const k = Math.min(1, 720 / src.width), c = document.createElement('canvas');
    c.width = Math.round(src.width * k); c.height = Math.round(src.height * k);
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    c.style.cssText = 'width:100%;height:100%;display:block;pointer-events:none';
    return c;
  }

  A.register({
    id: 'spotdiff', title: 'จับผิดภาพ คู่บ่าวสาว', tag: 'WEDDING EDITION', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--blush)', on: 'var(--ink)',
    desc: 'เลือกรูปคู่บ่าวสาวเอง แล้วหาจุดที่ต่างกันให้ครบก่อนหมดเวลา',
    how: 'ภาพซ้ายคือต้นฉบับ ภาพขวามีจุดที่ถูกแก้ แตะจุดที่ต่างบนภาพไหนก็ได้ แตะผิดโดนหัก 15 คะแนน ถ้าเจอครบก่อนหมดเวลาได้โบนัสเวลา',
    settings: [
      { key: 'count', label: 'จำนวนจุดต่าง', opts: [[5, '5'], [6, '6'], [7, '7']], def: 6 },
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
          const final = score() + (all ? Math.ceil(ctx.left) * 3 : 0);
          const missed = diffs.map((d, i) => i).filter((i) => !found.has(i));
          if (!missed.length) { ctx.end(final); return; }
          reveal(missed, final);
        };
        // เฉลย: วงกลมกะพริบตรงจุดที่ยังหาไม่เจอ แล้วกดดูคะแนน (หรือไปเองหลัง 20 วินาที)
        function reveal(missed, final) {
          host.getAnimations().forEach((a) => a.cancel());
          const rr = (hitR / cw) * 100;
          missed.forEach((i, k) => {
            const d = diffs[i];
            rings.forEach((layer) => layer.append(el('div', { class: 'sd-miss', style: { left: d.x * 100 + '%', top: d.y * 100 + '%', width: rr * 2 + '%', animationDelay: k * 0.12 + 's' } }, el('b', null, String(k + 1)))));
          });
          let gone = false;
          const go = () => { if (gone) return; gone = true; clearTimeout(t); ctx.end(final); };
          const bar = el('div', { class: 'sd-reveal', id: 'spot-reveal' },
            el('div', null, el('b', null, 'เฉลย'), el('span', null, 'ยังหาไม่เจอ ' + missed.length + ' จุด · ดูวงกลมสีแดง')),
            el('button', { class: 'btn sm', type: 'button', id: 'spot-next', onclick: go }, 'ดูคะแนน'));
          host.append(bar);
          A.sfx('bad');
          const t = setTimeout(go, A.revealMs != null ? A.revealMs : 20000);
        }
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
