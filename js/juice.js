/* ความสนุกระหว่างเล่น (ใช้ร่วมทุกเกม): เริ่ม!, คอมโบต่อเนื่อง, 5 วินาทีสุดท้าย, หมดเวลา!
   ใช้ transform/opacity เท่านั้น ลดเองในโหมดลื่นสุด */
(function () {
  'use strict';
  const { el, rand } = A;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lite = () => A.prefs.lite || reduce();
  const VK = { '--acc': 'acc', '--acc2': 'acc2', '--acc3': 'acc3' };
  const css = (k, d) => (A.theme && A.theme.v && A.theme.v[VK[k]]) || d;
  // เกมที่มีระบบคอมโบของตัวเองอยู่แล้ว ไม่ซ้อนป้ายคอมโบกลาง
  const OWN_COMBO = ['match3', 'lovematch', 'memory', 'mathrush', 'dressup', 'wheel', 'cake'];

  // ป้ายใหญ่แบบตัวอักษรนีออน (บน body ไม่บังการแตะ)
  function banner(text, sub, color, ms) {
    const b = el('div', { class: 'jc-banner' }, el('b', { style: { '--c': color } }, text), sub ? el('span', null, sub) : null);
    document.body.append(b);
    if (reduce()) { setTimeout(() => b.remove(), ms || 800); return; }
    const a = b.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.72 }, { opacity: 0 }], { duration: ms || 900 });
    a.onfinish = () => b.remove();
    b.firstChild.animate([
      { transform: 'scale(2.6) skewX(-8deg)', letterSpacing: '18px' },
      { transform: 'scale(.92) skewX(-8deg)', letterSpacing: '2px', offset: 0.3 },
      { transform: 'scale(1) skewX(-8deg)', letterSpacing: '4px', offset: 0.45 },
      { transform: 'scale(1.06) skewX(-8deg)', letterSpacing: '6px' },
    ], { duration: ms || 900, easing: 'cubic-bezier(.2,.9,.3,1)' });
  }

  function start(g, host) {
    const c = css('--acc', '#FF1744');
    banner('เริ่ม!', g.title, c, 760);
    A.sfx('go');
    if (!lite()) requestAnimationFrame(() => {
      const r = host.getBoundingClientRect();
      A.fx.ring(host, r.width / 2, r.height / 2, c, Math.min(r.width, r.height) * 0.35);
    });
  }

  // ---------- คอมโบ: ได้คะแนนติดกันภายใน 1.3 วินาที ----------
  function scorer(g, host, hs, streakEl) {
    let streak = 0, last = 0, best = 0;
    const own = OWN_COMBO.includes(g.id);
    const MARKS = { 3: 'ดี!', 5: 'สุดยอด!', 8: 'ร้อนแรง!', 12: 'ไร้เทียมทาน!', 16: 'ตำนาน!' };
    return function (delta) {
      const now = performance.now();
      if (delta <= 0) { streak = 0; streakEl.classList.remove('on'); return; }
      streak = now - last < 1300 ? streak + 1 : 1;
      last = now;
      best = Math.max(best, streak);
      if (own) return;
      if (streak >= 2) {
        streakEl.textContent = '×' + streak;
        streakEl.classList.add('on');
        if (!reduce()) streakEl.animate([{ transform: 'scale(1.6) rotate(-8deg)' }, { transform: 'scale(1) rotate(0)' }], { duration: 260, easing: 'cubic-bezier(.2,1.6,.4,1)' });
        clearTimeout(streakEl._t);
        streakEl._t = setTimeout(() => streakEl.classList.remove('on'), 1300);
      }
      if (MARKS[streak]) {
        A.sfx('combo', streak);
        const r = host.getBoundingClientRect();
        A.fx.shout(host, MARKS[streak] + ' ×' + streak, streak >= 8 ? css('--acc3', '#FF2680') : css('--acc2', '#00D9FF'));
        if (!lite()) A.fx.burst(host, r.width / 2, r.height / 2, { n: 10 + streak, spread: Math.min(r.width, r.height) * 0.4, size: 11 });
      }
    };
  }

  // ---------- 5 วินาทีสุดท้าย ----------
  function tick(host, ht, t) {
    if (t > 5 || t <= 0) return;
    A.sfx('beep', t);
    ht.classList.add('hurry');
    if (!reduce()) ht.animate([{ transform: 'scale(1.7)', color: css('--acc', '#FF1744') }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,1.4,.4,1)' });
    if (!lite()) {
      const v = el('div', { class: 'jc-hurry' });
      host.append(v);
      const a = v.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' });
      a.onfinish = () => v.remove();
    }
  }
  function timeUp(host) {
    banner('หมดเวลา!', null, css('--acc2', '#00D9FF'), 950);
    A.sfx('beep', 1);
    if (host && !reduce()) host.animate([{ filter: 'none' }, { filter: 'saturate(.3) brightness(.7)' }], { duration: 500, fill: 'forwards' });
  }

  A.juice = { start, scorer, tick, timeUp, banner };
})();
