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
  // Each paper's home group, so a topic view can move the other papers below and put them back after
  var homes = [];
  pubs.forEach(function (p) { homes.push([p, p.parentNode]); });
  function apply() {
    var topicChip = document.querySelector('.chip.quiet[data-filter="' + current + '"]');
    homes.forEach(function (h) {
      var dest = topicChip && other && h[0].dataset.topic !== current ? other : h[1];
      dest.appendChild(h[0]);
    });
    var q = search ? search.value.trim().toLowerCase() : '';
    var shown = 0;
    pubs.forEach(function (p) {
      var okStatus = current === 'all' || !!topicChip || p.dataset.status === current;
      var okText = !q || p.textContent.toLowerCase().indexOf(q) !== -1;
      var show = okStatus && okText;
      p.hidden = !show;
      if (show) shown++;
    });
    document.querySelectorAll('.pub-group').forEach(function (g) {
      g.hidden = !g.querySelector('.pub:not([hidden])');
    });
    if (other && !topicChip) other.hidden = true;
    if (empty) empty.hidden = shown !== 0;
    // A topic shows its own papers first, then the rest under Other research
    document.body.classList.toggle('topic-mode', !!topicChip);
    if (topicHead) {
      topicHead.hidden = !topicChip;
      if (topicChip) {
        topicHead.querySelector('h2').textContent = topicChip.dataset.name;
        var mine = document.querySelectorAll('.pub[data-topic="' + current + '"]:not([hidden])').length;
        var ch = document.querySelectorAll('.pub[data-topic="' + current + '"][data-status="chapter"]:not([hidden])').length;
        var n = mine - ch;
        topicHead.querySelector('.count').textContent = n + (n === 1 ? ' paper' : ' papers') +
          (ch ? ' and ' + ch + (ch === 1 ? ' book chapter' : ' book chapters') : '');
      }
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

// Datasets page: access filter, search, and collapsible groups
(function () {
  var box = document.querySelector('#ds-search');
  if (!box) return;
  var chips = document.querySelectorAll('.ds-chip');
  var groups = document.querySelectorAll('.ds-group');
  var status = document.querySelector('.ds-status span');
  var toggle = document.querySelector('.ds-toggle');
  var none = document.querySelector('.ds-empty');
  var access = 'all';
  function label() {
    var closed = document.querySelector('.ds-group:not([hidden]):not([open])');
    toggle.textContent = closed ? 'Open all' : 'Close all';
  }
  function apply() {
    var words = box.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var filtering = access !== 'all' || words.length > 0;
    var total = 0;
    groups.forEach(function (g, i) {
      var head = g.querySelector('h2').textContent.toLowerCase();
      var n = 0;
      g.querySelectorAll('.ds').forEach(function (d) {
        var text = head + ' ' + d.textContent.toLowerCase();
        var show = (access === 'all' || d.dataset.access === access) &&
          words.every(function (w) { return text.indexOf(w) !== -1; });
        d.hidden = !show;
        if (show) n++;
      });
      g.querySelector('.ds-count').textContent = n;
      g.hidden = n === 0;
      g.open = words.length ? true : filtering ? g.open : i === 0;
      total += n;
    });
    status.textContent = total + (total === 1 ? ' source' : ' sources');
    none.hidden = total !== 0;
    toggle.hidden = total === 0;
    label();
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      access = c.dataset.access;
      apply();
    });
  });
  box.addEventListener('input', apply);
  toggle.addEventListener('click', function () {
    var open = toggle.textContent === 'Open all';
    groups.forEach(function (g) { g.open = open; });
    label();
  });
  groups.forEach(function (g) { g.addEventListener('toggle', label); });
  // A link such as datasets.html#reviews opens that group
  function fromHash() {
    var g = location.hash && document.getElementById(location.hash.slice(1));
    if (g && g.classList.contains('ds-group')) { g.open = true; g.scrollIntoView(); }
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
