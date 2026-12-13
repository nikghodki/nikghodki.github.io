(function () {
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- reveal ---------- */
  function revealAll() {
    var els = document.querySelectorAll('.reveal:not(.in)');
    if (reduced) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      els.forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i * 55, 550) + 'ms';
        el.classList.add('in');
      });
    }); });
    setTimeout(function () { els.forEach(function (el) { el.style.transitionDelay = '0ms'; }); }, 1400);
  }

  /* ---------- counters (home) ---------- */
  function startCounters() {
    document.querySelectorAll('.stat b[data-count]').forEach(function (el) {
      var target = parseInt(el.dataset.count, 10);
      if (reduced) { el.textContent = target; return; }
      var dur = 1100, t0 = performance.now();
      function tick(t) {
        var p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* ---------- scramble roles (home) ---------- */
  function initScramble() {
    var roleEl = document.getElementById('scramble');
    if (!roleEl) return;
    var roles = ['AI infrastructure', 'LLM inference engines', 'agent systems', 'AI security', 'open-source tooling'];
    var chars = '!<>-_\\/[]{}=+*^?#';
    var ri = 0;
    function scrambleTo(text, done) {
      if (reduced) { roleEl.textContent = text; if (done) setTimeout(done, 2600); return; }
      var old = roleEl.textContent;
      var len = Math.max(old.length, text.length);
      var queue = [];
      for (var i = 0; i < len; i++) {
        var start = Math.floor(Math.random() * 25);
        queue.push({ from: old[i] || '', to: text[i] || '', start: start, end: start + Math.floor(Math.random() * 25) + 12, ch: '' });
      }
      var frame = 0;
      function update() {
        var out = '', complete = 0;
        for (var j = 0; j < queue.length; j++) {
          var q = queue[j];
          if (frame >= q.end) { complete++; out += q.to; }
          else if (frame >= q.start) {
            if (!q.ch || Math.random() < 0.28) q.ch = chars[Math.floor(Math.random() * chars.length)];
            out += '<span class="dud">' + q.ch + '</span>';
          } else { out += q.from; }
        }
        roleEl.innerHTML = out;
        if (complete === queue.length) { if (done) done(); return; }
        frame++;
        requestAnimationFrame(update);
      }
      update();
    }
    function cycleRole() {
      ri = (ri + 1) % roles.length;
      scrambleTo(roles[ri], function () { setTimeout(cycleRole, 2400); });
    }
    if (!reduced) setTimeout(cycleRole, 2400);
  }

  /* ---------- data-driven pages ---------- */
  function loadData(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function placeholderTimeline() {
    return (
      '<div class="t-item ph reveal"><span class="ph-tag">placeholder</span><h3>Talk title goes here</h3>' +
      '<div class="t-meta">Venue · City · Date</div><p>One-line abstract of the talk.</p></div>' +
      '<div class="t-item ph reveal"><span class="ph-tag">placeholder</span><h3>Workshop / meetup talk</h3>' +
      '<div class="t-meta">Venue · City · Date</div><p>One-line abstract.</p></div>'
    ) +
    '<p class="note reveal" style="margin-top:26px"><b>To fill this page:</b> edit <code>data/talks.json</code> — one entry per talk (title, venue, city, date, abstract, status, link). No code changes needed.</p>';
  }

  function initTalks() {
    var root = document.getElementById('talks-root');
    if (!root) return;
    loadData('data/talks.json').then(function (data) {
      var talks = (data.talks || []).filter(function (t) { return t && t.title; });
      if (!talks.length) { root.innerHTML = placeholderTimeline(); revealAll(); return; }
      root.innerHTML = talks.map(function (t) {
        var meta = [t.venue, t.city, t.date, t.status].filter(Boolean).map(esc).join(' · ');
        var title = t.link
          ? '<a href="' + esc(t.link) + '" target="_blank" rel="noopener">' + esc(t.title) + '</a>'
          : esc(t.title);
        return '<div class="t-item reveal"><h3>' + title + '</h3><div class="t-meta">' + meta + '</div>' +
          (t.abstract ? '<p>' + esc(t.abstract) + '</p>' : '') + '</div>';
      }).join('');
      revealAll();
    }).catch(function () {
      root.innerHTML = '<p class="note">Could not load <code>data/talks.json</code> — preview the site through a local server (see README).</p>';
    });
  }

  function placeholderReviews() {
    return (
      '<div class="card ph reveal"><span class="ph-tag">placeholder</span><h3>Peer review — venue</h3>' +
      '<p class="sub">NeurIPS / ICLR / ICML / ACL 2026 · N reviews · topics</p></div>' +
      '<div class="card ph reveal"><span class="ph-tag">placeholder</span><h3>Reading list</h3>' +
      '<p class="sub">Annotated papers on inference, agents and AI security.</p></div>'
    ) +
    '<p class="note reveal" style="grid-column:1/-1"><b>To fill this page:</b> edit <code>data/reviews.json</code> — venues, review counts, topics, and reading-list entries.</p>';
  }

  function initReviews() {
    var root = document.getElementById('reviews-root');
    if (!root) return;
    loadData('data/reviews.json').then(function (data) {
      var reviews = (data.reviews || []).filter(function (r) { return r && r.venue; });
      var reading = (data.reading || []).filter(function (r) { return r && r.title; });
      if (!reviews.length && !reading.length) { root.innerHTML = placeholderReviews(); revealAll(); return; }
      var html = reviews.map(function (r) {
        return '<div class="card reveal"><h3>Peer review — ' + esc(r.venue) + '</h3>' +
          '<p class="sub">' + esc(r.year || '') + ' · ' + esc(r.count || 0) + ' reviews · ' +
          (r.topics || []).map(esc).join(', ') + '</p></div>';
      }).join('');
      html += reading.map(function (r) {
        var title = r.link ? '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + esc(r.title) + '</a>' : esc(r.title);
        return '<div class="card reveal"><span class="post-tag">Reading</span><h3>' + title + '</h3>' +
          (r.note ? '<p class="sub">' + esc(r.note) + '</p>' : '') + '</div>';
      }).join('');
      root.innerHTML = html;
      revealAll();
    }).catch(function () {
      root.innerHTML = '<p class="note" style="grid-column:1/-1">Could not load <code>data/reviews.json</code> — preview the site through a local server (see README).</p>';
    });
  }

  function placeholderPosts() {
    return (
      '<div class="card post-card ph reveal"><span class="ph-tag">placeholder</span><span class="post-tag">Medium</span>' +
      '<h3>Post title goes here</h3><p class="excerpt">Excerpt pulled automatically from your Medium RSS feed.</p>' +
      '<div class="p-meta">Date</div></div>' +
      '<div class="card post-card ph reveal"><span class="ph-tag">placeholder</span><span class="post-tag">Medium</span>' +
      '<h3>Post title goes here</h3><p class="excerpt">Excerpt line.</p><div class="p-meta">Date</div></div>'
    ) +
    '<p class="note reveal" style="grid-column:1/-1"><b>To fill this page:</b> set your Medium handle in <code>tools/fetch_blog.py</code>, run it once (or let the weekly GitHub Action do it), and published posts appear here automatically.</p>';
  }

  function initPosts() {
    var root = document.getElementById('posts-root');
    if (!root) return;
    loadData('data/posts.json').then(function (data) {
      var posts = (data.posts || []).filter(function (p) { return p && p.title; });
      if (!posts.length) { root.innerHTML = placeholderPosts(); revealAll(); return; }
      root.innerHTML = posts.map(function (p) {
        var d = p.date ? new Date(p.date) : null;
        var dateStr = d && !isNaN(d) ? d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : (p.date || '');
        return '<div class="card post-card reveal"><span class="post-tag">Medium</span>' +
          '<h3><a href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a></h3>' +
          (p.excerpt ? '<p class="excerpt">' + esc(p.excerpt) + '</p>' : '') +
          '<div class="p-meta">' + esc(dateStr) + '</div></div>';
      }).join('');
      revealAll();
    }).catch(function () {
      root.innerHTML = placeholderPosts();
      revealAll();
    });
  }

  /* ---------- boot ---------- */
  function init() {
    revealAll();
    startCounters();
    initScramble();
    if (window.initNeural) window.initNeural();
    initTalks();
    initReviews();
    initPosts();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();