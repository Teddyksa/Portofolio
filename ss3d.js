/* Latar 3D blok International Summer School: bendera Indonesia (kiri) dan Malaysia (kanan) berkibar.
   Gaya senada halaman Experience: Three.js, tiang cyan, kisi cetak biru, kamera ikut scroll.
   Bila WebGL / CDN gagal, latar dibiarkan kosong (isi tetap terbaca). */
(function () {
  var sec = document.getElementById('ssFeature');
  var host = sec && sec.parentNode.querySelector('.ss-bg3d');
  if (!host) return;
  import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js').then(init).catch(function (e) { console.warn('ss3d:', e); });

  function init(THREE) {
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    var cv = renderer.domElement; cv.className = 'ss-canvas';
    host.appendChild(cv);

    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(32, 1, 1, 2000);
    scene.add(new THREE.HemisphereLight(0xcfe9ff, 0x0a2644, 1.5));
    var key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-80, 120, 200); scene.add(key);
    var rim = new THREE.DirectionalLight(0x5fd4ff, 1.2); rim.position.set(120, 60, -120); scene.add(rim);

    /* ---------- tekstur bendera (digambar di canvas) ---------- */
    function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
    function star(x, cx, cy, R, r, n, rot) {
      x.beginPath();
      for (var i = 0; i < n * 2; i++) { var a = rot + i * Math.PI / n, rr = i % 2 ? r : R; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
      x.closePath(); x.fill();
    }
    function texIndonesia() {
      var o = canvas(900, 600), x = o[1];
      x.fillStyle = '#e70011'; x.fillRect(0, 0, 900, 300); x.fillStyle = '#ffffff'; x.fillRect(0, 300, 900, 300);
      return o[0];
    }
    function texMalaysia() {
      var o = canvas(1200, 600), x = o[1], sh = 600 / 14;
      for (var i = 0; i < 14; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#cc0001'; x.fillRect(0, i * sh, 1200, sh + 1); }
      x.fillStyle = '#010066'; x.fillRect(0, 0, 600, sh * 8);
      var cy = sh * 4, cx = 255;
      x.fillStyle = '#ffcc00'; x.beginPath(); x.arc(cx, cy, sh * 2.9, 0, 7); x.fill();
      x.fillStyle = '#010066'; x.beginPath(); x.arc(cx + sh * 0.75, cy, sh * 2.4, 0, 7); x.fill();
      x.fillStyle = '#ffcc00'; star(x, cx + sh * 1.9, cy, sh * 2.5, sh * 1.0, 14, -Math.PI / 2);
      return o[0];
    }
    function tex(c) { var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

    var poleM = new THREE.MeshStandardMaterial({ color: 0x8fd2ff, metalness: .5, roughness: .3, emissive: 0x2a78b8, emissiveIntensity: .8 });
    var baseM = new THREE.MeshStandardMaterial({ color: 0x14406d, metalness: .4, roughness: .4, emissive: 0x0b2d52, emissiveIntensity: .9 });
    var ringM = new THREE.LineBasicMaterial({ color: 0x5fd4ff, transparent: true, opacity: .35 });

    var whiteM = new THREE.MeshStandardMaterial({ color: 0xf2f4f6, metalness: .12, roughness: .22, emissive: 0x6f8fb0, emissiveIntensity: .18 });
    var goldM = new THREE.MeshStandardMaterial({ color: 0xe0a93e, metalness: .85, roughness: .28, emissive: 0x7a4f08, emissiveIntensity: .45 });
    var Y0 = 0, HP = 1400, HPc = 600; // dasar tiang dan tinggi tiang (satuan dunia)
    function buildPole(g) {
      var P = function (r, y) { return new THREE.Vector2(r, y); };
      // dudukan melebar seperti terompet + badan bawah
      var low = [P(0.01, 0), P(12.5, 0), P(12.5, 1.1), P(11, 2), P(8.4, 3.2), P(5.8, 5.6), P(4.3, 9), P(3.5, 14), P(3.1, 20), P(3.0, 24)];
      var m = new THREE.Mesh(new THREE.LatheGeometry(low, 48), whiteM); m.position.y = Y0; g.add(m);
      var lipM = new THREE.Mesh(new THREE.TorusGeometry(12.3, .55, 8, 48), goldM); lipM.rotation.x = Math.PI / 2; lipM.position.y = Y0 + .9; g.add(lipM);
      // cincin emas bawah dan atas bunga teratai
      [24.6, 34.6].forEach(function (y) { var r = new THREE.Mesh(new THREE.TorusGeometry(3.3, .7, 8, 32), goldM); r.rotation.x = Math.PI / 2; r.position.y = Y0 + y; g.add(r); });
      // kelopak teratai: dua lapis
      for (var layer = 0; layer < 2; layer++) {
        var n = 14, r0 = 3.4 + layer * .5, y0 = 26.2 + layer * 2.6;
        for (var i = 0; i < n; i++) {
          var a = (i + layer * .5) / n * Math.PI * 2;
          var p = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), goldM);
          p.scale.set(1.35, 4.3, .75); p.position.set(Math.cos(a) * r0, Y0 + y0 + 3.4, Math.sin(a) * r0);
          p.rotation.y = -a + Math.PI / 2; p.rotateX(-.28); g.add(p);
        }
      }
      // badan tiang meruncing ke atas
      var L = HP - 36, shaft = [P(3.0, 0), P(2.9, 20), P(2.7, L * .25), P(2.4, L * .55), P(2.0, L * .8), P(1.6, L)];
      var sh = new THREE.Mesh(new THREE.LatheGeometry(shaft, 32), whiteM); sh.position.y = Y0 + 35; g.add(sh);
      // finial emas di puncak
      var top = Y0 + HP - 1;
      var ball = new THREE.Mesh(new THREE.SphereGeometry(2.3, 16, 12), goldM); ball.position.y = top + 1.5; g.add(ball);
      var tip = new THREE.Mesh(new THREE.ConeGeometry(.9, 5, 12), goldM); tip.position.y = top + 5.5; g.add(tip);
      // tali kerekan tipis di sisi tiang
      var rope = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, HP - 52, 6), new THREE.MeshStandardMaterial({ color: 0xe9eef3, roughness: .8 })); rope.position.set(1.8, Y0 + 38 + (HP - 52) / 2, 0); g.add(rope);
      // kisi cetak biru di dasar
      var ring = new THREE.PolarGridHelper(36, 8, 5, 48, 0x5fd4ff, 0x5fd4ff); ring.position.y = Y0 - .3; ring.material.transparent = true; ring.material.opacity = .3; g.add(ring);
      return { sh: sh, ball: ball, tip: tip, rope: rope };
    }
    var flags = [];
    function makeFlag(canvasEl, fw, fh, phase, dir) {
      var g = new THREE.Group();
      var geo = new THREE.PlaneGeometry(fw, fh, 36, 18); geo.translate(fw / 2, -fh / 2, 0);
      var t = tex(canvasEl);
      var mat = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .32, roughness: .75, metalness: 0, side: THREE.DoubleSide });
      var mesh = new THREE.Mesh(geo, mat); mesh.position.set(1.2, HP - 8, 0); if (dir < 0) { mesh.scale.x = -1; mesh.position.x = -1.2; } g.add(mesh);
      var pr = buildPole(g);
      scene.add(g);
      var f = { pr: pr, mesh: mesh, g: g, geo: geo, w: fw, h: fh, ph: phase, orig: geo.attributes.position.array.slice() };
      flags.push(f); return f;
    }
    function setPole(f, H) { // tinggi tiang mengikuti tinggi kartu (tertutup / terbuka)
      var p = f.pr, top = H - 1;
      p.sh.scale.y = Math.max(.05, (H - 36) / (HP - 36));
      p.ball.position.y = top + 1.5; p.tip.position.y = top + 5.5;
      p.rope.scale.y = Math.max(.05, (H - 52) / (HP - 52)); p.rope.position.y = 38 + (H - 52) / 2;
      f.mesh.position.y = H - 8;
    }
    var fID = makeFlag(texIndonesia(), 66, 44, 0, -1);
    var fMY = makeFlag(texMalaysia(), 78, 39, 1.7, 1);

    function wave(f, t) {
      var p = f.geo.attributes.position, o = f.orig;
      for (var i = 0; i < p.count; i++) {
        var x = o[i * 3], y = o[i * 3 + 1], k = x / f.w;
        p.array[i * 3 + 2] = Math.sin(x * .13 - t * 3.1 + f.ph) * 4.2 * k + Math.sin(x * .08 + y * .09 - t * 2.2) * 1.6 * k;
      }
      p.needsUpdate = true; f.geo.computeVertexNormals();
    }

    var W = 1, H = 1, halfW = 100, running = false, raf = 0, ps = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
    var D = 345, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    var sCur = 1, isShort = true, stage = sec.parentNode;
    var FK = 1.35; // bendera dibuat lebih besar dari proporsi tiang
    function layout() {
      var hr = host.getBoundingClientRect(), sr = sec.getBoundingClientRect();
      var cardL = sr.left - hr.left, cardR = sr.right - hr.left, upp = 2 * halfWOf() / W;
      var inset = Math.min(34, W * .02);                       // tiang digeser sedikit ke dalam kartu
      var margin = Math.max(0, Math.min(cardL, W - cardR));
      var flagPx = Math.max(90, (margin + inset) * .95);       // lebar bendera yang tersedia di luar tiang
      var s = Math.max(.4, Math.min(1.3, flagPx * upp / (78 * FK)));
      isShort = stage.classList.contains('ss-short');
      HPc = isShort ? (.94 * 2 * D * Math.tan(16 * Math.PI / 180)) / s : Math.min(HP, Math.max(230, Math.min(520, sr.height * upp * .6)) / s);
      setPole(fID, HPc); setPole(fMY, HPc);
      sCur = s; fID.g.scale.setScalar(s); fMY.g.scale.setScalar(s);
      fID.mesh.scale.y = FK; fMY.mesh.scale.y = FK; fID.mesh.scale.x = -FK; fMY.mesh.scale.x = FK;
      fID.g.position.set((cardL + inset - W / 2) * upp, 0, 0);  // kiri: bendera berkibar ke kiri (luar)
      fMY.g.position.set((cardR - inset - W / 2) * upp, 0, 0);  // kanan: bendera berkibar ke kanan (luar)
    }
    function halfWOf() { return D * Math.tan(16 * Math.PI / 180) * (W / H); }
    function progress() { var r = sec.getBoundingClientRect(); return Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - window.innerHeight, r.height * .5))); }
    function resize() {
      var r = host.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      renderer.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); layout(); draw(performance.now(), true);
    }
    function draw(now, snap) {
      layout();
      var t = now / 1000, p = isShort ? 0 : progress(); ps = (reduce || snap) ? p : ps + (p - ps) * .1;
      mx += (tmx - mx) * .06; my += (tmy - my) * .06;
      if (!reduce) { wave(fID, t); wave(fMY, t); } else if (snap) { wave(fID, 0); wave(fMY, 0); }
      var cyTop = (HPc - 36) * sCur, cy = isShort ? 93 : cyTop + (92 - cyTop) * ps; // kamera menyusuri tiang: dari bendera di puncak ke dasar, sesuai persentase scroll
      var az = (ps - .5) * .06 + mx * .02, el = .06 + my * .02;
      cam.position.set(Math.sin(az) * D, Math.sin(el) * D + cy, Math.cos(az) * Math.cos(el) * D);
      cam.lookAt(0, cy, 0);
      renderer.render(scene, cam);
    }
    function loop(now) { if (!running) return; draw(now, false); raf = requestAnimationFrame(loop); }
    function start() { if (!running) { running = true; raf = requestAnimationFrame(loop); } }
    function stop() { running = false; cancelAnimationFrame(raf); }
    if (window.ResizeObserver) { var ro = new ResizeObserver(resize); ro.observe(host); ro.observe(sec); } else addEventListener('resize', resize);
    resize();
    addEventListener('scroll', function () { draw(performance.now(), true); }, { passive: true });
    sec.addEventListener('pointermove', function (e) { tmx = (e.clientX / innerWidth - .5) * 2; tmy = (e.clientY / innerHeight - .5) * 2; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }, { threshold: 0 }).observe(sec); else start();
  }
})();
