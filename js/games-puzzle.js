/* เกมปริศนา: เรียงสามสี (Match-3), เลื่อนปริศนา */
(function () {
  'use strict';
  const { el, sleep } = A;

  // ---------- ตรรกะ Match-3 (ล้วน ทดสอบได้) ----------
  const M3 = {
    find(b) {
      const rows = b.length, cols = b[0].length, set = new Set();
      for (let r = 0; r < rows; r++) {
        let c = 0;
        while (c < cols) {
          const v = b[r][c];
          let e = c;
          while (v !== null && e + 1 < cols && b[r][e + 1] === v) e++;
          if (v !== null && e - c >= 2) for (let k = c; k <= e; k++) set.add(r * cols + k);
          c = e + 1;
        }
      }
      for (let c = 0; c < cols; c++) {
        let r = 0;
        while (r < rows) {
          const v = b[r][c];
          let e = r;
          while (v !== null && e + 1 < rows && b[e + 1][c] === v) e++;
          if (v !== null && e - r >= 2) for (let k = r; k <= e; k++) set.add(k * cols + c);
          r = e + 1;
        }
      }
      return set;
    },
    swap(b, r1, c1, r2, c2) {
      const n = b.map((r) => [...r]);
      const t = n[r1][c1]; n[r1][c1] = n[r2][c2]; n[r2][c2] = t;
      return n;
    },
    hasMove(b) {
      const rows = b.length, cols = b[0].length;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (c + 1 < cols && M3.find(M3.swap(b, r, c, r, c + 1)).size) return true;
        if (r + 1 < rows && M3.find(M3.swap(b, r, c, r + 1, c)).size) return true;
      }
      return false;
    },
    make(size, kinds) {
      let b;
      do {
        b = [];
        for (let r = 0; r < size; r++) {
          const row = [];
          for (let c = 0; c < size; c++) {
            let v, tries = 0;
            do { v = Math.floor(Math.random() * kinds); tries++; } while (tries < 30 &&
              ((c >= 2 && row[c - 1] === v && row[c - 2] === v) || (r >= 2 && b[r - 1][c] === v && b[r - 2][c] === v)));
            row.push(v);
          }
          b.push(row);
        }
      } while (M3.find(b).size > 0 || !M3.hasMove(b));
      return b;
    },
    drop(b, set, kinds) {
      const rows = b.length, cols = b[0].length, n = b.map((r) => [...r]);
      set.forEach((i) => { n[Math.floor(i / cols)][i % cols] = null; });
      for (let c = 0; c < cols; c++) {
        let w = rows - 1;
        for (let r = rows - 1; r >= 0; r--) if (n[r][c] !== null) { const v = n[r][c]; n[r][c] = null; n[w][c] = v; w--; }
        for (let r = w; r >= 0; r--) n[r][c] = Math.floor(Math.random() * kinds);
      }
      return n;
    },
  };
  A.M3 = M3;

  const TILES = [
    { c: 'var(--tomato)', g: '●', on: 'var(--cream)' }, { c: 'var(--teal)', g: '■', on: 'var(--cream)' },
    { c: 'var(--mustard)', g: '▲', on: 'var(--ink)' }, { c: 'var(--blue)', g: '◆', on: 'var(--cream)' },
    { c: 'var(--blush)', g: '★', on: 'var(--ink)' }, { c: 'var(--paper)', g: '✚', on: 'var(--ink)' },
  ];

  A.register({
    id: 'match3', title: 'เรียงสามสี', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--mustard)', on: 'var(--ink)',
    desc: 'สลับของข้างกันให้ครบ 3 ตัว ลุ้นคอมโบ',
    how: 'ปาดหรือแตะสองช่องติดกันเพื่อสลับ เรียงสีเดียวกัน 3 ตัวขึ้นไปจะหายไป ต่อเนื่องคะแนนยิ่งคูณ',
    settings: [
      { key: 'time', label: 'เวลา (วินาที)', opts: [[20, '20'], [30, '30'], [45, '45']], def: 45 },
      { key: 'size', label: 'ขนาดกระดาน', opts: [[6, '6×6'], [7, '7×7'], [8, '8×8']], def: 6 },
      { key: 'kinds', label: 'จำนวนสี', opts: [[4, '4 (ง่าย)'], [5, '5'], [6, '6 (ยาก)']], def: 5 },
    ],
    create(ctx) {
      const { host, S } = ctx;
      const N = S.size, K = S.kinds;
      let board = M3.make(N, K), score = 0, busy = false, alive = true, sel = null, cell = 50, start = null;
      const field = el('div', { class: 'abs', id: 'm3', style: { left: '50%', top: '50%' } });
      host.append(field);
      const tiles = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const t = el('div', { class: 'tile none', 'data-r': r, 'data-c': c }, el('div'));
        tiles.push(t); field.append(t);
      }
      const place = () => {
        field.style.width = field.style.height = cell * N + 'px';
        field.style.transform = 'translate(-50%,-50%)';
        tiles.forEach((t, i) => {
          const r = Math.floor(i / N), c = i % N;
          t.style.width = t.style.height = cell + 'px';
          t.style.transform = 'translate(' + c * cell + 'px,' + r * cell + 'px)';
        });
      };
      const paint = (flash) => {
        tiles.forEach((t, i) => {
          const r = Math.floor(i / N), c = i % N, v = board[r][c], hit = flash && flash.has(i);
          if (t.dataset.v !== String(v)) t.firstChild.innerHTML = A.art.gem(v);
          t.classList.toggle('hit', !!hit);
          t.classList.toggle('sel', !!(sel && sel.r === r && sel.c === c));
          t.dataset.v = v;
        });
      };
      ctx.fit((w, h) => { cell = Math.floor(Math.min((w - 20) / N, (h - 20) / N)); place(); });
      paint();
      A._m3 = { get board() { return board; }, swapAt: (r1, c1, r2, c2) => trySwap(r1, c1, r2, c2), get busy() { return busy; } };
      ctx.hud.set({ score: 0, extra: '' });

      async function trySwap(r1, c1, r2, c2) {
        if (busy || !alive) return;
        busy = true; sel = null;
        let b = M3.swap(board, r1, c1, r2, c2);
        board = b; paint();
        await sleep(140);
        if (!alive) return;
        let m = M3.find(b);
        if (!m.size) { board = M3.swap(b, r1, c1, r2, c2); paint(); A.sfx('bad'); busy = false; return; }
        let combo = 0;
        while (m.size > 0 && alive) {
          combo++;
          ctx.hud.set({ extra: combo > 1 ? 'คอมโบ ×' + combo : '' });
          paint(m); A.sfx('good');
          {
            const fr = field.getBoundingClientRect(), hr = host.getBoundingClientRect();
            const ox = fr.left - hr.left, oy = fr.top - hr.top;
            let cx = 0, cy = 0;
            m.forEach((i) => {
              const x = ox + (i % N + 0.5) * cell, y = oy + (Math.floor(i / N) + 0.5) * cell;
              cx += x; cy += y;
              A.fx.burst(host, x, y, { n: 6, colors: [A.art.GEMC[board[Math.floor(i / N)][i % N] % 6][0], '#FFF3DA'], spread: cell * 0.9, size: 8 });
            });
            A.fx.float(host, cx / m.size, cy / m.size, '+' + m.size * 10 * combo, '#FFF3DA');
            if (combo >= 2) A.fx.shout(host, 'คอมโบ ×' + combo + '!', combo >= 3 ? '#E5402A' : '#F6C44B');
          }
          await sleep(170);
          if (!alive) return;
          score += m.size * 10 * combo;
          ctx.hud.set({ score });
          b = M3.drop(b, m, K); board = b; paint();
          await sleep(220);
          m = M3.find(b);
        }
        if (alive && !M3.hasMove(b)) { board = M3.make(N, K); paint(); }
        ctx.hud.set({ extra: '' });
        busy = false;
      }
      ctx.drag(host, {
        down: (p) => { start = p; },
        up: (p) => {
          const s0 = start; start = null;
          if (!s0 || busy) return;
          const fr = field.getBoundingClientRect(), hr = host.getBoundingClientRect();
          const ox = fr.left - hr.left, oy = fr.top - hr.top;
          const a = { r: Math.floor((s0.y - oy) / cell), c: Math.floor((s0.x - ox) / cell) };
          if (a.r < 0 || a.r >= N || a.c < 0 || a.c >= N) return;
          const dx = p.x - s0.x, dy = p.y - s0.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) > cell * 0.35) {
            const horiz = Math.abs(dx) > Math.abs(dy);
            const b = { r: a.r + (horiz ? 0 : dy > 0 ? 1 : -1), c: a.c + (horiz ? (dx > 0 ? 1 : -1) : 0) };
            if (b.r >= 0 && b.r < N && b.c >= 0 && b.c < N) trySwap(a.r, a.c, b.r, b.c);
            return;
          }
          if (!sel) sel = a;
          else if (sel.r === a.r && sel.c === a.c) sel = null;
          else if (Math.abs(sel.r - a.r) + Math.abs(sel.c - a.c) === 1) { trySwap(sel.r, sel.c, a.r, a.c); return; }
          else sel = a;
          paint();
        },
      });
      ctx.timer(S.time, () => { alive = false; ctx.end(score); });
    },
  });

  // ---------- ตรรกะเลื่อนปริศนา ----------
  const SL = {
    solved(n) { const a = []; for (let i = 1; i < n * n; i++) a.push(i); a.push(0); return a; },
    isSolved(a) { for (let i = 0; i < a.length - 1; i++) if (a[i] !== i + 1) return false; return a[a.length - 1] === 0; },
    shuffled(n, moves) {
      const a = SL.solved(n);
      let e = n * n - 1, prev = -1;
      for (let i = 0; i < (moves || 150); i++) {
        const r = Math.floor(e / n), c = e % n, o = [];
        if (r > 0) o.push(e - n); if (r < n - 1) o.push(e + n); if (c > 0) o.push(e - 1); if (c < n - 1) o.push(e + 1);
        const f = o.filter((x) => x !== prev), t = f[Math.floor(Math.random() * f.length)];
        a[e] = a[t]; a[t] = 0; prev = e; e = t;
      }
      return SL.isSolved(a) ? SL.shuffled(n, moves) : a;
    },
    slide(a, n, idx) {
      const e = a.indexOf(0);
      if (idx === e) return null;
      const r = Math.floor(idx / n), c = idx % n, er = Math.floor(e / n), ec = e % n;
      if (r !== er && c !== ec) return null;
      const out = [...a];
      if (r === er) { const s = c < ec ? 1 : -1; for (let k = ec; k !== c; k -= s) out[er * n + k] = out[er * n + k - s]; }
      else { const s = r < er ? 1 : -1; for (let k = er; k !== r; k -= s) out[k * n + ec] = out[(k - s) * n + ec]; }
      out[idx] = 0;
      return out;
    },
  };
  A.SL = SL;

  A.register({
    id: 'sliding', title: 'เลื่อนปริศนา', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--deep)', on: 'var(--ink)',
    desc: 'เลื่อนช่องให้เลขเรียงจากน้อยไปมาก',
    how: 'แตะช่องที่อยู่แถวหรือคอลัมน์เดียวกับช่องว่างเพื่อเลื่อน เรียงให้ครบ เสร็จเร็วโบนัสมาก ทำได้หลายกระดานในเวลาที่กำหนด',
    settings: [
      { key: 'time', label: 'เวลา (วินาที)', opts: [[20, '20'], [30, '30'], [45, '45']], def: 45 },
      { key: 'grid', label: 'ขนาดกระดาน', opts: [[3, '3×3 (เลข 1–8)'], [4, '4×4 (เลข 1–15)']], def: 3 },
    ],
    create(ctx) {
      const { host, S } = ctx;
      const N = S.grid, COL = ['var(--tomato)', 'var(--teal)', 'var(--mustard)', 'var(--blue)', 'var(--blush)'];
      let a = SL.shuffled(N), score = 0, moves = 0, locked = false, size = 300;
      const board = el('div', { class: 'abs', id: 'sl', style: { left: '50%', top: '50%', background: 'var(--paper)', border: '2.5px solid var(--ink)', borderRadius: '14px' } });
      host.append(board);
      const tiles = {};
      for (let v = 1; v < N * N; v++) {
        const t = el('div', { class: 'tile', 'data-v': v }, el('div', { style: { background: COL[(v - 1) % COL.length], color: [2, 4].includes((v - 1) % COL.length) ? 'var(--ink)' : 'var(--cream)' } }, v));
        tiles[v] = t; board.append(t);
      }
      const layout = () => {
        const cell = (size - 5) / N;
        board.style.width = board.style.height = size + 'px';
        board.style.transform = 'translate(-50%,-50%)';
        a.forEach((v, i) => {
          if (!v) return;
          const t = tiles[v];
          t.style.width = t.style.height = cell + 'px';
          t.style.transform = 'translate(' + (i % N) * cell + 'px,' + Math.floor(i / N) * cell + 'px)';
          t.firstChild.style.fontSize = cell * 0.4 + 'px';
        });
        ctx.hud.set({ score, extra: 'เดิน ' + moves });
      };
      ctx.fit((w, h) => { size = Math.floor(Math.min(w - 28, h - 28)); layout(); });
      A._sl = { get a() { return a; }, press: (i) => press(i), n: N };
      const press = (i) => {
        if (locked) return;
        const next = SL.slide(a, N, i);
        if (!next) { return; }
        moves++; a = next; A.sfx('tick'); layout();
        if (SL.isSolved(a)) {
          locked = true;
          const base = N === 3 ? 100 : 250, bonus = Math.max(0, (N === 3 ? 60 : 150) - moves);
          score += base + bonus; A.sfx('win');
          ctx.hud.set({ score });
          A.fx.confetti(document.body, 40); A.fx.shout(host, 'สำเร็จ! +' + (base + bonus), '#F6C44B');
          const b = el('div');
          ctx.after(900, () => { b.remove(); moves = 0; a = SL.shuffled(N); locked = false; layout(); });
        }
      };
      ctx.drag(board, { down: (p) => {
        const cell = (size - 5) / N;
        const c = Math.floor((p.x - 2.5) / cell), r = Math.floor((p.y - 2.5) / cell);
        if (r >= 0 && r < N && c >= 0 && c < N) press(r * N + c);
      } });
      ctx.timer(S.time, () => ctx.end(score + (locked ? 0 : a.reduce((n, v, i) => n + (v && v === i + 1 ? 3 : 0), 0))));
    },
  });
})();
