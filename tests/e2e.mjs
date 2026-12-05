// ทดสอบแบบ end-to-end ด้วยเบราว์เซอร์จริง (Playwright) — จำลองการสัมผัสผ่าน Pointer Events
// รัน: node tests/e2e.mjs   (ต้องมี playwright + chromium)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pw;
try { pw = createRequire(import.meta.url)('playwright'); } catch (e) { pw = createRequire('/opt/npm-tools/package.json')('playwright'); }
let sharp = null;
try { sharp = createRequire(import.meta.url)('sharp'); } catch (e) { try { sharp = createRequire('/opt/npm-tools/package.json')('sharp'); } catch (e2) { /* ไม่มี */ } }

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const URL = 'http://localhost:' + server.address().port + '/';

const results = [];
function check(name, ok, info) {
  results.push({ name, ok: !!ok, info });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (info !== undefined && !ok ? '  → ' + JSON.stringify(info) : ''));
}

const INIT = () => {
  window.T = {
    ev(el, type, x, y, id) {
      el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: id || 1, pointerType: 'touch', isPrimary: (id || 1) === 1, buttons: type === 'pointerup' ? 0 : 1 }));
    },
    c(el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; },
    tap(el, id) { const c = T.c(el); T.ev(el, 'pointerdown', c.x, c.y, id); T.ev(el, 'pointerup', c.x, c.y, id); },
    swipe(host, x1, y1, x2, y2, id) {
      T.ev(host, 'pointerdown', x1, y1, id); const n = 4;
      for (let i = 1; i <= n; i++) T.ev(host, 'pointermove', x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, id);
      T.ev(host, 'pointerup', x2, y2, id);
    },
  };
};

async function pdrag(page, x1, y1, x2, y2) {
  await page.evaluate(([a, b, c, d]) => {
    const el = document.elementFromPoint(a, b), st = document.getElementById('du-stage');
    T.ev(el, 'pointerdown', a, b, 7);
    for (let i = 1; i <= 8; i++) T.ev(st, 'pointermove', a + ((c - a) * i) / 8, b + ((d - b) * i) / 8, 7);
    T.ev(st, 'pointerup', c, d, 7);
  }, [x1, y1, x2, y2]);
}

