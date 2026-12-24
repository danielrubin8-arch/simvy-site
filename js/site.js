/* Shared page behaviour. Progressive enhancement only: every word and picture is in the HTML.
   1. [data-p] gets --p, its scroll progress from 0 to 1 ("pin": progress through a pinned section).
   2. .up blocks below the first screen rise in once.
   3. .lz blocks load their lesson sheets only when they come close.
   Without motion (html has no .motion class) pinned sections get their end state and nothing moves. */
(function () {
  var doc = document.documentElement;
  var motion = doc.classList.contains('motion');
  var all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var parts = all('[data-p]'), queued = false;

  function frame() {
    queued = false;
    var h = innerHeight;
    parts.forEach(function (el) {
      var pin = el.getAttribute('data-p') === 'pin', p;
      if (!motion) { el.style.setProperty('--p', pin ? '1' : '.5'); return; }
      var r = el.getBoundingClientRect();
      if (r.bottom < -h || r.top > 2 * h) return;
      p = pin ? -r.top / Math.max(1, r.height - h) : (h - r.top) / (h + r.height);
      p = Math.min(1, Math.max(0, p));
      el.style.setProperty('--p', p.toFixed(4));
      if (pin) el.dispatchEvent(new CustomEvent('progress', { detail: p }));
    });
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(frame); } }

  if ('IntersectionObserver' in window) {
    if (motion) {
      var rise = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('wait'); rise.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      all('.up').forEach(function (el) {
        if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); rise.observe(el); }
      });
    }
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('far'); near.unobserve(e.target); } });
    }, { rootMargin: '900px 0px' });
    all('.lz').forEach(function (el) { el.classList.add('far'); near.observe(el); });
  }
  /* a link to a question or a term opens or reveals it, never lands on something hidden */
  function open() {
    var t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t && t.closest('.wait')) t.closest('.wait').classList.remove('wait');
    var d = t && t.closest('details'); if (d) d.open = true;
  }
  addEventListener('hashchange', open); open();
  if (motion) addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  frame();
})();
