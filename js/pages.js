/* Страницы форума Frostrix */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const roleBadge = role => `<span class="role role-${role}">${ROLES[role].label}</span>`;
const modLinkify = s => Util.esc(s || '').replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
const modDate = ts => Util.date(ts || MODS_DEFAULT.updatedAt);

/* ---------- мини-логотипы соцсетей (встроенные SVG) ---------- */
const SOCIAL_LOGOS = {
  vk: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.489.004.729-.003h3.564l.73.003.914.01.433.007.418.011.403.014.388.016.374.021.36.025.345.03.333.033c1.74.196 2.933.616 3.833 1.516.9.9 1.32 2.092 1.516 3.833l.034.333.029.346.025.36.02.373.025.588.012.41.013.644.009.915.004.98-.001 3.313-.003.73-.01.914-.007.433-.011.418-.014.403-.016.388-.021.374-.025.36-.03.345-.033.333c-.196 1.74-.616 2.933-1.516 3.833-.9.9-2.092 1.32-3.833 1.516l-.333.034-.346.029-.36.025-.373.02-.588.025-.41.012-.644.013-.915.009-.98.004-3.313-.001-.73-.003-.914-.01-.433-.007-.418-.011-.403-.014-.388-.016-.374-.021-.36-.025-.345-.03-.333-.033c-1.74-.196-2.933-.616-3.833-1.516-.9-.9-1.32-2.092-1.516-3.833l-.034-.333-.029-.346-.025-.36-.02-.373-.025-.588-.012-.41-.013-.644-.009-.915-.004-.98.001-3.313.003-.73.01-.914.007-.433.011-.418.014-.403.016-.388.021-.374.025-.36.03-.345.033-.333c.196-1.74.616-2.933 1.516-3.833.9-.9 2.092-1.32 3.833-1.516l.333-.034.346-.029.36-.025.373-.02.588-.025.41-.012.644-.013.915-.009ZM6.79 7.3H4.05c.13 6.24 3.25 9.99 8.72 9.99h.31v-3.57c2.01.2 3.53 1.67 4.14 3.57h2.84c-.78-2.84-2.83-4.41-4.11-5.01 1.28-.74 3.08-2.54 3.51-4.98h-2.58c-.56 1.98-2.22 3.78-3.8 3.95V7.3H10.5v6.92c-1.6-.4-3.62-2.34-3.71-6.92Z"/></svg>`,
  telegram: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>`,
  discord: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg>`
};

/* ---------- вспомогательное: цвета для титула ---------- */
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
function gradientColors(colors, n) {
  if (colors.length === 1 || n <= 1) return Array(Math.max(n, 1)).fill(colors[0]);
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) * (colors.length - 1), k = Math.min(Math.floor(t), colors.length - 2), f = t - k;
    const a = hex2rgb(colors[k]), b = hex2rgb(colors[k + 1]);
    out.push(rgb2hex(a.map((v, j) => v + (b[j] - v) * f)));
  }
  return out;
}

