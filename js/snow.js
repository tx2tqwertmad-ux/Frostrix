/* Снег: фоновый снегопад, снежные шапки на всех кнопках и осыпание с физикой */
(() => {
  const sky = document.getElementById('snow');
  if (!sky) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SEL = '.btn, .theme-toggle';
  const STEP = 2;              // ширина колонки снега, px
  const PAD = 8, TOP = 22, BOT = 14; // поля холста вокруг кнопки
  const G = 900;               // ускорение свободного падения, px/s²
  const MAX_BITS = 450;
  const rand = (a, z) => a + Math.random() * (z - a);
  const clamp = (v, a, z) => Math.max(a, Math.min(z, v));
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

  const fx = canvas(0, 0);
  fx.setAttribute('aria-hidden', 'true');
  fx.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:90';
  document.body.appendChild(fx);
  sky.style.zIndex = 89; sky.style.opacity = 1;
  const b = sky.getContext('2d'), f = fx.getContext('2d');

  /* ---- спрайты ---- */
  function softDot(r, core) {
    const c = canvas(r * 2, r * 2), x = c.getContext('2d'), g = x.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(core, 'rgba(236,246,255,.92)');
    g.addColorStop(1, 'rgba(160,200,238,0)');
    x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2);
    return c;
  }
  // комок снега: неровный, из нескольких шариков, с голубой тенью снизу
  function clumpSprite() {
    const c = canvas(48, 48), x = c.getContext('2d');
    for (let i = 0; i < 11; i++) {
      const a = rand(0, 6.3), d = rand(0, 11), r = rand(6, 11), cx = 24 + Math.cos(a) * d, cy = 24 + Math.sin(a) * d * .75;
      const g = x.createRadialGradient(cx - r * .3, cy - r * .4, 0, cx, cy, r);
      g.addColorStop(0, '#fff'); g.addColorStop(.7, '#eef6ff'); g.addColorStop(1, 'rgba(176,208,240,.55)');
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 6.3); x.fill();
    }
    return c;
  }
  const DOT = softDot(16, .6), BOKEH = softDot(32, .3);
  const CLUMPS = [clumpSprite(), clumpSprite(), clumpSprite()];

  /* ---- ветер: медленные порывы, общие для всего снега ---- */
  let t = 0;
  const wind = y => 14 * Math.sin(t * .23) + 9 * Math.sin(t * .61 + 1.7) + 6 * Math.sin(t * 1.3 + y * .006);

  /* ---- фоновые снежинки (три слоя глубины) ---- */
  const LAYERS = [
    { n: 70, r: [.7, 1.4], vt: [18, 30], wind: .35, a: .55, img: DOT },
    { n: 32, r: [1.6, 2.8], vt: [32, 55], wind: .7, a: .75, img: DOT, land: true },
    { n: 8, r: [4.5, 8], vt: [60, 90], wind: 1.1, a: .3, img: BOKEH }
  ];
  let W = 0, H = 0, D = 1, flakes = [];
  const newFlake = (l, y) => ({ l, x: rand(-30, W + 30), y, r: rand(...l.r), vt: rand(...l.vt),
    vx: 0, vy: rand(...l.vt), p: rand(0, 6.3), fq: rand(.8, 2.2), amp: rand(5, 22) });

  /* ---- кнопки и их снег ---- */
  const caps = new Map(); // кнопка -> состояние
  let list = [], needScan = true;

  // плавный шум, свой для каждой кнопки
  function noise(seed, x) {
    const h = i => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
    const i = Math.floor(x), k = x - i, e = k * k * (3 - 2 * k);
    return h(i) * (1 - e) + h(i + 1) * e;
  }
  // верхняя граница кнопки в точке x с учётом скруглённых углов
  function edgeY(s, x) {
    const r = s.r, d = x < r ? r - x : x > s.w - r ? x - (s.w - r) : 0;
    return d ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
  }

  function build(el) {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (w < 24 || h < 18) return null;
    const cs = getComputedStyle(el);
    const r = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, h / 2, w / 2);
    const old = caps.get(el);
    if (old && old.w === w && old.h === h && old.r === r && old.d === D) return old;

    const c = old ? old.c : canvas(0, 0);
    c.className = 'snowcap'; c.setAttribute('aria-hidden', 'true');
    c.width = Math.round((w + PAD * 2) * D); c.height = Math.round((TOP + BOT + r) * D);
    c.style.width = w + PAD * 2 + 'px'; c.style.height = TOP + BOT + r + 'px';
    c.style.left = -PAD - el.clientLeft + 'px'; c.style.top = -TOP - el.clientTop + 'px';

    const seed = old ? old.seed : Math.random() * 100;
    // снег держится только там, где склон скругления положе ~55°
    const from = r * .18, to = w - from, n = Math.floor((to - from) / STEP) + 1;
    const s = { el, c, ctx: c.getContext('2d'), w, h, r, d: D, seed, from, n,
      max: clamp(h * .22, 6, 11.5),
      lipMax: clamp(h * .11, 2.5, 5.5), // не доезжает до текста
      snow: new Float32Array(n), want: new Float32Array(n), dirty: true, spill: 0, kick: 0, rect: null, x: 0, y: 0 };
    for (let i = 0; i < n; i++) {
      const x = from + i * STEP;
      // округлые торцы сугроба и неровный рельеф сверху
      const end = Math.min(1, Math.min(x - from, to - x) / (r * .8 + 7));
      const round = Math.sqrt(Math.max(0, end * (2 - end)));
      s.want[i] = s.max * round * (.68 + .42 * noise(seed, x / 34) + .14 * noise(seed + 9, x / 11));
      s.snow[i] = s.want[i] * .9;
    }
    el.style.setProperty('--ice-x', -Math.round(noise(seed, 3) * 420) + 'px');
    el.style.setProperty('--ice-y', -Math.round(noise(seed, 7) * 210) + 'px');
    caps.set(el, s);
    return s;
  }

  function scan() {
    needScan = false;
    for (const [el] of caps) if (!el.isConnected) caps.delete(el);
    list = [];
    document.querySelectorAll(SEL).forEach(el => {
      const s = build(el);
      if (!s) return;
      if (s.c.parentNode !== el) { el.appendChild(s.c); s.dirty = true; } // текст кнопки могли переписать
      if (!el.dataset.snow) {
        el.dataset.snow = '1';
        el.addEventListener('pointerdown', () => { const q = caps.get(el); if (q) q.kick = 1; });
      }
      list.push(s);
    });
  }

  function locate() {
    const modal = document.querySelector('#modal-root .overlay, #modal-root2 .overlay');
    for (const s of list) {
      const r = s.el.getBoundingClientRect();
      const seen = r.width > 0 && r.bottom > -20 && r.top < H + 20 && (!modal || s.el.closest('#modal-root, #modal-root2'));
      s.rect = seen ? r : null;
      s.x = r.left; s.y = r.top;
    }
  }

  /* ---- осыпающийся снег ---- */
  let bits = [];
  // clump: тяжёлый комок, иначе лёгкая снежная пыль
  function emit(x, y, vx, vy, clump, size) {
    if (bits.length >= MAX_BITS || calm) return;
    const r = size || (clump ? rand(2.4, 4.6) : rand(.6, 1.6));
    bits.push({ x, y, vx, vy, r, clump,
      vt: clump ? 300 + r * 75 : 40 + r * 55,
      rot: rand(0, 6.3), spin: rand(-6, 6), p: rand(0, 6.3), age: 0,
      brk: clump && r > 3 ? rand(.18, .6) : 9,
      img: clump ? CLUMPS[Math.random() * 3 | 0] : DOT, life: clump ? 3 : rand(.9, 2.2) });
  }
  function powder(x, y, n, spread, vx = 0) {
    for (let i = 0; i < n; i++) emit(x + rand(-3, 3), y + rand(-2, 2), vx + rand(-spread, spread), rand(-spread, spread * .4), false);
  }

  // снять часть снега из колонки и превратить в падающие частицы
  function take(s, i, amount, vx, vy) {
    amount = Math.min(amount, s.snow[i]);
    if (amount <= 0) return;
    s.snow[i] -= amount; s.dirty = true; s.spill += amount;
    const x = s.x + s.from + i * STEP, y = s.y + edgeY(s, s.from + i * STEP) - s.snow[i] * .7;
    if (s.spill > 7) { s.spill -= 7; emit(x, y, vx + rand(-28, 28), vy + rand(-40, 10), true); powder(x, y, 3, 40, vx * .5); }
    else if (Math.random() < .22) powder(x, y, 1, 30, vx * .5);
  }

  function deposit(s, x, amount) {
    const c = Math.round((x - s.from) / STEP);
    for (let k = -3; k <= 3; k++) {
      const i = c + k;
      if (i < 0 || i >= s.n) continue;
      s.snow[i] = Math.min(s.want[i] * 1.18, s.snow[i] + amount * (1 - Math.abs(k) / 4));
    }
    s.dirty = true;
  }

  // осыпание склонов: крутой перепад снега сползает в соседнюю колонку
  function settle(s) {
    const a = s.snow, talus = STEP * 1.05;
    for (let i = 0; i < s.n - 1; i++) {
      const diff = a[i] - a[i + 1];
      if (Math.abs(diff) <= talus) continue;
      const move = (Math.abs(diff) - talus) * .22 * Math.sign(diff);
      a[i] -= move; a[i + 1] += move; s.dirty = true;
    }
  }

  /* ---- курсор смахивает снег, унося его по направлению движения ---- */
  let ptr = null;
  addEventListener('pointermove', e => {
    const now = performance.now();
    const dt = ptr ? Math.max(8, now - ptr.t) : 16;
    const vx = ptr ? clamp((e.clientX - ptr.x) * 1000 / dt, -500, 500) : 0;
    ptr = { x: e.clientX, y: e.clientY, vx, t: now };
  }, { passive: true });
  const forget = () => { ptr = null; };
  addEventListener('pointercancel', forget, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') forget(); }, { passive: true });
  addEventListener('mouseout', e => { if (!e.relatedTarget) forget(); });

  function brush(s, now, dt) {
    if (!ptr || now - ptr.t > 90 || !s.rect) return; // неподвижный курсор снег не трогает
    const px = ptr.x - s.x, py = ptr.y - s.y;
    if (px < -12 || px > s.w + 12 || py < -s.max - 8 || py > s.h * .6) return;
    const speed = Math.min(1, Math.abs(ptr.vx) / 260 + .35);
    for (let i = 0; i < s.n; i++) {
      const dist = Math.abs(s.from + i * STEP - px);
      if (dist < 13 && s.snow[i] > .3) take(s, i, dt * 55 * speed * (1 - dist / 15), ptr.vx * .28, -20);
    }
  }

  // сорвать кусок: k колонок вокруг c
  function slide(s, c, k, part) {
    for (let i = c - k; i <= c + k; i++) if (i >= 0 && i < s.n) take(s, i, s.snow[i] * part * (1 - Math.abs(i - c) / (k + 1)), rand(-10, 10), 10);
  }

  let nextSlide = 3;
  function stepSnow(dt, now) {
    if (t > nextSlide) { // изредка комочек сам срывается с краю
      nextSlide = t + rand(3.5, 7);
      const vis = list.filter(s => s.rect);
      const s = vis[Math.random() * vis.length | 0];
      if (s && !calm) slide(s, Math.round((Math.random() < .5 ? rand(.08, .25) : rand(.75, .92)) * (s.n - 1)), 5, .7);
    }
    for (const s of list) {
      brush(s, now, dt);
      if (s.kick) { // нажатие встряхивает кнопку
        s.kick = 0;
        slide(s, Math.round(rand(.2, .4) * s.n), 8, .65);
        slide(s, Math.round(rand(.6, .8) * s.n), 8, .65);
      }
      // медленно намерзает обратно
      for (let i = 0; i < s.n; i++) {
        const miss = s.want[i] - s.snow[i];
        if (miss > .02) { s.snow[i] += Math.min(miss, dt * .34); s.dirty = true; }
      }
      settle(s);
    }
  }

  function draw(s) {
    s.dirty = false;
    const c = s.ctx, n = s.n;
    c.setTransform(s.d, 0, 0, s.d, 0, 0);
    c.clearRect(0, 0, s.c.width, s.c.height);
    c.translate(PAD, TOP);
    const top = [], low = [];
    for (let i = 0; i < n; i++) {
      const x = s.from + i * STEP, a = s.snow;
      const h = (a[Math.max(0, i - 2)] + 2 * a[Math.max(0, i - 1)] + 3 * a[i] + 2 * a[Math.min(n - 1, i + 1)] + a[Math.min(n - 1, i + 2)]) / 9;
      const cover = Math.min(1, h / (s.max * .55));
      // нижний край свисает неровными «языками» и повторяет скругление рамки
      const drop = Math.pow(noise(s.seed + 4, x / 13), 2.4);
      const lip = cover * (1 + s.lipMax * drop);
      const y = edgeY(s, x);
      top.push([x, y - h]); low.push([x, y + Math.min(lip, s.lipMax + 1)]);
    }
    const line = (pts, start) => {
      if (start) c.moveTo(...pts[0]); else c.lineTo(...pts[0]);
      for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      c.lineTo(...pts[pts.length - 1]);
    };
    const back = low.slice().reverse();
    const shape = () => { c.beginPath(); line(top, true); line(back); c.closePath(); };
    const g = c.createLinearGradient(0, -s.max, 0, s.lipMax + s.r * .4);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#f7fbff'); g.addColorStop(.8, '#e3f0fd'); g.addColorStop(1, '#c4dcf6');
    c.save();
    c.shadowColor = 'rgba(8,45,88,.4)'; c.shadowBlur = 4 * s.d; c.shadowOffsetY = 2 * s.d;
    c.fillStyle = g; shape(); c.fill();
    c.restore();
    // внутри формы: голубая тень у нижней кромки, объёмные бугорки и искры
    c.save(); shape(); c.clip();
    c.strokeStyle = 'rgba(128,174,226,.5)'; c.lineWidth = 2.4; c.beginPath(); line(low, true); c.stroke();
    for (let x = s.from + 6, k = 0; x < s.w - s.from; x += 9, k++) {
      const i = clamp(Math.round((x - s.from) / STEP), 0, n - 1), r = 3 + 4 * noise(s.seed + 2, k);
      const y = top[i][1] + r * .9, lump = c.createRadialGradient(x, y - r * .45, 0, x, y, r);
      lump.addColorStop(0, 'rgba(255,255,255,.95)'); lump.addColorStop(.6, 'rgba(255,255,255,.5)'); lump.addColorStop(1, 'rgba(190,216,246,0)');
      c.fillStyle = lump; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let k = 0; k < s.w / 7; k++) {
      const i = noise(s.seed + 5, k * 1.7) * (n - 1) | 0, y = top[i][1] + 1.5 + noise(s.seed + 6, k * 2.3) * s.snow[i] * .8;
      c.fillStyle = k % 3 ? 'rgba(150,196,240,.55)' : '#fff';
      c.fillRect(top[i][0], y, 1, 1);
    }
    c.restore();
    c.strokeStyle = 'rgba(132,178,222,.55)'; c.lineWidth = .7; shape(); c.stroke();
  }

  /* ---- физика частиц ---- */
  function stepFlakes(dt) {
    for (const q of flakes) {
      const py = q.y;
      q.vy += (q.vt - q.vy) * Math.min(1, dt * 3);
      q.vx += (wind(q.y) * q.l.wind - q.vx) * Math.min(1, dt * 1.5);
      // порхание: снежинка качается из стороны в сторону и притормаживает на крайних точках
      const sway = Math.sin(t * q.fq + q.p);
      q.x += (q.vx + sway * q.amp) * dt;
      q.y += q.vy * (.85 + .25 * sway * sway) * dt;
      let gone = q.y > H + 10 || q.x < -40 || q.x > W + 40;
      if (!gone && q.l.land) for (const s of list) {
        if (!s.rect) continue;
        const x = q.x - s.x;
        if (x < s.from || x > s.w - s.from) continue;
        const i = Math.round((x - s.from) / STEP), y = s.y + edgeY(s, x) - (s.snow[i] || 0);
        if (py < y && q.y >= y) { deposit(s, x, q.r * .28); gone = true; break; }
      }
      if (gone) Object.assign(q, newFlake(q.l, -10));
    }
  }
  function stepBits(dt) {
    const count = bits.length;
    for (let i = 0; i < count; i++) {
      const q = bits[i], py = q.y;
      q.age += dt; q.life -= dt;
      // квадратичное сопротивление воздуха: у пыли малая предельная скорость, у комков большая
      const v = Math.hypot(q.vx - wind(q.y), q.vy), k = Math.min(1, G * v / (q.vt * q.vt) * dt);
      q.vx -= (q.vx - wind(q.y)) * k;
      q.vy += G * dt - q.vy * k;
      if (!q.clump) q.vx += Math.sin(q.age * 7 + q.p) * 60 * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.spin * dt;
      if (q.clump && q.age > q.brk) { // комок разваливается в воздухе
        q.brk = 9; q.r *= .72;
        powder(q.x, q.y, 6, 55, q.vx);
        emit(q.x, q.y, q.vx + rand(-45, 45), q.vy * .7, true, q.r * .6);
      }
      // удар о кнопку ниже: комок рассыпается и оставляет снег
      if (q.clump && q.age > .12) for (const s of list) {
        if (!s.rect) continue;
        const x = q.x - s.x;
        if (x < s.from || x > s.w - s.from) continue;
        const y = s.y + edgeY(s, x) - (s.snow[Math.round((x - s.from) / STEP)] || 0);
        if (py < y && q.y >= y) { deposit(s, x, q.r * .7); powder(q.x, y, 5, 70); q.life = 0; break; }
      }
    }
    bits = bits.filter(q => q.life > 0 && q.y < H + 12);
  }

  function render() {
    b.clearRect(0, 0, W, H); f.clearRect(0, 0, W, H);
    for (const q of flakes) {
      b.globalAlpha = q.l.a;
      b.drawImage(q.l.img, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2);
    }
    for (const q of bits) {
      f.globalAlpha = Math.min(1, q.life * 2.5);
      if (q.clump) {
        // быстрый комок чуть вытягивается вдоль полёта
        const long = 1 + Math.min(.25, q.vy / 2000);
        f.setTransform(D, 0, 0, D, q.x * D, q.y * D);
        f.scale(1, long); f.rotate(q.rot);
        f.drawImage(q.img, -q.r * 1.25, -q.r * 1.25, q.r * 2.5, q.r * 2.5);
        f.setTransform(D, 0, 0, D, 0, 0);
      } else f.drawImage(q.img, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2);
    }
    f.globalAlpha = 1;
    for (const s of list) if (s.rect && s.dirty) draw(s);
  }

  /* ---- цикл: физика всегда шагами не крупнее 1/60 с ---- */
  let raf = 0, last = 0, scanned = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    let dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    if (needScan || now - scanned > 500) { scan(); scanned = now; }
    locate();
    while (dt > 1e-4) {
      const h = Math.min(dt, 1 / 60); dt -= h; t += h;
      stepSnow(h, now);
      if (!calm) { stepFlakes(h); stepBits(h); }
    }
    render();
  }
  function resize() {
    W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2);
    for (const c of [sky, fx]) { c.width = W * D; c.height = H * D; }
    b.setTransform(D, 0, 0, D, 0, 0); f.setTransform(D, 0, 0, D, 0, 0);
    const k = clamp(W * H / 1296000, .45, 1.3);
    flakes = LAYERS.flatMap(l => Array.from({ length: Math.round(l.n * k) }, () => newFlake(l, rand(0, H))));
    needScan = true;
  }
  function toggle() {
    cancelAnimationFrame(raf); raf = 0; ptr = null;
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  // новые кнопки (переход по разделам, окна) получают снег сразу
  new MutationObserver(m => {
    if (m.some(r => [...r.addedNodes, ...r.removedNodes].some(n => n.className !== 'snowcap'))) needScan = true;
  }).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', toggle);
  resize(); toggle();
})();
