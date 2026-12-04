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
    pose: [['side', 'ยืนคู่กัน'], ['hold', 'จับมือ']],
  };
  const DEF = {
    bride: { skin: 0, hair: 'bun', hairc: 1, dress: 'ball', dressc: 0, sash: 2, head: 'tiara', veil: 'long', ear: 'pearl', neck: 'pearl', glove: '0', bouq: 'rose', bouqc: 0, expr: 'smile' },
    groom: { skin: 1, hair: 'swept', hairc: 0, suit: 'tux', suitc: 0, gneck: 'bow', gneckc: 0, hat: 'none', glasses: 'none', boutc: 0, bout: '1', expr: 'smile' },
    scene: { bg: 'garden', pose: 'side', hearts: 1, sparkle: 1, banner: 1 },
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
  function bride(b, sk, sd) {
    const dc = DRESSC[b.dressc], dk = darken(dc, 0.13), hc = HAIRC[b.hairc], ac = ACC[b.sash];
    const isThai = b.dress === 'thai' || b.dress === 'thai2';
    const gold = '#E9B24B';
    const tcol = isThai ? lighten(DRESSC[b.dressc === 0 ? 3 : b.dressc], 0) : dc;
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
    const arm = (sgn) => '<path d="M' + sgn * 30 + ' 222Q' + sgn * 40 + ' 244 ' + sgn * hx + ' ' + hy + '" fill="none" stroke="' + INK + '" stroke-width="15" stroke-linecap="round"/><path d="M' + sgn * 30 + ' 222Q' + sgn * 40 + ' 244 ' + sgn * hx + ' ' + hy + '" fill="none" stroke="' + sk + '" stroke-width="9" stroke-linecap="round"/>';
    s += arm(-1) + arm(1);
    s += upper;
    // เครื่องแต่งตัวท่อนบน
    s += rect(-23, 256, 46, 9, 4, ac);
    s += '<path d="M-5 256L-12 272L-3 266L0 276L3 266L12 272L5 256Z" fill="' + ac + '" ' + O + ' stroke-width="2"/>';
    if (b.dress === 'aline' || b.dress === 'thai2') s += circ(-31, 222, 11, base) + circ(31, 222, 11, base);
    if (isThai) s += path('M-24 214L24 244L20 262L-22 262Z', gold, 'opacity=".95"') + '<path d="M-24 214L24 244" stroke="' + INK + '" stroke-width="2" stroke-dasharray="3 4" fill="none"/>' + (b.dress === 'thai2' ? '<circle cx="-30" cy="224" r="9" fill="' + gold + '" ' + O + ' stroke-width="2"/><circle cx="30" cy="224" r="9" fill="' + gold + '" ' + O + ' stroke-width="2"/>' : '');
    if (b.glove === '1') {
      const gl = (sgn) => '<path d="M' + sgn * 36 + ' 240Q' + sgn * 38 + ' 250 ' + sgn * hx + ' ' + hy + '" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>';
      s += gl(-1) + gl(1);
    }
    s += circ(-hx, hy, 6, sk) + circ(hx, hy, 6, sk);
    if (b.glove === '1') s += circ(-hx, hy, 6.5, '#fff') + circ(hx, hy, 6.5, '#fff');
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
      const bc = BQ[b.bouqc] || BQ[0];
      s += '<path d="M-6 280L0 300L6 280Z" fill="#3E9B4F" ' + O + ' stroke-width="2.4"/>';
      const pts = b.bouq === 'wild' ? [[-14, 256, 9], [0, 248, 10], [14, 256, 9], [-6, 268, 8], [8, 268, 8]] : [[-12, 254, 11], [4, 250, 11], [14, 262, 10], [-6, 266, 10], [4, 270, 9]];
      pts.forEach(([x, y, r], i) => { s += circ(x, y, r, b.bouq === 'wild' ? [bc, '#FFF3DA', '#F6C44B'][i % 3] : bc) + circ(x, y, r * 0.36, i % 2 ? '#FFF3DA' : darken(bc, 0.3), false); });
      s += ell(-16, 268, 10, 5, '#3E9B4F', true, 'transform="rotate(-30 -16 268)"') + ell(16, 270, 10, 5, '#3E9B4F', true, 'transform="rotate(30 16 270)"');
    }
    return s;
  }

  /* ---------- เจ้าบ่าว ---------- */
  function groom(g, sk, sd) {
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
    const arm = (sgn) => '<path d="M' + sgn * 32 + ' 220L' + sgn * 42 + ' 292" fill="none" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/><path d="M' + sgn * 32 + ' 220L' + sgn * 42 + ' 292" fill="none" stroke="' + jc + '" stroke-width="14" stroke-linecap="round"/>';
    s += arm(-1) + arm(1);
    s += circ(-42, 296, 7, sk) + circ(42, 296, 7, sk);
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

  /* ---------- ประกอบทั้งภาพ ---------- */
  function compose(st, who, opts) {
    opts = opts || {};
    const b = st.bride, g = st.groom, sc = st.scene;
    const both = who === 'both';
    let x1 = 112, x2 = 288;
    if (sc.pose === 'hold' && both) { x1 = 138; x2 = 262; }
    const wrap = (inner, x, kls) => '<g transform="translate(' + x + ',0)"><g class="ch ' + kls + '">' + inner + '</g></g>';
    let chars = '';
    const sh = (x, rx) => ell(x, 382, rx, 8, 'rgba(0,0,0,.22)');
    const B = () => bride(b, SKIN[b.skin], SKIN_D[b.skin]);
    const G = () => groom(g, SKIN[g.skin], SKIN_D[g.skin]);
    const tr = (inner, k) => '<g transform="translate(200 440) scale(' + k + ') translate(-200 -440)">' + inner + '</g>';
    if (both) {
      chars += sh(x1, 70) + sh(x2, 40) + wrap(B(), x1, 'ch bob1') + wrap(G(), x2, 'ch bob2');
      if (sc.pose === 'hold') chars += '<path d="M' + (x1 + 30) + ' 262Q200 280 ' + (x2 - 42) + ' 296" fill="none" stroke="' + INK + '" stroke-width="14" stroke-linecap="round"/><path d="M' + (x1 + 30) + ' 262Q200 280 ' + (x2 - 42) + ' 296" fill="none" stroke="' + SKIN[b.skin] + '" stroke-width="8" stroke-linecap="round"/>' + circ(200, 280, 7, SKIN[g.skin]);
    } else if (who === 'bride') chars += tr(sh(200, 70) + wrap(B(), 200, 'ch bob1'), 1.18);
    else chars += tr(sh(200, 40) + wrap(G(), 200, 'ch bob2'), 1.18);
    let fx = '';
    if (sc.hearts) fx += [[60, 120], [340, 100], [330, 250], [70, 270]].map(([x, y], i) => '<path class="fl f' + (i % 3) + '" d="M' + x + ' ' + (y + 10) + 'C' + (x - 20) + ' ' + (y - 4) + ' ' + (x - 12) + ' ' + (y - 18) + ' ' + x + ' ' + (y - 8) + 'C' + (x + 12) + ' ' + (y - 18) + ' ' + (x + 20) + ' ' + (y - 4) + ' ' + x + ' ' + (y + 10) + 'Z" fill="' + ['#F5A3B5', '#E5402A', '#FFF3DA', '#F6C44B'][i % 4] + '" ' + O + ' stroke-width="2.4"/>').join('');
    if (sc.sparkle) fx += [[100, 70], [300, 150], [40, 200], [360, 330], [170, 40]].map(([x, y], i) => '<path class="tw t' + (i % 3) + '" d="M' + x + ' ' + (y - 11) + 'L' + (x + 3) + ' ' + (y - 3) + 'L' + (x + 11) + ' ' + y + 'L' + (x + 3) + ' ' + (y + 3) + 'L' + x + ' ' + (y + 11) + 'L' + (x - 3) + ' ' + (y + 3) + 'L' + (x - 11) + ' ' + y + 'L' + (x - 3) + ' ' + (y - 3) + 'Z" fill="#F6C44B" stroke="' + INK + '" stroke-width="1.6"/>').join('');
    if (sc.banner) {
      const cfg = A.store.get('spot:cfg', {}) || {};
      const t = (cfg.couple || '').trim() || 'Just Married';
      fx += '<g><path d="M30 2Q200 26 370 2" fill="none" stroke="#6B5A48" stroke-width="3"/>' + '<rect x="120" y="8" width="160" height="28" rx="8" fill="#FFF3DA" ' + O + ' transform="rotate(-1.5 200 22)"/><text x="200" y="28" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="' + (t.length > 14 ? 13 : 17) + '" fill="#7A1F2B" transform="rotate(-1.5 200 22)">' + t.replace(/[<>&]/g, '') + '</text></g>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 440" class="du-svg">' + scene(sc.bg) + chars + fx + '</svg>';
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
    return s && s.bride && s.groom && s.scene ? { bride: Object.assign({}, DEF.bride, s.bride), groom: Object.assign({}, DEF.groom, s.groom), scene: Object.assign({}, DEF.scene, s.scene) } : clone(DEF);
  };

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
      const tabs = el('div', { class: 'du-tabs' });
      const cats = el('div', { class: 'du-cats' });
      const opts = el('div', { class: 'du-opts', id: 'du-opts' });
      const note = el('div', { class: 'du-note', id: 'du-note' });
      const act = el('div', { class: 'du-act' });
      host.append(el('div', { class: 'du' + (+S.anim && !A.prefs.lite ? ' anim' : '') }, stage, el('div', { class: 'du-panel' }, tabs, cats, opts, act, note)));
      const save = () => A.store.set('dress:state', st);
      const render = () => { stage.innerHTML = compose(st, who); };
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
        const T = [['bride', 'เจ้าสาว'], ['groom', 'เจ้าบ่าว'], ['scene', 'ฉาก']].filter(([k]) => k === 'scene' || who === 'both' || who === k);
        T.forEach(([k, l]) => tabs.append(el('button', { class: 'du-tab' + (tab === k ? ' on' : ''), type: 'button', 'data-tab': k, onclick: () => { tab = k; cat = 0; drawTabs(); drawCats(); drawOpts(); } }, l)));
      }
      function drawCats() {
        cats.innerHTML = '';
        list().forEach((c, i) => cats.append(el('button', { class: 'du-cat' + (cat === i ? ' on' : ''), type: 'button', 'data-cat': c.k, onclick: () => { cat = i; drawCats(); drawOpts(); } }, c.l)));
        const on = cats.querySelector('.on');
        if (on && on.scrollIntoView) { try { cats.scrollLeft = Math.max(0, on.offsetLeft - 30); } catch (_) { /* ไม่เป็นไร */ } }
      }
      function drawOpts() {
        opts.innerHTML = '';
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
        el('button', { class: 'btn sm ink', type: 'button', id: 'du-save', onclick: exportPng }, 'บันทึกรูป'),
        el('button', { class: 'btn sm mustard', type: 'button', id: 'du-show-btn', onclick: showcase }, 'โชว์ผลงาน'));
      A._dress = { get st() { return st; }, set: (t, k, v) => { (t === 'scene' ? st.scene : st[t])[k] = v; save(); render(); }, render, saved: 0 };
      drawTabs(); drawCats(); drawOpts(); render(); save();
    },
  });
})();
