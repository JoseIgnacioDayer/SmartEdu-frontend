/* SmartEdu — Tema "Aula": útiles escolares 3D de fondo + goma de borrar entre páginas */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Transición con la goma ── */
  function mk(cls) { var d = document.createElement('div'); d.className = cls; return d; }
  var wipe, eraser;
  function build() {
    if (reduce) return;
    wipe = mk('aula-wipe reveal'); eraser = mk('aula-eraser reveal');
    document.body.appendChild(wipe); document.body.appendChild(eraser);
    setTimeout(function () { wipe.style.display = 'none'; eraser.style.display = 'none'; }, 800);
  }
  function leaveTo(url) {
    if (reduce || !wipe) { location.href = url; return; }
    wipe.className = 'aula-wipe cover'; eraser.className = 'aula-eraser cover';
    wipe.style.display = eraser.style.display = 'block';
    setTimeout(function () { location.href = url; }, 520);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var h = a.getAttribute('href');
    if (a.target === '_blank' || !h || h.charAt(0) === '#' || /^(https?:|mailto:|tel:|javascript:)/i.test(h) || !/\.html($|[?#])/i.test(h)) return;
    e.preventDefault(); leaveTo(a.href);
  });
  addEventListener('pageshow', function (e) { if (e.persisted && wipe) { wipe.style.display = eraser.style.display = 'none'; } });
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);

  /* ── Útiles escolares 3D (detrás del contenido, se ven en los márgenes y huecos) ── */
  function scene3d() {
    if (!window.THREE) return;
    var R = Math.random, TAU = Math.PI * 2, TH = Math.tan(31 * Math.PI / 180);
    var cv = document.createElement('canvas'); cv.id = 'aula-gl'; cv.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(cv, document.body.firstChild);
    var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, .1, 100);
    scene.add(new THREE.AmbientLight(0xffffff, .85));
    var dl = new THREE.DirectionalLight(0xffffff, .8); dl.position.set(3, 5, 4); scene.add(dl);
    var OP = innerWidth < 1024 ? .25 : .5;
    function mesh(g, c) { return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: .8, transparent: true, opacity: OP })); }
    function obj(k) {
      var g = new THREE.Group(), j;
      if (k === 0) { g.add(mesh(new THREE.IcosahedronGeometry(.4, 0), 0xffe27a)); for (j = 0; j < 2; j++) { var t = mesh(new THREE.TorusGeometry(.9, .045, 6, 40), 0xf4f1e4); t.rotation.set(j * 1.1, j * .8, 0); g.add(t); } }
      else if (k === 1) { g.add(mesh(new THREE.BoxGeometry(1.4, .25, 1), 0x5d8fc4)); var p = mesh(new THREE.BoxGeometry(1.3, .2, .9), 0xfff4d6); p.position.x = .06; g.add(p); }
      else if (k === 2) { var c = mesh(new THREE.CylinderGeometry(.13, .13, .9, 8), 0xf4f1e4); c.rotation.z = 1.1; g.add(c); }
      else if (k === 3) { var b = mesh(new THREE.CylinderGeometry(.14, .14, 1.4, 6), 0xffd84a), t2 = mesh(new THREE.ConeGeometry(.14, .35, 6), 0xffd9b0); t2.position.y = .87; g.add(b); g.add(t2); }
      else if (k === 4) { var e = mesh(new THREE.CylinderGeometry(.75, .75, .1, 3), 0xa6d8f5); e.rotation.x = Math.PI / 2; g.add(e); }
      else { g.add(mesh(new THREE.SphereGeometry(.5, 10, 8), 0x5d8fc4)); var r = mesh(new THREE.TorusGeometry(.72, .04, 6, 30), 0xc58b4e); r.rotation.x = 1.2; g.add(r); }
      g.userData = { rx: (R() - .5) * 1.6, ry: (R() - .5) * 1.6, ph: R() * TAU };
      return g;
    }
    var objs = [];
    for (var i = 0; i < 16; i++) { var o = obj(i % 6); scene.add(o); objs.push(o); }
    function place() {
      objs.forEach(function (o) {
        var u = o.userData, d = 8 + R() * 10, hw = TH * d * cam.aspect;
        u.bx = (R() * 2 - 1) * hw * .95; u.by = (R() * 2 - 1) * TH * d * .9; o.position.set(u.bx, u.by, -d);
      });
    }
    function size() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); place(); }
    size(); addEventListener('resize', size);
    var mx = 0, my = 0, tx = 0, ty = 0, last = performance.now();
    addEventListener('mousemove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
    (function frame(t) {
      var dt = Math.min((t - last) / 1000, .05); last = t;
      mx += (tx - mx) * .05; my += (ty - my) * .05; cam.position.set(mx * .8, -my * .6, 0);
      objs.forEach(function (o) { var u = o.userData; if (!reduce) { o.rotation.x += dt * .4 * u.rx; o.rotation.y += dt * .4 * u.ry; o.position.y = u.by + Math.sin(t * .001 + u.ph) * .25; } });
      renderer.render(scene, cam); requestAnimationFrame(frame);
    })(last);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scene3d); else scene3d();
})();
