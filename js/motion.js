/* GasKita - hero 3D tank (Three.js). Falls back to the static SVG tank if Three.js or WebGL is unavailable. */
(function () {
  const box = document.getElementById('hero3d');
  if (!box) return;
  function start() {
    try {
      const T = window.THREE; if (!T) return;
      const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
      const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.1, 50); cam.position.set(0, 0.4, 7);
      scene.add(new T.AmbientLight(0xffffff, 0.8));
      const dl = new T.DirectionalLight(0xffffff, 0.9); dl.position.set(3, 4, 5); scene.add(dl);
      const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0x606c38, roughness: 0.45, metalness: 0.1 });
      g.add(new T.Mesh(new T.CylinderGeometry(1, 1, 2, 48), m));
      const top = new T.Mesh(new T.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), m); top.position.y = 1; g.add(top);
      const bot = new T.Mesh(new T.SphereGeometry(1, 48, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m); bot.position.y = -1; g.add(bot);
      const dark = new T.MeshStandardMaterial({ color: 0x283618 });
      const v = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.35, 24), dark); v.position.y = 2.1; g.add(v);
      const band = new T.Mesh(new T.CylinderGeometry(1.01, 1.01, 0.7, 48), new T.MeshStandardMaterial({ color: 0xf5f1e8 })); g.add(band);
      scene.add(g);
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      function size() { const w = box.clientWidth, h = box.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      box.appendChild(cv); size(); addEventListener('resize', size);
      let mx = 0; box.addEventListener('pointermove', e => { const b = box.getBoundingClientRect(); mx = ((e.clientX - b.left) / b.width - 0.5) * 0.8; });
      (function loop() { g.rotation.y += still ? 0 : 0.008; g.rotation.z = -0.12 + mx * 0.2; g.rotation.x = 0.1; r.render(scene, cam); if (!still) requestAnimationFrame(loop); })();
      if (still) { r.render(scene, cam); }
      box.classList.add('ready');
    } catch (e) { /* keep fallback */ }
  }
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload = start; s.onerror = () => {}; document.head.appendChild(s);
})();
