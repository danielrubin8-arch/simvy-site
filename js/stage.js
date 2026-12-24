/* The fan of phones on the stage (index.html, simulator.html).
   Drag with a mouse or a finger, arrow keys, the two buttons, a sideways wheel, or a tap on a side phone.
   Vertical swipes keep scrolling the page. Without JavaScript the phones simply stand where CSS puts them. */
(function () {
  var hero = document.querySelector('.hero'), fan = document.querySelector('.fan');
  if (!hero || !fan) return;
  var phones = [].slice.call(fan.querySelectorAll('.ph')), dots = [].slice.call(document.querySelectorAll('.dots i'));
  var n = phones.length, still = !document.documentElement.classList.contains('motion');
  var x = 0, to = 0, v = 0, raf = 0, drag = null, used = false, hinted = false, wheel = 0;

  var wrap = function (d) { return ((d + n / 2) % n + n) % n - n / 2; };   // the row is a circle
  var step = function () { return phones[0].offsetWidth * 1.1; };          // pixels between two phones

  function put() {
    phones.forEach(function (el, i) {
      var d = wrap(i + x), a = Math.abs(d);
      el.style.setProperty('--d', d.toFixed(4));
      el.style.setProperty('--a', a.toFixed(4));
      el.style.zIndex = 20 - Math.round(a * 4);
    });
    var k = ((Math.round(-x) % n) + n) % n;
    dots.forEach(function (el, i) { el.classList.toggle('on', i === k); });
  }
  function run() {
    raf = 0;
    if (drag && drag.on) return;
    v = v * .72 + (to - x) * .06;
    x += v;
    if (Math.abs(to - x) < .0008 && Math.abs(v) < .0008) { x = to; v = 0; put(); return; }
    put();
    raf = requestAnimationFrame(run);
  }
  function go(t) { to = t; if (still) { x = to; put(); } else if (!raf) raf = requestAnimationFrame(run); }

  fan.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    drag = { x0: e.clientX, y0: e.clientY, from: x, last: e.clientX, t: e.timeStamp, v: 0, on: false, id: e.pointerId };
  });
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0;
    if (!drag.on) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(e.clientY - drag.y0) > Math.abs(dx)) { drag = null; return; }   // the page scrolls instead
      drag.on = used = true;
      fan.classList.add('drag');
      try { fan.setPointerCapture(drag.id); } catch (err) { /* the pointer is already gone */ }
    }
    var dt = Math.max(1, e.timeStamp - drag.t);
    drag.v = .6 * drag.v + .4 * (e.clientX - drag.last) / dt;
    drag.last = e.clientX; drag.t = e.timeStamp;
    x = drag.from + dx / step();
    put();
  });
  function end(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    fan.classList.remove('drag');
    if (d.on) {
      v = 0;
      go(Math.round(x + Math.max(-1.6, Math.min(1.6, d.v * 170 / step()))));     // a flick carries it on
    } else if (e.type === 'pointerup') {
      var hit = document.elementsFromPoint(e.clientX, e.clientY).filter(function (el) { return phones.indexOf(el) > -1; })[0];
      if (hit) { used = true; go(Math.round(x - wrap(phones.indexOf(hit) + x))); }
    }
  }
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);

  [].forEach.call(document.querySelectorAll('.ctl button'), function (b) {
    b.addEventListener('click', function () { used = true; go(Math.round(to) + Number(b.getAttribute('data-g'))); });
  });
  fan.addEventListener('keydown', function (e) {
    var g = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (g) { e.preventDefault(); used = true; go(Math.round(to) + g); }
  });
  fan.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    used = true;
    x -= e.deltaX / step() / 1.4;
    put();
    clearTimeout(wheel);
    wheel = setTimeout(function () { go(Math.round(x)); }, 120);
  }, { passive: false });

  /* once the phones stand, a small nudge shows that the row moves */
  hero.addEventListener('progress', function (e) {
    hero.classList.toggle('up1', e.detail > .7);
    if (e.detail > .92 && !hinted && !used) {
      hinted = true;
      go(.3);
      setTimeout(function () { if (!used) go(0); }, 420);
    }
  });
  put();

  /* phones only: the download bar shows between the stage and the closing scene */
  var dock = document.querySelector('.dock'), finish = document.getElementById('download');
  if (dock && finish && 'IntersectionObserver' in window) {
    var inHero = true, inFinish = false;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.target === hero) inHero = e.isIntersecting; else inFinish = e.isIntersecting || e.boundingClientRect.top < 0; });
      var on = !inHero && !inFinish;
      dock.classList.toggle('on', on);
      dock.inert = !on;
    });
    dock.inert = true;
    io.observe(hero); io.observe(finish);
  }
})();
