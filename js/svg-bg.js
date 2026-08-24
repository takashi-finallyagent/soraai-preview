/* ============================================
   sora.ai — SVG Background Animations
   空のゆらぎ・水の波紋
   ============================================ */

(function () {
  const svgNS = 'http://www.w3.org/2000/svg';

  // Helper: Create radial gradient
  function createRadialGradient(id, stops) {
    const grad = document.createElementNS(svgNS, 'radialGradient');
    grad.setAttribute('id', id);
    stops.forEach(s => {
      const stop = document.createElementNS(svgNS, 'stop');
      stop.setAttribute('offset', s.offset);
      stop.setAttribute('stop-color', s.color);
      grad.appendChild(stop);
    });
    return grad;
  }

  // ── Sky Shimmer (Hero, Message sections) ──
  function createSkyShimmer(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 1440 900');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';

    const defs = document.createElementNS(svgNS, 'defs');
    defs.appendChild(createRadialGradient(containerId + '-g1', [
      { offset: '0%', color: 'rgba(137,118,88,0.08)' },
      { offset: '100%', color: 'rgba(137,118,88,0)' }
    ]));
    defs.appendChild(createRadialGradient(containerId + '-g2', [
      { offset: '0%', color: 'rgba(196,134,140,0.05)' },
      { offset: '100%', color: 'rgba(196,134,140,0)' }
    ]));
    defs.appendChild(createRadialGradient(containerId + '-g3', [
      { offset: '0%', color: 'rgba(197,213,202,0.04)' },
      { offset: '100%', color: 'rgba(197,213,202,0)' }
    ]));
    svg.appendChild(defs);

    // Ellipses
    const ellipses = [
      { cx: 300, cy: 400, rx: 400, ry: 250, fill: containerId + '-g1', id: containerId + '-e1' },
      { cx: 1100, cy: 300, rx: 350, ry: 200, fill: containerId + '-g2', id: containerId + '-e2' },
      { cx: 700, cy: 600, rx: 300, ry: 180, fill: containerId + '-g3', id: containerId + '-e3' },
    ];

    ellipses.forEach(e => {
      const el = document.createElementNS(svgNS, 'ellipse');
      el.setAttribute('cx', e.cx);
      el.setAttribute('cy', e.cy);
      el.setAttribute('rx', e.rx);
      el.setAttribute('ry', e.ry);
      el.setAttribute('fill', 'url(#' + e.fill + ')');
      el.id = e.id;
      svg.appendChild(el);
    });

    container.appendChild(svg);

    // Animate
    gsap.to('#' + containerId + '-e1', {
      attr: { cx: 500, cy: 350, rx: 450 },
      duration: 15,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true
    });
    gsap.to('#' + containerId + '-e2', {
      attr: { cx: 900, cy: 400, rx: 300 },
      duration: 18,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true
    });
    gsap.to('#' + containerId + '-e3', {
      attr: { cx: 600, cy: 500, rx: 350 },
      duration: 22,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true
    });
  }

  // ── Water Ripple (Philosophy section) ──
  function createWaterRipple(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 1440 400');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.cssText = 'position:absolute;bottom:0;left:0;width:100%;height:40%;';

    const waves = [
      { amp: 20, freq: 0.003, speed: 12, opacity: 0.04, color: '#B8A88A' },
      { amp: 15, freq: 0.004, speed: 16, opacity: 0.03, color: '#C5D5CA' },
      { amp: 10, freq: 0.005, speed: 20, opacity: 0.025, color: '#E8B4B8' },
    ];

    const paths = [];

    waves.forEach((w, i) => {
      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', w.color);
      path.setAttribute('stroke-width', '1.5');
      path.setAttribute('opacity', w.opacity);
      svg.appendChild(path);
      paths.push({ el: path, ...w });
    });

    container.appendChild(svg);

    let offset = 0;
    gsap.ticker.add(() => {
      offset += 0.4;
      paths.forEach(w => {
        let d = 'M 0 200';
        for (let x = 0; x <= 1440; x += 8) {
          const y = 200
            + Math.sin(x * w.freq + offset / w.speed) * w.amp
            + Math.sin(x * w.freq * 0.5 + offset / w.speed * 0.7) * w.amp * 0.5;
          d += ' L ' + x + ' ' + y.toFixed(1);
        }
        w.el.setAttribute('d', d);
      });
    });
  }

  // ── Floating Particles ──
  function createFloatingParticles(containerId, count) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const svg = container.querySelector('svg');
    if (!svg) return;

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? Math.floor(count / 2) : count;

    for (let i = 0; i < particleCount; i++) {
      const circle = document.createElementNS(svgNS, 'circle');
      const cx = Math.random() * 1440;
      const cy = Math.random() * 900;
      const r = Math.random() * 1.2 + 0.3;

      circle.setAttribute('cx', cx);
      circle.setAttribute('cy', cy);
      circle.setAttribute('r', r);
      circle.setAttribute('fill', '#B8A88A');
      circle.setAttribute('opacity', (Math.random() * 0.12 + 0.03).toFixed(2));
      svg.appendChild(circle);

      gsap.to(circle, {
        attr: { cy: cy - 200 - Math.random() * 300 },
        opacity: 0,
        duration: 12 + Math.random() * 18,
        ease: 'none',
        repeat: -1,
        delay: Math.random() * 10,
        onRepeat: function () {
          gsap.set(circle, {
            attr: { cx: Math.random() * 1440, cy: 900 + Math.random() * 50 },
            opacity: (Math.random() * 0.12 + 0.03).toFixed(2)
          });
        }
      });
    }
  }

  // ── Initialize ──
  document.addEventListener('DOMContentLoaded', () => {
    createSkyShimmer('hero-svg-bg');
    createWaterRipple('philosophy-svg-bg');
    createSkyShimmer('message-svg-bg');
    // Subtle particles on hero
    setTimeout(() => {
      createFloatingParticles('hero-svg-bg', 12);
    }, 100);
  });
})();
