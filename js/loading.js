/* ============================================
   sora.ai — Loading Screen Animation
   晴れた空 + 流れる雲テーマ
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // ローディング画面はトップページのみ
  if (!document.getElementById('loading-screen')) return;

  const paths    = document.querySelectorAll('.logo-path');
  const dot      = document.querySelector('.logo-dot');
  const logoText = document.querySelector('.logo-text');

  // SVG パスのストロークアニメーション準備
  paths.forEach(path => {
    const length = path.getTotalLength ? path.getTotalLength() : 200;
    path.style.strokeDasharray  = length;
    path.style.strokeDashoffset = length;
  });

  if (dot)      gsap.set(dot,      { opacity: 0, scale: 0 });
  if (logoText) gsap.set(logoText, { opacity: 0 });

  gsap.set('#loading-brand',   { y: 18, opacity: 0 });
  gsap.set('#loading-tagline', { y: 12, opacity: 0 });
  gsap.set('#loading-bar',     { width: 0 });
  gsap.set('#loading-logo',    { opacity: 0, y: 10 });

  const tl = gsap.timeline({
    onComplete: () => {
      document.body.classList.remove('loading');
      document.getElementById('loading-screen').style.pointerEvents = 'none';
      window.dispatchEvent(new CustomEvent('loadingComplete'));
    }
  });

  // Phase 1: ロゴがふわっと現れる
  tl.to('#loading-logo', {
      opacity: 1, y: 0,
      duration: 0.5,
      ease: 'power2.out'
    })

    // Phase 2: SVGパスが描かれる（空の青系色）
    .to(paths, {
      strokeDashoffset: 0,
      duration: 1.4,
      ease: 'power2.inOut',
      stagger: 0.10
    })

    // Phase 3: ドットとテキスト
    .to(dot, {
      opacity: 1, scale: 1,
      duration: 0.35,
      ease: 'back.out(2)'
    }, '-=0.25')
    .to(logoText, {
      opacity: 1,
      duration: 0.4,
      ease: 'power2.out'
    }, '-=0.15')

    // Phase 4: ブランド文字
    .to('#loading-brand', {
      opacity: 1, y: 0,
      duration: 0.6,
      ease: 'power2.out'
    }, '-=0.15')
    .to('#loading-tagline', {
      opacity: 1, y: 0,
      duration: 0.5,
      ease: 'power2.out'
    }, '-=0.3')

    // Phase 5: プログレスバー（空色）
    .to('#loading-bar', {
      width: '200px',
      duration: 0.9,
      ease: 'power1.inOut'
    }, '-=0.5')

    // Phase 6: ホールド
    .to({}, { duration: 0.35 })

    // Phase 7: 上に抜ける（空が開く感じ）
    .to('#loading-screen', {
      yPercent: -100,
      duration: 1.0,
      ease: 'power3.inOut'
    });

  // お知らせへ直接来たとき（投稿ページの「サイトで見る」など）は演出を待たせない
  if (location.hash === '#news') {
    setTimeout(() => {
      tl.progress(1);
      document.getElementById('news').scrollIntoView({ behavior: 'instant' });
    }, 0);
  }
});
