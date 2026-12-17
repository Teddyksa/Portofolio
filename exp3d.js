/* Latar 3D slide Experience: model Telkom Landmark Tower (dibuat di Blender, diekspor ke GLB).
   Kamera turun dari puncak menara ke dasar gedung mengikuti persentase scroll slide.
   Bila WebGL / CDN / berkas model gagal dimuat, kelas .no3d menampilkan foto cadangan. */
(function () {
  var sec = document.getElementById('experience');
  if (!sec) return;
  var host = sec.querySelector('.exp-bg');
  if (!host) return;
  var MODEL = 'Models/telkom-landmark-tower.glb';
  function fail(e) { console.warn('exp3d:', e); host.classList.add('no3d'); }

  Promise.all([import('three'), import('three/addons/loaders/GLTFLoader.js')])
    .then(function (m) { init(m[0], m[1].GLTFLoader); })
    .catch(fail);

  function init(THREE, GLTFLoader) {
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); }
    catch (e) { fail(e); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    var cv = renderer.domElement; cv.className = 'exp-canvas'; cv.style.opacity = '0'; cv.style.transition = 'opacity .9s ease';
    host.appendChild(cv);

    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(32, 1, 1, 3000);
    scene.add(new THREE.HemisphereLight(0xcfe9ff, 0x0a2644, 1.25));
    var key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-160, 320, 240); scene.add(key);
    var rim = new THREE.DirectionalLight(0x5fd4ff, 1.3); rim.position.set(220, 120, -200); scene.add(rim);

    /* tampilan: kaca biru tua senada tema, rusuk putih kebiruan, logo merah-putih asli */
    function restyle(mat) {
      var n = mat.name || '', m;
      if (/Kaca_Gelap/.test(n)) m = new THREE.MeshStandardMaterial({ color: 0x14406d, metalness: 0.5, roughness: 0.28, emissive: 0x0b2d52, emissiveIntensity: 0.9 });
      else if (/Kaca_(Kanopi|Mahkota)/.test(n)) m = new THREE.MeshStandardMaterial({ color: 0x4aa8e8, transparent: true, opacity: 0.32, metalness: 0.2, roughness: 0.1, depthWrite: false, emissive: 0x1a5f94, emissiveIntensity: 0.55, side: THREE.DoubleSide });
      else if (/Core_Gelap/.test(n)) m = new THREE.MeshStandardMaterial({ color: 0x0c2540, metalness: 0.3, roughness: 0.5, emissive: 0x06182c, emissiveIntensity: 0.8 });
      else if (/Mullion/.test(n)) m = new THREE.MeshStandardMaterial({ color: 0xa9d6f7, metalness: 0.3, roughness: 0.35, emissive: 0x5fa8dc, emissiveIntensity: 0.65 });
      else if (/Rusuk_Putih/.test(n)) m = new THREE.MeshStandardMaterial({ color: 0xf2f8ff, metalness: 0.1, roughness: 0.3, emissive: 0xcfe9ff, emissiveIntensity: 0.6 });
      else if (/Logo_Merah/.test(n)) m = new THREE.MeshStandardMaterial({ color: 0xff2a1a, metalness: 0.2, roughness: 0.3, emissive: 0xff2a1a, emissiveIntensity: 1.0 });
      else if (/Logo_Putih/.test(n)) m = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.1, roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.8 });
      else return mat;
      m.name = n; return m;
    }

    var topY = 228, midX = 0, midZ = 0, loaded = false;
    new GLTFLoader().load(MODEL, function (gltf) {
      var model = gltf.scene;
      var edgeMat = new THREE.LineBasicMaterial({ color: 0x8fd2ff, transparent: true, opacity: 0.75 });
      model.traverse(function (o) {
        if (!o.isMesh) return;
        o.material = Array.isArray(o.material) ? o.material.map(restyle) : restyle(o.material);
        if (/Kaca_Gelap|Core_Gelap|Badan_Kaca|Podium_Kaca|Gedung(Kiri|Kanan)_Kaca|Helipad_Dek/.test(o.name + ' ' + (o.material.name || ''))) {
          var e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 25), edgeMat);
          o.add(e);
        }
      });
      scene.add(model);
      var box = new THREE.Box3().setFromObject(model);
      topY = box.max.y;
      midX = (box.min.x + box.max.x) / 2 * 0.15; midZ = 0;
      // cincin dasar tipis sebagai pijakan visual (senada kisi cetak biru)
      var grid = new THREE.PolarGridHelper(420, 16, 14, 96, 0x5fd4ff, 0x5fd4ff);
      grid.material.transparent = true; grid.material.opacity = 0.16; grid.position.y = -0.2;
      scene.add(grid);
      loaded = true;
      cv.style.opacity = '1';
      host.classList.add('ok3d');
      draw(performance.now(), true);
    }, undefined, fail);

    /* ---------- kamera mengikuti scroll ---------- */
    var host_w = 1, host_h = 1, running = false, raf = 0;
    var ps = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    function lerp(a, b, t) { return a + (b - a) * t; }
    function progress() {
      var r = sec.getBoundingClientRect(), span = Math.max(1, r.height - window.innerHeight);
      return Math.max(0, Math.min(1, -r.top / span));
    }
    function resize() {
      var r = host.getBoundingClientRect();
      host_w = Math.max(1, Math.round(r.width)); host_h = Math.max(1, Math.round(r.height));
      renderer.setSize(host_w, host_h);
      cam.aspect = host_w / host_h;
      draw(performance.now(), true);
    }
    function draw(now, snap) {
      if (!loaded) return;
      var p = progress();
      ps = (reduce || snap) ? p : ps + (p - ps) * 0.12;
      mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
      var t = now / 1000, wide = host_w >= 1024;
      // makin ke bawah: target turun dari puncak ke dasar, kamera menjauh agar podium dan gedung samping ikut terlihat
      var ty = lerp(topY - 16, 26, ps);
      var D = lerp(wide ? 150 : 190, wide ? 250 : 330, Math.pow(ps, 1.15));
      var el = lerp(0.1, 0.36, ps) + my * 0.03;
      var az = lerp(-0.5, 0.42, ps) + (reduce ? 0 : Math.sin(t * 0.2) * 0.05) + mx * 0.1;
      var tx = midX * ps;
      cam.position.set(tx + Math.sin(az) * Math.cos(el) * D, ty + Math.sin(el) * D, midZ + Math.cos(az) * Math.cos(el) * D);
      cam.lookAt(tx, ty, midZ);
      cam.setViewOffset(host_w, host_h, -host_w * (wide ? lerp(0.36, 0.2, ps) : 0.03), 0, host_w, host_h);
      cam.updateProjectionMatrix();
      renderer.render(scene, cam);
    }
    function loop(now) { if (!running) return; draw(now, false); raf = requestAnimationFrame(loop); }
    function start() { if (running) return; running = true; raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }

    if (window.ResizeObserver) new ResizeObserver(resize).observe(host); else addEventListener('resize', resize);
    resize();
    addEventListener('scroll', function () { if (!running) draw(performance.now(), true); }, { passive: true });
    sec.addEventListener('pointermove', function (e) {
      tmx = (e.clientX / window.innerWidth - 0.5) * 2; tmy = (e.clientY / window.innerHeight - 0.5) * 2;
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }, { threshold: 0 }).observe(sec);
    } else start();
  }
})();
