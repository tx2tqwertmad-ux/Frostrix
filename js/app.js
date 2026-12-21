/* Роутер и шапка */
const ROUTES = ['home', 'rules', 'voice', 'title', 'media', 'csp', 'ideas', 'tops', 'mods', 'helper', 'team', 'appeals', 'profile', 'admin'];

const App = {
  route() {
    clearTimeout(Pages._topsTimer);
    const parts = (location.hash || '#/home').split('/');
    const page = parts[1] || 'home';
    const param = parts[2] ? decodeURIComponent(parts[2]) : null;
    if (Auth.current()) Auth.touch();
    $$('#nav a').forEach(a => a.classList.toggle('active', a.dataset.p === page));
    requestAnimationFrame(() => App.alignActiveNav());
    $('#nav').classList.remove('open');
    if (ROUTES.includes(page)) Pages[page](...(page === 'profile' ? [param] : [])); else Pages.notFound();
  },

  alignActiveNav() {
    const strip = $('#navScroll');
    if (!strip || !matchMedia('(min-width: 1241px)').matches) return;
    const active = strip.querySelector('a.active');
    if (!active) return;
    const a = active.getBoundingClientRect();
    const s = strip.getBoundingClientRect();
    if (a.left < s.left) strip.scrollLeft -= (s.left - a.left) + 12;
    else if (a.right > s.right) strip.scrollLeft += (a.right - s.right) + 12;
    App.updateNavButtons();
  },

  scrollNav(direction) {
    const strip = $('#navScroll');
    if (!strip) return;
    const first = strip.querySelector('a');
    const gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
    const step = first ? Math.round((first.getBoundingClientRect().width + gap) * 2) : 220;
    const max = strip.scrollWidth - strip.clientWidth;
    const left = Math.max(0, Math.min(max, strip.scrollLeft + direction * step));
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    strip.scrollTo({ left, behavior });
    App.updateNavButtons();
  },

  updateNavButtons() {
    const strip = $('#navScroll'), prev = $('#navPrev'), next = $('#navNext');
    if (!strip || !prev || !next) return;
    const max = strip.scrollWidth - strip.clientWidth;
    prev.disabled = strip.scrollLeft <= 1;
    next.disabled = strip.scrollLeft >= max - 1;
  },

  refreshHeader() {
    const me = Auth.current(), box = $('#headerUser');
    if (!me) {
      box.innerHTML = `<button class="btn btn-ghost btn-sm" id="hLogin">Вход</button><button class="btn btn-primary btn-sm" id="hReg">Регистрация</button>`;
      $('#hLogin').onclick = () => Auth.openModal('login');
      $('#hReg').onclick = () => Auth.openModal('register');
    } else {
      box.innerHTML = `
        ${Auth.can('moder') ? '<a class="btn btn-ghost btn-sm" href="#/admin">Панель</a>' : ''}
        <a class="user-chip" href="#/profile">${Head.img(me.nick, 30)}<span>${Util.esc(me.nick)}</span></a>`;
    }
  },

  init() {
    UI.initTheme();
    UI.iceLogoClick();
    const navLinks = NAV.map(([p, t]) => {
      if (p === 'shop') return `<a class="nav-shop" href="${CONFIG.shop}" target="_blank" rel="noopener">${t} <i aria-hidden="true">↗</i></a>`;
      return `<a href="#/${p}" data-p="${p}">${t}</a>`;
    }).join('');
    $('#nav').innerHTML = `<div class="nav-scroll-wrap">
        <button class="nav-scroll-btn nav-scroll-prev" id="navPrev" type="button" aria-label="Предыдущие вкладки">‹</button>
        <div class="nav-scroll" id="navScroll">${navLinks}</div>
        <button class="nav-scroll-btn nav-scroll-next" id="navNext" type="button" aria-label="Следующие вкладки">›</button>
      </div>`;
    $('#burger').onclick = () => $('#nav').classList.toggle('open');
    $('#navPrev').onclick = () => App.scrollNav(-1);
    $('#navNext').onclick = () => App.scrollNav(1);
    $('#navScroll').addEventListener('scroll', App.updateNavButtons, { passive: true });
    addEventListener('resize', App.updateNavButtons, { passive: true });
    requestAnimationFrame(App.updateNavButtons);
    const onScroll = () => {
      const scrolled = scrollY > 8;
      const h = $('#header');
      if (h.classList.contains('scrolled') !== scrolled) h.classList.toggle('scrolled', scrolled);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    addEventListener('hashchange', App.route);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) Auth.touch(); });
    setInterval(() => { if (!document.hidden) Auth.touch(); }, 60000);
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-legal]');
      if (a && !a.closest('#authForm')) { e.preventDefault(); UI.legal(a.dataset.legal); }
    });
    App.refreshHeader();
    UI.snow();
    UI.cookies();
    App.route();

    // Библиотеку 3D-скина грузим в свободное время после загрузки сайта
    const preloadSkinview = () => { if (!window.skinview3d) UI.ensureSkinview().catch(() => {}); };
    const scheduleSkinview = () => {
      if ('requestIdleCallback' in window) requestIdleCallback(preloadSkinview, { timeout: 5000 });
      else setTimeout(preloadSkinview, 2000);
    };
    if (document.readyState === 'complete') scheduleSkinview();
    else window.addEventListener('load', scheduleSkinview, { once: true });
    const titleLink = $('#nav a[data-p="title"]');
    if (titleLink) ['pointerenter', 'focus'].forEach(ev => titleLink.addEventListener(ev, preloadSkinview, { once: true, passive: true }));

    // Прелоадер: ждём загрузку ресурсов, но не висим бесконечно
    const done = () => UI.hidePreloader(450);
    if (document.readyState === 'complete') done();
    else window.addEventListener('load', done, { once: true });
    setTimeout(done, 3500);
  }
};
App.init();
