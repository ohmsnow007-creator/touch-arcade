/* เกมใช้สมอง: จำลำดับสี, คิดเลขไว, จับคู่ภาพ, ดวลคิดเลข (แข่งกันบนจอเดียว) */
(function () {
  'use strict';
  const { el, randInt } = A;
  const TIME = (def) => ({ key: 'time', label: 'เวลา (วินาที)', opts: [[20, '20'], [30, '30'], [45, '45']], def });
  const LEVEL = { key: 'level', label: 'ระดับโจทย์', opts: [['easy', 'ง่าย'], ['mid', 'กลาง'], ['hard', 'ยาก']], def: 'mid' };

  // ---------- โจทย์เลข ----------
  function makeQ(level) {
    let text, ans;
    const r = Math.random();
    if (level === 'easy') {
      const a = randInt(2, 20), b = randInt(1, 15);
      if (r < 0.5) { text = a + ' + ' + b; ans = a + b; } else { const x = Math.max(a, b), y = Math.min(a, b); text = x + ' − ' + y; ans = x - y; }
    } else if (level === 'mid') {
      if (r < 0.4) { const a = randInt(12, 79), b = randInt(11, 49); text = a + ' + ' + b; ans = a + b; }
      else if (r < 0.7) { const a = randInt(40, 99), b = randInt(11, 39); text = a + ' − ' + b; ans = a - b; }
      else { const a = randInt(3, 9), b = randInt(3, 12); text = a + ' × ' + b; ans = a * b; }
    } else {
      if (r < 0.35) { const a = randInt(12, 19), b = randInt(3, 9); text = a + ' × ' + b; ans = a * b; }
      else if (r < 0.7) { const a = randInt(20, 80), b = randInt(11, 60), c = randInt(5, 30); text = a + ' + ' + b + ' − ' + c; ans = a + b - c; }
      else { const a = randInt(3, 9), b = randInt(3, 9), c = randInt(2, 20); text = a + ' × ' + b + ' + ' + c; ans = a * b + c; }
    }
    const set = new Set([ans]);
    const span = level === 'easy' ? 6 : level === 'mid' ? 12 : 20;
    let g = 0;
    while (set.size < 4 && g++ < 100) {
      const d = randInt(1, span) * (Math.random() < 0.5 ? -1 : 1);
      const v = ans + d;
      if (v >= 0) set.add(v);
    }
    while (set.size < 4) set.add(ans + set.size);
    return { text, ans, choices: A.shuffle([...set]) };
  }
  A.makeQ = makeQ;

  // ---------------- จำลำดับสี ----------------
  const NOTES = [392, 494, 587, 698];
  A.register({
    id: 'simon', title: 'จำลำดับสี', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--blush)', on: 'var(--ink)',
    desc: 'ดูลำดับไฟแล้วแตะตามให้ถูก ยาวขึ้นทุกรอบ',
    how: 'ดูปุ่มสีกะพริบตามลำดับ แล้วแตะตามให้เหมือนเดิม ผ่านแล้วลำดับจะยาวขึ้นอีก 1 ตัว แตะผิดต้องดูใหม่และเสียโอกาส เวลารวมนับตั้งแต่เริ่ม',
    settings: [
      TIME(45),
      { key: 'speed', label: 'ความเร็วไฟ', opts: [['slow', 'ช้า'], ['normal', 'ปกติ'], ['fast', 'เร็ว']], def: 'normal' },
      { key: 'chances', label: 'ผิดได้กี่ครั้ง', opts: [[1, '1 (ผิดแล้วจบ)'], [3, '3 ครั้ง']], def: 3 },
    ],
    create(ctx) {
      const { host, S } = ctx;
      const step = { slow: 700, normal: 520, fast: 360 }[S.speed];
      let seq = [], idx = 0, phase = 'wait', score = 0, chances = S.chances, W = 320, H = 480;
      const wait = (ms) => new Promise((r) => ctx.after(ms, r));
      const grid = el('div', { class: 'abs simon', style: { left: '50%', top: '50%' } });
      const pads = [0, 1, 2, 3].map((i) => {
        const sw = A.SW[i];
        const d = el('div', { class: 'pad', 'data-pad': i, style: { background: sw.c, color: sw.on } }, sw.g);
        ctx.tap(d, () => press(i));
        grid.append(d);
        return d;
      });
      const status = el('div', { class: 'simon-c abs none center' });
      host.append(grid, status);
      const say = (t, c) => { status.textContent = t; status.style.background = c || 'var(--cream)'; };
      ctx.fit((w, h) => {
        W = w; H = h;
        const s = Math.max(120, Math.min(w, h) - 28);
        grid.style.width = grid.style.height = s + 'px';
        grid.style.transform = 'translate(-50%,-50%)';
        const cs = s < 280 ? 64 : 100;
        status.style.width = status.style.height = cs + 'px'; status.style.fontSize = s < 280 ? '14px' : '20px';
        status.style.left = w / 2 - cs / 2 + 'px'; status.style.top = h / 2 - cs / 2 + 'px';
      });
      const light = (i, ms) => {
        pads[i].classList.add('lit'); A.note(NOTES[i], ms / 1000 + 0.05);
        setTimeout(() => pads[i].classList.remove('lit'), ms);
      };
      const hud = () => ctx.hud.set({ score, extra: 'ยาว ' + seq.length });
      async function playSeq() {
        phase = 'show'; say('ดู', 'var(--cream)');
        await wait(450);
        for (const k of seq) { light(k, step * 0.65); await wait(step); }
        phase = 'input'; idx = 0; say('ตาคุณ', 'var(--mustard)');
      }
      async function nextRound() { seq.push(randInt(0, 3)); hud(); await playSeq(); }
      function press(i) {
        if (phase !== 'input') return;
        light(i, 170);
        const pc = A.fx.at(host, pads[i]);
        if (i === seq[idx]) {
          idx++;
          A.fx.ring(host, pc.x, pc.y, '#FFF3DA', 70);
          if (idx === seq.length) {
            phase = 'wait';
            const gain = seq.length * 10;
            score += gain; hud(); A.sfx('good');
            A.fx.float(host, W / 2, H / 2 - 70, '+' + gain, '#F6C44B', true);
            A.fx.burst(host, W / 2, H / 2, { n: 14, spread: Math.min(W, H) * 0.35 });
            if (seq.length % 5 === 0) A.fx.shout(host, 'เก่งมาก!', '#F6C44B');
            say('ผ่าน!', 'var(--teal)');
            wait(650).then(nextRound);
          }
        } else {
          phase = 'wait'; chances--; A.sfx('bad'); A.fx.shake(host, 8); A.fx.flash(host, '#E5402A');
          if (chances <= 0) { say('จบ', 'var(--tomato)'); wait(500).then(() => ctx.end(score)); return; }
          say('ผิด! ดูใหม่', 'var(--tomato)');
          wait(900).then(playSeq);
        }
      }
      A._simon = { get seq() { return seq; }, get phase() { return phase; }, get chances() { return chances; } };
      ctx.timer(S.time, () => ctx.end(score));
      nextRound();
    },
  });

  // ---------------- คิดเลขไว ----------------
  A.register({
    id: 'mathrush', title: 'คิดเลขไว', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--mustard)', on: 'var(--ink)',
    desc: 'โจทย์เลขโผล่ไม่หยุด แตะคำตอบให้ไวและถูก',
    how: 'ดูโจทย์ด้านบนแล้วแตะคำตอบที่ถูกจาก 4 ตัวเลือก ถูกต่อเนื่องได้โบนัส ตอบผิดเสียแต้มและต่อเนื่องหยุด',
    settings: [TIME(30), LEVEL, { key: 'penalty', label: 'ตอบผิดเสียแต้ม', opts: [[0, 'ไม่เสีย'], [1, '−1'], [2, '−2']], def: 1 }],
    create(ctx) {
      const { host, S } = ctx;
      let score = 0, streak = 0, q = null, locked = false, W = 360, H = 500;
      const qbox = el('div', { class: 'qcard', id: 'q' });
      const btns = [0, 1, 2, 3].map((i) => {
        const b = el('div', { class: 'ans', 'data-ans-i': i, style: { background: A.SW[i].c, color: A.SW[i].on } });
        ctx.tap(b, () => answer(i));
        return b;
      });
      const wrap = el('div', { class: 'mwrap' }, qbox, el('div', { class: 'agrid' }, btns));
      host.append(wrap);
      ctx.fit((w, h) => { W = w; H = h; wrap.classList.toggle('wide', w > h * 1.3); qbox.style.fontSize = Math.max(34, Math.min(w, h) * 0.13) + 'px'; });
      const hud = () => ctx.hud.set({ score, extra: streak >= 2 ? 'ต่อเนื่อง ' + streak : '' });
      const show = () => {
        q = makeQ(S.level); locked = false;
        qbox.textContent = q.text + ' = ?';
        qbox.animate([{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'ease-out' });
        btns.forEach((b, i) => { b.textContent = q.choices[i]; b.dataset.v = q.choices[i]; b.style.opacity = 1; });
        A._math = { get ans() { return q.ans; }, get q() { return q; } };
      };
      function answer(i) {
        if (locked) return;
        const b = btns[i], pc = A.fx.at(host, b);
        if (q.choices[i] === q.ans) {
          locked = true; streak++;
          const gain = 1 + (streak >= 5 ? 1 : 0) + (streak >= 10 ? 1 : 0);
          score += gain; A.sfx('good'); hud();
          A.fx.burst(host, pc.x, pc.y, { n: 12, spread: 70 }); A.fx.float(host, pc.x, pc.y - 20, '+' + gain, '#1A1410', gain > 1);
          if (streak % 5 === 0) A.fx.shout(host, 'ต่อเนื่อง ×' + streak + '!', '#E5402A');
          ctx.after(160, show);
        } else {
          streak = 0; score = Math.max(0, score - S.penalty); A.sfx('bad'); hud();
          A.fx.shake(host, 7); b.style.opacity = 0.3;
          if (S.penalty) A.fx.float(host, pc.x, pc.y - 20, '−' + S.penalty, '#E5402A');
        }
      }
      hud(); show();
      ctx.timer(S.time, () => ctx.end(score));
    },
  });

  // ---------------- จับคู่ภาพ ----------------
  const SYMS = [() => A.art.fruit(0), () => A.art.fruit(1), () => A.art.fruit(2), () => A.art.fruit(3), () => A.art.fruit(4),
    () => A.art.gem(0), () => A.art.gem(1), () => A.art.gem(3), () => A.art.gem(4), () => A.art.mole('gold')];
  A.register({
    id: 'memory', title: 'จับคู่ภาพ', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--tomato)', on: 'var(--cream)',
    desc: 'พลิกไพ่จำตำแหน่ง จับคู่ให้ครบก่อนหมดเวลา',
    how: 'แตะพลิกไพ่ทีละ 2 ใบ ถ้าเหมือนกันได้คะแนน จับคู่ต่อเนื่องได้โบนัส จับครบก่อนหมดเวลาได้โบนัสเวลาที่เหลือ',
    settings: [
      TIME(45),
      { key: 'cards', label: 'จำนวนไพ่', opts: [[12, '12 ใบ (6 คู่)'], [16, '16 ใบ (8 คู่)'], [20, '20 ใบ (10 คู่)']], def: 12 },
      { key: 'peek', label: 'แอบดูก่อนเริ่ม', opts: [[2, '2 วิ'], [1, '1 วิ'], [0, 'ไม่ดู']], def: 2 },
    ],
    create(ctx) {
      const { host, S } = ctx;
      const N = S.cards, pairs = N / 2;
      const order = A.shuffle([...Array(10).keys()]).slice(0, pairs);
      const deck = A.shuffle([...order, ...order]);
      const cards = deck.map((sym) => ({ sym, matched: false, up: false }));
      let score = 0, streak = 0, first = -1, locked = true, matched = 0, W = 360, H = 500;
      const grid = el('div', { class: 'abs mem', style: { left: '50%', top: '50%' } });
      const nodes = cards.map((c, i) => {
        const n = el('div', { class: 'mcard', 'data-card': i, 'data-sym': c.sym },
          el('div', { class: 'mface back' }), el('div', { class: 'mface front', html: SYMS[c.sym]() }));
        ctx.tap(n, () => flip(i));
        grid.append(n);
        return n;
      });
      host.append(grid);
      ctx.fit((w, h) => {
        W = w; H = h;
        let best = { s: 0, cols: 3 };
        for (let cols = 2; cols <= N; cols++) {
          const rows = Math.ceil(N / cols), s = Math.min((w - 20) / cols, (h - 20) / rows);
          if (s > best.s) best = { s, cols };
        }
        const gap = 8, s = Math.floor(best.s), rows = Math.ceil(N / best.cols);
        grid.style.gridTemplateColumns = 'repeat(' + best.cols + ',' + (s - gap) + 'px)';
        grid.style.gridAutoRows = s - gap + 'px';
        grid.style.gap = gap + 'px';
        grid.style.transform = 'translate(-50%,-50%)';
        grid.style.width = best.cols * s - gap + 'px'; grid.style.height = rows * s - gap + 'px';
      });
      const setUp = (i, up) => { cards[i].up = up; nodes[i].classList.toggle('up', up); };
      const hud = () => ctx.hud.set({ score, extra: 'คู่ ' + matched + '/' + pairs });
      function flip(i) {
        if (locked || cards[i].up || cards[i].matched) return;
        A.sfx('tick'); setUp(i, true);
        if (first < 0) { first = i; return; }
        const a = first, b = i; first = -1; locked = true;
        if (cards[a].sym === cards[b].sym) {
          ctx.after(260, () => {
            cards[a].matched = cards[b].matched = true; matched++; streak++;
            const gain = 10 + (streak - 1) * 5;
            score += gain; hud(); A.sfx('good');
            [a, b].forEach((k) => { nodes[k].classList.add('done'); A.fx.shine(nodes[k].querySelector('.front') || nodes[k]); const pc = A.fx.at(host, nodes[k]); A.fx.burst(host, pc.x, pc.y, { n: 8, spread: 60 }); });
            const pa = A.fx.at(host, nodes[a]), pb = A.fx.at(host, nodes[b]);
            A.fx.float(host, (pa.x + pb.x) / 2, (pa.y + pb.y) / 2, '+' + gain, '#F6C44B');
            if (streak >= 3) A.fx.shout(host, 'ต่อเนื่อง ×' + streak + '!', '#F6C44B');
            locked = false;
            if (matched === pairs) {
              const bonus = Math.ceil(ctx.left) * 2;
              score += bonus; hud(); A.fx.confetti(document.body, 50); A.fx.shout(host, 'ครบแล้ว! +' + bonus, '#F6C44B');
              locked = true; ctx.after(1100, () => ctx.end(score));
            }
          });
        } else {
          streak = 0;
          ctx.after(620, () => { setUp(a, false); setUp(b, false); A.fx.shake(grid, 4); locked = false; });
        }
      }
      A._mem = { cards, get locked() { return locked; } };
      hud();
      // แอบดูก่อนเริ่ม
      if (S.peek > 0) {
        nodes.forEach((n) => n.classList.add('up'));
        ctx.after(S.peek * 1000, () => { nodes.forEach((n) => n.classList.remove('up')); locked = false; });
      } else locked = false;
      ctx.timer(S.time, () => ctx.end(score));
    },
  });

  // ---------------- ดวลคิดเลข (แข่งกัน) ----------------
  A.register({
    id: 'mathduel', title: 'ดวลคิดเลข', kind: 'versus', min: 2, max: 4, hud: false,
    color: 'var(--blue)', on: 'var(--cream)',
    desc: 'โจทย์เดียวกัน ใครแตะคำตอบถูกก่อนได้แต้ม',
    how: 'ทุกคนเห็นโจทย์เดียวกันบนฝั่งตัวเอง ใครแตะคำตอบที่ถูกก่อนได้ 1 คะแนน ตอบผิดโดนล็อกปุ่มชั่วคราว คะแนนสูงสุดเมื่อหมดเวลาชนะ',
    settings: [
      TIME(30), LEVEL,
      { key: 'lock', label: 'ตอบผิดโดนล็อก', opts: [[800, '0.8 วิ'], [1500, '1.5 วิ'], [2500, '2.5 วิ']], def: 1500 },
    ],
    create(ctx) {
      const { host, S } = ctx, n = ctx.n;
      host.classList.add('plain');
      let W = 360, H = 500, rects = A.zoneRects(n, W, H), q = makeQ(S.level), over = false;
      const score = Array(n).fill(0), lockedUntil = Array(n).fill(0);
      const t0 = performance.now();
      const scoreEls = [], qEls = [], btnEls = [];
      const clock = el('div', { class: 'abs none center', id: 'hill', style: { borderRadius: '50%', border: '4px solid var(--ink)', background: 'var(--cream)', color: 'var(--ink)', font: '800 24px var(--d)', zIndex: 5 } });
      const zones = rects.map((r, i) => {
        const P = A.PLAYERS[i];
        return el('div', { class: 'abs md-zone', 'data-zone': i, style: { background: P.color, color: P.on } });
      });
      host.append(...zones, clock);
      const build = () => {
        rects = A.zoneRects(n, W, H);
        zones.forEach((z, i) => {
          const r = rects[i];
          Object.assign(z.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
          z.innerHTML = '';
          const small = Math.min(r.w, r.h) < 260;
          const se = el('div', { class: 'md-score score' }, String(score[i]));
          const qe = el('div', { class: 'md-q', style: { fontSize: (small ? 26 : 38) + 'px' } });
          const bs = [0, 1, 2, 3].map((k) => {
            const b = el('div', { class: 'md-ans', 'data-p': i, 'data-k': k });
            ctx.tap(b, () => answer(i, k));
            return b;
          });
          scoreEls[i] = se; qEls[i] = qe; btnEls[i] = bs;
          const inner = el('div', { class: 'md-in', style: { transform: 'rotate(' + r.rot + 'deg)', paddingTop: (n <= 2 && W >= H ? 50 : 12) + 'px' } },
            el('div', { class: 'md-head' }, el('span', { class: 'label', style: { color: 'inherit', opacity: 0.85 } }, ctx.names[i]), se),
            qe, el('div', { class: 'md-grid' }, bs));
          z.append(inner);
        });
        const top = n <= 2 && W >= H, R = top ? 19 : Math.max(20, Math.min(W, H) * 0.075);
        Object.assign(clock.style, { left: W / 2 - R + 'px', top: (top ? 6 : H / 2 - R) + 'px', width: R * 2 + 'px', height: R * 2 + 'px', fontSize: R < 30 ? '17px' : '24px' });
        showQ(false);
      };
      const showQ = (anim) => {
        zones.forEach((_, i) => {
          qEls[i].textContent = q.text + ' = ?';
          btnEls[i].forEach((b, k) => { b.textContent = q.choices[k]; b.style.opacity = Date.now() < lockedUntil[i] ? 0.35 : 1; });
          if (anim) qEls[i].animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' });
        });
      };
      function answer(i, k) {
        if (over) return;
        const now = Date.now();
        if (now < lockedUntil[i]) return;
        const pc = A.fx.at(host, btnEls[i][k]);
        if (q.choices[k] === q.ans) {
          score[i]++; scoreEls[i].textContent = score[i]; A.sfx('good');
          A.fx.bump(scoreEls[i]);
          A.fx.burst(host, pc.x, pc.y, { n: 14, spread: 80 }); A.fx.float(host, pc.x, pc.y - 20, '+1', '#F6C44B', true);
          zones[i].animate([{ filter: 'brightness(1.6)' }, { filter: 'none' }], { duration: 320 });
          lockedUntil.fill(0);
          q = makeQ(S.level); showQ(true);
        } else {
          lockedUntil[i] = now + S.lock; A.sfx('bad');
          btnEls[i].forEach((b) => { b.style.opacity = 0.35; });
          A.fx.shake(zones[i], 6); A.fx.float(host, pc.x, pc.y - 20, '✕', '#E5402A');
          setTimeout(() => { if (!over) btnEls[i].forEach((b) => { b.style.opacity = 1; }); }, S.lock);
        }
      }
      ctx.fit((w, h) => { W = w; H = h; build(); });
      A._duel = { get q() { return q; }, get score() { return score; } };
      ctx.every(100, () => {
        if (over) return;
        const left = Math.max(0, S.time - ((performance.now() - t0) * A.timeScale) / 1000);
        clock.textContent = Math.ceil(left);
        if (left <= 0) { over = true; ctx.end({ scores: score.slice() }); }
      });
    },
  });
})();