/* ---------- вспомогательное: ссылки медиа ---------- */
function parseLink(raw) {
  let url; try { url = new URL(raw.trim()); } catch (e) { return null; }
  const h = url.hostname.replace(/^www\.|^m\./, ''); let m;
  if (h === 'youtu.be') { const id = url.pathname.slice(1).split('/')[0]; return id ? { platform: 'YouTube', key: 'yt:' + id } : null; }
  if (h === 'youtube.com') {
    if ((m = url.pathname.match(/^\/shorts\/([\w-]{5,})/))) return { platform: 'YouTube', key: 'yt:' + m[1] };
    if (url.pathname === '/watch' && url.searchParams.get('v')) return { platform: 'YouTube', key: 'yt:' + url.searchParams.get('v') };
    return null;
  }
  if (h === 'tiktok.com') { if ((m = url.pathname.match(/\/video\/(\d+)/))) return { platform: 'TikTok', key: 'tt:' + m[1] }; return null; }
  if (h === 'vm.tiktok.com' || h === 'vt.tiktok.com') { const id = url.pathname.replace(/\//g, ''); return id ? { platform: 'TikTok', key: 'tt:' + id } : null; }
  return null;
}
function mediaMultiplier(user) {
  if (!user) return 1;
  const accepted = DB.media().filter(m => m.userId === user.id && m.status === 'accepted').map(m => m.created);
  const last = accepted.length ? Math.max(...accepted) : user.created;
  const days = (Date.now() - last) / 86400000;
  return Math.round((1 + Math.min(days, 30) / 30) * 10) / 10;
}

const Pages = {
  view(html) {
    document.body.classList.remove('frx-home', 'frx-anim-ready');
    if (Pages._homeCleanup) { Pages._homeCleanup(); Pages._homeCleanup = null; }
    $('#app').innerHTML = `<div class="page">${html}</div>`;
    window.scrollTo({ top: 0, behavior: 'instant' });
    return $('#app');
  },
  head(chip, title, sub, action = '') {
    return `<div class="page-head"><div>${chip ? `<span class="chip">${chip}</span>` : ''}<h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div>${action}</div>`;
  },

  /* ================= ГЛАВНАЯ ================= */
  home() {
    const s = CONFIG.social;
    const app = Pages.view(`
      <div class="hero-stage">
        <section class="hero-window" id="heroWindow">
          <canvas class="hero-particles" id="heroParticles" aria-hidden="true"></canvas>
          <div class="hero-text">
            <h1 class="hero-title">Добро пожаловать на Frostrix</h1>
            <p class="hero-sub">Frostrix — уютный уголок для тех, кто любит настоящие приключения и общение</p>
            <div class="hero-cta">
              <button class="btn btn-primary btn-lg" id="heroToConnect" type="button">Подключиться <span class="btn-arrow" aria-hidden="true">↓</span></button>
              <a class="btn btn-ghost btn-lg" href="#/rules">Правила сервера</a>
            </div>
          </div>
          <div class="brand-emblem" aria-hidden="true">
            <img src="assets/frostrix-character.webp" alt="" width="760" height="842" decoding="async" fetchpriority="high">
          </div>
        </section>

        <section class="connect-window" id="connectWindow">
          <div class="connect-head">
            <span class="chip">Подключение к серверу</span>
            <h2>Заходи на Frostrix прямо сейчас</h2>
            <p>Скопируй адрес и подключайся с Java или Bedrock — всё готово к старту.</p>
          </div>
          <div class="connect panel">
            <div class="connect-title"><h2>Адрес сервера</h2></div>
            <div class="connect-grid">
              <div><span class="muted">Айпи</span><b>${Util.esc(CONFIG.ip)}</b></div>
              <div><span class="muted">Java</span><b>${Util.esc(CONFIG.javaVersions)}</b></div>
              <div><span class="muted">Bedrock</span><b>${Util.esc(CONFIG.bedrockVersions)}</b></div>
            </div>
            <button class="btn btn-primary btn-lg" id="copyIp" type="button">Копировать айпи</button>
          </div>
          <div class="socials">
            <h2>Наши соцсети</h2>
            <div class="social-row">
              <a class="social" href="${s.vk}" target="_blank" rel="noopener"><i class="social-logo social-vk">${SOCIAL_LOGOS.vk}</i>ВКонтакте</a>
              <a class="social" href="${s.telegram}" target="_blank" rel="noopener"><i class="social-logo social-tg">${SOCIAL_LOGOS.telegram}</i>Telegram</a>
              <a class="social" href="${s.discord}" target="_blank" rel="noopener"><i class="social-logo social-ds">${SOCIAL_LOGOS.discord}</i>Discord</a>
            </div>
          </div>
          <button class="sections-peek" id="sectionsPeek" type="button">Меню разделов <span aria-hidden="true">↓</span></button>
        </section>
      </div>

      <section class="sections-window" id="sectionsWindow">
        <div class="sections-head">
          <span class="chip">Навигация</span>
          <h2>Разделы сайта</h2>
          <p>Выбери нужный раздел — всё под рукой.</p>
        </div>
        <div class="grid-links">
          ${NAV.filter(([p]) => p !== 'home').map(([p, t]) => {
            const desc = {
              rules: 'Свод положений для всех игроков', voice: 'Общайся голосом с командой',
              title: 'Собери свой титул с градиентом', media: 'Снимай ролики и получай Фростиксы',
              csp: 'Раздел ЧСП и разбирательств', ideas: 'Предложи идею или сообщи о недочёте',
              tops: 'Три главных рейтинга сервера', mods: 'Разрешённые и запрещённые моды',
              helper: 'Заявка в команду проекта', team: 'Состав администрации Frostrix',
              appeals: 'Обжалование блокировки', shop: 'Официальный магазин проекта'
            }[p] || 'Открыть раздел';
            if (p === 'shop') return `<a class="link-card" href="${CONFIG.shop}" target="_blank" rel="noopener"><b>${t}</b><span>${desc}</span></a>`;
            return `<a class="link-card" href="#/${p}"><b>${t}</b><span>${desc}</span></a>`;
          }).join('')}
        </div>
      </section>`);
    document.body.classList.add('frx-home', 'frx-anim-ready');

    const heroWin = $('#heroWindow', app);
    const connectWin = $('#connectWindow', app);
    const sectionsWin = $('#sectionsWindow', app);
    const wins = [heroWin, connectWin, sectionsWin];
    const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    // На телефонах и планшетах не перехватываем прокрутку — листаем свободно пальцем
    const manualScroll = () => matchMedia('(max-width: 900px), (hover: none) and (pointer: coarse)').matches;
    const cleanup = () => { if (Pages._homeCleanup) Pages._homeCleanup(); };
    const overlayOpen = () => !!document.querySelector('.overlay');
    const syncHeaderH = () => {
      const h = Math.round($('#header').getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty('--frx-header-h', h + 'px');
    };
    syncHeaderH();
    const headerH = () => Math.max(
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--frx-header-h')) || 0,
      $('#header').getBoundingClientRect().height
    );
    const tops = () => wins.map((el, i) => i === 0 ? 0
      : Math.max(0, el.getBoundingClientRect().top + scrollY - headerH()));
    const nearest = () => {
      const t = tops();
      let best = 0;
      for (let i = 1; i < t.length; i++) {
        if (Math.abs(t[i] - scrollY) < Math.abs(t[best] - scrollY)) best = i;
      }
      return best;
    };

    let active = 0;
    let locked = 0;
    let tweenRaf = 0;
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const animateTo = (target, instant) => {
      cancelAnimationFrame(tweenRaf);
      if (instant || reduce()) { window.scrollTo(0, target); return; }
      // На мобильных кнопки перехода тоже пользуются нативной плавной прокруткой
      if (manualScroll()) { window.scrollTo({ top: target, behavior: 'smooth' }); return; }
      const start = scrollY;
      const delta = target - start;
      const t0 = performance.now();
      const dur = 680;
      const frame = now => {
        const p = Math.min(1, (now - t0) / dur);
        window.scrollTo(0, start + delta * ease(p));
        if (p < 1) tweenRaf = requestAnimationFrame(frame);
      };
      tweenRaf = requestAnimationFrame(frame);
    };
    const goTo = (idx, instant) => {
      active = Math.max(0, Math.min(wins.length - 1, idx));
      locked = Date.now();
      animateTo(tops()[active], instant);
    };
    const step = dir => goTo(active + dir);
    active = nearest();

    /* Плавные переходы между окнами: колесико, свайп пальцем и кнопки */
    let wheelAcc = 0;
    const onWheel = e => {
      if (!document.body.classList.contains('frx-home')) return cleanup();
      if (overlayOpen() || reduce() || manualScroll()) return;
      const now = Date.now();
      if (now - locked < 820) { wheelAcc = 0; e.preventDefault(); return; }
      // В последнем окне вниз — обычная прокрутка по карточкам разделов
      if (active === wins.length - 1 && e.deltaY > 0) { wheelAcc = 0; return; }
      if (active === 0 && e.deltaY < 0) { wheelAcc = 0; e.preventDefault(); return; }
      e.preventDefault();
      wheelAcc += e.deltaY;
      if (Math.abs(wheelAcc) < 22) return;
      const dir = wheelAcc > 0 ? 1 : -1;
      wheelAcc = 0;
      if (active + dir >= 0 && active + dir < wins.length) step(dir);
    };
    let touchY = null;
    const onTouchStart = e => {
      touchY = null;
      if (!document.body.classList.contains('frx-home')) return cleanup();
      if (overlayOpen() || reduce() || manualScroll()) return;
      touchY = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = e => {
      if (touchY === null || !document.body.classList.contains('frx-home') || manualScroll()) return;
      const dy = touchY - (e.touches[0]?.clientY ?? touchY);
      if (active < wins.length - 1 || dy < 0) e.preventDefault();
    };
    const onTouchEnd = e => {
      if (touchY === null) return;
      const dy = touchY - (e.changedTouches[0]?.clientY ?? touchY);
      touchY = null;
      if (!document.body.classList.contains('frx-home') || overlayOpen() || reduce() || manualScroll()) return;
      if (Math.abs(dy) < 40) return;
      const dir = dy > 0 ? 1 : -1;
      if (active === wins.length - 1 && dir === 1) return;
      if (active + dir >= 0 && active + dir < wins.length) step(dir);
    };
    let scrollTimer = 0;
    const onScroll = () => {
      if (!document.body.classList.contains('frx-home')) return cleanup();
      if (Date.now() - locked < 820) return;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => { active = nearest(); }, 120);
    };
    addEventListener('wheel', onWheel, { passive: false, capture: true });
    addEventListener('touchstart', onTouchStart, { passive: true });
    addEventListener('touchmove', onTouchMove, { passive: false });
    addEventListener('touchend', onTouchEnd, { passive: true });
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', syncHeaderH, { passive: true });

    $('#heroToConnect', app).onclick = () => goTo(1);
    $('#sectionsPeek', app).onclick = () => goTo(2);
    $('#copyIp', app).onclick = () => {
      (navigator.clipboard ? navigator.clipboard.writeText(CONFIG.ip) : Promise.reject())
        .then(() => UI.toast('IP скопирован: ' + CONFIG.ip)).catch(() => UI.toast('IP: ' + CONFIG.ip));
    };

    /* Основной фон: плотная светящаяся полоса песчинок (без реакции на курсор и палец) */
    const canvas = $('#heroParticles', app);
    const ctx = canvas.getContext('2d');
    const makeSprites = (list, core) => list.map(color => {
      const c = document.createElement('canvas');
      c.width = c.height = 32;
      // чёткое ядро с коротким мягким ореолом вместо размытого пятна
      const g = c.getContext('2d');
      g.scale(32 / 64, 32 / 64);
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, core || '#fff4cf');
      gr.addColorStop(.20, color);
      gr.addColorStop(.30, color);
      gr.addColorStop(.46, color + '44');
      gr.addColorStop(.72, color + '00');
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
      return c;
    });
    // Две палитры: светлое золото для тёмной темы и насыщенный янтарь для светлой
    const darkColors = ['#ffe37a', '#ffd046', '#ffc02b', '#fff0a3', '#f5b423'];
    const lightColors = ['#d99a00', '#c98500', '#b87400', '#e0a400', '#a86a00'];
    const darkSprites = makeSprites(darkColors, 'rgba(255,255,255,1)');
    const lightSprites = makeSprites(lightColors);
    const rand = (a, b) => a + Math.random() * (b - a);
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    let w = 0, h = 0, dpr = 1;
    // Линия полосы: плавная волна, идущая наискосок через весь фон
    const bandY = (nx, sec) => h * (0.86 - nx * 0.34 + 0.05 * Math.sin(nx * Math.PI * 2.2 + sec * 0.3));
    const grains = Array.from({ length: Math.min(900, Math.max(260, Math.round(innerWidth * .65))) }, () => ({
      bx: rand(-0.04, 1.04),
      off: gauss() * (Math.random() < .82 ? 0.085 : 0.22),        // плотное ядро и мягкие края полосы
      x: 0, y: 0, vx: 0, vy: 0,
      r: Math.random() < .03 ? rand(1.8, 2.8) : rand(0.3, 1.1),
      phase: rand(0, Math.PI * 2),
      speed: rand(.25, .7),
      amp: rand(2, 7),
      alpha: rand(.55, 1),
      sprite: Math.floor(Math.random() * 5)
    }));

    const place = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = heroWin.clientWidth;
      h = heroWin.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const p of grains) {
        p.x = p.bx * w;
        p.y = bandY(p.bx, 0) + p.off * h;
        p.vx = p.vy = 0;
      }
    };
    place();

    const draw = t => {
      const sec = t / 1000;
      ctx.clearRect(0, 0, w, h);
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      const colors = dark ? darkColors : lightColors;
      const sprites = dark ? darkSprites : lightSprites;
      for (let i = 0; i < grains.length; i++) {
        const p = grains[i];
        const tx = p.bx * w + Math.cos(sec * p.speed + p.phase) * p.amp;
        const ty = bandY(p.bx, sec) + p.off * h + Math.sin(sec * p.speed * .8 + p.phase) * p.amp;
        p.vx = (p.vx + (tx - p.x) * .032) * .80;
        p.vy = (p.vy + (ty - p.y) * .032) * .80;
        p.x += p.vx;
        p.y += p.vy;
        const twinkle = .65 + .35 * Math.sin(sec * (1 + p.speed * 2) + p.phase);
        ctx.globalAlpha = Math.min(1, p.alpha * twinkle * (dark ? 1 : 1.25));
        // Чёткие мелкие пылинки и крупные искры с плотным ядром
        if (p.r < 1.5) {
          const size = 1.2 + p.r + (dark ? 0 : .3);
          ctx.fillStyle = colors[p.sprite];
          ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
        } else {
          const size = p.r * 4.2;
          ctx.drawImage(sprites[p.sprite], p.x - size / 2, p.y - size / 2, size, size);
          // маленькая светлая точка в центре искры для детализации
          ctx.fillStyle = dark ? 'rgba(255,252,235,.9)' : 'rgba(255,245,210,.85)';
          ctx.fillRect(p.x - .6, p.y - .6, 1.2, 1.2);
        }
      }
      ctx.globalAlpha = 1;
    };
    let raf = 0, last = 0, now = 0;
    const loop = t => {
      raf = requestAnimationFrame(loop);
      if (t - last < 22) return;
      last = now = t;
      draw(t);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (reduce()) draw(0); else raf = requestAnimationFrame(loop);
    };
    start();
    // Не анимируем, пока главный блок не виден на экране
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(entries => {
      if (entries[entries.length - 1].isIntersecting) start(); else cancelAnimationFrame(raf);
    }) : null;
    if (io) io.observe(canvas);

    const redraw = () => { place(); draw(now); };
    // При смене темы перерисовываем в нужном цвете
    const themeWatch = new MutationObserver(() => draw(now));
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      syncHeaderH();
      place();
      draw(now);
    }) : null;
    if (ro) { ro.observe(heroWin); ro.observe($('#header')); }
    else addEventListener('resize', redraw);

    Pages._homeCleanup = () => {
      themeWatch.disconnect();
      cancelAnimationFrame(raf);
      if (io) io.disconnect();
      cancelAnimationFrame(tweenRaf);
      clearTimeout(scrollTimer);
      removeEventListener('wheel', onWheel, true);
      removeEventListener('touchstart', onTouchStart);
      removeEventListener('touchmove', onTouchMove);
      removeEventListener('touchend', onTouchEnd);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', syncHeaderH);
      document.documentElement.style.removeProperty('--frx-header-h');
      if (ro) ro.disconnect(); else removeEventListener('resize', redraw);
    };
  },

  /* ================= ПРАВИЛА ================= */
  rules() {
    const app = Pages.view(`
      ${Pages.head('Нормативная база', 'Официальные правила', 'Свод положений, обязательных для исполнения всеми игроками проекта Frostrix. Незнание правил не освобождает от ответственности.')}
      <div class="notice">Правила были изменены — ${RULES_UPDATED}</div>
      <div class="doc">
        <aside class="toc" id="toc">
          ${RULES.map(s => `<button data-s="${s.n}"><b>${s.n}</b>${Util.esc(s.title)}</button>`).join('')}
        </aside>
        <div class="doc-body">
          ${RULES.map(s => `
            <section class="rsec" id="rs${s.n}" data-s="${s.n}">
              <h2><span class="num">${s.n}</span>${Util.esc(s.title)}</h2>
              ${s.items.map(it => `
                <article class="rule">
                  <div class="rule-id">${it[0]}</div>
                  <div><h3>${Util.esc(it[1])}</h3><p>${Util.esc(it[2])}</p>${it[3] ? `<div class="penalty">${Util.esc(it[3])}</div>` : ''}</div>
                </article>`).join('')}
            </section>`).join('')}
        </div>
      </div>
      <button class="to-top" id="toTop" aria-label="Наверх">↑</button>`);
    const tocBtns = $$('#toc button', app);
    tocBtns.forEach(b => b.onclick = () => $('#rs' + b.dataset.s).scrollIntoView({ behavior: 'smooth', block: 'start' }));
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) tocBtns.forEach(b => b.classList.toggle('active', b.dataset.s === e.target.dataset.s));
    }), { rootMargin: '-20% 0px -70% 0px' });
    $$('.rsec', app).forEach(s => spy.observe(s));
    tocBtns[0].classList.add('active');
    const top = $('#toTop', app);
    top.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    const onScroll = () => { if (!document.body.contains(top)) return removeEventListener('scroll', onScroll); top.classList.toggle('show', scrollY > 500); };
    addEventListener('scroll', onScroll, { passive: true });
  },

  /* ================= ВОЙС-ЧАТ ================= */
  voice() {
    const app = Pages.view(`
      ${Pages.head('Голосовая связь Frostrix', 'Simple Voice Chat', 'Выбери версию Minecraft и загрузчик — ссылка на нужный файл подставится сама.')}
      <div class="panel vc-card">
        <h2>Скачать мод</h2>
        <p class="muted">На Frostrix сейчас используется Minecraft ${Util.esc(CONFIG.serverVersion)}.</p>
        <div class="vc-selects">
          <label>Версия Minecraft
            <select id="vcVer"><option value="">Выбери версию</option>${VC_VERSIONS.map(v => `<option>${v}</option>`).join('')}</select></label>
          <label>Загрузчик
            <select id="vcLoader" disabled><option value="">Сначала выбери версию</option>${VC_LOADERS.map(l => `<option>${l}</option>`).join('')}</select></label>
        </div>
        <div class="vc-result" id="vcResult"></div>
        <p class="muted small">Файлы скачиваются напрямую с Modrinth. Frostrix их не хранит и не изменяет. Перед скачиванием проверь версию игры и загрузчик.</p>
      </div>
      <h2 class="section-h">Как установить</h2>
      <p class="muted">Всего три шага.</p>
      <div class="steps3">
        <div class="step"><span>1</span><b>Выбери свою версию</b><p>Укажи версию Minecraft и загрузчик, которыми пользуешься.</p></div>
        <div class="step"><span>2</span><b>Закинь мод в папку</b><p>Скачай jar и положи его в <code>.minecraft/mods</code>. Распаковывать не надо.</p></div>
        <div class="step"><span>3</span><b>Зайди на сервер</b><p>Нажми <kbd>V</kbd> и выбери свой микрофон.</p></div>
      </div>`);
    const ver = $('#vcVer', app), ld = $('#vcLoader', app), res = $('#vcResult', app);
    const upd = () => {
      ld.disabled = !ver.value;
      if (!ver.value) { ld.value = ''; ld.options[0].textContent = 'Сначала выбери версию'; res.innerHTML = ''; return; }
      ld.options[0].textContent = 'Выбери загрузчик';
      if (!ld.value) { res.innerHTML = ''; return; }
      const url = `https://modrinth.com/plugin/simple-voice-chat/versions?g=${encodeURIComponent(ver.value)}&l=${ld.value.toLowerCase()}`;
      res.innerHTML = `<div class="vc-file"><span class="vc-icon">🎙</span><div><b>Simple Voice Chat · ${Util.esc(ver.value)} · ${Util.esc(ld.value)}</b><span class="muted">Последняя стабильная версия</span></div>
        <a class="btn btn-primary" href="${url}" target="_blank" rel="noopener">Скачать Simple Voice Chat</a></div>`;
    };
    ver.onchange = upd; ld.onchange = upd;
  },

  /* ================= ТИТУЛ (конструктор) ================= */
  title() {
    const me = Auth.current();
    const st = { b: false, i: false, u: false, s: false, text: 'ТИТУЛ', colors: ['#f5b301', '#ff7a18'] };
    const app = Pages.view(`
      ${Pages.head('', 'Кастомный титул', 'Собери свой титул: стиль, цвета и градиент. Готовый код вставляется в игре.')}
      <div class="title-grid">
        <div class="panel preview">
          <h2>Превью</h2>
          <div class="nameplate"><span id="tPrev"></span><em>${Util.esc(me ? me.nick : 'Steve')}</em></div>
          <div class="skin-pedestal">
            <span class="skin-spark skin-spark-left">✦</span>
            <div class="skin-3d-wrap" id="tSkinWrap">
              <div class="skin-loader" id="tSkinLoader" aria-hidden="true"></div>
              <canvas class="skin skin-3d" id="tSkin" aria-label="3D скин Minecraft" hidden></canvas>
              <img class="skin skin-fallback" id="tSkinFallback" src="assets/steve-skin.png" alt="Скин Minecraft" loading="lazy" hidden>
            </div>
            <span class="skin-spark skin-spark-right">✦</span>
          </div>
          <p class="skin-caption" id="tSkinCaption">Загружаю 3D-скин…</p>
        </div>
        <div class="panel">
          <h2>Настройка титула</h2>
          <div class="field-label">Оформление текста <span class="muted">можно выбрать несколько</span></div>
          <div class="chips" id="tStyles">
            <button class="chip-btn" data-k="b"><b>Жирный</b></button>
            <button class="chip-btn" data-k="i"><i>Курсив</i></button>
            <button class="chip-btn" data-k="u"><u>Подч.</u></button>
            <button class="chip-btn" data-k="s"><s>Зачёрк.</s></button>
          </div>
          <label class="field">Текст титула <span class="muted" id="tCount"></span>
            <input id="tText" maxlength="${CONFIG.titleMaxLength}" value="${st.text}" autocomplete="off"></label>
          <div class="field-label">Цвета титула <span class="muted">добавь несколько для градиента</span></div>
          <div class="colors" id="tColors"></div>
          <button class="btn btn-ghost btn-sm" id="tAdd">+ Добавить цвет</button>
          <button class="btn btn-primary btn-block mt" id="tMake">Создать титул</button>
          <div class="code-box">
            <label class="field">Код титула (HEX)
              <div class="code-row"><input id="tCode" readonly placeholder="Нажми «Создать титул»"><button class="btn btn-ghost btn-sm" id="tCopy">Копир.</button></div></label>
          </div>
        </div>
      </div>`);

    const prev = $('#tPrev', app), colorsBox = $('#tColors', app), codeInp = $('#tCode', app);
    const skinCanvas = $('#tSkin', app);
    const skinFallback = $('#tSkinFallback', app);
    const skinWrap = $('#tSkinWrap', app);
    const skinCaption = $('#tSkinCaption', app);
    const skinLoader = $('#tSkinLoader', app);
    const playerSkinName = me && me.nick ? me.nick.trim() : 'MHF_Steve';
    const skinUrl = (name) => 'https://mc-heads.net/skin/' + encodeURIComponent(name);
    const localSteve = 'assets/steve-skin.png';

    const showSkinFallback = (name, msg) => {
      if (skinLoader) skinLoader.hidden = true;
      skinCanvas.hidden = true;
      skinFallback.hidden = false;
      if (skinCaption) skinCaption.textContent = msg || '3D-скин не загрузился, показан обычный скин';
      skinFallback.onerror = () => {
        // If remote fallback image fails, use local steve texture as a static image.
        if (skinFallback.dataset.local !== '1') {
          skinFallback.dataset.local = '1';
          skinFallback.src = localSteve;
        } else {
          skinFallback.hidden = true;
          skinWrap.classList.add('skin-unavailable');
        }
      };
      if (skinFallback.dataset.fallback !== '1' && name && name !== 'MHF_Steve') {
        skinFallback.dataset.fallback = '1';
        skinFallback.src = 'https://mc-heads.net/player/' + encodeURIComponent(name) + '/300';
      } else {
        skinFallback.src = 'https://mc-heads.net/player/MHF_Steve/300';
      }
    };

    const init3dSkin = async () => {
      try {
        await UI.ensureSkinview();
        if (!skinCanvas.isConnected || !window.skinview3d) throw new Error('skinview3d unavailable');
        const rect = skinWrap.getBoundingClientRect();
        const w = Math.max(180, Math.floor(rect.width || 240));
        const h = Math.max(240, Math.floor(rect.height || 300));
        const viewer = new skinview3d.SkinViewer({
          canvas: skinCanvas,
          width: w,
          height: h
        });
        viewer.fov = 45;
        viewer.zoom = 0.88;
        viewer.autoRotate = false;
        viewer.controls.enableZoom = false;
        viewer.controls.enablePan = false;
        viewer.controls.enableRotate = true;
        viewer.controls.enableDamping = true;
        viewer.controls.dampingFactor = 0.08;
        viewer.playerWrapper.rotation.y = -0.35;
        viewer.camera.position.set(0, 10, 42);
        viewer.camera.lookAt(0, 10, 0);
        if (viewer.animation && skinview3d.IdleAnimation) {
          viewer.animation = new skinview3d.IdleAnimation();
          viewer.animation.speed = 0.7;
        }
        const fit = () => {
          if (!skinCanvas.isConnected) return;
          const r = skinWrap.getBoundingClientRect();
          const ww = Math.max(160, Math.floor(r.width || w));
          const hh = Math.max(220, Math.floor(r.height || h));
          viewer.setSize(ww, hh);
        };
        fit();
        window.addEventListener('resize', fit, { passive: true });
        skinCanvas._skinCleanup = () => {
          window.removeEventListener('resize', fit);
          try { viewer.dispose(); } catch (e) {}
        };

        // Load skin after viewer is ready (more reliable for file:// launch via bat).
        const loadWithFallback = async (name) => {
          const tryUrl = async (url) => {
            // skinview3d v3 returns a Promise from loadSkin
            await viewer.loadSkin(url, { model: 'auto-detect' });
          };
          const candidates = [];
          if (name) candidates.push(skinUrl(name));
          if (name !== 'MHF_Steve') candidates.push(skinUrl('MHF_Steve'));
          candidates.push(localSteve); // local fallback works offline/file://
          for (const url of candidates) {
            try {
              await tryUrl(url);
              return true;
            } catch (e) { /* try next */ }
          }
          return false;
        };

        const timeout = new Promise(resolve => setTimeout(() => resolve('timeout'), 8000));
        const result = await Promise.race([loadWithFallback(playerSkinName), timeout]);
        if (result !== true) {
          try { viewer.dispose(); } catch (e) {}
          showSkinFallback(playerSkinName);
          return;
        }

        if (skinLoader) skinLoader.hidden = true;
        skinFallback.hidden = true;
        skinCanvas.hidden = false;
        if (skinCaption) skinCaption.textContent = '3D-скин Minecraft: крути мышкой или пальцем';
        fit();
      } catch (e) {
        showSkinFallback(playerSkinName);
      }
    };
    init3dSkin();

    const chars = () => [...st.text];
    const render = () => {
      const cs = chars(), cols = gradientColors(st.colors, cs.length);
      prev.innerHTML = cs.length ? cs.map((c, i) => `<span style="color:${cols[i]}">${Util.esc(c)}</span>`).join('') : '<span class="muted">пусто</span>';
      prev.style.fontWeight = st.b ? '800' : '500';
      prev.style.fontStyle = st.i ? 'italic' : 'normal';
      prev.style.textDecoration = [st.u && 'underline', st.s && 'line-through'].filter(Boolean).join(' ') || 'none';
      $('#tCount', app).textContent = `${cs.length} / ${CONFIG.titleMaxLength}`;
      $$('#tStyles button', app).forEach(b => b.classList.toggle('active', st[b.dataset.k]));
    };
    const renderColors = () => {
      colorsBox.innerHTML = st.colors.map((c, i) => `
        <div class="color-item"><input type="color" value="${c}" data-i="${i}" aria-label="Цвет ${i + 1}">
        ${st.colors.length > 1 ? `<button class="x" data-rm="${i}" aria-label="Убрать цвет">×</button>` : ''}</div>`).join('');
      $$('input[type=color]', colorsBox).forEach(inp => inp.oninput = () => { st.colors[+inp.dataset.i] = inp.value; render(); });
      $$('[data-rm]', colorsBox).forEach(b => b.onclick = () => { st.colors.splice(+b.dataset.rm, 1); renderColors(); render(); });
      $('#tAdd', app).disabled = st.colors.length >= 6;
    };
    const makeCode = () => {
      const cs = chars(), cols = gradientColors(st.colors, cs.length);
      const styles = (st.b ? '&l' : '') + (st.i ? '&o' : '') + (st.u ? '&n' : '') + (st.s ? '&m' : '');
      return cs.map((c, i) => '&#' + cols[i].slice(1).toUpperCase() + styles + c).join('');
    };
    $$('#tStyles button', app).forEach(b => b.onclick = () => { st[b.dataset.k] = !st[b.dataset.k]; render(); });
    $('#tText', app).oninput = e => { st.text = e.target.value; render(); };
    $('#tAdd', app).onclick = () => { st.colors.push(st.colors[st.colors.length - 1]); renderColors(); render(); };
    $('#tMake', app).onclick = () => {
      if (!chars().length) return UI.toast('Введите текст титула', 'err');
      codeInp.value = makeCode();
      codeInp.classList.remove('flash'); void codeInp.offsetWidth; codeInp.classList.add('flash');
      if (me) { const saved = Store.get('titles_' + me.id, []); saved.unshift({ code: codeInp.value, text: st.text, colors: st.colors.slice(), created: Date.now() }); Store.set('titles_' + me.id, saved.slice(0, 10)); }
      UI.toast('Титул создан');
    };
    $('#tCopy', app).onclick = () => {
      if (!codeInp.value) return UI.toast('Сначала создайте титул', 'err');
      (navigator.clipboard ? navigator.clipboard.writeText(codeInp.value) : Promise.reject())
        .then(() => UI.toast('Код скопирован')).catch(() => { codeInp.select(); UI.toast('Выделено — нажмите Ctrl+C'); });
    };
    renderColors(); render();
  },

  /* ================= МЕДИА ================= */
  media() {
    const me = Auth.current(), all = DB.media();
    const count = s => all.filter(m => m.status === s).length;
    const paid = all.filter(m => m.status === 'accepted').reduce((a, m) => a + (m.reward || 0), 0);
    const mult = mediaMultiplier(me);
    const mine = me ? all.filter(m => m.userId === me.id).sort((a, b) => b.created - a.created) : [];
    const stl = { new: 'На проверке', accepted: 'Принята', rejected: 'Отклонена' };
    const app = Pages.view(`
      ${Pages.head('Медиа-программа', 'Снимаешь контент?', '')}
      <p class="lead">Кидай свои ТикТок-видосы и YouTube Shorts про сервер — мы посчитаем просмотры и выдадим награду: <b>1 просмотр = 1 Фростикс</b>. Чем дольше не снимал — тем выше множитель неактивности (до <b>x2.0</b>)! Обязательно укажи в видео хештег <b>#frostrix</b>.</p>
      <div class="stats5">
        <div class="stat"><b data-count="${count('new')}">0</b><span>Активных</span></div>
        <div class="stat"><b data-count="${count('accepted')}">0</b><span>Успешных</span></div>
        <div class="stat"><b data-count="${count('rejected')}">0</b><span>Отклонённых</span></div>
        <div class="stat"><b data-count="${paid}">0</b><span>Фростиксов выплачено</span></div>
        <div class="stat stat-gold"><b>x${mult.toFixed(1)}</b><span>Множитель · обновлено только что</span></div>
      </div>
      <div class="panel">
        <form class="form" id="mForm">
          <label>Твой ник<input name="nick" value="${Util.esc(me ? me.nick : '')}" ${me ? 'readonly' : ''} placeholder="Войдите, чтобы отправить заявку"></label>
          <div class="field-label">Ссылки на видео <span class="muted">макс. 5</span></div>
          <div id="links" class="links"></div>
          <button type="button" class="btn btn-ghost btn-sm" id="addLink">+ Добавить ссылку</button>
          <p class="muted small">Принимаются обычные, короткие и мобильные ссылки YouTube и TikTok. Дубли удаляются автоматически. <a href="#" data-legal="media">Условия программы</a>.</p>
          <div id="checkRes" class="check-res"></div>
          <div class="btn-row">
            <button class="btn btn-primary">Отправить на проверку</button>
            <button type="button" class="btn btn-ghost" id="quick">Быстро проверить ссылки</button>
          </div>
        </form>
      </div>
      ${mine.length ? `<div class="panel"><h2>Мои заявки</h2>${mine.map(m => `
        <div class="row-static"><span>${Util.date(m.created)} · ${m.links.length} шт.</span>
        <span>${m.status === 'accepted' ? `<b>+${Util.num(m.reward)}</b> ` : ''}<span class="status st-${m.status}">${stl[m.status]}</span></span></div>`).join('')}</div>` : ''}`);
    UI.counters(app);

    const box = $('#links', app); let n = 1;
    const addRow = () => {
      const d = document.createElement('div'); d.className = 'link-row';
      d.innerHTML = `<input placeholder="https://www.youtube.com/shorts/…" autocomplete="off"><button type="button" class="x" aria-label="Убрать">×</button>`;
      d.querySelector('.x').onclick = () => { if (box.children.length > 1) { d.remove(); $('#addLink', app).disabled = false; } else d.querySelector('input').value = ''; };
      box.appendChild(d);
    };
    addRow();
    $('#addLink', app).onclick = e => { if (box.children.length < 5) addRow(); if (box.children.length >= 5) e.target.disabled = true; };
    const values = () => $$('input', box).map(i => i.value.trim()).filter(Boolean);
    const analyse = () => {
      const known = new Set(DB.media().flatMap(m => m.links.map(l => l.key))), seen = new Set();
      return values().map(u => {
        const p = parseLink(u);
        if (!p) return { u, ok: false, msg: 'Не похоже на ссылку YouTube или TikTok' };
        if (seen.has(p.key)) return { u, ok: false, msg: 'Дубль в этой заявке' };
        seen.add(p.key);
        if (known.has(p.key)) return { u, ok: false, msg: 'Это видео уже отправлено' };
        return { u, ok: true, p, msg: p.platform + ': всё в порядке' };
      });
    };
    $('#quick', app).onclick = () => {
      const r = analyse(), out = $('#checkRes', app);
      out.innerHTML = r.length ? r.map(x => `<div class="chk ${x.ok ? 'good' : 'bad'}"><i>${x.ok ? '✓' : '✕'}</i><span>${Util.esc(x.msg)}<small>${Util.esc(x.u.slice(0, 60))}</small></span></div>`).join('') : '<div class="chk bad"><i>✕</i><span>Добавь хотя бы одну ссылку</span></div>';
    };
    $('#mForm', app).onsubmit = e => {
      e.preventDefault();
      if (!Auth.require()) return;
      const r = analyse();
      if (!r.length) return UI.toast('Добавь хотя бы одну ссылку', 'err');
      const bad = r.find(x => !x.ok);
      if (bad) { $('#quick', app).click(); return UI.toast(bad.msg, 'err'); }
      const list = DB.media();
      list.push({ id: Util.uid(), userId: me.id, nick: me.nick, links: r.map(x => ({ url: x.u, platform: x.p.platform, key: x.p.key, views: null })), status: 'new', reward: 0, created: Date.now() });
      DB.saveMedia(list); UI.toast('Заявка отправлена модератору'); Pages.media();
    };
  },

  /* ================= ЧСП ================= */
  csp() {
    const list = DB.blacklist().slice().sort((a, b) => b.created - a.created);
    const canDel = Auth.can('moder');
    const app = Pages.view(`
      ${Pages.head('Список проекта', 'ЧСП-игроки', `Игроки, внесённые в чёрный список проекта. Всего записей: ${list.length}.`,
        Auth.can('helper') ? '<button class="btn btn-primary" id="addBl">Добавить игрока</button>' : '')}
      <div class="panel table-wrap">
        <table class="table">
          <thead><tr><th>Игрок</th><th>Причина</th><th>Дата бана</th><th>Модератор</th><th>Связанные аккаунты</th>${canDel ? '<th></th>' : ''}</tr></thead>
          <tbody>${list.length ? list.map(b => `
            <tr><td><span class="player-cell">${Head.img(b.nick, 38)}<b>${Util.esc(b.nick)}</b></span></td>
            <td>${Util.esc(b.reason)}</td><td>${Util.date(b.created)}</td><td>${Util.esc(b.by)}</td>
            <td>${b.linked && b.linked.length ? b.linked.map(Util.esc).join(', ') : '—'}</td>
            ${canDel ? `<td><button class="link-btn" data-del="${b.id}">Убрать</button></td>` : ''}</tr>`).join('')
            : '<tr><td colspan="6" class="empty">Список пуст — это хорошая новость.</td></tr>'}</tbody>
        </table>
      </div>`);
    $$('[data-del]', app).forEach(b => b.onclick = () => {
      if (!confirm('Убрать игрока из ЧСП?')) return;
      DB.saveBlacklist(DB.blacklist().filter(x => x.id !== b.dataset.del)); UI.toast('Игрок убран из списка'); Pages.csp();
    });
    const add = $('#addBl', app);
    if (add) add.onclick = () => {
      const m = UI.modal('Добавить в ЧСП', `<form class="form" id="bForm">
        <label>Ник игрока<input name="nick" required maxlength="16"></label>
        <label>Причина<input name="reason" required maxlength="140" placeholder="Например: запрещённое ПО (2.4)"></label>
        <label>Связанные аккаунты <span class="muted">через запятую, необязательно</span><input name="linked"></label>
        <button class="btn btn-primary btn-block">Внести в список</button></form>`);
      $('#bForm', m).onsubmit = e => {
        e.preventDefault(); const f = new FormData(e.target), l = DB.blacklist();
        l.push({ id: Util.uid(), nick: f.get('nick').trim(), reason: f.get('reason').trim(), by: Auth.current().nick, created: Date.now(),
          linked: f.get('linked').split(',').map(s => s.trim()).filter(Boolean) });
        DB.saveBlacklist(l); UI.closeModal(); UI.toast('Игрок добавлен в ЧСП'); Pages.csp();
      };
    };
  },

  /* ================= МОДЫ ================= */
  mods() {
    const data = DB.mods();
    const count = key => data[key].reduce((n, g) => n + g.mods.length, 0);
    const desc = d => !d ? '' : d.startsWith('http')
      ? `<span class="mod-rule-desc">Подробнее: ${modLinkify(d)}</span>`
      : `<span class="mod-rule-desc">${modLinkify(d)}</span>`;
    const rows = key => data[key].map(g => `
      <tr data-row data-mod-text="${Util.esc((g.title + ' ' + g.desc + ' ' + g.mods.join(' ')).toLowerCase())}">
        <td class="mod-rule"><span class="mod-dot">•</span> ${modLinkify(g.title)}${desc(g.desc)}</td>
        <td class="mod-names">${g.mods.map(m => `<span class="mod-name">${Util.esc(m)}</span>`).join(', ') || '<span class="muted">—</span>'}</td>
      </tr>`).join('') || `<tr><td colspan="2" class="empty">Записей пока нет.</td></tr>`;
    const article = (data.text || MODS_DEFAULT.text).map(p => {
      if (p.startsWith('**Исключение')) {
        return `<p class="mod-note"><b>Исключение</b> — смена талисманов во второстепенной руке. Подробнее узнать можно — <a href="${MODS_EXCEPTION_LINK}" target="_blank" rel="noopener">тут (нажми на меня)</a></p>`;
      }
      if (p.startsWith('•')) return `<p class="mod-bullet">${Util.esc(p)}</p>`;
      return `<p class="${p.startsWith('Если Вы') ? 'mod-note' : ''}">${Util.esc(p)}</p>`;
    }).join('');
    const app = Pages.view(`
      ${Pages.head('Информация для пользователей', 'Список запрещённых модификаций', 'Какие моды можно использовать на Frostrix, а какие — нет.')}
      <div class="mods-toolbar">
        <label class="mod-search"><span aria-hidden="true">⌕</span><input id="modSearch" type="search" placeholder="Найти мод или правило" autocomplete="off"></label>
        <span class="mods-updated"><i></i>Последнее обновление: <b>${modDate(data.updatedAt)}</b></span>
        <span class="mod-count" id="modCount"></span>
      </div>
      <div class="mod-jump">
        <button data-jump="modAllowed">Разрешённые <span>${count('allowed')}</span></button>
        <button data-jump="modBanned">Запрещённые <span>${count('banned')}</span></button>
        <button data-jump="modFunc">Запрещенный функционал</button>
      </div>
      <div class="mod-note-box"><b>Примечание</b><p>${Util.esc(data.note || MODS_NOTE)} <a href="${CONFIG.reportBot}" target="_blank" rel="noopener">Подать апелляцию</a></p></div>

      <section class="mod-section" id="modAllowed">
        <h2 class="mod-section-title allowed"><span>Разрешённые моды</span><small>${count('allowed')} модов · ${data.allowed.length} правил</small></h2>
        <div class="mod-table-wrap"><table class="mod-table allowed">
          <thead><tr><th>Примечание</th><th>Моды</th></tr></thead><tbody>${rows('allowed')}</tbody>
        </table></div>
      </section>

      <section class="mod-section" id="modBanned">
        <h2 class="mod-section-title banned"><span>Запрещённые моды</span><small>${count('banned')} модов · ${data.banned.length} правил</small></h2>
        <div class="mod-table-wrap"><table class="mod-table banned">
          <thead><tr><th>Примечание</th><th>Моды</th></tr></thead><tbody>${rows('banned')}</tbody>
        </table></div>
      </section>

      <section class="mod-section mod-article" id="modFunc">
        <h2 class="mod-section-title"><span>Запрещенный функционал</span></h2>
        <div class="mod-article-body">${article}</div>
        <blockquote class="mod-quote">Последнее обновление: <b>${modDate(data.updatedAt)}</b><br>Статья может быть отредактирована администрацией без уведомления пользователей.</blockquote>
      </section>`);

    const applyFilter = () => {
      const q = $('#modSearch', app).value.trim().toLowerCase();
      let found = 0;
      $$('[data-row]', app).forEach(r => {
        const ok = !q || (r.dataset.modText || '').includes(q);
        r.hidden = !ok;
        if (ok) found++;
      });
      $$('.mod-section').forEach(s => {
        const rows = $$('[data-row]', s);
        s.hidden = rows.length > 0 && rows.every(r => r.hidden);
      });
      $('#modCount', app).textContent = q ? `Найдено записей: ${found}` : `${count('allowed') + count('banned')} модов · ${data.allowed.length + data.banned.length} правил`;
    };
    $('#modSearch', app).oninput = applyFilter;
    $$('[data-jump]', app).forEach(b => b.onclick = () => {
      $('#' + b.dataset.jump, app).scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    applyFilter();
    return app;
  },

  /* ================= ИДЕИ / НЕДОЧЁТЫ ================= */
  ideas(tab = 'idea') {
    const all = DB.ideas(), me = Auth.current(), mod = Auth.can('moder');
    const cnt = { idea: all.filter(i => i.type === 'idea' && i.status === 'open').length, bug: all.filter(i => i.type === 'bug' && i.status === 'open').length, fixed: all.filter(i => i.status === 'fixed').length };
    const list = all.filter(i => tab === 'fixed' ? i.status === 'fixed' : i.type === tab && i.status === 'open').sort((a, b) => b.created - a.created);
    const empty = { idea: 'Пока нет идей. Предложи первую.', bug: 'Пока нет недочётов в работе', fixed: 'Исправленных пунктов пока нет' }[tab];
    const app = Pages.view(`
      ${Pages.head('Обратная связь', 'Есть идея или нашёл недочёт?', `Предложи улучшение здесь или сообщи о проблеме через <a href="${CONFIG.reportBot}" target="_blank" rel="noopener">бота обращений</a>.`,
        '<button class="btn btn-primary" id="newIdea">Отправить</button>')}
      <div class="stats3">
        <div class="stat"><b data-count="${cnt.idea}">0</b><span>Идей</span></div>
        <div class="stat"><b data-count="${cnt.bug}">0</b><span>Недочётов</span></div>
        <div class="stat stat-gold"><b data-count="${cnt.fixed}">0</b><span>Выполнено</span></div>
      </div>
      <div class="seg seg-wide" id="ideaTabs">
        <button data-t="idea" class="${tab === 'idea' ? 'active' : ''}">Идеи</button>
        <button data-t="bug" class="${tab === 'bug' ? 'active' : ''}">Недочёты</button>
        <button data-t="fixed" class="${tab === 'fixed' ? 'active' : ''}">Исправленные</button>
      </div>
      <div class="feed">
        ${list.length ? list.map(i => {
          const authorUser = DB.users().find(u => u.id === i.authorId) || DB.users().find(u => u.nick.toLowerCase() === String(i.author).toLowerCase());
          const authorView = authorUser
            ? `<a class="idea-author" href="#/profile/${encodeURIComponent(authorUser.id)}">${Head.img(authorUser.nick, 38)}<span>${Util.esc(i.author)}</span></a>`
            : `<span class="idea-author">${Head.img(i.author, 38)}<span>${Util.esc(i.author)}</span></span>`;
          return `
          <article class="fcard">
            <div class="fhead"><div class="idea-author-line">${authorView}<span class="muted">#${i.id}</span></div><span class="muted">${Util.dateTime(i.created)}</span></div>
            <p>${Util.nl2br(i.text)}</p>
            <div class="ffoot">
              <span class="tag ${i.status === 'fixed' ? 'tag-ok' : ''}">${i.status === 'fixed' ? 'Исправлено' : i.type === 'bug' ? 'Недочёт' : 'Идея'}</span>
              ${mod ? `<span>${i.status === 'open' ? `<button class="link-btn ok" data-fix="${i.id}">Отметить исправленным</button>` : `<button class="link-btn ok" data-reopen="${i.id}">Вернуть в работу</button>`}<button class="link-btn" data-del="${i.id}">Удалить</button></span>` : ''}
            </div>
          </article>`;
        }).join('') : `<div class="empty panel">${empty}</div>`}
      </div>`);
    UI.counters(app);
    $$('#ideaTabs button', app).forEach(b => b.onclick = () => Pages.ideas(b.dataset.t));
    const setStatus = (id, st) => { const l = DB.ideas(); l.find(x => x.id === +id).status = st; DB.saveIdeas(l); Pages.ideas(tab); };
    $$('[data-fix]', app).forEach(b => b.onclick = () => { setStatus(b.dataset.fix, 'fixed'); UI.toast('Отмечено как исправленное'); });
    $$('[data-reopen]', app).forEach(b => b.onclick = () => setStatus(b.dataset.reopen, 'open'));
    $$('[data-del]', app).forEach(b => b.onclick = () => {
      if (!confirm('Удалить запись?')) return;
      DB.saveIdeas(DB.ideas().filter(x => x.id !== +b.dataset.del)); UI.toast('Запись удалена'); Pages.ideas(tab);
    });
    $('#newIdea', app).onclick = () => {
      if (!Auth.require()) return;
      const m = UI.modal('Идея или недочёт', `<form class="form" id="iForm">
        <div class="seg" id="typeSeg"><button type="button" data-v="idea" class="active">Идея</button><button type="button" data-v="bug">Недочёт</button></div>
        <label>Опиши подробно<textarea name="text" rows="6" required maxlength="2000" placeholder="Что предлагаешь или что сломалось? Для недочёта укажи команду и координаты."></textarea></label>
        <button class="btn btn-primary btn-block">Отправить</button></form>`, { wide: true });
      let type = 'idea';
      $$('#typeSeg button', m).forEach(b => b.onclick = () => { type = b.dataset.v; $$('#typeSeg button', m).forEach(x => x.classList.toggle('active', x === b)); });
      $('#iForm', m).onsubmit = e => {
        e.preventDefault(); const l = DB.ideas(), id = l.reduce((a, x) => Math.max(a, x.id), 0) + 1;
        l.push({ id, type, status: 'open', author: me.nick, authorId: me.id, created: Date.now(), text: new FormData(e.target).get('text').trim() });
        DB.saveIdeas(l); UI.closeModal(); UI.toast('Отправлено, спасибо!'); Pages.ideas(type);
      };
    };
  },

  /* ================= ТОПЫ (слайдер) ================= */
  tops() {
    let idx = 0, mode = 'rating', dir = 1;
    const app = Pages.view(`
      ${Pages.head('Рейтинг сервера', 'Лучшие игроки Frostrix', 'Три главных рейтинга сервера. Лента переключается автоматически раз в 15 секунд.')}
      <div class="panel carousel carousel-luxe" id="topCarousel">
        <div class="car-top">
          <div class="seg" id="modeSeg"><button data-m="rating" class="active">Рейтинг</button><button data-m="rewards">Награды</button></div>
          <div class="car-nav"><button id="prev" aria-label="Назад">‹</button><span class="dots" id="dots"></span><button id="next" aria-label="Вперёд">›</button></div>
        </div>
        <div class="car-timer"><i id="timerBar"></i></div>
        <div class="car-stage" id="stage"></div>
      </div>`);

    // Меч встроен data-URI: при переключении слайдов не бывает подмены и повторной загрузки
    const swordSrc = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADgAAAA4CAYAAACohjseAAABKklEQVR42u3ZOQvCQBAFYEtLD+xFi2AlARsjiIgWsVBs7AQr2xR29vndq6AZnuJo1Fy7vIFHYIuQj8mwOWo1FotVqTLGVDarwcx8CoEEloiKz/HL9BstiXXA8ApLogObEnawyl2LjpHE6g4SaCNQQ20Xa4mGwvMQSGBOWwDOF6JwHbcD7ZwEEpghar/bSxCF62lQBBL45l3sWxRCfM+TbCZTybeoTIC4T2GcATrfQW12NGyRqMxvUSeBzndQ6yY+aSAKLz5vFIEEpgRiikQRSOCfD895owgk8CnDbs8kOYx8CUK0bcKKGSTQRiCiTsu5RLtgXMfkjSXQeeDzJ4nwfgzGgUT7L5AmGpxAAn8APs7L76giQ6DzwE69bZLc5qMJRwIJLB3IYrEKrQuqTBKScGoERAAAAABJRU5ErkJggg==';
    const icons = {
      kills: `<img class="board-icon-img board-icon-sword" src="${swordSrc}" alt="Меч" width="56" height="56">`,
      online: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2"/><path d="M12 7v5.3l3.6 2.1"/><path d="M19.6 4.4l.6-1.7.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6z" fill="currentColor" stroke="none"/></svg>`,
      frostix: `<img class="board-icon-img" src="assets/frostix-coin-small.png" alt="Фростикс" width="56" height="56">`
    };
    const accents = {
      kills: ['#ff7a59', '#ffb067', '255,122,89', '255,176,103'],
      online: ['#4aa8ff', '#7fd0ff', '74,168,255', '127,208,255'],
      frostix: ['#56c9e8', '#9d7bff', '86,201,232', '157,123,255']
    };
    const kicker = { kills: 'Бои и победы', online: 'Время в игре', frostix: 'Медиа и награды' };
    const crown = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 7l4.7 4.2L12 4l4.3 7.2L21 7l-2 12H5L3 7z"/></svg>`;
    const gift = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9C8 9 6 8 6 6s3-2 4 0c.6 1.2 2 3 2 3zm0 0c4 0 6-1 6-3s-3-2-4 0c-.6 1.2-2 3-2 3z"/></svg>`;

    // Заранее декодируем оба значка, чтобы при переключении не было мелькания
    const swordPre = new Image(); swordPre.src = swordSrc;
    const coinPre = new Image(); coinPre.src = 'assets/frostix-coin-small.png';

    const stage = $('#stage', app), bar = $('#timerBar', app), carousel = $('#topCarousel', app);
    let liveTops = TOPS.map(t => ({ ...t, live: false })); // пока грузим API — показываем демо

    const board = (animate = true) => {
      if (idx >= liveTops.length) idx = 0;
      const b = liveTops[idx], a = accents[b.id] || accents.frostix;
      carousel.style.setProperty('--accent', a[0]);
      carousel.style.setProperty('--accent2', a[1]);
      carousel.style.setProperty('--accent-rgb', a[2]);
      carousel.style.setProperty('--accent2-rgb', a[3]);
      const max = b.rows.reduce((m, r) => Math.max(m, r[1]), 1) || 1;
      const valCell = r => `<div class="val-main"><em>${Util.num(r[1])}</em><span>${b.unit}</span></div><div class="val-bar"><i style="width:${Math.max(6, Math.round(r[1] / max * 100))}%"></i></div>`;
      const rewardCell = r => `<div class="reward-in"><span class="reward-ico">${gift}</span><span class="txt">${Util.esc(r[2])}</span></div>`;

      stage.innerHTML = `<div class="board ${animate ? (dir > 0 ? 'in-next' : 'in-prev') : ''}">
        <div class="board-hero">
          <span class="board-badge"><span class="board-icon">${icons[b.id] || ''}</span></span>
          <div class="board-titles">
            <span class="board-kicker">${kicker[b.id] || ''}</span>
            <h2>${b.title}</h2>
            <p class="muted">${b.sub}</p>
          </div>
          <span class="board-count">${b.live ? 'Данные с сервера' : 'ТОП-10 игроков'}</span>
        </div>
        <div class="table-wrap luxe-table-wrap">
          <table class="table luxe-table ${mode === 'rewards' ? 'mode-rewards' : ''}">
            <thead><tr>
              <th class="c-rank">Место</th>
              <th>Игрок</th>
              <th class="c-val">${mode === 'rewards' ? 'Награда' : 'Показатель'}</th>
              <th class="c-reward">${mode === 'rewards' ? 'Показатель' : 'Награда'}</th>
            </tr></thead>
            <tbody>${b.rows.map((r, i) => `
              <tr class="luxe-row rr${i + 1}" style="animation-delay:${i * 35}ms">
                <td class="c-rank"><span class="medal">${i === 0 ? crown : i + 1}</span></td>
                <td class="c-player"><div class="player-cell">${Head.img(r[0], 40)}<span class="player-meta"><b>${Util.esc(r[0])}</b>${i === 0 ? '<span class="crown-tag">Лидер рейтинга</span>' : '<span class="player-caption">Участник рейтинга</span>'}</span></div></td>
                <td class="c-val">${mode === 'rewards' ? rewardCell(r) : valCell(r)}</td>
                <td class="c-reward">${mode === 'rewards' ? valCell(r) : rewardCell(r)}</td>
              </tr>`).join('')}</tbody>
          </table>
        </div>
        ${b.note ? `<p class="muted small board-note">* ${b.note}</p>` : ''}
        ${b.live && b.updatedAt ? `<p class="muted small board-note">Обновлено: ${new Date(b.updatedAt).toLocaleString('ru-RU')}</p>` : ''}
      </div>`;
      $('#dots', app).innerHTML = liveTops.map((t, i) => `<i class="${i === idx ? 'on' : ''}" data-i="${i}" title="${Util.esc(t.title)}"></i>`).join('');
      $$('#dots i', app).forEach(d => d.onclick = () => go(+d.dataset.i > idx ? 1 : -1, +d.dataset.i));
    };
    const timer = () => {
      clearTimeout(Pages._topsTimer);
      bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = 'timer 15s linear';
      Pages._topsTimer = setTimeout(() => go(1), 15000);
    };
    const go = (d, to) => { dir = d; idx = to !== undefined ? to : (idx + d + liveTops.length) % liveTops.length; board(); timer(); };
    $('#prev', app).onclick = () => go(-1);
    $('#next', app).onclick = () => go(1);
    $$('#modeSeg button', app).forEach(b => b.onclick = () => { mode = b.dataset.m; $$('#modeSeg button', app).forEach(x => x.classList.toggle('active', x === b)); dir = 1; board(); });
    board(); timer();

    // Подтягиваем реальные данные с сервера и обновляем ленту без перезагрузки
    TopsAPI.load().then(tops => {
      if (!tops || !tops.length) return;
      const activeId = liveTops[idx]?.id;
      liveTops = tops;
      idx = Math.max(0, tops.findIndex(t => t.id === activeId));
      board(false); // обновляем данные без повторной анимации и без перезапуска таймера
    });
  },

  /* ================= СТАТЬ HELPER ================= */
  helper() {
    const me = Auth.current();
    const pending = me && DB.apps().some(a => a.userId === me.id && a.status === 'new');
    const app = Pages.view(`
      ${Pages.head('Команда Frostrix', 'Заявка на Helper', 'Расскажи о себе и покажи, как бы ты помогал игрокам в сложных ситуациях. Ответы попадут только администрации.')}
      <div class="panel panel-gold before"><h2>Перед отправкой</h2><ul class="checks">${HELPER_BEFORE.map(t => `<li>${Util.esc(t)}</li>`).join('')}</ul></div>
      ${!me ? '<div class="panel empty">Подать заявку могут только зарегистрированные игроки. <a href="#" id="loginLink">Войти или создать аккаунт</a></div>'
      : pending ? '<div class="panel empty">Ваша заявка на рассмотрении. Решение появится в профиле.</div>'
      : `<form id="hForm" class="form hform">
        <div class="panel">
          <div class="sec-h"><span>01</span><h2>О тебе</h2></div>
          <div class="grid2">
            <label>Игровой никнейм *<input name="nick" value="${Util.esc(me.nick)}" required></label>
            <label>Возраст *<input name="age" type="number" min="10" max="99" required></label>
            <label>Telegram для связи *<input name="tg" placeholder="@username" required></label>
            <label>Почта для связи *<input name="mail" type="email" required></label>
            <label>Часовой пояс *<select name="tz" required><option value="">Выбери ответ</option>${TIMEZONES.map(t => `<option>${t}</option>`).join('')}</select></label>
            <label>Играли ли вы с читами? *<select name="cheats" required><option value="">Выбери ответ</option><option>Нет</option><option>Да</option></select></label>
          </div>
          <label>Расскажите о себе * <span class="muted" id="wc">Не менее 30 слов · 0</span><textarea name="about" rows="5" required></textarea></label>
        </div>
        <div class="panel">
          <div class="sec-h"><span>02</span><h2>Ситуации и правила</h2></div>
          <p class="muted">Ответь своими словами. Нам важнее ход мыслей, чем короткие заученные фразы.</p>
          ${HELPER_QUESTIONS.map((q, i) => `<label class="q"><span><i>${i + 1}</i>${Util.esc(q)} *</span><textarea name="q${i}" rows="2" required></textarea></label>`).join('')}
        </div>
        <label class="check"><input type="checkbox" name="consent" required><span>Подтверждаю, что ответы мои и указанный адрес почты принадлежит мне. Согласен на обработку данных для рассмотрения заявки.</span></label>
        <button class="btn btn-primary btn-lg">Отправить заявку →</button>
      </form>`}`);
    const ll = $('#loginLink', app); if (ll) ll.onclick = e => { e.preventDefault(); Auth.openModal(); };
    const f = $('#hForm', app);
    if (f) {
      const about = f.elements.about, wc = $('#wc', app);
      about.oninput = () => { const n = Util.words(about.value); wc.textContent = `Не менее 30 слов · ${n}`; wc.classList.toggle('okc', n >= 30); };
      f.onsubmit = e => {
        e.preventDefault();
        if (Util.words(about.value) < 30) { about.focus(); return UI.toast('В рассказе о себе нужно не менее 30 слов', 'err'); }
        const d = Object.fromEntries(new FormData(f)); const answers = HELPER_QUESTIONS.map((q, i) => ({ q, a: d['q' + i] }));
        const l = DB.apps();
        l.push({ id: Util.uid(), userId: me.id, nick: d.nick, age: d.age, tg: d.tg, mail: d.mail, tz: d.tz, cheats: d.cheats, about: d.about, answers, status: 'new', created: Date.now() });
        DB.saveApps(l); UI.toast('Заявка отправлена'); Pages.helper();
      };
    }
  },

  /* ================= АПЕЛЛЯЦИИ НА РАЗБАН ================= */
  appeals() {
    const me = Auth.current();
    const all = DB.appeals().slice().sort((a, b) => b.created - a.created);
    const mine = me ? all.filter(a => a.userId === me.id) : all;
    const st = { new: 'На проверке', accepted: 'Разбанен', rejected: 'Отклонена' };
    const app = Pages.view(`
      ${Pages.head('Поддержка игроков', 'Апелляция на разбан', 'Если вы считаете, что блокировка была ошибочной — опишите ситуацию. Обращение рассмотрит администрация проекта.')}
      <div class="appeal-layout">
        <aside class="panel panel-gold appeal-info">
          <div class="sec-h"><span>!</span><h2>Перед отправкой</h2></div>
          <ul class="checks">${APPEAL_TIPS.map(t => `<li>${Util.esc(t)}</li>`).join('')}</ul>
          <p class="muted small">Апелляция не гарантирует разбан. Решение принимает администрация на основании правил проекта и предоставленных доказательств. Срок рассмотрения — до 5 календарных дней.</p>
          <a class="btn btn-ghost btn-sm" href="${CONFIG.reportBot}" target="_blank" rel="noopener">Связаться с поддержкой ↗</a>
        </aside>
        <form class="panel form appeal-form" id="appealForm">
          <div class="sec-h"><span>01</span><h2>О блокировке</h2></div>
          <div class="grid2">
            <label>Игровой ник *<input name="nick" value="${Util.esc(me ? me.nick : '')}" maxlength="32" required placeholder="Ник, который был заблокирован"></label>
            <label>Причина бана *<select name="reason" required><option value="">Выберите причину</option>${APPEAL_REASONS.map(r => `<option value="${Util.esc(r)}">${Util.esc(r)}</option>`).join('')}</select></label>
            <label>Дата бана <span class="muted">если известна</span><input name="date" type="date"></label>
            <label>Контакт в Telegram *<input name="contact" maxlength="60" required placeholder="@username"></label>
          </div>
          <label>Уточнение причины <span class="muted">если выбрано «Другое»</span><input name="reasonDetail" maxlength="200" placeholder="Кратко уточните"></label>
          <label>Почему вы считаете бан ошибочным? * <span class="muted small" id="appealWords">Минимум ${APPEAL_MIN_WORDS} слов · 0</span>
            <textarea name="text" rows="7" required placeholder="Опишите, что произошло, когда вас заблокировали и почему, по вашему мнению, это было несправедливо. Укажите доказательства, если они есть."></textarea></label>
          <label>Ссылка на видео или скриншот <span class="muted">необязательно</span><input name="proof" type="url" placeholder="https://..."></label>
          <label class="check"><input type="checkbox" name="truth" required><span>Подтверждаю, что сведения указаны правдиво. Понимаю, что повторные апелляции без новых доказательств могут не рассматриваться.</span></label>
          <button class="btn btn-primary btn-lg">Отправить апелляцию →</button>
        </form>
      </div>
      <div class="panel">
        <div class="panel-head"><div><h2>${me ? 'Мои апелляции' : 'Апелляции с этого браузера'}</h2>
          <p class="muted">${me ? 'Заявки, отправленные с вашего аккаунта на сайте.' : 'Войдите в аккаунт, чтобы видеть только свои заявки.'}</p></div>
          <span class="appeal-count">${mine.length}</span></div>
        ${mine.length ? mine.map(a => `
          <article class="appeal-card">
            <div class="appeal-card-head"><div><b>${Util.esc(a.nick)}</b><span class="muted"> · ${Util.esc(a.reason)}${a.reasonDetail ? ' · ' + Util.esc(a.reasonDetail) : ''}</span></div>
              <span class="status st-${a.status}">${st[a.status]}</span></div>
            <div class="muted small">${Util.dateTime(a.created)}${a.date ? ' · дата бана: ' + Util.esc(a.date) : ''}${a.contact ? ' · ' + Util.esc(a.contact) : ''}</div>
            <p>${Util.nl2br(a.text)}</p>
            ${a.proof ? `<div class="appeal-proof"><a href="${Util.esc(a.proof)}" target="_blank" rel="noopener">Открыть приложенное доказательство ↗</a></div>` : ''}
            ${a.answer ? `<div class="appeal-answer"><b>Ответ администрации</b><p>${Util.nl2br(a.answer)}</p></div>` : ''}
          </article>`).join('') : '<div class="empty">Апелляций пока нет. Заполните форму выше, если считаете бан ошибочным.</div>'}
      </div>`);

    const f = $('#appealForm', app), wc = $('#appealWords', app);
    f.elements.text.oninput = () => {
      const n = Util.words(f.elements.text.value);
      wc.textContent = `Минимум ${APPEAL_MIN_WORDS} слов · ${n}`;
      wc.classList.toggle('okc', n >= APPEAL_MIN_WORDS);
    };
    f.onsubmit = e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      d.nick = String(d.nick || '').trim();
      d.contact = String(d.contact || '').trim();
      d.text = String(d.text || '').trim();
      d.reasonDetail = String(d.reasonDetail || '').trim();
      d.proof = String(d.proof || '').trim();
      if (!d.nick) return UI.toast('Укажите игровой ник', 'err');
      if (d.reason === 'Другое' && !d.reasonDetail) return UI.toast('Уточните причину бана', 'err');
      if (Util.words(d.text) < APPEAL_MIN_WORDS) return UI.toast(`Нужно не менее ${APPEAL_MIN_WORDS} слов в описании`, 'err');
      if (d.proof && !/^https?:\/\//i.test(d.proof)) return UI.toast('Ссылка на доказательство должна начинаться с http:// или https://', 'err');
      const list = DB.appeals();
      if (list.some(a => a.nick.toLowerCase() === d.nick.toLowerCase() && a.status === 'new')) {
        return UI.toast('У этого ника уже есть апелляция на проверке', 'err');
      }
      list.push({
        id: Util.uid(), userId: me ? me.id : null, nick: d.nick, reason: d.reason,
        reasonDetail: d.reasonDetail, date: d.date || '', contact: d.contact,
        text: d.text, proof: d.proof, status: 'new', answer: '',
        created: Date.now(), reviewed: null
      });
      DB.saveAppeals(list);
      UI.toast('Апелляция отправлена администрации');
      Pages.appeals();
    };
  },

  /* ================= КОМАНДА ПРОЕКТА ================= */
  team() {
    const avatar = p => p.avatar
      ? `<span class="head head-custom team-avatar" style="width:84px;height:84px"><img src="${Util.esc(p.avatar)}" width="84" height="84" alt="Аватар ${Util.esc(p.nick)}" loading="lazy" decoding="async" onerror="Head.fail(this)" data-nick="${Util.esc(p.nick)}"></span>`
      : Head.img(p.nick, 84);
    return Pages.view(`
      ${Pages.head('О проекте', 'Команда Frostrix', 'Владельцы проекта — люди, которые принимают ключевые решения по развитию сервера.')}
      <div class="panel team-note"><b>Состав команды</b><p class="muted">${Util.esc(TEAM_NOTE)}</p></div>
      <div class="team-grid">
        ${TEAM.owners.map((p, i) => `
          <article class="panel team-card">
            <span class="team-num">${String(i + 1).padStart(2, '0')}</span>
            ${avatar(p)}
            <span class="chip">${Util.esc(p.role)}</span>
            <h3>${Util.esc(p.name)}</h3>
            <div class="team-nick">@${Util.esc(p.nick)}</div>
          </article>`).join('')}
      </div>`);
  },

  /* ================= ПРОФИЛЬ ================= */
  profile(userId = null) {
    const me = Auth.current();
    if (!me) { location.hash = '#/home'; return Auth.openModal(); }
    const target = userId ? DB.users().find(u => u.id === userId) : me;
    if (!target) { UI.toast('Профиль игрока не найден', 'err'); location.hash = '#/profile'; return; }
    const own = target.id === me.id;
    const lastSeen = own ? 'Сейчас в сети' : `Был(а) в сети ${Util.relativeTime(target.lastSeen || target.created)}`;
    if (!own) {
      const publicApp = Pages.view(`
        <div class="profile panel profile-public">
          ${Head.img(target.nick, 92)}
          <div><span class="chip">Профиль игрока</span><h1>${Util.esc(target.nick)}</h1>${roleBadge(target.role)}<p class="muted">На форуме с ${Util.date(target.created)}</p><p class="last-seen"><span class="offline-dot"></span>${lastSeen}</p></div>
          <a class="btn btn-ghost" href="#/ideas">К идеям</a>
        </div>`);
      return publicApp;
    }

    const apps = DB.apps().filter(a => a.userId === me.id), titles = Store.get('titles_' + me.id, []);
    const st = { new: 'На рассмотрении', accepted: 'Принята', rejected: 'Отклонена' };
    const app = Pages.view(`
      <div class="profile panel">
        ${Head.img(me.nick, 88)}
        <div><h1>${Util.esc(me.nick)}</h1>${roleBadge(me.role)}<p class="muted">На форуме с ${Util.date(me.created)}</p><p class="last-seen"><span class="online-dot"></span>Сейчас в сети</p></div>
        <button class="btn btn-ghost" id="logout">Выйти</button>
      </div>
      <div class="panel profile-settings">
        <div class="panel-head"><h2>Аватар профиля</h2><span class="tag">Настройки профиля</span></div>
        <p class="muted">Загрузи свою картинку — она будет отображаться в шапке, профиле и рядом с твоими идеями.</p>
        <div class="avatar-settings-row">
          ${Head.img(me.nick, 72)}
          <div class="avatar-settings-actions">
            <label class="btn btn-primary" for="avatarUpload">Выбрать аватар</label>
            <input id="avatarUpload" class="visually-hidden-file" type="file" accept="image/png,image/jpeg,image/webp">
            ${me.avatar ? '<button class="btn btn-ghost" id="removeAvatar" type="button">Убрать аватар</button>' : ''}
            <span class="muted small">PNG, JPG или WEBP · до 4 МБ</span>
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><h2>Конфиденциальность</h2><span class="tag">Безопасность аккаунта</span></div>
        <form class="form password-form" id="passwordForm" autocomplete="off">
          <label>Текущий пароль<input name="currentPass" type="password" required autocomplete="current-password" placeholder="Введи текущий пароль"></label>
          <label>Новый пароль<input name="nextPass" type="password" required minlength="6" autocomplete="new-password" placeholder="Не менее 6 символов"></label>
          <label>Повтори новый пароль<input name="repeatPass" type="password" required minlength="6" autocomplete="new-password" placeholder="Повтори новый пароль"></label>
          <div class="form-error" id="passwordError"></div>
          <button class="btn btn-primary" type="submit">Изменить пароль</button>
        </form>
        <p class="hint privacy-note">Важно: эта версия форума хранит аккаунты в локальном хранилище браузера. Изменение пароля сохранится в этом браузере и пока не синхронизируется с другими устройствами.</p>
      </div>
      <div class="panel"><h2>Мои заявки на Helper</h2>
        ${apps.length ? apps.map(a => `<div class="row-static"><span>${Util.date(a.created)}</span><span class="status st-${a.status}">${st[a.status]}</span></div>`).join('')
        : '<div class="empty">Заявок пока нет. <a href="#/helper">Подать заявку</a></div>'}</div>
      <div class="panel"><h2>Мои титулы</h2>
        ${titles.length ? titles.map(t => `<div class="row-static"><span class="mono">${Util.esc(t.code)}</span><button class="link-btn ok" data-copy="${Util.esc(t.code)}">Копировать</button></div>`).join('')
        : '<div class="empty">Вы ещё не создавали титулы. <a href="#/title">Открыть конструктор</a></div>'}</div>`);

    $('#logout', app).onclick = () => { Auth.logout(); App.refreshHeader(); UI.toast('Вы вышли из аккаунта'); location.hash = '#/home'; };
    $$('[data-copy]', app).forEach(b => b.onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy) : Promise.reject()).then(() => UI.toast('Код скопирован')).catch(() => UI.toast('Не удалось скопировать', 'err')); });

    const avatarInput = $('#avatarUpload', app);
    avatarInput.onchange = async () => {
      const file = avatarInput.files && avatarInput.files[0];
      if (!file) return;
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { UI.toast('Выбери PNG, JPG или WEBP', 'err'); avatarInput.value = ''; return; }
      if (file.size > 4 * 1024 * 1024) { UI.toast('Файл должен быть меньше 4 МБ', 'err'); avatarInput.value = ''; return; }
      try {
        const data = await new Promise((resolve, reject) => {
          const objectUrl = URL.createObjectURL(file);
          const img = new Image();
          img.onload = () => {
            try {
              const side = Math.min(img.naturalWidth, img.naturalHeight);
              const sx = Math.floor((img.naturalWidth - side) / 2), sy = Math.floor((img.naturalHeight - side) / 2);
              const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, sx, sy, side, side, 0, 0, 256, 256);
              URL.revokeObjectURL(objectUrl);
              resolve(canvas.toDataURL('image/jpeg', .84));
            } catch (err) { URL.revokeObjectURL(objectUrl); reject(err); }
          };
          img.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error('Не удалось прочитать изображение')); };
          img.src = objectUrl;
        });
        const users = DB.users(), user = users.find(u => u.id === me.id);
        if (!user) throw new Error('Пользователь не найден');
        user.avatar = data; DB.saveUsers(users);
        UI.toast('Аватар профиля обновлён'); App.refreshHeader(); Pages.profile();
      } catch (err) { UI.toast(err.message || 'Не удалось сохранить аватар', 'err'); }
      finally { if (avatarInput) avatarInput.value = ''; }
    };
    const removeAvatar = $('#removeAvatar', app);
    if (removeAvatar) removeAvatar.onclick = () => {
      const users = DB.users(), user = users.find(u => u.id === me.id);
      if (user) { delete user.avatar; DB.saveUsers(users); }
      UI.toast('Установлен стандартный Minecraft-аватар'); App.refreshHeader(); Pages.profile();
    };
    $('#passwordForm', app).onsubmit = e => {
      e.preventDefault();
      const data = new FormData(e.target);
      const error = Auth.changePassword(data.get('currentPass'), data.get('nextPass'), data.get('repeatPass'));
      if (error) { $('#passwordError', app).textContent = error; return; }
      e.target.reset(); $('#passwordError', app).textContent = '';
      UI.toast('Пароль успешно изменён');
    };
    return app;
  },

  /* ================= ПАНЕЛЬ ================= */
  admin() {
    if (!Auth.can('moder')) { UI.toast('Недостаточно прав', 'err'); location.hash = '#/home'; return; }
    const apps = DB.apps().slice().sort((a, b) => b.created - a.created);
    const media = DB.media().filter(m => m.status === 'new').sort((a, b) => b.created - a.created);
    const users = DB.users();
    const modsData = DB.mods();
    const appeals = DB.appeals().slice().sort((a, b) => b.created - a.created);
    const appealNew = appeals.filter(a => a.status === 'new').length;
    const st = { new: 'Новая', accepted: 'Принята', rejected: 'Отклонена' };
    const app = Pages.view(`
      ${Pages.head('', 'Панель управления', 'Заявки на Helper, апелляции, медиа-заявки и роли пользователей')}
      <div class="panel"><h2>Заявки на Helper</h2>
        ${apps.length ? apps.map(a => `
          <div class="app-card">
            <div class="app-top"><b>${Util.esc(a.nick)}</b><span class="status st-${a.status}">${st[a.status]}</span></div>
            <div class="muted">Возраст: ${Util.esc(a.age)} · ${Util.esc(a.tg)} · ${Util.esc(a.mail)} · ${Util.esc(a.tz)} · Читы: ${Util.esc(a.cheats)}</div>
            <p>${Util.nl2br(a.about)}</p>
            <details><summary>Ответы на ситуации</summary>${(a.answers || []).map((x, i) => `<div class="qa"><b>${i + 1}. ${Util.esc(x.q)}</b><p>${Util.nl2br(x.a)}</p></div>`).join('')}</details>
            ${a.status === 'new' ? `<div class="app-actions"><button class="btn btn-primary btn-sm" data-ok="${a.id}">Принять</button><button class="btn btn-ghost btn-sm" data-no="${a.id}">Отклонить</button></div>` : ''}
          </div>`).join('') : '<div class="empty">Заявок нет.</div>'}</div>
      <div class="panel"><h2>Медиа-заявки на проверке</h2>
        ${media.length ? media.map(m => `
          <div class="app-card"><div class="app-top"><b>${Util.esc(m.nick)}</b><span class="muted">${Util.dateTime(m.created)}</span></div>
            ${m.links.map(l => `<div><span class="tag">${l.platform}</span> <a href="${Util.esc(l.url)}" target="_blank" rel="noopener">${Util.esc(l.url.slice(0, 70))}</a></div>`).join('')}
            <div class="app-actions"><button class="btn btn-primary btn-sm" data-mok="${m.id}">Принять и начислить</button><button class="btn btn-ghost btn-sm" data-mno="${m.id}">Отклонить</button></div></div>`).join('') : '<div class="empty">Новых медиа-заявок нет.</div>'}</div>
      <div class="panel appeal-admin" id="appealAdmin">
        <div class="panel-head"><div><h2>Апелляции на разбан</h2><p class="muted">Ответы сохраняются и видны игроку в разделе «Апелляции».</p></div>
          <span class="status st-new" id="appealNewCount">${appealNew} новых</span></div>
        <div class="seg appeal-admin-tabs" id="appealAdminTabs">
          <button data-a-filter="new" class="active">Новые <span>${appealNew}</span></button>
          <button data-a-filter="all">Все <span>${appeals.length}</span></button>
        </div>
        <div id="appealAdminList"></div>
      </div>
      <div class="panel"><h2>Пользователи</h2>
        <div class="table-wrap"><table class="table"><thead><tr><th>Ник</th><th>Регистрация</th><th>Роль</th></tr></thead><tbody>
          ${users.map(u => `<tr><td>${Util.esc(u.nick)}</td><td>${Util.date(u.created)}</td><td>
            ${Auth.can('admin') ? `<select data-role="${u.id}">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${u.role === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>` : roleBadge(u.role)}</td></tr>`).join('')}
        </tbody></table></div></div>
      ${Auth.can('admin') ? `<div class="panel mod-admin" id="modAdmin">
        <div class="panel-head"><div><h2>Моды на сайте</h2><p class="muted">Любое изменение автоматически обновляет дату в разделе «Моды».</p></div>
          <span class="mods-updated">Сейчас: <b>${modDate(modsData.updatedAt)}</b></span></div>
        <div class="seg mod-admin-tabs" id="modAdminTabs"><button data-admin-view="allowed" class="active">Разрешённые</button><button data-admin-view="banned">Запрещённые</button></div>
        <div id="modAdminList"></div>
        <div class="mod-admin-actions"><button class="btn btn-ghost btn-sm" id="modAddGroup">+ Добавить категорию</button></div>
        <details class="mod-admin-text"><summary>Текст статьи «Запрещенный функционал»</summary>
          <form class="form" id="modTextForm"><textarea rows="6" id="modTextArea">${Util.esc(modsData.text.join('\n'))}</textarea><button class="btn btn-primary btn-sm">Сохранить текст</button></form>
        </details>
      </div>` : ''}`);
    const decide = (id, status) => {
      const l = DB.apps(), a = l.find(x => x.id === id); a.status = status; DB.saveApps(l);
      if (status === 'accepted') { const us = DB.users(), u = us.find(x => x.id === a.userId); if (u && u.role === 'player') { u.role = 'helper'; DB.saveUsers(us); } }
      UI.toast(status === 'accepted' ? 'Заявка принята, роль Helper выдана' : 'Заявка отклонена'); Pages.admin();
    };
    $$('[data-ok]', app).forEach(b => b.onclick = () => decide(b.dataset.ok, 'accepted'));
    $$('[data-no]', app).forEach(b => b.onclick = () => decide(b.dataset.no, 'rejected'));
    $$('[data-mno]', app).forEach(b => b.onclick = () => {
      const l = DB.media(); l.find(x => x.id === b.dataset.mno).status = 'rejected'; DB.saveMedia(l); UI.toast('Медиа-заявка отклонена'); Pages.admin();
    });
    $$('[data-mok]', app).forEach(b => b.onclick = () => {
      const l = DB.media(), m = l.find(x => x.id === b.dataset.mok);
      const views = parseInt(prompt('Сколько всего просмотров у роликов в заявке?'), 10);
      if (!(views >= 0)) return;
      const user = DB.users().find(u => u.id === m.userId), mult = mediaMultiplier(user);
      m.status = 'accepted'; m.reward = Math.round(views * mult); m.links[0].views = views; DB.saveMedia(l);
      UI.toast(`Начислено ${Util.num(m.reward)} Фростиксов (x${mult.toFixed(1)})`); Pages.admin();
    });
    $$('[data-role]', app).forEach(s => s.onchange = () => {
      const us = DB.users(); us.find(x => x.id === s.dataset.role).role = s.value; DB.saveUsers(us); UI.toast('Роль изменена');
    });

    let appealFilter = 'new';
    const appealBox = $('#appealAdminList', app);
    const appealLabels = { new: 'На проверке', accepted: 'Разбанен', rejected: 'Отклонена' };
    const updateAppealCounts = () => {
      const list = DB.appeals(), n = list.filter(a => a.status === 'new').length;
      $('#appealNewCount', app).textContent = `${n} новых`;
      $('#appealAdminTabs button[data-a-filter="new"] span', app).textContent = n;
      $('#appealAdminTabs button[data-a-filter="all"] span', app).textContent = list.length;
    };
    function renderAppeals() {
      const list = DB.appeals().slice().sort((a, b) => b.created - a.created);
      const shown = appealFilter === 'new' ? list.filter(a => a.status === 'new') : list;
      appealBox.innerHTML = shown.map(a => `
        <div class="appeal-admin-card">
          <div class="appeal-card-head"><div><b>${Util.esc(a.nick)}</b><span class="muted"> · ${Util.esc(a.reason)}${a.reasonDetail ? ' · ' + Util.esc(a.reasonDetail) : ''}</span></div>
            <span class="status st-${a.status}">${appealLabels[a.status]}</span></div>
          <div class="muted small">${Util.dateTime(a.created)}${a.date ? ' · дата бана: ' + Util.esc(a.date) : ''}${a.contact ? ' · ' + Util.esc(a.contact) : ''}${a.userId ? ' · аккаунт на сайте' : ' · без входа'}</div>
          <p>${Util.nl2br(a.text)}</p>
          ${a.proof ? `<div class="appeal-proof"><a href="${Util.esc(a.proof)}" target="_blank" rel="noopener">Доказательство ↗</a></div>` : ''}
          <form class="appeal-answer-form" data-answer-form="${a.id}">
            <textarea rows="2" placeholder="Ответ игроку (необязательно)" data-answer-text="${a.id}">${Util.esc(a.answer)}</textarea>
            <div class="btn-row">
              <button type="button" class="btn btn-primary btn-sm" data-a-status="accepted" data-id="${a.id}">Разбанить</button>
              <button type="button" class="btn btn-ghost btn-sm" data-a-status="rejected" data-id="${a.id}">Отклонить</button>
              <button type="button" class="btn btn-ghost btn-sm" data-a-reply="${a.id}">Сохранить ответ</button>
              <button type="button" class="link-btn" data-a-del="${a.id}">Удалить</button>
            </div>
          </form>
        </div>`).join('') || `<div class="empty">${appealFilter === 'new' ? 'Новых апелляций нет.' : 'Апелляций пока нет.'}</div>`;

      $$('[data-a-status]', appealBox).forEach(b => b.onclick = () => {
        const l = DB.appeals(), a = l.find(x => x.id === b.dataset.id);
        const ta = $(`[data-answer-text="${b.dataset.id}"]`, appealBox);
        if (ta) a.answer = ta.value.trim();
        a.status = b.dataset.aStatus; a.reviewed = Date.now();
        DB.saveAppeals(l);
        UI.toast(a.status === 'accepted' ? 'Игрок разбанен, ответ сохранён' : 'Апелляция отклонена, ответ сохранён');
        updateAppealCounts(); renderAppeals();
      });
      $$('[data-a-reply]', appealBox).forEach(b => b.onclick = () => {
        const l = DB.appeals(), a = l.find(x => x.id === b.dataset.aReply);
        const ta = $(`[data-answer-text="${b.dataset.aReply}"]`, appealBox);
        a.answer = ta ? ta.value.trim() : a.answer;
        DB.saveAppeals(l); UI.toast('Ответ сохранён'); renderAppeals();
      });
      $$('[data-a-del]', appealBox).forEach(b => b.onclick = () => {
        if (!confirm('Удалить апелляцию?')) return;
        DB.saveAppeals(DB.appeals().filter(x => x.id !== b.dataset.aDel));
        UI.toast('Апелляция удалена'); updateAppealCounts(); renderAppeals();
      });
    }
    renderAppeals();
    $$('#appealAdminTabs button', app).forEach(b => b.onclick = () => {
      appealFilter = b.dataset.aFilter;
      $$('#appealAdminTabs button', app).forEach(x => x.classList.toggle('active', x === b));
      renderAppeals();
    });

    if (Auth.can('admin')) {
      let adminView = 'allowed';
      const adminList = $('#modAdminList', app);

      function saveMods(message, next) {
        const d = next || DB.mods();
        d.updatedAt = Date.now();
        DB.saveMods(d);
        $('.mod-admin .mods-updated b', app).textContent = modDate(d.updatedAt);
        UI.toast(message || 'Сохранено — дата обновлена');
        renderAdmin();
      }
      function renderAdmin() {
        const d = DB.mods();
        adminList.innerHTML = d[adminView].map((g, i) => `
          <div class="mod-admin-group">
            <div class="mod-admin-group-head">
              <input data-group-title="${adminView}:${i}" value="${Util.esc(g.title)}" placeholder="Название категории" maxlength="120">
              <button class="link-btn" data-group-del="${adminView}:${i}">Удалить категорию</button>
            </div>
            <input data-group-desc="${adminView}:${i}" value="${Util.esc(g.desc)}" placeholder="Описание или ссылка" maxlength="240">
            <div class="mod-chips mod-chips-edit">
              ${g.mods.map((m, j) => `<span class="mod-chip">${Util.esc(m)}<button data-mod-del="${adminView}:${i}:${j}" aria-label="Удалить мод">×</button></span>`).join('') || '<span class="muted">Модов пока нет</span>'}
            </div>
            <form class="mod-add" data-mod-add="${adminView}:${i}"><input name="name" maxlength="80" placeholder="Название мода" required><button class="btn btn-primary btn-sm">Добавить</button></form>
          </div>`).join('') || '<div class="empty">Категорий нет. Добавьте первую.</div>';

        $$('[data-group-title]', adminList).forEach(el => el.onchange = () => {
          const [k, i] = el.dataset.groupTitle.split(':'); const d = DB.mods();
          d[k][+i].title = el.value.trim() || 'Категория'; saveMods('Название категории обновлено', d);
        });
        $$('[data-group-desc]', adminList).forEach(el => el.onchange = () => {
          const [k, i] = el.dataset.groupDesc.split(':'); const d = DB.mods();
          d[k][+i].desc = el.value.trim(); saveMods('Описание обновлено', d);
        });
        $$('[data-group-del]', adminList).forEach(b => b.onclick = () => {
          const [k, i] = b.dataset.groupDel.split(':'); const d = DB.mods();
          if (!confirm(`Удалить категорию «${d[k][+i].title}»?`)) return;
          d[k].splice(+i, 1); saveMods('Категория удалена', d);
        });
        $$('[data-mod-del]', adminList).forEach(b => b.onclick = () => {
          const parts = b.dataset.modDel.split(':'); const k = parts[0], i = +parts[1], j = +parts[2]; const d = DB.mods();
          d[k][i].mods.splice(j, 1); saveMods('Мод удалён', d);
        });
        $$('[data-mod-add]', adminList).forEach(f => f.onsubmit = e => {
          e.preventDefault();
          const parts = e.currentTarget.dataset.modAdd.split(':'); const k = parts[0], i = +parts[1];
          const name = e.currentTarget.querySelector('input').value.trim();
          if (!name) return;
          const d = DB.mods();
          if (d[k][i].mods.some(m => m.toLowerCase() === name.toLowerCase())) { UI.toast('В этой категории уже есть такой мод', 'err'); return; }
          d[k][i].mods.push(name); saveMods('Мод добавлен', d);
        });
      }
      renderAdmin();
      $$('#modAdminTabs button', app).forEach(b => b.onclick = () => {
        adminView = b.dataset.adminView;
        $$('#modAdminTabs button', app).forEach(x => x.classList.toggle('active', x === b));
        renderAdmin();
      });
      $('#modAddGroup', app).onclick = () => {
        const title = prompt('Название новой категории');
        if (!title || !title.trim()) return;
        const d = DB.mods();
        d[adminView].push({ id: Util.uid(), title: title.trim(), desc: '', mods: [] });
        saveMods('Категория добавлена', d);
      };
      $('#modTextForm', app).onsubmit = e => {
        e.preventDefault();
        const d = DB.mods();
        d.text = $('#modTextArea', app).value.split('\n');
        saveMods('Текст статьи обновлён', d);
      };
    }
  },

  notFound() {
    Pages.view(`<div class="empty-page"><h1>404</h1><p class="muted">Такой страницы нет.</p><a class="btn btn-primary" href="#/home">На главную</a></div>`);
  }
};
