/* ระบบธีม 33PHOTO GAME — ตั้งค่าสีทั้งหมดที่ THEMES ที่เดียว แล้วสลับด้วย A.theme.set(id)
   ธีมมีผลกับพื้นหลัง ปุ่ม การ์ด ป้ายหัว หน้าโหลด และหน้าจอพัก โดยไม่แตะกติกาเกม */
(function () {
  'use strict';
  const { el, rand } = A;

  // ===== ตั้งค่าธีมที่นี่ =====
  const THEMES = {
    signature: { name: '33PHOTO Signature', note: 'แดง-ดำ-ขาว ตามโลโก้', sw: ['#0D0606', '#F60D1B', '#FFFFFF'],
      v: { bg: '#0B0707', bg2: '#1A0D0E', acc: '#F60D1B', acc2: '#FFFFFF', acc3: '#FF4B55', gold: '#D4AF37', l1: '#F60D1B', l2: '#8E0711', on: '#FFFFFF', on2: '#120809', p: ['#FFFFFF', '#F60D1B', '#FF6B73'] } },
    cyber: { name: 'Cyber Neon', note: 'ฟ้า-ชมพู ล้ำสมัย', sw: ['#06080F', '#00D9FF', '#FF2680'],
      v: { bg: '#06080F', bg2: '#111627', acc: '#00D9FF', acc2: '#FF2680', acc3: '#7C5CFF', gold: '#D4AF37', l1: '#00D9FF', l2: '#FF2680', on: '#021419', on2: '#FFFFFF', p: ['#00D9FF', '#FF2680', '#FFFFFF'] } },
    wedding: { name: 'Wedding Luxury', note: 'ถ่านเข้ม ทองแชมเปญ', sw: ['#100F0D', '#D4AF37', '#F3E3B3'],
      v: { bg: '#100F0D', bg2: '#1B1916', acc: '#D4AF37', acc2: '#F3E3B3', acc3: '#E8B4B8', gold: '#D4AF37', l1: '#D4AF37', l2: '#F3E3B3', on: '#1A1408', on2: '#1A1408', p: ['#F3E3B3', '#D4AF37', '#FFFFFF'] } },
    party: { name: 'Party Mode', note: 'ม่วง-น้ำเงิน-ชมพู', sw: ['#09081A', '#A855F7', '#FF2680'],
      v: { bg: '#09081A', bg2: '#17142E', acc: '#A855F7', acc2: '#3B82F6', acc3: '#FF2680', gold: '#D4AF37', l1: '#A855F7', l2: '#FF2680', on: '#FFFFFF', on2: '#FFFFFF', p: ['#A855F7', '#3B82F6', '#FF2680'] } },
  };

  const theme = {
    list: THEMES,
    cur: 'signature',
    set(id, save) {
      if (!THEMES[id]) id = 'signature';
      theme.cur = id;
      const v = THEMES[id].v, s = document.body.style;
      document.body.dataset.theme = id;
      Object.keys(v).forEach((k) => { if (k !== 'p') s.setProperty('--' + k, v[k]); });
      v.p.forEach((c, i) => s.setProperty('--p' + (i + 1), c));
      const m = document.querySelector('meta[name=theme-color]');
      if (m) m.content = v.bg;
      theme.v = v;
      theme.pal = [v.acc, v.acc2, '#FFFFFF', v.acc3, v.gold];
      if (save) { A.prefs.theme = id; A.savePrefs(); }
    },
  };
  A.theme = theme;

  // ===== ฉากหลังชั้นเดียวทั้งแอป (อยู่หลังเนื้อหา แตะทะลุได้) =====
  const CORNER = (c) => el('i', { class: 'vf ' + c });
  function buildStage() {
    if (document.getElementById('stage')) return;
    const st = el('div', { id: 'stage', 'aria-hidden': 'true' },
      el('i', { class: 'amb a1' }), el('i', { class: 'amb a2' }), el('i', { class: 'amb a3' }),
      el('i', { class: 'gridbg' }), el('i', { class: 'pixbg' }),
      el('div', { class: 'lines', html: '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 16 L22 0M0 30 L38 0M100 70 L72 100M100 84 L86 100" stroke="currentColor" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/></svg>' }),
      el('i', { class: 'vig' }), CORNER('tl'), CORNER('tr'), CORNER('bl'), CORNER('br'));
    for (let i = 0; i < 22; i++) {
      const s = rand(2, 5);
      st.append(el('i', { class: 'pt', style: { left: rand(0, 100) + '%', width: s + 'px', height: s + 'px', background: 'var(--p' + ((i % 3) + 1) + ')',
        animationDuration: rand(18, 34) + 's', animationDelay: -rand(0, 34) + 's', '--sw': rand(-30, 30) + 'px' } }));
    }
    document.body.prepend(st);
  }
  buildStage();
  theme.set(A.prefs.theme);
})();
