/* Интерфейсные штуки: тосты, модалки, снег, счётчики, анимации */
const UI = {
  THEMES: [
    { id: 'light',         name: 'Светлая',          desc: 'Классический стиль сайта', icon: 'sun' },
    { id: 'light-garland', name: 'Светлая + гирлянда', desc: 'Как сейчас, с праздничной гирляндой', icon: 'sun-garland' },
    { id: 'dark',          name: 'Тёмная',           desc: 'Спокойная тёмная тема', icon: 'moon' },
    { id: 'dark-garland',  name: 'Тёмная + гирлянда',  desc: 'Тёмная тема с гирляндой', icon: 'moon-garland' }
  ],
  _skinviewPromise: null,
  _snowSprites: null,
  ensureSkinview() {
    if (window.skinview3d) return Promise.resolve(window.skinview3d);
    if (this._skinviewPromise) return this._skinviewPromise;
    this._skinviewPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      // Local bundle first (works when opened via file:// / bat). CDN as fallback.
      s.src = 'js/skinview3d.bundle.js';
      s.async = true;
      s.onload = () => window.skinview3d ? resolve(window.skinview3d) : reject(new Error('skinview3d not available'));
      s.onerror = () => {
        s.remove();
        const cdn = document.createElement('script');
        cdn.src = 'https://cdn.jsdelivr.net/npm/skinview3d@3.1.0/bundles/skinview3d.bundle.js';
        cdn.async = true;
        cdn.onload = () => window.skinview3d ? resolve(window.skinview3d) : reject(new Error('skinview3d not available'));
        cdn.onerror = () => reject(new Error('Failed to load skinview3d'));
        document.head.appendChild(cdn);
      };
      document.head.appendChild(s);
    }).catch(err => { this._skinviewPromise = null; throw err; });
    return this._skinviewPromise;
  },

  initTheme() {
    const saved = Store.get('theme', 'light');
    this.setTheme(saved, { silent: true, persist: false });
    const btn = document.getElementById('themeToggle');
    if (btn) btn.addEventListener('click', (e) => { e.stopPropagation(); this.toggleThemeMenu(); });
    document.addEventListener('click', (e) => {
      const menu = document.getElementById('themeMenu');
      const btn = document.getElementById('themeToggle');
      if (!menu) return;
      if (menu.contains(e.target) || (btn && btn.contains(e.target))) return;
      this.closeThemeMenu();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.closeThemeMenu(); });
    window.addEventListener('resize', () => this.positionThemeMenu(), { passive: true });
    window.addEventListener('scroll', () => { if (document.getElementById('themeMenu')) this.positionThemeMenu(); }, { passive: true });
  },

  setTheme(id, opts = {}) {
    const valid = this.THEMES.some(t => t.id === id) ? id : 'light';
    document.documentElement.setAttribute('data-theme', valid);
    if (opts.persist !== false) Store.set('theme', valid);
    this.syncThemeToggle();
    const menu = document.getElementById('themeMenu');
    if (menu) this.renderThemeMenu();
    if (!opts.silent) {
      Store.set('theme_prompt_seen', 1);
      const tp = document.querySelector('.theme-prompt');
      if (tp && !tp.classList.contains('out')) { tp.classList.add('out'); setTimeout(() => tp.remove(), 200); }
      const t = this.THEMES.find(x => x.id === valid);
      if (opts.toast !== false && t) this.toast('Тема: ' + t.name);
    }
  },

  syncThemeToggle() {
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    const id = document.documentElement.getAttribute('data-theme') || 'light';
    const dark = id.indexOf('dark') === 0;
    const garland = id.indexOf('garland') !== -1;
    const icon = btn.querySelector('.theme-toggle-icon');
    if (icon) icon.innerHTML = this.themeIconSvg(dark, garland);
    btn.setAttribute('aria-label', 'Сменить тему (сейчас: ' + (this.THEMES.find(t => t.id === id)?.name || id) + ')');
    btn.title = 'Тема: ' + (this.THEMES.find(t => t.id === id)?.name || id);
  },

  themeIconSvg(dark, garland) {
    // Simple inline SVG icon that reflects current mode
    const sunMoon = dark
      ? '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 1 0 9.8 9.8Z" fill="currentColor"/>'
      : '<circle cx="12" cy="12" r="4" fill="currentColor"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="12" y1="2.2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21.8"/><line x1="4.2" y1="4.2" x2="6.2" y2="6.2"/><line x1="17.8" y1="17.8" x2="19.8" y2="19.8"/><line x1="2.2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21.8" y2="12"/><line x1="4.2" y1="19.8" x2="6.2" y2="17.8"/><line x1="17.8" y1="6.2" x2="19.8" y2="4.2"/></g>';
    const garlandDot = garland ? '<circle cx="18.5" cy="18.5" r="2.5" fill="#f5b301"/><circle cx="18.5" cy="18.5" r="4.2" fill="none" stroke="#f5b301" stroke-width="1" opacity=".7"/>' : '';
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">' + sunMoon + garlandDot + '</svg>';
  },

  toggleThemeMenu() {
    const existing = document.getElementById('themeMenu');
    if (existing) { this.closeThemeMenu(); return; }
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    const menu = document.createElement('div');
    menu.className = 'theme-menu';
    menu.id = 'themeMenu';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-label', 'Выбор темы');
    menu.innerHTML = `
      <div class="theme-menu-head">
        <span class="theme-menu-title">Тема оформления</span>
      </div>
      <div class="theme-menu-list" id="themeMenuList"></div>
    `;
    document.body.appendChild(menu);
    this.renderThemeMenu();
    this.positionThemeMenu();
    btn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => menu.classList.add('open'));
  },

  renderThemeMenu() {
    const list = document.getElementById('themeMenuList');
    if (!list) return;
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    list.innerHTML = this.THEMES.map(t => {
      const active = t.id === current;
      const dark = t.id.indexOf('dark') === 0;
      const garland = t.id.indexOf('garland') !== -1;
      return `
        <button class="theme-option ${active ? 'active' : ''}" data-theme-id="${t.id}" role="option" aria-selected="${active ? 'true' : 'false'}">
          <span class="theme-option-preview ${t.id}">
            <span class="tp-top"></span>
            <span class="tp-body"><span class="tp-line"></span><span class="tp-line short"></span></span>
            ${garland ? '<span class="tp-garland"><i></i><i></i><i></i><i></i><i></i></span>' : ''}
          </span>
          <span class="theme-option-meta">
            <span class="theme-option-name">${t.name}</span>
            <span class="theme-option-desc">${t.desc}</span>
          </span>
          <span class="theme-option-check" aria-hidden="true">${active ? '✓' : ''}</span>
        </button>`;
    }).join('');
    list.querySelectorAll('[data-theme-id]').forEach(btn => {
      btn.onclick = () => {
        this.setTheme(btn.dataset.themeId);
        this.closeThemeMenu();
      };
    });
  },

  positionThemeMenu() {
    const menu = document.getElementById('themeMenu');
    const btn = document.getElementById('themeToggle');
    if (!menu || !btn) return;
    const r = btn.getBoundingClientRect();
    const menuW = 320;
    let left = r.right - menuW;
    let top = r.bottom + 10;
    if (left < 10) left = 10;
    if (left + menuW > window.innerWidth - 10) left = window.innerWidth - menuW - 10;
    menu.style.top = top + 'px';
    menu.style.left = left + 'px';
    menu.style.width = menuW + 'px';
  },

  closeThemeMenu() {
    const menu = document.getElementById('themeMenu');
    const btn = document.getElementById('themeToggle');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (!menu) return;
    menu.classList.remove('open');
    setTimeout(() => menu.remove(), 160);
  },

  toast(msg, type = 'ok') {
    const el = document.createElement('div');
    el.className = 'toast toast-' + type;
    el.textContent = msg;
    document.getElementById('toasts').appendChild(el);
    setTimeout(() => el.classList.add('out'), 2800);
    setTimeout(() => el.remove(), 3200);
  },

  /* layer 1 — обычное окно, layer 2 — поверх него (например, соглашение) */
  modal(title, html, opts = {}) {
    const layer = opts.layer || 1;
    const root = document.getElementById(layer === 2 ? 'modal-root2' : 'modal-root');
    root.innerHTML = `
      <div class="overlay" id="overlay${layer}">
        <div class="modal ${opts.wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true">
          <button class="modal-close" aria-label="Закрыть">×</button>
          ${title ? `<h2 class="modal-title">${title}</h2>` : ''}
          <div class="modal-body">${html}</div>
        </div>
      </div>`;
    const close = () => UI.closeModal(layer);
    root.querySelector('.modal-close').onclick = close;
    root.querySelector('.overlay').addEventListener('mousedown', e => { if (e.target.classList.contains('overlay')) close(); });
    UI._esc = UI._esc || [];
    UI._esc[layer] = close;
    document.onkeydown = e => { if (e.key === 'Escape') (UI._esc[2] && document.getElementById('overlay2') ? UI._esc[2] : UI._esc[1])(); };
    return root.querySelector('.modal');
  },

  closeModal(layer = 1) {
    const o = document.getElementById('overlay' + layer);
    if (!o) return;
    o.classList.add('closing');
    setTimeout(() => { document.getElementById(layer === 2 ? 'modal-root2' : 'modal-root').innerHTML = ''; }, 180);
  },

  /* Юридические окна с вкладками */
  legal(tab = 'terms') {
    const keys = ['terms', 'privacy', 'media'];
    const m = UI.modal('', `
      <div class="seg" id="legalTabs">${keys.map(k => `<button data-k="${k}">${k === 'terms' ? 'Соглашение' : k === 'privacy' ? 'Политика' : 'Медиа'}</button>`).join('')}</div>
      <div class="legal" id="legalBody"></div>`, { wide: true, layer: 2 });
    const show = k => {
      $$('#legalTabs button', m).forEach(b => b.classList.toggle('active', b.dataset.k === k));
      $('#legalBody', m).innerHTML = `<h2>${LEGAL[k][0]}</h2>` + LEGAL[k][1].map(p => `<p>${Util.esc(p)}</p>`).join('');
    };
    $$('#legalTabs button', m).forEach(b => b.onclick = () => show(b.dataset.k));
    show(tab);
  },

  /* Баннер cookie */
  cookies() {
    if (Store.get('cookie_consent')) {
      // Cookie banner already accepted earlier — show theme prompt if needed.
      setTimeout(() => UI.themePrompt(), 1200);
      return;
    }
    const el = document.createElement('div');
    el.className = 'cookie';
    el.innerHTML = `<p>Сайт использует только необходимые данные браузера для входа и корректной работы. <a href="#" id="ckMore">Подробнее</a></p><button class="btn btn-primary btn-sm" id="ckOk">Понятно</button>`;
    document.body.appendChild(el);
    el.querySelector('#ckOk').onclick = () => { Store.set('cookie_consent', 1); el.classList.add('out'); setTimeout(() => { el.remove(); UI.themePrompt(); }, 350); };
    el.querySelector('#ckMore').onclick = e => { e.preventDefault(); UI.legal('privacy'); };
  },

  /* Звук льда при клике по логотипу в шапке */
  iceLogoClick() {
    const logo = document.querySelector('.logo');
    if (!logo || logo.dataset.iceBound) return;
    logo.dataset.iceBound = '1';
    logo.addEventListener('click', () => this.playIceSound());
  },

  playIceSound() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this._audioCtx = this._audioCtx || new Ctx();
      const ctx = this._audioCtx;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});

      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      master.connect(ctx.destination);

      // Crystal/ice chime tones
      [2349.3, 3136.0, 1760.0, 2637.0].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.02);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.985, now + 0.5);
        gain.gain.setValueAtTime(0.0001, now + i * 0.02);
        gain.gain.exponentialRampToValueAtTime(0.12 / (i + 1), now + 0.03 + i * 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55 + i * 0.05);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now + i * 0.02);
        osc.stop(now + 0.7);
      });

      // Soft icy crackle
      const dur = 0.16;
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / data.length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.2) * (Math.random() > 0.6 ? 1 : 0.35);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 4200;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 7000;
      bp.Q.value = 0.7;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.09, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      noise.connect(hp);
      hp.connect(bp);
      bp.connect(ng);
      ng.connect(master);
      noise.start(now);
      noise.stop(now + dur + 0.01);
    } catch (e) {
      // Sound is optional; ignore errors (e.g. blocked AudioContext)
    }
  },

  /* Предзагрузочный экран */
  hidePreloader(delay = 350) {
    const el = document.getElementById('preloader');
    if (!el || el.classList.contains('hide')) return;
    setTimeout(() => {
      el.classList.add('hide');
      setTimeout(() => el.remove(), 500);
    }, delay);
  },

  /* Системное оповещение о выборе темы */
  themePrompt() {
    if (Store.get('theme_prompt_seen')) return;
    // Не показываем, если пользователь уже выбирал тему ранее
    if (Store.get('theme')) return;
    // Don't show if cookie banner is still visible
    if (document.querySelector('.cookie')) return;
    const el = document.createElement('div');
    el.className = 'theme-prompt';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = `
      <div class="theme-prompt-icon" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 3a9 9 0 1 0 9 9c0-.8-.7-1.5-1.5-1.5H17a2 2 0 0 1-2-2c0-.5.2-1 .5-1.4.3-.4.5-.9.5-1.4A2.7 2.7 0 0 0 13.3 3H12Z" stroke="currentColor" stroke-width="1.7"/><circle cx="7.5" cy="11.5" r="1" fill="currentColor"/><circle cx="9" cy="7.5" r="1" fill="currentColor"/><circle cx="13" cy="6.5" r="1" fill="currentColor"/><circle cx="16.5" cy="9" r="1" fill="currentColor"/></svg>
      </div>
      <div class="theme-prompt-body">
        <div class="theme-prompt-title">Хотите настроить тему сайта?</div>
        <div class="theme-prompt-text">Доступны 4 варианта: светлая, тёмная и версии с праздничной гирляндой.</div>
      </div>
      <div class="theme-prompt-actions">
        <button class="btn btn-primary btn-sm" id="themePromptChoose">Выбрать тему</button>
        <button class="btn btn-ghost btn-sm" id="themePromptLater">Не сейчас</button>
      </div>
    `;
    document.body.appendChild(el);
    const close = (openMenu) => {
      Store.set('theme_prompt_seen', 1);
      el.classList.add('out');
      setTimeout(() => {
        el.remove();
        if (openMenu) {
          // Open menu after prompt hides
          UI.closeThemeMenu();
          UI.toggleThemeMenu();
        }
      }, 220);
    };
    el.querySelector('#themePromptChoose').onclick = () => close(true);
    el.querySelector('#themePromptLater').onclick = () => close(false);
  },

  counters(root = document) {
    root.querySelectorAll('[data-count]').forEach(el => {
      const target = +el.dataset.count, dur = 1100, start = performance.now();
      const tick = now => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('ru-RU');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  },

  /* Падающий снег — несколько глубин, мягкий ветер и редкие снежинки-кристаллики */
  snow() {
    const c = document.getElementById('snow'), ctx = c.getContext('2d');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { c.style.display = 'none'; return; }
    let w, h, dpr = Math.min(window.devicePixelRatio || 1, 1.7);
    const flakes = [];
    const resize = () => {
      w = innerWidth; h = innerHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      c.style.width = w + 'px'; c.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize(); addEventListener('resize', resize, { passive: true });
    const total = Math.min(60, Math.max(28, Math.floor(innerWidth / 20)));
    for (let i = 0; i < total; i++) flakes.push(UI._flake(true));
    let frame = 0, raf = 0, running = false;
    const loop = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      frame += 1;
      const wind = Math.sin(frame / 210) * 0.42;
      flakes.forEach(f => {
        f.phase += f.sway;
        f.x += f.dx + wind + Math.sin(f.phase) * f.sway;
        f.y += f.v;
        if (f.y > h + 18 || f.x < -24 || f.x > w + 24) Object.assign(f, UI._flake(false));
        const sprite = UI._snowSprite(f.color, f.star, f.r);
        ctx.globalAlpha = f.a;
        if (f.star) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.phase * 0.22);
          ctx.drawImage(sprite.canvas, -sprite.half, -sprite.half);
          ctx.restore();
        } else {
          ctx.drawImage(sprite.canvas, f.x - sprite.half, f.y - sprite.half);
        }
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (running) return; running = true; raf = requestAnimationFrame(loop); };
    const stop = () => { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    if (!document.hidden) start();
  },
  _flake(anywhere) {
    const kind = Math.random();
    const large = kind < .10;
    const star = kind > .90;
    const blue = Math.random() < .25;
    return {
      x: Math.random() * innerWidth,
      y: anywhere ? Math.random() * innerHeight : -14,
      r: Math.round((large ? Math.random() * 2.2 + 2.3 : Math.random() * 1.3 + .7) * 2) / 2,
      v: large ? Math.random() * .75 + .55 : Math.random() * .9 + .42,
      dx: (Math.random() - .5) * .32,
      sway: Math.random() * .012 + .004,
      phase: Math.random() * Math.PI * 2,
      star,
      a: large ? Math.random() * .24 + .34 : Math.random() * .22 + .24,
      color: blue ? 'rgba(160,211,242,.98)' : 'rgba(255,255,255,.98)'
    };
  },
  /* Снежинки рисуются один раз в маленький спрайт, а не с тенью каждый кадр */
  _snowSprite(color, star, r) {
    const key = color + '|' + (star ? 1 : 0) + '|' + r;
    if (!this._snowSprites) this._snowSprites = Object.create(null);
    if (this._snowSprites[key]) return this._snowSprites[key];
    const blur = star ? (r > 3 ? 8 : 4) : (r > 2.5 ? 7 : 3);
    const half = Math.ceil(r + blur * 2 + 3);
    const cv = document.createElement('canvas');
    cv.width = cv.height = half * 2;
    const cx = half, ctx = cv.getContext('2d');
    ctx.shadowColor = star ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.9)';
    ctx.shadowBlur = blur;
    if (star) {
      ctx.strokeStyle = color;
      ctx.lineWidth = r > 3 ? 1.25 : .8;
      ctx.beginPath();
      ctx.moveTo(cx - r, cx); ctx.lineTo(cx + r, cx);
      ctx.moveTo(cx, cx - r); ctx.lineTo(cx, cx + r);
      ctx.moveTo(cx - r * .65, cx - r * .65); ctx.lineTo(cx + r * .65, cx + r * .65);
      ctx.moveTo(cx + r * .65, cx - r * .65); ctx.lineTo(cx - r * .65, cx + r * .65);
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(cx, cx, r, 0, Math.PI * 2); ctx.fill();
    }
    return (this._snowSprites[key] = { canvas: cv, half });
  }
};

/* Голова игрока (с запасным вариантом без интернета) */
const Head = {
  letter(nick) {
    const hue = [...nick].reduce((a, c) => a + c.charCodeAt(0), 0) % 40 + 25;
    return `<span class="avatar" style="background:hsl(${hue} 90% 62%)">${Util.esc((nick[0] || '?').toUpperCase())}</span>`;
  },
  img(nick, size = 40) {
    const user = DB.users().find(u => u.nick.toLowerCase() === String(nick).toLowerCase());
    const safe = encodeURIComponent(nick);
    const custom = !!(user && user.avatar);
    const src = custom ? user.avatar : `https://mc-heads.net/avatar/${safe}/${size}`;
    const srcset = custom ? '' : ` srcset="${Util.esc(src)} 1x, ${Util.esc(`https://mc-heads.net/avatar/${safe}/${size * 2}`)} 2x"`;
    const customClass = custom ? ' head-custom' : '';
    return `<span class="head${customClass}" style="width:${size}px;height:${size}px"><img src="${Util.esc(src)}"${srcset} width="${size}" height="${size}" alt="Аватар ${Util.esc(nick)}" loading="lazy" decoding="async" onerror="Head.fail(this)" data-nick="${Util.esc(nick)}"></span>`;
  },
  fail(img) { img.parentElement.outerHTML = Head.letter(img.dataset.nick); }
};
