/**
 * main.js
 * Core UI interactions for Iqra Khan Safi Portfolio
 *
 * Sections:
 *  1. Custom Cursor
 *  2. Header Scroll Behaviour
 *  3. Mobile Navigation
 *  4. Smooth Scroll
 *  5. Skills Category Filter
 *  6. Contact Form Validation (Frontend Only)
 *  7. Button Ripple Effect
 *  8. Active Nav Link (scroll-spy fallback)
 *  9. Footer — Current Year
 * 10. Header Show on Hover at Top
 * 11. Hero Background Video & Canvas Fallback
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  /* ─────────────────────────────────────────────────────────
     1. CUSTOM CURSOR
     ───────────────────────────────────────────────────────── */
  (function setupCursor() {
    const cursor   = document.getElementById('cursor');
    const follower = document.getElementById('cursorFollower');

    if (!cursor || !follower) return;

    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;
    let cursorFrame = null;
    let cursorEnabled = false;
    const pointerPreference = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

    function updateCursorAvailability() {
      cursorEnabled = pointerPreference.matches && !motionPreference.matches;
      cursor.style.display = cursorEnabled ? '' : 'none';
      follower.style.display = cursorEnabled ? '' : 'none';
      cursor.style.opacity = cursorEnabled ? '1' : '0';
      follower.style.opacity = cursorEnabled ? '1' : '0';
      document.body.classList.toggle('cursor-native', !cursorEnabled);

      if (!cursorEnabled) {
        if (cursorFrame !== null) cancelAnimationFrame(cursorFrame);
        cursorFrame = null;
      }
    }

    pointerPreference.addEventListener('change', updateCursorAvailability);
    motionPreference.addEventListener('change', updateCursorAvailability);
    updateCursorAvailability();

    function onMouseMove(e) {
      if (!cursorEnabled) return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top  = mouseY + 'px';
      if (cursorFrame === null) cursorFrame = requestAnimationFrame(animateCursor);
    }

    function animateCursor() {
      cursorFrame = null;
      followerX += (mouseX - followerX) * 0.12;
      followerY += (mouseY - followerY) * 0.12;
      follower.style.left = followerX + 'px';
      follower.style.top  = followerY + 'px';

      if (Math.abs(mouseX - followerX) > 0.4 || Math.abs(mouseY - followerY) > 0.4) {
        cursorFrame = requestAnimationFrame(animateCursor);
      }
    }

    document.addEventListener('mousemove', onMouseMove, { passive: true });

    // Hover effect on interactive elements
    const hoverEls = document.querySelectorAll(
      'a, button, .btn, .project-card, .service-card, .tool-chip, .social-link, .dot, .slider-btn, .hero__profile-frame, .tech-float, .hero__tech-pill, .hero__scroll, .about-card, .about-stat, .about__portrait-frame'
    );

    hoverEls.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hover');
        follower.classList.add('hover');
      });

      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hover');
        follower.classList.remove('hover');
      });
    });

    // Hide when leaving window
    document.addEventListener('mouseleave', () => {
      cursor.style.opacity   = '0';
      follower.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      cursor.style.opacity   = '1';
      follower.style.opacity = '1';
    });
  })();

  /* ─────────────────────────────────────────────────────────
     2. HEADER SCROLL BEHAVIOUR
     ───────────────────────────────────────────────────────── */
  (function setupHeaderScroll() {
    const header = document.getElementById('header');
    if (!header) return;

    let lastScrollY = 0;
    let ticking = false;

    function updateHeader() {
      const scrollY = window.scrollY;

      // Add scrolled class
      header.classList.toggle('scrolled', scrollY > 50);

      // Hide header on scroll down (> 100px), show on scroll up
      if (scrollY > 100) {
        if (scrollY > lastScrollY) {
          header.style.transform = 'translateY(-100%)';
        } else {
          header.style.transform = 'translateY(0)';
        }
      } else {
        header.style.transform = 'translateY(0)';
      }

      lastScrollY = scrollY;
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }, { passive: true });

    // Apply transition after first paint (avoid flash)
    setTimeout(() => {
      header.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), background 0.5s ease, box-shadow 0.5s ease';
    }, 100);
  })();

  /* ─────────────────────────────────────────────────────────
     3. MOBILE NAVIGATION
     ───────────────────────────────────────────────────────── */
  (function setupMobileNav() {
    const toggle  = document.getElementById('navToggle');
    const menu    = document.getElementById('navMenu');
    const links   = menu ? Array.from(menu.querySelectorAll('.nav__link')) : [];
    const header  = document.getElementById('header');
    const mobileQuery = window.matchMedia('(max-width: 992px)');

    if (!toggle || !menu) return;

    let isOpen = false;
    let previousBodyOverflow = '';

    function openMenu() {
      isOpen = true;
      menu.classList.add('open');
      menu.inert = false;
      menu.setAttribute('aria-hidden', 'false');
      toggle.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('nav-open');
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => links[0]?.focus());
    }

    function closeMenu(restoreFocus) {
      isOpen = false;
      menu.classList.remove('open');
      menu.inert = mobileQuery.matches;
      menu.setAttribute('aria-hidden', mobileQuery.matches ? 'true' : 'false');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
      document.body.style.overflow = previousBodyOverflow;
      if (restoreFocus) toggle.focus();
    }

    function syncNavigationMode() {
      if (mobileQuery.matches) {
        if (!isOpen) {
          menu.inert = true;
          menu.setAttribute('aria-hidden', 'true');
        }
        return;
      }

      if (isOpen) closeMenu(false);
      menu.inert = false;
      menu.setAttribute('aria-hidden', 'false');
    }

    toggle.addEventListener('click', () => {
      isOpen ? closeMenu(false) : openMenu();
    });

    links.forEach(link => link.addEventListener('click', () => closeMenu(false)));

    document.addEventListener('click', e => {
      if (isOpen && header && !header.contains(e.target)) {
        closeMenu(false);
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen) {
        closeMenu(true);
        return;
      }

      if (e.key !== 'Tab' || !isOpen) return;

      const first = links[0];
      const last = links[links.length - 1];
      if (!first || !last) return;

      if (e.shiftKey && (document.activeElement === first || document.activeElement === toggle)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || document.activeElement === toggle)) {
        e.preventDefault();
        first.focus();
      } else if (!menu.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    });

    if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', syncNavigationMode);
    else mobileQuery.addListener(syncNavigationMode);
    syncNavigationMode();
  })();

  /* ─────────────────────────────────────────────────────────
     4. SMOOTH SCROLL (for browsers that might not support CSS)
     ───────────────────────────────────────────────────────── */
  (function setupSmoothScroll() {
    const NAV_HEIGHT = 80;

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', e => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;

        let target;
        try {
          target = document.querySelector(targetId);
        } catch {
          return;
        }
        if (!target) return;

        e.preventDefault();
        if (window.location.hash !== targetId) {
          window.history.pushState(null, '', targetId);
        }

        const targetTop = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;

        window.scrollTo({
          top: targetTop,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });

        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      });
    });
  })();

  /* ─────────────────────────────────────────────────────────
     4a. SCROLL PROGRESS + BACK TO TOP
     ───────────────────────────────────────────────────────── */
  (function setupScrollControls() {
    const progress = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');
    let frameRequested = false;

    function updateScrollControls() {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const progressRatio = maxScroll ? Math.min(window.scrollY / maxScroll, 1) : 0;
      const showBackToTop = window.scrollY > 560;

      if (progress) progress.style.transform = `scaleX(${progressRatio})`;
      if (backToTop) {
        backToTop.classList.toggle('is-visible', showBackToTop);
        backToTop.setAttribute('aria-hidden', showBackToTop ? 'false' : 'true');
        backToTop.tabIndex = showBackToTop ? 0 : -1;
      }

      frameRequested = false;
    }

    function scheduleUpdate() {
      if (frameRequested) return;
      frameRequested = true;
      requestAnimationFrame(updateScrollControls);
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
      });
    }

    updateScrollControls();
  })();

  /* ─────────────────────────────────────────────────────────
     5. SKILLS CATEGORY FILTER
     ───────────────────────────────────────────────────────── */
  (function setupSkillsFilter() {
    const buttons = document.querySelectorAll('[data-skill-filter]');
    const groups = document.querySelectorAll('[data-skill-group]');
    if (!buttons.length || !groups.length) return;

    buttons.forEach(button => {
      button.addEventListener('click', () => {
        const category = button.dataset.skillFilter;

        buttons.forEach(filterButton => {
          const isActive = filterButton === button;
          filterButton.classList.toggle('is-active', isActive);
          filterButton.setAttribute('aria-pressed', String(isActive));
        });

        groups.forEach(group => {
          group.hidden = category !== 'all' && group.dataset.skillGroup !== category;
        });

        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      });
    });
  })();

  /* ─────────────────────────────────────────────────────────
     6. CONTACT FORM VALIDATION (FRONTEND ONLY)
     ───────────────────────────────────────────────────────── */
  (function setupContactForm() {
    const form = document.getElementById('contactForm');

    if (!form) return;

    const status = document.getElementById('formStatus');
    const fields = [
      {
        el: document.getElementById('contactName'),
        error: document.getElementById('contactNameError'),
        validate: value => value.trim().length >= 2 ? '' : 'Enter your name (at least 2 characters).'
      },
      {
        el: document.getElementById('email'),
        error: document.getElementById('emailError'),
        validate: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Enter a valid email address.'
      },
      {
        el: document.getElementById('subject'),
        error: document.getElementById('subjectError'),
        validate: value => value.trim().length >= 3 ? '' : 'Enter a subject (at least 3 characters).'
      },
      {
        el: document.getElementById('message'),
        error: document.getElementById('messageError'),
        validate: value => value.trim().length >= 20 ? '' : 'Enter a message (at least 20 characters).'
      }
    ];

    function setStatus(message, state) {
      if (!status) return;
      status.dataset.state = state;
      status.querySelector('span').textContent = message;
      status.hidden = !message;
    }

    function validateField(field) {
      const error = field.validate(field.el.value);
      field.el.classList.toggle('error', Boolean(error));
      field.el.setAttribute('aria-invalid', error ? 'true' : 'false');
      field.error.textContent = error;
      field.error.classList.toggle('visible', Boolean(error));
      return !error;
    }

    fields.forEach(field => {
      field.el.addEventListener('blur', () => validateField(field));
      field.el.addEventListener('input', () => {
        if (field.el.classList.contains('error')) validateField(field);
        setStatus('', '');
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();

      let firstInvalidField = null;
      fields.forEach(field => {
        if (!validateField(field) && !firstInvalidField) {
          firstInvalidField = field.el;
        }
      });

      if (firstInvalidField) {
        setStatus('Please correct the highlighted fields. No message has been sent.', 'error');
        firstInvalidField.focus();
        return;
      }

      setStatus('Your details are valid, but no message was sent. Connect a backend or email service to enable delivery, or contact Iqra by phone or WhatsApp.', 'info');
    });
  })();

  /* ─────────────────────────────────────────────────────────
     7. BUTTON RIPPLE EFFECT
     ───────────────────────────────────────────────────────── */
  (function setupRipple() {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const rect   = btn.getBoundingClientRect();
        const size   = Math.max(rect.width, rect.height);
        const x      = e.clientX - rect.left - size / 2;
        const y      = e.clientY - rect.top  - size / 2;

        const ripple = document.createElement('span');
        ripple.classList.add('btn__ripple');
        ripple.style.cssText = `
          width:  ${size}px;
          height: ${size}px;
          left:   ${x}px;
          top:    ${y}px;
        `;

        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
      });
    });
  })();

  /* ─────────────────────────────────────────────────────────
     8. ACTIVE NAV LINK (scroll-spy fallback for no-GSAP)
     ───────────────────────────────────────────────────────── */
  (function setupScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const links    = document.querySelectorAll('.nav__link');

    if (!sections.length || !links.length) return;

    function updateActiveNav(id) {
      links.forEach(link => {
        const isActive = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    function updateActiveSection() {
      const marker = window.innerHeight * 0.5;
      const current = Array.from(sections).find(section => {
        const rect = section.getBoundingClientRect();
        return rect.top <= marker && rect.bottom >= marker;
      });

      if (current) updateActiveNav(current.dataset.navTarget || current.id);
    }

    const obs = new IntersectionObserver(updateActiveSection, {
      rootMargin: '-45% 0px -45% 0px'
    });

    sections.forEach(section => obs.observe(section));
    updateActiveSection();
  })();

  /* ─────────────────────────────────────────────────────────
     9. FOOTER — CURRENT YEAR
     ───────────────────────────────────────────────────────── */
  (function setCurrentYear() {
    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  })();

  /* ─────────────────────────────────────────────────────────
     11. HEADER SHOW ON HOVER AT TOP
     ───────────────────────────────────────────────────────── */
  (function setupHeaderHover() {
    const header = document.getElementById('header');
    if (!header) return;

    document.addEventListener('mousemove', e => {
      if (e.clientY < 80) {
        header.style.transform = 'translateY(0)';
      }
    });
  })();

  /* ─────────────────────────────────────────────────────────
     UTILITY — Debounce
     ───────────────────────────────────────────────────────── */
  function debounce(fn, delay) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  /* ─────────────────────────────────────────────────────────
     RESIZE HANDLER
     ───────────────────────────────────────────────────────── */
  window.addEventListener('resize', debounce(() => {
    // Refresh GSAP ScrollTrigger on resize
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  }, 300));

  /* ─────────────────────────────────────────────────────────
     PERFORMANCE — Lazy load images / SVGs (if added)
     ───────────────────────────────────────────────────────── */
  (function setupLazyMedia() {
    if (!('IntersectionObserver' in window)) return;

    const lazyImgs = document.querySelectorAll('img[loading="lazy"]');

    const imgObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) img.src = img.dataset.src;
          imgObs.unobserve(img);
        }
      });
    }, { rootMargin: '200px' });

    lazyImgs.forEach(img => imgObs.observe(img));
  })();

  /* ─────────────────────────────────────────────────────────
     12. HERO BACKGROUND VIDEO + TECH CANVAS FALLBACK
     ───────────────────────────────────────────────────────── */
  (function setupHeroVideoFallback() {
    const hero   = document.getElementById('home');
    const video  = document.getElementById('heroVideo');
    const canvas = document.getElementById('heroTechCanvas');
    if (!hero || !canvas) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const smallViewport = window.matchMedia('(max-width: 768px)');
    if (video && (motionPreference.matches || smallViewport.matches)) {
      video.pause();
      video.removeAttribute('autoplay');
      video.removeAttribute('loop');
      video.preload = 'none';
      hero.classList.add('hero--fallback');
      startTechCanvas(canvas);
      return;
    }

    let fallbackActive = false;

    function activateFallback() {
      if (fallbackActive) return;
      fallbackActive = true;
      hero.classList.add('hero--fallback');
      startTechCanvas(canvas);
    }

    if (!video) {
      activateFallback();
      return;
    }

    const sources = video.querySelectorAll('source');
    if (!sources.length) {
      activateFallback();
      return;
    }

    let failedSources = 0;

    sources.forEach(src => {
      if (src.dataset.src) {
        src.src = src.dataset.src;
        delete src.dataset.src;
      }
      src.addEventListener('error', () => {
        failedSources += 1;
        if (failedSources >= sources.length) {
          activateFallback();
        }
      });
    });

    video.addEventListener('error', activateFallback);
    video.preload = 'metadata';

    video.addEventListener('canplay', () => {
      video.classList.add('is-ready');
      if (motionPreference.matches || smallViewport.matches) return;

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          activateFallback();
        });
      }
    }, { once: true });
    video.load();

    motionPreference.addEventListener('change', event => {
      if (event.matches) {
        video.pause();
        video.removeAttribute('autoplay');
        video.removeAttribute('loop');
        activateFallback();
        return;
      }

      if (smallViewport.matches) return;
      video.setAttribute('autoplay', '');
      video.setAttribute('loop', '');
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(activateFallback);
      }
    });

    setTimeout(() => {
      if (video.readyState < 2 || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        activateFallback();
      }
    }, 6000);

    function startTechCanvas(cvs) {
      const ctx = cvs.getContext('2d');
      if (!ctx) return;

      const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
      let prefersReducedMotion = motionPreference.matches;
      let isSmallViewport = window.matchMedia('(max-width: 768px)').matches;
      let frameInterval = isSmallViewport ? 1000 / 30 : 1000 / 60;
      let width = 0;
      let height = 0;
      let particles = [];
      let heroIsVisible = true;
      let lastFrameTime = 0;
      let rafId = null;

      function resizeCanvas() {
        isSmallViewport = window.matchMedia('(max-width: 768px)').matches;
        frameInterval = isSmallViewport ? 1000 / 30 : 1000 / 60;
        const dpr = Math.min(window.devicePixelRatio || 1, isSmallViewport ? 1.5 : 2);
        width = hero.clientWidth || window.innerWidth;
        height = hero.clientHeight || window.innerHeight;
        cvs.width = width * dpr;
        cvs.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.min(
          Math.floor((width * height) / (isSmallViewport ? 42000 : 19000)),
          isSmallViewport ? 28 : 65
        );
        particles = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: Math.random() * 1.8 + 1.1,
          hue: Math.random() > 0.5 ? '99, 102, 241' : '56, 189, 248'
        }));
      }

      function drawFrame(timestamp, forceDraw) {
        rafId = null;
        if (document.hidden || !heroIsVisible) return;
        if (!prefersReducedMotion && !forceDraw && timestamp - lastFrameTime < frameInterval) {
          rafId = requestAnimationFrame(drawFrame);
          return;
        }

        lastFrameTime = timestamp;
        ctx.clearRect(0, 0, width, height);

        const linkDist = Math.min(width * (isSmallViewport ? 0.12 : 0.16), isSmallViewport ? 120 : 165);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!prefersReducedMotion) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.hue}, 0.72)`;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const dist = Math.hypot(dx, dy);

            if (dist < linkDist) {
              const alpha = (1 - dist / linkDist) * 0.25;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(129, 140, 248, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }

        if (!prefersReducedMotion) {
          rafId = requestAnimationFrame(drawFrame);
        }
      }

      function pauseCanvas() {
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = null;
      }

      function resumeCanvas() {
        if (prefersReducedMotion || document.hidden || !heroIsVisible || rafId !== null) return;
        rafId = requestAnimationFrame(drawFrame);
      }

      motionPreference.addEventListener('change', event => {
        prefersReducedMotion = event.matches;
        if (prefersReducedMotion) {
          pauseCanvas();
          drawFrame(performance.now(), true);
        } else {
          resumeCanvas();
        }
      });

      resizeCanvas();
      drawFrame(performance.now(), true);

      if ('IntersectionObserver' in window) {
        const heroObserver = new IntersectionObserver(entries => {
          heroIsVisible = entries[0].isIntersecting;
          if (heroIsVisible) {
            if (prefersReducedMotion && rafId === null) drawFrame(performance.now(), true);
            else resumeCanvas();
          } else {
            pauseCanvas();
          }
        });
        heroObserver.observe(hero);
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) pauseCanvas();
        else if (prefersReducedMotion && heroIsVisible) drawFrame(performance.now(), true);
        else resumeCanvas();
      });

      window.addEventListener('resize', debounce(() => {
        pauseCanvas();
        resizeCanvas();
        drawFrame(performance.now(), true);
      }, 200));
    }
  })();

  /* ─────────────────────────────────────────────────────────
     LOG
     ───────────────────────────────────────────────────────── */
  console.log(
    '%c IKS Portfolio %c Ready ✓ ',
    'background:#6366f1;color:#fff;padding:4px 8px;border-radius:4px 0 0 4px;font-weight:700;',
    'background:#10b981;color:#fff;padding:4px 8px;border-radius:0 4px 4px 0;font-weight:600;'
  );
});
