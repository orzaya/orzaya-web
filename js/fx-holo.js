/* ORZAYA · capa "holo": tipografía holográfica que reacciona al ratón/giroscopio,
   3D en tarjetas y botellas, brillo holográfico, cursor propio y botones imán.
   Solo añade; no cambia el contenido. Respeta "reducir movimiento". */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;

  function ready(fn){ if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    // 1 · Marcar titulares holográficos
    var holos = Array.prototype.slice.call(document.querySelectorAll(
      '.hero__logo, .h2, .bottle__name, .prod__name, .close__t, .co__brand'));
    holos.forEach(function (el) { el.classList.add('holo'); });

    // 2 · Brillo holográfico en tarjetas y fichas
    document.querySelectorAll('.g-card, .prod__media, .co__card').forEach(function (el) { el.classList.add('fx-sheen'); });
    // Botellas que flotan en 3D
    var floats = Array.prototype.slice.call(document.querySelectorAll('.prod__img, .hero__media picture'));
    floats.forEach(function (el) { el.classList.add('fx-float'); });

    if (reduce) return;

    // ---- Reacción de los titulares (ratón o giroscopio) ----
    var px = 0.5, py = 0.5, tx = 0.5, ty = 0.5, t0 = performance.now(), raf = 0;
    function onMove(x, y){ tx = x; ty = y; if (!raf) raf = requestAnimationFrame(tick); }
    function tick(now){
      raf = 0;
      px += (tx - px) * 0.12; py += (ty - py) * 0.12;
      var ang = 120 + (px - 0.5) * 140 + ((now - t0) / 60) % 360 * 0.15;
      for (var i = 0; i < holos.length; i++){
        var el = holos[i], r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        // posición del reflejo relativa al titular
        var lx = ((px * innerWidth) - r.left) / (r.width || 1);
        var ly = ((py * innerHeight) - r.top) / (r.height || 1);
        el.style.setProperty('--hx', (Math.max(-0.3, Math.min(1.3, lx)) * 100).toFixed(1) + '%');
        el.style.setProperty('--hy', (Math.max(-0.5, Math.min(1.5, ly)) * 100).toFixed(1) + '%');
        el.style.setProperty('--ha', ang.toFixed(1) + 'deg');
        el.style.setProperty('--try', ((px - 0.5) * 10).toFixed(2) + 'deg');
        el.style.setProperty('--trx', ((0.5 - py) * 8).toFixed(2) + 'deg');
      }
      for (var j = 0; j < floats.length; j++){
        floats[j].style.setProperty('--fx', ((px - 0.5) * 18).toFixed(1) + 'px');
        floats[j].style.setProperty('--fy', ((py - 0.5) * 12).toFixed(1) + 'px');
        floats[j].style.setProperty('--fr', ((px - 0.5) * 8).toFixed(1) + 'deg');
      }
      if (Math.abs(tx - px) > 0.001 || Math.abs(ty - py) > 0.001) raf = requestAnimationFrame(tick);
    }
    addEventListener('pointermove', function (e) { onMove(e.clientX / innerWidth, e.clientY / innerHeight); }, { passive: true });
    // Móvil: el reflejo sigue al scroll y al giro del teléfono
    addEventListener('scroll', function () { if (!fine) onMove(0.5 + Math.sin(scrollY / 400) * 0.35, 0.4); }, { passive: true });
    addEventListener('deviceorientation', function (e) {
      if (e.gamma == null) return;
      onMove(0.5 + Math.max(-30, Math.min(30, e.gamma)) / 60, 0.5 + Math.max(-30, Math.min(30, (e.beta || 45) - 45)) / 60);
    }, { passive: true });
    // Animación suave continua aunque no se mueva nada
    // (solo con la pestaña visible y algún titular en pantalla: no gasta batería ni CPU fuera de la vista)
    var onScreen = 0, hio = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { onScreen += e.isIntersecting ? 1 : -1; }); onScreen = Math.max(0, onScreen); }) : null;
    if (hio) holos.forEach(function (el) { hio.observe(el); }); else onScreen = 1;
    (function idle(){ if (!document.hidden && onScreen > 0) onMove(tx + Math.sin(performance.now() / 2600) * 0.0006, ty); setTimeout(idle, 160); })();

    // ---- Brillo de tarjetas siguiendo al ratón ----
    document.querySelectorAll('.fx-sheen').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      }, { passive: true });
    });

    if (!fine) return;

    // ---- Cursor propio ----
    var c = document.createElement('div'); c.className = 'fx-cursor'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var cx = innerWidth / 2, cy = innerHeight / 2, kx = cx, ky = cy;
    addEventListener('pointermove', function (e) { kx = e.clientX; ky = e.clientY; c.classList.add('on'); }, { passive: true });
    document.addEventListener('mouseleave', function () { c.classList.remove('on'); });
    var craf = 0; function loop(){ craf = 0; cx += (kx - cx) * 0.22; cy += (ky - cy) * 0.22; c.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; if (Math.abs(kx - cx) > 0.3 || Math.abs(ky - cy) > 0.3) craf = requestAnimationFrame(loop); }
    addEventListener('pointermove', function () { if (!craf) craf = requestAnimationFrame(loop); }, { passive: true }); loop();
    var verTxt = (document.documentElement.lang || 'es').slice(0, 2);
    var VER = { es: 'VER', en: 'VIEW', fr: 'VOIR', pt: 'VER', ar: 'عرض', zh: '查看' }[verTxt] || 'VER';
    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      if (t.closest && t.closest('.g-card__media, .prod__media, .hero__media, .bottle__media')) { c.className = 'fx-cursor on big'; c.textContent = VER; }
      else if (t.closest && t.closest('a, button, summary, label, select, input, textarea')) { c.className = 'fx-cursor on link'; c.textContent = ''; }
      else { c.className = 'fx-cursor on'; c.textContent = ''; }
    });

    // ---- Botones imán ----
    document.querySelectorAll('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.25, dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
        b.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  });
})();