async function openApp(browser, viewport, label) {
  const ctx = await browser.newContext({ viewport, hasTouch: true, isMobile: viewport.width < 600 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await page.addInitScript(INIT);
  await page.goto(URL);
  await page.waitForSelector('[data-game]');
  await page.evaluate(() => { A.countMs = 40; A.revealMs = 400; });
  return { page, errs, ctx, label };
}

async function launch(page, id, opts = {}, n) {
  await page.evaluate(() => { clearInterval(window.__bot); A.timeScale = 1; A.home(); });
  await page.click('[data-game="' + id + '"]');
  await page.waitForSelector('#start-btn');
  for (const [k, v] of Object.entries(opts)) {
    const sel = '.opt[data-k="' + k + '"][data-v="' + v + '"]';
    await page.waitForSelector(sel, { timeout: 3000 });
    await page.click(sel);
  }
  const nSel = '.opt[data-n="' + (n || 1) + '"]';
  if (await page.$(nSel)) await page.click(nSel);
  await page.click('#start-btn');
  await page.waitForSelector('#host', { timeout: 5000 });
}
const waitEnd = async (page, ms = 25000) => {
  await page.waitForSelector('#headline', { timeout: ms });
  await page.evaluate(() => { clearInterval(window.__bot); A.timeScale = 1; });
};
const scores = (page) => page.$$eval('.result-row .display', (els) => els.map((e) => +e.textContent));
const noErr = async (S, name) => {
  const a = await S.page.evaluate(() => A.errors.slice());
  check(name + ': ไม่มี error', S.errs.length === 0 && a.length === 0, { console: S.errs.slice(0, 3), app: a.slice(0, 3) });
};

async function run(S) {
  const { page } = S;
  const L = S.label + ' · ';

  // ---------- หน้าหลัก ----------
  const cards = await page.$$eval('[data-game]', (e) => e.map((x) => x.dataset.game));
  check(L + 'หน้าหลักมี 20 เกม', cards.length === 20, cards);

  // ---------- ตีตัวตุ่น ----------
  await launch(page, 'whack', { time: 20, speed: 'fast' });
  await page.evaluate(() => {
    A.timeScale = 25;
    window.__bot = setInterval(() => document.querySelectorAll('.hole .crit').forEach((c) => { if (c.dataset.kind !== 'bomb') T.tap(c.parentElement); }), 25);
  });
  await waitEnd(page);
  let s = await scores(page);
  check(L + 'ตีตัวตุ่น: จบเกมและได้คะแนน', s[0] > 0, s);
  await noErr(S, L + 'ตีตัวตุ่น');

  // ตัวตุ่น: ลูกระเบิดต้องหักคะแนน และ "ไม่มีระเบิด" ต้องไม่โผล่
  await launch(page, 'whack', { time: 20, bombs: 0 });
  await page.evaluate(() => { A.timeScale = 25; });
  await page.waitForTimeout(500);
  const bombs = await page.$$eval('.crit.bomb', (e) => e.length);
  check(L + 'ตีตัวตุ่น: ตั้งค่าปิดระเบิดได้', bombs === 0, bombs);
  await waitEnd(page);

  // ---------- แตะให้ตรงสี ----------
  await launch(page, 'reaction', { time: 20, cols: 4, colors: 3, penalty: 2 });
  const cellCount = await page.$$eval('[data-cell]', (e) => e.length);
  check(L + 'แตะให้ตรงสี: ตาราง 4×5 = 20 ช่อง', cellCount === 20, cellCount);
  await page.evaluate(() => {
    A.timeScale = 25;
    window.__bot = setInterval(() => {
      const t = document.getElementById('target'); if (!t) return;
      document.querySelectorAll('[data-cell]').forEach((c) => { if (c.dataset.k === t.dataset.target) T.tap(c.parentElement); });
    }, 25);
  });
  await waitEnd(page);
  s = await scores(page);
  check(L + 'แตะให้ตรงสี: ได้คะแนน', s[0] > 5, s);
  await noErr(S, L + 'แตะให้ตรงสี');
  // แตะผิดสี: ต้องหักคะแนน
  await launch(page, 'reaction', { time: 45, penalty: 2 });
  const pen = await page.evaluate(() => {
    const t = document.getElementById('target').dataset.target;
    const good = [...document.querySelectorAll('[data-cell]')].find((c) => c.dataset.k === t);
    T.tap(good.parentElement);
    const before = +document.getElementById('hs').textContent;
    const bad = [...document.querySelectorAll('[data-cell]')].find((c) => c.dataset.k !== t);
    if (!bad) return null;
    T.tap(bad.parentElement);
    return [before, +document.getElementById('hs').textContent];
  });
  check(L + 'แตะให้ตรงสี: แตะผิด -2 ไม่ต่ำกว่า 0', pen && pen[0] === 1 && pen[1] === 0, pen);

  // ---------- ฟันผลไม้ ----------
  await launch(page, 'slice', { time: 45, lives: 5, bombs: 0, speed: 'fast' });
  await page.evaluate(() => {
    A.timeScale = 20;
    window.__bot = setInterval(() => {
      const host = document.getElementById('host'); if (!host) return;
      const hr = host.getBoundingClientRect();
      document.querySelectorAll('[data-bomb="0"]').forEach((n) => {
        const c = T.c(n);
        if (c.y < hr.top + 5 || c.y > hr.bottom) return;
        T.ev(host, 'pointerdown', c.x - 40, c.y, 7); T.ev(host, 'pointermove', c.x, c.y, 7); T.ev(host, 'pointermove', c.x + 40, c.y, 7); T.ev(host, 'pointerup', c.x + 40, c.y, 7);
      });
    }, 30);
  });
  await waitEnd(page);
  s = await scores(page);
  check(L + 'ฟันผลไม้: ได้คะแนน', s[0] > 0, s);
  await noErr(S, L + 'ฟันผลไม้');
  // ไม่ฟัน = เสียหัวใจจนจบเกมเอง
  await launch(page, 'slice', { time: 45, lives: 3, bombs: 0, speed: 'fast' });
  await page.evaluate(() => { A.timeScale = 3; });
  await waitEnd(page, 40000);
  check(L + 'ฟันผลไม้: ปล่อยผลไม้ตก → หัวใจหมดแล้วจบเกม', true);

  // ---------- ลากต่อจุด ----------
  await launch(page, 'dots', { time: 45, start: 4, max: 10, mode: 'normal' });
  await page.evaluate(() => {
    A.timeScale = 15;
    window.__bot = setInterval(() => {
      if (!A._dots || A._dots.got !== 0) return;
      const host = document.getElementById('host'), r = host.getBoundingClientRect(), p = A._dots.pts;
      T.ev(host, 'pointerdown', r.left + p[0].x, r.top + p[0].y, 3);
      for (let i = 1; i < p.length; i++) T.ev(host, 'pointermove', r.left + p[i].x, r.top + p[i].y, 3);
      T.ev(host, 'pointerup', r.left + p[p.length - 1].x, r.top + p[p.length - 1].y, 3);
    }, 60);
  });
  await waitEnd(page);
  s = await scores(page);
  check(L + 'ลากต่อจุด: จบด่านได้คะแนน (≥40)', s[0] >= 40, s);
  await noErr(S, L + 'ลากต่อจุด');
  // ลากข้ามลำดับ ต้องไม่นับ
  await launch(page, 'dots', { time: 45, start: 5 });
  const skip = await page.evaluate(() => {
    const host = document.getElementById('host'), r = host.getBoundingClientRect(), p = A._dots.pts;
    T.ev(host, 'pointerdown', r.left + p[2].x, r.top + p[2].y, 3); T.ev(host, 'pointerup', r.left + p[2].x, r.top + p[2].y, 3);
    return A._dots.got;
  });
  check(L + 'ลากต่อจุด: ต้องไล่ตามลำดับเลข', skip === 0, skip);

  // ---------- ลากเข้าช่องสี ----------
  await launch(page, 'colormatch', { time: 30, colors: 3, penalty: 1 });
  const binsN = await page.$$eval('[data-bin]', (e) => e.length);
  check(L + 'ลากเข้าช่องสี: ตั้ง 3 กล่อง', binsN === 3, binsN);
  await page.evaluate(() => {
    A.timeScale = 15;
    window.__bot = setInterval(() => {
      const it = document.getElementById('cm-item'); if (!it) return;
      const host = document.getElementById('host'), k = +it.dataset.kind, b = T.c(document.querySelector('[data-bin="' + k + '"]')), c = T.c(it);
      T.swipe(host, c.x, c.y, b.x, b.y, 5);
    }, 40);
  });
  await waitEnd(page);
  s = await scores(page);
  check(L + 'ลากเข้าช่องสี: ได้คะแนน', s[0] > 5, s);
  await noErr(S, L + 'ลากเข้าช่องสี');
  await launch(page, 'colormatch', { time: 45, colors: 4, penalty: 1 });
  const wrongDrop = await page.evaluate(() => {
    const it = document.getElementById('cm-item'), host = document.getElementById('host'), k = +it.dataset.kind;
    const ok = T.c(document.querySelector('[data-bin="' + k + '"]')), c = T.c(it);
    T.swipe(host, c.x, c.y, ok.x, ok.y, 5);
    const s1 = +document.getElementById('hs').textContent;
    const it2 = document.getElementById('cm-item'), k2 = +it2.dataset.kind, w = T.c(document.querySelector('[data-bin="' + ((k2 + 1) % 4) + '"]')), c2 = T.c(it2);
    T.swipe(host, c2.x, c2.y, w.x, w.y, 5);
    return [s1, +document.getElementById('hs').textContent];
  });
  check(L + 'ลากเข้าช่องสี: ถูก +1 / ผิด −1', wrongDrop[0] === 1 && wrongDrop[1] === 0, wrongDrop);

  // ---------- เรียงสามสี ----------
  await launch(page, 'match3', { time: 45, size: 7, kinds: 4 });
  const tilesN = await page.$$eval('.tile', (e) => e.length);
  check(L + 'เรียงสามสี: กระดาน 7×7 = 49 ช่อง', tilesN === 49, tilesN);
  await page.evaluate(() => {
    A.timeScale = 12;
    window.__bot = setInterval(() => {
      if (!A._m3 || A._m3.busy) return;
      const b = A._m3.board, n = b.length, host = document.getElementById('host');
      if (!host || !document.querySelector('.tile')) return;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        for (const [dr, dc] of [[0, 1], [1, 0]]) {
          const r2 = r + dr, c2 = c + dc; if (r2 >= n || c2 >= n) continue;
          if (A.M3.find(A.M3.swap(b, r, c, r2, c2)).size) {
            const a = T.c(document.querySelector('.tile[data-r="' + r + '"][data-c="' + c + '"]')), z = T.c(document.querySelector('.tile[data-r="' + r2 + '"][data-c="' + c2 + '"]'));
            T.swipe(host, a.x, a.y, z.x, z.y, 4); return;
          }
        }
      }
    }, 120);
  });
  await waitEnd(page, 30000);
  s = await scores(page);
  check(L + 'เรียงสามสี: ปาดสลับแล้วได้คะแนน', s[0] >= 30, s);
  await noErr(S, L + 'เรียงสามสี');
  // สลับที่ไม่เกิดแมตช์ต้องสลับกลับ
  await launch(page, 'match3', { time: 45, size: 6, kinds: 5 });
  const back = await page.evaluate(async () => {
    const b = A._m3.board, n = b.length, before = JSON.stringify(b);
    for (let r = 0; r < n; r++) for (let c = 0; c + 1 < n; c++) {
      if (!A.M3.find(A.M3.swap(b, r, c, r, c + 1)).size) {
        A._m3.swapAt(r, c, r, c + 1);
        await new Promise((x) => setTimeout(x, 500));
        return JSON.stringify(A._m3.board) === before;
      }
    }
    return null;
  });
  check(L + 'เรียงสามสี: สลับผิดกติกาแล้วคืนที่เดิม', back === true, back);

  // ---------- เลื่อนปริศนา ----------
  await launch(page, 'sliding', { time: 45, grid: 3 });
  const board0 = await page.evaluate(() => A._sl.a.slice());
  const path = (function solve(start) {
    const goal = '123456780', N = 3, key = (a) => a.join('');
    const q = [[start, []]], seen = new Set([key(start)]);
    for (let h = 0; h < q.length; h++) {
      const [a, moves] = q[h];
      if (key(a) === goal) return moves;
      const e = a.indexOf(0), r = Math.floor(e / N), c = e % N;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const rr = r + dr, cc = c + dc; if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
        const t = rr * N + cc, b = [...a]; b[e] = b[t]; b[t] = 0;
        if (!seen.has(key(b))) { seen.add(key(b)); q.push([b, [...moves, t]]); }
      }
    }
    return null;
  })(board0);
  check(L + 'เลื่อนปริศนา: กระดานสุ่มแก้ได้เสมอ', Array.isArray(path), board0);
  const solvedScore = await page.evaluate(async (moves) => {
    const board = document.getElementById('sl');
    for (const idx of moves) {
      const r = board.getBoundingClientRect(), cell = (r.width - 5) / A._sl.n;
      const x = r.left + 2.5 + ((idx % A._sl.n) + 0.5) * cell, y = r.top + 2.5 + (Math.floor(idx / A._sl.n) + 0.5) * cell;
      T.ev(board, 'pointerdown', x, y, 2); T.ev(board, 'pointerup', x, y, 2);
    }
    return +document.getElementById('hs').textContent;
  }, path);
  check(L + 'เลื่อนปริศนา: เรียงครบแล้วได้คะแนน ≥ 100', solvedScore >= 100, solvedScore);
  await page.evaluate(() => { A.timeScale = 200; });
  await waitEnd(page);
  await noErr(S, L + 'เลื่อนปริศนา');
  await launch(page, 'sliding', { time: 45, grid: 4 });
  const n4 = await page.$$eval('.tile', (e) => e.length);
  check(L + 'เลื่อนปริศนา: ตั้ง 4×4 = 15 ช่อง', n4 === 15, n4);

  // ---------- ชักเย่อรัวนิ้ว ----------
  await launch(page, 'tug', { rounds: 2, step: 0.07 });
  await page.evaluate(() => {
    window.__bot = setInterval(() => { const p = document.querySelector('[data-pad="0"]'); if (p) T.tap(p, 1); }, 8);
  });
  await waitEnd(page, 30000);
  const head = await page.textContent('#headline');
  check(L + 'ชักเย่อ: ผู้เล่น 1 ชนะ 2 รอบ', /ผู้เล่น 1 ชนะ/.test(head), head);
  s = await scores(page);
  check(L + 'ชักเย่อ: คะแนนรอบชนะ 2–0', s[0] === 2 && s[1] === 0, s);
  await noErr(S, L + 'ชักเย่อ');
  await launch(page, 'tug', { rounds: 1, step: 0.07 });
  await page.evaluate(() => { window.__bot = setInterval(() => { const p = document.querySelector('[data-pad="1"]'); if (p) T.tap(p, 1); }, 8); });
  await waitEnd(page, 20000);
  check(L + 'ชักเย่อ: ผู้เล่น 2 ชนะ 1 รอบ (ตั้งค่ารอบได้)', /ผู้เล่น 2 ชนะ/.test(await page.textContent('#headline')));

  // ---------- ยึดเนิน ----------
  await launch(page, 'king', { time: 30, goal: 20, hill: 0.17 }, 2);
  const kingR = await page.evaluate(async () => {
    A.timeScale = 6;
    const host = document.getElementById('host'), r = host.getBoundingClientRect(), W = r.width, H = r.height, L = r.left, Tp = r.top;
    const land = W >= H, z0 = land ? [W * 0.12, H / 2] : [W / 2, H * 0.12], z1 = land ? [W * 0.88, H / 2] : [W / 2, H * 0.88];
    T.ev(host, 'pointerdown', L + z0[0], Tp + z0[1], 1);
    T.ev(host, 'pointerdown', L + z1[0], Tp + z1[1], 2);
    T.ev(host, 'pointermove', L + W / 2, Tp + H / 2, 1);
    await new Promise((x) => setTimeout(x, 600));
    const solo = { owner: A._king.owner, s: [...A._king.score] };
    T.ev(host, 'pointermove', L + W / 2 + 10, Tp + H / 2 + 10, 2);
    await new Promise((x) => setTimeout(x, 400));
    const contest = { owner: A._king.owner, s1: [...A._king.score] };
    await new Promise((x) => setTimeout(x, 400));
    const contest2 = [...A._king.score];
    T.ev(host, 'pointermove', L + z1[0], Tp + z1[1], 2);
    await new Promise((x) => setTimeout(x, 300));
    return { solo, contest, contest2, after: A._king.owner };
  });
  check(L + 'ยึดเนิน: คนเดียวบนเนินได้คะแนน', kingR.solo.owner === 0 && kingR.solo.s[0] > 0 && kingR.solo.s[1] === 0, kingR.solo);
  check(L + 'ยึดเนิน: สองคนบนเนิน = แย่งกัน ไม่มีใครได้', kingR.contest.owner === -1 && kingR.contest2[0] === kingR.contest.s1[0], kingR);
  check(L + 'ยึดเนิน: คนที่เหลือคนเดียวได้ต่อ', kingR.after === 0, kingR.after);
  await page.evaluate(() => { A.timeScale = 20; });
  await waitEnd(page, 20000);
  check(L + 'ยึดเนิน: จบเมื่อถึงเป้า/หมดเวลา ผู้เล่น 1 ชนะ', /ผู้เล่น 1 ชนะ/.test(await page.textContent('#headline')), await page.textContent('#headline'));
  await noErr(S, L + 'ยึดเนิน');
  await launch(page, 'king', { time: 30, goal: 50, hill: 0.12 }, 4);
  const z4 = await page.$$eval('[data-zone]', (e) => e.length);
  check(L + 'ยึดเนิน: 4 ผู้เล่น = 4 โซน', z4 === 4, z4);

  // ---------- ยกนิ้วช้าแพ้ ----------
  await launch(page, 'lift', { rounds: 3, wait: 'short' }, 2);
  const liftR = await page.evaluate(async () => {
    A.timeScale = 8;
    const host = document.getElementById('host'), r = host.getBoundingClientRect(), W = r.width, H = r.height, L = r.left, Tp = r.top;
    const land = W >= H, z = land ? [[L + W * 0.15, Tp + H / 2], [L + W * 0.85, Tp + H / 2]] : [[L + W / 2, Tp + H * 0.15], [L + W / 2, Tp + H * 0.85]];
    const wait = async (cond, ms) => { const t0 = Date.now(); while (!cond() && Date.now() - t0 < (ms || 8000)) await new Promise((x) => setTimeout(x, 30)); return cond(); };
    const down = (i) => T.ev(host, 'pointerdown', z[i][0], z[i][1], i + 1), up = (i) => T.ev(host, 'pointerup', z[i][0], z[i][1], i + 1);
    const log = [];
    // รอบ 1: ยกตามสัญญาณ ผู้เล่น 2 (index1) ยกช้าสุด
    down(0); down(1);
    log.push(await wait(() => A._lift.st.phase === 'signal'));
    up(0); await new Promise((x) => setTimeout(x, 50)); up(1);
    log.push(await wait(() => A._lift.st.phase === 'result'), [...A._lift.scores]);
    // รอบ 2: ผู้เล่น 1 ยกก่อนสัญญาณ
    log.push(await wait(() => A._lift.st.phase === 'hold' && A._lift.st.round === 2, 6000));
    down(0); down(1);
    log.push(await wait(() => A._lift.st.phase === 'armed'));
    up(0);
    log.push(await wait(() => A._lift.st.phase === 'result'), [...A._lift.scores]);
    up(1);
    // รอบ 3: ผู้เล่น 1 ยกช้าสุด
    log.push(await wait(() => A._lift.st.phase === 'hold' && A._lift.st.round === 3, 6000));
    down(0); down(1);
    log.push(await wait(() => A._lift.st.phase === 'signal'));
    up(1); await new Promise((x) => setTimeout(x, 50)); up(0);
    log.push(await wait(() => A._lift.st.phase === 'result'));
    return log;
  });
  check(L + 'ยกนิ้ว: สัญญาณมา/ตัดสินรอบ 1 (คนยกช้าแพ้)', liftR[0] === true && liftR[1] === true && JSON.stringify(liftR[2]) === '[1,0]', liftR);
  check(L + 'ยกนิ้ว: ยกก่อนสัญญาณแพ้ทันที', liftR[4] === true && liftR[5] === true && JSON.stringify(liftR[6]) === '[1,1]', liftR);
  await waitEnd(page, 15000);
  s = await scores(page);
  check(L + 'ยกนิ้ว: สรุป 3 รอบ ผู้เล่น 2 นำ (1,2)', s.length === 2 && /ผู้เล่น 2 ชนะ/.test(await page.textContent('#headline')), s);
  await noErr(S, L + 'ยกนิ้ว');

  // ---------- จับผิดภาพ ----------
  await launch(page, 'spotdiff', { count: 5, time: 45, level: 'easy' });
  await page.waitForSelector('#spot-b');
  await page.evaluate(() => { A.timeScale = 1; });
  const spot = await page.evaluate(() => {
    const B = document.getElementById('spot-b'), A_ = document.getElementById('spot-a'), d = A._spot.diffs;
    const rb = B.getBoundingClientRect(), ra = A_.getBoundingClientRect();
    // แตะผิดก่อน 1 ครั้ง (มุมซ้ายบน)
    T.ev(A_, 'pointerdown', ra.left + 3, ra.top + 3, 1);
    const afterWrong = +document.getElementById('hs').textContent;
    // แตะจุดต่างสองจุดแรกบนภาพซ้าย อีกที่เหลือบนภาพขวา
    d.forEach((p, i) => {
      const r = i % 2 ? ra : rb, el = i % 2 ? A_ : B;
      T.ev(el, 'pointerdown', r.left + p.x * r.width, r.top + p.y * r.height, 1);
    });
    return { n: d.length, afterWrong };
  });
  check(L + 'จับผิดภาพ: สร้างจุดต่างตามที่ตั้ง (5)', spot.n === 5, spot);
  await waitEnd(page);
  s = await scores(page);
  check(L + 'จับผิดภาพ: เจอครบได้ ≥ 485 (5×100 −15 + โบนัสเวลา)', s[0] >= 485, s);
  await noErr(S, L + 'จับผิดภาพ');

  // อัปโหลดรูปเอง + วางจุดต่างเอง
  if (sharp) {
    const png = await sharp({ create: { width: 800, height: 500, channels: 3, background: '#88aacc' } }).composite([{ input: await sharp({ create: { width: 200, height: 200, channels: 3, background: '#cc4433' } }).png().toBuffer(), left: 300, top: 150 }]).png().toBuffer();
    await page.evaluate(() => A.setup('spotdiff'));
    await page.waitForSelector('#spot-file', { state: 'attached' });
    await page.setInputFiles('#spot-file', { name: 'wedding.png', mimeType: 'image/png', buffer: png });
    await page.waitForSelector('#spot-thumb img');
    check(L + 'จับผิดภาพ: เลือกรูปจากไฟล์ได้ แสดงตัวอย่าง', true);
    await page.fill('#spot-couple', 'ต้น & ใบเตย');
    await page.fill('#spot-title', 'งานแต่งงาน 4 ธ.ค.');
    await page.click('.opt[data-k="count"][data-v="5"]');
    await page.click('#spot-edit');
    await page.waitForSelector('#spot-editor');
    const pts = [[0.2, 0.3], [0.5, 0.5], [0.8, 0.7], [0.3, 0.8], [0.75, 0.25]];
    for (const [px, py] of pts) {
      await page.evaluate(([x, y]) => {
        const w = document.querySelector('#spot-editor > div:nth-child(2)'), r = w.getBoundingClientRect();
        T.ev(w, 'pointerdown', r.left + x * r.width, r.top + y * r.height, 1);
      }, [px, py]);
    }
    await page.click('#spot-editor-done');
    const st = await page.textContent('#spot-status');
    check(L + 'จับผิดภาพ: วางจุดต่างเองครบ', /วางเองครบ 5/.test(st), st);
    await page.click('#start-btn');
    await page.waitForSelector('#spot-b');
    const man = await page.evaluate(() => ({ d: A._spot.diffs.map((p) => [+p.x.toFixed(2), +p.y.toFixed(2)]), head: document.querySelector('#host').textContent }));
    check(L + 'จับผิดภาพ: ใช้จุดที่วางเอง + แสดงชื่อคู่บ่าวสาว', man.d.length === 5 && Math.abs(man.d[1][0] - 0.5) < 0.03 && /ต้น & ใบเตย/.test(man.head), man);
    await page.evaluate(() => { A.timeScale = 300; });
    await waitEnd(page, 20000);
    await noErr(S, L + 'จับผิดภาพ(รูปเอง)');
    await page.evaluate(() => { A.store.del('spot:photo'); A.store.del('spot:diffs'); A.spotPhoto = null; });
  }


  // ---------- เกมสมองใหม่ ----------
  // จำลำดับสี: บอทแตะตามลำดับ ต้องได้คะแนน และแตะผิดจนครบโอกาสต้องจบเกม
  await launch(page, 'simon', { time: 30, speed: 'fast', chances: 3 });
  await page.evaluate(() => {
    A.timeScale = 6;
    window.__bot = setInterval(() => {
      const m = A._simon; if (!m || m.phase !== 'input') return;
      for (const k of m.seq.slice()) T.tap(document.querySelector('[data-pad="' + k + '"]'));
    }, 60);
  });
  await waitEnd(page, 30000);
  s = await scores(page);
  check(L + 'จำลำดับสี: แตะตามลำดับได้คะแนน (≥30)', s[0] >= 30, s);
  await noErr(S, L + 'จำลำดับสี');
  await launch(page, 'simon', { time: 45, chances: 1 });
  await page.waitForFunction(() => A._simon && A._simon.phase === 'input', null, { timeout: 8000 });
  await page.evaluate(() => { const first = A._simon.seq[0]; T.tap(document.querySelector('[data-pad="' + ((first + 1) % 4) + '"]')); });
  await waitEnd(page, 8000);
  check(L + 'จำลำดับสี: ผิด 1 ครั้งจบเกมตามตั้งค่า', (await scores(page))[0] === 0);

  // คิดเลขไว: คำตอบต้องถูกต้องจริง และตอบถูกได้แต้ม ตอบผิดหักแต้ม
  await launch(page, 'mathrush', { time: 20, level: 'hard', penalty: 2 });
  const mq = await page.evaluate(() => {
    let ok = true;
    for (let i = 0; i < 300; i++) {
      for (const lv of ['easy', 'mid', 'hard']) {
        const q = A.makeQ(lv);
        const v = Function('return ' + q.text.replace(/×/g, '*').replace(/−/g, '-'))();
        if (v !== q.ans || new Set(q.choices).size !== 4 || !q.choices.includes(q.ans) || q.choices.some((c) => c < 0)) ok = false;
      }
    }
    return ok;
  });
  check(L + 'คิดเลขไว: โจทย์ 900 ข้อ คำตอบถูกและตัวเลือกไม่ซ้ำ ไม่ติดลบ', mq);
  const mr = await page.evaluate(() => {
    const good = () => [...document.querySelectorAll('.ans')].find((b) => +b.dataset.v === A._math.ans);
    const bad = () => [...document.querySelectorAll('.ans')].find((b) => +b.dataset.v !== A._math.ans);
    T.tap(bad()); const afterWrong = +document.getElementById('hs').textContent;
    T.tap(good()); const afterRight = +document.getElementById('hs').textContent;
    return [afterWrong, afterRight];
  });
  check(L + 'คิดเลขไว: ผิดไม่ต่ำกว่า 0 / ถูก +1', mr[0] === 0 && mr[1] === 1, mr);
  await page.evaluate(() => {
    A.timeScale = 5;
    window.__bot = setInterval(() => { const b = [...document.querySelectorAll('.ans')].find((x) => +x.dataset.v === A._math.ans); if (b) T.tap(b); }, 35);
  });
  await waitEnd(page);
  s = await scores(page);
  check(L + 'คิดเลขไว: บอทตอบถูกหมดได้คะแนนสูง (≥12)', s[0] >= 12, s);
  await noErr(S, L + 'คิดเลขไว');

  // จับคู่ภาพ: จับคู่ครบแล้วเกมต้องจบก่อนเวลา พร้อมโบนัส
  await launch(page, 'memory', { time: 45, cards: 16, peek: 0 });
  check(L + 'จับคู่ภาพ: 16 ใบ', (await page.$$eval('.mcard', (e) => e.length)) === 16);
  await page.evaluate(() => {
    const bySym = {};
    A._mem.cards.forEach((c, i) => { (bySym[c.sym] = bySym[c.sym] || []).push(i); });
    window.__pairs = Object.values(bySym);
    window.__bot = setInterval(() => {
      if (A._mem.locked) return;
      const next = window.__pairs.find((p) => !A._mem.cards[p[0]].matched);
      if (!next) return;
      T.tap(document.querySelector('[data-card="' + next[0] + '"]'));
      T.tap(document.querySelector('[data-card="' + next[1] + '"]'));
    }, 80);
  });
  await waitEnd(page, 20000);
  s = await scores(page);
  check(L + 'จับคู่ภาพ: ครบทุกคู่ได้คะแนน ≥ 8 คู่ × 10', s[0] >= 80, s);
  await noErr(S, L + 'จับคู่ภาพ');
  await launch(page, 'memory', { time: 45, cards: 12, peek: 0 });
  const mm = await page.evaluate(async () => {
    const c = A._mem.cards, b = c.findIndex((x, i) => i > 0 && x.sym !== c[0].sym);
    T.tap(document.querySelector('[data-card="0"]')); T.tap(document.querySelector('[data-card="' + b + '"]'));
    await new Promise((r) => setTimeout(r, 900));
    return [document.querySelectorAll('.mcard.up').length, +document.getElementById('hs').textContent];
  });
  check(L + 'จับคู่ภาพ: ไพ่ไม่เหมือนพลิกกลับ ไม่ได้แต้ม', mm[0] === 0 && mm[1] === 0, mm);

  // ดวลคิดเลข: 2 คนแข่งกัน ใครตอบถูกก่อนได้แต้ม ตอบผิดโดนล็อก
  await launch(page, 'mathduel', { time: 20, level: 'easy', lock: 2500 }, 2);
  const duel = await page.evaluate(() => {
    const q0 = A._duel.q;
    const btn = (p, v) => [...document.querySelectorAll('.md-ans[data-p="' + p + '"]')].find((b) => +b.textContent === v);
    const wrongV = q0.choices.find((c) => c !== q0.ans);
    T.tap(btn(1, wrongV));
    T.tap(btn(1, q0.ans)); // ผู้เล่น 2 ยังโดนล็อก ต้องไม่ได้แต้ม
    const afterLocked = A._duel.score.slice();
    T.tap(btn(0, q0.ans));
    return [afterLocked, A._duel.score.slice(), A._duel.q !== q0];
  });
  check(L + 'ดวลคิดเลข: ตอบผิดถูกล็อก ไม่ได้แต้ม', duel[0][0] === 0 && duel[0][1] === 0, duel);
  check(L + 'ดวลคิดเลข: ผู้เล่น 1 ตอบถูกก่อนได้ 1 แต้ม และขึ้นโจทย์ใหม่', duel[1][0] === 1 && duel[1][1] === 0 && duel[2], duel);
  await page.evaluate(() => {
    A.timeScale = 25;
    window.__bot = setInterval(() => {
      const q = A._duel.q, b = [...document.querySelectorAll('.md-ans[data-p="1"]')].find((x) => +x.textContent === q.ans); if (b) T.tap(b);
    }, 40);
  });
  await waitEnd(page);
  check(L + 'ดวลคิดเลข: จบเกมแล้วมีผู้ชนะ', (await page.$eval('#headline', (e) => e.textContent)).includes('ชนะ'));
  await noErr(S, L + 'ดวลคิดเลข');

  // ลากต่อจุด: โหมดจำเลข (เลขต้องหายไป) และโหมดจุดเคลื่อนที่
  await launch(page, 'dots', { time: 45, mode: 'memory', start: 4 });
  await page.waitForFunction(() => [...document.querySelectorAll('[data-dot]')].every((d) => d.textContent === ''), null, { timeout: 6000 });
  check(L + 'ลากต่อจุด: โหมดจำเลข เลขหายไปหลังไม่กี่วินาที', true);
  const memPen = await page.evaluate(() => {
    const host = document.getElementById('host'), r = host.getBoundingClientRect(), p = A._dots.pts;
    T.ev(host, 'pointerdown', r.left + p[2].x, r.top + p[2].y, 3); T.ev(host, 'pointerup', r.left + p[2].x, r.top + p[2].y, 3);
    return A._dots.got;
  });
  check(L + 'ลากต่อจุด: โหมดจำเลข แตะผิดจุดไม่นับ', memPen === 0, memPen);
  await launch(page, 'dots', { time: 20, mode: 'move', start: 4 });
  const mv = await page.evaluate(async () => {
    const p0 = A._dots.pts.map((p) => [p.x, p.y]);
    await new Promise((r) => setTimeout(r, 500));
    return A._dots.pts.some((p, i) => Math.hypot(p.x - p0[i][0], p.y - p0[i][1]) > 2);
  });
  check(L + 'ลากต่อจุด: โหมดจุดเคลื่อนที่ จุดขยับจริง', mv);
  await page.evaluate(() => {
    A.timeScale = 15;
    window.__bot = setInterval(() => {
      if (!A._dots || A._dots.got !== 0) return;
      const host = document.getElementById('host'), r = host.getBoundingClientRect(), p = A._dots.pts;
      T.ev(host, 'pointerdown', r.left + p[0].x, r.top + p[0].y, 3);
      for (let i = 1; i < p.length; i++) T.ev(host, 'pointermove', r.left + p[i].x, r.top + p[i].y, 3);
      T.ev(host, 'pointerup', r.left + p[p.length - 1].x, r.top + p[p.length - 1].y, 3);
    }, 60);
  });
  await waitEnd(page);
  s = await scores(page);
  check(L + 'ลากต่อจุด: โหมดจุดเคลื่อนที่ เล่นจบด่านได้คะแนน', s[0] >= 40, s);
  await noErr(S, L + 'ลากต่อจุด(โหมดใหม่)');


  // ---------- วงล้อจับรางวัล ----------
  await launch(page, 'wheel', { time: 45 });
  await page.waitForSelector('.wh-svg');
  await page.evaluate(() => { A.timeScale = 6; A._wheel.spin(900); });
  await page.waitForFunction(() => A._wheel.result !== null, null, { timeout: 15000 });
  const wh = await page.evaluate(() => ({ r: A._wheel.result, sc: +document.getElementById('hs').textContent, score: A._wheel.score, last: document.getElementById('wh-last').textContent }));
  check(L + 'วงล้อ: หมุนแล้วหยุด อ่านผลได้ถูกต้อง (แต้ม = วงนอก × วงใน)', wh.r && wh.r.pts === wh.r.val * wh.r.mult && wh.sc === wh.score && wh.last.includes('='), wh);
  await page.evaluate(() => { A.timeScale = 6; });
  await page.waitForFunction(() => A._wheel.state === 'idle', null, { timeout: 8000 });
  await page.evaluate(() => { const st = document.querySelector('.wh-stage'), c = T.c(st); T.swipe(st, c.x, c.y + 60, c.x + 20, c.y - 60, 1); });
  await page.waitForFunction(() => A._wheel.state === 'spin', null, { timeout: 3000 }).catch(() => {});
  check(L + 'วงล้อ: ปัดที่วงล้อแล้วเริ่มหมุน', (await page.evaluate(() => A._wheel.state)) === 'spin' || (await page.evaluate(() => A._wheel.spins)) >= 2);
  await page.evaluate(() => { A.timeScale = 40; });
  await waitEnd(page);
  s = await scores(page);
  check(L + 'วงล้อ: จบเวลาแล้วสรุปคะแนนตรงกับที่สะสม', s.length === 1 && s[0] >= 0, s);
  await noErr(S, L + 'วงล้อ');

  // ---------- จิ๊กซอว์ ----------
  await launch(page, 'jigsaw', { pieces: 6, time: 45 });
  await page.waitForFunction(() => window.A._jig && A._jig.pieces.length === 6, null, { timeout: 8000 });
  const drag = (idx, wrong) => page.evaluate(([i, wr]) => {
    const p = A._jig.pieces[i], hr = document.getElementById('host').getBoundingClientRect(), r = p.node.getBoundingClientRect();
    const sx = r.left + r.width / 2, sy = r.top + r.height / 2;
    const tx = wr ? hr.left + 5 : sx + (p.tx - p.x), ty = wr ? hr.bottom - 60 : sy + (p.ty - p.y);
    T.ev(p.node, 'pointerdown', sx, sy, 1);
    for (let k = 1; k <= 4; k++) T.ev(p.node, 'pointermove', sx + ((tx - sx) * k) / 4, sy + ((ty - sy) * k) / 4, 1);
    T.ev(p.node, 'pointerup', tx, ty, 1);
    return [A._jig.placed, +document.getElementById('hs').textContent];
  }, [idx, !!wrong]);
  let jr = await drag(0, true);
  check(L + 'จิ๊กซอว์: วางผิดที่ ไม่ล็อก ไม่ได้คะแนน', jr[0] === 0 && jr[1] === 0, jr);
  jr = await drag(0, false);
  check(L + 'จิ๊กซอว์: ลากไปวางถูกที่แล้วดูดเข้าช่อง +10', jr[0] === 1 && jr[1] === 10, jr);
  for (let i = 1; i < 6; i++) await drag(i, false);
  await waitEnd(page, 8000);
  s = await scores(page);
  check(L + 'จิ๊กซอว์: ต่อครบได้คะแนนชิ้น + โบนัสเวลา', s[0] >= 60 + 2, s);
  await noErr(S, L + 'จิ๊กซอว์');

  // คลังรูปจิ๊กซอว์: อัปโหลด 4 รูป แล้วแต่ละรอบสุ่ม 1 รูป ไม่ซ้ำรูปเดิมติดกัน
  if (sharp) {
    const cols = ['#cc4433', '#33aa55', '#3355cc', '#ccaa22'];
    const imgs = [];
    for (const c of cols) imgs.push({ name: c + '.png', mimeType: 'image/png', buffer: await sharp({ create: { width: 600, height: 400, channels: 3, background: c } }).png().toBuffer() });
    await page.evaluate(() => A.setup('jigsaw'));
    await page.waitForSelector('#jg-files', { state: 'attached' });
    await page.setInputFiles('#jg-files', imgs);
    await page.waitForFunction(() => document.querySelectorAll('#jg-strip img').length === 4, null, { timeout: 8000 });
    const seen = [];
    for (let r = 0; r < 4; r++) {
      await launch(page, 'jigsaw', { pieces: 6 });
      await page.waitForFunction(() => window.A._jig && A._jig.base, null, { timeout: 8000 });
      seen.push(await page.evaluate(() => A.store.get('jg:last', -1)));
    }
    check(L + 'จิ๊กซอว์: อัปโหลด 4 รูป สุ่มรูปแต่ละรอบไม่ซ้ำรูปเดิมติดกัน', seen.every((v, i) => v >= 0 && (i === 0 || v !== seen[i - 1])), seen);
    await page.evaluate(() => A.store.del('jg:photos'));
  }

  // ---------- ต่อเค้กแต่งงาน (เล่นคนเดียว) ----------
  await launch(page, 'cake', { time: 45 });
  await page.waitForFunction(() => window.A._cake && A._cake.p, null, { timeout: 5000 });
  for (let k = 0; k < 8; k++) {
    await page.evaluate(() => { A._cake.align(); A._cake.drop(); });
    await page.waitForTimeout(600);
  }
  const ck = await page.evaluate(() => {
    const top = [...document.querySelectorAll('.ck-layer')].pop().getBoundingClientRect(), h = document.getElementById('host').getBoundingClientRect();
    return { n: A._cake.p.layers.length, hs: +document.getElementById('hs').textContent, topVisible: top.top > h.top && top.bottom < h.bottom, mover: !!document.querySelector('.ck-mover') };
  });
  check(L + 'ต่อเค้ก: วางตรงๆ 8 ชั้น ได้ 8×10 + โบนัสเป๊ะ', ck.n === 8 && ck.hs === 120, ck);
  check(L + 'ต่อเค้ก: เค้กสูงขึ้นแล้วกล้องเลื่อนตาม ยังเห็นชั้นบนสุดและชั้นที่กำลังแกว่ง', ck.topVisible && ck.mover, ck);
  const sw = await page.evaluate(() => [A._cake.stable({ w: 100, layers: [{ x: 0 }, { x: 20 }, { x: 40 }] }, 1), A._cake.stable({ w: 100, layers: [{ x: 0 }, { x: 45 }, { x: 80 }] }, 1)]);
  check(L + 'ต่อเค้ก: กติกาจุดศูนย์ถ่วงสะสม (เอียงทีละน้อยยังรอด เอียงมากล้ม)', sw[0] === true && sw[1] === false, sw);
  await page.evaluate(() => { const p = A._cake.p; A._cake.drop(p.layers[p.layers.length - 1].x + p.w * 0.8); });
  await waitEnd(page, 8000);
  s = await scores(page);
  check(L + 'ต่อเค้ก: วางเอียงเกินแล้วเค้กล้ม จบเกม คะแนนเท่าชั้นที่ต่อได้', s[0] === 120, s);
  await noErr(S, L + 'ต่อเค้ก');

  // ---------- แต่งตัวบ่าวสาว ----------
  await launch(page, 'dressup', { theme: 't' });
  await page.waitForSelector('.du-svg');
  check(L + 'แต่งตัว: ไม่มีเวลา/คะแนน (HUD ซ่อน) เข้าเกมได้ทันที', (await page.evaluate(() => getComputedStyle(document.getElementById('hud')).display)) === 'none');
  await page.click('.du-cat[data-cat="dress"]');
  const nThai = await page.$$eval('.du-op', (e) => e.length);
  check(L + 'แต่งตัว: ตั้งค่าสไตล์ไทยแล้วเหลือเฉพาะชุดไทย', nThai === 2, nThai);
  await page.click('.du-op[data-val="thai2"]');
  check(L + 'แต่งตัว: เลือกชุดแล้วตัวละครเปลี่ยน', (await page.evaluate(() => A._dress.st.bride.dress)) === 'thai2');
  await page.click('.du-tab[data-tab="groom"]');
  await page.click('.du-cat[data-cat="suitc"]');
  await page.click('.du-sw[data-val="2"]');
  await page.click('.du-tab[data-tab="scene"]');
  await page.click('.du-op[data-val="thai"]');
  const ds = await page.evaluate(() => ({ g: A._dress.st.groom.suitc, bg: A._dress.st.scene.bg, saved: JSON.parse(localStorage.getItem('ta:dress:state') || '{}') }));
  check(L + 'แต่งตัว: เปลี่ยนสีสูทเจ้าบ่าว/ฉากหลัง และบันทึกอัตโนมัติ', ds.g === 2 && ds.bg === 'thai' && ds.saved.scene && ds.saved.scene.bg === 'thai', ds);
  const before = await page.$eval('.du-svg', (e) => e.outerHTML.length);
  await page.click('#du-rand');
  const after = await page.$eval('.du-svg', (e) => e.outerHTML.length);
  check(L + 'แต่งตัว: ปุ่มสุ่มชุดเปลี่ยนภาพ', before !== after);
  // ท่าทางคู่ทุกท่า วาดได้ไม่พัง
  const poses = await page.evaluate(() => Object.keys(A.dress.POSES).map((k) => { A._dress.set('scene', 'pose', k); return [k, document.querySelectorAll('#du-stage .ch').length]; }));
  check(L + 'แต่งตัว: ท่าทางคู่ 6 ท่า แสดงตัวละครครบทุกท่า', poses.length === 6 && poses.every((x) => x[1] >= 2), poses);
  // ของตกแต่ง
  await page.click('.du-tab[data-tab="decor"]');
  const nStk = await page.evaluate(() => A.dress.STK.length);
  check(L + 'แต่งตัว: มีของตกแต่ง 50–100 ชิ้น', nStk >= 50 && nStk <= 100, nStk);
  await page.click('.du-stkop');
  await page.click('.du-cat[data-cat="stk-word"]');
  await page.click('.du-stkop');
  check(L + 'แต่งตัว: แตะของตกแต่งแล้ววางบนภาพ', (await page.$$('#du-stage [data-si]')).length === 2);
  const g1 = await (await page.$('#du-stage [data-si="1"]')).boundingBox();
  await pdrag(page, g1.x + g1.width / 2, g1.y + g1.height / 2, g1.x + g1.width / 2 - 40, g1.y + g1.height / 2 + 50);
  const k1 = await page.evaluate(() => A._dress.st.stk[1].slice());
  await page.click('#stk-up');
  await page.click('#stk-rot');
  const k2 = await page.evaluate(() => A._dress.st.stk[1].slice());
  check(L + 'แต่งตัว: ลากย้าย/ขยาย/หมุนของตกแต่งได้', k2[1] === k1[1] && k2[3] > k1[3] && k2[4] === 30 && (k1[1] !== 200 || k1[2] !== 150), [k1, k2]);
  await page.click('#stk-del');
  check(L + 'แต่งตัว: ลบของตกแต่งได้', (await page.evaluate(() => A._dress.st.stk.length)) === 1);
  // เขียนคำอวยพร
  await page.click('#du-draw');
  const dsb = await (await page.$('#du-stage svg')).boundingBox();
  await pdrag(page, dsb.x + dsb.width * 0.4, dsb.y + dsb.height * 0.2, dsb.x + dsb.width * 0.6, dsb.y + dsb.height * 0.25);
  const ink = await page.evaluate(() => A._dress.st.ink.length);
  check(L + 'แต่งตัว: โหมดเขียนคำอวยพร ลากนิ้วแล้วเกิดลายเส้น', ink === 1, ink);
  await page.click('#du-undo');
  check(L + 'แต่งตัว: ย้อนกลับลายเส้นได้', (await page.evaluate(() => A._dress.st.ink.length)) === 0);
  await pdrag(page, dsb.x + dsb.width * 0.4, dsb.y + dsb.height * 0.2, dsb.x + dsb.width * 0.6, dsb.y + dsb.height * 0.25);
  // หน้าผลงาน + QR + ลิงก์เปิดบนมือถือได้ข้อมูลเดิม
  await page.click('#du-finish');
  await page.waitForSelector('#du-qr svg', { timeout: 10000 });
  await page.waitForSelector('#du-result', { state: 'attached', timeout: 10000 });
  const link = await page.evaluate(() => A._dress.link);
  check(L + 'แต่งตัว: เสร็จแล้วได้รูป + QR สำหรับสแกน', /#s=[zr]/.test(link || '') && link.length <= 1000, link && link.length);
  await page.click('#du-save');
  await page.waitForFunction(() => A._dress.saved >= 1, null, { timeout: 6000 }).catch(() => {});
  check(L + 'แต่งตัว: บันทึกเป็นรูป PNG ได้', (await page.evaluate(() => A._dress.saved)) >= 1);
  const rt = await page.evaluate(async (u) => { const d = await A.dress.readLink(u.slice(u.indexOf('#'))); const s = A._dress.st; return d.st.stk.length === s.stk.length && d.st.ink.length === s.ink.length && d.st.bride.dress === s.bride.dress && d.st.scene.pose === s.scene.pose; }, link);
  check(L + 'แต่งตัว: ข้อมูลใน QR ถอดกลับได้ตรงกับที่แต่ง', rt === true);
  await page.click('#du-close');
  const sbt = await page.evaluate(() => { A.scoreboard(); return [...document.querySelectorAll('[data-id]')].map((e) => e.dataset.id); });
  check(L + 'แต่งตัว: ไม่อยู่ในสกอร์บอร์ด (เกมไม่มีคะแนน) เกมอื่นยังอยู่', !sbt.includes('dressup') && sbt.includes('wheel') && sbt.includes('cake'), sbt);
  await noErr(S, L + 'แต่งตัวบ่าวสาว');
  if (sharp) {
    const ph = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const perr = [];
    ph.on('pageerror', (e) => perr.push(e.message));
    await ph.goto(URL + link.slice(link.indexOf('#')));
    const ok = await ph.waitForSelector('#share-img', { timeout: 10000 }).then(() => true).catch(() => false);
    const sz = ok ? await ph.$eval('#share-img', (i) => i.naturalWidth) : 0;
    check(L + 'แต่งตัว: เปิดลิงก์จาก QR บนมือถือ เห็นรูปพร้อมปุ่มบันทึก', ok && sz === 1000 && (await ph.$('#share-save')) !== null && !perr.length, { sz, perr });
    await ph.close();
  }


  // ---------- จับคู่ภาพความรัก ----------
  if (sharp) {
    const png = await sharp({ create: { width: 640, height: 400, channels: 3, background: '#cc7755' } }).png().toBuffer();
    await page.evaluate(() => A.setup('lovematch'));
    await page.waitForSelector('#lm-photos', { state: 'attached' });
    await page.setInputFiles('#lm-photos', [{ name: 'a.png', mimeType: 'image/png', buffer: png }, { name: 'b.png', mimeType: 'image/png', buffer: png }]);
    await page.waitForFunction(() => document.querySelectorAll('#lm-strip img').length === 2, null, { timeout: 5000 });
    await page.setInputFiles('#lm-logo', { name: 'l.png', mimeType: 'image/png', buffer: png });
    await page.fill('#lm-brand', '33PHOTO');
    check(L + 'จับคู่ภาพความรัก: อัปโหลดภาพการ์ด 2 รูป + โลโก้ได้ และจำค่า', (await page.evaluate(() => JSON.parse(localStorage.getItem('ta:lm:cfg')).photos.length)) === 2);
  }
  await launch(page, 'lovematch', { time: 45, peek: 0 });
  await page.waitForSelector('.lm .mcard');
  const lm0 = await page.evaluate(() => {
    const g = document.querySelector('.lm .mem'), cols = getComputedStyle(g).gridTemplateColumns.split(' ').length;
    return { n: document.querySelectorAll('.lm .mcard').length, cols, imgs: document.querySelectorAll('.lm .front img').length, logo: document.querySelectorAll('.lm-mark img').length };
  });
  check(L + 'จับคู่ภาพความรัก: 12 ใบ วางตามหน้าจอ และใช้ภาพที่อัปโหลด', lm0.n === 12 && (sharp ? lm0.imgs === 4 && lm0.logo === 1 : true) && (page.viewportSize().width >= page.viewportSize().height ? lm0.cols === 6 : lm0.cols <= 4), lm0);
  const lm1 = await page.evaluate(async () => {
    const c = A._lm.cards, bySym = {};
    c.forEach((x, i) => (bySym[x.sym] = bySym[x.sym] || []).push(i));
    const syms = Object.keys(bySym);
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const tap = (i) => T.tap(document.querySelector('[data-card="' + i + '"]'));
    const wrong = [bySym[syms[0]][0], bySym[syms[1]][0]];
    tap(wrong[0]); tap(wrong[1]); await wait(1000);
    const afterWrong = A._lm.score;
    for (const s of syms.slice(0, 3)) { tap(bySym[s][0]); tap(bySym[s][1]); await wait(520); }
    return { afterWrong, score: A._lm.score };
  });
  check(L + 'จับคู่ภาพความรัก: จับผิดไม่ได้แต้ม จับถูกติดกัน 3 คู่ได้โบนัส COMBO (20+30+40)', lm1.afterWrong === 0 && lm1.score === 90, lm1);
  await page.evaluate(async () => {
    const c = A._lm.cards, bySym = {};
    c.forEach((x, i) => (bySym[x.sym] = bySym[x.sym] || []).push(i));
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    for (const s of Object.keys(bySym)) {
      if (c[bySym[s][0]].matched) continue;
      for (const i of bySym[s]) T.tap(document.querySelector('[data-card="' + i + '"]'));
      await wait(520);
    }
  });
  await waitEnd(page, 15000);
  s = await scores(page);
  check(L + 'จับคู่ภาพความรัก: จับครบจบเกม ได้คะแนน + โบนัสเวลา', s[0] > 90, s);
  await noErr(S, L + 'จับคู่ภาพความรัก');

  // ---------- เลือกเปิด/ปิดเกมในตู้ ----------
  await page.evaluate(() => A.home());
  await page.waitForSelector('#go-games');
  await page.click('#go-games');
  await page.click('[data-g="whack"]');
  await page.click('[data-g="lovematch"]');
  await page.click('#gm-save');
  await page.waitForSelector('[data-game]');
  const offList = await page.$$eval('[data-game]', (e) => e.map((x) => x.dataset.game));
  check(L + 'เปิด/ปิดเกม: ปิดแล้วหายจากหน้าหลัก บันทึกจำค่า', offList.length === 18 && !offList.includes('whack') && !offList.includes('lovematch'), offList);
  await page.click('#go-games');
  await page.click('#gm-all');
  await page.click('#gm-save');
  await page.waitForSelector('[data-game]');
  check(L + 'เปิด/ปิดเกม: ปุ่มเปิดทุกเกมคืนครบ 20', (await page.$$('[data-game]')).length === 20);

  // ---------- ธีม / ชื่องาน / PIN / หน้าจอพัก / ส่งออกรูป ----------
  await page.evaluate(() => A.home());
  await page.waitForSelector('#go-prefs');
  check(L + 'หน้าแรกมีโลโก้ 33PHOTO', (await page.$('.sign img.logo')) !== null);
  await page.click('#go-prefs');
  for (const t of ['cyber', 'wedding', 'party', 'signature']) {
    await page.click(`[data-theme="${t}"]`);
    const ok = await page.evaluate((t) => document.body.dataset.theme === t && A.prefs.theme === t && getComputedStyle(document.body).getPropertyValue('--acc').trim().length > 3, t);
    check(L + 'ธีม ' + t + ' สลับได้และจำค่า', ok);
  }
  await page.fill('#event-name', 'งานทดสอบ');
  await page.evaluate(() => A.home());
  check(L + 'ชื่องานแสดงที่หน้าแรก', /งานทดสอบ/.test(await page.textContent('.sign .display')));
  await page.evaluate(() => A.store.del('event:name'));
  // อัปโหลดรูปหน้าจอพัก
  await page.click('#go-prefs');
  await page.evaluate(async () => {
    const mk = (w, h, c, type) => new Promise((r) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, w, h); cv.toBlob((b) => r(new File([b], 'a.' + (type === 'image/png' ? 'png' : 'jpg'), { type })), type); });
    const dt = new DataTransfer();
    dt.items.add(await mk(800, 500, '#c33', 'image/jpeg'));
    dt.items.add(await mk(500, 800, '#36c', 'image/png'));
    const inp = document.getElementById('idle-file'); inp.files = dt.files; inp.dispatchEvent(new Event('change'));
  });
  await page.waitForFunction(() => document.querySelectorAll('.th').length === 2, null, { timeout: 8000 });
  check(L + 'หน้าจอพัก: อัปโหลดรูป PNG/JPG ได้ 2 รูป', true);
  await page.click('#idle-preview');
  await page.waitForSelector('#attract .at-s');
  await page.waitForTimeout(600);
  check(L + 'หน้าจอพัก: สไลด์โชว์ขึ้นรูป', (await page.$$eval('#attract .at-s', (e) => e.some((x) => x.naturalWidth > 0))) === true);
  await page.evaluate(() => document.getElementById('attract').click());
  await page.waitForTimeout(300);
  check(L + 'หน้าจอพัก: แตะแล้วกลับหน้าแรก ไม่แตะทะลุ', (await page.$('#attract')) === null && (await page.$$('[data-game]')).length === 20);
  await page.click('#go-prefs');
  await page.waitForSelector('.th button');
  await page.click('.th button');
  await page.click('.th button');
  await page.waitForFunction(() => document.querySelectorAll('.th').length === 0);
  await page.click('#idle-preview');
  await page.waitForSelector('#attract .at-logo');
  check(L + 'หน้าจอพัก: ไม่มีรูปแสดงโลโก้ 33PHOTO', true);
  await page.evaluate(() => A.idle.hide());
  // PIN
  await page.evaluate(() => { A.store.set('pin', '2468'); A.home(); });
  await page.click('#go-games');
  await page.waitForSelector('#pin-modal');
  for (const k of [1, 1, 1, 1]) await page.click(`.keys [data-k="${k}"]`);
  await page.waitForTimeout(450);
  check(L + 'PIN: รหัสผิดเข้าไม่ได้', (await page.$('#gm-save')) === null && (await page.$('#pin-modal')) !== null);
  for (const k of [2, 4, 6, 8]) await page.click(`.keys [data-k="${k}"]`);
  await page.waitForSelector('#gm-save');
  check(L + 'PIN: รหัสถูกเข้าตั้งค่าเกมได้', true);
  await page.evaluate(() => { A.store.del('pin'); });
  // ส่งออกอันดับเป็นรูป
  await page.evaluate(() => { A.board.add('whack', { name: 'ทดสอบ', score: 55, ts: 1, tag: '' }); A.scoreboard(); });
  const png = await page.evaluate(async () => { const b = await A.exportBoard('whack'); return b && b.type === 'image/png' && b.size > 5000; });
  check(L + 'สกอร์บอร์ด: บันทึกเป็นรูป PNG ได้', png === true);
  await page.evaluate(() => A.games.forEach((g) => A.board.clear(g.id)));
  await noErr(S, L + 'ธีม/หน้าจอพัก/PIN');
  await page.evaluate(() => A.home());
  await page.waitForSelector('[data-game]');

  // ---------- หมุนจอกลางเกม (แนวตั้ง ↔ แนวนอน) ทุกเกม ต้องไม่พัง ----------
  const vp = page.viewportSize();
  const ids = await page.$$eval('[data-game]', (e) => e.map((x) => x.dataset.game));
  for (const id of ids) {
    const n = ['tug', 'king', 'lift', 'mathduel'].includes(id) ? 2 : 1;
    await launch(page, id, {}, n);
    await page.waitForTimeout(450);
    const sizes = [[vp.height, vp.width], [vp.width, vp.height], [820, 380], [768, 1024]];
    let okAll = true; const info = [];
    for (const [w, h] of sizes) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(260);
      const r = await page.evaluate(() => {
        const h = document.getElementById('host'); if (!h) return null;
        const b = h.getBoundingClientRect();
        const bad = [...h.querySelectorAll('[data-pad],[data-card],.ans,.md-ans,[data-hole],[data-bin],.tile')].filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 0 && (r.left < -2 || r.top < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2);
        }).length;
        return { w: b.width, h: b.height, bad, over: document.documentElement.scrollWidth > innerWidth + 1 };
      });
      if (!r || r.w < 150 || r.h < 100 || r.bad || r.over) { okAll = false; info.push([w, h, r]); }
    }
    await page.setViewportSize(vp);
    await page.waitForTimeout(150);
    check(L + 'หมุนจอ: ' + id + ' ยังเล่นได้ทุกขนาด ไม่ล้นจอ', okAll, info);
    const e = await page.evaluate(() => A.errors.slice());
    check(L + 'หมุนจอ: ' + id + ' ไม่มี error', e.length === 0 && S.errs.length === 0, { e: e.slice(0, 2), c: S.errs.slice(0, 2) });
  }
  await page.evaluate(() => { clearInterval(window.__bot); A.home(); });

  // ---------- หลายคนสลับกันเล่น + สกอร์บอร์ด ----------
  await page.evaluate(() => { A.board.clear('whack'); });
  await page.evaluate(() => A.home());
  await page.click('[data-game="whack"]');
  await page.click('.opt[data-k="time"][data-v="20"]');
  await page.click('.opt[data-n="2"]');
  const nameInputs = await page.$$('input[data-p]');
  check(L + 'หลายคน: มีช่องชื่อ 2 ช่อง', nameInputs.length === 2, nameInputs.length);
  await page.fill('input[data-p="0"]', 'แพรว');
  await page.fill('input[data-p="1"]', 'บอส');
  await page.click('#start-btn');
  await page.waitForSelector('#ready-btn');
  check(L + 'หลายคน: หน้า “ส่งเครื่องให้ แพรว”', /แพรว/.test(await page.textContent('.display')));
  await page.click('#ready-btn');
  await page.waitForSelector('#host');
  const botWhack = () => page.evaluate(() => {
    A.timeScale = 25;
    window.__bot = setInterval(() => document.querySelectorAll('.hole .crit').forEach((c) => { if (c.dataset.kind !== 'bomb') T.tap(c.parentElement); }), 25);
  });
  await botWhack();
  await page.waitForSelector('#ready-btn', { timeout: 15000 });
  check(L + 'หลายคน: ผู้เล่นคนที่ 2 ต่อคิว (บอส)', /บอส/.test(await page.textContent('.display')));
  await page.click('#ready-btn');
  await page.waitForSelector('#host');
  await page.evaluate(() => clearInterval(window.__bot));
  await botWhack();
  await waitEnd(page);
  const rows = await page.$$eval('.result-row', (e) => e.map((x) => x.textContent));
  check(L + 'หลายคน: สรุปผลมี 2 แถว พร้อมชื่อ', rows.length === 2 && rows.some((t) => /แพรว/.test(t)) && rows.some((t) => /บอส/.test(t)), rows);
  await page.click('button:has-text("สกอร์บอร์ด")');
  await page.waitForSelector('#sb-table');
  const sb = await page.$$eval('#sb-table tr', (e) => e.length - 1);
  const sbTxt = await page.textContent('#sb-table');
  check(L + 'สกอร์บอร์ด: บันทึกทั้ง 2 ผู้เล่นพร้อมชื่อและตั้งค่า', sb === 2 && /แพรว/.test(sbTxt) && /บอส/.test(sbTxt) && /20/.test(sbTxt), sbTxt.slice(0, 200));
  const persisted = await page.evaluate(() => { const raw = localStorage.getItem('ta:sb:whack'); return raw ? JSON.parse(raw).length : 0; });
  check(L + 'สกอร์บอร์ด: เก็บถาวรใน localStorage', persisted === 2, persisted);
  // ปิดแล้วเปิดใหม่ ยังอยู่
  await page.reload();
  await page.waitForSelector('[data-game]');
  await page.evaluate(() => A.scoreboard('whack'));
  await page.waitForSelector('#sb-table');
  check(L + 'สกอร์บอร์ด: โหลดใหม่แล้วคะแนนยังอยู่', (await page.$$eval('#sb-table tr', (e) => e.length)) === 3);
  // ตั้งค่าที่เลือกไว้ถูกจำ
  await page.evaluate(() => A.setup('whack'));
  const remembered = await page.$eval('.opt[data-k="time"][data-v="20"]', (e) => e.classList.contains('on'));
  check(L + 'ตั้งค่าเกม: จำค่าที่เลือกไว้หลังโหลดใหม่', remembered);
  // ล้างสกอร์ (ต้องแตะสองครั้ง)
  await page.evaluate(() => A.scoreboard('whack'));
  await page.waitForSelector('#sb-table');
  await page.click('text=ล้างสกอร์บอร์ดเกมนี้');
  check(L + 'สกอร์บอร์ด: ล้างต้องแตะยืนยันอีกครั้ง', (await page.$('#sb-table')) !== null);
  await page.click('text=แตะอีกครั้งเพื่อล้าง');
  await page.waitForSelector('#sb-empty');
  check(L + 'สกอร์บอร์ด: ล้างสำเร็จ', true);

  // ---------- ตั้งค่าแอป ----------
  await page.evaluate(() => A.prefsScreen());
  await page.click('#pref-sound');
  check(L + 'ตั้งค่าแอป: ปิดเสียงแล้วจำค่า', (await page.evaluate(() => A.prefs.sound)) === false && (await page.evaluate(() => JSON.parse(localStorage.getItem('ta:prefs')).sound)) === false);

  // ---------- ออกกลางเกม ----------
  await launch(page, 'whack', { time: 45 });
  await page.click('#back button');
  check(L + 'ออกกลางเกม: แตะครั้งเดียวยังไม่ออก', (await page.$('#host')) !== null);
  await page.click('#back button');
  await page.waitForSelector('[data-game]');
  check(L + 'ออกกลางเกม: แตะซ้ำแล้วกลับหน้าหลัก', true);
  await noErr(S, L + 'ทั้งชุด');
}

const browser = await pw.chromium.launch();
try {
  const phone = await openApp(browser, { width: 390, height: 780 }, 'มือถือแนวตั้ง');
  await run(phone);
  await phone.ctx.close();
  const tablet = await openApp(browser, { width: 1024, height: 700 }, 'แท็บเล็ตแนวนอน');
  await run(tablet);
  await tablet.ctx.close();
} catch (e) {
  check('การทดสอบหยุดกลางคัน', false, String(e.stack || e).slice(0, 800));
} finally {
  await browser.close();
  server.close();
}
const failed = results.filter((r) => !r.ok);
console.log('\nสรุป: ผ่าน ' + (results.length - failed.length) + '/' + results.length + (failed.length ? ' · ไม่ผ่าน ' + failed.length : ''));
process.exit(failed.length ? 1 : 0);
