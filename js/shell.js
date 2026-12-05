/* ตู้เกมสัมผัส — เปลือกกลาง: หน้าหลัก, ตั้งค่าเกม, ลำดับการเล่น, สรุปผล, สกอร์บอร์ด */
(function () {
  'use strict';
  const { el } = A;
  const view = document.getElementById('view');
  const backBox = document.getElementById('back');
  const ttl = document.getElementById('ttl');
  const chip = document.getElementById('chip');
  let live = null; // เกมที่กำลังเล่น: { disposers, ended }

  function dispose(L) {
    const l = L || live;
    if (!l) return;
    l.disposers.splice(0).forEach((f) => {
      try { f(); } catch (e) { A.errors.push('dispose: ' + e); }
    });
  }
  function screen(fn) {
    dispose();
    live = null;
    document.body.classList.remove('playing');
    view.innerHTML = '';
    fn();
    if (A.show) A.show.swap();
  }
  A._screen = screen;

  // two-tap: ใช้ปุ่มที่ต้องแตะซ้ำเพื่อยืนยัน (กันเด็กกดโดน)
  function confirmBtn(label, armedLabel, cls, action) {
    let armed = false, timer = 0;
    const b = el('button', { class: 'btn sm ' + cls, type: 'button' }, label);
    b.addEventListener('click', () => {
      if (!armed) {
        armed = true;
        b.textContent = armedLabel;
        b.classList.remove('cream');
        timer = setTimeout(() => { armed = false; b.textContent = label; b.classList.add('cream'); }, 2200);
      } else {
        clearTimeout(timer);
        action();
      }
    });
    return b;
  }
  A.confirmBtn = confirmBtn;

  function setBar(o) {
    backBox.innerHTML = '';
    chip.innerHTML = '';
    ttl.textContent = o.title || '';
    if (o.back) {
      backBox.append(
        o.confirm
          ? confirmBtn('← ออก', 'แตะอีกครั้งเพื่อออก', 'cream', o.back)
          : el('button', { class: 'btn sm cream', type: 'button', onclick: o.back }, '← กลับ')
      );
    }
    if (o.gear) chip.append(el('button', { class: 'gear', type: 'button', id: 'go-games', 'aria-label': 'ตั้งค่าเปิด/ปิดเกม', onclick: () => A.guard(() => A.gamesScreen()), html: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>' }));
    if (o.player != null) {
      const P = A.PLAYERS[o.player.i];
      chip.append(el('span', { class: 'pchip', style: { background: P.color, color: P.on } }, o.player.name));
    }
  }

  // ---------- เครื่องมือแสดงผลร่วม ----------
  function settingsDefaults(g) {
    const saved = A.store.get('gs:' + g.id, {});
    const S = {};
    (g.settings || []).forEach((s) => {
      const ok = s.opts.some((o) => o[0] === saved[s.key]);
      S[s.key] = ok ? saved[s.key] : s.def;
    });
    return S;
  }
  function settingsTag(g, S) {
    return (g.settings || [])
      .map((s) => {
        const o = s.opts.find((x) => x[0] === S[s.key]);
        return o ? o[1] : '';
      })
      .filter(Boolean)
      .join(' · ');
  }

  function optRow(s, S, onChange) {
    const row = el('div', { class: 'row seg' });
    s.opts.forEach((o) => {
      const b = el('button', { class: 'opt' + (S[s.key] === o[0] ? ' on' : ''), type: 'button', 'data-k': s.key, 'data-v': String(o[0]) }, o[1]);
      b.addEventListener('click', () => {
        S[s.key] = o[0];
        row.querySelectorAll('.opt').forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
        onChange();
      });
      row.append(b);
    });
    return row;
  }

  // ---------- หน้าหลัก ----------
  A.home = function () {
    screen(() => {
      setBar({ title: '', gear: true });
      const off = A.store.get('games:off', []) || [];
      const vis = A.games.filter((x) => !off.includes(x.id));
      const f = vis.find((x) => x.id === 'spotdiff'), rest = vis.filter((x) => x !== f);
      const bestTxt = (g) => (A.board.best(g.id) ? 'สถิติ ' + A.board.best(g.id) : '');
      const card = (g, i) =>
        el('button', { class: 'gcard', type: 'button', 'data-game': g.id, style: { background: g.color, color: g.on }, onclick: () => A.setup(g.id) },
          el('div', { class: 'art', html: A.art.illus(g.id) }),
          el('div', { class: 'meta' },
            el('div', { class: 'label', style: { color: g.on, opacity: 0.75 } },
              g.kind === 'versus' ? g.min + '–' + g.max + ' คนพร้อมกัน' : '1–' + g.max + ' คน'),
            el('div', { class: 'title' }, g.title),
            el('div', { class: 'small', style: { color: g.on, opacity: 0.85 } }, g.desc),
            bestTxt(g) ? el('div', { class: 'label', style: { color: g.on, marginTop: '6px', opacity: 1 } }, '★ ' + bestTxt(g)) : null));
      view.append(
        el('div', { class: 'scroll' },
          el('div', { class: 'col' },
            el('div', { class: 'sign' },
              el('img', { class: 'logo', src: A.logoSrc ? A.logoSrc() : 'icons/logo.png', alt: 'โลโก้', draggable: 'false' }),
              el('div', { class: 'display' }, String(A.store.get('event:name', '') || '').trim() || 'ตู้เกมสัมผัส'),
              el('div', { class: 'small' }, vis.length + ' เกม · แตะอย่างเดียว · เล่นเดี่ยวหรือหลายคน')),
            f && el('button', { class: 'gcard feature', type: 'button', 'data-game': f.id, style: { background: f.color, color: f.on }, onclick: () => A.setup(f.id) },
              el('div', { class: 'art', html: A.art.rings }),
              el('div', { class: 'meta', style: { justifyContent: 'center' } },
                el('div', { class: 'label', style: { color: f.on, opacity: 0.8 } }, f.tag),
                el('div', { class: 'display' }, f.title.split(' ').map((w, k) => el('span', { class: 'nw' }, (k ? ' ' : '') + w))),
                el('div', { class: 'small', style: { color: f.on, opacity: 0.9 } }, f.desc),
                bestTxt(f) ? el('div', { class: 'label', style: { color: f.on, marginTop: '6px' } }, '★ ' + bestTxt(f)) : null)),
            el('div', { class: 'grid' }, rest.map(card)),
            el('div', { class: 'row' },
              el('button', { class: 'btn cream', type: 'button', id: 'go-board', onclick: () => A.scoreboard() }, 'สกอร์บอร์ด'),
              el('button', { class: 'btn cream', type: 'button', id: 'go-prefs', onclick: () => A.guard(() => A.prefsScreen()) }, 'ตั้งค่าแอป')))));
      if (A.show) A.show.enterHome();
    });
  };

  // ---------- หน้าตั้งค่าเกม ----------
  A.setup = function (id) {
    const g = A.byId(id);
    screen(() => {
      setBar({ title: g.title, back: A.home });
      const S = settingsDefaults(g);
      let n = A.clamp(A.store.get('n:' + id, g.min), g.min, g.max);
      const save = () => A.store.set('gs:' + id, S);
      const startBtn = el('button', { class: 'btn lg', type: 'button', id: 'start-btn' }, 'เริ่มเล่น');
      const hint = el('div', { class: 'small' });
      const checkReady = () => {
        const ok = !g.ready || g.ready();
        startBtn.disabled = !ok;
        hint.textContent = ok ? '' : g.readyHint || '';
      };
      const namesBox = el('div', { class: 'col', style: { gap: '8px' } });
      const renderNames = () => {
        namesBox.innerHTML = '';
        if (g.kind === 'solo' && n === 1) return;
        const cur = A.names();
        for (let i = 0; i < n; i++) {
          const P = A.PLAYERS[i];
          const inp = el('input', { type: 'text', maxlength: '14', value: cur[i], 'data-p': String(i), 'aria-label': 'ชื่อผู้เล่น ' + (i + 1) });
          inp.addEventListener('input', () => {
            const all = A.store.get('names', []);
            all[i] = inp.value;
            A.store.set('names', all);
          });
          namesBox.append(el('div', { class: 'row', style: { flexWrap: 'nowrap' } },
            el('span', { class: 'pchip', style: { background: P.color, color: P.on, flex: 'none' } }, i + 1), inp));
        }
      };
      const countRow = el('div', { class: 'row seg' });
      const renderCount = () => {
        countRow.innerHTML = '';
        for (let v = g.min; v <= g.max; v++) {
          const b = el('button', { class: 'opt' + (v === n ? ' on' : ''), type: 'button', 'data-n': String(v) }, String(v));
          b.addEventListener('click', () => { n = v; A.store.set('n:' + id, n); renderCount(); renderNames(); });
          countRow.append(b);
        }
      };
      renderCount(); renderNames();

      const settingsCard = el('div', { class: 'card col su-settings' },
        el('div', { class: 'label' }, 'ตั้งค่าเกม'));
      (g.settings || []).forEach((s) => {
        settingsCard.append(el('div', { class: 'field' }, el('div', { class: 'label' }, s.label), optRow(s, S, save)));
      });
      if (g.extra) g.extra(settingsCard, checkReady, S);

      // ซ้าย: ชื่อเกม วิธีเล่น ผู้เล่น ปุ่มเริ่ม — ขวา: ตั้งค่า (จอแนวนอนแบ่ง 2 คอลัมน์)
      const players = g.max > g.min
        ? el('div', { class: 'card col su-players' },
            el('div', { class: 'label' }, g.kind === 'solo' ? 'จำนวนผู้เล่น · สลับกันเล่นทีละคน' : 'จำนวนผู้เล่น · เล่นพร้อมกัน'),
            countRow, namesBox)
        : el('div', { class: 'card col su-players' }, el('div', { class: 'label' }, 'เล่นพร้อมกัน ' + g.min + ' คน'), namesBox);
      const actions = el('div', { class: 'su-actions' }, hint,
        el('div', { class: 'su-btns' },
          startBtn,
          g.studio ? null : el('button', { class: 'btn cream', type: 'button', onclick: () => A.scoreboard(id) }, 'สกอร์บอร์ด')));
      view.append(
        el('div', { class: 'scroll' },
          el('div', { class: 'col su' },
            el('div', { class: 'su-main col' },
              el('div', { class: 'su-head' },
                el('div', { class: 'su-art', style: { background: g.color }, html: A.art.illus(g.id) }),
                el('div', null,
                  el('div', { class: 'label' }, g.tag || (g.kind === 'solo' ? 'เล่นคนเดียว หรือสลับกันเล่น' : 'เล่นพร้อมกันบนจอเดียว')),
                  el('div', { class: 'display' }, g.title))),
              el('div', { class: 'card su-how' }, el('div', { class: 'label' }, 'วิธีเล่น'), el('div', { class: 'body' }, g.how)),
              players, actions),
            el('div', { class: 'su-side col' }, settingsCard))));
      startBtn.addEventListener('click', () => {
        save();
        A.start(g, S, n);
      });
      checkReady();
    });
  };

  // ---------- ลำดับการเล่น ----------
  A.start = function (g, S, n) {
    const run = { g, S: Object.assign({}, S), n, names: A.names().slice(0, n), cur: 0, scores: [], session: {} };
    if (g.studio) play(run);
    else if (g.kind === 'solo' && n > 1) readyScreen(run);
    else countdown(run);
  };

  function playerOf(run) {
    return run.g.kind === 'solo' && run.n > 1 ? { i: run.cur, name: run.names[run.cur] } : null;
  }

  function readyScreen(run) {
    screen(() => {
      setBar({ title: run.g.title, back: A.home });
      const P = A.PLAYERS[run.cur];
      view.append(
        el('div', { class: 'scroll' },
          el('div', { class: 'col', style: { alignItems: 'center', textAlign: 'center', paddingTop: '10vh' } },
            el('div', { class: 'label' }, 'ส่งเครื่องให้'),
            el('div', { class: 'display', style: { background: P.color, color: P.on, border: '3px solid var(--ink)', borderRadius: '20px', padding: '16px 30px', boxShadow: '0 7px 0 rgba(0,0,0,.45)', textShadow: 'none' } }, run.names[run.cur]),
            el('button', { class: 'btn lg ink', type: 'button', id: 'ready-btn', onclick: () => countdown(run) }, 'พร้อมแล้ว แตะเพื่อเริ่ม'))));
    });
  }

  function countdown(run) {
    screen(() => {
      const p = playerOf(run);
      setBar({ title: run.g.title, back: A.home, player: p });
      const b = el('b', null, '3');
      view.append(el('div', { class: 'count', id: 'count' },
        el('div', { class: 'cd-art', html: A.art.illus(run.g.id) }), b, el('div', { class: 'label' }, 'เตรียมตัว')));
      if (A.show) A.show.countTick(b);
      const L = { disposers: [], ended: false };
      live = L;
      let v = 3;
      A.sfx('tick');
      const id = setInterval(() => {
        v--;
        if (v <= 0) { clearInterval(id); play(run); }
        else { b.textContent = v; A.sfx('tick'); if (A.show) A.show.countTick(b); }
      }, A.countMs || 700);
      L.disposers.push(() => clearInterval(id));
    });
  }

  function play(run) {
    screen(() => {
      const g = run.g;
      const L = { disposers: [], ended: false };
      live = L;
      setBar({ title: g.title, back: A.home, confirm: !g.studio, player: playerOf(run) });
      document.body.classList.add('playing');
      const hs = el('div', { class: 'num', id: 'hs' }, '0');
      const he = el('div', { class: 'title', id: 'he' });
      const ht = el('div', { class: 'num', id: 'ht' }, '');
      const hb = el('i');
      const streakEl = el('b', { class: 'streak', id: 'streak' });
      const hud = el('div', { id: 'hud' },
        el('div', { class: 'hr' },
          el('div', null, el('div', { class: 'label' }, 'คะแนน'), el('div', { class: 'hsw' }, hs, streakEl)), he,
          el('div', { style: { textAlign: 'right' } }, el('div', { class: 'label' }, 'เวลา'), ht)),
        el('div', { class: 'bar' }, hb));
      const host = el('div', { id: 'host', class: (g.plain ? 'plain ' : '') + 'f-' + g.id });
      if (!g.hud) hud.style.display = 'none';
      view.append(hud, host);
      const juiceScore = A.juice.scorer(g, host, hs, streakEl);
      if (!g.studio) A.juice.start(g, host);

      const add = (f) => L.disposers.push(f);
      add(() => { L.dead = true; });
      const ctx = {
        fx: A.fx,
        alive: () => !L.dead && !L.ended,
        host, S: run.S, n: run.n, player: run.cur, names: run.names, session: run.session, left: 0,
        end(res) {
          if (L.ended) return;
          L.ended = true;
          dispose(L);
          // หมดเวลา: ค้างจอไว้ให้เห็นป้าย "หมดเวลา!" ครู่หนึ่งก่อนไปหน้าสรุป
          if (L.timeUp) {
            host.classList.add('over');
            setTimeout(() => { if (live === L) handleEnd(run, res); }, A.timeUpMs != null ? A.timeUpMs : 950);
          } else handleEnd(run, res);
        },
        hud: {
          set(o) {
            if ('score' in o) {
              const prev = +hs.textContent || 0, up = +o.score > prev;
              hs.textContent = o.score;
              if (+o.score !== prev) juiceScore(+o.score - prev);
              if (up) {
                A.fx.bump(hs);
                const now = performance.now();
                if (now - (hs._t || 0) > 280) {
                  hs._t = now;
                  const hb = hs.getBoundingClientRect(), pb = host.getBoundingClientRect();
                  A.fx.burst(host, Math.max(20, hb.left - pb.left + 16), 8, { n: 5, spread: 40, size: 8 });
                  A.fx.glow(host, +o.score - prev >= 5 ? 'var(--acc3)' : 'var(--acc2)');
                }
              }
            }
            if ('extra' in o) he.textContent = o.extra;
          },
        },
        every(ms, fn) {
          const id = setInterval(() => { if (!L.ended) fn(); }, ms);
          add(() => clearInterval(id));
          return id;
        },
        after(ms, fn) {
          const id = setTimeout(() => { if (!L.ended) fn(); }, ms);
          add(() => clearTimeout(id));
          return id;
        },
        loop(fn) {
          let raf, prev = performance.now();
          const f = (t) => {
            const dt = Math.min(0.05, (t - prev) / 1000);
            prev = t;
            if (L.ended) return;
            fn(dt);
            if (!L.ended) raf = requestAnimationFrame(f);
          };
          raf = requestAnimationFrame(f);
          add(() => cancelAnimationFrame(raf));
        },
        timer(sec, done) {
          const t0 = performance.now();
          let fin = false;
          const upd = (left) => {
            ctx.left = left;
            const t = Math.ceil(left);
            if (ht._v !== t) { ht._v = t; ht.textContent = t; A.juice.tick(host, ht, t); }
            hb.style.transform = 'translateX(' + -(1 - left / sec) * 100 + '%)';
            hb.style.opacity = left / sec < 0.25 ? '.9' : '1'; hb.classList.toggle('low', left / sec < 0.25);
          };
          upd(sec);
          const id = setInterval(() => {
            const left = Math.max(0, sec - ((performance.now() - t0) * A.timeScale) / 1000);
            upd(left);
            if (left <= 0 && !fin) { fin = true; clearInterval(id); L.timeUp = true; A.juice.timeUp(host); done(); L.timeUp = false; }
          }, 100);
          add(() => clearInterval(id));
        },
        fit(fn) {
          const ro = new ResizeObserver(() => fn(host.clientWidth, host.clientHeight));
          ro.observe(host);
          add(() => ro.disconnect());
          fn(host.clientWidth, host.clientHeight);
        },
        // รับการสัมผัส (หลายนิ้วได้ แยกด้วย p.id)
        drag(target, h) {
          const act = new Set();
          const pt = (e) => {
            const r = target.getBoundingClientRect();
            return { x: e.clientX - r.left, y: e.clientY - r.top, id: e.pointerId };
          };
          target.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            try { target.setPointerCapture(e.pointerId); } catch (_) { /* ไม่เป็นไร */ }
            act.add(e.pointerId);
            if (h.down) h.down(pt(e), e);
          });
          target.addEventListener('pointermove', (e) => {
            if (!act.has(e.pointerId)) return;
            if (h.move) h.move(pt(e), e);
          });
          const up = (e) => {
            if (!act.has(e.pointerId)) return;
            act.delete(e.pointerId);
            if (h.up) h.up(pt(e), e);
          };
          target.addEventListener('pointerup', up);
          target.addEventListener('pointercancel', up);
        },
        banner(text, color) {
          const b = el('div', { class: 'banner' }, el('div', { class: 'card', style: { background: color || 'var(--cream)' } }, text));
          host.append(b);
          return b;
        },
        tap(target, fn) {
          target.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(e); });
        },
      };
      try {
        g.create(ctx);
      } catch (e) {
        A.errors.push('create ' + g.id + ': ' + (e && e.stack ? e.stack : e));
        throw e;
      }
    });
  }

  function handleEnd(run, res) {
    const g = run.g;
    if (g.kind === 'versus') return finish(run, res.scores.map((v) => Math.max(0, Math.round(v))));
    run.scores.push(Math.max(0, Math.round(res)));
    if (run.scores.length < run.n) {
      run.cur += 1;
      readyScreen(run);
    } else finish(run, run.scores);
  }

  // ---------- สรุปผล ----------
  function finish(run, list) {
    const g = run.g;
    const tag = settingsTag(g, run.S);
    const ts = Date.now();
    const prevBest = A.board.best(g.id);
    // คะแนน 0 ไม่ลงสกอร์บอร์ด
    const ranks = list.map((score, i) => (score > 0 ? A.board.add(g.id, { name: run.names[i], score, ts: ts + i, tag }) : 0));
    screen(() => {
      setBar({ title: g.title, back: A.home });
      A.sfx('win');
      const top = Math.max(...list);
      const winners = list.map((v, i) => (v === top ? i : -1)).filter((i) => i >= 0);
      const headline = list.length === 1
        ? (list[0] > prevBest ? 'สถิติใหม่!' : 'จบเกม')
        : winners.length > 1 ? 'เสมอกัน' : run.names[winners[0]] + ' ชนะ';
      const won = top > 0 && (list.length > 1 ? winners.length === 1 : list[0] > prevBest);
      setTimeout(() => { if (won) A.fx.confetti(document.body, 90); }, 250);
      const order = list.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
      view.append(
        el('div', { class: 'scroll' },
          el('div', { class: 'col' },
            el('div', null, el('div', { class: 'label' }, 'ผลการเล่น'), el('div', { class: 'display', id: 'headline' }, headline)),
            order.map((o, k) => {
              const P = A.PLAYERS[o.i];
              return el('div', { class: 'card result-row', style: { background: P.color, color: P.on, display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
                el('div', null,
                  el('div', { class: 'label', style: { color: P.on } }, '#' + (k + 1) + (ranks[o.i] ? ' · ติดสกอร์บอร์ดอันดับ ' + ranks[o.i] : '')),
                  el('div', { class: 'title' }, list.length === 1 ? run.names[0] : run.names[o.i])),
                el('div', { class: 'display', style: { margin: 0 } }, o.v));
            }),
            el('div', { class: 'small' }, 'ตั้งค่าที่ใช้: ' + (tag || '—')),
            el('div', { class: 'row' },
              el('button', { class: 'btn', type: 'button', id: 'again-btn', onclick: () => A.start(g, run.S, run.n) }, 'เล่นอีกครั้ง'),
              el('button', { class: 'btn cream', type: 'button', onclick: () => A.scoreboard(g.id) }, 'สกอร์บอร์ด'),
              el('button', { class: 'btn cream', type: 'button', onclick: () => A.setup(g.id) }, 'เปลี่ยนตั้งค่า'),
              el('button', { class: 'btn cream', type: 'button', onclick: A.home }, 'หน้าหลัก')))));
      if (A.show) A.show.enterResult(won);
    });
  }

  // ---------- สกอร์บอร์ด ----------
  A.scoreboard = function (id) {
    screen(() => {
      setBar({ title: 'สกอร์บอร์ด', back: id ? () => A.setup(id) : A.home });
      let cur = id && !A.byId(id).studio ? id : A.games.find((x) => !x.studio).id;
      const tabs = el('div', { class: 'row' });
      const body = el('div', { class: 'card col', style: { gap: '12px' } });
      const draw = () => {
        const g = A.byId(cur);
        tabs.querySelectorAll('.opt').forEach((b) => b.classList.toggle('on', b.dataset.id === cur));
        body.innerHTML = '';
        const list = A.board.top(cur, 10);
        body.append(el('div', { class: 'title' }, g.title));
        if (!list.length) body.append(el('div', { class: 'small', id: 'sb-empty' }, 'ยังไม่มีคะแนน เล่นเลย!'));
        else {
          body.append(el('table', { class: 'sb', id: 'sb-table' },
            el('tr', null, el('th', null, '#'), el('th', null, 'ชื่อ'), el('th', null, 'ตั้งค่า'), el('th', null, 'เมื่อ'), el('th', { style: { textAlign: 'right' } }, 'คะแนน')),
            list.map((e, i) => el('tr', null, el('td', null, i + 1), el('td', null, e.name), el('td', { class: 'small' }, e.tag || ''), el('td', { class: 'small' }, A.fmtDate(e.ts)), el('td', { class: 'r' }, e.score)))));
          body.append(el('div', null, A.confirmBtn('ล้างสกอร์บอร์ดเกมนี้', 'แตะอีกครั้งเพื่อล้าง', 'cream', () => A.guard(() => { A.board.clear(cur); draw(); }))));
        }
      };
      A.games.filter((x) => !x.studio).forEach((g) => {
        tabs.append(el('button', { class: 'opt', type: 'button', 'data-id': g.id, onclick: () => { cur = g.id; draw(); } }, g.title));
      });
      const tools = el('div', { class: 'row' },
        el('button', { class: 'btn sm', type: 'button', id: 'sb-img', onclick: () => A.exportBoard(cur) }, 'บันทึกเป็นรูป (เกมนี้)'),
        el('button', { class: 'btn sm cream', type: 'button', id: 'sb-img-all', onclick: () => A.exportBoard(null) }, 'รูปสรุปทุกเกม'),
        A.confirmBtn('ล้างอันดับทั้งงาน', 'แตะอีกครั้งเพื่อล้างทุกเกม', 'cream', () => A.guard(() => { A.games.forEach((g) => A.board.clear(g.id)); draw(); })));
      view.append(el('div', { class: 'scroll' }, el('div', { class: 'col' }, tabs, body, tools)));
      draw();
    });
  };

  // ---------- เลือกเปิด/ปิดเกมที่แสดงในตู้ ----------
  A.gamesScreen = function () {
    screen(() => {
      setBar({ title: 'เลือกเกมในตู้', back: A.home });
      const off = new Set(A.store.get('games:off', []) || []);
      const total = A.games.length, count = () => total - off.size;
      const msg = el('div', { class: 'gm-count', id: 'gm-msg' });
      const tiles = new Map();
      const sync = () => {
        tiles.forEach((t, id) => {
          const on = !off.has(id);
          t.classList.toggle('off', !on);
          t.setAttribute('aria-pressed', on ? 'true' : 'false');
          t.querySelector('.sw b').textContent = on ? 'เปิด' : 'ปิด';
        });
        msg.innerHTML = '<b>' + count() + '</b> / ' + total + ' เกมเปิดอยู่';
      };
      const grid = el('div', { class: 'gm-grid' }, A.games.map((g) => {
        const t = el('button', { class: 'gm-tile', type: 'button', 'data-g': g.id, style: { background: g.color, color: g.on },
          onclick: () => { if (off.has(g.id)) off.delete(g.id); else off.add(g.id); sync(); A.sfx('tick'); } },
          el('div', { class: 'gm-art', html: A.art.illus(g.id) }),
          el('div', { class: 'gm-name' }, g.title),
          el('div', { class: 'sw' }, el('i'), el('b')));
        tiles.set(g.id, t);
        return t;
      }));
      sync();
      view.append(el('div', { class: 'scroll' }, el('div', { class: 'col gm-wrap' },
        el('div', { class: 'gm-head' },
          el('div', null, el('div', { class: 'label' }, 'ตั้งค่าตู้เกม'), el('div', { class: 'title' }, 'เลือกเกมที่จะให้แขกเล่น'), msg),
          el('div', { class: 'gm-actions' },
            el('button', { class: 'btn sm cream', type: 'button', id: 'gm-all', onclick: () => { off.clear(); sync(); } }, 'เปิดทุกเกม'),
            el('button', { class: 'btn sm teal', type: 'button', id: 'gm-save', onclick: () => {
              if (count() < 1) { msg.textContent = 'ต้องเปิดอย่างน้อย 1 เกม'; return; }
              A.store.set('games:off', [...off]); A.sfx('good'); A.home();
            } }, 'บันทึก'))),
        grid,
        el('div', { class: 'small', style: { textAlign: 'center' } }, 'แตะการ์ดเพื่อเปิด/ปิด แล้วกด "บันทึก" เพื่อใช้งาน'))));
    });
  };

  // ---------- โหมดลื่นสุด / โหมดตู้ ----------
  let wake = null;
  A.applyPrefs = function () {
    document.body.classList.toggle('lite', !!A.prefs.lite);
    document.body.classList.toggle('kiosk', !!A.prefs.kiosk);
  };
  A.setKiosk = async function (on) {
    A.prefs.kiosk = on; A.savePrefs(); A.applyPrefs();
    try {
      if (on) {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) await document.documentElement.requestFullscreen();
        if (navigator.wakeLock) wake = await navigator.wakeLock.request('screen');
      } else {
        if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
        if (wake) { await wake.release(); wake = null; }
      }
    } catch (e) { /* อุปกรณ์ไม่รองรับ ข้ามไป */ }
  };

  // ---------- ตั้งค่าแอป ----------
  A.prefsScreen = function () {
    screen(() => {
      setBar({ title: 'ตั้งค่าแอป', back: A.home });
      const toggle = (key, label) => {
        const b = el('button', { class: 'opt' + (A.prefs[key] ? ' on' : ''), type: 'button', id: 'pref-' + key }, A.prefs[key] ? 'เปิด' : 'ปิด');
        b.addEventListener('click', () => {
          A.prefs[key] = !A.prefs[key];
          A.savePrefs();
          b.textContent = A.prefs[key] ? 'เปิด' : 'ปิด';
          b.classList.toggle('on', A.prefs[key]);
          A.sfx('good');
        });
        return el('div', { class: 'row', style: { justifyContent: 'space-between' } }, el('div', { class: 'body' }, label), b);
      };
      const install = el('div', { class: 'col', style: { gap: '8px' } });
      const drawInstall = () => {
        install.innerHTML = '';
        install.append(el('div', { class: 'label' }, 'ติดตั้งเป็นแอป'));
        if (A.installEvt) {
          install.append(el('button', { class: 'btn teal', type: 'button', id: 'install-btn', onclick: async () => {
            try { A.installEvt.prompt(); await A.installEvt.userChoice; } catch (e) { /* ไม่เป็นไร */ }
            A.installEvt = null; drawInstall();
          } }, 'ติดตั้งแอปเลย'));
        }
        install.append(el('div', { class: 'small' },
          'Android (Chrome): เมนู ⋮ → “ติดตั้งแอป” หรือ “เพิ่มลงในหน้าจอหลัก”\niOS (Safari): ปุ่มแชร์ → “เพิ่มลงในหน้าจอโฮม”\nเมื่อติดตั้งแล้วจะเปิดเต็มจอเหมือนแอปจริง'));
        install.lastChild.style.whiteSpace = 'pre-line';
      };
      drawInstall();
      view.append(el('div', { class: 'scroll' }, el('div', { class: 'col' },
        A.prefsExtras(),
        el('div', { class: 'card col', style: { gap: '14px' } }, el('div', { class: 'label' }, 'เสียงและการสั่น'), toggle('sound', 'เสียงเอฟเฟกต์'), toggle('vibrate', 'สั่นเมื่อพลาด/ชนะ (ถ้าเครื่องรองรับ)')),
        el('div', { class: 'card col', style: { gap: '14px' } }, el('div', { class: 'label' }, 'ความลื่นไหล / โหมดตู้'),
          el('div', { class: 'row', style: { justifyContent: 'space-between' } }, el('div', { class: 'body' }, 'โหมดลื่นสุด (ลดเอฟเฟกต์หนัก)'),
            el('button', { class: 'opt' + (A.prefs.lite ? ' on' : ''), type: 'button', id: 'pref-lite', onclick: (e) => { A.prefs.lite = !A.prefs.lite; A.savePrefs(); A.applyPrefs(); e.currentTarget.textContent = A.prefs.lite ? 'เปิด' : 'ปิด'; e.currentTarget.classList.toggle('on', A.prefs.lite); } }, A.prefs.lite ? 'เปิด' : 'ปิด')),
          el('div', { class: 'row', style: { justifyContent: 'space-between' } }, el('div', { class: 'body' }, 'โหมดตู้ (เต็มจอ ไม่ดับจอ ซ่อนเคอร์เซอร์)'),
            el('button', { class: 'opt' + (A.prefs.kiosk ? ' on' : ''), type: 'button', id: 'pref-kiosk', onclick: async (e) => { const b = e.currentTarget; await A.setKiosk(!A.prefs.kiosk); b.textContent = A.prefs.kiosk ? 'เปิด' : 'ปิด'; b.classList.toggle('on', A.prefs.kiosk); } }, A.prefs.kiosk ? 'เปิด' : 'ปิด')),
          el('div', { class: 'small' }, 'ถ้าเครื่องช้า ระบบจะเปิดโหมดลื่นสุดให้เองเมื่อพบว่าภาพกระตุก')),
        el('div', { class: 'card' }, install),
        el('div', { class: 'card col', style: { gap: '10px' } }, el('div', { class: 'label' }, 'ข้อมูล'),
          el('div', { class: 'small' }, 'คะแนน ชื่อผู้เล่น และการตั้งค่าทุกเกมถูกเก็บไว้ในเครื่องนี้'),
          el('div', null, A.confirmBtn('ล้างข้อมูลทั้งหมด', 'แตะอีกครั้งเพื่อล้างทั้งหมด', 'cream', () => {
            A.games.forEach((g) => { A.board.clear(g.id); A.store.del('gs:' + g.id); A.store.del('n:' + g.id); });
            A.store.del('names'); A.store.del('spot:cfg'); A.store.del('spot:photo');
            A.home();
          }))))));
    });
  };
})();
