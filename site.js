(function () {
  // Phone menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.topbar nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Skyline drifts gently as the page scrolls (off for visitors who prefer reduced motion)
  var banner = document.querySelector('.banner');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (banner && !still) {
    var ticking = false;
    var drift = function () {
      ticking = false;
      var y = window.scrollY;
      if (y > 600) return;
      banner.style.setProperty('--drift', Math.min(y * 0.3, 90).toFixed(1) + 'px');
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(drift); }
    }, { passive: true });
    drift();
  }

  // Fade sections in as they scroll into view
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('shown'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('shown'); });
  }

  // Back to top
  var top = document.querySelector('.to-top');
  if (top) {
    window.addEventListener('scroll', function () {
      top.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  // Toast message
  var toast = document.querySelector('.toast');
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('visible');
    clearTimeout(say.t);
    say.t = setTimeout(function () { toast.classList.remove('visible'); }, 2200);
  }

  // Publications: filter and search
  var pubs = document.querySelectorAll('.pub');
  var chips = document.querySelectorAll('.chip');
  var search = document.querySelector('#pub-search');
  var empty = document.querySelector('.no-results');
  var current = 'all';
  var topicHead = document.querySelector('.topic-head');
  var other = document.querySelector('.other-research');
  function apply() {
    var q = search ? search.value.trim().toLowerCase() : '';
    var shown = 0;
    pubs.forEach(function (p) {
      var okStatus = current === 'all' || p.dataset.status === current || p.dataset.topic === current;
      var okText = !q || p.textContent.toLowerCase().indexOf(q) !== -1;
      var show = okStatus && okText;
      p.hidden = !show;
      if (show) shown++;
    });
    document.querySelectorAll('.pub-group').forEach(function (g) {
      g.hidden = !g.querySelector('.pub:not([hidden])');
    });
    if (empty) empty.hidden = shown !== 0;
    // A topic shows its papers in full, then the rest of the work as a short list
    var topicChip = document.querySelector('.chip.quiet[data-filter="' + current + '"]');
    document.body.classList.toggle('topic-mode', !!topicChip);
    if (topicHead) {
      topicHead.hidden = !topicChip;
      if (topicChip) {
        topicHead.querySelector('h2').textContent = topicChip.dataset.name;
        topicHead.querySelector('.count').textContent = shown + (shown === 1 ? ' paper' : ' papers');
      }
    }
    if (other) {
      var n = 0;
      other.querySelectorAll('li').forEach(function (li) {
        var s = !!topicChip && li.dataset.topic !== current;
        li.hidden = !s;
        if (s) n++;
      });
      other.hidden = !topicChip || !!q || n === 0;
    }
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      c.setAttribute('aria-pressed', 'true');
      current = c.dataset.filter;
      apply();
    });
  });
  if (search) search.addEventListener('input', apply);
  function showAll() {
    var all = document.querySelector('.chip[data-filter="all"]');
    if (all) all.click();
  }
  var showAllBtn = document.querySelector('.show-all');
  if (showAllBtn) showAllBtn.addEventListener('click', showAll);
  if (other) other.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    showAll();
    var target = document.getElementById(a.getAttribute('href').slice(1));
    if (target) {
      target.classList.add('shown');
      target.scrollIntoView({ block: 'start' });
    }
  });
  // Allow links like publications.html#topic=politics
  var m = location.hash.match(/topic=([a-z]+)/);
  if (m) {
    var chip = document.querySelector('.chip[data-filter="' + m[1] + '"]');
    if (chip) chip.click();
  }

  // Copy text, with a fallback for browsers that block the clipboard API
  function copy(text, msg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      say(ok ? msg : 'Could not copy automatically');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { say(msg); }, fallback);
    } else { fallback(); }
  }

  // Cite buttons copy a citation
  document.querySelectorAll('.cite').forEach(function (b) {
    b.addEventListener('click', function () { copy(b.dataset.cite, 'Citation copied'); });
  });

  // Contact form opens the visitor's email app with the message filled in
  var form = document.querySelector('#contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var from = form.email.value.trim();
      var msg = form.message.value.trim();
      var subject = 'Message from ' + (name || 'your website');
      var body = msg + '\n\n' + name + (from ? '\n' + from : '');
      window.location.href = 'mailto:uditsharma@usf.edu?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      say('Opening your email app');
    });
  }

  // Copy email button
  var copyEmail = document.querySelector('.copy-email');
  if (copyEmail) {
    copyEmail.addEventListener('click', function () { copy('uditsharma@usf.edu', 'Email address copied'); });
  }
})();
