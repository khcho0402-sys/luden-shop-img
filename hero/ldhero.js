/* LUDEN :: main hero slider control (2026-12-12)
   자동회전 4.5초 / 좌우 화살표 / 인디케이터 / 스와이프 / 마우스 오버 일시정지
   - 모듈 안 인라인 스크립트가 돌지 않는 환경이라 여기서 직접 제어한다.
   - .on 클래스가 사라지거나 섹션이 다시 렌더돼도 스스로 복구한다. */
(function () {
  var SEL = 'section[data-ez="contents-1ho00v8-1"]';
  var ON = /(^|\s)on(?=\s|$)/g;
  var DELAY = 4500;

  function q(s, p) { return (p || document).querySelector(s); }
  function qa(s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); }
  function off(el) { el.className = String(el.className).replace(ON, ' ').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''); }
  function on(el) { if (!/(^|\s)on(\s|$)/.test(String(el.className))) el.className = (String(el.className) + ' on').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''); }
  function has(el) { return /(^|\s)on(\s|$)/.test(String(el.className)); }

  function pick() {
    var sec = q(SEL);
    if (!sec) {
      var hero = q('#ldhero');
      if (!hero) return null;
      sec = hero.parentNode;
      while (sec && sec.tagName !== 'SECTION') sec = sec.parentNode;
      if (!sec) return null;
    }
    var heroEl = q('#ldhero', sec) || sec;
    var sl = qa('.ldh-slide', heroEl);
    if (!sl.length) sl = qa('.ldh-slide', sec);
    if (!sl.length) return null;
    return { sec: sec, hero: heroEl, sl: sl, dots: qa('.ldh-dots button', sec), prev: q('.ldh-prev', sec), next: q('.ldh-next', sec) };
  }

  function boot() {
    var o = pick();
    if (!o) return;
    var sl = o.sl, d = o.dots, n = sl.length, i = 0, j;

    for (j = 0; j < n; j++) { if (has(sl[j])) { i = j; break; } }

    function show(x) {
      x = ((x % n) + n) % n;
      for (var k = 0; k < n; k++) off(sl[k]);
      on(sl[x]);
      for (var k2 = 0; k2 < d.length; k2++) off(d[k2]);
      if (d[x]) on(d[x]);
      i = x;
    }
    show(i);

    if (o.sec.getAttribute('data-ldh') === '1') return;
    o.sec.setAttribute('data-ldh', '1');

    var t = null;
    function stop() { if (t) { clearInterval(t); t = null; } }
    function start() { stop(); t = setInterval(function () { show(i + 1); }, DELAY); }

    d.forEach(function (el, idx) {
      el.addEventListener('click', function (e) { e.preventDefault(); show(idx); start(); });
    });
    if (o.prev) o.prev.addEventListener('click', function (e) { e.preventDefault(); show(i - 1); start(); });
    if (o.next) o.next.addEventListener('click', function (e) { e.preventDefault(); show(i + 1); start(); });

    var finePointer = !('ontouchstart' in window) || (window.matchMedia && window.matchMedia('(hover: hover)').matches);
    if (finePointer) {
      o.hero.addEventListener('mouseenter', stop);
      o.hero.addEventListener('mouseleave', start);
      o.sec.addEventListener('mouseenter', stop);
      o.sec.addEventListener('mouseleave', start);
    }

    var sx = 0;
    o.hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    o.hero.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) { show(i + (dx < 0 ? 1 : -1)); start(); }
    }, { passive: true });

    start();
    if (window.addEventListener) {
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else start();
      });
    }
  }

  function safe() { try { boot(); } catch (e) { } }
  function heal() {
    var sec = q(SEL);
    if (!sec) return;
    if (!qa('.ldh-slide', sec).length) return;
    if (!q('.ldh-slide.on', sec)) safe();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safe);
  else safe();
  window.addEventListener('load', safe);
  setTimeout(safe, 600);
  setTimeout(safe, 1800);
  setTimeout(safe, 4000);
  setTimeout(heal, 5500);
  if (window.MutationObserver) {
    var tm = null;
    new MutationObserver(function () {
      if (tm) clearTimeout(tm);
      tm = setTimeout(heal, 250);
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
})();
