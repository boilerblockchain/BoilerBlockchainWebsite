/* Everything drawn out of blocks: the logo, numbers and train on the home page and the picture at the top of every other page. */
(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL = ['#E0E7FF', '#8B5CF6', '#5B21B6', '#2A1B52'];
const rnd = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return x - Math.floor(x); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const out = t => 1 - Math.pow(1 - t, 4);

/* The cursor pushes blocks out of the way */
function pointer(el, canvas) {
  const p = { x: -9e3, y: -9e3, a: 0, to: 0 };
  if (calm) return p;
  el.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = canvas.getBoundingClientRect();
    p.x = e.clientX - r.left; p.y = e.clientY - r.top; p.to = 1;
  }, { passive: true });
  el.addEventListener('pointerleave', () => { p.to = 0; });
  return p;
}

/* ---------- Home page: logo and photo chain ---------- */
const later = (el, fn, margin = '0px 0px -12% 0px') => { const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); fn(); } }, { rootMargin: margin }); o.observe(el); };
const size = (cv, g) => { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); return [w, h]; };
const run = (el, frame) => { let seen = false; new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }).observe(el); const loop = n => { if (seen && !document.hidden) frame(n); requestAnimationFrame(loop); }; requestAnimationFrame(loop); };

const stage = document.getElementById('stage');
if (stage) {
  const cv = stage.querySelector('canvas'), g = cv.getContext('2d'), hero = stage.querySelector('.hero-t');
  const items = [...stage.querySelectorAll('.desk > *')].map(el => ({ el, dx: 0, dy: 0 })), mouse = pointer(stage, cv);
  let W = 0, H = 0, B = [], t0 = null, last = 0;

  function cubes() {
    const small = W < 821, S = small ? Math.min(W * .4, H * .23) : Math.min(W * .24, H * .37);
    const w = S / 4.09, U = w / .866, dx = w * 1.035, cw = Math.max(small ? 2.4 : 3, S / 74);
    const X0 = (W - S) / 2, Y0 = hero.offsetTop - U * 3.555 - (small ? 16 : 22);
    const P = [[S / 2 - dx, 0], [S / 2 + dx, 0], [S / 2, U * 1.555]], o = [];
    for (let y = cw / 2, j = 0; y < U * 3.6; y += cw, j++) for (let x = cw / 2, i = 0; x < S; x += cw, i++) for (const [cx, ty] of P) {
      const a = (x - cx) / w, b = (y - ty) / U, p = b + a / 2, q = b - a / 2; let f = -1, u, v;
      if (p >= 0 && p <= 1 && q >= 0 && q <= 1) { f = 0; u = p; v = q; }
      else if (a >= -1 && a <= 0 && b - 1 - a / 2 >= 0 && b - 1 - a / 2 <= 1) { f = 1; u = a + 1; v = b - 1 - a / 2; }
      else if (a > 0 && a <= 1 && b - 1 + a / 2 >= 0 && b - 1 + a / 2 <= 1) { f = 2; u = a; v = b - 1 + a / 2; }
      if (f < 0) continue;
      const cu = cw / w, k = cw / U * .8;
      const e = f == 0 ? Math.min(u, 1 - u, v, 1 - v) < .034 : f == 1 ? u < cu || u > 1 - cu || v > 1 - k : u > 1 - cu || v > 1 - k;
      const l = e ? .86 : .14 + .72 * clamp([.8, .5, .3][f] - (f ? v * .2 : 0) + (rnd(i, j) - .5) * .12, .08, .98);
      o.push({ x: X0 + x, y: Y0 + y, z: cw * l, c: e ? 0 : f, tw: e ? 0 : .17 });
      break;
    }
    return o;
  }
  function draw(time, intro) {
    g.clearRect(0, 0, W, H); mouse.a += (mouse.to - mouse.a) * .16;
    /* the chain that links the photos. It follows them when they are dragged. */
    const P = items.filter(o => o.el.offsetWidth), sag = W < 821 ? 10 : 34;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1], ax = a.x + a.dx, ay = a.y + a.dy, bx = b.x + b.dx, by = b.y + b.dy, n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 13));
      if (W < 821 && Math.abs(by - ay) > H * .3) continue; /* on a phone this link would cross the text */
      for (let q = 0; q <= n; q++) { const t = q / n, z = q % 2 ? 4 : 7; g.globalAlpha = intro * (q % 2 ? .55 : .9); g.fillStyle = COL[q % 2 ? 1 : 2]; g.fillRect(ax + (bx - ax) * t - z / 2, ay + (by - ay) * t + Math.sin(Math.PI * t) * sag + (calm ? 0 : Math.sin(time * 1.3 + i + t * 5) * 3) - z / 2, z, z); }
    }
    g.globalAlpha = 1;
    const R = Math.min(130, W * .12), beat = Math.floor(time * 1.4);
    for (let c = 2; c >= 0; c--) { g.fillStyle = COL[c]; B.forEach((b, i) => {
      if (b.c != c) return; let { x, y, z } = b;
      if (b.tw) z *= 1 + b.tw * Math.sin(time * .9 + (x + y * .6) / W * 7) + b.tw * (rnd(i, beat) - .5);
      if (intro < 1) { const e = out(clamp(intro * 1.5 - rnd(i, 2) * .5)); x = rnd(i, 6) * W * (1 - e) + x * e; y = rnd(i, 7) * H * (1 - e) + y * e; }
      if (mouse.a > .02) { const dx = x - mouse.x, dy = y - mouse.y, m = Math.hypot(dx, dy); if (m < R && m > 0) { const s = (1 - m / R) ** 2 * 46 * mouse.a / m; x += dx * s; y += dy * s; } }
      g.fillRect(x - z / 2, y - z / 2, z, z);
    }); }
  }
  const paint = () => draw(performance.now() / 1000, calm || t0 === null ? 1 : clamp((performance.now() - t0) / 1300));
  function setup() {
    if (!stage.clientWidth) return;
    document.documentElement.style.setProperty('--hh', document.querySelector('header').offsetHeight + 'px');
    [W, H] = size(cv, g); B = cubes();
    for (const i of items) { i.x = i.el.offsetLeft + i.el.offsetWidth / 2; i.y = i.el.offsetTop + i.el.offsetHeight / 2; i.dx = i.dy = 0; i.el.style.transform = ''; }
    if (t0 === null) t0 = performance.now(); paint();
  }
  /* Grab a photo and move it */
  let top = 5;
  for (const o of items) o.el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button) return;
    e.preventDefault(); o.el.setPointerCapture(e.pointerId); o.el.classList.add('held'); o.el.style.zIndex = ++top;
    const x = e.clientX - o.dx, y = e.clientY - o.dy, mv = m => { o.dx = m.clientX - x; o.dy = m.clientY - y; o.el.style.transform = `translate(${o.dx}px,${o.dy}px)`; paint(); };
    o.el.addEventListener('pointermove', mv);
    o.el.addEventListener('lostpointercapture', () => { o.el.classList.remove('held'); o.el.removeEventListener('pointermove', mv); }, { once: true });
  });
  new ResizeObserver(setup).observe(stage);
  document.fonts.load('500 40px Inter').then(setup, () => {});
  if (!calm) run(stage, n => { if (W && (n - t0 < 1400 || mouse.a > .02 || mouse.to || n - last > 45)) { last = n; paint(); } });
}

