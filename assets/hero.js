/* Cape Island Transport hero banner: adapted from the Cape Island Café banner script. Self-contained. */
(function () {
  var hero = document.getElementById('ifh'); if (!hero) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobileMQ = window.matchMedia('(max-width: 767px)');
  var video = hero.querySelector('video'), media = hero.querySelector('.ifh__media'), panel = hero.querySelector('.ifh__panel');
  var on = function (mq, fn) { mq.addEventListener ? mq.addEventListener('change', fn) : mq.addListener(fn); };
  function setVideo() {
    if (!video) return;
    var mobile = mobileMQ.matches, want = mobile ? 'm' : 'd';
    video.poster = video.getAttribute(mobile ? 'data-poster-mobile' : 'data-poster-desktop');
    if (reduce.matches) { video.removeAttribute('autoplay'); video.preload = 'none'; video.pause(); return; }
    if (video.getAttribute('data-variant') !== want) { var cur = video.getAttribute('data-variant'); video.setAttribute('data-variant', want); if (cur) video.load(); }
    var p = video.play(); if (p && p.catch) p.catch(function () {});
  }
  setVideo(); on(mobileMQ, setVideo); on(reduce, setVideo);
  var ticking = false;
  function parallax() {
    ticking = false;
    if (reduce.matches) { media.style.transform = ''; return; }
    var h = hero.offsetHeight, y = Math.max(0, Math.min(window.scrollY, h * 1.5));
    media.style.transform = 'translate3d(0,' + Math.min(y * 0.3, h * 0.1) + 'px,0)';
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
  parallax();
  var items = [].slice.call(hero.querySelectorAll('.ifh-ticker__item')), dots = [].slice.call(hero.querySelectorAll('.ifh-dots i'));
  var i = 0, paused = false;
  function show(n) {
    items.forEach(function (el, k) { el.classList.toggle('is-on', k === n); el.classList.toggle('is-off', k === i && k !== n); el.setAttribute('aria-hidden', k === n ? 'false' : 'true'); });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === n); });
    var prev = i; i = n; setTimeout(function () { if (prev !== i && items[prev]) items[prev].classList.remove('is-off'); }, 650);
  }
  ['mouseenter', 'focusin'].forEach(function (e) { panel.addEventListener(e, function () { paused = true; }); });
  ['mouseleave', 'focusout'].forEach(function (e) { panel.addEventListener(e, function () { paused = false; }); });
  if (items.length) { show(0); setInterval(function () { if (!paused && !document.hidden) show((i + 1) % items.length); }, reduce.matches ? 6000 : 3600); }
})();
