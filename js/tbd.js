/* ============================================
   確認用：【要確認】箇所と【ご提案】の一覧バッジ
   ・.tbd        … 未確定で、内容の確認が必要な箇所（黄色）
   ・.proposal   … 当方からの追加案。掲載するか検討いただく箇所（紫）
   画面の隅に件数を出し、クリックで一覧→該当箇所へ移動。
   ※ クライアント確認用。本番公開前に scripts.html から外して削除する。
   ============================================ */
(function () {
  'use strict';

  function init() {
    var tbds = Array.prototype.slice.call(document.querySelectorAll('.tbd'));
    var props = Array.prototype.slice.call(document.querySelectorAll('.proposal'));
    if (!tbds.length && !props.length) return;

    var label = [];
    if (tbds.length) label.push('要確認 <b>' + tbds.length + '</b> 件');
    if (props.length) label.push('ご提案 <b>' + props.length + '</b> 件');

    var wrap = document.createElement('div');
    wrap.className = 'tbd-dock';
    wrap.innerHTML =
      '<button type="button" class="tbd-dock-btn" aria-expanded="false">' +
      '<span class="tbd-dock-dot" aria-hidden="true"></span>' + label.join('・') + '</button>' +
      '<div class="tbd-dock-panel" hidden>' +
      '<p class="tbd-dock-title">このページの確認事項</p><ol></ol>' +
      '<p class="tbd-dock-note">確認用の表示です（公開時には消えます）</p></div>';
    document.body.appendChild(wrap);

    var btn = wrap.querySelector('.tbd-dock-btn');
    var panel = wrap.querySelector('.tbd-dock-panel');
    var list = wrap.querySelector('ol');

    function addItem(el, text, isProposal) {
      var li = document.createElement('li');
      if (isProposal) li.className = 'is-proposal';
      var a = document.createElement('button');
      a.type = 'button';
      a.textContent = text;
      a.addEventListener('click', function () {
        el.scrollIntoView({ behavior: 'smooth', block: isProposal ? 'start' : 'center' });
        if (!isProposal) {
          el.classList.remove('tbd--flash');
          void el.offsetWidth;
          el.classList.add('tbd--flash');
        }
      });
      li.appendChild(a);
      list.appendChild(li);
    }

    props.forEach(function (el) { addItem(el, el.getAttribute('data-proposal') || 'ご提案', true); });
    tbds.forEach(function (el, i) { addItem(el, (i + 1) + '. ' + (el.getAttribute('data-tbd') || el.textContent.trim()), false); });

    btn.addEventListener('click', function () {
      var open = panel.hasAttribute('hidden');
      if (open) panel.removeAttribute('hidden'); else panel.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
