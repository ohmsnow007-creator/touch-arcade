/* แต่งตัวบ่าวสาว — สตูดิโอแต่งตัวการ์ตูน (ไม่มีเวลา ไม่มีคะแนน) ตัวละครวาดเองด้วย SVG */
(function () {
  'use strict';
  const { el, pick } = A;
  const INK = '#1A1410';
  const O = 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const path = (d, fill, extra) => '<path d="' + d + '" fill="' + fill + '" ' + O + ' ' + (extra || '') + '/>';
  const circ = (x, y, r, fill, ol) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" ' + (ol === false ? '' : O) + '/>';
  const ell = (x, y, rx, ry, fill, ol, extra) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" ' + (ol ? O : '') + ' ' + (extra || '') + '/>';
  const rect = (x, y, w, h, r, fill, ol) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + fill + '" ' + (ol === false ? '' : O) + '/>';

  const SKIN = ['#FFE0C7', '#F6CBA6', '#E4AB7B', '#C98A5B', '#8E5B3A'];
  const SKIN_D = ['#F0C4A6', '#E6B08A', '#CE9461', '#B0724A', '#744729'];
  const HAIRC = ['#2B1D14', '#6B3A1D', '#B5782E', '#E7C26A', '#C93A3A', '#F29BB4', '#7B4FB3'];
  const DRESSC = ['#FFFFFF', '#FFF3DA', '#F9D3DC', '#E5402A', '#3B7DD8', '#1E8A78', '#9B6FC7', '#F6C44B'];
  const SUITC = ['#2A2833', '#FFFFFF', '#1F3A6E', '#7A2E3F', '#1E8A78', '#9AA0A6', '#E8D3A2'];
  const ACC = ['#E5402A', '#F6C44B', '#F5A3B5', '#3B7DD8', '#1E8A78', '#FFF3DA', '#2A2833'];
  const lighten = (hex, k) => {
    const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(v + (255 - v) * k);
    return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
  };
  const darken = (hex, k) => {
    const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(v * (1 - k));
    return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
  };

  /* ---------- ตัวเลือกทั้งหมด ---------- */
  const OPT = {
    brideHair: [['bun', 'มวยสูง'], ['long', 'ผมยาว'], ['twin', 'ม้าคู่'], ['bob', 'บ๊อบ'], ['braid', 'เปียข้าง']],
    groomHair: [['short', 'สั้น'], ['swept', 'ซอยเซ็ต'], ['curly', 'หยิก'], ['long', 'ยาวประบ่า']],
    dress: [['ball', 'บอลกาวน์', 'w'], ['aline', 'เอไลน์', 'w'], ['mermaid', 'เมอร์เมด', 'w'], ['short', 'สั้นน่ารัก', 'w'], ['thai', 'ชุดไทยสไบ', 't'], ['thai2', 'ชุดไทยบรมพิมาน', 't']],
    head: [['none', 'ไม่ใส่'], ['tiara', 'มงกุฎเพชร', 'w'], ['flowers', 'มงกุฎดอกไม้', 'w'], ['bow', 'โบว์', 'w'], ['thaigold', 'มงกุฎทอง', 't']],
    veil: [['none', 'ไม่มี'], ['short', 'ผ้าคลุมสั้น'], ['long', 'ผ้าคลุมยาว']],
    ear: [['none', 'ไม่ใส่'], ['pearl', 'ต่างหูมุก'], ['drop', 'ต่างหูห้อย']],
    neck: [['none', 'ไม่ใส่'], ['pearl', 'สร้อยมุก'], ['gold', 'สร้อยทอง']],
    glove: [['0', 'ไม่ใส่'], ['1', 'ถุงมือลูกไม้']],
    bouq: [['none', 'ไม่ถือ'], ['rose', 'ช่อกุหลาบ'], ['wild', 'ช่อดอกไม้ป่า']],
    expr: [['smile', 'ยิ้ม'], ['laugh', 'หัวเราะ'], ['shy', 'เขินๆ'], ['wink', 'ขยิบตา']],
    suit: [['tux', 'ทักซิโด้', 'w'], ['suit', 'สูทผูกไท', 'w'], ['vest', 'เสื้อกั๊ก', 'w'], ['thai', 'ราชปะแตน', 't']],
    gneck: [['bow', 'หูกระต่าย'], ['tie', 'เนคไท'], ['ascot', 'ผ้าพันคอ'], ['none', 'ไม่ใส่']],
    hat: [['none', 'ไม่ใส่'], ['top', 'หมวกทรงสูง'], ['bowler', 'หมวกใบกลม']],
    glasses: [['none', 'ไม่ใส่'], ['round', 'แว่นกลม'], ['sun', 'แว่นดำ']],
    bout: [['0', 'ไม่ติด'], ['1', 'ดอกไม้ติดอก']],
    bg: [['garden', 'สวนดอกไม้'], ['church', 'โบสถ์'], ['beach', 'ชายหาด'], ['night', 'ปาร์ตี้ยามค่ำ'], ['pastel', 'พาสเทล'], ['thai', 'ศาลาไทย']],
    pose: [['side', 'ยืนคู่กัน'], ['hold', 'จับมือ'], ['wave', 'โบกมือทักทาย'], ['heart', 'มือหัวใจคู่'], ['cheek', 'แก้มชนแก้ม'], ['hug', 'โอบเอว']],
  };
  const DEF = {
    bride: { skin: 0, hair: 'bun', hairc: 1, dress: 'ball', dressc: 0, sash: 2, head: 'tiara', veil: 'long', ear: 'pearl', neck: 'pearl', glove: '0', bouq: 'rose', bouqc: 0, expr: 'smile' },
    groom: { skin: 1, hair: 'swept', hairc: 0, suit: 'tux', suitc: 0, gneck: 'bow', gneckc: 0, hat: 'none', glasses: 'none', boutc: 0, bout: '1', expr: 'smile' },
    scene: { bg: 'garden', pose: 'side', hearts: 1, sparkle: 1, banner: 1 },
    stk: [],
    ink: [],
  };
  const BQ = ['#E5402A', '#F5A3B5', '#F6C44B', '#FFF3DA', '#9B6FC7'];

  /* ---------- ส่วนหน้า ---------- */
  function face(sk, d, expr, who) {
    const e = expr || 'smile';
    const eye = (x, wink) => wink
      ? '<path d="M' + (x - 8) + ' 154Q' + x + ' 146 ' + (x + 8) + ' 154" fill="none" ' + O + '/>'
      : '<g class="eye">' + ell(x, 153, 7.5, e === 'laugh' ? 7 : 10.5, INK) + circ(x + 2.5, 149, 3, '#fff', false) + circ(x - 2.5, 158, 1.5, '#fff', false) + '</g>';
    const lash = who === 'bride' ? '<path d="M-27 148l-5-3M27 148l5-3" ' + O + ' stroke-width="2.4"/>' : '';
    const brow = '<path d="M-27 135Q-19 130 -11 134M11 134Q19 130 27 135" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
    const mouth = e === 'laugh'
      ? '<path d="M-12 168Q0 192 12 168Z" fill="#8A2A33" ' + O + ' stroke-width="2.6"/><path d="M-6 177Q0 183 6 177" fill="#F0808F"/>'
      : e === 'shy'
        ? '<path d="M-7 173Q0 177 7 173" fill="none" ' + O + '/>'
        : '<path d="M-10 171Q0 181 10 171" fill="none" ' + O + '/>';
    return (
      ell(-48, 152, 8, 11, sk, true) + ell(48, 152, 8, 11, sk, true) +
      '<ellipse cx="0" cy="150" rx="50" ry="46" fill="' + sk + '" ' + O + '/>' +
      ell(-29, 166, 10, 6, '#F0808F', false, 'opacity=".55"') + ell(29, 166, 10, 6, '#F0808F', false, 'opacity=".55"') +
      (e === 'shy' ? '<path d="M-37 163l4 6M-30 162l4 6M30 162l4 6M37 163l4 6" stroke="#E5402A" stroke-width="2" stroke-linecap="round" opacity=".7"/>' : '') +
      eye(-19, false) + eye(19, e === 'wink') + lash + brow + '<path d="M-2 160Q0 163 2 160" fill="none" stroke="' + d + '" stroke-width="2.4" stroke-linecap="round"/>' + mouth
    );
  }

  /* ---------- ผม ---------- */
  const CAP = 'M-54 152C-60 96-26 88 0 88C26 88 60 96 54 152C48 130 38 120 18 122C10 110 -8 110 -16 124C-36 118 -48 130 -54 152Z';
  function hairBack(kind, c) {
    const dk = darken(c, 0.25);
    if (kind === 'long') return path('M-58 140C-72 200-66 258-44 270L44 270C66 258 72 200 58 140Z', c);
    if (kind === 'bob') return path('M-58 140C-66 184-60 212-44 214L44 214C60 212 66 184 58 140Z', c);
    if (kind === 'twin') return circ(-62, 180, 14, c) + circ(62, 180, 14, c) + path('M-56 150C-76 168-74 196-62 204C-60 190-56 170-54 160Z', c) + path('M56 150C76 168 74 196 62 204C60 190 56 170 54 160Z', c);
    if (kind === 'braid') return path('M-54 150C-66 190-58 224-46 244', 'none', 'stroke-width="3"') + ell(-50, 188, 12, 16, c, true) + ell(-48, 214, 11, 14, dk, true) + ell(-44, 238, 10, 13, c, true) + circ(-44, 254, 6, '#E5402A');
    if (kind === 'curly') return circ(-52, 120, 15, c) + circ(52, 120, 15, c) + circ(-56, 148, 12, c) + circ(56, 148, 12, c);
    if (kind === 'ponyg') return '';
    return '';
  }
  function hairFront(kind, c, who) {
    const hl = lighten(c, 0.35);
    let extra = '';
    if (who === 'bride') {
      if (kind === 'bun') extra = circ(0, 80, 24, c) + circ(0, 80, 10, darken(c, 0.2), false) + '<path d="M-10 74Q0 64 10 74" fill="none" stroke="' + hl + '" stroke-width="3" stroke-linecap="round" opacity=".7"/>';
      if (kind === 'long') extra = '';
      if (kind === 'twin') extra = path('M-46 104Q-60 96 -66 104Q-60 118 -46 116Z', '#E5402A') + path('M46 104Q60 96 66 104Q60 118 46 116Z', '#E5402A');
    } else {
      if (kind === 'swept') extra = path('M-30 100Q-6 64 40 86Q24 90 14 104Z', c);
      if (kind === 'curly') extra = circ(-26, 98, 16, c) + circ(0, 90, 18, c) + circ(26, 98, 16, c);
      if (kind === 'short') extra = path('M-12 92Q0 78 14 92Z', c);
      if (kind === 'long') extra = path('M-54 140C-62 180-58 206-48 214L-44 150Z', c) + path('M54 140C62 180 58 206 48 214L44 150Z', c);
    }
    return path(CAP, c) + '<path d="M-30 106Q-14 98 4 102" fill="none" stroke="' + hl + '" stroke-width="3.5" stroke-linecap="round" opacity=".65"/>' + extra;
  }

  /* ---------- เจ้าสาว ---------- */
  // P = ท่าแขน { L:[cx,cy,hx,hy], R:[...] } พิกัดเฉพาะตัว (ไม่ส่ง = ท่าปกติ)
  function bride(b, sk, sd, P) {
    P = P || {};
    const dc = DRESSC[b.dressc], dk = darken(dc, 0.13), hc = HAIRC[b.hairc], ac = ACC[b.sash];
    const isThai = b.dress === 'thai' || b.dress === 'thai2';
    const gold = '#E9B24B';
    const base = isThai ? (b.dressc <= 1 ? '#C93A55' : dc) : dc;
    const sd2 = darken(base, 0.14);
    let s = '';
    s += hairBack(b.hair, hc);
    if (b.veil === 'long') s += path('M-40 104C-80 170-92 300-96 392L-70 388L0 396L70 388L96 392C92 300 80 170 40 104Z', 'rgba(255,255,255,.72)', 'stroke-width="2.4"');
    // ขา+รองเท้า
    s += rect(-14, 330, 10, 44, 3, sk) + rect(4, 330, 10, 44, 3, sk) + ell(-10, 377, 12, 6, ac, true) + ell(10, 377, 12, 6, ac, true);
    // ลำตัวผิว
    s += ell(0, 214, 31, 20, sk, true) + rect(-9, 186, 18, 28, 6, sd, false);
    // กระโปรง
    const skirt = {
      ball: 'M-24 258C-42 300-80 340-92 374Q0 396 92 374C80 340 42 300 24 258Z',
      aline: 'M-24 258L-60 374Q0 388 60 374L24 258Z',
      mermaid: 'M-22 258C-32 304-30 330-34 346C-62 360-66 378-62 386Q0 396 62 386C66 378 62 360 34 346C30 330 32 304 22 258Z',
      short: 'M-24 258L-56 322Q0 338 56 322L24 258Z',
      thai: 'M-24 258L-44 374Q0 384 44 374L24 258Z',
      thai2: 'M-24 258C-40 310-66 340-74 374Q0 390 74 374C66 340 40 310 24 258Z',
    }[b.dress];
    s += path(skirt, base);
    // รอยพับกระโปรง
    s += '<g fill="none" stroke="rgba(0,0,0,.10)" stroke-width="3" stroke-linecap="round">' +
      (b.dress === 'short' ? '<path d="M-10 270L-22 322M10 270L22 322"/>' : '<path d="M-6 270C-12 310-24 340-30 372M6 270C12 310 24 340 30 372M-16 268C-34 306-52 340-62 370M16 268C34 306 52 340 62 370"/>') + '</g>';
    // ขอบกระโปรง (ลูกไม้ / ทอง)
    const hem = { ball: 372, aline: 372, mermaid: 384, short: 322, thai: 373, thai2: 372 }[b.dress];
    const hw = { ball: 90, aline: 58, mermaid: 60, short: 54, thai: 43, thai2: 72 }[b.dress];
    if (isThai) s += '<path d="M' + -hw + ' ' + (hem - 8) + 'Q0 ' + (hem + 4) + ' ' + hw + ' ' + (hem - 8) + '" fill="none" stroke="' + gold + '" stroke-width="9" stroke-linecap="round"/><path d="M' + -hw + ' ' + (hem - 8) + 'Q0 ' + (hem + 4) + ' ' + hw + ' ' + (hem - 8) + '" fill="none" stroke="' + INK + '" stroke-width="1.6" stroke-dasharray="3 5"/>';
    else {
      let sc = '';
      for (let x = -hw + 6; x <= hw - 6; x += 12) sc += circ(x, hem - 4 + Math.sin(x / 12) * 0, 5, '#fff', false);
      s += '<g opacity=".9">' + sc + '</g>';
    }
    if (b.dress === 'ball') s += ell(-46, 340, 3, 3, '#F6C44B', false) + ell(30, 350, 3, 3, '#F6C44B', false) + ell(-8, 322, 3, 3, '#F6C44B', false) + ell(50, 322, 3, 3, '#F6C44B', false);
    // ท่อนบน
    const upper = {
      ball: path('M-27 216Q-13 208 0 216Q13 208 27 216L22 262L-22 262Z', base),
      aline: path('M-26 214L26 214L22 262L-22 262Z', base),
      mermaid: path('M-27 216Q-13 208 0 216Q13 208 27 216L20 262L-20 262Z', base),
      short: path('M-26 214L26 214L22 262L-22 262Z', base) + '<path d="M-14 214L-6 190M14 214L6 190" fill="none" stroke="' + sd2 + '" stroke-width="5" stroke-linecap="round"/>',
      thai: path('M-24 216L24 216L22 262L-22 262Z', base),
      thai2: path('M-24 216L24 216L22 262L-22 262Z', base),
    }[b.dress];
    // แขน
    const hold = b.bouq !== 'none';
    const hx = hold ? 12 : 34, hy = hold ? 254 : 262;
    const armC = b.glove === '1' ? '#fff' : sk;
    const armOf = (sgn) => P[sgn < 0 ? 'L' : 'R'] || [sgn * 40, 244, sgn * hx, hy];
    const arm = (sgn) => { const a = armOf(sgn), d = 'M' + sgn * 30 + ' 222Q' + a[0] + ' ' + a[1] + ' ' + a[2] + ' ' + a[3]; return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="15" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + armC + '" stroke-width="9" stroke-linecap="round"/>'; };
    s += arm(-1) + arm(1);
    s += upper;
    // เครื่องแต่งตัวท่อนบน
    s += rect(-23, 256, 46, 9, 4, ac);
    s += '<path d="M-5 256L-12 272L-3 266L0 276L3 266L12 272L5 256Z" fill="' + ac + '" ' + O + ' stroke-width="2"/>';
    if (b.dress === 'aline' || b.dress === 'thai2') s += circ(-31, 222, 11, base) + circ(31, 222, 11, base);
    if (isThai) s += path('M-24 214L24 244L20 262L-22 262Z', gold, 'opacity=".95"') + '<path d="M-24 214L24 244" stroke="' + INK + '" stroke-width="2" stroke-dasharray="3 4" fill="none"/>' + (b.dress === 'thai2' ? '<circle cx="-30" cy="224" r="9" fill="' + gold + '" ' + O + ' stroke-width="2"/><circle cx="30" cy="224" r="9" fill="' + gold + '" ' + O + ' stroke-width="2"/>' : '');
    const HL = armOf(-1), HR = armOf(1);
    s += circ(HL[2], HL[3], b.glove === '1' ? 6.5 : 6, armC) + circ(HR[2], HR[3], b.glove === '1' ? 6.5 : 6, armC);
    // สร้อย
    if (b.neck === 'pearl') { let pr = ''; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.12 + i * 0.095); pr += circ(Math.cos(a) * 17 * -1 + 0, 205 + Math.sin(a) * 9, 3.4, '#fff'); } s += '<g transform="translate(0,0)">' + pr + '</g>'; }
    if (b.neck === 'gold') s += '<path d="M-16 202Q0 222 16 202" fill="none" stroke="' + gold + '" stroke-width="3.4"/>' + circ(0, 216, 4, '#E5402A');
    // หัว
    s += face(sk, sd, b.expr, 'bride');
    s += hairFront(b.hair, hc, 'bride');
    // เครื่องประดับศีรษะ
    if (b.head === 'tiara') s += path('M-30 104L-22 84L-11 98L0 76L11 98L22 84L30 104Z', '#FFE08A', 'stroke-width="2.6"') + circ(0, 84, 4, '#E5402A') + circ(-22, 92, 3, '#3B7DD8') + circ(22, 92, 3, '#3B7DD8');
    if (b.head === 'flowers') { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * 0.14), x = Math.cos(a) * 52, y = 140 + Math.sin(a) * 50; s += circ(x, y, 10, i % 2 ? '#F5A3B5' : '#FFF3DA') + circ(x, y, 3.6, '#F6C44B', false); } }
    if (b.head === 'bow') s += path('M0 100C-30 76-38 104-30 112C-16 116-6 108 0 100C6 108 16 116 30 112C38 104 30 76 0 100Z', '#E5402A') + circ(0, 102, 6, '#B52A1A');
    if (b.head === 'thaigold') s += path('M-34 108L-28 76L-16 94L-8 64L0 90L8 64L16 94L28 76L34 108Q0 116-34 108Z', '#F6C44B', 'stroke-width="2.6"') + circ(0, 88, 3.6, '#E5402A') + circ(-20, 96, 3, '#1E8A78') + circ(20, 96, 3, '#1E8A78');
    if (b.veil === 'short') s += path('M-46 112C-66 150-72 176-66 196C-48 172-48 150-30 118Z', 'rgba(255,255,255,.78)', 'stroke-width="2.4"') + path('M46 112C66 150 72 176 66 196C48 172 48 150 30 118Z', 'rgba(255,255,255,.78)', 'stroke-width="2.4"');
    // ต่างหู
    if (b.ear === 'pearl') s += circ(-50, 170, 5, '#fff') + circ(50, 170, 5, '#fff');
    if (b.ear === 'drop') s += '<path d="M-50 164L-50 180M50 164L50 180" stroke="#E9B24B" stroke-width="2.4"/>' + circ(-50, 184, 5, '#3B7DD8') + circ(50, 184, 5, '#3B7DD8');
    // ช่อดอกไม้
    if (hold) {
      // ช่อดอกไม้อยู่ที่มือที่ยังลดต่ำ (ถ้ายกแขนทั้งสองข้าง ใช้มือซ้าย)
      const bh = HL[3] > 230 ? HL : HR[3] > 230 ? HR : HL;
      const both = !P.L && !P.R;
      s += '<g transform="translate(' + (both ? 0 : bh[2]) + ' ' + (both ? 0 : bh[3] - 258) + ')">';
      const bc = BQ[b.bouqc] || BQ[0];
      s += '<path d="M-6 280L0 300L6 280Z" fill="#3E9B4F" ' + O + ' stroke-width="2.4"/>';
      const pts = b.bouq === 'wild' ? [[-14, 256, 9], [0, 248, 10], [14, 256, 9], [-6, 268, 8], [8, 268, 8]] : [[-12, 254, 11], [4, 250, 11], [14, 262, 10], [-6, 266, 10], [4, 270, 9]];
      pts.forEach(([x, y, r], i) => { s += circ(x, y, r, b.bouq === 'wild' ? [bc, '#FFF3DA', '#F6C44B'][i % 3] : bc) + circ(x, y, r * 0.36, i % 2 ? '#FFF3DA' : darken(bc, 0.3), false); });
      s += ell(-16, 268, 10, 5, '#3E9B4F', true, 'transform="rotate(-30 -16 268)"') + ell(16, 270, 10, 5, '#3E9B4F', true, 'transform="rotate(30 16 270)"');
      s += '</g>';
    }
    return s;
  }

  /* ---------- เจ้าบ่าว ---------- */
  function groom(g, sk, sd, P) {
    P = P || {};
    const hc = HAIRC[g.hairc], sc = SUITC[g.suitc], sc2 = darken(sc, 0.18), ac = ACC[g.gneckc];
    const thai = g.suit === 'thai';
    const shirt = '#FFFDF6';
    let s = '';
    s += hairBack(g.hair, hc);
    const pants = thai ? ACC[g.gneckc === 5 ? 0 : g.gneckc] : (g.suit === 'vest' ? '#3C3A47' : sc);
    // ขา
    s += rect(-18, 296, 16, 78, 5, pants) + rect(2, 296, 16, 78, 5, pants);
    if (thai) s += path('M-20 300L20 300L26 346Q0 360 -26 346Z', pants);
    s += ell(-10, 378, 15, 7, INK) + ell(12, 378, 15, 7, INK);
    s += rect(-9, 190, 18, 24, 6, sd, false);
    // แขน
    const jc = g.suit === 'vest' ? shirt : sc;
    const gArm = (sgn) => P[sgn < 0 ? 'L' : 'R'] || [sgn * 37, 256, sgn * 42, 292];
    const arm = (sgn) => { const a = gArm(sgn), d = 'M' + sgn * 32 + ' 220Q' + a[0] + ' ' + a[1] + ' ' + a[2] + ' ' + a[3]; return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + jc + '" stroke-width="14" stroke-linecap="round"/>'; };
    const hand = (sgn) => { const a = gArm(sgn), dx = a[2] - a[0], dy = a[3] - a[1], l = Math.hypot(dx, dy) || 1; return circ(a[2] + (dx / l) * 4, a[3] + (dy / l) * 4, 7, sk); };
    // แขนที่โอบ (ยื่นข้ามตัวเจ้าสาว) วาดทีหลังสุดให้อยู่ด้านหน้า
    const front = P.frontL;
    s += (front ? '' : arm(-1)) + arm(1);
    s += (front ? '' : hand(-1)) + hand(1);
    // ตัว
    s += path('M-32 210Q0 200 32 210L36 304L-36 304Z', jc);
    if (g.suit === 'vest') s += path('M-26 214L-6 214L0 304L-30 304Z', ACC[g.gneckc]) + path('M26 214L6 214L0 304L30 304Z', ACC[g.gneckc]) + circ(-4, 250, 2.6, '#F6C44B', false) + circ(-4, 272, 2.6, '#F6C44B', false);
    if (g.suit === 'tux' || g.suit === 'suit') s += path('M-10 208L10 208L0 270Z', shirt) + path('M-10 208L-24 260L-8 276L-2 248Z', sc2) + path('M10 208L24 260L8 276L2 248Z', sc2) + circ(0, 284, 2.8, '#F6C44B', false);
    if (thai) s += path('M-26 208Q0 214 26 208L26 226Q0 232 -26 226Z', sc2) + '<path d="M0 226L0 304" stroke="' + INK + '" stroke-width="2.4"/>' + [236, 256, 276, 296].map((y) => circ(0, y, 3.4, '#E9B24B')).join('');
    // เนคไท
    if (!thai) {
      if (g.gneck === 'bow') s += ell(-9, 212, 9, 6, ac, true, 'transform="rotate(-12 -9 212)"') + ell(9, 212, 9, 6, ac, true, 'transform="rotate(12 9 212)"') + circ(0, 212, 4, darken(ac, 0.2));
      if (g.gneck === 'tie') s += path('M-4 212L4 212L7 222L0 262L-7 222Z', ac) + path('M-5 208L5 208L4 214L-4 214Z', darken(ac, 0.25));
      if (g.gneck === 'ascot') s += path('M-12 210Q0 222 12 210L8 236Q0 242 -8 236Z', ac);
    }
    // ติดอก
    if (g.bout === '1' && !thai) { s += '<path d="M20 252l-2 12" stroke="#3E9B4F" stroke-width="3"/>' + circ(22, 248, 6.5, BQ[g.boutc] || BQ[0]) + circ(22, 248, 2.4, '#FFF3DA', false); }
    // หัว
    s += face(sk, sd, g.expr, 'groom');
    s += hairFront(g.hair, hc, 'groom');
    if (g.glasses === 'round') s += '<g fill="rgba(255,255,255,.22)" stroke="' + INK + '" stroke-width="3"><circle cx="-19" cy="153" r="14"/><circle cx="19" cy="153" r="14"/></g><path d="M-5 152Q0 148 5 152" fill="none" stroke="' + INK + '" stroke-width="3"/>';
    if (g.glasses === 'sun') s += path('M-35 144L-4 144L-6 162Q-18 168-30 162Z', '#1A1410') + path('M35 144L4 144L6 162Q18 168 30 162Z', '#1A1410') + '<path d="M-4 148L4 148" stroke="' + INK + '" stroke-width="3"/><path d="M-30 148l8-2" stroke="#fff" stroke-width="2.4" opacity=".6"/>';
    if (g.hat === 'top') s += rect(-27, 54, 54, 50, 5, '#2A2833') + rect(-27, 90, 54, 9, 0, ACC[g.gneckc], false) + ell(0, 106, 44, 9, '#2A2833', true);
    if (g.hat === 'bowler') s += path('M-34 106C-34 62 34 62 34 106Z', '#2A2833') + rect(-34, 98, 68, 8, 0, ACC[g.gneckc], false) + ell(0, 108, 46, 8, '#2A2833', true);
    if (front) s += arm(-1) + hand(-1);
    return s;
  }

  /* ---------- ฉาก ---------- */
  function scene(bgId) {
    const grass = '<rect y="372" width="400" height="80" fill="#8CCB8F"/>';
    const out = {
      garden: () => '<defs><linearGradient id="sk1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD3E6"/><stop offset="1" stop-color="#EAF6EE"/></linearGradient></defs><rect width="400" height="440" fill="url(#sk1)"/>' +
        ell(300, 60, 24, 24, '#F8D56B') + ell(80, 50, 40, 12, 'rgba(255,255,255,.9)') + ell(120, 44, 24, 12, 'rgba(255,255,255,.9)') +
        ell(70, 380, 200, 90, '#6DB57F') + ell(340, 384, 190, 80, '#86C892') + grass.replace('#8CCB8F', '#98D39B') +
        '<path d="M70 380V150Q200 20 330 150V380" fill="none" stroke="#FFFDF6" stroke-width="12" stroke-linecap="round"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => { const a = Math.PI + i * (Math.PI / 10); return circ(200 + Math.cos(a) * 130, 150 - Math.sin(a) * 0 + Math.sin(a) * 130 * 0.95 + 0, 9, ['#F5A3B5', '#FFF3DA', '#F6C44B'][i % 3]); }).join(''),
      church: () => '<rect width="400" height="440" fill="#F3E4C9"/><rect x="0" y="372" width="400" height="80" fill="#B98F6A"/><path d="M60 372V120Q200 -30 340 120V372Z" fill="#FFF8E8" ' + O + '/><circle cx="200" cy="120" r="46" fill="#3B7DD8" ' + O + '/><path d="M200 74V166M154 120H246M167 87L233 153M233 87L167 153" stroke="#F6C44B" stroke-width="5"/><circle cx="200" cy="120" r="12" fill="#E5402A"/><path d="M130 372V230Q130 200 156 200Q182 200 182 230V372M218 372V230Q218 200 244 200Q270 200 270 230V372" fill="#EBD7B5" ' + O + '/><path d="M150 372L190 340H210L250 372" fill="#C93A55" stroke="none" opacity=".0"/>' + [60, 340].map((x) => rect(x - 12, 150, 24, 222, 4, '#F6EBD2')).join('') + '<rect x="150" y="360" width="100" height="12" fill="#C93A55"/>',
      beach: () => '<defs><linearGradient id="sk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD7B0"/><stop offset="1" stop-color="#F8B6C0"/></linearGradient></defs><rect width="400" height="440" fill="url(#sk2)"/>' + ell(200, 250, 36, 36, '#FFF1B8') + '<rect y="250" width="400" height="120" fill="#4DB6C8"/><path d="M0 270Q50 258 100 270T200 270T300 270T400 270V300H0Z" fill="rgba(255,255,255,.35)"/><path d="M0 340Q60 320 120 340T240 340T360 340T400 336V380H0Z" fill="#F1DDA6"/><rect y="368" width="400" height="80" fill="#F1DDA6"/>' + [[50, 400], [340, 405]].map(([x, y]) => ell(x, y, 22, 8, '#E4C98B')).join('') + '<path d="M40 372Q36 300 60 250" fill="none" stroke="#7B5B3A" stroke-width="8" stroke-linecap="round"/><path d="M60 250Q20 230 8 250M60 250Q90 226 112 246M60 250Q40 222 50 214M60 250Q86 238 100 262" fill="none" stroke="#3E9B4F" stroke-width="9" stroke-linecap="round"/>',
      night: () => '<rect width="400" height="440" fill="#1B2542"/>' + Array.from({ length: 30 }, (_, i) => circ((i * 137) % 400, (i * 71) % 220 + 10, i % 3 ? 1.4 : 2.2, '#FFF3DA', false)).join('') + ell(320, 70, 26, 26, '#FFF1B8') + ell(332, 62, 22, 22, '#1B2542') + '<rect y="372" width="400" height="80" fill="#2C3A5C"/><path d="M0 60Q200 120 400 60" fill="none" stroke="#9AA0A6" stroke-width="3"/>' + Array.from({ length: 9 }, (_, i) => { const x = 20 + i * 45, y = 60 + Math.sin((x / 400) * Math.PI) * 42; return circ(x, y + 12, 10, ['#F6C44B', '#F5A3B5', '#FFF3DA'][i % 3]) + '<circle cx="' + x + '" cy="' + (y + 12) + '" r="18" fill="' + ['#F6C44B', '#F5A3B5', '#FFF3DA'][i % 3] + '" opacity=".25"/>'; }).join(''),
      pastel: () => '<rect width="400" height="440" fill="#FBE3E7"/>' + Array.from({ length: 16 }, (_, i) => '<circle cx="' + ((i * 97) % 400) + '" cy="' + ((i * 61) % 340 + 20) + '" r="' + (14 + (i % 4) * 8) + '" fill="' + ['#F5A3B5', '#FFF3DA', '#F6C44B', '#D7EFE6'][i % 4] + '" opacity=".5"/>').join('') + '<rect y="372" width="400" height="80" fill="#F6C9D0"/><path d="M0 372H400" stroke="#fff" stroke-width="4"/>',
      thai: () => '<rect width="400" height="440" fill="#7A1F2B"/><path d="M40 372V170L200 60L360 170V372Z" fill="#9B2A3A" ' + O + '/><path d="M20 176L200 40L380 176Q200 150 20 176Z" fill="#F6C44B" ' + O + '/><path d="M60 372V200H340V372" fill="#B8344A" stroke="none"/>' + [96, 160, 240, 304].map((x) => rect(x - 6, 190, 12, 182, 3, '#F6C44B')).join('') + Array.from({ length: 6 }, (_, i) => '<path d="M' + (46 + i * 62) + ' 100V120" stroke="#E9B24B" stroke-width="3"/>' + circ(46 + i * 62, 134, 12, '#E5402A') + '<path d="M' + (46 + i * 62) + ' 146v12" stroke="#E9B24B" stroke-width="3"/>').join('') + '<rect y="372" width="400" height="80" fill="#5B1520"/>',
    }[bgId] || (() => '');
    return out();
  }

  /* ---------- ของตกแต่ง (สติกเกอร์) 18 แบบ × 4 สี + ข้อความ 4 แบบ = 76 ชิ้น วาดรอบจุด 0,0 ขนาดราว ±24 ---------- */
  const SO = 'stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  const sp = (d, f, x) => '<path d="' + d + '" fill="' + f + '" ' + (x && /stroke-width/.test(x) ? SO.replace(/stroke-width="[^"]*"/, '') : SO) + ' ' + (x || '') + '/>';
  const sc_ = (x, y, r, f, ol) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" ' + (ol === false ? '' : SO) + '/>';
  const HEARTD = 'M0 18C-22 4-24-12-12-17C-5-20 0-13 0-9C0-13 5-20 12-17C24-12 22 4 0 18Z';
  const SHAPES = [
    { g: 'love', n: 'หัวใจ', c: ['#E5402A', '#F5A3B5', '#F6C44B', '#9B6FC7'], d: (c) => sp(HEARTD, c) + '<path d="M-10-10Q-7-14-3-11" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".75"/>' },
    { g: 'love', n: 'หัวใจคู่', c: ['#E5402A', '#F5A3B5', '#F6C44B', '#3B7DD8'], d: (c) => '<g transform="translate(-7 -3) scale(.7)">' + sp(HEARTD, lighten(c, 0.35)) + '</g><g transform="translate(7 4) scale(.75)">' + sp(HEARTD, c) + '</g>' },
    { g: 'love', n: 'ดาว', c: ['#F6C44B', '#FFF3DA', '#F5A3B5', '#3B7DD8'], d: (c) => sp('M0-20L6-7L20-6L9 4L12 18L0 11L-12 18L-9 4L-20-6L-6-7Z', c) },
    { g: 'love', n: 'ประกาย', c: ['#F6C44B', '#FFFFFF', '#F5A3B5', '#7FD1E8'], d: (c) => sp('M0-22L4-4L22 0L4 4L0 22L-4 4L-22 0L-4-4Z', c) + sp('M15-15L16-12L19-11L16-10L15-7L14-10L11-11L14-12Z', c, 'stroke-width="1.6"') },
    { g: 'flower', n: 'ดอกไม้', c: ['#F5A3B5', '#FFF3DA', '#9B6FC7', '#F6C44B'], d: (c) => [0, 72, 144, 216, 288].map((a) => '<ellipse cx="0" cy="-10" rx="7" ry="10" fill="' + c + '" ' + SO + ' transform="rotate(' + a + ')"/>').join('') + sc_(0, 0, 5.5, '#F6C44B') },
    { g: 'flower', n: 'กุหลาบ', c: ['#E5402A', '#F5A3B5', '#FFF3DA', '#F6C44B'], d: (c) => '<ellipse cx="-12" cy="12" rx="9" ry="4.5" fill="#3E9B4F" ' + SO + ' transform="rotate(-30 -12 12)"/>' + sc_(0, 0, 14, c) + '<path d="M-7-2Q0-11 7-2Q2 6-5 2Q-2-4 3-2" fill="none" stroke="' + darken(c, 0.3) + '" stroke-width="2.4" stroke-linecap="round"/>' },
    { g: 'flower', n: 'ทิวลิป', c: ['#E5402A', '#F5A3B5', '#F6C44B', '#9B6FC7'], d: (c) => '<path d="M0 4V22" stroke="#3E9B4F" stroke-width="3"/>' + sp('M0 18Q-12 10-8 4L0 14Z', '#3E9B4F') + sp('M-12-14L-6-6L0-16L6-6L12-14L12 0Q0 12-12 0Z', c) },
    { g: 'flower', n: 'ใบไม้', c: ['#3E9B4F', '#8CCB8F', '#C9A227', '#1E8A78'], d: (c) => '<path d="M-16 18Q0 0 16-18" stroke="' + darken(c, 0.25) + '" stroke-width="2.6" fill="none"/>' + [[-8, 9, -40], [0, 0, -40], [8, -9, -40], [-4, 12, 50], [4, 3, 50], [12, -6, 50]].map(([x, y, r]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="3.6" fill="' + c + '" ' + SO + ' transform="rotate(' + r + ' ' + x + ' ' + y + ')"/>').join('') },
    { g: 'party', n: 'ลูกโป่ง', c: ['#E5402A', '#F5A3B5', '#3B7DD8', '#F6C44B'], d: (c) => '<path d="M0 12Q-4 18 2 24" stroke="' + INK + '" stroke-width="1.8" fill="none"/>' + sp('M0 12C-14 8-16-8-12-14C-6-24 6-24 12-14C16-8 14 8 0 12Z', c) + sp('M-3 12L3 12L0 15Z', c, 'stroke-width="1.6"') + '<path d="M-6-12Q-3-16 1-15" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>' },
    { g: 'party', n: 'ของขวัญ', c: ['#E5402A', '#3B7DD8', '#9B6FC7', '#1E8A78'], d: (c) => sp('M-16-4H16V18H-16Z', c) + sp('M-18-10H18V-2H-18Z', lighten(c, 0.15)) + '<path d="M0-10V18" stroke="#F6C44B" stroke-width="5"/><path d="M0-10V18" stroke="' + INK + '" stroke-width="1.2" opacity=".0"/>' + sp('M0-10C-10-22-16-12-6-10ZM0-10C10-22 16-12 6-10Z', '#F6C44B', 'stroke-width="2"') },
    { g: 'party', n: 'แก้วแชมเปญ', c: ['#F2DE8A', '#F5A3B5', '#FFF3DA', '#F6C44B'], d: (c) => '<g transform="rotate(-12)">' + sp('M-6-18H6L4-2Q0 2-4-2Z', c) + '<path d="M0 0V14M-6 16H6" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/></g><g transform="rotate(12) translate(6 0)">' + sp('M-6-18H6L4-2Q0 2-4-2Z', c) + '<path d="M0 0V14M-6 16H6" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/></g>' + sc_(1, -22, 2.2, '#fff', false) + sc_(-4, -26, 1.6, '#fff', false) },
    { g: 'party', n: 'เค้ก', c: ['#F5A3B5', '#FFF3DA', '#9B6FC7', '#7FD1E8'], d: (c) => sp('M-16 4H16V18H-16Z', c) + sp('M-11-8H11V4H-11Z', lighten(c, 0.3)) + '<path d="M-16 8Q-12 12-8 8T0 8T8 8T16 8" stroke="#fff" stroke-width="2.4" fill="none"/>' + '<path d="M0-8V-15" stroke="' + INK + '" stroke-width="2.4"/>' + sp('M0-22Q4-17 0-15Q-4-17 0-22Z', '#F6C44B', 'stroke-width="1.6"') },
    { g: 'wed', n: 'แหวนเพชร', c: ['#F6C44B', '#D9DDE2', '#F5A3B5', '#E9B24B'], d: (c) => '<circle cx="0" cy="6" r="13" fill="none" stroke="' + INK + '" stroke-width="7"/><circle cx="0" cy="6" r="13" fill="none" stroke="' + c + '" stroke-width="4"/>' + sp('M-8-12L-4-18H4L8-12L0-4Z', '#BFE9FF') + '<path d="M-4-18L0-12L4-18M-8-12H8" stroke="' + INK + '" stroke-width="1.4" fill="none"/>' },
    { g: 'wed', n: 'แหวนคู่', c: ['#F6C44B', '#D9DDE2', '#F5A3B5', '#E9B24B'], d: (c) => ['-6', '6'].map((x) => '<circle cx="' + x + '" cy="2" r="11" fill="none" stroke="' + INK + '" stroke-width="6.4"/><circle cx="' + x + '" cy="2" r="11" fill="none" stroke="' + c + '" stroke-width="3.6"/>').join('') },
    { g: 'wed', n: 'นกพิราบ', c: ['#FFFFFF', '#FFF3DA', '#D7EFF7', '#F5D6DE'], d: (c) => sp('M-18 4Q-6-2 4 0L16-6L12 2Q20 4 14 8Q2 16-12 10Z', c) + sp('M-4 0Q0-16 10-20Q8-6 2 2Z', lighten(c, 0.2)) + sc_(11, 0, 1.6, INK, false) + sp('M16-6L22-6L17-3Z', '#F6C44B', 'stroke-width="1.4"') },
    { g: 'wed', n: 'ระฆัง', c: ['#F6C44B', '#FFF3DA', '#F5A3B5', '#D9DDE2'], d: (c) => sp('M-14 10Q-14-14 0-16Q14-14 14 10L18 14H-18Z', c) + sc_(0, 16, 4, darken(c, 0.2)) + sp('M-6-20H6L0-14Z', '#E5402A', 'stroke-width="1.6"') },
    { g: 'wed', n: 'โบว์', c: ['#E5402A', '#F5A3B5', '#3B7DD8', '#FFF3DA'], d: (c) => sp('M0 0C-18-16-24 2-18 8C-10 12-4 6 0 0C4 6 10 12 18 8C24 2 18-16 0 0Z', c) + sp('M-3 0L-10 20L-4 16L0 20Z', darken(c, 0.12), 'stroke-width="2"') + sp('M3 0L10 20L4 16L0 20Z', darken(c, 0.12), 'stroke-width="2"') + sc_(0, 0, 4.4, darken(c, 0.2)) },
    { g: 'wed', n: 'จดหมายรัก', c: ['#FFF3DA', '#F5D6DE', '#D7EFF7', '#FFFFFF'], d: (c) => sp('M-18-12H18V14H-18Z', c) + '<path d="M-18-12L0 4L18-12" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' + '<g transform="translate(0 4) scale(.4)">' + sp(HEARTD, '#E5402A') + '</g>' },
  ];
  const WORDS = [['LOVE', '#E5402A', 'Georgia,serif'], ['Mr & Mrs', '#1A1410', 'Georgia,serif'], ['Just Married', '#9B2A3A', 'Georgia,serif'], ['ยินดีด้วย', '#E5402A', 'sans-serif']];
  const STK = [];
  SHAPES.forEach((sh) => sh.c.forEach((c) => STK.push({ g: sh.g, n: sh.n, svg: sh.d(c) })));
  WORDS.forEach(([t, c, f]) => { const w = t.length * 7 + 14; STK.push({ g: 'word', n: t, w, svg: '<rect x="' + -w / 2 + '" y="-12" width="' + w + '" height="24" rx="12" fill="#FFF3DA" ' + SO + '/><text x="0" y="5" text-anchor="middle" font-family="' + f + '" font-weight="800" font-size="13" fill="' + c + '">' + t.replace('&', '&amp;') + '</text>' }); });
  const STK_GROUPS = [['love', 'หัวใจ & ดาว'], ['flower', 'ดอกไม้'], ['party', 'ปาร์ตี้'], ['wed', 'งานแต่ง'], ['word', 'ข้อความ']];
  const MAX_STK = 40;
  const stkSvg = (k, sel) => { const [id, x, y, sz, r] = k; const it = STK[id]; if (!it) return ''; return '<g data-si="' + sel.i + '" transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + sz + ')">' + (sel.on ? '<circle r="30" fill="rgba(255,255,255,.18)" stroke="#fff" stroke-width="' + 2 / sz + '" stroke-dasharray="' + 6 / sz + ' ' + 4 / sz + '"/>' : '<circle r="26" fill="transparent"/>') + it.svg + '</g>'; };

  /* ---------- ลายเส้นคำอวยพร ---------- */
  const INKC = ['#1A1410', '#FFFFFF', '#E5402A', '#F5A3B5', '#F6C44B', '#3B7DD8', '#1E8A78', '#9B6FC7'];
  const INKW = [4, 8, 14];
  const strokePath = (p) => {
    if (p.length < 4) return p.length === 2 ? 'M' + p[0] + ' ' + p[1] + 'l0.1 0' : '';
    let d = 'M' + p[0] + ' ' + p[1];
    for (let i = 2; i < p.length - 2; i += 2) d += 'Q' + p[i] + ' ' + p[i + 1] + ' ' + ((p[i] + p[i + 2]) / 2).toFixed(1) + ' ' + ((p[i + 1] + p[i + 3]) / 2).toFixed(1);
    return d + 'L' + p[p.length - 2] + ' ' + p[p.length - 1];
  };
  const inkSvg = (ink) => (ink || []).map((s) => '<path d="' + strokePath(s.p) + '" fill="none" stroke="' + INKC[s.c] + '" stroke-width="' + INKW[s.w] + '" stroke-linecap="round" stroke-linejoin="round"' + (s.c === 1 ? ' style="paint-order:stroke"' : '') + '/>').join('');

  /* ---------- ท่าทางคู่ (พิกัดแขนเฉพาะตัว: [จุดโค้ง x,y, ปลายมือ x,y]) ---------- */
  const POSES = {
    side: { x1: 112, x2: 288 },
    hold: { x1: 138, x2: 262, link: true },
    wave: { x1: 138, x2: 262, link: true, B: { L: [-66, 196, -58, 150] }, G: { R: [66, 196, 60, 148] } },
    heart: { x1: 144, x2: 256, heart: true, B: { R: [52, 214, 46, 236] }, G: { L: [-52, 214, -46, 236] } },
    cheek: { x1: 140, x2: 260, rb: 6, rg: -6, link: true },
    hug: { x1: 150, x2: 250, rb: 3, rg: -4, B: { R: [62, 206, 74, 222] }, G: { L: [-66, 264, -104, 258], frontL: true } },
  };

  /* ---------- ประกอบทั้งภาพ ---------- */
  function compose(st, who, opts) {
    opts = opts || {};
    const b = st.bride, g = st.groom, sc = st.scene;
    const both = who === 'both';
    const PO = both ? (POSES[sc.pose] || POSES.side) : POSES.side;
    const x1 = PO.x1, x2 = PO.x2;
    const wrap = (inner, x, kls, rot) => '<g transform="translate(' + x + ',0)' + (rot ? ' rotate(' + rot + ' 0 380)' : '') + '"><g class="ch ' + kls + '">' + inner + '</g></g>';
    let chars = '';
    const sh = (x, rx) => ell(x, 382, rx, 8, 'rgba(0,0,0,.22)');
    const B = () => bride(b, SKIN[b.skin], SKIN_D[b.skin], both ? PO.B : null);
    const G = () => groom(g, SKIN[g.skin], SKIN_D[g.skin], both ? PO.G : null);
    const tr = (inner, k) => '<g transform="translate(200 440) scale(' + k + ') translate(-200 -440)">' + inner + '</g>';
    if (both) {
      chars += sh(x1, 70) + sh(x2, 40) + wrap(B(), x1, 'ch bob1', PO.rb) + wrap(G(), x2, 'ch bob2', PO.rg);
      if (PO.heart) chars += '<g transform="translate(200 214)"><path d="M0 24C-24 8-28-12-14-18C-6-21 0-14 0-10C0-14 6-21 14-18C28-12 24 8 0 24Z" fill="#E5402A" ' + O + ' stroke-width="3"/><path d="M-9-11Q-6-15-3-12" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".75"/></g>';
      if (PO.link) chars += '<path d="M' + (x1 + 30) + ' 262Q200 280 ' + (x2 - 42) + ' 296" fill="none" stroke="' + INK + '" stroke-width="14" stroke-linecap="round"/><path d="M' + (x1 + 30) + ' 262Q200 280 ' + (x2 - 42) + ' 296" fill="none" stroke="' + SKIN[b.skin] + '" stroke-width="8" stroke-linecap="round"/>' + circ(200, 280, 7, SKIN[g.skin]);
    } else if (who === 'bride') chars += tr(sh(200, 70) + wrap(B(), 200, 'ch bob1'), 1.18);
    else chars += tr(sh(200, 40) + wrap(G(), 200, 'ch bob2'), 1.18);
    let fx = '';
    if (sc.hearts) fx += [[60, 120], [340, 100], [330, 250], [70, 270]].map(([x, y], i) => '<path class="fl f' + (i % 3) + '" d="M' + x + ' ' + (y + 10) + 'C' + (x - 20) + ' ' + (y - 4) + ' ' + (x - 12) + ' ' + (y - 18) + ' ' + x + ' ' + (y - 8) + 'C' + (x + 12) + ' ' + (y - 18) + ' ' + (x + 20) + ' ' + (y - 4) + ' ' + x + ' ' + (y + 10) + 'Z" fill="' + ['#F5A3B5', '#E5402A', '#FFF3DA', '#F6C44B'][i % 4] + '" ' + O + ' stroke-width="2.4"/>').join('');
    if (sc.sparkle) fx += [[100, 70], [300, 150], [40, 200], [360, 330], [170, 40]].map(([x, y], i) => '<path class="tw t' + (i % 3) + '" d="M' + x + ' ' + (y - 11) + 'L' + (x + 3) + ' ' + (y - 3) + 'L' + (x + 11) + ' ' + y + 'L' + (x + 3) + ' ' + (y + 3) + 'L' + x + ' ' + (y + 11) + 'L' + (x - 3) + ' ' + (y + 3) + 'L' + (x - 11) + ' ' + y + 'L' + (x - 3) + ' ' + (y - 3) + 'Z" fill="#F6C44B" stroke="' + INK + '" stroke-width="1.6"/>').join('');
    if (sc.banner) {
      const cfg = A.store.get('spot:cfg', {}) || {};
      const t = String(sc.title != null ? sc.title : (cfg.couple || '')).trim() || 'Just Married';
      fx += '<g><path d="M30 2Q200 26 370 2" fill="none" stroke="#6B5A48" stroke-width="3"/>' + '<rect x="120" y="8" width="160" height="28" rx="8" fill="#FFF3DA" ' + O + ' transform="rotate(-1.5 200 22)"/><text x="200" y="28" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="' + (t.length > 14 ? 13 : 17) + '" fill="#7A1F2B" transform="rotate(-1.5 200 22)">' + t.replace(/[<>&]/g, '') + '</text></g>';
    }
    const stk = (st.stk || []).map((k, i) => stkSvg(k, { i, on: opts.sel === i })).join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 440" class="du-svg">' + scene(sc.bg) + chars + fx + '<g class="du-stk">' + stk + '</g><g class="du-ink">' + inkSvg(st.ink) + '</g></svg>';
  }
  function thumb(kind, st, vb) {
    const inner = kind === 'bride' ? bride(st.bride, SKIN[st.bride.skin], SKIN_D[st.bride.skin]) : groom(st.groom, SKIN[st.groom.skin], SKIN_D[st.groom.skin]);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" width="100%" height="100%"><rect x="-200" y="-100" width="700" height="700" fill="#FFF3DA"/>' + inner + '</svg>';
  }

  /* ---------- หมวดหมู่ของแผงตัวเลือก ---------- */
  const CATS = {
    bride: [
      { k: 'skin', l: 'ผิว', t: 'color', cols: SKIN },
      { k: 'hair', l: 'ทรงผม', t: 'choice', opts: OPT.brideHair, vb: '-80 70 160 210' },
      { k: 'hairc', l: 'สีผม', t: 'color', cols: HAIRC },
      { k: 'dress', l: 'ชุด', t: 'choice', opts: OPT.dress, vb: '-110 180 220 220' },
      { k: 'dressc', l: 'สีชุด', t: 'color', cols: DRESSC },
      { k: 'sash', l: 'สีผ้าคาด', t: 'color', cols: ACC },
      { k: 'head', l: 'เครื่องประดับผม', t: 'choice', opts: OPT.head, vb: '-70 60 140 140' },
      { k: 'veil', l: 'ผ้าคลุม', t: 'choice', opts: OPT.veil, vb: '-100 60 200 260' },
      { k: 'ear', l: 'ต่างหู', t: 'choice', opts: OPT.ear, vb: '-80 120 160 100' },
      { k: 'neck', l: 'สร้อยคอ', t: 'choice', opts: OPT.neck, vb: '-60 170 120 90' },
      { k: 'glove', l: 'ถุงมือ', t: 'choice', opts: OPT.glove, vb: '-70 210 140 90' },
      { k: 'bouq', l: 'ช่อดอกไม้', t: 'choice', opts: OPT.bouq, vb: '-60 220 120 110' },
      { k: 'bouqc', l: 'สีดอกไม้', t: 'color', cols: BQ },
      { k: 'expr', l: 'สีหน้า', t: 'choice', opts: OPT.expr, vb: '-60 90 120 120' },
    ],
    groom: [
      { k: 'skin', l: 'ผิว', t: 'color', cols: SKIN },
      { k: 'hair', l: 'ทรงผม', t: 'choice', opts: OPT.groomHair, vb: '-80 70 160 160' },
      { k: 'hairc', l: 'สีผม', t: 'color', cols: HAIRC },
      { k: 'suit', l: 'ชุด', t: 'choice', opts: OPT.suit, vb: '-70 180 140 230' },
      { k: 'suitc', l: 'สีชุด', t: 'color', cols: SUITC },
      { k: 'gneck', l: 'เนคไท/โบว์', t: 'choice', opts: OPT.gneck, vb: '-50 190 100 90' },
      { k: 'gneckc', l: 'สีเนคไท/กั๊ก', t: 'color', cols: ACC },
      { k: 'hat', l: 'หมวก', t: 'choice', opts: OPT.hat, vb: '-60 40 120 130' },
      { k: 'glasses', l: 'แว่นตา', t: 'choice', opts: OPT.glasses, vb: '-60 120 120 70' },
      { k: 'bout', l: 'ดอกไม้ติดอก', t: 'choice', opts: OPT.bout, vb: '-40 200 90 80' },
      { k: 'boutc', l: 'สีดอกไม้', t: 'color', cols: BQ },
      { k: 'expr', l: 'สีหน้า', t: 'choice', opts: OPT.expr, vb: '-60 90 120 120' },
    ],
    scene: [
      { k: 'bg', l: 'ฉากหลัง', t: 'bgchoice', opts: OPT.bg },
      { k: 'pose', l: 'ท่าทาง', t: 'text', opts: OPT.pose },
      { k: 'hearts', l: 'หัวใจลอย', t: 'text', opts: [[1, 'เปิด'], [0, 'ปิด']] },
      { k: 'sparkle', l: 'ประกาย', t: 'text', opts: [[1, 'เปิด'], [0, 'ปิด']] },
      { k: 'banner', l: 'ป้ายชื่อคู่บ่าวสาว', t: 'text', opts: [[1, 'เปิด'], [0, 'ปิด']] },
    ],
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const loadState = () => {
    const s = A.store.get('dress:state', null);
    return s && s.bride && s.groom && s.scene ? { bride: Object.assign({}, DEF.bride, s.bride), groom: Object.assign({}, DEF.groom, s.groom), scene: Object.assign({}, DEF.scene, s.scene), stk: Array.isArray(s.stk) ? s.stk : [], ink: Array.isArray(s.ink) ? s.ink : [] } : clone(DEF);
  };


  /* ---------- แปลงผลงานเป็นลิงก์สั้น (สำหรับ QR) — ไม่ต้องมีเซิร์ฟเวอร์ ข้อมูลอยู่ในลิงก์เอง ---------- */
  const BF = [['skin'], ['hair', OPT.brideHair], ['hairc'], ['dress', OPT.dress], ['dressc'], ['sash'], ['head', OPT.head], ['veil', OPT.veil], ['ear', OPT.ear], ['neck', OPT.neck], ['glove', OPT.glove], ['bouq', OPT.bouq], ['bouqc'], ['expr', OPT.expr]];
  const GF = [['skin'], ['hair', OPT.groomHair], ['hairc'], ['suit', OPT.suit], ['suitc'], ['gneck', OPT.gneck], ['gneckc'], ['hat', OPT.hat], ['glasses', OPT.glasses], ['bout', OPT.bout], ['boutc'], ['expr', OPT.expr]];
  const SF = [['bg', OPT.bg], ['pose', OPT.pose], ['hearts'], ['sparkle'], ['banner']];
  const WHO = ['both', 'bride', 'groom'];
  const qx = (x) => Math.max(0, Math.min(255, Math.round((x / 400) * 255))), qy = (y) => Math.max(0, Math.min(255, Math.round((y / 440) * 255)));
  const ux = (v) => Math.round((v / 255) * 4000) / 10, uy = (v) => Math.round((v / 255) * 4400) / 10;
  // ลดจุดของเส้น (Ramer–Douglas–Peucker) บนตาราง 256×256
  function rdp(pts, tol) {
    if (pts.length <= 2 || tol <= 0) return pts;
    const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
    const stack = [[0, pts.length - 1]];
    while (stack.length) {
      const [a, b] = stack.pop(); const [x1, y1] = pts[a], [x2, y2] = pts[b];
      let md = -1, mi = -1; const L = Math.hypot(x2 - x1, y2 - y1) || 1;
      for (let i = a + 1; i < b; i++) { const d = Math.abs((x2 - x1) * (y1 - pts[i][1]) - (x1 - pts[i][0]) * (y2 - y1)) / L; if (d > md) { md = d; mi = i; } }
      if (md > tol) { keep[mi] = 1; stack.push([a, mi], [mi, b]); }
    }
    return pts.filter((_, i) => keep[i]);
  }
  function packState(st, who, tol) {
    const out = [1, Math.max(0, WHO.indexOf(who))];
    const put = (obj, F) => F.forEach(([k, list]) => { const v = obj[k]; out.push(list ? Math.max(0, list.findIndex((o) => String(o[0]) === String(v))) : (+v || 0) & 255); });
    put(st.bride, BF); put(st.groom, GF); put(st.scene, SF);
    const cfg = A.store.get('spot:cfg', {}) || {};
    const title = Array.from(new TextEncoder().encode(String(st.scene.title != null ? st.scene.title : cfg.couple || '').trim().slice(0, 30))).slice(0, 80);
    out.push(title.length); title.forEach((b) => out.push(b));
    const stk = (st.stk || []).slice(0, MAX_STK);
    out.push(stk.length);
    stk.forEach(([id, x, y, sz, r]) => out.push(id & 255, qx(x), qy(y), Math.max(1, Math.min(255, Math.round(sz * 50))), Math.round((((r % 360) + 360) % 360) / 360 * 256) & 255));
    const ink = (st.ink || []).filter((s) => s.p && s.p.length >= 2).slice(0, 255);
    out.push(ink.length);
    ink.forEach((s) => {
      let pts = [];
      for (let i = 0; i < s.p.length; i += 2) { const q = [qx(s.p[i]), qy(s.p[i + 1])]; const l = pts[pts.length - 1]; if (!l || l[0] !== q[0] || l[1] !== q[1]) pts.push(q); }
      pts = rdp(pts, tol);
      // แทรกจุดกลางถ้ากระโดดเกิน ±127
      const fin = [pts[0]];
      for (let i = 1; i < pts.length; i++) { const a = fin[fin.length - 1], b = pts[i], n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 127); for (let k = 1; k <= n; k++) fin.push([Math.round(a[0] + ((b[0] - a[0]) * k) / n), Math.round(a[1] + ((b[1] - a[1]) * k) / n)]); }
      out.push(((s.c & 15) << 4) | (s.w & 15));
      let n = fin.length; do { out.push((n & 127) | (n > 127 ? 128 : 0)); n >>= 7; } while (n);
      out.push(fin[0][0], fin[0][1]);
      for (let i = 1; i < fin.length; i++) out.push((fin[i][0] - fin[i - 1][0]) & 255, (fin[i][1] - fin[i - 1][1]) & 255);
    });
    return new Uint8Array(out);
  }
  function unpackState(u8) {
    let i = 0; const nx = () => { if (i >= u8.length) throw new Error('short'); return u8[i++]; };
    if (nx() !== 1) throw new Error('ver');
    const who = WHO[nx()] || 'both', st = clone(DEF);
    const get = (obj, F) => F.forEach(([k, list]) => { const v = nx(); obj[k] = list ? (list[v] || list[0])[0] : v; });
    get(st.bride, BF); get(st.groom, GF); get(st.scene, SF);
    const tl = nx(); st.scene.title = new TextDecoder().decode(u8.slice(i, i + tl)); i += tl;
    const ns = nx(); for (let k = 0; k < ns; k++) { const id = nx(), x = ux(nx()), y = uy(nx()), sz = nx() / 50, r = Math.round((nx() / 256) * 360); st.stk.push([id, x, y, sz, r]); }
    const ni = nx();
    for (let k = 0; k < ni; k++) {
      const cw = nx(); let n = 0, sh = 0, b; do { b = nx(); n |= (b & 127) << sh; sh += 7; } while (b & 128);
      let x = nx(), y = nx(); const p = [ux(x), uy(y)];
      for (let j = 1; j < n; j++) { x = (x + ((nx() << 24) >> 24)) & 255; y = (y + ((nx() << 24) >> 24)) & 255; p.push(ux(x), uy(y)); }
      st.ink.push({ c: cw >> 4, w: cw & 15, p });
    }
    return { st, who };
  }
  const b64u = (u8) => { let s = ''; u8.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = (t) => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, (c) => c.charCodeAt(0)); };
  async function zip(u8, dir) {
    const S = dir ? (typeof CompressionStream !== 'undefined' && new CompressionStream('deflate-raw')) : (typeof DecompressionStream !== 'undefined' && new DecompressionStream('deflate-raw'));
    if (!S) return null;
    const out = new Response(new Blob([u8]).stream().pipeThrough(S));
    return new Uint8Array(await out.arrayBuffer());
  }
  const shareBase = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const MAX_LINK = 1000; // ~QR version 22: สแกนจากจอได้ชัวร์
  // คืนลิงก์ที่สั้นพอจะใส่ QR ได้ (ลดรายละเอียดเส้นทีละขั้นถ้ายาวเกิน) หรือ null
  async function shareLink(st, who) {
    for (const tol of [0, 0.6, 1, 1.6, 2.4, 3.4, 5, 7, 9.5]) {
      const raw = packState(st, who, tol);
      const z = await zip(raw, true).catch(() => null);
      const body = z && z.length < raw.length ? 'z' + b64u(z) : 'r' + b64u(raw);
      const url = shareBase() + '#s=' + body;
      if (url.length <= MAX_LINK) return { url, tol };
    }
    return null;
  }
  async function readLink(hash) {
    const m = /[#&]s=([zr])([A-Za-z0-9_-]+)/.exec(hash || '');
    if (!m) return null;
    let u8 = unb64u(m[2]);
    if (m[1] === 'z') u8 = await zip(u8, false);
    return unpackState(u8);
  }
  // สร้างรูป PNG ของผลงาน (พร้อมแถบชื่องานด้านล่าง)
  function renderPng(st, who, title) {
    return new Promise((resolve, reject) => {
      const W = 1000, H = 1100, F = 120;
      // แปลงผ่าน DOM ก่อน เพื่อให้ได้ XML ที่ถูกต้องเสมอ (สตริงบางส่วนมี attribute ซ้ำ)
      const holder = document.createElement('div');
      holder.innerHTML = compose(st, who);
      const svgEl = holder.firstElementChild;
      svgEl.setAttribute('width', W); svgEl.setAttribute('height', H);
      const svg = new XMLSerializer().serializeToString(svgEl);
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H + F;
        const g = cv.getContext('2d');
        g.fillStyle = '#0B0707'; g.fillRect(0, 0, W, H + F);
        g.drawImage(img, 0, 0, W, H);
        g.fillStyle = '#F60D1B'; g.fillRect(0, H, W, 6);
        g.fillStyle = '#fff'; g.textAlign = 'center';
        g.font = '800 44px "Noto Sans Thai","Sarabun",system-ui,sans-serif';
        g.fillText(title || 'Just Married', W / 2, H + 64);
        g.fillStyle = '#A1A1AA'; g.font = '600 24px system-ui,sans-serif';
        g.fillText('33PHOTO GAME', W / 2, H + 100);
        cv.toBlob((b) => (b ? resolve(b) : reject(new Error('blob'))), 'image/png');
      };
      img.onerror = () => reject(new Error('svg'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  const pngTitle = (st) => { const cfg = A.store.get('spot:cfg', {}) || {}; return String(st.scene.title != null ? st.scene.title : (A.store.get('event:name', '') || cfg.couple || '')).trim() || 'Just Married'; };
  // บันทึกไฟล์: มือถือใช้เมนูแชร์ (บันทึกลงคลังรูปได้) ไม่งั้นดาวน์โหลด
  async function saveBlob(blob, name) {
    const file = typeof File !== 'undefined' ? new File([blob], name, { type: 'image/png' }) : null;
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && !navigator.webdriver && matchMedia('(pointer:coarse)').matches) {
      try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e && e.name === 'AbortError') return false; }
    }
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  }
  // หน้าที่แขกเปิดจากการสแกน QR: วาดรูปเดิมขึ้นมาให้บันทึก
  async function viewShare() {
    const view = document.getElementById('view');
    document.body.classList.add('shareview');
    const box = el('div', { class: 'scroll' }, el('div', { class: 'col share-col' }, el('div', { class: 'label' }, 'กำลังเตรียมรูป...')));
    view.innerHTML = ''; view.append(box);
    let data = null;
    try { data = await readLink(location.hash); } catch (e) { data = null; }
    const col = box.firstChild; col.innerHTML = '';
    if (!data) { col.append(el('div', { class: 'display' }, 'เปิดรูปนี้ไม่ได้'), el('div', { class: 'small' }, 'ลองสแกน QR อีกครั้ง'), el('button', { class: 'btn', type: 'button', onclick: () => { location.hash = ''; location.reload(); } }, 'ไปหน้าเกม')); return; }
    const blob = await renderPng(data.st, data.who, pngTitle(data.st));
    const url = URL.createObjectURL(blob);
    col.append(
      el('img', { class: 'share-logo', src: A.logoSrc ? A.logoSrc() : 'icons/logo.png', alt: '' }),
      el('div', { class: 'display' }, 'รูปคู่บ่าวสาวของคุณ'),
      el('img', { class: 'share-img', id: 'share-img', src: url, alt: 'รูปคู่บ่าวสาวที่แต่ง' }),
      el('button', { class: 'btn lg', type: 'button', id: 'share-save', onclick: () => saveBlob(blob, 'couple-33photo.png') }, 'บันทึกรูป'),
      el('div', { class: 'small', style: { textAlign: 'center' } }, 'ถ้าบันทึกไม่ได้ ให้กดค้างที่รูป แล้วเลือก "บันทึกรูปภาพ"'));
    A._share = { blob, data };
  }
  A.dress = { compose, packState, unpackState, shareLink, readLink, renderPng, viewShare, STK, POSES };

  A.register({
    id: 'dressup', title: 'แต่งตัวบ่าวสาว', tag: 'DRESS-UP STUDIO', kind: 'solo', min: 1, max: 1, hud: false, studio: true,
    color: 'var(--blush)', on: 'var(--ink)',
    desc: 'แต่งชุดแต่งงานให้คู่บ่าวสาวการ์ตูน เลือกชุด ผม เครื่องประดับ ฉากหลัง แล้วบันทึกเป็นรูป',
    how: 'เลือกแท็บเจ้าสาว เจ้าบ่าว หรือฉาก แล้วแตะตัวเลือกด้านล่าง ตัวละครเปลี่ยนทันที ไม่มีเวลาจำกัดและไม่มีคะแนน กดสุ่มเพื่อให้ช่วยแต่ง กดบันทึกรูปเพื่อเก็บเป็นไฟล์ภาพ',
    settings: [
      { key: 'who', label: 'ตัวละครที่แต่ง', opts: [['both', 'คู่บ่าวสาว'], ['bride', 'เจ้าสาวคนเดียว'], ['groom', 'เจ้าบ่าวคนเดียว']], def: 'both' },
      { key: 'theme', label: 'สไตล์ชุดที่ให้เลือก', opts: [['all', 'ทั้งหมด'], ['w', 'สากล'], ['t', 'ไทย']], def: 'all' },
      { key: 'start', label: 'เริ่มจาก', opts: [['keep', 'ต่อจากที่แต่งไว้'], ['new', 'เริ่มใหม่'], ['rand', 'สุ่มชุดให้']], def: 'keep' },
      { key: 'anim', label: 'ตัวละครขยับตัว (กินเครื่อง)', opts: [[1, 'เปิด'], [0, 'ปิด']], def: 0 },
    ],
    create(ctx) {
      const { host, S } = ctx;
      host.classList.add('plain');
      const theme = S.theme;
      let st = S.start === 'new' ? clone(DEF) : loadState();
      let who = S.who, tab = who === 'groom' ? 'groom' : who === 'bride' ? 'bride' : 'bride', cat = 0;
      const okTheme = (o) => theme === 'all' || !o[2] || o[2] === theme;
      const rnd = () => {
        const R = (arr) => pick(arr.filter(okTheme))[0];
        const b = st.bride, g = st.groom;
        b.skin = g.skin = Math.floor(Math.random() * 5); b.hair = pick(OPT.brideHair)[0]; b.hairc = Math.floor(Math.random() * 7);
        b.dress = R(OPT.dress); b.dressc = Math.floor(Math.random() * 8); b.sash = Math.floor(Math.random() * 7); b.head = R(OPT.head); b.veil = pick(OPT.veil)[0];
        b.ear = pick(OPT.ear)[0]; b.neck = pick(OPT.neck)[0]; b.glove = pick(OPT.glove)[0]; b.bouq = pick(OPT.bouq)[0]; b.bouqc = Math.floor(Math.random() * 5); b.expr = pick(OPT.expr)[0];
        g.hair = pick(OPT.groomHair)[0]; g.hairc = Math.floor(Math.random() * 7); g.suit = R(OPT.suit); g.suitc = Math.floor(Math.random() * 7);
        g.gneck = pick(OPT.gneck)[0]; g.gneckc = Math.floor(Math.random() * 7); g.hat = pick(OPT.hat)[0]; g.glasses = pick(OPT.glasses)[0]; g.bout = pick(OPT.bout)[0]; g.boutc = Math.floor(Math.random() * 5); g.expr = pick(OPT.expr)[0];
        st.scene.bg = pick(OPT.bg)[0];
        if (theme === 't') st.scene.bg = 'thai';
      };
      if (S.start === 'rand') rnd();
      // ปรับค่าที่ไม่อยู่ในสไตล์ที่เลือก
      const fix = () => {
        if (theme === 'all') return;
        if (!OPT.dress.find((o) => o[0] === st.bride.dress && okTheme(o))) st.bride.dress = OPT.dress.find(okTheme)[0];
        if (!OPT.suit.find((o) => o[0] === st.groom.suit && okTheme(o))) st.groom.suit = OPT.suit.find(okTheme)[0];
        if (!OPT.head.find((o) => o[0] === st.bride.head && okTheme(o))) st.bride.head = 'none';
      };
      fix();

      const stage = el('div', { class: 'du-stage', id: 'du-stage' });
      const stkBar = el('div', { class: 'du-stkbar', id: 'du-stkbar' });
      const stageWrap = el('div', { class: 'du-stagewrap' }, stage, stkBar);
      const drawBar = el('div', { class: 'du-drawbar', id: 'du-drawbar' });
      if (!Array.isArray(st.stk)) st.stk = [];
      if (!Array.isArray(st.ink)) st.ink = [];
      let sel = null, mode = 'edit', inkC = 0, inkW = 1, decoGroup = 0;
      const tabs = el('div', { class: 'du-tabs' });
      const cats = el('div', { class: 'du-cats' });
      const opts = el('div', { class: 'du-opts', id: 'du-opts' });
      const note = el('div', { class: 'du-note', id: 'du-note' });
      const act = el('div', { class: 'du-act' });
      const root = el('div', { class: 'du' + (+S.anim && !A.prefs.lite ? ' anim' : '') }, stageWrap, el('div', { class: 'du-panel' }, tabs, cats, opts, act, drawBar, note));
      host.append(root);
      const save = () => A.store.set('dress:state', st);
      const render = () => { stage.innerHTML = compose(st, who, { sel: mode === 'edit' ? sel : null }); drawStkBar(); };
      const say = (t) => { note.textContent = t; };
      const set = (k, v) => {
        const target = tab === 'scene' ? st.scene : st[tab];
        target[k] = typeof v === 'number' || k === 'skin' ? v : v;
        save(); render(); drawOpts();
        const pc = A.fx.at(host, stage);
        A.fx.burst(host, pc.x, pc.y + 20, { n: 8, spread: 60, size: 8 });
        A.sfx('pop');
      };
      const list = () => CATS[tab];
      function drawTabs() {
        tabs.innerHTML = '';
        const T = [['bride', 'เจ้าสาว'], ['groom', 'เจ้าบ่าว'], ['decor', 'ของตกแต่ง'], ['scene', 'ฉาก/ท่าทาง']].filter(([k]) => k === 'scene' || k === 'decor' || who === 'both' || who === k);
        T.forEach(([k, l]) => tabs.append(el('button', { class: 'du-tab' + (tab === k ? ' on' : ''), type: 'button', 'data-tab': k, onclick: () => { tab = k; cat = 0; drawTabs(); drawCats(); drawOpts(); } }, l)));
      }
      function drawCats() {
        cats.innerHTML = '';
        if (tab === 'decor') {
          STK_GROUPS.forEach(([g, l], i) => cats.append(el('button', { class: 'du-cat' + (decoGroup === i ? ' on' : ''), type: 'button', 'data-cat': 'stk-' + g, onclick: () => { decoGroup = i; drawCats(); drawOpts(); } }, l)));
          return;
        }
        list().forEach((c, i) => cats.append(el('button', { class: 'du-cat' + (cat === i ? ' on' : ''), type: 'button', 'data-cat': c.k, onclick: () => { cat = i; drawCats(); drawOpts(); } }, c.l)));
        const on = cats.querySelector('.on');
        if (on && on.scrollIntoView) { try { cats.scrollLeft = Math.max(0, on.offsetLeft - 30); } catch (_) { /* ไม่เป็นไร */ } }
      }
      function drawOpts() {
        opts.innerHTML = '';
        if (tab === 'decor') {
          const g = STK_GROUPS[decoGroup][0];
          STK.forEach((it, id) => {
            if (it.g !== g) return;
            opts.append(el('button', { class: 'du-op du-stkop', type: 'button', 'data-stk': id, 'aria-label': it.n, onclick: () => addSticker(id) },
              el('div', { class: 'du-th', html: '<svg viewBox="' + (it.w ? (-it.w / 2 - 4) + ' -' + (it.w / 2 + 4) + ' ' + (it.w + 8) + ' ' + (it.w + 8) : '-30 -30 60 60') + '" width="100%" height="100%">' + it.svg + '</svg>' })));
          });
          return;
        }
        const c = list()[cat];
        const cur = (tab === 'scene' ? st.scene : st[tab])[c.k];
        if (c.t === 'color') {
          c.cols.forEach((col, i) => opts.append(el('button', { class: 'du-sw' + (cur === i ? ' on' : ''), type: 'button', 'data-val': i, 'aria-label': c.l + ' ' + (i + 1), style: { background: col }, onclick: () => set(c.k, i) })));
        } else if (c.t === 'choice' || c.t === 'bgchoice') {
          c.opts.filter(okTheme).forEach((o) => {
            const sel = String(cur) === String(o[0]);
            let body;
            if (c.t === 'choice') {
              const probe = clone(st);
              probe[tab][c.k] = o[0];
              body = el('div', { class: 'du-th', html: thumb(tab, probe, c.vb) });
            } else {
              const probe = clone(st); probe.scene.bg = o[0];
              body = el('div', { class: 'du-th', html: '<svg viewBox="0 0 400 440" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">' + scene(o[0]) + '</svg>' });
            }
            opts.append(el('button', { class: 'du-op' + (sel ? ' on' : ''), type: 'button', 'data-val': o[0], onclick: () => set(c.k, o[0]) }, body, el('span', null, o[1])));
          });
        } else {
          c.opts.forEach((o) => opts.append(el('button', { class: 'du-chip' + (String(cur) === String(o[0]) ? ' on' : ''), type: 'button', 'data-val': o[0], onclick: () => set(c.k, typeof o[0] === 'number' ? o[0] : o[0]) }, o[1])));
        }
      }
      // ---------- ของตกแต่ง ----------
      function addSticker(id) {
        if (st.stk.length >= MAX_STK) { say('ใส่ของตกแต่งได้สูงสุด ' + MAX_STK + ' ชิ้น ลบบางชิ้นก่อน'); A.sfx('bad'); return; }
        const n = st.stk.length;
        st.stk.push([id, 200 + ((n * 37) % 120) - 60, 150 + ((n * 53) % 140) - 50, STK[id].g === 'word' ? 1.6 : 1.3, 0]);
        sel = st.stk.length - 1;
        save(); render(); A.sfx('pop');
        say('ลากของตกแต่งไปวางตรงไหนก็ได้ ปรับขนาด หมุน หรือลบได้ที่แถบใต้ภาพ');
      }
      function drawStkBar() {
        stkBar.innerHTML = '';
        const on = mode === 'edit' && sel != null && !!st.stk[sel];
        stkBar.classList.toggle('on', on);
        if (!on) return;
        const k = st.stk[sel];
        const b = (id, t, fn) => el('button', { type: 'button', id, onclick: (e) => { e.stopPropagation(); fn(); save(); render(); } }, t);
        stkBar.append(
          b('stk-down', 'เล็กลง', () => { k[3] = Math.max(0.5, +(k[3] / 1.2).toFixed(2)); }),
          b('stk-up', 'ใหญ่ขึ้น', () => { k[3] = Math.min(4, +(k[3] * 1.2).toFixed(2)); }),
          b('stk-rot', 'หมุน', () => { k[4] = (k[4] + 30) % 360; }),
          b('stk-front', 'ไว้หน้าสุด', () => { st.stk.splice(sel, 1); st.stk.push(k); sel = st.stk.length - 1; }),
          b('stk-del', 'ลบ', () => { st.stk.splice(sel, 1); sel = null; }),
          b('stk-ok', 'เสร็จ', () => { sel = null; }));
      }
      const svgPt = (e) => {
        const svg = stage.querySelector('svg'), m = svg && svg.getScreenCTM && svg.getScreenCTM();
        if (!m) return null;
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const q = pt.matrixTransform(m.inverse());
        return { x: Math.max(0, Math.min(400, q.x)), y: Math.max(0, Math.min(440, q.y)) };
      };
      const r1 = (v) => Math.round(v * 10) / 10;
      let drag = null, stroke = null, live = null;
      stage.addEventListener('pointerdown', (e) => {
        const pt = svgPt(e); if (!pt) return;
        e.preventDefault();
        if (mode === 'draw') {
          if (stroke) return; // นิ้วเดียวพอ กันเส้นพันกัน
          try { stage.setPointerCapture(e.pointerId); } catch (_) { /* ไม่เป็นไร */ }
          stroke = { c: inkC, w: inkW, p: [r1(pt.x), r1(pt.y)] };
          stroke.pid = e.pointerId;
          live = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          live.setAttribute('fill', 'none'); live.setAttribute('stroke', INKC[inkC]); live.setAttribute('stroke-width', INKW[inkW]);
          live.setAttribute('stroke-linecap', 'round'); live.setAttribute('stroke-linejoin', 'round');
          live.setAttribute('d', strokePath(stroke.p));
          const layer = stage.querySelector('.du-ink');
          if (layer) layer.append(live);
          return;
        }
        const g = e.target.closest && e.target.closest('[data-si]');
        if (g) {
          sel = +g.getAttribute('data-si');
          const k = st.stk[sel];
          if (!k) { sel = null; return; }
          drag = { pid: e.pointerId, dx: pt.x - k[1], dy: pt.y - k[2] };
          try { stage.setPointerCapture(e.pointerId); } catch (_) { /* ไม่เป็นไร */ }
          render();
        } else if (sel != null) { sel = null; render(); }
      });
      stage.addEventListener('pointermove', (e) => {
        if (stroke && e.pointerId === stroke.pid) {
          const pt = svgPt(e); if (!pt) return;
          const p = stroke.p, lx = p[p.length - 2], ly = p[p.length - 1];
          if (Math.hypot(pt.x - lx, pt.y - ly) < 1.6) return;
          p.push(r1(pt.x), r1(pt.y));
          if (live) live.setAttribute('d', strokePath(p));
          return;
        }
        if (drag && e.pointerId === drag.pid && sel != null && st.stk[sel]) {
          const pt = svgPt(e); if (!pt) return;
          const k = st.stk[sel];
          k[1] = r1(Math.max(0, Math.min(400, pt.x - drag.dx))); k[2] = r1(Math.max(0, Math.min(440, pt.y - drag.dy)));
          const g = stage.querySelector('[data-si="' + sel + '"]');
          if (g) g.setAttribute('transform', 'translate(' + k[1] + ' ' + k[2] + ') rotate(' + k[4] + ') scale(' + k[3] + ')');
        }
      });
      const up = (e) => {
        if (stroke && e.pointerId === stroke.pid) { delete stroke.pid; st.ink.push(stroke); stroke = null; live = null; save(); drawDrawBar(); return; }
        if (drag && e.pointerId === drag.pid) { drag = null; save(); }
      };
      stage.addEventListener('pointerup', up);
      stage.addEventListener('pointercancel', up);

      // ---------- โหมดเขียนคำอวยพร ----------
      function drawDrawBar() {
        drawBar.innerHTML = '';
        if (mode !== 'draw') return;
        const cols = el('div', { class: 'du-inkc' }, INKC.map((c, i) => el('button', { type: 'button', class: 'du-sw' + (inkC === i ? ' on' : ''), 'data-ink': i, 'aria-label': 'สีปากกา ' + (i + 1), style: { background: c }, onclick: () => { inkC = i; drawDrawBar(); } })));
        const sizes = el('div', { class: 'row seg du-inkw' }, [['เส้นเล็ก', 0], ['กลาง', 1], ['ใหญ่', 2]].map(([t, i]) => el('button', { type: 'button', class: 'opt' + (inkW === i ? ' on' : ''), 'data-w': i, onclick: () => { inkW = i; drawDrawBar(); } }, t)));
        const undo = el('button', { class: 'btn sm cream', type: 'button', id: 'du-undo', onclick: () => { st.ink.pop(); save(); render(); drawDrawBar(); } }, 'ย้อนกลับ');
        undo.disabled = !st.ink.length;
        drawBar.append(el('div', { class: 'du-drawtitle' }, 'เขียนคำอวยพรด้วยนิ้วบนภาพได้เลย'), cols, sizes,
          el('div', { class: 'du-act du-drawact' }, undo,
            A.confirmBtn('ล้างลายเส้น', 'แตะอีกครั้ง', 'cream', () => { st.ink = []; save(); render(); drawDrawBar(); }),
            el('button', { class: 'btn sm cream', type: 'button', id: 'du-back', onclick: () => setMode('edit') }, 'กลับไปแต่ง'),
            el('button', { class: 'btn sm', type: 'button', id: 'du-finish', onclick: finale }, 'เสร็จแล้ว รับรูป')));
      }
      function setMode(m) {
        mode = m; sel = null; say('');
        root.classList.toggle('drawing', m === 'draw');
        render(); drawDrawBar();
      }

      // ---------- หน้าผลงาน: รูป + QR ให้แขกสแกนโหลด ----------
      async function finale() {
        sel = null; render();
        const imgBox = el('div', { class: 'du-big' }, el('div', { class: 'small' }, 'กำลังสร้างรูป...'));
        const qrBox = el('div', { class: 'du-qr', id: 'du-qr' }, el('div', { class: 'small' }, 'กำลังสร้าง QR...'));
        let blob = null;
        const ov = el('div', { class: 'du-show fill', id: 'du-show' },
          imgBox,
          el('div', { class: 'du-side' },
            el('div', { class: 'du-qrcard' }, el('b', null, 'สแกนเพื่อโหลดรูปนี้'), qrBox, el('span', null, 'เปิดกล้องมือถือแล้วสแกน รูปจะขึ้นบนมือถือให้กดบันทึก')),
            el('div', { class: 'du-act' },
              el('button', { class: 'btn sm', type: 'button', id: 'du-save', onclick: async () => {
                try { if (!blob) blob = await renderPng(st, who, pngTitle(st)); await saveBlob(blob, 'couple-33photo.png'); A._dress.saved = (A._dress.saved || 0) + 1; say('บันทึกรูปแล้ว'); }
                catch (e) { say('บันทึกไม่สำเร็จ ลองแคปหน้าจอแทนได้'); }
              } }, 'บันทึกรูป'),
              el('button', { class: 'btn sm cream', type: 'button', id: 'du-close', onclick: () => ov.remove() }, 'กลับไปแก้'),
              A.confirmBtn('แต่งคู่ใหม่', 'แตะอีกครั้งเพื่อเริ่มใหม่', 'cream', () => { ov.remove(); st = clone(DEF); fix(); save(); setMode('edit'); drawOpts(); }))));
        host.append(ov);
        A.sfx('win'); A.fx.confetti(host, 50);
        try {
          blob = await renderPng(st, who, pngTitle(st));
          if (!ov.isConnected) return;
          imgBox.innerHTML = '';
          imgBox.append(el('img', { src: URL.createObjectURL(blob), alt: 'ผลงาน', id: 'du-result' }));
        } catch (e) { imgBox.innerHTML = ''; imgBox.append(el('div', { html: compose(st, who) })); }
        try {
          const link = await shareLink(st, who);
          if (!ov.isConnected) return;
          qrBox.innerHTML = '';
          if (!link) { qrBox.append(el('div', { class: 'small' }, 'ลายเส้นเยอะเกินกว่าจะใส่ใน QR ได้ ลองลบลายเส้นบางส่วน หรือกดบันทึกรูปแทน')); return; }
          // วาดให้แต่ละช่องของ QR เป็นจำนวนเต็มพิกเซล กล้องมือถืออ่านง่ายขึ้นมาก
          const q = QR.encode(link.url, 'L'), n = q.size + 6;
          const avail = Math.max(120, Math.min(qrBox.clientWidth || 260, qrBox.clientHeight || 260));
          const m = Math.max(2, Math.floor(avail / n)), px = m * n;
          qrBox.append(el('div', { class: 'du-qrimg', style: { width: px + 'px', height: px + 'px' }, html: QR.toSvg(q, { quiet: 3 }).replace('<svg ', '<svg width="' + px + '" height="' + px + '" ') }));
          A._dress.link = link.url;
        } catch (e) { qrBox.innerHTML = ''; qrBox.append(el('div', { class: 'small' }, 'สร้าง QR ไม่ได้ กดบันทึกรูปแทน')); }
      }

      function exportPng() {
        try {
          const svg = new XMLSerializer().serializeToString(stage.querySelector('svg')).replace('<svg ', '<svg width="800" height="880" ');
          const img = new Image();
          img.onload = () => {
            const cv = document.createElement('canvas');
            cv.width = 800; cv.height = 880;
            cv.getContext('2d').drawImage(img, 0, 0, 800, 880);
            cv.toBlob((blob) => {
              if (!blob) { say('บันทึกไม่สำเร็จ ลองแคปหน้าจอแทนได้'); return; }
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url; a.download = 'wedding-couple.png';
              host.append(a); a.click(); a.remove();
              setTimeout(() => URL.revokeObjectURL(url), 4000);
              say('บันทึกรูปแล้ว');
              A._dress.saved = (A._dress.saved || 0) + 1;
            }, 'image/png');
          };
          img.onerror = () => say('บันทึกไม่สำเร็จ ลองแคปหน้าจอแทนได้');
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        } catch (e) { say('บันทึกไม่สำเร็จ ลองแคปหน้าจอแทนได้'); }
      }
      function showcase() {
        const ov = el('div', { class: 'du-show fill', id: 'du-show' }, el('div', { class: 'du-big', html: compose(st, who) }),
          el('button', { class: 'btn ink', type: 'button', id: 'du-close', onclick: () => ov.remove() }, 'กลับไปแต่งต่อ'));
        host.append(ov);
        A.sfx('win'); A.fx.confetti(host, 50);
        const r = ov.getBoundingClientRect(), hr = host.getBoundingClientRect();
        A.fx.burst(host, r.width / 2, r.height * 0.4, { n: 18, spread: 140, size: 12 });
      }
      act.append(
        el('button', { class: 'btn sm blush', type: 'button', id: 'du-rand', onclick: () => { rnd(); fix(); save(); render(); drawOpts(); A.sfx('good'); A.fx.confetti(host, 20); } }, 'สุ่มชุด'),
        el('button', { class: 'btn sm cream', type: 'button', id: 'du-reset', onclick: () => { st = clone(DEF); fix(); save(); render(); drawOpts(); } }, 'ล้างใหม่'),
        el('button', { class: 'btn sm cream', type: 'button', id: 'du-draw', onclick: () => setMode('draw') }, 'เขียนคำอวยพร'),
        el('button', { class: 'btn sm', type: 'button', id: 'du-show-btn', onclick: finale }, 'เสร็จแล้ว รับรูป'));
      A._dress = { get st() { return st; }, set: (t, k, v) => { (t === 'scene' ? st.scene : st[t])[k] = v; save(); render(); }, render, saved: 0, addSticker, setMode, get sel() { return sel; } };
      void exportPng; void showcase;
      drawTabs(); drawCats(); drawOpts(); render(); save();
    },
  });
})();
