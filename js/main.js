(function () {
  var D = window.SXB;
  var $ = function (s) { return document.querySelector(s); };

  // marquee (duplicated for a seamless loop)
  var m = D.words.map(function (w) { return '<span>' + w + '</span>'; }).join('');
  $('#marquee').innerHTML = m + m + m + m;

  // stats
  $('#bento').innerHTML = D.stats.map(function (s) {
    return '<div class="tile reveal ' + s.cls + '"><span class="lbl">' + s.lbl + '</span>' +
      '<div class="num"><span data-n="' + s.n + '" data-d="' + s.dec + '">0</span><small>' + s.suf + '</small></div></div>';
  }).join('');

  // cards
  $('#cards').innerHTML = D.cards.map(function (c) {
    return '<article class="card reveal ' + c.cls + '"><div class="art"></div>' +
      '<span class="no">' + c.no + '</span><div><h3>' + c.t + '</h3><p>' + c.d + '</p></div></article>';
  }).join('');

  // channels
  $('#chan').innerHTML = D.channels.map(function (c) {
    return '<a class="ch reveal" href="' + c.u + '" target="_blank" rel="noopener"><div><strong>' +
      c.n + '</strong><small>' + c.h + '</small></div><span>←</span></a>';
  }).join('');

  // count up
  function count(el) {
    var to = parseFloat(el.dataset.n), d = parseInt(el.dataset.d, 10), t0 = null, dur = 1600;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = (to * e).toFixed(d);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // reveal on scroll, staggered inside grids
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target, i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(i, 5) * 70 + 'ms';
      el.classList.add('in');
      var n = el.querySelector('[data-n]');
      if (n) count(n);
      io.unobserve(el);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // copy code
  var btn = $('#copy'), hint = $('#hint');
  btn.addEventListener('click', function () {
    var done = function () { hint.textContent = 'تم النسخ ✓'; setTimeout(function () { hint.textContent = 'اضغط للنسخ'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText('SXB').then(done, done); else done();
  });

  // cursor glow
  var g = $('#glow');
  window.addEventListener('pointermove', function (e) {
    g.style.setProperty('--mx', e.clientX + 'px');
    g.style.setProperty('--my', e.clientY + 'px');
  }, { passive: true });

  // card tilt (mouse only)
  document.querySelectorAll('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = c.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = 'perspective(900px) translateY(-8px) rotateX(' + (-y * 6) + 'deg) rotateY(' + (x * 6) + 'deg)';
    });
    c.addEventListener('pointerleave', function () { c.style.transform = ''; });
  });
})();
