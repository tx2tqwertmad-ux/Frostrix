/* Плавное появление заголовка, текста и кнопок: один раз при открытии или перезагрузке */
(() => {
  const root = document.documentElement;
  const onHome = ['', '#', '#/', '#/home'].includes(location.hash);
  if (!onHome || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('intro');
  const started = Date.now();

  const wait = () => {
    const p = document.getElementById('preloader');
    const s = p && getComputedStyle(p);
    const loading = s && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > .4;
    // даже если что-то пошло не так, через 8 секунд текст всё равно покажется
    if ((loading || !document.querySelector('.hero-title')) && Date.now() - started < 8000) {
      return setTimeout(wait, 100);
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.classList.add('intro-go');
      setTimeout(() => root.classList.remove('intro', 'intro-go'), 1600);
    }));
  };
  wait();
})();
