/* เกมธีมงานแต่ง: วงล้อจับรางวัล · จิ๊กซอว์บ่าวสาว · แข่งต่อเค้กแต่งงาน (วาดด้วย SVG/canvas เองทั้งหมด) */
(function () {
  'use strict';
  const { el, rand, clamp, shuffle } = A;
  const TIME = (def) => ({ key: 'time', label: 'เวลา (วินาที)', opts: [[20, '20'], [30, '30'], [45, '45']], def: def || 30 });
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs, ...kids) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    kids.flat().forEach((c) => { if (c) e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  };


  // ---------- คลังรูปของงาน (อัปโหลดทีละหลายรูป สุ่มใช้ทีละรูป) ----------
  const libLoad = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('img')); im.src = src; });
  const libToCanvas = (im) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c; };
  const libRead = (file) => new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, 800 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(im, 0, 0, c.width, c.height);
      res(c.toDataURL('image/jpeg', 0.78));
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); };
    im.src = url;
  });

  /* ====================================================================
     1) วงล้อจับรางวัล — วงล้อสองชั้น หมุนสวนทางกัน
        ปัด/แตะเพื่อหมุน แตะอีกครั้งเพื่อเบรก คะแนน = ช่องวงนอก × ตัวคูณวงใน
     ==================================================================== */
  const OUT = [50, 10, 100, 20, 0, 30, 20, 200];
  const OUT_COL = ['#E5402A', '#FFF3DA', '#F6C44B', '#FFF3DA', '#3B7DD8', '#FFF3DA', '#1E8A78', '#F5A3B5'];
  const IN = [1, 2, 1, 3, 0, 2];
  const IN_COL = ['#FFF3DA', '#F6C44B', '#FFF3DA', '#E5402A', '#1A1410', '#F5A3B5'];
  const DEF_PRIZE = ['ขนมหวาน', 'พวงกุญแจ', 'ช็อกโกแลต', 'สติกเกอร์', 'เสียดาย', 'ตุ๊กตา', 'ขนมหวาน', 'ของขวัญใหญ่'];
  const polar = (r, a) => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r];
  const arcPath = (r0, r1, a0, a1) => {
    const p = (r, a) => polar(r, a).map((v) => v.toFixed(2)).join(' ');
    return 'M' + p(r1, a0) + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + p(r1, a1) + 'L' + p(r0, a1) + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + p(r0, a0) + 'Z';
  };
  function ring(r0, r1, vals, cols, fontSize, label) {
    const n = vals.length, th = 360 / n, g = sv('g', {});
    vals.forEach((v, i) => {
      const a0 = i * th - th / 2, a1 = i * th + th / 2;
      g.append(sv('path', { d: arcPath(r0, r1, a0, a1), fill: cols[i], stroke: '#1A1410', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
      const dark = ['#1A1410', '#3B7DD8', '#E5402A', '#1E8A78'].includes(cols[i]);
      const [tx, ty] = polar((r0 + r1) / 2, i * th);
      g.append(sv('text', {
        x: tx, y: ty, transform: 'rotate(' + i * th + ' ' + tx + ' ' + ty + ')', 'text-anchor': 'middle', 'dominant-baseline': 'central',
        'font-size': fontSize, 'font-weight': 800, 'font-family': 'Georgia,serif', fill: dark ? '#FFF3DA' : '#1A1410',
      }, label ? label(v) : String(v)));
    });
    return g;
  }

  A.register({
    id: 'wheel', title: 'วงล้อจับรางวัล', tag: 'DOUBLE WHEEL', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--mustard)', on: 'var(--ink)',
    desc: 'วงล้อสองชั้นหมุนสวนทางกัน ปัดให้หมุน แล้วเบรกให้ตรงช่องใหญ่ๆ',
    how: 'ปัดหรือแตะที่วงล้อเพื่อหมุน ระหว่างหมุนแตะอีกครั้งเพื่อเบรก ช่องที่ตรงเข็มด้านบนคือคะแนน วงนอกคือแต้ม วงในคือตัวคูณ หมุนได้ไม่จำกัดครั้งภายในเวลา',
    settings: [
      TIME(30),
      { key: 'rings', label: 'จำนวนชั้น', opts: [[2, 'สองชั้น (คูณคะแนน)'], [1, 'ชั้นเดียว']], def: 2 },
      { key: 'spin', label: 'ความนานของการหมุน', opts: [[1.9, 'สั้น'], [1.3, 'กลาง'], [0.9, 'นาน']], def: 1.3 },
    ],
    extra(card) {
      const names = Object.assign([], DEF_PRIZE, A.store.get('wheel:names', []) || []);
      card.append(el('div', { class: 'label' }, 'ชื่อรางวัลของวงนอก 8 ช่อง (ผู้จัดงานตั้งเอง)'));
      const grid = el('div', { class: 'row', style: { gap: '6px' } });
      names.slice(0, 8).forEach((nm, i) => {
        const inp = el('input', { type: 'text', maxlength: '14', value: nm, 'data-prize': i, style: { width: '46%' }, 'aria-label': 'รางวัล ' + OUT[i] });
        inp.addEventListener('input', () => { names[i] = inp.value; A.store.set('wheel:names', names.slice(0, 8)); });
        grid.append(inp);
      });
      card.append(grid);
    },
    create(ctx) {
      const { host, S } = ctx;
      host.classList.add('plain');
      const names = Object.assign([], DEF_PRIZE, A.store.get('wheel:names', []) || []);
      const two = +S.rings === 2;
      let score = 0, spins = 0, state = 'idle', wo = 0, wi = 0, ao = 0, ai = 0, age = 0, braking = false, lastIdx = -1, down = null;
      const stage = el('div', { class: 'wh-stage' });
      const mk = (cls) => sv('svg', { viewBox: '-106 -106 212 212', class: 'wh-svg ' + (cls || '') });
      const svgBase = mk(), svgOut = mk('wh-rot'), svgIn = mk('wh-rot'), svgTop = mk();
      svgBase.append(sv('circle', { r: 105, fill: '#F6C44B', stroke: '#1A1410', 'stroke-width': 3 }));
      const lights = sv('g', { class: 'wh-lights' }), lights2 = sv('g', { class: 'wh-lights b' });
      for (let i = 0; i < 24; i++) { const [x, y] = polar(101, i * 15); (i % 2 ? lights : lights2).append(sv('circle', { cx: x, cy: y, r: 2.4, fill: i % 2 ? '#E5402A' : '#FFF3DA' })); }
      svgBase.append(lights, lights2, sv('circle', { r: 97, fill: 'none', stroke: '#1A1410', 'stroke-width': 3 }));
      const gOut = ring(two ? 62 : 30, 96, OUT, OUT_COL, 12.5, (v) => (v === 200 ? '200★' : String(v)));
      const gIn = two ? ring(27, 60, IN, IN_COL, 14, (v) => '×' + v) : null;
      svgOut.append(gOut);
      if (gIn) svgIn.append(gIn);
      svgTop.append(
        sv('circle', { r: two ? 25 : 28, fill: '#E5402A', stroke: '#1A1410', 'stroke-width': 3 }),
        sv('path', { d: 'M0 11C-18 -1 -12 -14 -5 -12C-2 -11 0 -8 0 -6C0 -8 2 -11 5 -12C12 -14 18 -1 0 11Z', fill: '#FFF3DA', stroke: '#1A1410', 'stroke-width': 2 }));
      const pin = sv('g', { class: 'wh-pin' }, sv('path', { d: 'M-9 -106L9 -106L0 -80Z', fill: '#E5402A', stroke: '#1A1410', 'stroke-width': 3, 'stroke-linejoin': 'round' }), sv('circle', { cx: 0, cy: -102, r: 3.4, fill: '#FFF3DA' }));
      svgTop.append(pin);
      stage.append(svgBase, svgOut, svgIn, svgTop);
      const info = el('div', { class: 'wh-info', id: 'wh-info' }, 'ปัดหรือแตะเพื่อหมุน');
      const last = el('div', { class: 'wh-last', id: 'wh-last' }, '—');
      host.append(el('div', { class: 'wh-wrap' }, last, stage, info));
      ctx.fit((w, h) => {
        const d = Math.max(150, Math.min(w * 0.96, h - 110));
        stage.style.width = stage.style.height = d + 'px';
      });
      const idxOf = (a, n) => ((Math.round(-a / (360 / n)) % n) + n) % n;
      const place = () => {
        svgOut.style.transform = 'rotate(' + ao.toFixed(2) + 'deg)';
        if (gIn) svgIn.style.transform = 'rotate(' + ai.toFixed(2) + 'deg)';
      };
      place();
      const spin = (power) => {
        if (state !== 'idle') return;
        state = 'spin'; braking = false; age = 0; spins++;
        wo = power; wi = -power * rand(0.55, 0.9);
        A.sfx('pop');
        info.textContent = 'แตะเพื่อเบรก!';
      };
      const settle = () => {
        state = 'idle'; wo = wi = 0;
        const io = idxOf(ao, OUT.length), ii = two ? idxOf(ai, IN.length) : 0;
        const val = OUT[io], mult = two ? IN[ii] : 1, pts = val * mult;
        // เลื่อนให้ตรงกลางช่อง (snap) อย่างนุ่มนวล
        const snapO = -io * (360 / OUT.length), snapI = two ? -ii * (360 / IN.length) : 0;
        const a0 = ao, b0 = ai, t0 = performance.now();
        const sn = (t) => {
          if (ctx.left < 0 || !host.isConnected) return;
          const k = Math.min(1, (t - t0) / 220), e = 1 - (1 - k) * (1 - k);
          ao = a0 + (snapO - (a0 % 360) - 360 * Math.round((snapO - (a0 % 360)) / 360)) * e;
          ai = b0 + (snapI - (b0 % 360) - 360 * Math.round((snapI - (b0 % 360)) / 360)) * e;
          place();
          if (k < 1) requestAnimationFrame(sn);
        };
        requestAnimationFrame(sn);
        score += pts;
        const r = stage.getBoundingClientRect(), hr = host.getBoundingClientRect(), cx = r.left - hr.left + r.width / 2, cy = r.top - hr.top + r.height * 0.18;
        const label = names[io] || '';
        if (pts > 0) {
          A.sfx(pts >= 200 ? 'win' : 'good');
          ctx.hud.set({ score });
          A.fx.pop(host, cx, cy, '+' + pts, pts >= 200 ? '#F5A3B5' : '#F6C44B');
          if (pts >= 200) { A.fx.confetti(host, 50); A.fx.shout(host, 'แจ็กพอต!', '#F5A3B5'); A.fx.shake(host, 7); }
          else if (pts >= 100) A.fx.shout(host, 'ว้าว!', '#F6C44B');
        } else {
          A.sfx('bad'); A.fx.shake(stage, 6); A.fx.float(host, cx, cy, 'ว้า… 0', '#E5402A', true);
        }
        last.textContent = (val + (two ? ' × ' + mult : '') + ' = ' + pts) + (pts > 0 && label ? ' · ' + label : '');
        last.animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
        info.textContent = 'ปัดหรือแตะเพื่อหมุนอีก';
        A._wheel.result = { val, mult, pts, io, ii };
        A._wheel.spins = spins;
      };
      ctx.drag(stage, {
        down(p) { down = { x: p.x, y: p.y, t: performance.now() }; },
        up(p) {
          if (!down) return;
          const d = Math.hypot(p.x - down.x, p.y - down.y), dt = Math.max(30, performance.now() - down.t);
          down = null;
          if (state === 'idle') spin(d < 14 ? rand(620, 980) : clamp(380 + (d / dt) * 700, 450, 1300));
          else if (state === 'spin' && age > 0.45) braking = true;
        },
      });
      A._wheel = { result: null, spins: 0, spin, get state() { return state; }, get score() { return score; }, names };
      ctx.loop((dt) => {
        dt *= A.timeScale;
        if (state !== 'spin') return;
        age += dt;
        const k = braking ? 6.5 : +S.spin;
        const f = Math.exp(-k * dt);
        wo *= f; wi *= f;
        ao += wo * dt; ai += wi * dt;
        place();
        const ix = idxOf(ao, OUT.length);
        if (ix !== lastIdx) { lastIdx = ix; if (wo > 90) { A.sfx('tick'); pin.animate([{ transform: 'rotate(-14deg)' }, { transform: 'none' }], { duration: 110 }); } }
        if (Math.abs(wo) < 14) settle();
      });
      ctx.timer(S.time, () => ctx.end(score));
    },
  });

  /* ====================================================================
     2) จิ๊กซอว์บ่าวสาว — ลากชิ้นส่วนไปวางให้ตรง ใช้รูปงานที่เลือกไว้ หรือฉากตัวอย่าง
     ==================================================================== */
  function edgePath(g, p0, p1, s) {
    if (!s) { g.lineTo(p1[0], p1[1]); return; }
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], nx = dy * s, ny = -dx * s;
    const P = (u, v) => [p0[0] + dx * u + nx * v, p0[1] + dy * u + ny * v];
    const c = (a, b, e) => g.bezierCurveTo(...P(...a), ...P(...b), ...P(...e));
    g.lineTo(...P(0.37, 0));
    c([0.37, 0.1], [0.27, 0.2], [0.5, 0.23]);
    c([0.73, 0.2], [0.63, 0.1], [0.63, 0]);
    g.lineTo(p1[0], p1[1]);
  }
  function piecePath(g, x, y, w, h, e) {
    g.beginPath();
    g.moveTo(x, y);
    edgePath(g, [x, y], [x + w, y], e.t);
    edgePath(g, [x + w, y], [x + w, y + h], e.r);
    edgePath(g, [x + w, y + h], [x, y + h], e.b);
    edgePath(g, [x, y + h], [x, y], e.l);
    g.closePath();
  }

  A.register({
    id: 'jigsaw', title: 'จิ๊กซอว์บ่าวสาว', tag: 'WEDDING PUZZLE', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--teal)', on: 'var(--cream)',
    desc: 'ลากชิ้นส่วนรูปแต่งงานมาต่อให้ครบก่อนหมดเวลา',
    how: 'ลากชิ้นส่วนไปวางบนกรอบให้ตรงตำแหน่ง ถ้าใกล้พอจะดูดเข้าที่เอง ชิ้นละ 10 คะแนน ต่อครบก่อนหมดเวลาได้โบนัสตามเวลาที่เหลือ รูปที่ใช้คือรูปเดียวกับเกมจับผิด',
    settings: [
      { key: 'pieces', label: 'จำนวนชิ้น', opts: [[6, '6 ชิ้น'], [9, '9 ชิ้น'], [12, '12 ชิ้น']], def: 6 },
      TIME(45),
      { key: 'ghost', label: 'ภาพจางบนกรอบ', opts: [[1, 'มีให้ดู'], [0, 'ไม่มี (ยาก)']], def: 1 },
    ],
    extra(card) {
      const lib = A.store.get('jg:photos', []) || [];
      const save = () => A.store.set('jg:photos', lib);
      const strip = el('div', { class: 'row', id: 'jg-strip', style: { gap: '6px' } });
      const info = el('div', { class: 'small', id: 'jg-info' });
      const draw = () => {
        strip.innerHTML = '';
        lib.forEach((p, i) => strip.append(el('img', { src: p, 'data-i': i, style: { width: '44px', height: '44px', objectFit: 'cover', borderRadius: '8px', border: '2px solid var(--ink)' } })));
        info.textContent = lib.length ? 'คลังรูปจิ๊กซอว์ ' + lib.length + '/20 รูป · แต่ละรอบสุ่มมา 1 รูป ไม่ซ้ำรูปเดิมติดกัน' : 'ยังไม่มีรูป ใช้ภาพตัวอย่างงานแต่ง (อัปโหลดทีละ 4–5 รูปหรือมากกว่าได้)';
      };
      const f = el('input', { type: 'file', accept: 'image/*', multiple: true, id: 'jg-files', style: { display: 'none' } });
      f.addEventListener('change', async () => {
        try { for (const file of [...f.files]) { if (lib.length >= 20) break; lib.push(await libRead(file)); } save(); draw(); } catch (e) { A.errors.push('jg: ' + e); }
        f.value = '';
      });
      card.append(el('div', { class: 'label' }, 'รูปสำหรับทำจิ๊กซอว์ (ระบบตัดเป็นชิ้นให้เอง)'), strip, info,
        el('div', { class: 'row' },
          el('button', { class: 'btn sm blush', type: 'button', id: 'jg-pick', onclick: () => f.click() }, 'อัปโหลดรูป (หลายรูปได้)'),
          el('button', { class: 'btn sm cream', type: 'button', onclick: () => { lib.length = 0; save(); draw(); } }, 'ล้างคลังรูป')), f);
      draw();
    },
    create(ctx) {
      const { host, S } = ctx;
      host.classList.add('plain');
      const grid = { 6: [3, 2], 9: [3, 3], 12: [4, 3] }[S.pieces] || [3, 2];
      const cols = grid[0], rows = grid[1], N = cols * rows;
      let placed = 0, over = false, W = 360, H = 560, base = null, geo = null;
      const board = el('div', { class: 'jg-board', id: 'jg-board' });
      host.append(board);
      const pieces = [];
      const vE = [], hE = [];
      for (let r = 0; r < rows; r++) { vE[r] = []; for (let c = 0; c <= cols; c++) vE[r][c] = Math.random() < 0.5 ? 1 : -1; }
      for (let r = 0; r <= rows; r++) { hE[r] = []; for (let c = 0; c < cols; c++) hE[r][c] = Math.random() < 0.5 ? 1 : -1; }
      const edges = (r, c) => ({
        t: r === 0 ? 0 : -hE[r][c], b: r === rows - 1 ? 0 : hE[r + 1][c],
        l: c === 0 ? 0 : -vE[r][c], r: c === cols - 1 ? 0 : vE[r][c + 1],
      });
      function layout() {
        const asp = base.width / base.height;
        const pad = 10;
        let bw = Math.min(W - pad * 2, (H * 0.5) * asp), bh = bw / asp;
        if (bh > H * 0.5) { bh = H * 0.5; bw = bh * asp; }
        const bx = (W - bw) / 2, by = 8;
        geo = { bw, bh, bx, by, cw: bw / cols, ch: bh / rows, m: Math.max(bw / cols, bh / rows) * 0.26 };
      }
      function build() {
        layout();
        const { bw, bh, bx, by, cw, ch, m } = geo;
        Object.assign(board.style, { left: bx + 'px', top: by + 'px', width: bw + 'px', height: bh + 'px' });
        board.innerHTML = '';
        // ภาพจางเป็นพื้นหลังกรอบ
        const gh = document.createElement('canvas');
        gh.width = Math.round(bw); gh.height = Math.round(bh);
        const gg = gh.getContext('2d');
        gg.globalAlpha = +S.ghost ? 0.26 : 0; gg.drawImage(base, 0, 0, gh.width, gh.height);
        gg.globalAlpha = 1; gg.strokeStyle = 'rgba(255,243,218,.55)'; gg.lineWidth = 1.5; gg.setLineDash([5, 5]);
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { piecePath(gg, c * cw, r * ch, cw, ch, edges(r, c)); gg.stroke(); }
        gh.style.cssText = 'width:100%;height:100%;display:block;pointer-events:none';
        board.append(gh);
        const doneKeys = new Set(pieces.filter((q) => q.done).map((q) => q.r + ',' + q.c));
        pieces.splice(0).forEach((p) => p.node.remove());
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const cv = document.createElement('canvas');
          const ps = Math.ceil(m * 2);
          cv.width = Math.ceil(cw + ps); cv.height = Math.ceil(ch + ps);
          const g = cv.getContext('2d');
          g.translate(m, m);
          piecePath(g, 0, 0, cw, ch, edges(r, c));
          g.save(); g.clip();
          g.drawImage(base, -c * cw, -r * ch, bw, bh);
          g.restore();
          piecePath(g, 0, 0, cw, ch, edges(r, c));
          g.lineWidth = 3; g.strokeStyle = 'rgba(26,20,16,.85)'; g.stroke();
          g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.55)'; g.translate(-1, -1); g.stroke();
          cv.className = 'jg-piece';
          cv.dataset.r = r; cv.dataset.c = c;
          cv.style.width = cv.width + 'px'; cv.style.height = cv.height + 'px';
          host.append(cv);
          const dn = doneKeys.has(r + ',' + c);
          if (dn) { cv.classList.add('done'); cv.style.zIndex = 1; }
          pieces.push({ node: cv, r, c, done: dn, x: 0, y: 0, tx: bx + c * cw - m, ty: by + r * ch - m });
        }
        scatter();
      }
      function scatter() {
        const { bh, by, cw, ch } = geo;
        const top = by + bh + 14, areaH = H - top - ch * 0.4, order = shuffle(pieces.filter((p) => !p.done));
        const per = 3, rowsN = Math.ceil(order.length / per);
        order.forEach((p, i) => {
          const row = Math.floor(i / per), col = i % per, inRow = Math.min(per, order.length - row * per);
          const x = 4 + (col + 0.5) * ((W - 8) / inRow) - p.node.width / 2 + rand(-5, 5);
          const lo = top, hi = H - p.node.height - 4;
          const y = rowsN > 1 ? lo + ((hi - lo) * row) / (rowsN - 1) : (lo + hi) / 2;
          setPos(p, clamp(x, 0, W - p.node.width), clamp(y + rand(-4, 4), lo - 6, hi));
        });
        pieces.filter((p) => p.done).forEach((p) => setPos(p, p.tx, p.ty));
      }
      function setPos(p, x, y) { p.x = x; p.y = y; p.node.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
      let z = 5;
      const grab = new Map();
      host.addEventListener('pointerdown', (e) => {
        if (over) return;
        const t = e.target.closest && e.target.closest('.jg-piece');
        if (!t) return;
        const p = pieces.find((q) => q.node === t);
        if (!p || p.done) return;
        // เช็คจุดที่แตะว่าอยู่บนรูปทรงชิ้นส่วนจริงๆ (ไม่ใช่พื้นที่โปร่งใส) ถ้าไม่ใช่ปล่อยให้ชิ้นล่างรับ
        e.preventDefault();
        try { host.setPointerCapture(e.pointerId); } catch (_) { /* ไม่เป็นไร */ }
        const hr = host.getBoundingClientRect();
        grab.set(e.pointerId, { p, ox: e.clientX - hr.left - p.x, oy: e.clientY - hr.top - p.y });
        p.node.style.zIndex = ++z; p.node.classList.add('lift');
      });
      host.addEventListener('pointermove', (e) => {
        const gr = grab.get(e.pointerId);
        if (!gr) return;
        const hr = host.getBoundingClientRect();
        setPos(gr.p, e.clientX - hr.left - gr.ox, e.clientY - hr.top - gr.oy);
      });
      const drop = (e) => {
        const gr = grab.get(e.pointerId);
        if (!gr) return;
        grab.delete(e.pointerId);
        const p = gr.p;
        p.node.classList.remove('lift');
        const thr = Math.min(geo.cw, geo.ch) * 0.55;
        if (Math.hypot(p.x - p.tx, p.y - p.ty) <= thr) lock(p);
        else { A.sfx('tick'); }
      };
      host.addEventListener('pointerup', drop);
      host.addEventListener('pointercancel', drop);
      function lock(p) {
        p.done = true; placed++;
        p.node.style.zIndex = 1;
        p.node.classList.add('done');
        p.node.animate([{ transform: 'translate(' + p.x + 'px,' + p.y + 'px) scale(1.06)' }, { transform: 'translate(' + p.tx + 'px,' + p.ty + 'px) scale(1)' }], { duration: 160, easing: 'ease-out' });
        setPos(p, p.tx, p.ty);
        A.sfx('good');
        ctx.hud.set({ score: placed * 10, extra: placed + '/' + N });
        A.fx.pop(host, p.tx + geo.m + geo.cw / 2, p.ty + geo.m + geo.ch / 2, '+10', '#F6C44B');
        A.fx.ring(host, p.tx + geo.m + geo.cw / 2, p.ty + geo.m + geo.ch / 2, '#FFFFFF', Math.min(geo.cw, geo.ch));
        if (placed === N) win();
      }
      function win() {
        over = true;
        const bonus = Math.ceil(ctx.left) * 2;
        ctx.hud.set({ score: N * 10 + bonus });
        A.sfx('win'); A.fx.confetti(host, 60);
        A.fx.shout(host, 'ครบแล้ว! +' + bonus, '#F6C44B');
        board.animate([{ boxShadow: '0 0 0 rgba(246,196,75,0)' }, { boxShadow: '0 0 40px rgba(246,196,75,.95)' }, { boxShadow: '0 0 0 rgba(246,196,75,0)' }], { duration: 900 });
        ctx.after(1300, () => ctx.end(N * 10 + bonus));
      }
      A._jig = { pieces, get base() { return base; }, get geo() { return geo; }, get placed() { return placed; }, N, solve() { pieces.forEach((p) => { if (!p.done) lock(p); }); } };
      ctx.hud.set({ score: 0, extra: '0/' + N });
      let first = true;
      const pickBase = async () => {
        const lib = A.store.get('jg:photos', []) || [];
        if (!lib.length) return A.spot.base(900);
        let i = Math.floor(Math.random() * lib.length);
        const last = A.store.get('jg:last', -1);
        if (lib.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (lib.length - 1))) % lib.length;
        A.store.set('jg:last', i);
        try { return libToCanvas(await libLoad(lib[i])); } catch (e) { return A.spot.base(900); }
      };
      pickBase().then((b) => {
        if (!host.isConnected) return;
        base = b;
        ctx.fit((w, h) => { W = w; H = h; if (first) { first = false; build(); } else if (!grab.size) build(); });
        ctx.timer(S.time, () => { if (!over) { over = true; ctx.end(placed * 10); } });
      });
    },
  });

  /* ====================================================================
     3) แข่งต่อเค้กแต่งงาน — แตะเพื่อปล่อยชั้นเค้ก ใครสูงกว่าโดยไม่ล้มชนะ
     ==================================================================== */
  const CAKE_COL = [['#F9C5D1', '#E58AA3'], ['#FFF0CF', '#F6C44B'], ['#D7EFE6', '#1E8A78'], ['#DCE8FA', '#3B7DD8'], ['#FFE2C9', '#E5402A'], ['#EADCF5', '#9B6FC7']];
  function cakeSvg(w, h, k, topper) {
    const [a, b] = CAKE_COL[k % CAKE_COL.length];
    const pearls = [];
    for (let x = 8; x < w - 4; x += 14) pearls.push('<circle cx="' + x + '" cy="' + (h * 0.72) + '" r="3.2" fill="#fff" stroke="#1A1410" stroke-width="1.2"/>');
    let drips = '';
    for (let x = 6; x < w - 8; x += 20) drips += 'M' + x + ' ' + h * 0.3 + 'q4 ' + h * 0.4 + ' 8 0';
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg" style="display:block;overflow:visible">' +
      '<rect x="1.5" y="1.5" width="' + (w - 3) + '" height="' + (h - 3) + '" rx="' + h * 0.28 + '" fill="' + a + '" stroke="#1A1410" stroke-width="3"/>' +
      '<path d="M3 ' + h * 0.3 + 'H' + (w - 3) + '" stroke="' + b + '" stroke-width="' + h * 0.3 + '" stroke-linecap="round" opacity=".9"/>' +
      '<path d="' + drips + '" fill="none" stroke="' + b + '" stroke-width="4" stroke-linecap="round"/>' + pearls.join('') +
      '<ellipse cx="' + w * 0.2 + '" cy="' + h * 0.16 + '" rx="' + w * 0.12 + '" ry="2.4" fill="#fff" opacity=".6"/>' +
      (topper ? '<path d="M' + w / 2 + ' ' + -2 + 'c-16 -10 -10 -24 0 -16c10 -8 16 6 0 16Z" fill="#E5402A" stroke="#1A1410" stroke-width="2.4" transform="translate(0,-6)"/>' : '') + '</svg>';
  }

  A.register({
    id: 'cake', title: 'ต่อเค้กแต่งงาน', tag: 'CAKE TOWER', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--blush)', on: 'var(--ink)',
    desc: 'แตะเพื่อปล่อยชั้นเค้กทีละชั้น ต่อให้สูงที่สุดโดยไม่ล้ม',
    how: 'ชั้นเค้กแกว่งไปมาด้านบน แตะเพื่อปล่อย วางให้ตรงชั้นล่างที่สุด ถ้าเอียงจนจุดสมดุลตกขอบเค้กจะล้มและจบเกมทันที คะแนนคือจำนวนชั้นที่ต่อได้ ตรงเป๊ะได้โบนัส กล้องเลื่อนตามเค้กให้เห็นชั้นบนสุดเสมอ',
    settings: [
      TIME(45),
      { key: 'speed', label: 'ความเร็วชั้นเค้ก', opts: [[0.8, 'ช้า'], [1.1, 'กลาง'], [1.5, 'เร็ว']], def: 0.8 },
      { key: 'tol', label: 'ความเข้มงวด', opts: [[1.15, 'ผ่อนปรน'], [1, 'ปกติ'], [0.8, 'เข้มงวด']], def: 1.15 },
    ],
    create(ctx) {
      const { host, S } = ctx;
      host.classList.add('plain');
      let W = 360, H = 560, over = false;
      const p = { layers: [], falling: false, mover: null, mx: 0, t: 0, perfect: 0, perfectRun: 0, speedBase: 0, shift: 0 };
      const zone = el('div', { class: 'abs ck-zone', style: { inset: 0 } });
      p.status = el('div', { class: 'ck-status' });
      p.cam = el('div', { class: 'ck-cam' });
      p.stack = el('div', { class: 'ck-stack' });
      p.plate = el('div', { class: 'ck-plate' }, el('div', { class: 'ck-plate-in' }));
      p.cam.append(p.plate, p.stack);
      zone.append(p.status, p.cam);
      host.append(zone);
      const dims = () => { p.w = Math.max(64, Math.min(W * 0.4, H * 0.28)); p.h = p.w * 0.34; p.step = p.h * 0.88; };
      const topY = () => p.layers.length * p.step;
      // กล้องเลื่อนลง (ไม่ซูมออก) ให้ชั้นบนสุดอยู่ที่ระดับเดิมเสมอ
      const camera = () => {
        const want = Math.max(0, topY() - H * 0.28);
        p.shift = want;
        p.cam.style.transform = 'translateY(' + want + 'px)';
      };
      const mkLayer = (L) => {
        const d = el('div', { class: 'ck-layer', html: cakeSvg(p.w, p.h, L.k, false) });
        d.style.left = (L.x - p.w / 2) + 'px'; d.style.bottom = (L.idx * p.step) + 'px';
        return d;
      };
      const gap = () => Math.max(p.h * 2.6, H * 0.34);
      const moverPos = () => { if (p.mover) p.mover.style.transform = 'translate(' + p.mx.toFixed(1) + 'px,' + -(topY() + gap()) + 'px)'; };
      const newMover = () => {
        if (p.mover) p.mover.remove();
        if (over) { p.mover = null; return; }
        p.mover = el('div', { class: 'ck-mover', html: cakeSvg(p.w, p.h, p.layers.length, false), style: { left: -p.w / 2 + 'px', bottom: '0px' } });
        p.cam.append(p.mover);
        p.mx = 0; p.t = Math.random() * 6;
        moverPos();
      };
      const build = () => {
        dims();
        p.stack.innerHTML = '';
        p.layers.forEach((L) => { L.node = mkLayer(L); p.stack.append(L.node); });
        camera(); newMover();
      };
      function stable(pp, tol) {
        const L = pp.layers;
        for (let k = 0; k < L.length - 1; k++) {
          let sum = 0;
          for (let j = k + 1; j < L.length; j++) sum += L[j].x;
          if (Math.abs(sum / (L.length - 1 - k) - L[k].x) > (pp.w / 2) * tol) return false;
        }
        return true;
      }
      const score = () => p.layers.length * 10 + p.perfect * 5;
      function drop(forcedX) {
        if (over || p.falling || !p.mover) return null;
        p.falling = true;
        const x = forcedX == null ? p.mx : forcedX, idx = p.layers.length;
        const L = { x, idx, k: idx };
        const off = Math.abs(x - (idx ? p.layers[idx - 1].x : 0)), tol = +S.tol;
        p.layers.push(L);
        const ok = stable(p, tol) && (idx === 0 ? Math.abs(x) < p.w * 0.6 : off < p.w * 0.92);
        const mv = p.mover; p.mover = null;
        const target = idx * p.step, start = topY() - p.step + gap(), dist = start - target, dur = Math.max(140, dist * 0.9);
        const tx = 'translate(' + p.mx.toFixed(1) + 'px,';
        mv.animate([{ transform: tx + -start + 'px)' }, { transform: tx + -target + 'px)' }], { duration: dur, easing: 'cubic-bezier(.5,0,1,.6)', fill: 'forwards' });
        ctx.after(dur, () => {
          mv.remove();
          L.node = mkLayer(L); p.stack.append(L.node);
          p.falling = false;
          const b = L.node.getBoundingClientRect(), hb = host.getBoundingClientRect(), pc = { x: b.left - hb.left + b.width / 2, y: b.top - hb.top + b.height / 2 };
          if (!ok) return collapse(L, pc);
          const perfect = off < p.w * 0.07 * tol;
          if (perfect) {
            p.perfect++; p.perfectRun++;
            A.fx.pop(host, pc.x, pc.y, 'เป๊ะ!', '#F6C44B');
            L.node.animate([{ filter: 'brightness(1.7)' }, { filter: 'none' }], { duration: 400 });
            p.status.textContent = p.perfectRun > 1 ? 'เป๊ะติดกัน ×' + p.perfectRun : 'เป๊ะ!';
            A.sfx('win');
          } else {
            p.perfectRun = 0; A.sfx('good');
            A.fx.pop(host, pc.x, pc.y, '+10', '#FFF3DA');
            p.status.textContent = off < p.w * 0.35 ? '' : 'เอียงแล้วนะ';
          }
          ctx.hud.set({ score: score(), extra: p.layers.length + ' ชั้น' });
          L.node.animate([{ transform: 'scale(1.12,.78)' }, { transform: 'scale(.96,1.06)', offset: 0.5 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
          if (p.layers.length % 5 === 0) {
            A.fx.shout(host, p.layers.length + ' ชั้นแล้ว!', '#F5A3B5');
            A.fx.burst(host, pc.x, pc.y, { n: 22, spread: 150, size: 11 });
            A.fx.ring(host, pc.x, pc.y, '#F6C44B', 120);
            A.sfx('combo', p.layers.length);
          }
          const wob = clamp(off / p.w, 0, 1) * 4 + 0.6;
          p.stack.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + wob + 'deg)' }, { transform: 'rotate(' + -wob * 0.7 + 'deg)' }, { transform: 'rotate(0)' }], { duration: 520, easing: 'ease-out' });
          p.speedBase = Math.min(0.8, p.layers.length * 0.035);
          camera(); newMover();
        });
        return { ok, off };
      }
      function collapse(L, pc) {
        over = true;
        p.layers.pop();
        A.sfx('bad');
        A.fx.shake(host, 10); A.fx.flash(host, '#E5402A');
        A.fx.burst(host, pc.x, pc.y, { n: 20, spread: 120, size: 11, colors: ['#FFF0CF', '#F5A3B5', '#E5402A', '#F6C44B'] });
        p.status.textContent = 'เค้กล้ม!';
        const nodes = Array.from(p.stack.children);
        nodes.forEach((nd, k) => nd.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + rand(-1, 1) * 90 + 'px,60px) rotate(' + rand(-90, 90) + 'deg)', opacity: 0 }], { duration: 800 + k * 40, easing: 'ease-in', fill: 'forwards', delay: (nodes.length - k) * 30 }));
        p.stack.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + (L.x >= 0 ? 8 : -8) + 'deg)' }], { duration: 400, fill: 'forwards' });
        ctx.hud.set({ score: score(), extra: p.layers.length + ' ชั้น' });
        ctx.after(1400, () => ctx.end(score()));
      }
      ctx.tap(zone, () => drop());
      ctx.fit((w, h) => { W = w; H = h; build(); });
      ctx.hud.set({ score: 0, extra: '0 ชั้น' });
      A._cake = { p, drop, get over() { return over; }, stable, align() { const prev = p.layers.length ? p.layers[p.layers.length - 1].x : 0; p.mx = prev; moverPos(); return p.mx; } };
      ctx.loop((dt) => {
        if (over || p.falling || !p.mover) return;
        p.t += dt * A.timeScale * (+S.speed + p.speedBase) * 2.4;
        p.mx = Math.sin(p.t) * Math.min(W / 2 - p.w / 2 - 6, p.w * 1.9);
        moverPos();
      });
      ctx.timer(S.time, () => { if (!over) { over = true; ctx.end(score()); } });
    },
  });
})();
