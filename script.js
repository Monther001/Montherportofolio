/* Monther Abuhajir: portfolio
   Small progressive enhancements. The page works fully without this file. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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
    toggle.addEventListener('click', function () {
      setOpen(!isOpen());
    });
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
    // Close the menu when focus leaves the header (keyboard users tabbing past it)
    header.addEventListener('focusout', function (e) {
      if (isOpen() && e.relatedTarget && !header.contains(e.relatedTarget)) setOpen(false);
    });
    window.matchMedia('(min-width: 961px)').addEventListener('change', function (e) {
      if (e.matches) setOpen(false);
    });
  }

  /* ---------- Header border once the page scrolls ---------- */
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Highlight the section currently in view ---------- */
  if (menu && 'IntersectionObserver' in window) {
    var links = {};
    menu.querySelectorAll('a[href^="#"]').forEach(function (a) {
      links[a.getAttribute('href').slice(1)] = a;
    });

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(links).forEach(function (id) {
          if (id === entry.target.id) links[id].setAttribute('aria-current', 'true');
          else links[id].removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });

    Object.keys(links).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });

    // Clear the highlight when back at the hero
    var hero = document.querySelector('.hero');
    if (hero) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          Object.keys(links).forEach(function (id) { links[id].removeAttribute('aria-current'); });
        }
      }, { rootMargin: '-40% 0px -55% 0px' }).observe(hero);
    }
  }

  /* ---------- Gentle reveal on scroll ----------
     Only for content that starts below the fold, so nothing visible ever blinks. */
  if (!reduceMotion.matches && 'IntersectionObserver' in window) {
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
