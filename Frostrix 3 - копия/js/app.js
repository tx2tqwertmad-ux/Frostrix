/* Роутер и шапка */
const ROUTES = ['home', 'rules', 'voice', 'title', 'media', 'csp', 'ideas', 'tops', 'helper', 'profile', 'admin'];

const App = {
  route() {
    clearTimeout(Pages._topsTimer);
    const parts = (location.hash || '#/home').split('/');
    const page = parts[1] || 'home';
    const param = parts[2] ? decodeURIComponent(parts[2]) : null;
    if (Auth.current()) Auth.touch();
    $$('#nav a').forEach(a => a.classList.toggle('active', a.dataset.p === page));
    $('#nav').classList.remove('open');
    if (ROUTES.includes(page)) Pages[page](...(page === 'profile' ? [param] : [])); else Pages.notFound();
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
    $('#nav').innerHTML = NAV.map(([p, t]) => `<a href="#/${p}" data-p="${p}">${t}</a>`).join('')
      + `<a href="${CONFIG.shop}" target="_blank" rel="noopener" class="nav-ext">Магазин <i>↗</i></a>`;
    $('#burger').onclick = () => $('#nav').classList.toggle('open');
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
