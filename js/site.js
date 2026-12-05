/* ============================================
   sora.ai — リニューアル共通スクリプト
   ・現在ページのナビ表示
   ・立場別タブ（トップ）
   ・道のり線アニメーション（介護タクシー）
   ・料金の目安シミュレーター（介護タクシー）
   ・スマホ下部の固定ボタン
   ============================================ */
(function () {
  'use strict';

  var hasGsap = typeof window.gsap !== 'undefined';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 現在ページのナビ ──
  function markCurrentNav() {
    var page = document.body.getAttribute('data-page');
    if (!page) return;
    document.querySelectorAll('[data-nav="' + page + '"]').forEach(function (a) {
      a.classList.add('is-current');
      a.setAttribute('aria-current', 'page');
    });
  }

  // ── タブ（role="tablist"） ──
  function initTabs() {
    document.querySelectorAll('[role="tablist"]').forEach(function (list) {
      var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
      function select(tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { select(t, false); });
        t.addEventListener('keydown', function (e) {
          var k = e.key, n = null;
          if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
          if (k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
          if (k === 'Home') n = tabs[0];
          if (k === 'End') n = tabs[tabs.length - 1];
          if (n) { e.preventDefault(); select(n, true); }
        });
      });
    });
  }

  // ── 道のり線：線が引かれ、点が自宅から目的地へたどる ──
  function initRoutes() {
    var routes = document.querySelectorAll('[data-route]');
    if (!routes.length) return;

    routes.forEach(function (svg) {
      var path = svg.querySelector('.route-path');
      var mover = svg.querySelector('.route-mover');
      var ends = svg.querySelectorAll('.route-end');
      var labels = svg.parentNode.querySelectorAll('[data-route-label]');
      if (!path) return;
      var len = path.getTotalLength();

      function place(p) {
        if (!mover) return;
        var pt = path.getPointAtLength(len * p);
        mover.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
      }

      if (!hasGsap || reduceMotion) {
        place(1);
        return;
      }

      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = len;
      place(0);
      gsap.set(ends, { opacity: 0.25 });
      if (labels.length) gsap.set(labels, { opacity: 0 });

      var state = { p: 0 };
      var tl = gsap.timeline({ paused: true });
      tl.to(ends[0] || {}, { opacity: 1, duration: 0.3 })
        .to(state, {
          p: 1, duration: parseFloat(svg.getAttribute('data-route')) || 2.2, ease: 'power1.inOut',
          onUpdate: function () {
            path.style.strokeDashoffset = len * (1 - state.p);
            place(state.p);
          }
        })
        .to(ends[1] || {}, { opacity: 1, duration: 0.3 }, '-=0.15');
      if (labels.length) tl.to(labels, { opacity: 1, duration: 0.5, stagger: 0.12 }, '-=0.9');

      if (typeof window.ScrollTrigger !== 'undefined') {
        ScrollTrigger.create({ trigger: svg, start: 'top 85%', once: true, onEnter: function () { tl.play(); } });
      } else {
        tl.play();
      }
    });
  }

  // ── 料金の目安シミュレーター ──
  function initFareSim() {
    var form = document.getElementById('fare-sim');
    if (!form) return;

    var FARE = 4140;      // 運賃 30分ごと
    var ESCORT = 500;     // 付き添い・代行 15分ごと
    var NURSE = 4000;     // 看護師同乗 30分ごと
    var DISCOUNT = 0.9;   // 障害者割引 運賃1割引

    function yen(n) { return n.toLocaleString('ja-JP') + '円'; }
    function slots(min, unit) { return min > 0 ? Math.ceil(min / unit) : 0; }

    function calc() {
      var round = form.querySelector('[name="trip"]:checked').value === 'round';
      var leg = parseInt(form.leg.value, 10) || 0;
      var escort = parseInt(form.escort.value, 10) || 0;
      var nurse = form.nurse.checked;
      var disc = form.discount.checked;

      var legs = round ? 2 : 1;
      var fareOne = slots(leg, 30) * FARE;
      var fareFull = fareOne * legs;
      // 障害者割引：運賃の1割引、10円未満切り捨て（2026-12 クライアント回答）
      var fare = disc ? Math.floor(fareFull * DISCOUNT / 10) * 10 : fareFull;
      var esc = slots(escort, 15) * ESCORT;
      // 看護師の同乗：運賃と同じく、お迎え先への到着から送迎終了までの30分ごと（2026-12 クライアント回答）
      var nurseMin = nurse ? leg * legs + escort : 0;
      var nur = slots(nurseMin, 30) * NURSE;
      var total = fare + esc + nur;

      var rows = [];
      rows.push(['運賃（' + (round ? '行き・帰り 各' : '片道 ') + leg + '分' + (disc ? '・1割引' : '') + '）', fare]);
      if (round) rows[0][2] = yen(fareOne) + ' × 2' + (disc ? '（' + yen(fareFull) + ' の1割引）' : '');
      else if (disc) rows[0][2] = yen(fareFull) + ' の1割引';
      if (escort) rows.push(['院内の付き添い・代行（' + escort + '分）', esc]);
      if (nurse) rows.push(['看護師の同乗（約' + nurseMin + '分）', nur]);

      var out = document.getElementById('fare-sim-rows');
      out.innerHTML = rows.map(function (r) {
        return '<div class="fs-row"><dt>' + r[0] + (r[2] ? '<small>' + r[2] + '</small>' : '') + '</dt><dd>' + yen(r[1]) + '</dd></div>';
      }).join('');
      document.getElementById('fare-sim-total').textContent = yen(total);
    }

    form.addEventListener('input', calc);
    form.addEventListener('change', calc);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    calc();
  }

  // ── スマホ下部の固定ボタン：ヒーローを過ぎたら表示 ──
  function initStickyCta() {
    var bar = document.querySelector('.sticky-cta');
    if (!bar) return;
    var hero = document.querySelector('.page-hero');
    function update() {
      var limit = hero ? hero.offsetTop + hero.offsetHeight * 0.6 : 400;
      bar.classList.toggle('is-visible', window.scrollY > limit);
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function init() {
    markCurrentNav();
    initTabs();
    initRoutes();
    initFareSim();
    initStickyCta();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
