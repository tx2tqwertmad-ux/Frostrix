/* Тушканчик время от времени здоровается лапой */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const FIRST = 2000, EVERY = 9000, DURATION = 2200; // миллисекунды
  let waited = 0;

  function loaderVisible() {
    const p = document.getElementById('preloader');
    if (!p) return false;
    const s = getComputedStyle(p);
    return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > .1;
  }

  // Вторая картинка лежит поверх обычной, почти прозрачная,
  // поэтому браузер успевает нарисовать её заранее
  function prepare() {
    const box = document.querySelector('.hero-window .brand-emblem');
    if (!box) return null;
    let img = box.querySelector('.wave-pose');
    if (!img) {
      img = box.querySelector('img').cloneNode();
      img.removeAttribute('fetchpriority');
      img.decoding = 'sync';
      img.className = 'wave-pose';
      img.src = 'assets/frostrix-character-wave.webp';
      // помечаем готовой только после полной загрузки и распаковки
      img.decode().then(() => { img.dataset.ready = '1'; }).catch(() => img.remove());
      box.appendChild(img);
    }
    return img;
  }

  function wave() {
    const img = prepare();
    const base = img && img.parentElement && img.parentElement.querySelector('img:not(.wave-pose)');
    const ready = img && img.dataset.ready && base && base.complete && !loaderVisible() && !document.hidden;
    // ещё не всё готово — ждём немного, а не показываем наполовину загруженное
    if (!ready && waited < 20) { waited++; return setTimeout(wave, 500); }
    waited = 0;
    if (ready) {
      const box = img.parentElement;
      box.classList.add('waving');
      setTimeout(() => box.classList.remove('waving'), DURATION);
    }
    setTimeout(wave, EVERY);
  }

  setTimeout(prepare, 100);
  setTimeout(wave, FIRST);
})();
