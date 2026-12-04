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
  A.home();
})();
