/* ORZAYA · decide antes de pintar si se muestra la intro (una vez por visita y nunca con «reducir movimiento») */
(function () {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (sessionStorage.getItem('orz-intro')) return;
    sessionStorage.setItem('orz-intro', '1');
    document.documentElement.classList.add('intro-on');
    var h = document.documentElement, ev = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    var end = function () { h.classList.add('intro-done'); ev.forEach(function (e) { removeEventListener(e, skip, true); }); };
    var skip = function () { if (!h.classList.contains('intro-done')) h.classList.add('intro-skip'); end(); };
    ev.forEach(function (e) { addEventListener(e, skip, { capture: true, passive: true }); });
    // espera a que el vídeo de portada esté reproduciéndose (máx. 2,6 s) para que la intro enlace con él
    var t0 = Date.now();
    (function wait(){
      var el = Date.now() - t0;
      if (h.classList.contains('intro-done')) return;
      if ((el >= 1650 && h.classList.contains('video-on')) || el >= 2600) end(); else setTimeout(wait, 80);
    })();
  } catch (e) { /* sin almacenamiento: sin intro */ }
})();