/* ---------- Home page: the four numbers, set in the headline font and sampled into blocks ---------- */
const facts = document.querySelector('.facts');
if (facts) {
  const all = [...facts.querySelectorAll('dd')].map(dd => {
    const text = dd.textContent.trim(), cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    dd.innerHTML = '<span class="sr"></span>'; dd.firstChild.textContent = text; dd.append(cv);
    return { text, cv, g: cv.getContext('2d'), mouse: pointer(dd, cv) };
  });
  let t0 = null, last = 0;
  const FS = 30, font = k => { k.font = '600 ' + FS + 'px Inter, Helvetica, Arial, sans-serif'; if ('letterSpacing' in k) k.letterSpacing = '-.6px'; };
  function setup() {
    if (!facts.clientWidth) return;
    for (const o of all) {
      const c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }); font(k);
      o.cols = Math.ceil(k.measureText(o.text).width) + 1; c.width = o.cols; c.height = 30; font(k); k.fillStyle = '#fff'; k.fillText(o.text, 0, 25);
      const px = k.getImageData(0, 0, o.cols, 30).data; o.cells = [];
      for (let y = 0; y < 30; y++) for (let x = 0; x < o.cols; x++) if (px[(y * o.cols + x) * 4 + 3] > 120) { const d = (y - 3) / 23 + (rnd(x, y) - .5) * .4; o.cells.push({ x, y, c: d < .5 ? 0 : d < .95 ? 1 : 2 }); }
    }
    const two = innerWidth < 821, w = facts.clientWidth - parseFloat(getComputedStyle(facts).paddingLeft) * 2;
    const cols = two ? Math.max(all[0].cols, all[1].cols) + Math.max(all[2].cols, all[3].cols) : all.reduce((s, o) => s + o.cols, 0);
    const q = Math.min(4.2, (w - (two ? 24 : 150)) / cols);
    for (const o of all) { o.q = q; o.cv.style.width = o.cols * q + 'px'; o.cv.style.height = 30 * q + 'px'; size(o.cv, o.g); }
    paint(performance.now());
  }
  function paint(n) {
    all.forEach((o, i) => {
      const { g, q, mouse } = o, T = calm ? 1 : t0 === null ? 0 : clamp((n - t0 - i * 90) / 800); g.clearRect(0, 0, o.cols * q, 30 * q); mouse.a += (mouse.to - mouse.a) * .16;
      for (const b of o.cells) {
        const e = calm ? 1 : out(clamp(T * 1.6 - b.x / o.cols * .45 - rnd(b.x, b.y) * .15)); if (e <= 0) continue;
        let x = (b.x + .5) * q, y = (b.y + .5) * q - (1 - e) * 26 * q * rnd(b.y, b.x); const z = q * (.84 + (calm ? 0 : .06 * Math.sin(n / 900 + (b.x + b.y) * .3)));
        if (mouse.a > .02) { const dx = x - mouse.x, dy = y - mouse.y, m = Math.hypot(dx, dy); if (m < 60 && m) { const f = (1 - m / 60) ** 2 * 22 * mouse.a / m; x += dx * f; y += dy * f; } }
        g.globalAlpha = e; g.fillStyle = COL[b.c]; g.fillRect(x - z / 2, y - z / 2, z, z);
      }
      g.globalAlpha = 1;
    });
  }
  new ResizeObserver(setup).observe(facts);
  document.fonts.load('600 30px Inter').then(setup, () => {});
  if (!calm) { later(facts, () => { t0 = performance.now() + 250; }, '0px'); run(facts, n => { if (all[0].q && (n - t0 < 1500 || all.some(o => o.mouse.a > .02 || o.mouse.to) || n - last > 60)) { last = n; paint(n); } }); }
}

