/* ATX Construction & Maintenance Inc. — motion and small interface touches.
   Everything here is progressive: with JavaScript off or "reduce motion" turned on,
   the page shows all content right away with no movement. */
(function () {
  window.__atxMotion = true;
  var d = document;
  var root = d.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: tighten on scroll and show a thin gold reading-progress line */
  var header = d.querySelector('header');
  if (header) {
    var progress = d.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    header.appendChild(progress);
    var ticking = false;
    var update = function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;
      var max = (d.documentElement.scrollHeight - window.innerHeight) || 1;
      header.classList.toggle('scrolled', y > 8);
      progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, y / max)).toFixed(4) + ')';
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Scroll reveal: these blocks fade up as they come into view, one after another */
  var SEL = [
    '.section-title', '.card', '.why-item', '.step', '.cred', '.review-card', '.estimate-wrap',
    '.map-wrap', '.cta-panel', '.faq-item', '.ba-job', '.gallery-item', '.service-main',
    '.side-card', '.svc-link', '.about-body', '.glance', '.contact-info', '.area-text', '.check-list li'
  ].join(',');
  var els = Array.prototype.slice.call(d.querySelectorAll(SEL));

  /* Line icons draw themselves in */
  d.querySelectorAll('.icon-badge svg, .check-list svg, .cred svg, .svc-link svg').forEach(function (svg) {
    svg.querySelectorAll('path, circle, rect, line, polyline').forEach(function (p) {
      p.setAttribute('pathLength', '1');
    });
    svg.classList.add('draw');
    if (!svg.closest(SEL)) els.push(svg);
  });

  /* Stagger siblings: 0, 1, 2 ... so cards in a row arrive in sequence */
  els.forEach(function (el) {
    var i = 0;
    var s = el.previousElementSibling;
    while (s) { if (s.matches(SEL)) i++; s = s.previousElementSibling; }
    el.style.setProperty('--i', Math.min(i, 8));
  });

  var show = function (el) { el.classList.add('in'); };
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(show);
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
  els.forEach(function (el) { io.observe(el); });

  /* Content above the fold on a very tall screen, or when printing, is never left hidden */
  window.addEventListener('beforeprint', function () { els.forEach(show); });
})();
