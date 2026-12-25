/* 3D-тушканчик на главной. Модель лежит в jerboa-model.js, поэтому работает и с file:// */
(() => {
  if (!window.THREE || !THREE.GLTFLoader || !window.JERBOA_GLB_BASE64) return; // остаётся обычная картинка
  const canvas = document.createElement('canvas');
  canvas.className = 'jerboa-canvas';
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch (e) { return; }
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 760 / 842, .1, 30);
  camera.position.set(0, 1.35, 5.4);
  camera.lookAt(0, 1.12, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b5a7a, .9));
  const sun = new THREE.DirectionalLight(0xffffff, .65);
  sun.position.set(-2, 3, 4);
  scene.add(sun);

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();
  const look = { x: 0, y: 0 };
  let mixer, idle, waveAct, head, lids, raf = 0, visible = false, last = 0;
  let waveTimer, nextBlink = 3, blinkAt = -1, time = 0;

  function wave() {
    if (!mixer || calm) return;
    clearTimeout(waveTimer);
    if (!waveAct.isRunning() || waveAct.getEffectiveWeight() < 1) {
      waveAct.reset().play();
      idle.crossFadeTo(waveAct, .2, false);
    }
    waveTimer = setTimeout(() => { idle.reset().play(); waveAct.crossFadeTo(idle, .25, false); }, 2500);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 1000 / 60 - 1) return; // не больше 60 FPS на 120/144 Гц
    last = now;
    const dt = Math.min(clock.getDelta(), .05);
    time += dt;
    if (!calm) mixer.update(dt);
    const k = 1 - Math.pow(.001, dt); // lerp, не зависящий от частоты кадров
    head.rotation.y += (look.x * .55 - head.rotation.y) * k;
    head.rotation.x += (look.y * .25 - head.rotation.x) * k;
    if (time > nextBlink) { blinkAt = time; nextBlink = time + 3 + Math.random() * 2; }
    const p = (time - blinkAt) / .18;
    lids.visible = blinkAt >= 0 && p < 1;
    if (lids.visible) lids.scale.y = Math.max(.001, Math.sin(p * Math.PI));
    renderer.render(scene, camera);
  }

  function toggle() {
    const run = visible && mixer && !document.hidden && canvas.isConnected;
    if (run && !raf) { clock.getDelta(); raf = requestAnimationFrame(frame); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; toggle(); }, { threshold: .15 });
  const ro = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w && h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  });

  // pages.js перерисовывает главную при переходах, поэтому canvas возвращаем на место
  function mount() {
    const box = document.querySelector('.hero-window .brand-emblem');
    if (mixer && box && !box.contains(canvas)) { box.replaceChildren(canvas); box.removeAttribute('aria-hidden'); }
    toggle();
  }

  const bytes = Uint8Array.from(atob(window.JERBOA_GLB_BASE64), c => c.charCodeAt(0));
  new THREE.GLTFLoader().parse(bytes.buffer, '', gltf => {
    head = gltf.scene.getObjectByName('Head');
    lids = gltf.scene.getObjectByName('Eyelids');
    if (!head || !lids) return console.error('Jerboa: в модели нет Head или Eyelids');
    gltf.scene.rotation.y = -.15;
    scene.add(gltf.scene);
    mixer = new THREE.AnimationMixer(gltf.scene);
    const clip = n => mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations, n));
    idle = clip('Idle').play();
    waveAct = clip('Wave');
    mount();
    new MutationObserver(mount).observe(document.body, { childList: true, subtree: true });
    io.observe(canvas);
    ro.observe(canvas);
  }, err => console.error('Jerboa:', err));

  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Тушканчик Frostrix');
  canvas.addEventListener('click', wave);
  document.addEventListener('click', e => { if (e.target.closest('#copyIp')) wave(); });
  document.addEventListener('visibilitychange', toggle);
  if (!calm) addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    const clamp = v => Math.max(-1, Math.min(1, v));
    look.x = clamp((e.clientX - r.left - r.width / 2) / (innerWidth / 2));
    look.y = clamp((e.clientY - r.top - r.height * .35) / (innerHeight / 2));
  }, { passive: true });
})();
