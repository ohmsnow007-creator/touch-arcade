/* งานภาพวาดด้วย SVG ทั้งหมด (ตัวละคร ผลไม้ อัญมณี ภาพประกอบหน้าเมนู) */
(function () {
  'use strict';
  const C = { night: '#122826', ink: '#1A1410', cream: '#FFF3DA', red: '#E5402A', gold: '#F6C44B', teal: '#1E8A78', blue: '#3B7DD8', pink: '#F5A3B5', brown: '#7A4E2D', wood: '#B9854F', leaf: '#3E9B4F' };
  const S = (inner, vb) => '<svg viewBox="' + (vb || '0 0 100 100') + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + inner + '</svg>';
  const st = 'stroke="' + C.ink + '" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';
  const shine = (x, y, rx, ry, rot) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity=".55" transform="rotate(' + (rot || -30) + ' ' + x + ' ' + y + ')"/>';

  // ---------- ตัวตุ่น ----------
  function moleBody(fill, belly) {
    return (
      '<path d="M10 104C8 46 28 14 50 14s42 32 40 90Z" fill="' + fill + '" ' + st + '/>' +
      '<ellipse cx="50" cy="86" rx="24" ry="22" fill="' + belly + '" opacity=".9"/>' +
      '<circle cx="24" cy="26" r="9" fill="' + fill + '" ' + st + '/><circle cx="24" cy="26" r="4.5" fill="' + C.pink + '"/>' +
      '<circle cx="76" cy="26" r="9" fill="' + fill + '" ' + st + '/><circle cx="76" cy="26" r="4.5" fill="' + C.pink + '"/>' +
      '<ellipse cx="27" cy="62" rx="8" ry="5.5" fill="' + C.pink + '" opacity=".7"/><ellipse cx="73" cy="62" rx="8" ry="5.5" fill="' + C.pink + '" opacity=".7"/>' +
      '<circle cx="37" cy="46" r="8.5" fill="#fff" ' + st + '/><circle cx="63" cy="46" r="8.5" fill="#fff" ' + st + '/>' +
      '<circle cx="38.5" cy="47" r="4.2" fill="' + C.ink + '"/><circle cx="61.5" cy="47" r="4.2" fill="' + C.ink + '"/>' +
      '<circle cx="40" cy="45" r="1.5" fill="#fff"/><circle cx="63" cy="45" r="1.5" fill="#fff"/>' +
      '<path d="M44 74h12v9a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2Z" fill="#fff" ' + st + '/><path d="M50 74v11" stroke="' + C.ink + '" stroke-width="2"/>' +
      '<ellipse cx="50" cy="62" rx="12" ry="8.5" fill="#E9798C" ' + st + '/>' + shine(46, 59, 4, 2.2) +
      '<ellipse cx="26" cy="100" rx="11" ry="7" fill="' + C.brown + '" ' + st + '/><ellipse cx="74" cy="100" rx="11" ry="7" fill="' + C.brown + '" ' + st + '/>'
    );
  }
  function bomb() {
    return S(
      '<path d="M60 24c6-8 12-10 18-8" fill="none" stroke="' + C.wood + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path class="spark" d="M80 8l3 6 6 1-5 4 1 6-5-3-6 3 2-6-4-5 6-1Z" fill="' + C.gold + '" ' + st + '/>' +
      '<circle cx="50" cy="60" r="34" fill="#2B2420" ' + st + '/>' +
      '<rect x="40" y="22" width="22" height="12" rx="3" fill="#4A3F37" ' + st + '/>' +
      shine(37, 46, 8, 4.5, -40) +
      '<path d="M32 56l14 6M68 56L54 62" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="63" r="3" fill="' + C.red + '"/><circle cx="60" cy="63" r="3" fill="' + C.red + '"/>' +
      '<path d="M38 78q12-8 24 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
    );
  }
  const mole = (kind) =>
    kind === 'bomb' ? bomb()
    : kind === 'gold'
      ? S(moleBody(C.gold, '#FBE49A') + '<path d="M30 20l6-14 9 9 5-12 5 12 9-9 6 14Z" fill="' + C.red + '" ' + st + '/><circle cx="50" cy="8" r="2.5" fill="#fff"/>')
      : S(moleBody('#8A5A36', '#C9A27A'));

  // ---------- ผลไม้ ----------
  const FRUIT = [
    // แอปเปิล
    () => '<path d="M50 30C34 20 10 30 12 56c2 24 18 38 38 34 20 4 36-10 38-34 2-26-22-36-38-26Z" fill="#E5402A" ' + st + '/>' + shine(30, 50, 7, 13, 15) + '<path d="M50 30c0-8 2-14 6-18" fill="none" stroke="' + C.brown + '" stroke-width="5" stroke-linecap="round"/><path d="M54 20c8-10 20-8 22-6-2 8-12 12-22 6Z" fill="' + C.leaf + '" ' + st + '/>',
    // ส้ม
    () => '<circle cx="50" cy="54" r="38" fill="#F28C1F" ' + st + '/>' + shine(34, 40, 7, 12, 25) + '<g fill="#D87012" opacity=".55"><circle cx="62" cy="62" r="1.8"/><circle cx="48" cy="72" r="1.8"/><circle cx="70" cy="46" r="1.8"/><circle cx="40" cy="62" r="1.8"/></g><path d="M50 18l-6 8 6 3 6-3Z" fill="' + C.leaf + '" ' + st + '/>',
    // แตงโม
    () => '<circle cx="50" cy="52" r="38" fill="#2F8F4E" ' + st + '/><path d="M50 14c-14 14-14 62 0 76M50 14c14 14 14 62 0 76M22 28c8 14 8 40 0 50M78 28c-8 14-8 40 0 50" fill="none" stroke="#1B5E33" stroke-width="5" stroke-linecap="round"/>' + shine(32, 36, 6, 11, 25),
    // เลมอน
    () => '<path d="M8 52c4-10 14-26 42-26s38 16 42 26c-4 10-14 26-42 26S12 62 8 52Z" fill="#F6D84B" ' + st + '/><path d="M4 52l10-4v8ZM96 52l-10-4v8Z" fill="#F6D84B" ' + st + '/>' + shine(34, 40, 6, 11, 60),
    // พีช
    () => '<path d="M50 28C30 18 10 32 12 56c2 24 18 38 38 36 20 2 36-12 38-36 2-24-18-38-38-28Z" fill="#F5A3B5" ' + st + '/><path d="M50 28c-8 14-8 46 0 64" fill="none" stroke="#D9778C" stroke-width="3.5" stroke-linecap="round"/>' + shine(28, 50, 6, 12, 15) + '<path d="M52 24c8-12 22-10 26-6-2 10-14 14-26 6Z" fill="' + C.leaf + '" ' + st + '/>',
  ];
  const fruit = (i) => S(FRUIT[i % FRUIT.length]());

  // หน้าตัดผลไม้ (เนื้อข้างใน) ใช้ตอนฟันแล้วแยกครึ่ง
  const CUT = [
    () => '<circle cx="50" cy="52" r="38" fill="#E5402A" ' + st + '/><circle cx="50" cy="52" r="32" fill="#FFF3DA"/><path d="M50 30c-4 8-4 14 0 22 4-8 4-14 0-22Z" fill="#7A4E2D"/><circle cx="42" cy="56" r="3" fill="#7A4E2D"/><circle cx="58" cy="56" r="3" fill="#7A4E2D"/>',
    () => '<circle cx="50" cy="52" r="38" fill="#F28C1F" ' + st + '/><circle cx="50" cy="52" r="32" fill="#FFD27A"/><g stroke="#F28C1F" stroke-width="3" stroke-linecap="round"><path d="M50 52V22M50 52l26-15M50 52l26 15M50 52v30M50 52L24 67M50 52L24 37"/></g><circle cx="50" cy="52" r="5" fill="#FFF3DA"/>',
    () => '<circle cx="50" cy="52" r="38" fill="#2F8F4E" ' + st + '/><circle cx="50" cy="52" r="33" fill="#F3F0D0"/><circle cx="50" cy="52" r="29" fill="#E5402A"/><g fill="#1A1410"><ellipse cx="40" cy="44" rx="2.4" ry="4"/><ellipse cx="60" cy="44" rx="2.4" ry="4"/><ellipse cx="50" cy="58" rx="2.4" ry="4"/><ellipse cx="38" cy="64" rx="2.4" ry="4"/><ellipse cx="62" cy="64" rx="2.4" ry="4"/></g>',
    () => '<path d="M8 52c4-10 14-26 42-26s38 16 42 26c-4 10-14 26-42 26S12 62 8 52Z" fill="#F6D84B" ' + st + '/><path d="M16 52c4-8 12-20 34-20s30 12 34 20c-4 8-12 20-34 20S20 60 16 52Z" fill="#FFF6B0"/><g stroke="#F6D84B" stroke-width="3" stroke-linecap="round"><path d="M50 52H20M50 52h30M50 52L30 36M50 52l20-16M50 52L30 68M50 52l20 16"/></g>',
    () => '<circle cx="50" cy="52" r="38" fill="#F5A3B5" ' + st + '/><circle cx="50" cy="52" r="32" fill="#FFC98A"/><ellipse cx="50" cy="52" rx="10" ry="14" fill="#9A5B33" ' + st.replace('3.5', '2.5') + '/>',
  ];
  const fruitCut = (i) => S(CUT[i % CUT.length]());
  const FRUIT_JUICE = ['#E5402A', '#F28C1F', '#E64B6B', '#F6D84B', '#F5A3B5'];

  // ---------- อัญมณี (รูปทรงต่างกัน ช่วยคนตาบอดสี) ----------
  const GEM = [
    (c, d) => '<circle cx="50" cy="52" r="36" fill="' + c + '" ' + st + '/><circle cx="50" cy="52" r="22" fill="' + d + '" opacity=".35"/>' + shine(36, 38, 9, 5),
    (c, d) => '<rect x="16" y="16" width="68" height="68" rx="12" fill="' + c + '" ' + st + '/><rect x="30" y="30" width="40" height="40" rx="6" fill="' + d + '" opacity=".35"/>' + shine(30, 28, 9, 4.5, -20),
    (c, d) => '<path d="M50 12L90 84H10Z" fill="' + c + '" ' + st + '/><path d="M50 36L72 74H28Z" fill="' + d + '" opacity=".35"/>' + shine(40, 44, 6, 3.5, -62),
    (c, d) => '<path d="M50 8L90 50 50 92 10 50Z" fill="' + c + '" ' + st + '/><path d="M50 26L74 50 50 74 26 50Z" fill="' + d + '" opacity=".35"/>' + shine(38, 36, 8, 4, -42),
    (c, d) => '<path d="M50 8l12 27 29 3-22 20 7 29-26-15-26 15 7-29L9 38l29-3Z" fill="' + c + '" ' + st + '/><path d="M50 30l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2Z" fill="' + d + '" opacity=".3"/>' + shine(38, 34, 6, 3, -40),
    (c, d) => '<path d="M30 14h40l22 36-22 36H30L8 50Z" fill="' + c + '" ' + st + '/><path d="M36 28h28l14 22-14 22H36L22 50Z" fill="' + d + '" opacity=".3"/>' + shine(36, 30, 8, 4, -20),
  ];
  const GEMC = [['#E5402A', '#7A1608'], ['#1E8A78', '#0B3F36'], ['#F6C44B', '#8A5E00'], ['#3B7DD8', '#123A78'], ['#F5A3B5', '#8F2E48'], ['#EFE6D2', '#6E6552']];
  const gem = (k) => S(GEM[k % 6](GEMC[k % 6][0], GEMC[k % 6][1]));

  // ---------- ภาพประกอบหน้าเมนู (viewBox 160x96) ----------
  const VB = '0 0 160 96';
  const g = (inner) => S(inner, VB);
  const ILLUS = {
    spotdiff: () => g(
      '<rect x="14" y="14" width="56" height="68" rx="6" fill="#FFF3DA" ' + st + '/><rect x="90" y="14" width="56" height="68" rx="6" fill="#FFF3DA" ' + st + '/>' +
      '<circle cx="42" cy="36" r="10" fill="#F5C9A8" ' + st + '/><path d="M24 78c0-16 8-24 18-24s18 8 18 24Z" fill="#1A1410"/>' +
      '<circle cx="118" cy="36" r="10" fill="#F5C9A8" ' + st + '/><path d="M100 78c0-16 8-24 18-24s18 8 18 24Z" fill="#fff" ' + st + '/>' +
      '<path d="M104 24l14-8 14 8" fill="none" stroke="#E5402A" stroke-width="3"/><circle cx="130" cy="64" r="11" fill="none" stroke="#E5402A" stroke-width="4"/>' +
      '<path d="M138 72l9 9" stroke="#1A1410" stroke-width="5" stroke-linecap="round"/>'),
    whack: () => g(
      '<ellipse cx="80" cy="80" rx="62" ry="13" fill="#2A1D12" ' + st + '/><g transform="translate(52 12) scale(.56)">' + moleBody('#8A5A36', '#C9A27A') + '</g>' +
      '<path d="M18 80c10-8 24-8 34 0M108 80c10-8 24-8 34 0" fill="none" stroke="#7A4E2D" stroke-width="6" stroke-linecap="round"/>' +
      '<g transform="rotate(-35 128 24)"><rect x="122" y="2" width="12" height="40" rx="3" fill="#B9854F" ' + st + '/><rect x="110" y="0" width="36" height="16" rx="5" fill="#E5402A" ' + st + '/></g>'),
    reaction: () => g(
      ['#E5402A', '#F6C44B', '#1E8A78', '#3B7DD8'].map((c, i) => '<circle cx="' + (26 + i * 36) + '" cy="48" r="16" fill="' + c + '" ' + st + '/>' + shine(20 + i * 36, 42, 5, 3)).join('') +
      '<path d="M104 58l8 22 5-8 8 5Z" fill="#fff" ' + st + '/>'),
    slice: () => g(
      '<g transform="translate(14 10) scale(.62)">' + fruit(2) + '</g>' +
      '<g transform="translate(86 26) scale(.52)">' + fruit(1) + '</g>' +
      '<path d="M8 82L152 8" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M8 82L152 8" stroke="#F6C44B" stroke-width="2" stroke-linecap="round"/>'),
    dots: () => g(
      '<path d="M24 70L60 28 96 62 134 22" fill="none" stroke="#F6C44B" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>' +
      [[24, 70, 1], [60, 28, 2], [96, 62, 3], [134, 22, 4]].map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="#FFF3DA" ' + st + '/><text x="' + p[0] + '" y="' + (p[1] + 6) + '" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="17" fill="#1A1410">' + p[2] + '</text>').join('')),
    colormatch: () => g(
      '<circle cx="80" cy="22" r="14" fill="#3B7DD8" ' + st + '/>' + shine(75, 17, 4, 2.5) + '<path d="M80 40v12M74 48l6 8 6-8" fill="none" stroke="#1A1410" stroke-width="3.5" stroke-linecap="round"/>' +
      ['#E5402A', '#1E8A78', '#F6C44B', '#3B7DD8'].map((c, i) => '<path d="M' + (14 + i * 34) + ' 62h30l-4 28H' + (18 + i * 34) + 'Z" fill="' + c + '" ' + st + '/>').join('')),
    match3: () => g(
      [0, 3, 3, 3, 2].map((k, i) => '<g transform="translate(' + (6 + i * 30) + ' 24) scale(.28)">' + GEM[k](GEMC[k][0], GEMC[k][1]) + '</g>').join('') +
      [1, 0, 4, 1, 5].map((k, i) => '<g transform="translate(' + (6 + i * 30) + ' 56) scale(.28)">' + GEM[k](GEMC[k][0], GEMC[k][1]) + '</g>').join('')),
    sliding: () => g(
      [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => {
        const x = 34 + (i % 3) * 30, y = 6 + Math.floor(i / 3) * 30;
        const cols = ['#E5402A', '#F6C44B', '#1E8A78', '#3B7DD8', '#F5A3B5', '#F28C1F', '#1E8A78', '#E5402A'];
        return '<rect x="' + x + '" y="' + y + '" width="27" height="27" rx="5" fill="' + cols[i] + '" ' + st + '/><text x="' + (x + 13.5) + '" y="' + (y + 19) + '" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="16" fill="#1A1410">' + n + '</text>';
      }).join('')),
    tug: () => g(
      '<path d="M10 48h140" stroke="#B9854F" stroke-width="8" stroke-linecap="round"/><path d="M10 48h140" stroke="#1A1410" stroke-width="2" stroke-dasharray="6 6"/>' +
      '<path d="M80 30v36" stroke="#1A1410" stroke-width="3.5"/><path d="M80 30l22 8-22 8Z" fill="#F6C44B" ' + st + '/>' +
      '<circle cx="28" cy="44" r="12" fill="#E5402A" ' + st + '/><circle cx="132" cy="44" r="12" fill="#1E8A78" ' + st + '/><path d="M14 76h28M118 76h28" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>'),
    king: () => g(
      '<ellipse cx="80" cy="76" rx="52" ry="14" fill="#2F8F4E" ' + st + '/><path d="M44 54l12 14 12-24 12 24 12-24 12 24 12-14-6 24H50Z" fill="#F6C44B" ' + st + '/>' +
      '<circle cx="56" cy="46" r="5" fill="#E5402A" ' + st + '/><circle cx="80" cy="34" r="5" fill="#3B7DD8" ' + st + '/><circle cx="104" cy="46" r="5" fill="#1E8A78" ' + st + '/>'),
    simon: () => g(
      [['#E5402A', 22, 12], ['#1E8A78', 84, 12], ['#F6C44B', 22, 50], ['#3B7DD8', 84, 50]].map((p, i) => '<rect x="' + p[1] + '" y="' + p[2] + '" width="54" height="34" rx="10" fill="' + p[0] + '" ' + st + '/>' + (i === 1 ? '<rect x="' + (p[1] + 6) + '" y="' + (p[2] + 5) + '" width="42" height="24" rx="7" fill="#fff" opacity=".45"/>' : shine(p[1] + 14, p[2] + 9, 8, 3))).join('') +
      '<circle cx="80" cy="48" r="11" fill="#FFF3DA" ' + st + '/><text x="80" y="53" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="14" fill="#1A1410">?</text>'),
    mathrush: () => g(
      '<rect x="22" y="8" width="116" height="38" rx="10" fill="#FFF3DA" ' + st + '/><text x="80" y="35" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="24" fill="#1A1410">7 × 8 = ?</text>' +
      [['#E5402A', 22, '54'], ['#1E8A78', 84, '56'], ['#3B7DD8', 22, '63'], ['#F6C44B', 84, '48']].map((p, i) => '<rect x="' + p[1] + '" y="' + (52 + (i > 1 ? 22 : 0) - (i > 1 ? 22 : 0) + (i > 1 ? 0 : 0)) + '" width="54" height="18" rx="6" fill="' + p[0] + '" ' + st + ' transform="translate(0 ' + (i > 1 ? 20 : 0) + ')"/><text x="' + (p[1] + 27) + '" y="' + (65 + (i > 1 ? 20 : 0)) + '" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="13" fill="#1A1410">' + p[2] + '</text>').join('')),
    memory: () => g(
      [[14, 0], [50, 1], [86, 0]].map((p) => '<rect x="' + p[0] + '" y="14" width="30" height="40" rx="6" fill="' + (p[1] ? '#FFF3DA' : '#E5402A') + '" ' + st + '/>' + (p[1] ? '<g transform="translate(' + (p[0] + 4) + ' 22) scale(.22)">' + fruit(1) + '</g>' : '<path d="M' + (p[0] + 5) + ' 30l20-10M' + (p[0] + 5) + ' 42l20-10" stroke="#FFF3DA" stroke-width="3"/>')).join('') +
      '<g transform="translate(122 14) rotate(8 15 20)"><rect width="30" height="40" rx="6" fill="#FFF3DA" ' + st + '/><g transform="translate(4 8) scale(.22)">' + fruit(1) + '</g></g>' +
      '<rect x="14" y="60" width="30" height="30" rx="6" fill="#E5402A" ' + st + '/><rect x="50" y="60" width="30" height="30" rx="6" fill="#E5402A" ' + st + '/>'),
    mathduel: () => g(
      '<rect x="8" y="8" width="144" height="38" rx="10" fill="#3B7DD8" ' + st + '/><rect x="8" y="50" width="144" height="38" rx="10" fill="#E5402A" ' + st + '/>' +
      '<circle cx="80" cy="48" r="17" fill="#FFF3DA" ' + st + '/><text x="80" y="54" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="16" fill="#1A1410">VS</text>' +
      '<text x="30" y="34" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="22" fill="#FFF3DA">9+6</text><text x="130" y="76" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="22" fill="#FFF3DA" transform="rotate(180 130 70)">8×4</text>'),
    lift: () => g(
      '<circle cx="42" cy="52" r="26" fill="#FFF3DA" ' + st + '/><circle cx="42" cy="52" r="12" fill="#E5402A" ' + st + '/><circle cx="118" cy="52" r="26" fill="#FFF3DA" ' + st + '/><circle cx="118" cy="52" r="12" fill="#F6C44B" ' + st + '/>' +
      '<path d="M80 22v14M74 30l6 8 6-8" fill="none" stroke="#1A1410" stroke-width="3.5" stroke-linecap="round"/>'),
    wheel: () => g(
      '<circle cx="80" cy="52" r="40" fill="#F6C44B" ' + st + '/><path d="M80 52L80 12A40 40 0 0 1 108 24Z" fill="#E5402A"/><path d="M80 52L108 24A40 40 0 0 1 120 52Z" fill="#FFF3DA"/><path d="M80 52L120 52A40 40 0 0 1 108 80Z" fill="#3B7DD8"/><path d="M80 52L108 80A40 40 0 0 1 80 92Z" fill="#FFF3DA"/><path d="M80 52L80 92A40 40 0 0 1 52 80Z" fill="#1E8A78"/><path d="M80 52L52 80A40 40 0 0 1 40 52Z" fill="#FFF3DA"/><path d="M80 52L40 52A40 40 0 0 1 52 24Z" fill="#F5A3B5"/><path d="M80 52L52 24A40 40 0 0 1 80 12Z" fill="#FFF3DA"/>' +
      '<circle cx="80" cy="52" r="40" fill="none" ' + st + '/><circle cx="80" cy="52" r="19" fill="#FFF3DA" ' + st + '/><circle cx="80" cy="52" r="8" fill="#E5402A" ' + st + '/><path d="M72 8h16l-8 16Z" fill="#E5402A" ' + st + '/>'),
    jigsaw: () => g(
      '<path d="M30 20h40v10c6-6 14 0 10 8-4 6-10 4-10 4v14H30Z" fill="#F5A3B5" ' + st + '/><path d="M80 38c4-8-4-14-10-8V20h40v22h-12c6 6 0 14-8 10-6-4-4-10-4-10Z" fill="#FFF3DA" ' + st + '/><path d="M30 56h40v22H30Z" fill="#F6C44B" ' + st + '/><path d="M70 56h14c-4-8 4-14 10-8 6 4 4 10 4 10h12v22H70Z" fill="#1E8A78" ' + st + '/>'),
    dressup: () => g(
      '<circle cx="52" cy="26" r="13" fill="#F5C9A8" ' + st + '/><path d="M40 22c0-14 24-14 24 0c-4-6-20-6-24 0Z" fill="#6B3A1D"/><path d="M44 42L24 86h56L60 42Z" fill="#FFF" ' + st + '/><path d="M46 52h12" stroke="#F5A3B5" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="110" cy="28" r="12" fill="#F5C9A8" ' + st + '/><path d="M99 24c2-12 22-12 24 0Z" fill="#1A1410"/><path d="M94 42h32l2 44H92Z" fill="#2A2833" ' + st + '/><path d="M104 42l6 14 6-14Z" fill="#fff"/><path d="M105 52l5 4 5-4v7l-5-3-5 3Z" fill="#E5402A"/>'),
    lovematch: () => g(
      '<rect x="14" y="14" width="40" height="32" rx="6" fill="#1A1A1A" ' + st + '/><rect x="18" y="18" width="32" height="24" rx="4" fill="none" stroke="#F6C44B" stroke-width="2.5"/><rect x="62" y="14" width="40" height="32" rx="6" fill="#FFF3DA" ' + st + '/><path d="M82 38C68 28 66 20 72 18c4-1 8 2 10 5c2-3 6-6 10-5c6 2 4 10-10 20Z" fill="#E5402A"/><rect x="14" y="52" width="40" height="32" rx="6" fill="#FFF3DA" ' + st + '/><circle cx="30" cy="68" r="7" fill="none" stroke="#E9B24B" stroke-width="4"/><circle cx="40" cy="68" r="7" fill="none" stroke="#F6C44B" stroke-width="4"/><rect x="62" y="52" width="40" height="32" rx="6" fill="#1A1A1A" ' + st + '/><rect x="66" y="56" width="32" height="24" rx="4" fill="none" stroke="#F6C44B" stroke-width="2.5"/>'),
    cake: () => g(
      '<ellipse cx="80" cy="84" rx="48" ry="7" fill="#E9B24B" ' + st + '/><rect x="40" y="62" width="80" height="20" rx="6" fill="#F9C5D1" ' + st + '/><rect x="52" y="42" width="56" height="20" rx="6" fill="#FFF0CF" ' + st + '/><rect x="64" y="22" width="32" height="20" rx="6" fill="#DCE8FA" ' + st + '/><path d="M80 18c-8-6-5-12 0-8c5-4 8 2 0 8Z" fill="#E5402A" ' + st + '/><path d="M46 70h68M58 50h44" stroke="#E58AA3" stroke-width="3"/>'),
  };
  const illus = (id) => (ILLUS[id] ? ILLUS[id]() : '');

  // ---------- โลโก้แหวน ----------
  const rings = S('<circle cx="38" cy="50" r="26" fill="none" stroke="#1A1410" stroke-width="12"/><circle cx="38" cy="50" r="26" fill="none" stroke="#F6C44B" stroke-width="6"/><circle cx="72" cy="50" r="26" fill="none" stroke="#1A1410" stroke-width="12"/><circle cx="72" cy="50" r="26" fill="none" stroke="#E5402A" stroke-width="6"/><path d="M38 24l-5-9 5-5 5 5Z" fill="#fff" ' + st + '/>', '0 0 110 100');

  A.art = { C, mole, bomb, fruit, fruitCut, gem, illus, rings, FRUIT_JUICE, GEMC };
})();
