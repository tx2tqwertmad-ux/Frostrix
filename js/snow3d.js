/* Снегопад: все снежинки за один draw call, движение считает видеокарта */
(() => {
  const canvas = document.getElementById('snow');
  if (!canvas || !window.THREE || !THREE.GLTFLoader || !window.SNOWFLAKE_GLB_BASE64) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' }); }
  catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -100, 100);
  const uniforms = { time: { value: 0 }, view: { value: new THREE.Vector2(1, 1) } };

  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      attribute vec4 seed; // x: место, y: фаза падения, z: глубина, w: случайность
      uniform float time; uniform vec2 view;
      varying float alpha; varying float shade;
      mat2 rot(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
      void main() {
        float near = seed.z * seed.z;            // мелких больше, чем крупных
        float size = mix(2.5, 11.0, near);
        float speed = mix(18.0, 55.0, near);     // пикселей в секунду
        float span = view.y + 40.0;
        float p = fract(seed.y + time * speed / span);
        vec3 v = position * size;
        v.xz = rot(sin(time * .6 + seed.w * 6.28) * .9) * v.xz;
        v.xy = rot(time * (seed.w - .5) * .9 + seed.w * 6.28) * v.xy;
        vec2 at = vec2(seed.x * view.x + sin(time * (.35 + seed.w * .4) + seed.w * 40.0) * mix(8.0, 30.0, near),
                       view.y + 20.0 - p * span);
        alpha = smoothstep(0.0, .12, p) * (1.0 - smoothstep(.85, 1.0, p)) * mix(.4, .95, near);
        shade = .86 + .14 * abs(normalize(normal).z);
        gl_Position = projectionMatrix * vec4(v.xy + at, v.z, 1.0);
      }`,
    fragmentShader: `
      varying float alpha; varying float shade;
      void main() { gl_FragColor = vec4(vec3(.957, .976, 1.0) * shade, alpha); }`
  });

  let raf = 0, last = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 1000 / 60 - 1) return;
    uniforms.time.value += Math.min((now - last) / 1000, .05);
    last = now;
    renderer.render(scene, camera);
  }
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.right = w; camera.top = h; camera.updateProjectionMatrix();
    uniforms.view.value.set(w, h);
  }
  function toggle() {
    cancelAnimationFrame(raf); raf = 0;
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  const bytes = Uint8Array.from(atob(window.SNOWFLAKE_GLB_BASE64), c => c.charCodeAt(0));
  new THREE.GLTFLoader().parse(bytes.buffer, '', gltf => {
    let flake;
    gltf.scene.traverse(o => { if (o.isMesh) flake = o; });
    if (!flake) return console.error('Snow: в модели нет меша');
    const count = Math.max(300, Math.min(500, Math.round(innerWidth / 4)));
    const geometry = flake.geometry.clone();
    geometry.setAttribute('seed', new THREE.InstancedBufferAttribute(
      Float32Array.from({ length: count * 4 }, Math.random), 4));
    const snow = new THREE.InstancedMesh(geometry, material, count);
    snow.frustumCulled = false; // положения задаёт шейдер
    scene.add(snow);
    resize();
    addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', toggle);
    toggle();
  }, err => console.error('Snow:', err));
})();
