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

})();
