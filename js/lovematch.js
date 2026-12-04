/* จับคู่ภาพความรัก (Memory Matching Game) — การ์ดพลิก 3D ใช้รูปบ่าวสาวของงานได้ ใส่โลโก้/หลังการ์ดเองได้ */
(function () {
  'use strict';
  const { el } = A;
  const C = { ink: '#1A1410', cream: '#FFF3DA', red: '#E5402A', gold: '#F6C44B', pink: '#F5A3B5', teal: '#1E8A78', blue: '#3B7DD8' };
  const sk = 'stroke="' + C.ink + '" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';
  const sv = (x) => '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' + x + '</svg>';
  const FACES = [
    () => sv('<circle cx="38" cy="58" r="22" fill="none" stroke="#E9B24B" stroke-width="9"/><circle cx="62" cy="58" r="22" fill="none" stroke="#F6C44B" stroke-width="9"/><circle cx="38" cy="58" r="22" fill="none" ' + sk + ' opacity=".5"/><path d="M50 20l7 8-7 8-7-8Z" fill="#9FD3E6" ' + sk + '/>'),
    () => sv('<path d="M34 54L50 92L66 54Z" fill="#FFF3DA" ' + sk + '/><path d="M42 74l8-10 8 10" fill="none" stroke="#F5A3B5" stroke-width="5" stroke-linecap="round"/><circle cx="36" cy="38" r="13" fill="#FFF3DA" ' + sk + '/><circle cx="62" cy="36" r="14" fill="#F5A3B5" ' + sk + '/><circle cx="49" cy="26" r="13" fill="#E5402A" ' + sk + '/><circle cx="49" cy="46" r="12" fill="#F6C44B" ' + sk + '/>'),
    () => sv('<rect x="16" y="64" width="68" height="26" rx="8" fill="#F9C5D1" ' + sk + '/><rect x="26" y="40" width="48" height="26" rx="8" fill="#FFF0CF" ' + sk + '/><rect x="36" y="20" width="28" height="22" rx="7" fill="#DCE8FA" ' + sk + '/><path d="M50 18c-7-6-4-12 0-8c4-4 7 2 0 8Z" fill="#E5402A" ' + sk + '/><path d="M20 74h60M30 52h40" stroke="#E58AA3" stroke-width="4"/>'),
    () => sv('<path d="M18 22h26l-3 30q-10 12-20 0Z" fill="#FFF8D0" ' + sk + '/><path d="M56 22h26l-3 30q-10 12-20 0Z" fill="#FFF8D0" ' + sk + '/><path d="M31 54v30M69 54v30M20 88h22M58 88h22" ' + sk + '/><path d="M40 8l4 8M60 8l-4 8M50 4v10" stroke="#F6C44B" stroke-width="4" stroke-linecap="round"/>'),
    () => sv('<path d="M50 88C16 62 8 40 24 26C36 16 48 24 50 34C52 24 64 16 76 26C92 40 84 62 50 88Z" fill="#E5402A" ' + sk + '/><ellipse cx="34" cy="38" rx="6" ry="4" fill="#fff" opacity=".6" transform="rotate(-30 34 38)"/>'),
    () => sv('<rect x="18" y="44" width="64" height="44" rx="6" fill="#FFF3DA" ' + sk + '/><rect x="44" y="44" width="12" height="44" fill="#3B7DD8" ' + sk + '/><rect x="14" y="34" width="72" height="14" rx="5" fill="#F6C44B" ' + sk + '/><path d="M50 34c-14-18-26-4-12 0M50 34c14-18 26-4 12 0" fill="none" ' + sk + '/>'),
    () => sv('<path d="M16 62C28 40 44 36 60 44C70 24 84 22 90 28C84 34 80 42 76 48C80 66 62 82 42 80C30 78 20 72 16 62Z" fill="#FFFFFF" ' + sk + '/><circle cx="72" cy="36" r="3" fill="#1A1410"/><path d="M88 32l8 2-8 4Z" fill="#F6C44B" ' + sk + '/><path d="M34 62C44 52 54 56 60 62" fill="none" stroke="#DCE8FA" stroke-width="5" stroke-linecap="round"/>'),
    () => sv('<path d="M26 74C26 40 34 22 50 22C66 22 74 40 74 74Z" fill="#F6C44B" ' + sk + '/><path d="M20 74h60" ' + sk + '/><circle cx="50" cy="82" r="7" fill="#E5402A" ' + sk + '/><circle cx="50" cy="16" r="5" fill="#F6C44B" ' + sk + '/>'),
    () => sv('<circle cx="34" cy="30" r="11" fill="#F6CBA6" ' + sk + '/><path d="M18 90L24 50H44L50 90Z" fill="#FFFFFF" ' + sk + '/><circle cx="68" cy="32" r="11" fill="#F6CBA6" ' + sk + '/><rect x="56" y="50" width="26" height="40" rx="4" fill="#2A2833" ' + sk + '/><path d="M64 50l5 10 5-10Z" fill="#fff"/><path d="M34 16c4-8 14-8 16 0" fill="none" stroke="#6B3A1D" stroke-width="6" stroke-linecap="round"/>'),
    () => sv('<rect x="12" y="32" width="76" height="52" rx="10" fill="#2A2833" ' + sk + '/><rect x="32" y="22" width="22" height="14" rx="4" fill="#2A2833" ' + sk + '/><circle cx="50" cy="58" r="19" fill="#9FD3E6" ' + sk + '/><circle cx="50" cy="58" r="9" fill="#1A1410"/><circle cx="46" cy="54" r="3" fill="#fff"/><circle cx="76" cy="42" r="4" fill="#F6C44B"/>'),
  ];

  function squareDataUrl(img, size, type) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const s = Math.min(img.width, img.height);
    c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
    return c.toDataURL(type || 'image/jpeg', 0.8);
  }
  function fitDataUrl(img, max) {
    const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  }
  const readImg = (file) => new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { URL.revokeObjectURL(url); res(im); };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('image')); };
    im.src = url;
  });
  const cfgGet = () => Object.assign({ brand: '33PHOTO', photos: [], back: '', logo: '' }, A.store.get('lm:cfg', {}));

  A.register({
    id: 'lovematch', title: 'จับคู่ภาพความรัก', tag: 'MEMORY MATCHING', kind: 'solo', min: 1, max: 4, hud: true,
    color: 'var(--ink)', on: 'var(--mustard)',
    desc: 'พลิกการ์ดจับคู่ภาพบ่าวสาวของงาน ยิ่งจับถูกติดกันยิ่งได้โบนัส',
    how: 'แตะการ์ดทีละ 2 ใบ ถ้าภาพเหมือนกันได้คะแนน จับถูกติดกันได้โบนัส COMBO จับครบก่อนหมดเวลาได้โบนัสเวลา ผู้จัดงานอัปโหลดภาพการ์ด หลังการ์ด และโลโก้เองได้ที่หน้าตั้งค่า',
    settings: [
      { key: 'time', label: 'เวลา (วินาที)', opts: [[20, '20'], [30, '30'], [45, '45']], def: 45 },
      { key: 'cards', label: 'จำนวนการ์ด', opts: [[12, '12 ใบ (6×2)'], [16, '16 ใบ'], [20, '20 ใบ']], def: 12 },
      { key: 'peek', label: 'แอบดูก่อนเริ่ม', opts: [[2, '2 วิ'], [1, '1 วิ'], [0, 'ไม่ดู']], def: 2 },
    ],
    extra(card) {
      const cfg = cfgGet();
      const save = () => A.store.set('lm:cfg', cfg);
      const strip = el('div', { class: 'row', id: 'lm-strip', style: { gap: '6px' } });
      const info = el('div', { class: 'small', id: 'lm-info' });
      const draw = () => {
        strip.innerHTML = '';
        cfg.photos.forEach((p) => strip.append(el('img', { src: p, style: { width: '44px', height: '44px', objectFit: 'cover', borderRadius: '8px', border: '2px solid var(--ink)' } })));
        info.textContent = (cfg.photos.length ? 'คลังรูปการ์ด ' + cfg.photos.length + '/30 รูป · แต่ละรอบสุ่มมาเล่นตามจำนวนคู่ (ถ้าไม่พอจะเติมภาพตัวอย่าง)' : 'ยังไม่มีภาพ ใช้ภาพตัวอย่างงานแต่ง') +
          ' · หลังการ์ด: ' + (cfg.back ? 'ภาพของคุณ' : 'มาตรฐาน') + ' · โลโก้: ' + (cfg.logo ? 'ภาพของคุณ' : cfg.brand || '-');
      };
      const picker = (id, multi, fn) => {
        const f = el('input', { type: 'file', accept: 'image/*', id, style: { display: 'none' }, multiple: multi });
        f.addEventListener('change', async () => {
          try { await fn([...f.files]); save(); draw(); } catch (e) { A.errors.push('lm: ' + e); }
          f.value = '';
        });
        return f;
      };
      const fPhotos = picker('lm-photos', true, async (files) => {
        for (const f of files) { if (cfg.photos.length >= 30) break; cfg.photos.push(squareDataUrl(await readImg(f), 300)); }
      });
      const fBack = picker('lm-back', false, async (files) => { if (files[0]) cfg.back = squareDataUrl(await readImg(files[0]), 300); });
      const fLogo = picker('lm-logo', false, async (files) => { if (files[0]) cfg.logo = fitDataUrl(await readImg(files[0]), 240); });
      const brand = el('input', { type: 'text', maxlength: '20', value: cfg.brand, id: 'lm-brand', placeholder: '33PHOTO' });
      brand.addEventListener('input', () => { cfg.brand = brand.value; save(); draw(); });
      card.append(
        el('div', { class: 'label' }, 'ภาพการ์ด / หลังการ์ด / โลโก้ ของงาน'),
        strip, info,
        el('div', { class: 'row' },
          el('button', { class: 'btn sm blush', type: 'button', id: 'lm-pick', onclick: () => fPhotos.click() }, 'อัปโหลดรูปการ์ด (หลายรูปได้)'),
          el('button', { class: 'btn sm cream', type: 'button', onclick: () => { cfg.photos = []; save(); draw(); } }, 'ล้างคลังรูป')),
        el('div', { class: 'row' },
          el('button', { class: 'btn sm cream', type: 'button', id: 'lm-pick-back', onclick: () => fBack.click() }, 'ภาพหลังการ์ด'),
          el('button', { class: 'btn sm cream', type: 'button', id: 'lm-pick-logo', onclick: () => fLogo.click() }, 'โลโก้'),
          el('button', { class: 'btn sm cream', type: 'button', onclick: () => { cfg.back = ''; cfg.logo = ''; save(); draw(); } }, 'ล้างหลังการ์ด/โลโก้')),
        el('div', { class: 'field' }, el('div', { class: 'label' }, 'ชื่อแบรนด์ (แสดงเมื่อไม่มีโลโก้)'), brand),
        fPhotos, fBack, fLogo);
      draw();
    },
    create(ctx) {
      const { host, S } = ctx;
      host.classList.add('lm');
      const cfg = cfgGet();
      const N = +S.cards, pairs = N / 2;
      // ภาพของงานก่อน แล้วเติมภาพตัวอย่างให้ครบ
      const faces = A.shuffle(cfg.photos.slice()).slice(0, pairs).map((p) => ({ img: p }));
      A.shuffle([...FACES.keys()]).forEach((k) => { if (faces.length < pairs) faces.push({ svg: FACES[k]() }); });
      const deck = A.shuffle([...faces.keys(), ...faces.keys()]);
      const cards = deck.map((sym) => ({ sym, matched: false, up: false }));
      let score = 0, streak = 0, best = 0, first = -1, locked = true, matched = 0;
      const grid = el('div', { class: 'abs mem', style: { left: '50%', top: '50%' } });
      const backBg = cfg.back ? 'background:#111 url(' + cfg.back + ') center/cover' : '';
      const brandNode = () => (cfg.logo ? el('img', { src: cfg.logo, class: 'lm-logo' }) : el('div', { class: 'lm-brand' }, cfg.brand || ''));
      const nodes = cards.map((c, i) => {
        const f = faces[c.sym];
        const back = el('div', { class: 'mface back lm-back', style: backBg ? { background: '#111 url(' + cfg.back + ') center/cover' } : {} });
        if (!cfg.back) back.append(brandNode());
        const front = el('div', { class: 'mface front lm-front' });
        front.innerHTML = f.img ? '<img src="' + f.img + '" alt="">' : f.svg;
        const n = el('div', { class: 'mcard', 'data-card': i, 'data-sym': c.sym }, back, front);
        ctx.tap(n, () => flip(i));
        grid.append(n);
        return n;
      });
      host.append(grid);
      const mark = el('div', { class: 'lm-mark' }, brandNode());
      host.append(mark);
      ctx.fit((w, h) => {
        let best = { s: 0, cols: 3 };
        for (let cols = 2; cols <= N; cols++) {
          const rows = Math.ceil(N / cols), s = Math.min((w - 20) / cols, (h - 56) / rows);
          if (s > best.s) best = { s, cols };
        }
        if (N === 12 && w >= h) { const s = Math.min((w - 20) / 6, (h - 56) / 2); if (s >= best.s * 0.85) best = { s, cols: 6 }; }
        const gap = 10, s = Math.floor(best.s), rows = Math.ceil(N / best.cols);
        grid.style.gridTemplateColumns = 'repeat(' + best.cols + ',' + (s - gap) + 'px)';
        grid.style.gridAutoRows = s - gap + 'px';
        grid.style.gap = gap + 'px';
        grid.style.transform = 'translate(-50%,-54%)';
        grid.style.width = best.cols * s - gap + 'px'; grid.style.height = rows * s - gap + 'px';
      });
      const setUp = (i, up) => { cards[i].up = up; nodes[i].classList.toggle('up', up); };
      const hud = () => ctx.hud.set({ score, extra: 'จับได้ ' + matched + '/' + pairs });
      function flip(i) {
        if (locked || cards[i].up || cards[i].matched) return;
        A.sfx('tick'); setUp(i, true);
        if (first < 0) { first = i; return; }
        const a = first, b = i; first = -1; locked = true;
        if (cards[a].sym === cards[b].sym) {
          ctx.after(300, () => {
            cards[a].matched = cards[b].matched = true; matched++; streak++; best = Math.max(best, streak);
            const gain = 20 + (streak - 1) * 10;
            score += gain; hud(); A.sfx('good');
            [a, b].forEach((k) => { nodes[k].classList.add('done'); A.fx.shine(nodes[k].querySelector('.front') || nodes[k]); const pc = A.fx.at(host, nodes[k]); A.fx.pop(host, pc.x, pc.y, null, '#F6C44B'); });
            const pa = A.fx.at(host, nodes[a]), pb = A.fx.at(host, nodes[b]);
            A.fx.float(host, (pa.x + pb.x) / 2, (pa.y + pb.y) / 2, '+' + gain, '#F6C44B', true);
            if (streak >= 2) A.fx.shout(host, 'COMBO ×' + streak, streak >= 4 ? '#F5A3B5' : '#F6C44B');
            locked = false;
            if (matched === pairs) {
              const bonus = Math.ceil(ctx.left) * 3;
              score += bonus; hud(); A.fx.confetti(host, 60); A.sfx('win'); A.fx.shout(host, 'ครบแล้ว! +' + bonus, '#F6C44B');
              locked = true; ctx.after(1200, () => ctx.end(score));
            }
          });
        } else {
          streak = 0;
          ctx.after(700, () => { A.sfx('bad'); setUp(a, false); setUp(b, false); A.fx.shake(grid, 5); locked = false; });
        }
      }
      A._lm = { cards, faces, get locked() { return locked; }, get score() { return score; } };
      hud();
      if (+S.peek > 0) {
        nodes.forEach((n) => n.classList.add('up'));
        ctx.after(S.peek * 1000, () => { nodes.forEach((n) => n.classList.remove('up')); locked = false; });
      } else locked = false;
      ctx.timer(S.time, () => ctx.end(score));
    },
  });
})();
