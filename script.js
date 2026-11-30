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

  /* ---------- Jump to a section without leaving #section in the address ---------- */
  var goToSection = function (id) {
    var target = document.getElementById(id);
    if (!target) return false;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    // Move keyboard / screen-reader focus to the section without a second jump
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    return true;
  };

  /* ---------- In-page links: scroll smoothly without leaving #section in the address ----------
     A leftover #contact in the URL made phones reopen the page at the bottom. */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault();
    goToSection(id);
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

  /* ---------- Career traceroute: hops appear one by one ---------- */
  var trace = document.querySelector('[data-trace]');
  if (trace) {
    if (!reduceMotion && 'IntersectionObserver' in window && trace.getBoundingClientRect().top > window.innerHeight) {
      trace.classList.add('is-armed');
      var traceIO = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { trace.classList.add('is-run'); traceIO.disconnect(); }
      }, { threshold: 0.3 });
      traceIO.observe(trace);
    } else {
      trace.classList.add('is-run');
    }
  }

  /* ---------- Spotlight glow on cards (mouse only) ---------- */
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.module, .cert, .showcase-panel, .trace').forEach(function (el) { el.classList.add('spot'); });
    document.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest('.spot');
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- Interactive terminal ---------- */
  (function () {
    var dlg = document.getElementById('cli');
    var fab = document.querySelector('.term-fab');
    if (!dlg || !fab || typeof dlg.showModal !== 'function') return;
    var out = dlg.querySelector('.cli-out');
    var input = dlg.querySelector('.cli-input');
    var past = [], pastIdx = 0, greeted = false, opener = null, queue = Promise.resolve();
    var coarse = window.matchMedia('(pointer: coarse)').matches;
    fab.hidden = false;

    var LINKS = {
      email: { url: 'mailto:monthoor778@gmail.com', label: 'monthoor778@gmail.com' },
      whatsapp: { url: 'https://wa.me/97339221151', label: '+973 3922 1151' },
      linkedin: { url: 'https://www.linkedin.com/in/monther-abuhajir', label: 'linkedin.com/in/monther-abuhajir' },
      github: { url: 'https://github.com/Monther001', label: 'github.com/Monther001' }
    };
    var SECTIONS = { about: 'about', skills: 'skills', projects: 'projects', experience: 'experience', certs: 'certifications',
      certifications: 'certifications', education: 'education', contact: 'contact', '~': 'top', '/': 'top', '..': 'top', home: 'top', top: 'top' };
    var C = function (t, c) { return { t: t, c: c }; };
    var L = function (t, href) { return { t: t, href: href }; };

    // A line is a string or a list of parts: 'text' | {t, c} | {t, href}
    var makeLine = function (parts) {
      var div = document.createElement('div');
      div.className = 'cli-line';
      (Array.isArray(parts) ? parts : [parts]).forEach(function (part) {
        if (typeof part === 'string') { div.appendChild(document.createTextNode(part)); return; }
        var el;
        if (part.href) {
          el = document.createElement('a');
          el.href = part.href;
          if (part.href.indexOf('mailto:') !== 0) { el.target = '_blank'; el.rel = 'noopener noreferrer'; }
        } else {
          el = document.createElement('span');
        }
        if (part.c) el.className = part.c;
        el.textContent = part.t;
        div.appendChild(el);
      });
      return div;
    };
    var print = function (lines) {
      lines.forEach(function (l) {
        queue = queue.then(function () {
          out.appendChild(makeLine(l));
          out.scrollTop = out.scrollHeight;
          return reduceMotion ? null : new Promise(function (done) { setTimeout(done, 26); });
        });
      });
      return queue;
    };

    var commands = {
      help: function () { return [
        [C('Commands', 'c-head')],
        '  whoami           who I am',
        '  about            short summary',
        '  skills           skills by area',
        '  projects         what I have built',
        '  experience       work history',
        '  certs            certifications',
        '  education        degrees',
        '  contact          email, WhatsApp, LinkedIn, GitHub',
        '  cv               download my CV',
        '  scan             scan this portfolio',
        '  ls, cd <name>    list or jump to a section',
        '  clear, exit'
      ]; },
      whoami: function () { return [
        [C('Monther Abuhajir', 'c-head')],
        'Cybersecurity Graduate & Specialist | Security, Networking & AI',
        [C("A'ali, Bahrain", 'c-dim'), ' · ', C('open to entry-level roles', 'c-ok')]
      ]; },
      about: function () { return [
        'Cybersecurity graduate and specialist from the University of Bahrain, with',
        'hands-on experience across security, networking and IT support.',
        'Completed a cybersecurity and networking internship at GBM; now handling',
        'IT support and sales at Hakeem Group, where I brought AI tools into daily work.',
        [C('Languages: ', 'c-dim'), 'Arabic (native), English (fluent)']
      ]; },
      skills: function () { return [
        [C('[networking] ', 'c-info'), 'VLANs, DHCP, ACLs, AAA/RADIUS, firewall & IPS configuration, Cisco Packet Tracer'],
        [C('[security]   ', 'c-info'), 'network security & design, access control & authentication, vulnerability assessment, digital forensics, risk management, cloud security (AWS)'],
        [C('[ai]         ', 'c-info'), 'AI tools (fluent, daily use), prompt engineering, AI-assisted development, AI for productivity workflows'],
        [C('[it-support] ', 'c-info'), 'hardware setup & troubleshooting, IT infrastructure & support'],
        [C('[dev]        ', 'c-info'), 'Python, OpenCV, SQLite, HTML/CSS, Arduino, Raspberry Pi']
      ]; },
      projects: function () { return [
        [C('1 ', 'c-dim'), C('Enterprise Network Design & Security', 'c-head'), C('  GBM internship', 'c-dim')],
        '  VLANs 10–60, ASA firewall, WLC, AAA/RADIUS, DHCP Snooping, DAI, ACLs',
        [C('2 ', 'c-dim'), C('Smart Lock with PIN & Facial Recognition', 'c-head'), C('  senior project', 'c-dim')],
        '  two-factor, lockout after 3 wrong PINs, liveness check, fully offline',
        [C('3 ', 'c-dim'), C('School Network Design', 'c-head'), C('  side project', 'c-dim')],
        '  subnet per floor, VLANs by role, two routers over a serial link (RIP)',
        [C('4 ', 'c-dim'), C('Live websites', 'c-head')],
        ['  ', L('hakeemglass.com', 'https://www.hakeemglass.com'), ' · ', L('hakeemdecor.com', 'https://hakeemdecor.com'), ' · ', L('pullnpushwll.com', 'https://pullnpushwll.com')],
        [C('5 ', 'c-dim'), C('Bill-to-Excel accounting tool', 'c-head')],
        '  photo of a bill → data extracted → saved to Excel',
        [C("tip: 'cd projects' to see the diagrams and walkthroughs", 'c-dim')]
      ]; },
      experience: function () { return [
        [C('2026 – now    ', 'c-info'), 'Sales & IT Support (part-time), Hakeem Group'],
        [C('Mar–Jun 2026  ', 'c-info'), 'Cybersecurity & Networking Intern, GBM']
      ]; },
      certs: function () { return [
        [C('Dec 2025  ', 'c-info'), 'AWS Academy Graduate: Cloud Security Foundations'],
        [C('Oct 2025  ', 'c-info'), 'Advanced Cybersecurity Risk Management (Board Infinity)'],
        [C('Apr 2025  ', 'c-info'), 'Windows Registry Forensics (Infosec)'],
        [C('self-study', 'c-info'), 'TryHackMe: Blue Team Fundamentals & DNS']
      ]; },
      education: function () { return [
        [C('2026  ', 'c-info'), 'BSc in Cybersecurity, University of Bahrain'],
        [C('2021  ', 'c-info'), 'High School Diploma, Alnoor International School']
      ]; },
      contact: function () { return [
        [C('email     ', 'c-dim'), L(LINKS.email.label, LINKS.email.url)],
        [C('whatsapp  ', 'c-dim'), L(LINKS.whatsapp.label, LINKS.whatsapp.url)],
        [C('linkedin  ', 'c-dim'), L(LINKS.linkedin.label, LINKS.linkedin.url)],
        [C('github    ', 'c-dim'), L(LINKS.github.label, LINKS.github.url)]
      ]; },
      scan: function () { return [
        [C('Starting scan of monther.portfolio ...', 'c-dim')],
        [C('PORT      STATE  SERVICE', 'c-head')],
        ['10/vlan   ', C('open', 'c-ok'), '   about'],
        ['20/vlan   ', C('open', 'c-ok'), '   skills'],
        ['30/vlan   ', C('open', 'c-ok'), '   projects'],
        ['40/vlan   ', C('open', 'c-ok'), '   experience'],
        ['50/vlan   ', C('open', 'c-ok'), '   certifications'],
        ['60/vlan   ', C('open', 'c-ok'), '   education'],
        ['70/vlan   ', C('open', 'c-ok'), '   contact'],
        [C('7 sections open · CSP enforced · 0 cookies · 0 trackers', 'c-dim')]
      ]; },
      ls: function () { return [[C('about/  skills/  projects/  experience/  certifications/  education/  contact/', 'c-info')]]; },
      sudo: function () { return [
        [C('guest is not in the sudoers file. This incident will be reported.', 'c-bad')],
        [C("(just kidding. Try 'contact' instead)", 'c-dim')]
      ]; }
    };
    var aliases = { '?': 'help', man: 'help', certifications: 'certs', hire: 'contact', resume: 'cv', goto: 'cd', open: 'cd',
      quit: 'exit', close: 'exit', cls: 'clear', mail: 'email', dir: 'ls', nmap: 'scan' };
    var NAMES = Object.keys(commands).concat(['cd', 'cv', 'clear', 'exit', 'history', 'echo', 'email', 'whatsapp', 'linkedin', 'github']);

    var openTerm = function () {
      if (dlg.open) return;
      opener = document.activeElement;
      dlg.showModal();
      if (!greeted) {
        greeted = true;
        print([
          [C('monther.sh', 'c-head'), C(' · interactive résumé', 'c-dim')],
          "Welcome, guest. Type 'help' to see the commands, or tap one below.",
          [C('try: ', 'c-dim'), 'whoami · projects · scan · cd contact'],
          ''
        ]);
      }
      if (coarse) dlg.querySelector('.cli-chips button').focus();
      else input.focus();
    };
    var closeTerm = function () { if (dlg.open) dlg.close(); };
    dlg.addEventListener('close', function () {
      if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true });
    });

    var run = function (raw) {
      var line = String(raw).trim();
      print([[C('guest@monther', 'c-ok'), C(':~$ ', 'c-dim'), C(line, 'cli-echo')]]);
      if (!line) return;
      past.push(line);
      pastIdx = past.length;
      var parts = line.split(/\s+/);
      var name = parts[0].toLowerCase();
      var arg = (parts[1] || '').toLowerCase().replace(/\/$/, '');
      name = aliases[name] || name;

      if (name === 'cd') {
        if (!arg) { print(["cd: which section? Try 'ls'"]); return; }
        var id = SECTIONS[arg];
        if (!id) { print([[C('cd: no such section: ' + arg, 'c-bad')], "Try 'ls'"]); return; }
        print([[C('→ ', 'c-ok'), id === 'top' ? 'top of the page' : id]]).then(function () {
          setTimeout(function () { closeTerm(); goToSection(id); }, reduceMotion ? 0 : 250);
        });
      } else if (name === 'clear') {
        queue = queue.then(function () { out.textContent = ''; });
      } else if (name === 'exit') {
        queue.then(closeTerm);
      } else if (name === 'echo') {
        print([parts.slice(1).join(' ')]);
      } else if (name === 'history') {
        print(past.map(function (h, i) { return '  ' + (i + 1) + '  ' + h; }));
      } else if (name === 'cv') {
        print([[C('Downloading ', 'c-dim'), 'Monther_Abuhajir_CV.pdf', C(' ...', 'c-dim')]]);
        var cvLink = document.querySelector('.hero-actions .btn-primary');
        if (cvLink) cvLink.click();
      } else if (LINKS[name]) {
        print([[C('Opening ', 'c-dim'), L(LINKS[name].label, LINKS[name].url)]]);
        if (name === 'email') window.location.href = LINKS.email.url;
        else window.open(LINKS[name].url, '_blank', 'noopener');
      } else if (commands[name]) {
        print(commands[name]());
      } else {
        print([[C('command not found: ' + parts[0], 'c-bad')], "Type 'help' to see what you can run."]);
      }
    };

    var complete = function () {
      var v = input.value;
      var m = v.match(/^(cd|goto|open)\s+(\S*)$/i);
      var pool = m ? Object.keys(SECTIONS).filter(function (k) { return /^[a-z]/.test(k); }) : NAMES;
      var word = m ? m[2].toLowerCase() : v.trim().toLowerCase();
      var hits = pool.filter(function (n) { return n.indexOf(word) === 0; });
      if (hits.length === 1) input.value = (m ? m[1] + ' ' : '') + hits[0];
      else if (hits.length > 1) print([[C(hits.join('  '), 'c-dim')]]);
    };

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var v = input.value;
        input.value = '';
        run(v);
      } else if (e.key === 'ArrowUp' && past.length) {
        e.preventDefault();
        pastIdx = Math.max(0, pastIdx - 1);
        input.value = past[pastIdx];
      } else if (e.key === 'ArrowDown' && past.length) {
        e.preventDefault();
        pastIdx = Math.min(past.length, pastIdx + 1);
        input.value = past[pastIdx] || '';
      } else if (e.key === 'Tab' && input.value.trim()) {
        e.preventDefault();
        complete();
      }
    });
    dlg.querySelectorAll('[data-cmd]').forEach(function (b) {
      b.addEventListener('click', function () {
        run(b.getAttribute('data-cmd'));
        if (!coarse) input.focus();
      });
    });
    dlg.querySelector('.cli-close').addEventListener('click', closeTerm);
    // a click on the dimmed backdrop lands on the <dialog> itself
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeTerm(); });
    fab.addEventListener('click', openTerm);
    document.addEventListener('keydown', function (e) {
      if (dlg.open || e.defaultPrevented) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === '`' || ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K'))) {
        e.preventDefault();
        openTerm();
      }
    });
  })();

  /* ---------- A hello for anyone who opens DevTools ---------- */
  try {
    console.log('%c monther@aali:~$ whoami ', 'background:#0D1B2A;color:#4FBFA8;font:600 13px monospace;padding:4px 8px;border-radius:4px;border:1px solid #2E8B7A',
      "\nMonther Abuhajir · cybersecurity graduate & specialist.\nCurious? Press ` on the page to open the terminal, or email monthoor778@gmail.com");
  } catch (err) { /* no console */ }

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
