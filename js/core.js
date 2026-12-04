/* ตู้เกมสัมผัส — แกนกลาง: เครื่องมือ, ที่เก็บข้อมูล, สกอร์บอร์ด, เสียง */
(function () {
  'use strict';
  const A = (window.A = { games: [], timeScale: 1, errors: [] });

  window.addEventListener('error', (e) => A.errors.push(String(e.message) + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno));
  window.addEventListener('unhandledrejection', (e) => A.errors.push('promise: ' + String(e.reason)));

  // ---------- DOM ----------
  A.el = function (tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) {
      for (const k in props) {
        const v = props[k];
        if (v == null || v === false) continue;
        if (k === 'class') e.className = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
        else if (k === 'html') e.innerHTML = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const kid of kids.flat(3)) {
      if (kid == null || kid === false) continue;
      e.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return e;
  };

  // ---------- เครื่องมือเลข ----------
  A.rand = (a, b) => a + Math.random() * (b - a);
  A.randInt = (a, b) => Math.floor(A.rand(a, b + 1));
  A.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  A.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  A.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  A.shuffle = (a) => {
    const r = [...a];
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  };
  A.distSeg = function (px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  };

  // แบ่งโซนผู้เล่น: 2 คน = ซ้าย/ขวา (จอแนวนอน) หรือ บน/ล่าง (แนวตั้ง); 3-4 คน = สี่มุม
  A.zoneRects = function (n, w, h) {
    if (n <= 2) {
      return w >= h
        ? [{ x: 0, y: 0, w: w / 2, h, rot: 0 }, { x: w / 2, y: 0, w: w / 2, h, rot: 0 }]
        : [{ x: 0, y: 0, w, h: h / 2, rot: 180 }, { x: 0, y: h / 2, w, h: h / 2, rot: 0 }];
    }
    return [
      { x: 0, y: 0, rot: 180 }, { x: w / 2, y: 0, rot: 180 },
      { x: 0, y: h / 2, rot: 0 }, { x: w / 2, y: h / 2, rot: 0 },
    ].map((z) => ({ ...z, w: w / 2, h: h / 2 })).slice(0, n);
  };
  A.zoneOf = function (rects, x, y) {
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
    }
    return -1;
  };

  // ---------- ที่เก็บข้อมูล (localStorage ถ้าใช้ไม่ได้จะเก็บในหน่วยความจำ) ----------
  const mem = {};
  A.store = {
    get(k, d) {
      try {
        const r = localStorage.getItem('ta:' + k);
        if (r != null) return JSON.parse(r);
      } catch (e) { /* ใช้ค่าในหน่วยความจำ */ }
      return k in mem ? mem[k] : d;
    },
    // คืนค่า false ถ้าบันทึกลงเครื่องไม่ได้ (เช่น พื้นที่เต็ม) — ข้อมูลยังอยู่จนกว่าจะปิดแอป
    set(k, v) {
      mem[k] = v;
      try { localStorage.setItem('ta:' + k, JSON.stringify(v)); return true; } catch (e) {
        if (A.toast) A.toast('พื้นที่เก็บข้อมูลในเครื่องเต็ม ลบรูปในคลังบางรูปก่อน ไม่งั้นรูปล่าสุดจะหายเมื่อปิดแอป');
        return false;
      }
    },
    del(k) {
      delete mem[k];
      try { localStorage.removeItem('ta:' + k); } catch (e) { /* ไม่เป็นไร */ }
    },
  };

  // ---------- ตั้งค่าแอป ----------
  A.prefs = Object.assign({ sound: true, vibrate: true, lite: false, kiosk: false, theme: 'signature' }, A.store.get('prefs', {}));
  A.savePrefs = () => A.store.set('prefs', A.prefs);

  // ---------- เสียง/สั่น ----------
  let ac = null;
  function tone(freq, dur, type, vol, when) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square';
    o.frequency.value = freq;
    const t = ac.currentTime + (when || 0);
    g.gain.setValueAtTime(vol || 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  A.sfx = function (kind, arg) {
    try {
      if (A.prefs.vibrate && navigator.vibrate && (kind === 'bad' || kind === 'win')) navigator.vibrate(kind === 'bad' ? 50 : [40, 40, 80]);
      if (!A.prefs.sound) return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      if (kind === 'good') tone(740, 0.07, 'triangle', 0.08);
      else if (kind === 'bad') tone(150, 0.16, 'sawtooth', 0.06);
      else if (kind === 'tick') tone(520, 0.05, 'square', 0.03);
      else if (kind === 'go') [392, 523, 784].forEach((f, i) => tone(f, 0.12, 'square', 0.04, i * 0.07));
      else if (kind === 'combo') { const k = Math.min(arg || 3, 16); [0, 1, 2].forEach((i) => tone(523 * Math.pow(2, (k + i * 4) / 24), 0.09, 'triangle', 0.07, i * 0.06)); }
      else if (kind === 'beep') tone(arg === 1 ? 1046 : 880, 0.09, 'square', 0.035);
      else if (kind === 'win') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'triangle', 0.08, i * 0.1));
    } catch (e) { /* เสียงไม่ทำงานก็เล่นต่อได้ */ }
  };

  A.note = function (freq, dur) {
    try {
      if (!A.prefs.sound) return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      tone(freq, dur || 0.25, 'triangle', 0.09);
    } catch (e) { /* เสียงไม่ทำงานก็เล่นต่อได้ */ }
  };

  // ---------- ผู้เล่น ----------
  A.PLAYERS = [
    { color: 'var(--tomato)', on: 'var(--cream)' },
    { color: 'var(--teal)', on: 'var(--cream)' },
    { color: 'var(--mustard)', on: 'var(--ink)' },
    { color: 'var(--blue)', on: 'var(--cream)' },
  ];
  A.SW = [
    { name: 'แดง', c: 'var(--tomato)', g: '▲', on: 'var(--cream)' },
    { name: 'เขียว', c: 'var(--teal)', g: '■', on: 'var(--cream)' },
    { name: 'เหลือง', c: 'var(--mustard)', g: '●', on: 'var(--ink)' },
    { name: 'น้ำเงิน', c: 'var(--blue)', g: '◆', on: 'var(--cream)' },
  ];
  A.names = function () {
    const saved = A.store.get('names', []);
    return [0, 1, 2, 3].map((i) => (saved[i] && String(saved[i]).trim()) || 'ผู้เล่น ' + (i + 1));
  };

  // ---------- สกอร์บอร์ด ----------
  A.board = {
    list(id) {
      const l = A.store.get('sb:' + id, []);
      return Array.isArray(l) ? l : [];
    },
    top(id, n) {
      return this.list(id).slice(0, n || 10);
    },
    best(id) {
      const l = this.list(id);
      return l.length ? l[0].score : 0;
    },
    // คืนอันดับ (เริ่มที่ 1) ที่คะแนนนี้ได้ หรือ 0 ถ้าไม่ติด 10 อันดับ
    add(id, entry) {
      const l = this.list(id);
      l.push(entry);
      l.sort((a, b) => b.score - a.score || a.ts - b.ts);
      const keep = l.slice(0, 10);
      A.store.set('sb:' + id, keep);
      const idx = keep.indexOf(entry);
      return idx >= 0 ? idx + 1 : 0;
    },
    clear(id) {
      A.store.del('sb:' + id);
    },
  };

  A.register = (def) => A.games.push(def);
  A.byId = (id) => A.games.find((g) => g.id === id);
  A.fmtDate = function (ts) {
    const d = new Date(ts);
    const p = (n) => String(n).padStart(2, '0');
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  };
})();
