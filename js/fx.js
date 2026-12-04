/* เอฟเฟกต์ภาพตอนเล่น: ประกายแตก ตัวเลขลอย คลื่น สั่นจอ confetti (ใช้ Web Animations ล้วน ไม่ค้างใน DOM) */
(function () {
  'use strict';
  const { el, rand } = A;
  const COLORS = ['#E5402A', '#F6C44B', '#1E8A78', '#3B7DD8', '#F5A3B5', '#FFF3DA'];
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SHAPES = ['polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)', 'polygon(50% 100%,0 40%,10% 10%,30% 0,50% 22%,70% 0,90% 10%,100% 40%)', 'polygon(50% 0,100% 100%,0 100%)'];
  const themed = () => (A.theme && A.theme.pal) || COLORS;
  const kill = (node, anim) => { anim.onfinish = anim.oncancel = () => node.remove(); };

  const fx = {
    // ประกายกระจาย (วงกลม/ดาวสี่แฉก) จากจุดหนึ่ง
    burst(host, x, y, o = {}) {
      if (reduce() || !host) return;
      const n = A.prefs.lite ? Math.min(5, Math.ceil((o.n || 10) / 2)) : o.n || 10, cols = o.colors || themed(), spread = o.spread || 70, size = o.size || 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rand(-0.3, 0.3), d = rand(spread * 0.5, spread), s = rand(size * 0.6, size * 1.2);
        const p = el('div', { class: 'abs none', style: {
          left: x - s / 2 + 'px', top: y - s / 2 + 'px', width: s + 'px', height: s + 'px', zIndex: 18,
          background: cols[i % cols.length], border: '1.5px solid #1A1410', borderRadius: i % 3 === 0 ? '2px' : '50%',
          clipPath: o.shapes !== false && i % 2 ? SHAPES[(i >> 1) % SHAPES.length] : 'none' } });
        host.append(p);
        kill(p, p.animate([
          { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
          { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 14) + 'px) scale(.2) rotate(' + rand(-200, 200) + 'deg)', opacity: 0 },
        ], { duration: rand(420, 640), easing: 'cubic-bezier(.2,.7,.3,1)' }));
      }
    },
    // คลื่นวงแหวน
    ring(host, x, y, color, size) {
      if (reduce() || !host || A.prefs.lite) return;
      const s = size || 50;
      const r = el('div', { class: 'abs none', style: { left: x - s / 2 + 'px', top: y - s / 2 + 'px', width: s + 'px', height: s + 'px', borderRadius: '50%', border: '4px solid ' + (color || '#F6C44B'), zIndex: 17 } });
      host.append(r);
      kill(r, r.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(2.2)', opacity: 0 }], { duration: 480, easing: 'ease-out' }));
    },
    // ตัวเลข/ข้อความลอยขึ้น เด้งตอนเริ่ม
    float(host, x, y, text, color, big) {
      if (!host) return;
      const t = el('div', { class: 'pop', style: { left: x + 'px', top: y + 'px', color: color || 'var(--mustard)', fontSize: big ? '34px' : '24px', transform: 'translate(-50%,-50%)', transition: 'none', whiteSpace: 'nowrap' } }, text);
      host.append(t);
      if (reduce()) { setTimeout(() => t.remove(), 600); return; }
      kill(t, t.animate([
        { transform: 'translate(-50%,-30%) scale(.3)', opacity: 0 },
        { transform: 'translate(-50%,-70%) scale(1.25)', opacity: 1, offset: 0.25 },
        { transform: 'translate(-50%,-130%) scale(1)', opacity: 1, offset: 0.7 },
        { transform: 'translate(-50%,-190%) scale(.9)', opacity: 0 },
      ], { duration: big ? 1000 : 780, easing: 'ease-out' }));
    },
    shake(host, amp) {
      if (reduce() || !host) return;
      const a = amp || 6;
      host.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + -a + 'px,' + a / 2 + 'px)' }, { transform: 'translate(' + a + 'px,' + -a / 2 + 'px)' },
        { transform: 'translate(' + -a / 2 + 'px,0)' }, { transform: 'translate(0,0)' }], { duration: 280 });
    },
    flash(host, color) {
      if (reduce() || !host || A.prefs.lite) return;
      const f = el('div', { class: 'fill none', style: { background: color || '#fff', zIndex: 16, opacity: 0 } });
      host.append(f);
      kill(f, f.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 300 }));
    },
    // ตัวเลขคะแนนใน HUD เด้ง
    bump(node) {
      if (reduce() || !node) return;
      node.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)', color: '#fff' }, { transform: 'scale(1)' }], { duration: 240, easing: 'ease-out' });
    },
    // กระดาษสีร่วงเต็มจอ
    confetti(parent, n) {
      if (reduce() || !parent) return;
      const box = el('div', { style: { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 60, overflow: 'hidden' } });
      parent.append(box);
      const W = window.innerWidth, H = window.innerHeight, pal = themed();
      for (let i = 0; i < (A.prefs.lite ? Math.ceil((n || 60) / 3) : n || 60); i++) {
        const w = rand(7, 13), h = rand(10, 18), x0 = rand(0, W);
        const p = el('div', { style: { position: 'absolute', left: x0 + 'px', top: '-20px', width: w + 'px', height: h + 'px', background: pal[i % pal.length], borderRadius: '2px' } });
        box.append(p);
        p.animate([
          { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
          { transform: 'translate(' + rand(-80, 80) + 'px,' + H * 1.05 + 'px) rotate(' + rand(360, 1080) + 'deg)', opacity: 1 },
        ], { duration: rand(1700, 3200), delay: rand(0, 700), easing: 'cubic-bezier(.3,.2,.6,1)', fill: 'forwards' });
      }
      setTimeout(() => box.remove(), 4200);
    },
    // ฉลองคะแนน: ประกาย+วงแหวน+ตัวเลข ที่จุดหนึ่ง (ใช้ได้ทุกเกม)
    pop(host, x, y, text, color) {
      if (!host) return;
      fx.burst(host, x, y, { n: 12, spread: 70, size: 10, shapes: true, colors: color ? [color, '#FFF3DA', '#F6C44B'] : null });
      fx.ring(host, x, y, color || '#F6C44B', 46);
      if (text) fx.float(host, x, y - 16, text, color || '#F6C44B', true);
    },
    // ขอบจอเรืองแสงสั้นๆ ตอนได้คะแนน
    glow(host, color) {
      if (reduce() || !host || A.prefs.lite) return;
      const f = el('div', { class: 'fill none', style: { zIndex: 15, boxShadow: 'inset 0 0 26px 3px ' + (color || '#F6C44B'), opacity: 0, borderRadius: 'inherit' } });
      host.append(f);
      kill(f, f.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 380 }));
    },
    // ตัวหนังสือใหญ่กลางสนาม (COMBO / ดีมาก)
    shout(host, text, color) {
      if (!host) return;
      const b = el('div', { class: 'abs none center', style: { inset: 0, zIndex: 19 } },
        el('div', { class: 'shout', style: { color: color || '#F6C44B' } }, text));
      host.append(b);
      if (reduce()) { setTimeout(() => b.remove(), 600); return; }
      kill(b, b.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 900 }));
      b.firstChild.animate([{ transform: 'scale(.4) rotate(-8deg)' }, { transform: 'scale(1.15) rotate(-4deg)', offset: 0.25 }, { transform: 'scale(1) rotate(-4deg)' }], { duration: 900, easing: 'ease-out' });
    },
  };
  // ค้อนทุบ (ตีตัวตุ่น)
  const HAMMER = '<svg viewBox="0 0 100 100"><rect x="44" y="34" width="12" height="62" rx="5" fill="#8A5A36" stroke="#1A1410" stroke-width="4"/><rect x="14" y="8" width="72" height="34" rx="9" fill="var(--acc,#E5402A)" stroke="#1A1410" stroke-width="5"/><rect x="20" y="13" width="60" height="8" rx="4" fill="#fff" opacity=".45"/></svg>';
  fx.hammer = function (host, x, y, size) {
    if (reduce() || !host) return;
    const s = Math.max(48, size || 80);
    const h = el('div', { class: 'abs none fx-hammer', html: HAMMER, style: { left: x - s * 0.5 + 'px', top: y - s * 0.95 + 'px', width: s + 'px', height: s + 'px', zIndex: 20 } });
    host.append(h);
    kill(h, h.animate([
      { transform: 'rotate(-70deg)', opacity: 1 },
      { transform: 'rotate(12deg)', opacity: 1, offset: 0.35 },
      { transform: 'rotate(4deg)', opacity: 1, offset: 0.55 },
      { transform: 'rotate(-20deg)', opacity: 0 },
    ], { duration: 380, easing: 'cubic-bezier(.5,0,.6,1)' }));
  };
  // ดาวหมุนรอบหัว (โดนตี)
  fx.dizzy = function (host, x, y, r) {
    if (reduce() || !host || A.prefs.lite) return;
    const box = el('div', { class: 'abs none', style: { left: x + 'px', top: y + 'px', width: 0, height: 0, zIndex: 19 } });
    for (let i = 0; i < 3; i++) {
      const st = el('i', { class: 'fx-star', style: { transform: 'rotate(' + i * 120 + 'deg) translateX(' + r * 0.5 + 'px)' } });
      box.append(st);
    }
    host.append(box);
    kill(box, box.animate([{ transform: 'scaleY(.45) rotate(0)', opacity: 1 }, { transform: 'scaleY(.45) rotate(300deg)', opacity: 1, offset: 0.75 }, { transform: 'scaleY(.45) rotate(400deg)', opacity: 0 }], { duration: 700, easing: 'linear' }));
  };
  // แสงรอยฟัน (ฟันผลไม้)
  fx.streak = function (host, x, y, len, ang, color) {
    if (reduce() || !host) return;
    const s = el('div', { class: 'abs none fx-streak', style: { left: x - len / 2 + 'px', top: y - 3 + 'px', width: len + 'px', '--c': color || '#fff', zIndex: 18 } });
    host.append(s);
    const r = 'rotate(' + ang + 'rad)';
    kill(s, s.animate([{ transform: r + ' scaleX(.1)', opacity: 1 }, { transform: r + ' scaleX(1.15)', opacity: 1, offset: 0.4 }, { transform: r + ' scaleX(1.3) scaleY(.2)', opacity: 0 }], { duration: 300, easing: 'ease-out' }));
  };
  // ไฟวิ่งรอบกรอบ (จับคู่ถูก/ต่อชิ้นสำเร็จ)
  fx.shine = function (node) {
    if (reduce() || !node || A.prefs.lite) return;
    const s = el('i', { class: 'fx-shine' });
    node.append(s);
    kill(s, s.animate([{ transform: 'translateX(-130%) skewX(-20deg)' }, { transform: 'translateX(230%) skewX(-20deg)' }], { duration: 650, easing: 'ease-in-out' }));
  };

  // จุดกึ่งกลางของ node เทียบกับ host
  fx.at = (host, node) => { const a = node.getBoundingClientRect(), b = host.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; };
  A.fx = fx;
})();
