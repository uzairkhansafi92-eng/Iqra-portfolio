/**
 * animations.js
 * GSAP + ScrollTrigger orchestration for Iqra Khan Safi Portfolio
 *
 * Sections:
 *  1. GSAP Plugin Registration
 *  2. Loader Animation
 *  3. Hero Entrance Sequence
 *  4. Hero Typing Effect
 *  5. Hero Stats Counter
 *  6. ScrollTrigger Reveal Engine
 *  7. Section-specific ScrollTrigger Animations
 *  8. Skill Bar Animations
 *  9. Project Card Hover Tilt (3D)
 * 10. Parallax Effects
 */

'use strict';

/* ─────────────────────────────────────────────────────────
   Wait for GSAP to load (it's defer-loaded from CDN)
   ───────────────────────────────────────────────────────── */
const dependencyDeadline = Date.now() + 4000;

(function initAnimations() {
  function showStaticContent() {
    document.querySelectorAll('.reveal-up, .reveal-fade, .reveal-left, .reveal-right').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });

    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('hidden');
      loader.setAttribute('aria-hidden', 'true');
    }
  }

  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    if (Date.now() >= dependencyDeadline) {
      showStaticContent();
      return;
    }

    setTimeout(initAnimations, 100);
    return;
  }

  /* ─── 1. Plugin Registration ─────────────────────────── */
  gsap.registerPlugin(ScrollTrigger);

  /* Shared easing shortcuts */
  const EASE_OUT    = 'power3.out';
  const EASE_BACK   = 'back.out(1.4)';
  let typingTimeout = null;
  let heroFloatTweens = [];
  let heroEntranceComplete = false;

  /* ─── 2. Loader Animation ────────────────────────────── */
  function animateLoader(onComplete) {
    const loader   = document.getElementById('loader');
    const progress = document.getElementById('loaderProgress');

    if (!loader || !progress) {
      onComplete();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        loader.classList.add('hidden');
        loader.setAttribute('aria-hidden', 'true');
        onComplete();
      }
    });

    tl.to(progress, {
      width: '100%',
      duration: 0.72,
      ease: 'power2.inOut'
    }, 0.12)
      .to(loader, {
        opacity: 0,
        duration: 0.35,
        ease: EASE_OUT
      }, '+=0.12');

    return tl;
  }

  /* ─── 3. Hero Entrance Sequence (GSAP Timeline) ──────── */
  function animateHeroEntrance() {
    heroEntranceComplete = false;
    const tl = gsap.timeline({ defaults: { ease: EASE_OUT } });

    // Set initial states cleanly for GSAP-controlled hero choreography
    gsap.set([
      '.hero__badge',
      '.hero__greeting',
      '.hero__name',
      '.hero__subtitle',
      '.hero__roles',
      '.hero__desc',
      '.hero__cta .btn',
      '.hero__tech-label',
      '.hero__tech-pill'
    ], { y: 32, opacity: 0 });

    gsap.set('.hero__profile-stage', { scale: 0.88, opacity: 0 });
    gsap.set('.hero__profile-chip', { y: 16, opacity: 0 });
    gsap.set('.tech-float', { scale: 0.6, y: 24, opacity: 0 });
    gsap.set('.hero__scroll', { y: 18, opacity: 0 });

    tl
      // 1. Badge & Greeting
      .to('.hero__badge', {
        opacity: 1, y: 0, duration: 0.55
      }, 0.05)
      .to('.hero__greeting', {
        opacity: 1, y: 0, duration: 0.55
      }, 0.14)

      // 2. Main Heading
      .to('.hero__name', {
        opacity: 1, y: 0, duration: 0.8
      }, 0.24)

      // 3. Subtitle ("Computer Science Student | MERN Stack Developer")
      .to('.hero__subtitle', {
        opacity: 1, y: 0, duration: 0.6
      }, 0.4)

      // 4. Typing Bar & Description
      .to('.hero__roles', {
        opacity: 1, y: 0, duration: 0.55
      }, 0.5)
      .to('.hero__desc', {
        opacity: 1, y: 0, duration: 0.6
      }, 0.58)

      // 5. CTA Buttons ("Explore My Work", "Contact Me")
      .to('.hero__cta .btn', {
        opacity: 1, y: 0, duration: 0.55,
        stagger: 0.12, ease: EASE_BACK
      }, 0.68)

      // 6. Tech Stack Strip
      .to('.hero__tech-label', {
        opacity: 1, y: 0, duration: 0.4
      }, 0.82)
      .to('.hero__tech-pill', {
        opacity: 1, y: 0, duration: 0.45,
        stagger: 0.07, ease: EASE_BACK
      }, 0.86)

      // 7. Profile Image Stage & Glowing Frame
      .to('.hero__profile-stage', {
        opacity: 1, scale: 1, duration: 0.95, ease: EASE_BACK
      }, 0.28)
      .to('.hero__profile-chip', {
        opacity: 1, y: 0, duration: 0.5, ease: EASE_BACK
      }, 0.72)

      // 8. Floating 3D-style SVG Tech Illustrations
      .to('.tech-float', {
        opacity: 1, scale: 1, y: 0, duration: 0.65,
        stagger: 0.12, ease: EASE_BACK
      }, 0.65)

      // 9. Animated Scroll Indicator
      .to('.hero__scroll', {
        opacity: 1, y: 0, duration: 0.6
      }, 1.0);

    // Start typing effect & continuous 3D float loops
    tl.call(startTypingEffect, [], 0.95);
    tl.call(() => {
      heroEntranceComplete = true;
      if (window.matchMedia('(min-width: 769px) and (hover: hover) and (pointer: fine)').matches) {
        heroFloatTweens = startTechFloatLoops();
      }
    }, [], 1.45);

    return tl;
  }

  /* Continuous organic 3D float loops for tech SVGs */
  function startTechFloatLoops() {
    const tweens = [];
    const floatConfigs = [
      { sel: '.tech-float--code',  y: -12, x: 5,  rot: -3, dur: 4.2, delay: 0 },
      { sel: '.tech-float--react', y: 12,  x: -6, rot: 4,  dur: 4.8, delay: 0.4 },
      { sel: '.tech-float--db',    y: -10, x: -5, rot: 3,  dur: 5.1, delay: 0.8 },
      { sel: '.tech-float--node',  y: 11,  x: 6,  rot: -4, dur: 4.5, delay: 0.2 }
    ];

    floatConfigs.forEach(cfg => {
      const el = document.querySelector(cfg.sel);
      if (!el) return;

      tweens.push(gsap.to(el, {
        y: cfg.y,
        x: cfg.x,
        rotation: cfg.rot,
        duration: cfg.dur,
        delay: cfg.delay,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      }));
    });

    return tweens;
  }

  /* ─── 4. Hero Typing Effect ──────────────────────────── */
  const ROLES = [
    'MERN Stack Developer',
    'Frontend Developer',
    'Computer Science Student'
  ];

  let roleIndex     = 0;
  let charIndex     = 0;
  let isDeleting    = false;
  function startTypingEffect() {
    const el = document.getElementById('typingText');
    if (!el) return;
    charIndex = 0;
    roleIndex = 0;
    isDeleting = false;
    typeChar(el);
  }

  function stopTypingEffect() {
    clearTimeout(typingTimeout);
    typingTimeout = null;
    const el = document.getElementById('typingText');
    if (el) el.textContent = ROLES[0];
  }

  function typeChar(el) {
    const current = ROLES[roleIndex];

    if (isDeleting) {
      charIndex--;
    } else {
      charIndex++;
    }

    el.textContent = current.substring(0, charIndex);

    let delay = isDeleting ? 55 : 95;

    if (!isDeleting && charIndex === current.length) {
      // Pause at end
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % ROLES.length;
      delay = 400;
    }

    typingTimeout = setTimeout(() => typeChar(el), delay);
  }

  /* ─── 5. Hero Stats Counter ──────────────────────────── */
  function animateCounters() {
    const counters = document.querySelectorAll('.stat__number[data-count]');

    counters.forEach(counter => {
      const target = parseInt(counter.dataset.count, 10);
      const value = { current: 0 };

      gsap.fromTo(value, { current: 0 }, {
        current: target,
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: counter,
          start: 'top 85%',
          once: true
        },
        onUpdate: () => {
          counter.textContent = Math.round(value.current);
        }
      });
    });
  }

  /* ─── 6. ScrollTrigger Reveal Engine ────────────────── */
  function setupRevealAnimations() {

    // Generic: .reveal-up elements (outside hero)
    gsap.utils.toArray('.reveal-up:not(.hero .reveal-up):not(.service-card)').forEach(el => {
      const delay = parseFloat(el.dataset.delay || 0) / 1000;

      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 40,
        duration: 0.75,
        delay,
        ease: EASE_OUT
      });
    });

    // .reveal-fade
    gsap.utils.toArray('.reveal-fade:not(.hero .reveal-fade)').forEach(el => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out'
      });
    });

    // .reveal-left
    gsap.utils.toArray('.reveal-left').forEach(el => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        x: -50,
        duration: 0.8,
        ease: EASE_OUT
      });
    });

    // .reveal-right
    gsap.utils.toArray('.reveal-right').forEach(el => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        x: 50,
        duration: 0.8,
        ease: EASE_OUT
      });
    });
  }

  /* ─── 7. Section-specific Animations ────────────────── */

  /* Services cards stagger */
  function animateServicesCards() {
    gsap.from('.service-card', {
      scrollTrigger: {
        trigger: '.services__grid',
        start: 'top 80%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 50,
      duration: 0.65,
      stagger: 0.1,
      ease: EASE_OUT
    });
  }

  /* Work / project cards stagger */
  function animateProjectCards() {
    gsap.from('.project-card', {
      scrollTrigger: {
        trigger: '.work__grid',
        start: 'top 80%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 60,
      duration: 0.7,
      stagger: 0.12,
      ease: EASE_OUT
    });
  }

  /* Skills card entrance */
  function animateSkillCards() {
    gsap.utils.toArray('.skills__grid').forEach(grid => {
      const cards = grid.querySelectorAll('.skill-card');
      if (!cards.length) return;

      gsap.from(cards, {
        scrollTrigger: {
          trigger: grid,
          start: 'top 84%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 28,
        duration: 0.55,
        stagger: 0.06,
        ease: EASE_OUT
      });
    });
  }

  /* Testimonials card reveal */
  function animateTestimonials() {
    gsap.from('.testimonial-card', {
      scrollTrigger: {
        trigger: '.testimonials__track',
        start: 'top 80%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 40,
      scale: 0.97,
      duration: 0.65,
      stagger: 0.15,
      ease: EASE_OUT
    });
  }

  /* Contact section entrance */
  function animateContact() {
    const contactHeader = document.querySelector('#contact .section__header');
    const contactInfo = document.querySelector('.contact__info');
    const contactFormWrap = document.querySelector('.contact__form-wrap');
    const contactActions = gsap.utils.toArray('.contact__action');
    const locationCard = document.querySelector('.contact__location-card');
    const contactArt = document.querySelector('.contact__art-panel');

    if (contactHeader) {
      gsap.from(contactHeader.children, {
        scrollTrigger: {
          trigger: contactHeader,
          start: 'top 88%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 22,
        duration: 0.6,
        stagger: 0.1,
        immediateRender: false,
        ease: EASE_OUT
      });
    }

    if (contactInfo) {
      gsap.from(contactInfo, {
        scrollTrigger: {
          trigger: '.contact__grid',
          start: 'top 82%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 20,
        duration: 0.7,
        ease: EASE_OUT
      });
    }

    if (contactFormWrap) {
      gsap.from(contactFormWrap, {
        scrollTrigger: {
          trigger: '.contact__grid',
          start: 'top 82%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 20,
        duration: 0.7,
        delay: 0.12,
        ease: EASE_OUT
      });
    }

    if (contactActions.length) {
      gsap.from(contactActions, {
        scrollTrigger: {
          trigger: '.contact__actions',
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 16,
        duration: 0.55,
        stagger: 0.1,
        ease: EASE_OUT
      });
    }

    if (locationCard) {
      gsap.from(locationCard, {
        scrollTrigger: {
          trigger: locationCard,
          start: 'top 88%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 18,
        duration: 0.55,
        ease: EASE_OUT
      });
    }

    if (contactArt) {
      gsap.from(contactArt, {
        scrollTrigger: {
          trigger: contactArt,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        scale: 0.94,
        duration: 0.8,
        ease: EASE_OUT
      });
    }

  }

  /* About section ScrollTrigger reveal animations */
  function animateAbout() {
    // Animated section heading sequence
    const headerTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.about__header',
        start: 'top 84%',
        toggleActions: 'play none none none'
      }
    });

    headerTl
      .from('.about__tag', {
        opacity: 0, y: 18, duration: 0.45, ease: EASE_OUT
      })
      .from('.about__heading-line', {
        opacity: 0, y: 32, duration: 0.6, ease: EASE_OUT
      }, '-=0.2')
      .from('.about__heading-gradient', {
        opacity: 0, y: 36, duration: 0.65, ease: EASE_OUT
      }, '-=0.35')
      .from('.about__accent-bar', {
        scaleX: 0, duration: 0.65, ease: 'power3.inOut'
      }, '-=0.3')
      .from('.about__accent-dot', {
        scale: 0, opacity: 0, duration: 0.4, ease: EASE_BACK
      }, '-=0.2');

    // Left side: portrait frame + SVG decorations
    gsap.from('.about__deco-svg', {
      scrollTrigger: {
        trigger: '.about__visual',
        start: 'top 82%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      scale: 0.88,
      duration: 0.9,
      ease: EASE_OUT
    });

    gsap.from('.about__portrait-frame', {
      scrollTrigger: {
        trigger: '.about__visual',
        start: 'top 82%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 35,
      scale: 0.95,
      duration: 0.85,
      ease: EASE_OUT
    });

    gsap.from('.about__svg-badge', {
      scrollTrigger: {
        trigger: '.about__visual',
        start: 'top 82%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      scale: 0.4,
      rotation: -18,
      duration: 0.65,
      delay: 0.25,
      ease: EASE_BACK
    });

    gsap.from('.about__badge', {
      scrollTrigger: {
        trigger: '.about__visual',
        start: 'top 82%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      scale: 0.6,
      y: 20,
      duration: 0.65,
      delay: 0.35,
      ease: EASE_BACK
    });

    // Right side: introduction, glassmorphism info cards & stats
    gsap.from(['.about__subtitle', '.about__text'], {
      scrollTrigger: {
        trigger: '.about__content',
        start: 'top 82%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 24,
      duration: 0.65,
      stagger: 0.12,
      ease: EASE_OUT
    });

    gsap.from('.about-card', {
      scrollTrigger: {
        trigger: '.about__info-grid',
        start: 'top 86%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 26,
      scale: 0.96,
      duration: 0.55,
      stagger: 0.1,
      ease: EASE_OUT
    });

    gsap.from('.about-stat', {
      scrollTrigger: {
        trigger: '.about__stats',
        start: 'top 88%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 24,
      scale: 0.94,
      duration: 0.5,
      stagger: 0.1,
      ease: EASE_BACK
    });
  }

  /* Education timeline scroll reveal and progress line */
  function animateEducation() {
    const header = document.querySelector('.education__header');
    const timeline = document.querySelector('.education__timeline');
    const card = document.querySelector('.education__card');
    const line = document.querySelector('.education__line-fill');
    const node = document.querySelector('.education__node');

    if (!timeline || !card || !line || !node) return;

    if (header) {
      gsap.from(header.children, {
        scrollTrigger: {
          trigger: header,
          start: 'top 88%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 22,
        duration: 0.6,
        stagger: 0.1,
        immediateRender: false,
        ease: EASE_OUT
      });
    }

    gsap.fromTo(line,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timeline,
          start: 'top 68%',
          end: 'bottom 42%',
          scrub: 0.6
        }
      }
    );

    gsap.from(card, {
      scrollTrigger: {
        trigger: card,
        start: 'top 82%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 38,
      duration: 0.8,
      ease: EASE_OUT
    });

    gsap.from(node, {
      scrollTrigger: {
        trigger: card,
        start: 'top 82%',
        toggleActions: 'play none none none'
      },
      scale: 0.55,
      opacity: 0,
      duration: 0.65,
      delay: 0.15,
      ease: EASE_BACK
    });
  }

  /* ─── 9. Project Card 3D Hover Tilt ─────────────────── */
  function setupCardTilt() {
    const cards = document.querySelectorAll('.project-card');
    const listeners = [];

    cards.forEach(card => {
      const rotateX = gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power2.out' });
      const rotateY = gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power2.out' });
      gsap.set(card, { transformPerspective: 900 });

      const onMove = e => {
        const rect   = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x      = e.clientX - rect.left - rect.width  / 2;
        const y      = e.clientY - rect.top  - rect.height / 2;
        const rotX   = -(y / rect.height) * 6;
        const rotY   =  (x / rect.width)  * 6;

        rotateX(rotX);
        rotateY(rotY);
      };

      const onLeave = () => {
        gsap.to(card, {
          rotationX: 0,
          rotationY: 0,
          scale: 1,
          duration: 0.45,
          ease: EASE_OUT,
          overwrite: 'auto'
        });
      };

      card.addEventListener('pointermove', onMove, { passive: true });
      card.addEventListener('pointerleave', onLeave, { passive: true });
      listeners.push(() => {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
      });
    });

    return () => {
      listeners.forEach(removeListeners => removeListeners());
      gsap.killTweensOf(cards);
      gsap.set(gsap.utils.toArray(cards), { clearProps: 'transform' });
    };
  }

  function setupSkillCardHover() {
    const cards = document.querySelectorAll('.skill-card');
    const listeners = [];

    cards.forEach(card => {
      const rotateX = gsap.quickTo(card, 'rotationX', { duration: 0.3, ease: 'power2.out' });
      const rotateY = gsap.quickTo(card, 'rotationY', { duration: 0.3, ease: 'power2.out' });

      const onMove = event => {
        if (event.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        rotateX(((rect.height / 2 - y) / rect.height) * 4);
        rotateY(((x - rect.width / 2) / rect.width) * 4);
        card.style.setProperty('--mx', `${(x / rect.width) * 100}%`);
        card.style.setProperty('--my', `${(y / rect.height) * 100}%`);
      };

      const onEnter = () => {
        gsap.set(card, { transformPerspective: 900 });
        gsap.to(card, { scale: 1.015, y: -3, duration: 0.25, ease: EASE_OUT, overwrite: 'auto' });
      };

      const onLeave = () => {
        gsap.to(card, {
          rotationX: 0,
          rotationY: 0,
          scale: 1,
          y: 0,
          duration: 0.4,
          ease: EASE_OUT,
          overwrite: 'auto'
        });
      };

      card.addEventListener('pointerenter', onEnter, { passive: true });
      card.addEventListener('pointermove', onMove, { passive: true });
      card.addEventListener('pointerleave', onLeave, { passive: true });
      listeners.push(() => {
        card.removeEventListener('pointerenter', onEnter);
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
      });
    });

    return () => {
      listeners.forEach(removeListeners => removeListeners());
      gsap.killTweensOf(cards);
      gsap.set(gsap.utils.toArray(cards), { clearProps: 'transform' });
      cards.forEach(card => {
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      });
    };
  }

  /* ─── 10. Parallax Effects ───────────────────────────── */
  function setupParallax() {
    // Keep parallax on composite-friendly transforms and avoid CSS transform conflicts.
    gsap.to('.hero__video', {
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1
      },
      y: 70,
      scale: 1.1
    });

    // Hero content & visual subtle parallax
    gsap.to('.hero__content', {
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1
      },
      y: 55
    });

    gsap.to('.hero__visual', {
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1.2
      },
      y: 35
    });

  }

  function setupAmbientGradient() {
    const lights = gsap.utils.toArray('.hero__light');
    const tweens = lights.map((light, index) => gsap.to(light, {
      x: index === 1 ? -24 : 24,
      y: index === 1 ? -18 : 20,
      scale: index === 2 ? 1.06 : 1.035,
      duration: 8 + index * 1.5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      paused: true
    }));

    const trigger = ScrollTrigger.create({
      trigger: '.hero',
      start: 'top bottom',
      end: 'bottom top',
      onEnter: () => tweens.forEach(tween => tween.play()),
      onEnterBack: () => tweens.forEach(tween => tween.play()),
      onLeave: () => tweens.forEach(tween => tween.pause()),
      onLeaveBack: () => tweens.forEach(tween => tween.pause()),
      onRefresh: self => tweens.forEach(tween => self.isActive ? tween.play() : tween.pause())
    });

    return () => {
      trigger.kill();
      tweens.forEach(tween => tween.kill());
      gsap.set(lights, { clearProps: 'transform' });
    };
  }

  function setupAboutImageParallax() {
    const portrait = document.querySelector('.about__portrait-img, .about__portrait-svg');
    if (!portrait) return;

    gsap.to(portrait, {
      yPercent: -5,
      ease: 'none',
      scrollTrigger: {
        trigger: '.about__visual',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.7
      }
    });
  }

  /* Mouse-driven 3D depth parallax for hero SVGs & profile */
  function setupHeroMouseParallax() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
    const hero = document.getElementById('home');
    if (!hero) return () => {};

    const floaters = hero.querySelectorAll('.tech-float[data-depth]');
    const profile  = hero.querySelector('.hero__profile-frame');

    const onMove = e => {
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      floaters.forEach(el => {
        const depth = parseFloat(el.dataset.depth || 20);
        gsap.to(el, {
          xPercent: nx * depth * 0.45,
          yPercent: ny * depth * 0.45,
          duration: 0.6,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });

      if (profile) {
        gsap.to(profile, {
          rotationY: nx * 8,
          rotationX: -ny * 8,
          transformPerspective: 900,
          duration: 0.6,
          ease: 'power2.out'
        });
      }
    };

    const onLeave = () => {
      floaters.forEach(el => {
        gsap.to(el, {
          xPercent: 0,
          yPercent: 0,
          duration: 0.8,
          ease: EASE_OUT,
          overwrite: 'auto'
        });
      });

      if (profile) {
        gsap.to(profile, {
          rotationY: 0,
          rotationX: 0,
          duration: 0.8,
          ease: EASE_OUT
        });
      }
    };

    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      const targets = [profile, ...floaters].filter(Boolean);
      gsap.killTweensOf(targets);
      gsap.set(targets, { clearProps: 'transform' });
    };
  }

  function setupDesktopMotion() {
    const responsiveMotion = gsap.matchMedia();

    responsiveMotion.add('(min-width: 769px) and (hover: hover) and (pointer: fine)', () => {
      const cleanups = [
        setupCardTilt(),
        setupSkillCardHover(),
        setupHeroMouseParallax(),
        setupAmbientGradient()
      ];

      if (heroEntranceComplete) heroFloatTweens = startTechFloatLoops();
      setupParallax();
      setupAboutImageParallax();

      return () => {
        cleanups.forEach(cleanup => {
          if (typeof cleanup === 'function') cleanup();
        });
        heroFloatTweens.forEach(tween => tween.kill());
        gsap.set(gsap.utils.toArray('.tech-float'), { clearProps: 'transform' });
        heroFloatTweens = [];
      };
    });

    return () => responsiveMotion.revert();
  }

  /* ─── Init All ───────────────────────────────────────── */
  function init() {
    const motionPreference = gsap.matchMedia();
    let hasPlayedLoader = false;

    motionPreference.add({
      reduced: '(prefers-reduced-motion: reduce)',
      standard: '(prefers-reduced-motion: no-preference)'
    }, context => {
      let active = true;
      let loaderTimeline = null;
      let pageContext = null;
      let responsiveCleanup = null;

      function buildAnimations() {
        if (!active) return;

        pageContext = gsap.context(() => {
          if (context.conditions.reduced) {
            showStaticContent();
            stopTypingEffect();

            document.querySelectorAll('.stat__number[data-count]').forEach(counter => {
              counter.textContent = counter.dataset.count;
            });
            const educationLine = document.querySelector('.education__line-fill');
            if (educationLine) gsap.set(educationLine, { scaleY: 1 });
            return;
          }

          setupRevealAnimations();
          animateHeroEntrance();
          animateCounters();
          animateServicesCards();
          animateProjectCards();
          animateSkillCards();
          animateTestimonials();
          animateContact();
          animateAbout();
          animateEducation();
          responsiveCleanup = setupDesktopMotion();
        }, document.body);

        ScrollTrigger.refresh();
      }

      if (context.conditions.reduced) {
        buildAnimations();
      } else if (!hasPlayedLoader) {
        hasPlayedLoader = true;
        loaderTimeline = animateLoader(buildAnimations);
      } else {
        buildAnimations();
      }

      return () => {
        active = false;
        if (loaderTimeline) loaderTimeline.kill();
        if (pageContext) pageContext.revert();
        if (responsiveCleanup) responsiveCleanup();
        heroFloatTweens.forEach(tween => tween.kill());
        gsap.set(gsap.utils.toArray('.tech-float'), { clearProps: 'transform' });
        heroFloatTweens = [];
        stopTypingEffect();

        const loader = document.getElementById('loader');
        if (loader) {
          loader.classList.add('hidden');
          loader.setAttribute('aria-hidden', 'true');
        }
      };
    });

    window.addEventListener('pagehide', () => motionPreference.revert(), { once: true });
  }

  // Kick off
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();