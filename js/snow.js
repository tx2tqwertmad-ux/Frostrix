/* Снег: редкий фон, тонкие шапки только на кнопках, наведение сдувает снег вниз */
(() => {
  const bg = document.getElementById('snow');
  if (!bg) return;
  // при отключённой в системе анимации остаётся только тихий дальний слой
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fx = document.createElement('canvas');
  fx.setAttribute('aria-hidden', 'true');
  fx.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:90';
  document.body.appendChild(fx);
  bg.style.zIndex = 89; // поверх блоков страницы, иначе непрозрачный главный экран закрывает снег
  bg.style.opacity = 1;
  const b = bg.getContext('2d'), f = fx.getContext('2d');
  const rand = (a, z) => a + Math.random() * (z - a);
  const clamp = (v, a, z) => Math.max(a, Math.min(z, v));
  const STEP = 4;
  const CAP_H = 20;         // запас снизу под мягкую тень
  const BASE = CAP_H - 6;   // линия касания с верхним краем кнопки
  let W, H, flakes = [], surfaces = [], bits = [], pointer = null, shedAt = 0, dirty = true, measured = 0;

  const sprite = (r, stops) => {
    const c = document.createElement('canvas'); c.width = c.height = r * 2;
    const x = c.getContext('2d'), g = x.createRadialGradient(r, r, 0, r, r, r);
    stops.forEach(([p, a]) => g.addColorStop(p, p ? `rgba(172,204,236,${a})` : `rgba(255,255,255,${a})`)); // голубой край виден и на светлой теме
    x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return c;
  };
  const LAYERS = [ // количество, радиус, скорость, покачивание, прозрачность
    { n: 55, r: [.8, 1.6], v: [16, 30], sway: 3, a: .42, img: sprite(8, [[0, 1], [.6, .9], [1, 0]]) },
    { n: 26, r: [1.8, 3.2], v: [32, 52], sway: 12, a: .62, img: sprite(16, [[0, 1], [.55, .9], [1, 0]]) },
    { n: 8, r: [5, 9], v: [55, 80], sway: 16, a: .32, img: sprite(32, [[0, .9], [.35, .55], [1, 0]]) } // боке
  ];
  const flake = (l, y) => ({ l, x: rand(0, W), y, r: rand(...l.r), v: rand(...l.v), p: rand(0, 6.3), s: rand(.4, 1.1) });

  function resize() {
    W = innerWidth; H = innerHeight;
    const d = Math.min(devicePixelRatio || 1, 2);
    bg.width = W; bg.height = H;
    fx.width = W * d; fx.height = H * d; f.setTransform(d, 0, 0, d, 0, 0);
    const k = Math.max(.8, Math.min(1.05, W * H / 1296000)); // около 70–95 снежинок
    flakes = LAYERS.slice(0, calm ? 1 : 3).flatMap(l => Array.from({ length: Math.round(l.n * k) }, () => flake(l, rand(0, H))));
    dirty = true;
  }

  /* ---- поверхности: только кнопки, шапка прикреплена прямо к кнопке ---- */
  const store = new WeakMap();
  function measure() {
    surfaces = [];
    const d = Math.min(devicePixelRatio || 1, 2);
    document.querySelectorAll('.hero-window .hero-cta .btn').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width < 12 || r.bottom < -40 || r.top > H + 40) return;
      const cs = getComputedStyle(el);
      if (cs.position === 'static') el.style.position = 'relative';
      // снег лежит только на прямой верхней кромке кнопки, не заходя на скруглённые углы
      const pad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.width * .3);
      const w = r.width - pad * 2;
      const n = Math.ceil(w / STEP) + 1;
      let s = store.get(el);
      if (!s) {
        const cap = document.createElement('canvas');
        cap.setAttribute('aria-hidden', 'true');
        cap.style.cssText = `position:absolute;top:${-BASE}px;pointer-events:none;z-index:2`;
        el.appendChild(cap);
        s = { cap, ctx: cap.getContext('2d') };
        store.set(el, s);
      }
      if (s.h?.length !== n) {
        // начинаем без снега: сугроб будет накапливаться постепенно
        s.h = new Float32Array(n);
        s.full = Float32Array.from({ length: n }, () => rand(.85, 1.15));
      }
      const cw = Math.round(w * d), ch = Math.round(CAP_H * d);
      if (s.cap.width !== cw || s.cap.height !== ch) { s.cap.width = cw; s.cap.height = ch; }
      s.cap.style.left = pad + 'px';
      s.cap.style.width = w + 'px'; s.cap.style.height = CAP_H + 'px';
      Object.assign(s, { x: r.left + pad, y: r.top + 2, w, height: r.height, max: 9, d });
      surfaces.push(s);
    });
  }
  // закруглённые края: четверть окружности, чтобы не было заострённых клиньев
  const edge = (c, n) => {
    const t = (c + .5) / n, s = Math.min(t / .12, (1 - t) / .12, 1);
    return Math.sqrt(Math.max(0, 1 - (1 - s) * (1 - s)));
  };
  function deposit(s, x, amount) {
    const c = Math.round((x - s.x) / STEP), n = s.h.length;
    for (let k = -3; k <= 3; k++) {
      const i = c + k; if (i < 0 || i >= n) continue;
      s.h[i] = Math.min(s.max * edge(i, n), s.h[i] + amount * (1 - Math.abs(k) / 4));
    }
  }
  function drawCap(s) {
    // рисуем в координатах самой кнопки: при прокрутке и анимации снег не отрывается от текста
    const c = s.ctx, d = s.d, base = BASE, n = s.h.length;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, c.canvas.width, CAP_H);
    // лёгкое сглаживание: убирает «пилочку», но сохраняет закруглённость краёв
    const sm = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const at = k => s.h[Math.max(0, Math.min(n - 1, i + k))];
      sm[i] = (at(-2) + 2 * at(-1) + 3 * at(0) + 2 * at(1) + at(2)) / 9;
    }
    const path = () => {
      c.beginPath(); c.moveTo(0, base);
      for (let i = 0; i < n; i++) {
        const x = Math.min(i * STEP, s.w), next = sm[i + 1] ?? 0;
        c.quadraticCurveTo(x, base - sm[i], Math.min(x + STEP / 2, s.w), base - (sm[i] + next) / 2);
      }
      c.lineTo(s.w, base); c.closePath();
    };
    // низ постепенно растворяется до нуля у кромки кнопки: нет плоской яркой полосы и острых уголков
    const g = c.createLinearGradient(0, base - s.max, 0, base);
    g.addColorStop(0, 'rgba(255,255,255,.98)');
    g.addColorStop(.55, 'rgba(252,254,255,.96)');
    g.addColorStop(.8, 'rgba(240,248,255,.88)');
    g.addColorStop(.93, 'rgba(228,241,253,.45)');
    g.addColorStop(1, 'rgba(222,238,252,0)');
    c.save();
    c.filter = 'blur(.7px)';
    c.fillStyle = g; path(); c.fill();
    c.restore();
  }

  /* ---- наведение сдувает снег с кнопок: много мелких снежинок с нормальной физикой ---- */
  // круглая белая снежинка без тени; лёгкий ледяной краешек виден и на светлой теме
  const bitImg = (() => {
    const r = 16, c = document.createElement('canvas'); c.width = c.height = r * 2;
    const x = c.getContext('2d'), g = x.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(.65, 'rgba(255,255,255,.96)');
    g.addColorStop(.88, 'rgba(205,228,248,.7)');
    g.addColorStop(1, 'rgba(205,228,248,0)');
    x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return c;
  })();
  function nearCap(s, x, y) {
    return x >= s.x - 14 && x <= s.x + s.w + 14 && y >= s.y - s.max - 16 && y <= s.y + 22;
  }
  function spawnBit(x, y, vx, delay = 0) {
    if (bits.length >= 520) return;
    const r = rand(1.3, 3), life = rand(1.1, 2);
    bits.push({ x: x + rand(-3, 3), y: y + rand(-1.5, 1.5),
                vx: clamp(vx * .1, -35, 35) + rand(-30, 30), vy: rand(-25, 25),
                r, g: 420 + r * 90, drag: rand(.4, 1.1),
                sway: rand(4, 16), freq: rand(1.2, 2.8), p: rand(0, 6.3),
                life, max: life, alpha: rand(.75, 1), delay });
  }
  // один выпад — сразу россыпь частиц, с лёгкой задержкой, чтобы сыпалось плавно, а не комом
  function burst(s, x0, x1, amount, vx) {
    const w = Math.max(12, x1 - x0);
    const n = clamp(Math.round(24 + amount * 2.4), 24, 84);
    for (let k = 0; k < n; k++) {
      spawnBit(x0 + Math.random() * w, s.y - rand(0, Math.max(1, s.max * .5)), vx, rand(0, .22));
    }
  }
  function sweep(x, y, dt, vx, now) {
    if (now < shedAt) return; // между выпаданиями снег не стирается впустую
    for (const s of surfaces) {
      if (!nearCap(s, x, y)) continue;
      let x0 = Infinity, x1 = -Infinity, removed = 0;
      s.h.forEach((h, i) => {
        const px = s.x + i * STEP, dist = Math.abs(px - x);
        if (h <= .08 || dist > 16) return;
        // снег под курсором тает, но падает не непрерывным ручейком, а редкими обильными выпадами
        const take = Math.min(h, dt * 26 * (1 - dist / 20));
        s.h[i] -= take;
        removed += take;
        x0 = Math.min(x0, px - 4); x1 = Math.max(x1, px + 4);
      });
      if (x0 > x1) continue;
      s.shed = (s.shed || 0) + removed;
      s.shedX0 = Math.min(s.shedX0 ?? x0, x0);
      s.shedX1 = Math.max(s.shedX1 ?? x1, x1);
      if (now >= shedAt && s.shed >= 2.4) {
        burst(s, s.shedX0, s.shedX1, s.shed, vx);
        s.shed = 0; s.shedX0 = s.shedX1 = null;
        shedAt = now + rand(1800, 2800); // кд между выпаданиями при наведении
      }
    }
  }
  function shed(now) {
    if (now < shedAt || !surfaces.length) return;
    shedAt = now + rand(7000, 12000); // редкие случайные обсыпания с кнопок
    const ready = surfaces.filter(s => s.h.some(h => h > 1.2));
    if (!ready.length) return;
    const s = ready[Math.floor(Math.random() * ready.length)];
    const nearEnd = Math.random() < .65;
    const t = nearEnd ? (Math.random() < .5 ? rand(.14, .28) : rand(.68, .82)) : rand(.2, .72);
    const c0 = Math.round(t * (s.h.length - 1));
    const span = Math.round(rand(6, 12));
    let amount = 0;
    for (let i = c0; i < c0 + span && i < s.h.length; i++) {
      const v = Math.min(s.h[i], rand(1.6, 3.4));
      s.h[i] -= v; amount += v;
    }
    if (amount > 1) {
      burst(s, s.x + c0 * STEP, s.x + Math.min(s.h.length - 1, c0 + span) * STEP,
            amount, nearEnd ? (t < .5 ? -14 : 14) : rand(-8, 8));
    }
  }
  addEventListener('pointermove', e => {
    const now = performance.now(), x = e.clientX, y = e.clientY;
    const vx = pointer && now > pointer.t ? clamp((x - pointer.x) * 1000 / Math.max(8, now - pointer.t), -400, 400) : 0;
    pointer = { x, y, vx, t: now, id: e.pointerId };
  }, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && pointer?.id === e.pointerId) pointer = null; }, { passive: true });
  addEventListener('pointercancel', () => { pointer = null; }, { passive: true });
  addEventListener('mouseout', e => { if (!e.relatedTarget) pointer = null; });

  /* ---- цикл ---- */
  let raf = 0, last = 0, t = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 1000 / 60 - 1) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    if (dirty || now - measured > 300) { measure(); dirty = false; measured = now; }
    b.clearRect(0, 0, W, H); f.clearRect(0, 0, W, H);
    for (const q of flakes) {
      const before = q.y;
      q.y += q.v * dt;
      const x = q.x + Math.sin(t * q.s + q.p) * q.l.sway;
      // ушедшие за боковые края снежинки сразу возвращаются наверх, не задерживаясь у края
      if (x < -q.r || x > W + q.r) { Object.assign(q, flake(q.l, -12)); continue; }
      const land = q.l !== LAYERS[2] && surfaces.find(s => before < s.y && q.y >= s.y && x > s.x && x < s.x + s.w);
      if (land) deposit(land, x, q.r * .3);
      if (land || q.y > H + q.r) Object.assign(q, flake(q.l, -12));
      b.globalAlpha = q.l.a;
      b.drawImage(q.l.img, x - q.r, q.y - q.r, q.r * 2, q.r * 2);
    }
    if (pointer) sweep(pointer.x, pointer.y, dt, pointer.vx, now);
    shed(now);
    for (const s of surfaces) {
      // снег начинает накапливаться с нуля после захода, постепенно и без лишних сугробов
      const k = Math.min(1, dt * .16);
      for (let i = 0; i < s.h.length; i++) s.h[i] += (s.max * .62 * s.full[i] * edge(i, s.h.length) - s.h[i]) * k;
      drawCap(s);
    }
    bits = bits.filter(q => {
      if (q.delay > 0) { q.delay -= dt; return true; }
      q.life -= dt;
      q.vy += q.g * dt;               // гравитация, крупнее — быстрее
      q.vx *= Math.max(0, 1 - q.drag * dt); // сопротивление воздуха
      q.x += (q.vx + Math.sin(t * q.freq + q.p) * q.sway) * dt; // лёгкое покачивание
      q.y += q.vy * dt;
      const fade = Math.min(1, q.life * 2.5) * Math.min(1, (q.max - q.life) * 8); // без резкого появления
      f.globalAlpha = Math.max(0, Math.min(1, fade * q.alpha));
      f.drawImage(bitImg, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2);
      f.globalAlpha = 1;
      return q.life > 0 && q.y < H + q.r * 2;
    });
  }
  function toggle() {
    cancelAnimationFrame(raf); raf = 0; pointer = null;
    if (!document.hidden) { last = performance.now(); shedAt = last + rand(1200, 2200); raf = requestAnimationFrame(frame); }
  }
  addEventListener('resize', resize, { passive: true });
  addEventListener('scroll', () => { dirty = true; }, { passive: true, capture: true });
  document.addEventListener('visibilitychange', toggle);
  resize(); toggle();
})();
