(function () {
  'use strict';
  // ลำดับหน้าแรก: จับผิดภาพมาก่อน (Wedding Edition) แล้วตามด้วยเกมอื่น
  const ORDER = ['spotdiff', 'dressup', 'wheel', 'jigsaw', 'cake', 'lovematch', 'whack', 'reaction', 'slice', 'dots', 'simon', 'mathrush', 'memory', 'colormatch', 'match3', 'sliding', 'tug', 'mathduel', 'king', 'lift'];
  A.games.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); A.installEvt = e; });

  // PWA: ลงทะเบียน service worker เมื่อโฮสต์ปกติ (บน GitHub Pages) ถ้าถูกบล็อกก็ข้ามไป
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    window.addEventListener('load', () => { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* ข้าม */ } });
  }
  A.applyPrefs();
  // ตรวจความลื่นระหว่างเล่น: ถ้าเฉลี่ยต่ำกว่า ~40fps ต่อเนื่อง ให้เปิดโหมดลื่นสุดอัตโนมัติ
  (function watch() {
    let last = performance.now(), n = 0, sum = 0, slow = 0;
    const f = (t) => {
      const dt = t - last; last = t;
      if (document.body.classList.contains('playing') && !A.prefs.lite && dt < 500) {
        n++; sum += dt;
        if (n >= 45) {
          slow = sum / n > 22 ? slow + 1 : 0; n = 0; sum = 0;
          if (slow >= 2) { A.prefs.lite = true; A.savePrefs(); A.applyPrefs(); A.autoLite = true; }
        }
      } else if (!document.body.classList.contains('playing')) { n = 0; sum = 0; slow = 0; }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  })();
  // เปิดจาก QR ของเกมแต่งตัว: แสดงรูปให้บันทึก ไม่เข้าหน้าตู้เกม
  if (/[#&]s=[zr]/.test(location.hash) && A.dress) A.dress.viewShare(); else A.home();
  // หน้าโหลด: รอให้โลโก้พร้อมและแสดงอย่างน้อย ~1.4 วินาที (ข้ามทันทีเมื่อรันเทสต์อัตโนมัติ)
  (function () {
    const sp = document.getElementById('splash');
    if (!sp) return;
    if (navigator.webdriver) { sp.classList.add('hide'); sp.style.transition = 'none'; return; }
    const logo = sp.querySelector('.sp-logo');
    const ready = logo && logo.decode ? logo.decode().catch(() => {}) : Promise.resolve();
    Promise.all([ready, new Promise((r) => setTimeout(r, Math.max(0, 1400 - performance.now())))]).then(() => A.loader.hide());
  })();
})();
