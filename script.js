(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Sticky nav shadow
     ------------------------------------------------------------------ */
  var nav = document.getElementById('nav');
  var lastY = -1;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (y === lastY) return;
    lastY = y;
    nav.classList.toggle('scrolled', y > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------ */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ------------------------------------------------------------------
     Active section in the nav
     ------------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  function setActive() {
    var pos = (window.scrollY || window.pageYOffset) + Math.min(window.innerHeight * 0.34, 300);
    var current = null;

    sections.forEach(function (section) {
      if (section.offsetTop <= pos) current = section.id;
    });

    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }

  if (sections.length) {
    window.addEventListener('scroll', setActive, { passive: true });
    window.addEventListener('resize', setActive);
    setActive();
  }

  /* ------------------------------------------------------------------
     Copy BibTeX
     ------------------------------------------------------------------ */
  var bib = document.getElementById('bibtex');
  var toast = document.querySelector('.copy-toast');
  var toastTimer = null;

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (err) { /* no-op */ }
    document.body.removeChild(area);
  }

  function copyBib(button) {
    if (!bib) return;
    var text = bib.textContent.replace(/\u00a0/g, ' ');

    var done = function () {
      if (button) {
        var original = button.textContent;
        button.classList.add('done');
        button.textContent = 'Copied';
        window.setTimeout(function () {
          button.classList.remove('done');
          button.textContent = original;
        }, 1800);
      }
      if (toast) {
        toast.textContent = 'BibTeX copied to clipboard';
        toast.classList.add('show');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () { toast.classList.remove('show'); }, 2200);
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        fallbackCopy(text);
        done();
      });
    } else {
      fallbackCopy(text);
      done();
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-copy-bib]'), function (button) {
    button.addEventListener('click', function () { copyBib(button); });
  });

  /* ------------------------------------------------------------------
     Hero video sound toggle
     ------------------------------------------------------------------ */
  var heroVideo = document.getElementById('hero-video');
  var soundToggle = document.querySelector('.sound-toggle');

  if (heroVideo && soundToggle) {
    soundToggle.addEventListener('click', function () {
      heroVideo.muted = !heroVideo.muted;
      var muted = heroVideo.muted;
      soundToggle.setAttribute('aria-pressed', String(!muted));
      soundToggle.setAttribute('aria-label', muted ? 'Unmute demo video' : 'Mute demo video');
      if (!muted && heroVideo.paused) heroVideo.play();
    });
  }

  /* ------------------------------------------------------------------
     Figure lightbox
     ------------------------------------------------------------------ */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = lightbox ? lightbox.querySelector('img') : null;
  var lightboxClose = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  var lastFocused = null;

  function openLightbox(figure) {
    if (!lightbox || !lightboxImg) return;
    var source = figure.getAttribute('data-full');
    var image = figure.querySelector('img');
    if (!source) return;

    lightboxImg.src = source;
    lightboxImg.alt = image ? image.alt : '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lastFocused = document.activeElement;
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  Array.prototype.forEach.call(document.querySelectorAll('.zoomable'), function (figure) {
    figure.addEventListener('click', function () { openLightbox(figure); });
    figure.setAttribute('role', 'button');
    figure.setAttribute('tabindex', '0');
    figure.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(figure);
      }
    });
  });

  if (lightbox) {
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeLightbox();
  });

  /* ------------------------------------------------------------------
     Make sure autoplay failures stay graceful
     ------------------------------------------------------------------ */
  if (heroVideo) {
    var playAttempt = heroVideo.play();
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(function () {
        heroVideo.setAttribute('controls', '');
      });
    }
  }
})();
