/* ============================================
   sora.ai — Main JavaScript
   GSAP animations, scroll effects, navigation
   Ultimate Wa-Modern Edition — SVG Animations
   ============================================ */

(function () {
  'use strict';

  gsap.registerPlugin(ScrollTrigger);

  // ══════════════════════════════════════════════════════════
  //  Hero Brand Animation ── 「光の収束」 Particle Convergence
  //  光の粒が四方から飛来し、ロゴに収束・吸収される演出
  //  ズームなし。スケール変化なし。
  // ══════════════════════════════════════════════════════════
  function initHeroBrandAnimation() {
    const logoEl = document.getElementById('hero-logo-mark');
    const decoEl = document.getElementById('hero-deco');
    const heroEl = document.getElementById('hero');
    if (!logoEl || !heroEl) return;

    // ── SVGデコ 初期化 ──
    const cornerIds = ['#hd-tl', '#hd-tr', '#hd-bl', '#hd-br'];
    cornerIds.forEach(sel => {
      const el = document.querySelector(sel);
      if (!el) return;
      const len = el.getTotalLength ? el.getTotalLength() : 30;
      gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
    });
    const waveEl = document.querySelector('#hd-wave');
    if (waveEl) {
      const wLen = waveEl.getTotalLength ? waveEl.getTotalLength() : 340;
      gsap.set(waveEl, { strokeDasharray: wLen, strokeDashoffset: wLen });
    }
    gsap.set('#hd-top, #hd-bot',       { scaleX: 0, transformOrigin: 'center center' });
    gsap.set('#hd-tick-l, #hd-tick-r', { scaleY: 0, transformOrigin: 'center center' });
    gsap.set('#hd-dot-l, #hd-dot-r',   { opacity: 0, scale: 0 });
    gsap.set('#hero-ul',                { strokeDasharray: 500, strokeDashoffset: 500 });
    gsap.set('#hero-shimmer',           { opacity: 0 });
    gsap.set(decoEl,                    { opacity: 0 });

    // ── ロゴ初期状態：フルサイズ・透明（ズームなし） ──
    gsap.set(logoEl, {
      opacity: 0,
      filter: 'drop-shadow(0 0px 0px rgba(80,190,240,0))',
    });

    // ── 粒子生成：ロゴ中心に向けて収束する光の粒 ──
    const heroRect = heroEl.getBoundingClientRect();
    const logoRect = logoEl.getBoundingClientRect();
    const cx = logoRect.left - heroRect.left + logoRect.width  * 0.5;
    const cy = logoRect.top  - heroRect.top  + logoRect.height * 0.5;

    // 粒子の種類（白・青白・金・大粒グロー）— 存在感を上げるためサイズアップ
    const pTypes = [
      { sz: 6,  col: 'rgba(175,225,255,0.95)', glow: '0 0 10px 4px rgba(90,195,255,0.75)' },
      { sz: 5,  col: 'rgba(255,255,255,0.92)',  glow: '0 0 8px 3px rgba(200,235,255,0.70)' },
      { sz: 10, col: 'rgba(195,218,255,0.82)',  glow: '0 0 18px 7px rgba(70,175,240,0.55)' },
      { sz: 4,  col: 'rgba(235,208,145,0.95)',  glow: '0 0 8px 3px rgba(215,182,88,0.70)'  },
      { sz: 5,  col: 'rgba(255,248,210,0.88)',  glow: '0 0 10px 4px rgba(228,198,108,0.60)' },
      { sz: 8,  col: 'rgba(220,240,255,0.90)',  glow: '0 0 14px 6px rgba(100,200,255,0.65)' },
    ];

    const TOTAL = 65;
    const domPs = [];

    for (let i = 0; i < TOTAL; i++) {
      const t = pTypes[i % pTypes.length];
      const p = document.createElement('div');
      p.style.cssText = [
        'position:absolute', 'border-radius:50%', 'pointer-events:none',
        'z-index:36', 'transform:translate(-50%,-50%)',
        `width:${t.sz}px`, `height:${t.sz}px`,
        `background:${t.col}`, `box-shadow:${t.glow}`,
      ].join(';');
      heroEl.appendChild(p);
      domPs.push(p);
    }

    // ── 粒子ごとに曲線的な収束軌道を付与 ──
    domPs.forEach((p, i) => {
      const angle  = (i / TOTAL) * Math.PI * 2 + Math.random() * 0.5;
      const dist   = 220 + Math.random() * 340;
      const startX = cx + Math.cos(angle) * dist;
      const startY = cy + Math.sin(angle) * dist;

      // 中間点：少し角度をずらして曲線っぽく
      const bend   = (Math.random() - 0.5) * 0.8;
      const midX   = cx + Math.cos(angle + bend) * dist * 0.42;
      const midY   = cy + Math.sin(angle + bend) * dist * 0.42;

      const delay  = Math.random() * 1.4;
      const dur1   = 0.65 + Math.random() * 0.5;
      const dur2   = 0.38 + Math.random() * 0.2;

      gsap.set(p, { x: startX, y: startY, opacity: 0, scale: 0.3 });

      gsap.timeline({ delay })
        .to(p, { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' })
        .to(p, { x: midX, y: midY, duration: dur1, ease: 'power1.in' })
        .to(p, {
          x: cx, y: cy, opacity: 0, scale: 0.15,
          duration: dur2, ease: 'power3.in',
          onComplete: () => { p.parentNode && p.parentNode.removeChild(p); }
        });
    });

    // ── メインタイムライン ──
    const tl = gsap.timeline({ delay: 0.2 });
    tl

    // Phase 1: ロゴが粒子の収束に引き寄せられるように現れる
    .to(logoEl, {
      opacity: 0.82,
      duration: 0.85,
      ease: 'power2.out'
    }, 0.45)
    .to(logoEl, {
      opacity: 0.96,
      filter: 'drop-shadow(0 4px 28px rgba(80,190,240,0.48))',
      duration: 0.75,
      ease: 'power2.out'
    }, 1.15)

    // Phase 2: 粒子収束フラッシュ（全粒子が吸い込まれる瞬間）
    .to(logoEl, {
      filter: 'drop-shadow(0 0px 72px rgba(160,220,255,0.95)) brightness(2.0)',
      duration: 0.16,
      ease: 'power4.in'
    }, 1.95)
    .to(logoEl, {
      filter: 'drop-shadow(0 4px 24px rgba(80,190,240,0.40)) brightness(1)',
      duration: 0.62,
      ease: 'power2.out'
    }, 2.11)

    // Phase 3: フレームデコが収束エネルギーに弾き出される
    .set(decoEl, { opacity: 1 }, 1.92)
    .fromTo(cornerIds, {
      scale: 0, opacity: 0, transformOrigin: 'center center'
    }, {
      scale: 1, opacity: 1, strokeDashoffset: 0,
      duration: 0.48, stagger: { amount: 0.14, from: 'center' },
      ease: 'back.out(2.5)'
    }, 2.1)
    .fromTo('#hd-top, #hd-bot', {
      scaleX: 0, transformOrigin: 'center center'
    }, {
      scaleX: 1,
      duration: 0.68, stagger: 0.05, ease: 'expo.out'
    }, 2.22)
    .to('#hd-tick-l, #hd-tick-r', {
      scaleY: 1, duration: 0.22, stagger: 0.05, ease: 'back.out(5)'
    }, 2.48)
    .to('#hd-dot-l, #hd-dot-r', {
      opacity: 1, scale: 1, duration: 0.28, stagger: 0.05, ease: 'back.out(5)'
    }, 2.58)
    .to('#hd-wave', {
      strokeDashoffset: 0, duration: 0.95, ease: 'power2.out'
    }, 2.3)
    .to('#hero-ul', {
      strokeDashoffset: 0, duration: 1.1, ease: 'power2.out'
    }, 2.55)

    // Phase 4: 色彩シマー（一度のみ）
    .to(logoEl, {
      filter: 'brightness(1.1) saturate(1.55) hue-rotate(16deg) drop-shadow(0 6px 38px rgba(80,190,240,0.65))',
      duration: 0.3, ease: 'power2.in'
    }, 2.62)
    .to(logoEl, {
      filter: 'brightness(1) saturate(1) hue-rotate(0deg) drop-shadow(0 4px 22px rgba(80,190,240,0.35))',
      duration: 0.52, ease: 'power2.out'
    }, 2.92)

    // シマードット
    .set('#hero-shimmer', { opacity: 1 }, 2.85)
    .call(startShimmerLoop, null, 3.05)

    // Phase 5: 浮遊ループ
    .call(() => {
      if (!logoEl) return;
      gsap.to(logoEl, { y: '-7px', duration: 3.6, ease: 'sine.inOut', repeat: -1, yoyo: true });
      gsap.to(logoEl, { rotation: 0.35, duration: 5.2, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.2 });
      gsap.to(logoEl, {
        filter: 'drop-shadow(0 6px 36px rgba(80,190,240,0.50)) brightness(1.04)',
        duration: 4.0, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 0.6
      });
    }, null, 3.15);

    // ─ シマーループ ─
    function startShimmerLoop() {
      gsap.fromTo('#hero-shimmer',
        { cx: -15, opacity: 0.9 },
        {
          cx: 515, opacity: 0, duration: 2.5, ease: 'power2.inOut',
          onComplete: () => gsap.delayedCall(5.0, startShimmerLoop)
        }
      );
    }
  }

  // ── Hero Ken Burns + text entrance ──
  function initHeroAnimations() {
    const heroImage = document.getElementById('hero-image');
    const heroTexts = document.querySelectorAll('[data-hero-text]');
    const scrollIndicator = document.getElementById('scroll-indicator');

    if (heroImage) {
      gsap.to(heroImage, {
        scale: 1.08,
        x: '-2%',
        y: '-1%',
        duration: 20,
        ease: 'none',
        repeat: -1,
        yoyo: true
      });
    }

    // Subtitle / label text entrance
    if (heroTexts.length) {
      gsap.set(heroTexts, { opacity: 0, y: 30 });
      gsap.to(heroTexts, {
        opacity: 1,
        y: 0,
        duration: 1.0,
        ease: 'power2.out',
        stagger: 0.2,
        delay: 0.5
      });
    }

    if (scrollIndicator) {
      gsap.to(scrollIndicator, { opacity: 1, duration: 1, delay: 2.2 });
    }

    // Fire hero brand animation
    initHeroBrandAnimation();
  }

  // ── Section Draw Lines (SVG underlines that animate in on scroll) ──
  function initSectionLines() {
    document.querySelectorAll('.section-draw-line').forEach(svg => {
      const line = svg.querySelector('.sdl-path');
      if (!line) return;
      const len = line.getTotalLength ? line.getTotalLength() : 80;
      gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });

      ScrollTrigger.create({
        trigger: svg,
        start: 'top 90%',
        onEnter: () => {
          gsap.to(line, {
            strokeDashoffset: 0,
            duration: 1.2,
            ease: 'power2.out'
          });
        },
        once: true
      });
    });
  }

  // ── CEO Portrait Frame Animation ──
  function initCeoFrame() {
    const frameEl = document.getElementById('ceo-frame');
    if (!frameEl) return;

    const cornerEls = ['#cf-tl', '#cf-tr', '#cf-bl', '#cf-br'];
    cornerEls.forEach(sel => {
      const el = document.querySelector(sel);
      if (!el) return;
      const len = el.getTotalLength ? el.getTotalLength() : 30;
      gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
    });

    ScrollTrigger.create({
      trigger: frameEl,
      start: 'top 80%',
      onEnter: () => {
        gsap.set(frameEl, { opacity: 1 });
        gsap.to(cornerEls, {
          strokeDashoffset: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power2.out'
        });
      },
      once: true
    });
  }

  // ── Scroll Fade-In System ──
  function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          gsap.to(entry.target, {
            opacity: 1, y: 0,
            duration: 0.9, ease: 'power2.out'
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.scroll-fade-in').forEach(el => {
      gsap.set(el, { opacity: 0, y: 30 });
      observer.observe(el);
    });
  }

  // ── Service Card Stagger ──
  function initServiceCards() {
    gsap.utils.toArray('.service-card').forEach((card, i) => {
      gsap.from(card, {
        opacity: 0, y: 40,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 88%' },
        delay: (i % 3) * 0.12
      });
    });
  }

  // ── Kanji Reveal ──
  function initKanjiReveal() {
    document.querySelectorAll('.kanji-reveal').forEach(el => {
      gsap.fromTo(el,
        { opacity: 0.03, scale: 0.92, filter: 'blur(4px)' },
        {
          opacity: 0.15, scale: 1, filter: 'blur(0px)',
          duration: 1.5, ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 30%', scrub: 0.5 }
        }
      );
    });
  }

  // ── Parallax ──
  function initParallax() {
    document.querySelectorAll('[data-parallax]').forEach(container => {
      const img = container.querySelector('[data-parallax-img]') || container.querySelector('img');
      if (!img) return;
      gsap.set(img, { scale: 1.12 });
      gsap.to(img, {
        y: '-8%', ease: 'none',
        scrollTrigger: { trigger: container, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
      });
    });
  }

  // ── CEO Portrait Breathing ──
  function initBreathingEffect() {
    const portrait = document.getElementById('ceo-portrait');
    if (!portrait) return;

    const breathTl = gsap.timeline({
      repeat: -1, yoyo: true, paused: true,
      defaults: { ease: 'sine.inOut' }
    });
    breathTl.to(portrait, { scale: 1.006, y: -1.5, filter: 'brightness(1.02)', duration: 3.5 });

    const swayTl = gsap.to(portrait, {
      x: 0.5, rotation: 0.08,
      duration: 8, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true
    });

    ScrollTrigger.create({
      trigger: portrait, start: 'top bottom', end: 'bottom top',
      onEnter: () => { breathTl.play(); swayTl.play(); },
      onLeave: () => { breathTl.pause(); swayTl.pause(); },
      onEnterBack: () => { breathTl.play(); swayTl.play(); },
      onLeaveBack: () => { breathTl.pause(); swayTl.pause(); }
    });
  }

  // ── Mobile Navigation ──
  function initNavigation() {
    const toggle  = document.getElementById('nav-toggle');
    const overlay = document.getElementById('nav-overlay');
    const header  = document.getElementById('site-header');
    const links   = overlay ? overlay.querySelectorAll('a') : [];
    let isOpen = false;

    function toggleNav() {
      isOpen = !isOpen;
      toggle.classList.toggle('nav-open', isOpen);
      overlay.classList.toggle('active', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    if (toggle) toggle.addEventListener('click', toggleNav);
    links.forEach(link => link.addEventListener('click', () => { if (isOpen) toggleNav(); }));

    if (header) {
      ScrollTrigger.create({
        start: 80,
        onUpdate: (self) => {
          if (self.scroll() > 80) {
            header.style.backgroundColor = 'rgba(26, 110, 168, 0.88)';
            header.style.backdropFilter  = 'blur(14px)';
          } else {
            header.style.backgroundColor = 'transparent';
            header.style.backdropFilter  = 'none';
          }
        }
      });
    }
  }

  // ── Side Navigation (PC — Vertical Scroll-Connected) ──
  function initSideNav() {
    const sideNav = document.getElementById('side-nav');
    if (!sideNav) return;

    const navLinks  = sideNav.querySelectorAll('.side-nav-link');
    const sectionIds = [];
    navLinks.forEach(link => {
      const id = link.getAttribute('data-section');
      if (id) sectionIds.push(id);
    });

    // Appear after scrolling past hero
    const heroSection = document.getElementById('hero');
    if (heroSection) {
      ScrollTrigger.create({
        trigger: heroSection,
        start: 'bottom 60%',
        onEnter: () => {
          sideNav.classList.remove('side-nav-hidden');
          sideNav.classList.add('side-nav-visible');
        },
        onLeaveBack: () => {
          sideNav.classList.remove('side-nav-visible');
          sideNav.classList.add('side-nav-hidden');
        }
      });
    }

    // Active section highlight
    sectionIds.forEach(id => {
      const section = document.getElementById(id);
      if (!section) return;
      ScrollTrigger.create({
        trigger: section,
        start: 'top 50%',
        end: 'bottom 50%',
        onEnter: () => setActiveNav(id),
        onEnterBack: () => setActiveNav(id)
      });
    });

    function setActiveNav(activeId) {
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('data-section') === activeId);
      });
    }
  }

  // ── Header: スクロールで背景を表示 ──
  function initHeaderScroll() {
    const header = document.getElementById('site-header');
    if (!header) return;
    function updateHeader() {
      if (window.scrollY > 60) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  // ── Smooth scroll for anchor links ──
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // ── Footer wave animation ──
  function initFooterWave() {
    const fWave = document.querySelector('.footer-wave');
    if (!fWave) return;
    const len = fWave.getTotalLength ? fWave.getTotalLength() : 40;
    gsap.set(fWave, { strokeDasharray: len, strokeDashoffset: len });
    ScrollTrigger.create({
      trigger: fWave,
      start: 'top 95%',
      onEnter: () => {
        gsap.to(fWave, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.out' });
      },
      once: true
    });
  }

  // ── Initialize Everything ──
  function init() {
    initHeaderScroll();
    initNavigation();
    initSideNav();
    initScrollAnimations();
    initServiceCards();
    initKanjiReveal();
    initParallax();
    initBreathingEffect();
    initSectionLines();
    initCeoFrame();
    initFooterWave();
  }

  // Wait for loading screen to finish
  window.addEventListener('loadingComplete', () => {
    initHeroAnimations();
  });

  // Initialize non-hero animations on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', () => {
    init();
    initSmoothScroll();
  });
})();
