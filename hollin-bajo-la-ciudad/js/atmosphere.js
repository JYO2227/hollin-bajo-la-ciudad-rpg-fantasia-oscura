(function (H) {
  'use strict';

  function glowTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(163,40,42,0.55)');
    g.addColorStop(0.45, 'rgba(90,22,24,0.20)');
    g.addColorStop(1, 'rgba(12,10,9,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  H.startAtmosphere = function (canvas) {
    if (!canvas || !window.THREE) return;

    var THREE = window.THREE;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: false,
        powerPreference: 'low-power'
      });
    } catch (_) {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    var scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0c0a09, 0.07);

    var camera = new THREE.PerspectiveCamera(60, 1, 0.1, 60);
    camera.position.set(0, 0, 10);

    var glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(THREE),
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    }));
    glow.position.set(0, -1.2, -12);
    glow.scale.set(18, 14, 1);
    scene.add(glow);

    var columnGeo = new THREE.BoxGeometry(0.6, 24, 0.6);
    var columnMat = new THREE.MeshBasicMaterial({ color: 0x16120f });
    for (var i = 0; i < 14; i++) {
      var col = new THREE.Mesh(columnGeo, columnMat);
      col.position.set((Math.random() - 0.5) * 22, (Math.random() - 0.5) * 6, -3 - Math.random() * 14);
      col.rotation.z = (Math.random() - 0.5) * 0.06;
      scene.add(col);
    }

    var N = 220;
    var positions = new Float32Array(N * 3);
    var speeds = new Float32Array(N);
    for (var j = 0; j < N; j++) {
      positions[j * 3] = (Math.random() - 0.5) * 18;
      positions[j * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[j * 3 + 2] = -Math.random() * 12;
      speeds[j] = 0.25 + Math.random() * 0.7;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    var ash = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xc9b78d,
      size: 0.045,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    }));
    scene.add(ash);

    function resize() {
      var w = window.innerWidth;
      var h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (reduce) {
      renderer.render(scene, camera);
      window.addEventListener('resize', function () {
        renderer.render(scene, camera);
      }, { passive: true });
      return;
    }

    var t = 0;
    function frame() {
      requestAnimationFrame(frame);
      if (document.hidden) return;
      t += 0.016;

      var p = geo.attributes.position.array;
      for (var i = 0; i < N; i++) {
        var k = i * 3;
        p[k] += Math.sin(t * 0.4 + i) * 0.0009;
        p[k + 1] -= speeds[i] * 0.016;
        p[k + 2] += Math.cos(t * 0.3 + i) * 0.0006;
        if (p[k + 1] < -7) {
          p[k + 1] = 7;
          p[k] = (Math.random() - 0.5) * 18;
          p[k + 2] = -Math.random() * 12;
        }
      }
      geo.attributes.position.needsUpdate = true;

      camera.position.x = Math.sin(t * 0.12) * 0.5;
      camera.position.y = Math.cos(t * 0.09) * 0.3;
      glow.material.opacity = 0.45 + Math.sin(t * 0.5) * 0.07;

      renderer.render(scene, camera);
    }

    frame();
  };
})(window.HOLLIN || (window.HOLLIN = {}));