/* ---------- Home page: the train. It pulls in once, then stays put. ---------- */
const yard = document.querySelector('.train');
if (yard) {
  const cv = yard.querySelector('canvas'), g = cv.getContext('2d'), eng = yard.querySelector('.eng'), cars = [...yard.querySelectorAll('.wagon')];
  const wheels = [[20, 53, 5], [31, 53, 5], [45, 49, 9], [63, 49, 9], [81, 50, 8]], body = [];
  const part = (x, y) => {
    if (x >= 0 && x < 11 && y >= 46 && y < 57 && x >= 57 - y - 1) return (x + y) % 3 ? 1 : 0;             /* pilot */
    if (x >= 4 && x < 9 && y >= 24 && y < 31) return 0;                                                     /* lamp */
    if (y >= 5 && y < 8 && x >= 13 && x < 27) return 0;                                                     /* chimney lip */
    if (y >= 8 && y < 22 && x >= 16 && x < 24) return x < 18 ? 0 : 2;
    if ((x - 38) ** 2 / 20 + (y - 21) ** 2 / 34 < 1 && y < 22) return y < 17 ? 0 : 1;                       /* domes */
    if ((x - 53) ** 2 / 14 + (y - 21) ** 2 / 20 < 1 && y < 22) return y < 18 ? 0 : 1;
    if (y >= 4 && y < 8 && x >= 62 && x < 94) return 0;                                                     /* cab roof */
    if (x >= 66 && x < 91 && y >= 8 && y < 44) { if (x >= 71 && x < 86 && y >= 13 && y < 26) return x == 71 || x == 85 || y == 13 || y == 25 ? 0 : -1; return x < 68 ? 0 : 2; }
    if (x >= 9 && x < 66 && y >= 22 && y < 41) { if (x < 12 || x == 30 || x == 48 || y == 22) return 0; const d = (y - 22) / 19 + (rnd(x, y) - .5) * .35; return d < .22 ? 0 : d < .62 ? 1 : 2; } /* boiler */
    if (x >= 11 && x < 91 && y >= 41 && y < 45) return y == 41 ? 0 : 2;                                      /* frame */
    return -1;
  };
  for (let y = 0; y < 58; y++) for (let x = 0; x < 94; x++) { if (wheels.some(([a, b, r]) => Math.hypot(x - a, y - b) <= r)) continue; const c = part(x, y); if (c >= 0) body.push([x, y, c]); }
  let W = 0, H = 0, t0 = null, last = 0;

  const wheel = (cx, cy, R, rot, n = 5) => {
    const s = R / (n + .5);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
      const r = Math.hypot(x, y); if (r > n + .5) continue;
      const a = Math.atan2(y, x) - rot, on = r > n - .9 || r < 1.2 || Math.min(Math.abs(r * Math.sin(a)), Math.abs(r * Math.cos(a))) < .75;
      g.fillStyle = COL[on ? 0 : 2]; const z = s * (on ? .86 : .45); g.fillRect(cx + x * s - z / 2, cy + y * s - z / 2, z, z);
    }
  };
  function paint(n) {
    if (!eng.offsetWidth) return; /* another page is showing */
    const T = calm ? 1 : t0 === null ? 0 : clamp((n - t0) / 1300), off = (1 - out(T)) * W, time = calm ? 3 : n / 1000;
    g.clearRect(0, 0, W, H);
    const small = W < 821, Rw = small ? 13 : 19, rows = [...new Set(cars.map(c => c.offsetTop + c.offsetHeight))], alone = cars[0].offsetTop >= eng.offsetTop + eng.offsetHeight;
    const q = eng.offsetWidth / 94, ground = alone ? eng.offsetTop + eng.offsetHeight : rows[0] + Rw * 1.25, ex = eng.offsetLeft + off, ey = ground - 58 * q;
    for (const y of [...(alone ? [ground] : []), ...rows.map(r => r + Rw * 1.25)]) { g.fillStyle = COL[2]; g.fillRect(0, y, W, 3); g.fillStyle = COL[3]; for (let x = 0; x < W; x += 24) g.fillRect(x, y + 6, 11, 4); }
    /* smoke: soft puffs of blocks that swell and fade */
    for (let i = 0; i < 9; i++) {
      const h = (time * .13 + i / 9) % 1, r = q * (3 + h * 11), px = ex + 20 * q + h * q * 26 + Math.sin(i * 2.4 + h * 4) * q * 2.5, py = ey + 3 * q - h * q * 40, s = q * 1.9;
      g.globalAlpha = Math.min(1, h * 8) * (1 - h) ** 1.3 * .75;
      for (let y = -r; y <= r; y += s) for (let x = -r; x <= r; x += s) { const m = Math.hypot(x, y) / r; if (m > 1 || rnd(Math.round(x / s) + i * 9, Math.round(y / s)) < m * .75) continue; g.fillStyle = COL[y < -r * .2 ? 1 : 2]; g.fillRect(px + x - s * .42, py + y - s * .42, s * .84, s * .84); }
    }
    g.globalAlpha = 1;
    for (const [x, y, c] of body) { g.fillStyle = COL[c]; g.fillRect(ex + x * q, ey + y * q, q * .86, q * .86); }
    for (const [x, y, r] of wheels) wheel(ex + (x + .5) * q, ey + (y + .5) * q, (r + .5) * q, off / (r * q), r);
    cars.forEach((c, i) => {
      const l = c.offsetLeft + off, w = c.offsetWidth, y = c.offsetTop + c.offsetHeight, prev = i ? cars[i - 1] : alone ? null : eng;
      if (prev && prev.offsetLeft < c.offsetLeft) { const a = prev.offsetLeft + prev.offsetWidth + off - 4; g.fillStyle = COL[0]; for (let x = a; x < l; x += 7) g.fillRect(x, y - 16, 5, 5); }
      for (const k of small ? [24, w - 24] : [30, 72, w - 72, w - 30]) wheel(l + k, y + Rw * .25, Rw, off / Rw);
      c.style.transform = off > .5 ? `translate3d(${off}px,0,0)` : '';
    });
  }
  const setup = () => { if (!yard.clientWidth) return; [W, H] = size(cv, g); paint(performance.now()); };
  new ResizeObserver(setup).observe(yard);
  if (!calm) { later(yard, () => { t0 = performance.now(); }, '0px 0px -8% 0px'); run(yard, n => { if (W && (n - t0 < 1400 || n - last > 45)) { last = n; paint(n); } }); }
}

})();
