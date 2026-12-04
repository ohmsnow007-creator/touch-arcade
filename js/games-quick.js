/* เกมแตะ/ปาดเร็ว: ตีตัวตุ่น, แตะให้ตรงสี, ฟันผลไม้, ลากต่อจุด, ลากเข้าช่องสี */
(function () {
  'use strict';
  const { el, rand, randInt, pick } = A;
  const TIME = (def, list) => ({ key: 'time', label: 'เวลา (วินาที)', opts: list.map((v) => [v, String(v)]), def });

  // ---------------- ตีตัวตุ่น ----------------
  A.register({
    id: 'whack', title: 'ตีตัวตุ่น', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--tomato)', on: 'var(--cream)',
    desc: 'ตัวโผล่เร็วขึ้นเรื่อยๆ ระวังลูกระเบิด',
    how: 'แตะตัวที่โผล่ขึ้นมา สีแดง +1, สีเหลืองทอง +3, ลูกระเบิด −3 (ปิดระเบิดได้ในตั้งค่า)',
    settings: [
      TIME(30, [20, 30, 45]),
      { key: 'speed', label: 'ความเร็วตัวตุ่น', opts: [['slow', 'ช้า'], ['normal', 'ปกติ'], ['fast', 'เร็ว']], def: 'normal' },
      { key: 'bombs', label: 'ลูกระเบิด', opts: [[1, 'มี'], [0, 'ไม่มี']], def: 1 },
    ],
    create(ctx) {
      const { host, S } = ctx;
      let score = 0;
      const grid = el('div', { class: 'abs', style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px', left: '50%', top: '50%' } });
      const cells = [];
      const hit = (i) => {
        const c = cells[i];
        if (!c.m) return;
        const d = c.m.kind === 'bomb' ? -3 : c.m.kind === 'gold' ? 3 : 1;
        score = Math.max(0, score + d);
        ctx.hud.set({ score });
        A.sfx(d > 0 ? 'good' : 'bad');
        const pc = A.fx.at(host, c.el), py = pc.y - c.el.clientHeight * 0.15;
        A.fx.float(host, pc.x, py, (d > 0 ? '+' : '') + d, d > 0 ? '#F6C44B' : '#E5402A');
        if (d > 0) { A.fx.burst(host, pc.x, py, { n: d === 3 ? 16 : 9, colors: d === 3 ? ['#F6C44B', '#FFF3DA', '#E5402A'] : ['#FFF3DA', '#F5A3B5', '#8A5A36'], spread: c.el.clientWidth * 0.6 }); A.fx.ring(host, pc.x, py, '#FFF3DA', c.el.clientWidth * 0.5); }
        else { A.fx.shake(host, 8); A.fx.flash(host, '#E5402A'); A.fx.burst(host, pc.x, py, { n: 14, colors: ['#F6C44B', '#E5402A', '#2B2420'], spread: c.el.clientWidth * 0.8 }); }
        const node = c.el.querySelector('.crit:not(.gone)');
        c.m = null;
        if (node) { node.classList.add('gone'); setTimeout(() => node.remove(), 230); }
      };
      const clear = (i) => { cells[i].el.innerHTML = ''; cells[i].m = null; };
      const popAt = (x, y, txt, color) => {
        const p = el('div', { class: 'pop', style: { left: x - 16 + 'px', top: y - 18 + 'px', color } }, txt);
        host.append(p);
        requestAnimationFrame(() => { p.style.transform = 'translateY(-44px)'; p.style.opacity = '0'; });
        setTimeout(() => p.remove(), 650);
      };
      for (let i = 0; i < 9; i++) {
        const hole = el('div', { class: 'hole', 'data-hole': i });
        ctx.tap(hole, () => hit(i));
        cells.push({ el: hole, m: null });
        grid.append(hole);
      }
      host.append(grid);
      ctx.fit((w, h) => {
        const s = Math.max(120, Math.min(w - 32, h - 32));
        grid.style.width = grid.style.height = s + 'px';
        grid.style.transform = 'translate(-50%,-50%)';
      });
      const mult = { slow: 1.35, normal: 1, fast: 0.75 }[S.speed];
      const t0 = performance.now();
      ctx.timer(S.time, () => ctx.end(score));
      ctx.every(150, () => {
        const now = performance.now();
        const el_s = ((now - t0) * A.timeScale) / 1000;
        cells.forEach((c, i) => { if (c.m && c.m.until < now) clear(i); });
        const active = cells.filter((c) => c.m).length;
        const maxActive = el_s < 10 ? 1 : el_s < 20 ? 2 : 3;
        if (active < maxActive && Math.random() < 0.6) {
          const free = cells.map((c, i) => (c.m ? -1 : i)).filter((i) => i >= 0);
          const i = pick(free);
          const r = Math.random();
          const kind = S.bombs && r < 0.12 ? 'bomb' : r < 0.24 ? 'gold' : 'mole';
          const life = Math.max(520, 1150 - el_s * 20) * mult;
          const node = el('div', { class: 'crit ' + kind, html: A.art.mole(kind) });
          node.dataset.kind = kind;
          cells[i].el.append(node);
          cells[i].m = { kind, until: now + life };
        }
      });
    },
  });

  // ---------------- แตะให้ตรงสี ----------------
  A.register({
    id: 'reaction', title: 'แตะให้ตรงสี', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--mustard)', on: 'var(--ink)',
    desc: 'แตะเฉพาะสีที่สั่ง ผิดสีเสียแต้ม',
    how: 'ดูป้ายด้านบนว่าให้แตะสีอะไร (มีสัญลักษณ์กำกับสำหรับคนตาบอดสี) สีเป้าหมายเปลี่ยนทุก 6 วินาที',
    settings: [
      TIME(30, [20, 30, 45]),
      { key: 'cols', label: 'ขนาดตาราง', opts: [[3, '3×4 (ง่าย)'], [4, '4×5 (ยาก)']], def: 3 },
      { key: 'colors', label: 'จำนวนสี', opts: [[3, '3 สี'], [4, '4 สี']], def: 4 },
      { key: 'penalty', label: 'แตะผิดเสียแต้ม', opts: [[0, 'ไม่เสีย'], [1, '−1'], [2, '−2']], def: 2 },
    ],
    create(ctx) {
      const { host, S } = ctx;
      const rows = S.cols === 3 ? 4 : 5, N = S.cols * rows, K = S.colors;
      let score = 0, target = randInt(0, K - 1);
      const cells = Array.from({ length: N }, () => randInt(0, K - 1));
      const banner = el('div', { class: 'card', id: 'target', style: { margin: 0, display: 'inline-flex', gap: '12px', alignItems: 'center', fontFamily: 'var(--d)', fontWeight: '800', fontSize: '22px' } });
      const wrap = el('div', { class: 'abs', style: { left: 0, right: 0, top: '8px', textAlign: 'center' } }, banner);
      const grid = el('div', { class: 'abs', style: { display: 'grid', gridTemplateColumns: 'repeat(' + S.cols + ',1fr)', left: '50%', top: '58px' } });
      const nodes = [];
      const paint = (i) => {
        const k = cells[i], sw = A.SW[k];
        nodes[i].dataset.k = k;
        nodes[i].style.background = sw.c; nodes[i].style.color = sw.on;
        nodes[i].textContent = sw.g;
      };
      const paintBanner = () => {
        const sw = A.SW[target];
        banner.style.background = sw.c; banner.style.color = sw.on;
        banner.textContent = 'แตะสี' + sw.name + ' ' + sw.g;
        banner.dataset.target = target;
      };
      const ensure = () => {
        let cnt = cells.filter((x) => x === target).length;
        while (cnt < 2) {
          const i = randInt(0, N - 1);
          if (cells[i] !== target) { cells[i] = target; paint(i); cnt++; }
        }
      };
      for (let i = 0; i < N; i++) {
        const c = el('div', { class: 'circ', 'data-cell': i, style: { width: '82%', height: '82%', margin: 'auto' } });
        nodes.push(c);
        const slot = el('div', { style: { display: 'flex' } }, c);
        ctx.tap(slot, () => {
          if (cells[i] === target) {
            score++; A.sfx('good');
            { const pc = A.fx.at(host, c); A.fx.burst(host, pc.x, pc.y, { n: 8, colors: ['#FFF3DA', '#F6C44B'], spread: 46 }); A.fx.float(host, pc.x, pc.y - 14, '+1', '#FFF3DA'); }
            cells[i] = randInt(0, K - 1); paint(i); ensure();
          } else {
            score = Math.max(0, score - S.penalty); A.sfx('bad'); A.fx.shake(host, 5);
            if (S.penalty) { const pc = A.fx.at(host, c); A.fx.float(host, pc.x, pc.y - 14, '−' + S.penalty, '#E5402A'); }
            c.style.opacity = '.4'; setTimeout(() => { c.style.opacity = '1'; }, 220);
          }
          ctx.hud.set({ score });
        });
        grid.append(slot);
      }
      host.append(wrap, grid);
      cells.forEach((_, i) => paint(i));
      paintBanner(); ensure();
      ctx.fit((w, h) => {
        const s = Math.max(60, Math.min((w - 24) / S.cols, (h - 70) / rows));
        grid.style.gridTemplateColumns = 'repeat(' + S.cols + ',' + s + 'px)';
        grid.style.gridAutoRows = s + 'px';
        grid.style.transform = 'translateX(-50%)';
        nodes.forEach((n) => { n.style.fontSize = s * 0.3 + 'px'; });
      });
      ctx.timer(S.time, () => ctx.end(score));
      ctx.every(1100, () => {
        const i = randInt(0, N - 1);
        cells[i] = randInt(0, K - 1); paint(i); ensure();
      });
      ctx.every(6000, () => {
        target = pick([...Array(K).keys()].filter((x) => x !== target));
        for (let k = 0; k < 3; k++) { const i = randInt(0, N - 1); cells[i] = target; paint(i); }
        paintBanner(); ensure();
      });
    },
  });

  // ---------------- ฟันผลไม้ ----------------
  A.register({
    id: 'slice', title: 'ฟันผลไม้', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--teal)', on: 'var(--cream)',
    desc: 'ปาดนิ้วฟันของที่ลอยขึ้น หลบระเบิด',
    how: 'ปาดนิ้วผ่านผลไม้ให้ขาด ฟันหลายลูกในปาดเดียวได้โบนัสคอมโบ ปล่อยผลไม้ตกหรือฟันโดนระเบิดเสียหัวใจ 1 ดวง',
    settings: [
      TIME(45, [20, 30, 45]),
      { key: 'lives', label: 'หัวใจ', opts: [[3, '3 ดวง'], [5, '5 ดวง']], def: 3 },
      { key: 'bombs', label: 'ลูกระเบิด', opts: [[1, 'มี'], [0, 'ไม่มี']], def: 1 },
      { key: 'speed', label: 'ความเร็ว', opts: [['slow', 'ช้า'], ['normal', 'ปกติ'], ['fast', 'เร็ว']], def: 'normal' },
    ],
    create(ctx) {
      const { host, S } = ctx;
      let objs = [], score = 0, lives = S.lives, last = null, acc = 0, nextIn = 0.4, uid = 0, W = 360, H = 500;
      const spd = { slow: 0.8, normal: 1, fast: 1.25 }[S.speed];
      const showHud = () => ctx.hud.set({ score, extra: '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, S.lives - lives)) });
      showHud();
      // ใบมีด: วาดบน canvas เป็นเส้นเรียวเรืองแสง จางหายตามเวลา
      const canvas = el('canvas', { class: 'fill none', style: { zIndex: 12 } });
      host.append(canvas);
      const g2 = canvas.getContext('2d');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const blade = [];
      ctx.fit((w, h) => { W = w; H = h; canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr)); });
      const drawBlade = () => {
        g2.setTransform(dpr, 0, 0, dpr, 0, 0);
        g2.clearRect(0, 0, W, H);
        const now = performance.now();
        while (blade.length && now - blade[0].t > 240) blade.shift();
        if (blade.length < 2) return;
        g2.lineCap = 'round'; g2.lineJoin = 'round';
        for (let i = 1; i < blade.length; i++) {
          const a = blade[i - 1], b = blade[i], age = (now - b.t) / 240, k = i / blade.length, w = Math.max(1.5, (1 - age) * 15 * k);
          g2.strokeStyle = 'rgba(246,196,75,' + (0.75 * (1 - age)).toFixed(3) + ')'; g2.lineWidth = w + 9;
          g2.beginPath(); g2.moveTo(a.x, a.y); g2.lineTo(b.x, b.y); g2.stroke();
          g2.strokeStyle = 'rgba(255,255,255,' + (1 - age * 0.7).toFixed(3) + ')'; g2.lineWidth = w;
          g2.beginPath(); g2.moveTo(a.x, a.y); g2.lineTo(b.x, b.y); g2.stroke();
        }
      };
      const spawn = () => {
        const r = Math.max(26, Math.min(W, H) * 0.07);
        const n = randInt(1, 3);
        for (let k = 0; k < n; k++) {
          const bomb = !!S.bombs && Math.random() < 0.16;
          const g = H * 1.6 * spd * spd;
          const fi = randInt(0, 4);
          const node = el('div', { class: 'abs none', 'data-bomb': bomb ? 1 : 0, html: bomb ? A.art.bomb() : A.art.fruit(fi),
            style: { width: r * 2.6 + 'px', height: r * 2.6 + 'px', left: 0, top: 0, willChange: 'transform', zIndex: 5, filter: 'drop-shadow(0 5px 0 rgba(0,0,0,.35))' } });
          host.append(node);
          objs.push({ id: uid++, x: rand(0.15, 0.85) * W, y: H + r, vx: rand(-1, 1) * W * 0.22 * spd, vy: -Math.sqrt(2 * g * H * rand(0.55, 0.9)), g, r, bomb, node, fi, rot: rand(-1, 1) * 160 });
        }
      };
      const pop = (x, y, txt, color, big) => A.fx.float(host, A.clamp(x, 30, W - 30), A.clamp(y, 30, H - 30), txt, color, big);
      const splat = (o) => {
        const s = o.r * rand(2.2, 3.2);
        const d = el('div', { class: 'abs none', style: { left: o.x - s / 2 + 'px', top: o.y - s / 2 + 'px', width: s + 'px', height: s + 'px', borderRadius: '46% 54% 50% 50%', background: A.art.FRUIT_JUICE[o.fi], opacity: 0.45, zIndex: 1 } });
        host.append(d);
        const an = d.animate([{ transform: 'scale(.3)', opacity: 0.7 }, { transform: 'scale(1)', opacity: 0.45, offset: 0.2 }, { transform: 'scale(1.1)', opacity: 0 }], { duration: 1500, easing: 'ease-out' });
        an.onfinish = () => d.remove();
      };
      const splitFruit = (o, ang) => {
        const sz = o.r * 2.6;
        [0, 1].forEach((side) => {
          const dir = side ? 1 : -1;
          const h = el('div', { class: 'half', html: A.art.fruitCut(o.fi), style: { width: sz + 'px', height: sz + 'px', clipPath: side ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)', filter: 'drop-shadow(0 4px 0 rgba(0,0,0,.35))' } });
          host.append(h);
          const x0 = o.x - sz / 2, y0 = o.y - sz / 2;
          const an = h.animate([
            { transform: 'translate(' + x0 + 'px,' + y0 + 'px) rotate(0deg)', opacity: 1 },
            { transform: 'translate(' + (x0 + dir * sz * 0.9) + 'px,' + (y0 + sz * 0.5) + 'px) rotate(' + dir * 40 + 'deg)', opacity: 1, offset: 0.45 },
            { transform: 'translate(' + (x0 + dir * sz * 1.4) + 'px,' + (y0 + sz * 2.4) + 'px) rotate(' + dir * 110 + 'deg)', opacity: 0 },
          ], { duration: 780, easing: 'cubic-bezier(.3,.1,.7,1)' });
          an.onfinish = () => h.remove();
        });
        A.fx.burst(host, o.x, o.y, { n: 9, colors: [A.art.FRUIT_JUICE[o.fi], '#FFF3DA'], spread: o.r * 2, size: 8 });
        splat(o);
      };
      const boom = (o) => {
        A.fx.flash(host, '#E5402A'); A.fx.shake(host, 9);
        A.fx.burst(host, o.x, o.y, { n: 16, colors: ['#F6C44B', '#E5402A', '#FFF3DA', '#2B2420'], spread: o.r * 3, size: 11 });
        A.fx.ring(host, o.x, o.y, '#F6C44B', o.r * 2);
      };
      const slashTo = (x, y) => {
        blade.push({ x, y, t: performance.now() });
        if (!last) { last = { x, y }; return; }
        let count = 0, lost = 0, sx = 0, sy = 0;
        objs = objs.filter((o) => {
          if (A.distSeg(o.x, o.y, last.x, last.y, x, y) <= o.r + 8) {
            if (o.bomb) { lost++; boom(o); pop(o.x, o.y, '−♥', '#E5402A'); }
            else { count++; sx += o.x; sy += o.y; splitFruit(o); }
            o.node.remove();
            return false;
          }
          return true;
        });
        if (count) {
          const gain = count + (count >= 2 ? count : 0);
          score += gain; A.sfx('good');
          pop(sx / count, sy / count, '+' + gain, '#FFF3DA');
          if (count >= 3) A.fx.shout(host, 'คอมโบ ×' + count + '!', '#F6C44B');
          else if (count === 2) A.fx.shout(host, 'ดับเบิล!', '#F5A3B5');
        }
        if (lost) { lives -= lost; A.sfx('bad'); }
        if (count || lost) { showHud(); checkOver(); }
        last = { x, y };
      };
      const checkOver = () => { if (lives <= 0) ctx.end(score); };
      ctx.drag(host, {
        down: (p) => { last = null; slashTo(p.x, p.y); },
        move: (p) => slashTo(p.x, p.y),
        up: () => { last = null; },
      });
      ctx.timer(S.time, () => ctx.end(score));
      ctx.loop((dt) => {
        acc += dt;
        if (acc >= nextIn) { acc = 0; nextIn = rand(0.7, 1.2) / spd; spawn(); }
        let missed = 0;
        objs = objs.filter((o) => {
          o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt;
          if (o.y > H + o.r * 2 && o.vy > 0) {
            if (!o.bomb) { missed++; A.fx.flash(host, '#E5402A'); }
            o.node.remove();
            return false;
          }
          o.node.style.transform = 'translate(' + (o.x - o.r * 1.3) + 'px,' + (o.y - o.r * 1.3) + 'px) rotate(' + (o.rot * (o.y / H)) + 'deg)';
          return true;
        });
        if (missed) { lives -= missed; A.sfx('bad'); A.fx.shake(host, 5); showHud(); checkOver(); }
        drawBlade();
      });
    },
  });

  // ---------------- ลากต่อจุด (ใช้สมอง: จำเลข / จุดเคลื่อนที่) ----------------
  A.register({
    id: 'dots', title: 'ลากต่อจุด', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--blue)', on: 'var(--cream)',
    desc: 'ลากผ่านจุดตามลำดับเลข จำเลขให้แม่น',
    how: 'ลากนิ้วผ่านจุด 1, 2, 3 ตามลำดับให้ครบ โหมด "จำเลข" เลขจะหายไปหลังไม่กี่วินาที ต้องจำตำแหน่งเอง แตะผิดจุดเสียแต้ม โหมด "จุดเคลื่อนที่" จุดจะลอยไปมา',
    settings: [
      TIME(45, [20, 30, 45]),
      { key: 'mode', label: 'โหมด', opts: [['memory', 'จำเลข (เลขหาย)'], ['move', 'จุดเคลื่อนที่'], ['normal', 'ปกติ']], def: 'memory' },
      { key: 'start', label: 'จำนวนจุดเริ่มต้น', opts: [[4, '4'], [5, '5'], [7, '7']], def: 5 },
      { key: 'max', label: 'จุดมากสุดต่อด่าน', opts: [[10, '10'], [14, '14']], def: 14 },
    ],
    create(ctx) {
      const { host, S } = ctx;
      const R = 24, memory = S.mode === 'memory', moving = S.mode === 'move';
      let level = 0, pts = [], nodes = [], got = 0, score = 0, locked = false, last = null, finger = null, W = 360, H = 500, hideAt = 0, hidden = false;
      const lines = el('canvas', { class: 'fill none', style: { zIndex: 1 } });
      const layer = el('div', { class: 'fill none', style: { zIndex: 2 } });
      host.append(lines, layer);
      const g2 = lines.getContext('2d');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const stroke = (w, col) => { g2.lineWidth = w; g2.strokeStyle = col; g2.stroke(); };
      const drawLines = () => {
        g2.setTransform(dpr, 0, 0, dpr, 0, 0);
        g2.clearRect(0, 0, W, H);
        g2.lineCap = 'round'; g2.lineJoin = 'round';
        if (got > 0) {
          g2.beginPath(); pts.slice(0, got).forEach((p, i) => (i ? g2.lineTo(p.x, p.y) : g2.moveTo(p.x, p.y)));
          if (finger && got < pts.length) g2.lineTo(finger.x, finger.y);
          stroke(13, '#1A1410'); stroke(8, '#F6C44B');
        }
      };
      const randPts = (n) => {
        const out = [], pad = R + 14, gap = Math.min(W, H) / (n > 9 ? 5.4 : 4.2);
        let guard = 0;
        while (out.length < n && guard++ < 3000) {
          const p = { x: rand(pad, W - pad), y: rand(pad, H - pad) };
          if (out.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > gap)) out.push(p);
        }
        while (out.length < n) out.push({ x: rand(pad, W - pad), y: rand(pad, H - pad) });
        return out;
      };
      const paintNode = (i) => {
        const n = nodes[i], done = i < got, next = i === got;
        n.className = 'abs circ' + (next && (!memory || !hidden) ? ' next' : '');
        n.style.background = done ? 'var(--teal)' : 'var(--cream)';
        n.style.color = done ? 'var(--cream)' : 'var(--ink)';
        n.style.borderColor = next && !hidden ? 'var(--tomato)' : 'var(--ink)';
        n.textContent = memory && hidden && !done ? '' : String(i + 1);
        n.style.fontSize = '20px';
      };
      const place = () => nodes.forEach((n, i) => { n.style.left = pts[i].x - R + 'px'; n.style.top = pts[i].y - R + 'px'; });
      const build = () => {
        const n = Math.min(S.start + level, S.max);
        pts = randPts(n);
        if (moving) pts.forEach((p) => { const a = rand(0, Math.PI * 2), v = Math.min(W, H) * rand(0.05, 0.1) * (1 + level * 0.06); p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; });
        got = 0; last = null; finger = null; hidden = false;
        layer.innerHTML = '';
        nodes = pts.map((p, i) => {
          const d = el('div', { class: 'abs circ', 'data-dot': i + 1, style: { width: R * 2 + 'px', height: R * 2 + 'px' } });
          layer.append(d);
          d.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 300, delay: i * 25, easing: 'ease-out', fill: 'backwards' });
          return d;
        });
        place();
        hideAt = memory ? performance.now() + 1100 + n * 260 : 0;
        nodes.forEach((_, i) => paintNode(i));
        hud();
        A._dots = { pts, get got() { return got; } };
      };
      const hud = () => ctx.hud.set({ score, extra: 'ด่าน ' + (level + 1) });
      const feed = (x, y) => {
        if (locked) return;
        const a = last || { x, y };
        let moved = false;
        while (got < pts.length && A.distSeg(pts[got].x, pts[got].y, a.x, a.y, x, y) <= R + 14) {
          A.fx.ring(host, pts[got].x, pts[got].y, '#F6C44B', R * 2);
          got++; moved = true;
        }
        last = { x, y }; finger = { x, y };
        if (moved) {
          A.sfx('good');
          nodes.forEach((_, i) => paintNode(i));
          if (got >= pts.length) {
            locked = true; finger = null;
            const gain = pts.length * (memory ? 15 : moving ? 13 : 10);
            score += gain; hud();
            pts.forEach((p) => A.fx.burst(host, p.x, p.y, { n: 6, spread: 50, size: 7 }));
            A.fx.float(host, W / 2, H / 2, '+' + gain, '#F6C44B', true);
            ctx.after(520, () => { level++; locked = false; build(); });
          }
        }
      };
      ctx.fit((w, h) => {
        const ow = W, oh = H;
        W = w; H = h;
        lines.width = Math.max(1, Math.round(w * dpr)); lines.height = Math.max(1, Math.round(h * dpr));
        if (!pts.length) build();
        else if (ow && oh && (ow !== w || oh !== h)) { pts.forEach((p) => { p.x = A.clamp(p.x * (w / ow), R, w - R); p.y = A.clamp(p.y * (h / oh), R, h - R); }); place(); }
      });
      if (!pts.length) build();
      ctx.drag(host, {
        down: (p) => {
          last = null; finger = { x: p.x, y: p.y };
          // โหมดจำเลข: แตะโดนจุดที่ผิดลำดับ เสียแต้ม
          if (memory && !locked && hidden) {
            const wrong = pts.findIndex((q, i) => i > got && Math.hypot(q.x - p.x, q.y - p.y) <= R + 6);
            if (wrong >= 0) { score = Math.max(0, score - 5); A.sfx('bad'); A.fx.shake(host, 5); A.fx.float(host, pts[wrong].x, pts[wrong].y, '−5', '#E5402A'); hud(); }
          }
          feed(p.x, p.y);
        },
        move: (p) => feed(p.x, p.y),
        up: () => { last = null; finger = null; },
      });
      ctx.timer(S.time, () => ctx.end(score));
      ctx.loop((dt) => {
        if (memory && !hidden && hideAt && performance.now() > hideAt) { hidden = true; nodes.forEach((_, i) => paintNode(i)); A.fx.flash(host, '#3B7DD8'); }
        if (moving && !locked) {
          pts.forEach((p) => {
            p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.x < R || p.x > W - R) { p.vx *= -1; p.x = A.clamp(p.x, R, W - R); }
            if (p.y < R || p.y > H - R) { p.vy *= -1; p.y = A.clamp(p.y, R, H - R); }
          });
          place();
        }
        drawLines();
      });
    },
  });

  // ---------------- ลากเข้าช่องสี ----------------
  A.register({
    id: 'colormatch', title: 'ลากเข้าช่องสี', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--cream)', on: 'var(--ink)',
    desc: 'ลากของให้ตรงกับกล่องสีเดียวกัน',
    how: 'ลากวงกลมด้านบนไปวางในกล่องสีเดียวกันด้านล่าง ถูกต่อเนื่อง 5 ครั้งได้โบนัส +2',
    settings: [
      TIME(30, [20, 30, 45]),
      { key: 'colors', label: 'จำนวนกล่อง', opts: [[3, '3 สี'], [4, '4 สี']], def: 4 },
      { key: 'penalty', label: 'วางผิดเสียแต้ม', opts: [[0, 'ไม่เสีย'], [1, '−1'], [2, '−2']], def: 1 },
    ],
    create(ctx) {
      const { host, S } = ctx;
      const K = S.colors, R = 44;
      let score = 0, streak = 0, kind = randInt(0, K - 1), W = 360, H = 500, dragging = false, pos = { x: 180, y: 90 };
      const binsEl = el('div', { class: 'abs none', style: { left: 0, right: 0, bottom: 0, display: 'flex' } });
      const bins = A.SW.slice(0, K).map((s, i) => {
        const b = el('div', { 'data-bin': i, class: 'bin', style: { flex: 1, background: s.c, color: s.on, borderTop: '2.5px solid var(--ink)', borderRight: i < K - 1 ? '2.5px solid var(--ink)' : 'none',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--d)', fontWeight: '800', transition: 'opacity .15s' } },
          el('div', { style: { fontSize: '30px' } }, s.g), el('div', { style: { fontSize: '14px' } }, s.name));
        binsEl.append(b);
        return b;
      });
      const item = el('div', { class: 'abs none circ', id: 'cm-item', style: { width: R * 2 + 'px', height: R * 2 + 'px', fontSize: '34px', left: 0, top: 0, borderWidth: '3px' } });
      host.append(binsEl, item);
      const binH = () => Math.max(110, H * 0.24);
      const home = () => ({ x: W / 2, y: Math.max(R + 20, H * 0.2) });
      const draw = () => {
        const s = A.SW[kind];
        item.style.background = s.c; item.style.color = s.on; item.textContent = s.g;
        item.dataset.kind = kind;
        item.style.transform = 'translate(' + (pos.x - R) + 'px,' + (pos.y - R) + 'px) scale(' + (dragging ? 1.12 : 1) + ')';
      };
      ctx.fit((w, h) => { W = w; H = h; binsEl.style.height = binH() + 'px'; if (!dragging) pos = home(); draw(); });
      const hudSet = () => ctx.hud.set({ score, extra: 'ต่อเนื่อง ' + streak });
      hudSet();
      const drop = (x, y) => {
        dragging = false;
        if (y >= H - binH()) {
          const i = A.clamp(Math.floor(x / (W / K)), 0, K - 1);
          const ok = i === kind;
          const bc = A.fx.at(host, bins[i]);
          if (ok) {
            streak++; score += 1 + (streak % 5 === 0 ? 2 : 0); A.sfx('good');
            A.fx.burst(host, bc.x, bc.y - 20, { n: 12, colors: [A.art.C.gold, A.art.C.cream, A.art.C.pink], spread: 64 }); A.fx.float(host, bc.x, bc.y - 40, streak % 5 === 0 ? '+3' : '+1', '#1A1410');
            if (streak % 5 === 0) A.fx.shout(host, 'ต่อเนื่อง ×' + streak + '!', '#E5402A');
          } else { streak = 0; score = Math.max(0, score - S.penalty); A.sfx('bad'); A.fx.shake(host, 6); A.fx.flash(host, '#E5402A'); }
          bins[i].style.opacity = '.5';
          setTimeout(() => { bins[i].style.opacity = '1'; }, 220);
          kind = randInt(0, K - 1);
          hudSet();
        }
        pos = home(); draw();
      };
      ctx.drag(host, {
        down: (p) => { if (Math.hypot(p.x - pos.x, p.y - pos.y) < R * 1.9) { dragging = true; pos = { x: p.x, y: p.y }; draw(); } },
        move: (p) => { if (dragging) { pos = { x: p.x, y: p.y }; draw(); } },
        up: (p) => { if (dragging) drop(p.x, p.y); },
      });
      ctx.timer(S.time, () => ctx.end(score));
    },
  });
})();
