/* ความอลังการ: ฉากหลังเคลื่อนไหว ประกายตอนแตะ เปลี่ยนหน้า ฉากเข้าหน้าหลัก ดอกไม้ไฟตอนชนะ
   ทุกอย่างใช้ transform/opacity ล้วน และปิดเองในโหมดประหยัด/ระหว่างเล่น */
(function () {
  'use strict';
  const { el, rand } = A;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const calm = () => reduce() || A.prefs.lite;
  const GOLD = ['#F6C44B', '#FFF3DA', '#E5402A', '#F5A3B5', '#3B7DD8', '#1E8A78'];

  // ---------- ฉากหลัง: ลำแสงหมุน + กลีบ/หัวใจ/ประกายลอยขึ้น ----------
  const HEART = 'M12 21 3.5 12.6A5.2 5.2 0 0 1 12 6.4a5.2 5.2 0 0 1 8.5 6.2z';
  const STAR = 'M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z';
  const PETAL = 'M12 2C18 8 18 16 12 22 6 16 6 8 12 2z';
  function buildStage() {
    if (document.getElementById('stage')) return;
    const st = el('div', { id: 'stage', 'aria-hidden': 'true' },
      el('i', { class: 'beam b1' }), el('i', { class: 'beam b2' }));
    const kinds = [[HEART, '#F5A3B5'], [STAR, '#F6C44B'], [PETAL, '#FFF3DA'], [STAR, '#FFF3DA'], [HEART, '#E5402A'], [PETAL, '#F5A3B5']];
    for (let i = 0; i < 16; i++) {
      const [d, c] = kinds[i % kinds.length], s = rand(10, 26);
      st.append(el('svg', {
        class: 'fl', viewBox: '0 0 24 24', width: s, height: s,
        style: { left: (i * 6.4 + rand(-3, 3)) + '%', animationDuration: rand(14, 26) + 's', animationDelay: -rand(0, 24) + 's', '--sw': rand(-40, 40) + 'px', '--rt': rand(-200, 200) + 'deg' },
        html: '<path d="' + d + '" fill="' + c + '" fill-opacity=".55"/>',
      }));
    }
    document.body.prepend(st);
  }

  // ---------- ประกายตอนแตะ (หน้าเมนูเท่านั้น) ----------
  let box = null, lastTap = 0;
  function tapSpark(e) {
    if (calm() || document.body.classList.contains('playing')) return;
    const t = performance.now();
    if (t - lastTap < 140) return;
    lastTap = t;
    if (!box) { box = el('div', { style: { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 70, overflow: 'hidden' } }); document.body.append(box); }
    A.fx.burst(box, e.clientX, e.clientY, { n: 5, spread: 42, size: 9, colors: GOLD });
  }

  // ---------- ดอกไม้ไฟ ----------
  A.fx.fireworks = function (parent, rounds) {
    if (reduce() || !parent) return;
    const b = el('div', { style: { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 61, overflow: 'hidden' } });
    parent.append(b);
    const W = innerWidth, H = innerHeight, n = A.prefs.lite ? 2 : rounds || 6;
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        const x = rand(W * 0.15, W * 0.85), y = rand(H * 0.12, H * 0.5);
        const cols = [GOLD[i % GOLD.length], '#FFF3DA', GOLD[(i + 2) % GOLD.length]];
        // จรวดพุ่งขึ้น
        const r = el('div', { style: { position: 'absolute', left: x - 3 + 'px', top: H + 'px', width: '6px', height: '26px', borderRadius: '3px', background: 'linear-gradient(#FFF3DA,rgba(246,196,75,0))' } });
        b.append(r);
        const a = r.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + (y - H) + 'px)', opacity: 1 }], { duration: 420, easing: 'ease-out' });
        a.onfinish = () => {
          r.remove();
          A.fx.burst(b, x, y, { n: 22, spread: rand(90, 140), size: 11, colors: cols });
          A.fx.ring(b, x, y, cols[0], 60);
        };
      }, i * 330 + rand(0, 120));
    }
    setTimeout(() => b.remove(), n * 330 + 2200);
  };

  // ---------- เข้าหน้าหลัก: ป้ายไฟแวบ + การ์ดเด้งทีละใบ ----------
  function enterHome() {
    if (reduce()) return;
    const cards = [...document.querySelectorAll('#view .gcard')];
    const sign = document.querySelector('#view .sign');
    if (sign) sign.animate([{ transform: 'scale(.9)', opacity: 0 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' });
    if (calm()) return;
    cards.forEach((c, i) => {
      c.animate([
        { transform: 'translateY(46px) scale(.82) rotate(' + (i % 2 ? 3 : -3) + 'deg)', opacity: 0 },
        { transform: 'translateY(-6px) scale(1.03) rotate(0)', opacity: 1, offset: 0.7 },
        { transform: 'translateY(0) scale(1)', opacity: 1 },
      ], { duration: 520, delay: 160 + Math.min(i, 10) * 55, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
      const art = c.querySelector('.art svg');
      if (art) art.animate([{ transform: 'scale(.6) rotate(-10deg)' }, { transform: 'scale(1.08) rotate(3deg)', offset: 0.7 }, { transform: 'scale(1) rotate(0)' }],
        { duration: 700, delay: 320 + Math.min(i, 10) * 55, easing: 'ease-out', fill: 'backwards' });
    });
  }

  // ---------- หน้าสรุปผล: แถวเด้งเข้า + ลำแสงหลังหัวข้อ + ตัวเลขกระแทก ----------
  function enterResult(win) {
    const v = document.getElementById('view');
    const head = document.getElementById('headline');
    if (head && win && !calm()) {
      const rays = el('i', { class: 'rays' });
      head.parentNode.style.position = 'relative';
      head.parentNode.prepend(rays);
    }
    if (reduce()) return;
    if (head) head.animate([{ transform: 'scale(.3) rotate(-6deg)', opacity: 0 }, { transform: 'scale(1.18) rotate(2deg)', opacity: 1, offset: 0.55 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,.9,.3,1)' });
    [...v.querySelectorAll('.result-row')].forEach((r, i) => {
      r.animate([{ transform: 'translateX(' + (i % 2 ? 80 : -80) + 'px) scale(.9)', opacity: 0 }, { transform: 'translateX(0) scale(1)', opacity: 1 }], { duration: 480, delay: 300 + i * 140, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' });
      const n = r.querySelector('.display');
      if (n) n.animate([{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'scale(.9)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)' }], { duration: 520, delay: 520 + i * 140, easing: 'ease-out', fill: 'backwards' });
    });
    if (win) A.fx.fireworks(document.body, 6);
  }

  // ---------- นับถอยหลัง: เลขกระแทก + คลื่น + ภาพเกม ----------
  function countTick(b) {
    if (reduce() || !b) return;
    b.animate([{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: 0.55 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' });
    const host = b.parentNode;
    if (host && !calm()) {
      const r = host.getBoundingClientRect();
      A.fx.ring(host, r.width / 2, r.height * 0.42, '#F6C44B', 120);
      A.fx.burst(host, r.width / 2, r.height * 0.42, { n: 14, spread: 130, size: 11, colors: GOLD });
    }
  }

  // ---------- เปลี่ยนหน้า ----------
  function swap() {
    if (reduce()) return;
    const v = document.getElementById('view');
    v.animate([{ opacity: 0, transform: 'translateY(18px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
  }

  A.show = { enterHome, enterResult, countTick, swap, buildStage };
  buildStage();
  addEventListener('pointerdown', tapSpark, { passive: true });
})();
