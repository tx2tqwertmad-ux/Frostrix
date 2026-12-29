/* Заголовок на главной мягко собирается из мелких кубиков (проигрывается один раз) */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function loaderVisible() {
    const p = document.getElementById('preloader');
    if (!p) return false;
    const s = getComputedStyle(p);
    return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > .4;
  }

  function build(title) {
    title.dataset.cubes = '1';
    if (reduce.matches) return;
    title.classList.add('building');
    const started = Date.now();
    const wait = () => {
      if (!title.isConnected) return;
      if (loaderVisible() && Date.now() - started < 8000) return setTimeout(wait, 100);
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
        try { play(title); } catch (e) { title.classList.remove('building'); }
      });
    };
    wait();
  }

  function play(title) {
    const node = title.firstChild;
    const box = title.getBoundingClientRect();
    const st = getComputedStyle(title);
    const size = parseFloat(st.fontSize);
    const w = Math.ceil(box.width), h = Math.ceil(box.height);
    if (!w || !h) return title.classList.remove('building');

    // 1. Рисуем текст в памяти с общей базовой линией на каждую строку,
    //    чтобы буквы не сплющивались и совпадали с настоящим заголовком
    const q = 2;
    const off = document.createElement('canvas');
    off.width = w * q; off.height = h * q;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.scale(q, q);
    o.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
    o.textBaseline = 'alphabetic';
    const m = o.measureText('Дf');
    const asc = m.fontBoundingBoxAscent || size * .95;
    const desc = m.fontBoundingBoxDescent || size * .25;
    const range = document.createRange();
    const lines = [];
    for (let i = 0; i < node.length; i++) {
      range.setStart(node, i); range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (!r.width && node.data[i] === ' ') continue;
      let line = lines.find(l => Math.abs(l.top - r.top) < 3);
      if (!line) {
        line = { top: r.top, baseline: r.top - box.top + (r.height - asc - desc) / 2 + asc, chars: [] };
        lines.push(line);
      }
      line.chars.push({ ch: node.data[i], left: r.left - box.left });
    }
    o.fillStyle = '#000';
    for (const line of lines) {
      for (const c of line.chars) o.fillText(c.ch, c.left, line.baseline);
    }

    // 2. Дробим буквы на мелкие кубики: контур читается с самого начала
    const step = Math.max(2, Math.round(size / 26));
    const data = o.getImageData(0, 0, off.width, off.height).data;
    const cubes = [];
    for (let y = step >> 1; y < h; y += step) {
      for (let x = step >> 1; x < w; x += step) {
        if (data[((Math.round(y * q) * off.width) + Math.round(x * q)) * 4 + 3] < 120) continue;
        cubes.push({
          x: x - step / 2, y: y - step / 2,
          dx: (Math.random() - .5) * 34,
          dy: -10 - Math.random() * 34,
          delay: (x / w) * 480 + Math.random() * 140
        });
      }
    }
    if (!cubes.length) return title.classList.remove('building');

    // 3. Плавная сборка и мягкая перекрёстная замена на обычный текст
    const pad = 60, dpr = Math.min(devicePixelRatio || 1, 2);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = (w + pad * 2) * dpr; canvas.height = (h + pad * 2) * dpr;
    Object.assign(canvas.style, {
      left: -pad + 'px', top: -pad + 'px',
      width: w + pad * 2 + 'px', height: h + pad * 2 + 'px',
      transition: 'opacity .65s ease'
    });
    title.appendChild(canvas);
    const g = canvas.getContext('2d');
    g.scale(dpr, dpr); g.translate(pad, pad);
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const fill = g.createLinearGradient(0, 0, w, h);
    (dark ? ['#f28a16', '#ffc766', '#f28a16'] : ['#9c3c05', '#e8750d', '#f7a634'])
      .forEach((c, i) => fill.addColorStop(i / 2, c));

    let t0 = 0;
    const frame = t => {
      if (!title.isConnected) return;
      if (!t0) t0 = t;
      const time = t - t0;
      g.clearRect(-pad, -pad, w + pad * 2, h + pad * 2);
      let done = true;
      g.fillStyle = fill;
      for (const c of cubes) {
        const k = Math.min(1, Math.max(0, (time - c.delay) / 900));
        if (k < 1) done = false;
        if (k === 0) continue;
        const rest = Math.pow(1 - k, 3);
        g.globalAlpha = Math.min(1, k * 2.5);
        const s = step - (1 - k) * .3;
        g.fillRect(c.x + c.dx * rest, c.y + c.dy * rest, s, s);
      }
      g.globalAlpha = 1;
      if (!done) return requestAnimationFrame(frame);
      // Настоящий текст появляется под кубиками, кубики плавно растворяются
      title.classList.remove('building');
      canvas.style.opacity = '0';
      setTimeout(() => canvas.remove(), 700);
    };
    requestAnimationFrame(frame);
  }

  const check = () => {
    const title = document.querySelector('.hero-title');
    if (title && !title.dataset.cubes) build(title);
  };
  new MutationObserver(check).observe(document.body, { childList: true, subtree: true });
  check();
})();
