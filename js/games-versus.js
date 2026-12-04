/* เกมเล่นพร้อมกันบนจอเดียว: ชักเย่อรัวนิ้ว, ยึดเนิน, ยกนิ้วช้าแพ้ */
(function () {
  'use strict';
  const { el, rand } = A;

  function zoneBox(rect, i, extraStyle) {
    const P = A.PLAYERS[i];
    return el('div', { class: 'abs none center', 'data-zone': i, style: Object.assign({
      left: rect.x + 'px', top: rect.y + 'px', width: rect.w + 'px', height: rect.h + 'px',
      background: P.color, color: P.on, border: '2px solid var(--ink)', flexDirection: 'column', padding: '14px', textAlign: 'center' }, extraStyle || {}) });
  }
  function rotated(rect, kids) {
    return el('div', { style: { transform: 'rotate(' + rect.rot + 'deg)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' } }, kids);
  }

  // ---------------- ชักเย่อรัวนิ้ว ----------------
  A.register({
    id: 'tug', title: 'ชักเย่อรัวนิ้ว', kind: 'versus', min: 2, max: 2, hud: false,
    color: 'var(--tomato)', on: 'var(--cream)',
    desc: 'สองคนแย่งพื้นที่ ใครแตะเร็วกว่าชนะ',
    how: 'แต่ละคนแตะฝั่งตัวเองรัวๆ เพื่อดันสีของตัวเองให้เต็มจอ ชนะรอบละครั้ง ใครชนะครบตามที่ตั้งก่อนเป็นผู้ชนะ',
    settings: [
      { key: 'rounds', label: 'ชนะกี่รอบถึงจะจบ', opts: [[1, '1 รอบ'], [2, '2 รอบ'], [3, '3 รอบ']], def: 2 },
      { key: 'step', label: 'แรงต่อการแตะ', opts: [[0.03, 'น้อย (ยาว)'], [0.045, 'ปกติ'], [0.07, 'มาก (สั้น)']], def: 0.045 },
    ],
    create(ctx) {
      const { host, S } = ctx;
      host.classList.add('plain');
      let frac = 0.5, wins = [0, 0], locked = false, round = 1, W = 360, H = 500;
      const fill = el('div', { class: 'abs none', id: 'tug-fill', style: { background: A.PLAYERS[0].color, borderColor: 'var(--ink)', borderStyle: 'solid', borderWidth: 0 } });
      host.style.background = A.PLAYERS[1].color;
      const pads = [0, 1].map((i) => el('div', { class: 'abs center', 'data-pad': i, style: { flexDirection: 'column', color: A.PLAYERS[i].on } }));
      const info = el('div', { class: 'abs none', style: { top: '8px', left: 0, right: 0, textAlign: 'center', font: '11px var(--m)', letterSpacing: '1.6px' } });
      host.append(fill, ...pads, info);
      let banner = null;
      const layout = () => {
        const rects = A.zoneRects(2, W, H), horiz = W >= H;
        pads.forEach((p, i) => {
          const r = rects[i];
          Object.assign(p.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
          p.innerHTML = '';
          p.append(rotated(r, [
            el('div', { style: { font: '800 54px var(--d)' } }, 'แตะรัว!'),
            el('div', { style: { font: '11px var(--m)', letterSpacing: '1.6px' } }, ctx.names[i]),
            el('div', { style: { font: '800 30px var(--d)' }, class: 'pips' }, '●'.repeat(wins[i]) + '○'.repeat(Math.max(0, S.rounds - wins[i])))]));
        });
        Object.assign(fill.style, horiz
          ? { left: 0, top: 0, width: W * frac + 'px', height: H + 'px', borderRightWidth: '4px' }
          : { left: 0, top: 0, width: W + 'px', height: H * frac + 'px', borderBottomWidth: '4px' });
        info.textContent = 'รอบที่ ' + round + ' · ชนะ ' + S.rounds + ' รอบก่อนเป็นผู้ชนะ';
      };
      ctx.fit((w, h) => { W = w; H = h; layout(); });
      A._tug = { get frac() { return frac; }, get wins() { return wins; }, tap: (i) => tap(i) };
      const tap = (i) => {
        if (locked) return;
        frac = A.clamp(frac + (i === 0 ? S.step : -S.step), 0, 1);
        A.sfx('tick');
        if (frac < 1 && frac > 0) { layout(); return; }
        locked = true;
        const win = frac >= 1 ? 0 : 1;
        wins[win]++;
        layout();
        const over = wins[win] >= S.rounds;
        banner = ctx.banner(over ? ctx.names[win] + ' ชนะ!' : ctx.names[win] + ' ชนะรอบนี้');
        A.sfx('win');
        ctx.after(1400, () => {
          if (over) return ctx.end({ scores: wins.slice() });
          banner.remove(); frac = 0.5; round++; locked = false; layout();
        });
      };
      pads.forEach((p, i) => ctx.tap(p, () => tap(i)));
    },
  });

  // ---------------- ยึดเนิน ----------------
  A.register({
    id: 'king', title: 'ยึดเนิน', kind: 'versus', min: 2, max: 4, hud: false,
    color: 'var(--teal)', on: 'var(--cream)',
    desc: 'ยืนครองเนินกลางจอให้นานที่สุด',
    how: 'วางนิ้วที่ฝั่งตัวเอง แล้วลากเข้าเนินกลางจอ ถ้ามีคนเดียวบนเนินได้ 1 คะแนนต่อวินาที ถ้ามีหลายคนจะไม่มีใครได้ ใครถึงเป้าก่อนหรือมากสุดเมื่อหมดเวลาชนะ',
    settings: [
      { key: 'time', label: 'เวลา (วินาที)', opts: [[20, '20'], [30, '30'], [45, '45']], def: 30 },
      { key: 'goal', label: 'คะแนนที่ชนะทันที', opts: [[20, '20'], [30, '30'], [50, '50']], def: 30 },
      { key: 'hill', label: 'ขนาดเนิน', opts: [[0.12, 'เล็ก'], [0.17, 'กลาง'], [0.23, 'ใหญ่']], def: 0.17 },
    ],
    create(ctx) {
      const { host, S } = ctx, n = ctx.n;
      host.classList.add('plain');
      let W = 360, H = 500, rects = A.zoneRects(n, W, H);
      const touches = new Map(), score = Array(n).fill(0);
      let done = false, owner = -1, contested = false;
      const t0 = performance.now();
      const zones = rects.map((r, i) => zoneBox(r, i));
      const scoreEls = [], hill = el('div', { class: 'abs none center', id: 'hill', style: { borderRadius: '50%', border: '4px solid var(--ink)', flexDirection: 'column', font: '800 20px var(--d)' } });
      const hillTxt = el('div'), hillT = el('div', { style: { font: '11px var(--m)', marginTop: '4px' } });
      hill.append(hillTxt, hillT);
      const dots = el('div', { class: 'fill none' });
      host.append(...zones, hill, dots);
      const R = () => Math.min(W, H) * S.hill;
      const layout = () => {
        rects = A.zoneRects(n, W, H);
        zones.forEach((z, i) => {
          const r = rects[i];
          Object.assign(z.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
          z.innerHTML = '';
          const se = el('div', { style: { font: '800 80px/1 var(--d)' }, class: 'score' }, Math.floor(score[i]));
          scoreEls[i] = se;
          z.append(rotated(r, [el('div', { style: { font: '11px var(--m)', letterSpacing: '1.6px' } }, ctx.names[i]), se,
            el('div', { style: { fontSize: '13px' } }, 'วางนิ้วฝั่งตัวเอง แล้วลากเข้าเนินกลางจอ')]));
        });
        const r = R();
        Object.assign(hill.style, { left: W / 2 - r + 'px', top: H / 2 - r + 'px', width: r * 2 + 'px', height: r * 2 + 'px' });
      };
      ctx.fit((w, h) => { W = w; H = h; layout(); });
      A._king = { get score() { return score; }, get owner() { return owner; } };
      const hillColor = () => (owner >= 0 ? [A.PLAYERS[owner].color, A.PLAYERS[owner].on] : contested ? ['var(--ink)', 'var(--cream)'] : ['var(--cream)', 'var(--ink)']);
      ctx.drag(host, {
        down: (p) => { const z = A.zoneOf(rects, p.x, p.y); if (z >= 0) touches.set(p.id, { x: p.x, y: p.y, p: z }); },
        move: (p) => { const t = touches.get(p.id); if (t) { t.x = p.x; t.y = p.y; } },
        up: (p) => { touches.delete(p.id); },
      });
      ctx.every(100, () => {
        if (done) return;
        const inside = new Set();
        dots.innerHTML = '';
        touches.forEach((t) => {
          if (Math.hypot(t.x - W / 2, t.y - H / 2) <= R() + 8) inside.add(t.p);
          dots.append(el('div', { class: 'abs', style: { left: t.x - 22 + 'px', top: t.y - 22 + 'px', width: '44px', height: '44px', borderRadius: '50%', border: '4px solid var(--ink)', background: 'rgba(251,246,234,.35)' } }));
        });
        owner = inside.size === 1 ? [...inside][0] : -1;
        contested = inside.size > 1;
        if (owner >= 0) score[owner] += 0.1 * A.timeScale;
        score.forEach((v, i) => { if (scoreEls[i]) scoreEls[i].textContent = Math.floor(v + 1e-6); });
        const left = Math.max(0, S.time - ((performance.now() - t0) * A.timeScale) / 1000);
        const [bg, fg] = hillColor();
        hill.style.background = bg; hill.style.color = fg;
        hillTxt.textContent = contested ? 'แย่งกัน!' : owner >= 0 ? 'เนินของฉัน' : 'เนิน';
        hillT.textContent = Math.ceil(left) + ' วิ';
        if (left <= 0 || score.some((v) => v >= S.goal)) { done = true; ctx.end({ scores: score.map((v) => Math.floor(v + 1e-6)) }); }
      });
    },
  });

  // ---------------- ยกนิ้วช้าแพ้ ----------------
  A.register({
    id: 'lift', title: 'ยกนิ้วช้าแพ้', kind: 'versus', min: 2, max: 4, hud: false,
    color: 'var(--blue)', on: 'var(--cream)',
    desc: 'ทุกคนกดค้าง ใครยกช้าสุดแพ้รอบนั้น',
    how: 'ทุกคนวางนิ้วบนฝั่งตัวเองค้างไว้ รอสัญญาณ “ยกนิ้ว!” ใครยกก่อนสัญญาณหรือยกช้าสุดแพ้รอบนั้น คนที่เหลือได้ 1 คะแนน',
    settings: [
      { key: 'rounds', label: 'จำนวนรอบ', opts: [[3, '3'], [5, '5'], [7, '7']], def: 5 },
      { key: 'wait', label: 'เวลารอสัญญาณ', opts: [['short', 'สั้น (1–3 วิ)'], ['normal', 'ปกติ (2–5 วิ)'], ['long', 'ยาว (3–8 วิ)']], def: 'normal' },
    ],
    create(ctx) {
      const { host, S } = ctx, n = ctx.n;
      host.classList.add('plain');
      let W = 360, H = 500, rects = A.zoneRects(n, W, H);
      const owner = new Map(), held = Array(n).fill(0), scores = Array(n).fill(0);
      const st = { phase: 'hold', round: 1, lifted: [], msg: '' };
      const wr = { short: [1000, 3000], normal: [2000, 5000], long: [3000, 8000] }[S.wait];
      const zones = rects.map((r, i) => zoneBox(r, i));
      const info = el('div', { class: 'abs none', style: { top: '8px', left: 0, right: 0, textAlign: 'center', font: '11px var(--m)', letterSpacing: '1.6px', zIndex: 5 } });
      host.append(...zones, info);
      let banner = null;
      const text = () => (st.phase === 'hold' ? 'ทุกคนวางนิ้วบนฝั่งตัวเอง' : st.phase === 'armed' ? 'ถือไว้… ห้ามยกก่อน' : st.phase === 'signal' ? 'ยกนิ้ว!' : st.msg);
      const draw = () => {
        const sig = st.phase === 'signal';
        rects = A.zoneRects(n, W, H);
        zones.forEach((z, i) => {
          const r = rects[i], P = A.PLAYERS[i], out = sig && st.lifted.includes(i);
          Object.assign(z.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px',
            background: sig ? (out ? 'var(--deep)' : 'var(--cream)') : P.color, color: sig ? 'var(--ink)' : P.on,
            opacity: st.phase === 'hold' && !held[i] ? 0.7 : 1 });
          z.innerHTML = '';
          z.append(rotated(r, [el('div', { style: { font: '11px var(--m)', letterSpacing: '1.6px' } }, ctx.names[i]),
            el('div', { style: { font: '800 80px/1 var(--d)' }, class: 'score' }, scores[i]),
            el('div', { style: { fontSize: '13px' } }, held[i] ? (out ? 'ยกแล้ว' : 'นิ้วอยู่') : 'วางนิ้วที่นี่')]));
        });
        info.textContent = 'รอบที่ ' + st.round + '/' + S.rounds;
        if (banner) banner.remove();
        banner = ctx.banner(text(), sig ? 'var(--tomato)' : 'var(--cream)');
        banner.dataset.phase = st.phase;
      };
      ctx.fit((w, h) => { W = w; H = h; draw(); });
      A._lift = { st, held, scores, get n() { return n; } };
      const allHeld = () => held.every((c) => c > 0);
      const endRound = (loser, why) => {
        if (st.phase === 'result') return;
        st.phase = 'result'; st.msg = ctx.names[loser] + why;
        for (let i = 0; i < n; i++) if (i !== loser) scores[i]++;
        A.sfx('bad'); draw();
        ctx.after(2300, () => {
          if (st.round >= S.rounds) return ctx.end({ scores: scores.slice() });
          st.round++; st.phase = 'hold'; st.lifted = []; st.msg = '';
          draw();
          if (allHeld()) arm();
        });
      };
      const arm = () => {
        st.phase = 'armed'; st.lifted = []; draw();
        ctx.after(rand(wr[0], wr[1]) / A.timeScale, () => {
          if (st.phase !== 'armed') return;
          st.phase = 'signal'; draw(); A.sfx('good');
          ctx.after(4000 / A.timeScale, () => {
            if (st.phase !== 'signal') return;
            const slow = [...Array(n).keys()].find((i) => !st.lifted.includes(i));
            endRound(slow === undefined ? st.lifted[st.lifted.length - 1] : slow, ' ช้าสุด');
          });
        });
      };
      ctx.drag(host, {
        down: (p) => {
          const z = A.zoneOf(rects, p.x, p.y);
          if (z < 0) return;
          owner.set(p.id, z); held[z]++;
          if (st.phase === 'hold' && allHeld()) arm(); else draw();
        },
        up: (p) => {
          const z = owner.get(p.id);
          owner.delete(p.id);
          if (z === undefined) return;
          held[z] = Math.max(0, held[z] - 1);
          if (held[z] > 0) { draw(); return; }
          if (st.phase === 'armed') endRound(z, ' ยกก่อนสัญญาณ');
          else if (st.phase === 'signal' && !st.lifted.includes(z)) {
            st.lifted.push(z);
            if (st.lifted.length === n) endRound(z, ' ช้าสุด'); else draw();
          } else draw();
        },
      });
    },
  });
})();
