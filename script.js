/* Monther Abuhajir: portfolio
   Progressive enhancements. Every section still reads correctly without this file. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile navigation ---------- */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');

  function isOpen() {
    return toggle.getAttribute('aria-expanded') === 'true';
  }
  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('nav-open', open);
  }

  if (header && toggle && menu) {
    toggle.addEventListener('click', function () { setOpen(!isOpen()); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (isOpen() && !header.contains(e.target)) setOpen(false);
    });
    header.addEventListener('focusout', function (e) {
      if (isOpen() && e.relatedTarget && !header.contains(e.relatedTarget)) setOpen(false);
    });
    window.matchMedia('(min-width: 1021px)').addEventListener('change', function (e) {
      if (e.matches) setOpen(false);
    });
  }

  /* ---------- In-page links: scroll smoothly without leaving #section in the address ----------
     A leftover #contact in the URL made phones reopen the page at the bottom. */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    // Move keyboard / screen-reader focus to the section without a second jump
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  });

  /* ---------- Header border once the page scrolls ---------- */
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Highlight the section currently in view ---------- */
  if (menu && 'IntersectionObserver' in window) {
    var links = {};
    menu.querySelectorAll('a[href^="#"]').forEach(function (a) {
      links[a.getAttribute('href').slice(1)] = a;
    });
    var clearCurrent = function () {
      Object.keys(links).forEach(function (id) { links[id].removeAttribute('aria-current'); });
    };
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        clearCurrent();
        if (links[entry.target.id]) links[entry.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(links).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });
    var heroEl = document.querySelector('.hero');
    if (heroEl) spy.observe(heroEl);
  }

  /* ---------- Gentle reveal on scroll (only content that starts below the fold) ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add('reveal');
        revealer.observe(el);
      }
    });
  }

  /* ---------- Hero: name "decrypts" into place ---------- */
  if (!reduceMotion) {
    var glyphs = '01<>/\\|[]{}#*+=-_:;';
    document.querySelectorAll('[data-scramble]').forEach(function (el, n) {
      var target = el.textContent;
      var frames = 22;
      var frame = -n * 4;
      el.style.minWidth = el.offsetWidth + 'px';
      var timer = setInterval(function () {
        frame++;
        if (frame < 0) return;
        var solved = Math.floor((frame / frames) * target.length);
        var out = '';
        for (var i = 0; i < target.length; i++) {
          out += i < solved ? target[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
        }
        el.textContent = out;
        if (frame >= frames) {
          clearInterval(timer);
          el.textContent = target;
          el.style.minWidth = '';
        }
      }, 38);
    });
  }

  /* ---------- Hero: live network background ---------- */
  var canvas = document.querySelector('.hero-net');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, nodes = [], packets = [], rafId = 0, visible = true;
    var LINK = 150;

    var seed = function () {
      var count = Math.round(Math.min(70, Math.max(22, (W * H) / 20000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          hub: Math.random() < 0.14
        });
      }
      packets = [];
    };

    var resize = function () {
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      draw();
    };

    var draw = function () {
      ctx.clearRect(0, 0, W, H);
      var i, j, a, b, dx, dy, d;
      ctx.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dx = a.x - b.x; dy = a.y - b.y;
          d = dx * dx + dy * dy;
          if (d < LINK * LINK) {
            ctx.strokeStyle = 'rgba(79,191,168,' + (0.22 * (1 - Math.sqrt(d) / LINK)).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        ctx.fillStyle = a.hub ? 'rgba(79,191,168,0.9)' : 'rgba(154,171,189,0.55)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.hub ? 2.4 : 1.4, 0, Math.PI * 2); ctx.fill();
        if (a.hub) {
          ctx.strokeStyle = 'rgba(79,191,168,0.25)';
          ctx.beginPath(); ctx.arc(a.x, a.y, 6, 0, Math.PI * 2); ctx.stroke();
        }
      }
      for (i = 0; i < packets.length; i++) {
        var p = packets[i];
        var x = p.a.x + (p.b.x - p.a.x) * p.t;
        var y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = 'rgba(61,220,151,0.95)';
        ctx.shadowColor = 'rgba(61,220,151,0.9)';
        ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    };

    var step = function () {
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      }
      if (packets.length < 9 && Math.random() < 0.06) {
        var a = nodes[Math.floor(Math.random() * nodes.length)];
        var best = null, bestD = LINK * LINK;
        for (var k = 0; k < nodes.length; k++) {
          var b = nodes[k];
          if (b === a) continue;
          var d = (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
          if (d < bestD && Math.random() < 0.5) { best = b; bestD = d; }
        }
        if (best) packets.push({ a: a, b: best, t: 0, v: 0.008 + Math.random() * 0.01 });
      }
      packets = packets.filter(function (p) { p.t += p.v; return p.t < 1; });
    };

    var loop = function () {
      step();
      draw();
      rafId = requestAnimationFrame(loop);
    };
    var start = function () {
      if (!rafId && visible && !document.hidden && !reduceMotion) rafId = requestAnimationFrame(loop);
    };
    var stop = function () {
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    resize();
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }).observe(canvas);
    }
    start();
  }

  /* ---------- Scan line distance matches the photo size ---------- */
  var reticle = document.querySelector('.reticle');
  var setScanDistance = function () {
    if (!reticle) return;
    var img = reticle.querySelector('img');
    if (img) reticle.style.setProperty('--scan-distance', (img.offsetHeight - 2) + 'px');
  };
  setScanDistance();
  window.addEventListener('resize', setScanDistance, { passive: true });

  /* ---------- Photo placeholder if assets/photo.jpg is missing ---------- */
  var photo = document.querySelector('.hero-photo img');
  if (photo) {
    var markMissing = function () {
      photo.closest('.hero-photo').classList.add('is-missing');
      photo.alt = '';
    };
    if (photo.complete && photo.naturalWidth === 0) markMissing();
    photo.addEventListener('error', markMissing);
  }

  /* ---------- Network diagrams: zoom, pan, inspect ---------- */
  document.querySelectorAll('[data-topology]').forEach(function (con) {
    var vp = con.querySelector('.pt-viewport');
    var svg = vp && vp.querySelector('svg');
    var content = con.querySelector('.insp-content');
    if (!svg || !content) return;

    var phoneMQ = window.matchMedia('(max-width: 640px)');
    var levels = phoneMQ.matches ? [1, 2, 3, 4] : [1, 1.5, 2, 3];
    var level = 0;
    var btnIn = con.querySelector('[data-zoom="in"]');
    var btnOut = con.querySelector('[data-zoom="out"]');
    var btnFit = con.querySelector('[data-zoom="fit"]');

    var applyZoom = function (next) {
      next = Math.max(0, Math.min(levels.length - 1, next));
      var cx = (vp.scrollLeft + vp.clientWidth / 2) / vp.scrollWidth;
      var cy = (vp.scrollTop + vp.clientHeight / 2) / vp.scrollHeight;
      level = next;
      svg.style.setProperty('--z', levels[level]);
      vp.scrollLeft = cx * vp.scrollWidth - vp.clientWidth / 2;
      vp.scrollTop = cy * vp.scrollHeight - vp.clientHeight / 2;
      btnIn.disabled = level === levels.length - 1;
      btnOut.disabled = level === 0;
    };
    btnIn.addEventListener('click', function () { applyZoom(level + 1); });
    btnOut.addEventListener('click', function () { applyZoom(level - 1); });
    var centerOn = function (g) {
      if (!g || (vp.scrollWidth <= vp.clientWidth && vp.scrollHeight <= vp.clientHeight)) return;
      var r = g.getBoundingClientRect(), v = vp.getBoundingClientRect();
      vp.scrollLeft += (r.left + r.width / 2) - (v.left + vp.clientWidth / 2);
      vp.scrollTop += (r.top + r.height / 2) - (v.top + vp.clientHeight / 2);
    };
    btnFit.addEventListener('click', function () {
      applyZoom(0);
      centerOn(svg.querySelector('.pt-dev.is-selected'));
    });
    btnOut.disabled = true;
    phoneMQ.addEventListener('change', function (e) {
      levels = e.matches ? [1, 2, 3, 4] : [1, 1.5, 2, 3];
      applyZoom(0);
    });

    // Drag to pan with a mouse (touch already scrolls natively)
    var drag = null;
    vp.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, l: vp.scrollLeft, t: vp.scrollTop, moved: false };
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 4) {
        drag.moved = true;
        vp.classList.add('is-dragging');
      }
      if (drag.moved) {
        vp.scrollLeft = drag.l - dx;
        vp.scrollTop = drag.t - dy;
      }
    });
    window.addEventListener('pointerup', function () {
      if (drag && drag.moved) {
        vp.classList.remove('is-dragging');
        // swallow the click that follows a drag
        var swallow = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
        vp.addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(function () { vp.removeEventListener('click', swallow, { capture: true }); }, 0);
      }
      drag = null;
    });

    var render = function (g) {
      var info = (g.getAttribute('data-info') || '').split('|').filter(Boolean);
      content.textContent = '';
      var kind = document.createElement('p');
      kind.className = 'insp-kind';
      kind.textContent = g.getAttribute('data-kind') + ' · ' + g.getAttribute('data-model');
      var name = document.createElement('p');
      name.className = 'insp-name';
      name.textContent = g.getAttribute('data-name');
      var list = document.createElement('ul');
      list.className = 'insp-list';
      info.forEach(function (line) {
        var li = document.createElement('li');
        li.textContent = line;
        list.appendChild(li);
      });
      content.appendChild(kind);
      content.appendChild(name);
      if (info.length) content.appendChild(list);
    };

    // Device picker: an easier way in on touch screens and for keyboard users
    var order = ['Cloud', 'Router', 'Firewall', 'Multilayer switch', 'Switch', 'Wireless LAN controller', 'Access point', 'Server'];
    var infra = Array.prototype.slice.call(svg.querySelectorAll('.pt-dev.is-infra')).sort(function (a, b) {
      var ka = order.indexOf(a.getAttribute('data-kind')), kb = order.indexOf(b.getAttribute('data-kind'));
      return ka - kb || a.getAttribute('data-name').localeCompare(b.getAttribute('data-name'), 'en', { numeric: true });
    });
    var picker = document.createElement('select');
    var pickId = 'pick-' + (con.closest('.case') ? con.closest('.case').id : Math.random().toString(36).slice(2));
    picker.id = pickId;
    infra.forEach(function (g) {
      var opt = document.createElement('option');
      opt.value = g.getAttribute('data-name');
      opt.textContent = g.getAttribute('data-name') + '  (' + g.getAttribute('data-kind').toLowerCase() + ')';
      picker.appendChild(opt);
    });
    var pickWrap = document.createElement('div');
    pickWrap.className = 'insp-pick';
    var pickLabel = document.createElement('label');
    pickLabel.htmlFor = pickId;
    pickLabel.textContent = 'Inspect';
    pickWrap.appendChild(pickLabel);
    pickWrap.appendChild(picker);
    content.parentNode.insertBefore(pickWrap, content);
    var hint = con.querySelector('.insp-hint');
    if (hint) hint.textContent = phoneMQ.matches ? 'Tap a device or use the list' : 'Click a device or use the list';
    picker.addEventListener('change', function () {
      infra.forEach(function (g) {
        if (g.getAttribute('data-name') === picker.value) {
          select(g);
          if (level > 0) centerOn(g);
        }
      });
    });

    var select = function (g, announce) {
      var nameOf = g.getAttribute('data-name');
      if (picker.value !== nameOf && g.classList.contains('is-infra')) picker.value = nameOf;
      svg.querySelectorAll('.pt-dev.is-selected').forEach(function (el) { el.classList.remove('is-selected'); });
      g.classList.add('is-selected');
      svg.classList.add('has-selection');
      svg.querySelectorAll('.pt-link-g').forEach(function (l) {
        var hot = l.getAttribute('data-a') === nameOf || l.getAttribute('data-b') === nameOf;
        l.classList.toggle('is-hot', hot);
      });
      if (announce !== false) render(g);
    };

    svg.addEventListener('click', function (e) {
      var g = e.target.closest('.pt-dev');
      if (g) select(g);
    });
    svg.addEventListener('keydown', function (e) {
      var g = e.target.closest && e.target.closest('.pt-dev');
      if (g && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        select(g);
      }
    });

    var def = con.getAttribute('data-default');
    if (def) {
      svg.querySelectorAll('.pt-dev').forEach(function (g) {
        if (g.getAttribute('data-name') === def) { select(g, false); centerOn(g); }
      });
    }
  });

  /* ---------- Smart lock: terminal log replay ---------- */
  document.querySelectorAll('[data-term]').forEach(function (term) {
    var tabs = Array.prototype.slice.call(term.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var replayBtn = term.querySelector('.term-replay');
    var current = 0, timer = 0, started = false;

    var play = function (panel) {
      clearInterval(timer);
      var lines = Array.prototype.slice.call(panel.querySelectorAll('.tl'));
      if (reduceMotion) {
        lines.forEach(function (l) { l.classList.remove('is-pending'); });
        return;
      }
      lines.forEach(function (l) { l.classList.add('is-pending'); });
      var i = 0;
      timer = setInterval(function () {
        if (i >= lines.length) { clearInterval(timer); return; }
        lines[i].classList.remove('is-pending');
        i++;
      }, 120);
    };

    var show = function (index, focus) {
      current = index;
      tabs.forEach(function (t, i) {
        var on = i === index;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      if (focus) tabs[index].focus();
      if (started) play(panels[index]);
    };

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) { e.preventDefault(); show(next, true); }
      });
    });
    if (replayBtn) replayBtn.addEventListener('click', function () { started = true; play(panels[current]); });

    show(0);
    // Start the first replay when the terminal scrolls into view
    if ('IntersectionObserver' in window && !reduceMotion) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          started = true;
          play(panels[current]);
          io.disconnect();
        }
      }, { threshold: 0.35 });
      io.observe(term);
    } else {
      started = true;
    }
  });

  /* ---------- Walkthroughs (website previews and the Bill-to-Excel diagram) ---------- */
  var STEP_MS = 3400;
  var narrowMQ = window.matchMedia('(max-width: 640px)'); // phones show the mobile capture

  // One walkthrough: a step list, an optional scrolling screenshot, a stage, caption, progress and pause.
  // canRun() says whether it may auto-advance (on screen, visible tab).
  var makeWalker = function (panel, canRun) {
    var steps = Array.prototype.slice.call(panel.querySelectorAll('.walk-steps button'));
    var imgD = panel.querySelector('.walk-img:not(.walk-img--m)');
    var imgM = panel.querySelector('.walk-img--m');
    var stage = panel.querySelector('.walk-stage');
    var caption = panel.querySelector('.walk-caption');
    var bar = panel.querySelector('.walk-progress span');
    var toggle = panel.querySelector('.walk-toggle');
    var toggleLabel = toggle.querySelector('.walk-toggle-label');
    var idx = 0, timer = 0, userPaused = reduceMotion, hovering = false;
    toggle.hidden = false;

    var go = function (i) {
      idx = (i + steps.length) % steps.length;
      var b = steps[idx];
      if (imgD) imgD.style.transform = 'translateY(-' + b.getAttribute(narrowMQ.matches ? 'data-m' : 'data-d') + '%)';
      if (imgM) imgM.style.transform = 'translateY(-' + b.getAttribute('data-m') + '%)';
      stage.setAttribute('data-step', String(idx));
      steps.forEach(function (s, k) {
        if (k === idx) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
      });
      caption.textContent = (idx < 9 ? '0' : '') + (idx + 1) + ' · ' + b.lastChild.textContent.trim();
      bar.style.width = ((idx + 1) / steps.length * 100) + '%';
    };
    var sync = function () {
      clearInterval(timer);
      timer = 0;
      if (!userPaused && !hovering && !document.hidden && canRun()) {
        timer = setInterval(function () { go(idx + 1); }, STEP_MS);
      }
    };
    var setPaused = function (paused) {
      userPaused = paused;
      toggle.setAttribute('aria-pressed', String(paused));
      toggleLabel.textContent = paused ? 'Play walkthrough' : 'Pause walkthrough';
      sync();
    };

    steps.forEach(function (s, k) {
      s.addEventListener('click', function () { go(k); sync(); });
    });
    toggle.addEventListener('click', function () { setPaused(!userPaused); });
    // Hold still while a mouse is over the preview so it can be looked at
    stage.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') { hovering = true; sync(); }
    });
    stage.addEventListener('pointerleave', function () { hovering = false; sync(); });
    narrowMQ.addEventListener('change', function () { go(idx); });
    document.addEventListener('visibilitychange', sync);

    setPaused(userPaused);
    go(0);
    return { sync: sync, reset: function () { go(0); } };
  };

  var watchInView = function (el, onChange) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { onChange(entries[0].isIntersecting); }, { threshold: 0.25 }).observe(el);
    } else {
      onChange(true);
    }
  };

  // Tabbed website previews
  document.querySelectorAll('[data-showcase]').forEach(function (sc) {
    var tabs = Array.prototype.slice.call(sc.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var inView = false, current = 0;

    var walkers = panels.map(function (panel) {
      return makeWalker(panel, function () { return inView && panels[current] === panel; });
    });

    var show = function (i, focus) {
      current = i;
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
      walkers.forEach(function (w, k) {
        if (k === i) w.reset();
        w.sync();
      });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) { e.preventDefault(); show(next, true); }
      });
    });

    watchInView(sc, function (v) { inView = v; walkers.forEach(function (w) { w.sync(); }); });
    show(0);
  });

  // Stand-alone walkthroughs (the Bill-to-Excel diagram)
  document.querySelectorAll('[data-walk-solo]').forEach(function (panel) {
    var inView = false;
    var w = makeWalker(panel, function () { return inView; });
    watchInView(panel, function (v) { inView = v; w.sync(); });
  });

  /* ---------- Copy email ---------- */
  var copyBtn = document.querySelector('[data-copy]');
  var copyStatus = document.getElementById('copy-status');
  if (copyBtn && navigator.clipboard && window.isSecureContext) {
    var label = copyBtn.querySelector('.copy-label');
    var resetTimer;
    copyBtn.hidden = false;
    copyBtn.addEventListener('click', function () {
      navigator.clipboard.writeText(copyBtn.getAttribute('data-copy')).then(function () {
        copyBtn.classList.add('is-copied');
        label.textContent = 'Copied';
        copyStatus.textContent = 'Email address copied to clipboard';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          label.textContent = 'Copy email';
          copyStatus.textContent = '';
        }, 2200);
      }).catch(function () {
        copyStatus.textContent = 'Could not copy. Please select the address instead.';
      });
    });
  }

  /* ---------- Current year in the footer ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
