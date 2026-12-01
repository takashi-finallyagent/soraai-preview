/* ============================================
   sora.ai — お問い合わせフォーム送信
   旧 index.html 内のインラインスクリプトを切り出したもの。
   ============================================ */
(function () {
  'use strict';

  var form = document.getElementById('contact-form');
  if (!form) return;

  var SEND_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"/></svg> 送信する';

  // ページごとの既定の種別（例: 介護タクシーページでは予約・見積もりを選択済みに）
  var typeSel = document.getElementById('cf-type');
  var def = form.getAttribute('data-default-type');
  if (typeSel && def) {
    Array.prototype.forEach.call(typeSel.options, function (o) { if (o.value === def) typeSel.value = def; });
  }

  // 種別に応じた記入案内（介護タクシーを選んだときだけ、予約に必要な項目を案内）
  var msgEl = document.getElementById('cf-message');
  var DEFAULT_PH = msgEl ? msgEl.getAttribute('placeholder') : '';
  var TAXI_PH = '例）12月3日（水）10時に自宅（宇都宮市○○町）へお迎え → ○○病院。往復、院内の付き添いあり。車いすを使います。';
  function updateHelp() {
    var v = typeSel ? typeSel.value : '';
    document.querySelectorAll('[data-help-for]').forEach(function (p) {
      if (p.getAttribute('data-help-for') === v) p.removeAttribute('hidden'); else p.setAttribute('hidden', '');
    });
    if (msgEl) msgEl.setAttribute('placeholder', v.indexOf('介護タクシー') === 0 ? TAXI_PH : DEFAULT_PH);
  }
  if (typeSel) typeSel.addEventListener('change', updateHelp);
  updateHelp();

  // ページ内リンクから種別を指定して飛んでくる場合（data-contact-type="..."）
  document.querySelectorAll('[data-contact-type]').forEach(function (a) {
    a.addEventListener('click', function () {
      var v = a.getAttribute('data-contact-type');
      if (typeSel && v) { typeSel.value = v; updateHelp(); }
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = document.getElementById('cf-submit');
    var errEl = document.getElementById('cf-error');
    var name = document.getElementById('cf-name').value.trim();
    var email = document.getElementById('cf-email').value.trim();
    var tel = document.getElementById('cf-tel').value.trim();
    var type = typeSel ? typeSel.value : '';
    var msg = document.getElementById('cf-message').value.trim();

    errEl.classList.add('hidden');

    if (!name || !email || !msg) {
      errEl.textContent = '必須項目（お名前・メールアドレス・お問い合わせ内容）をご記入ください。';
      errEl.classList.remove('hidden');
      return;
    }

    btn.disabled = true;
    btn.innerHTML = '<span class="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full" style="animation:spin 0.7s linear infinite;vertical-align:middle;margin-right:8px"></span>送信中...';

    function fail(message) {
      errEl.textContent = message;
      errEl.classList.remove('hidden');
      btn.disabled = false;
      btn.innerHTML = SEND_ICON;
    }

    fetch('/soraai-preview/api.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sendContact', name: name, email: email, tel: tel, type: type, message: msg })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.success) {
          document.getElementById('contact-form-wrap').classList.add('hide');
          document.getElementById('contact-success').classList.add('show');
        } else {
          fail(data.error || '送信に失敗しました。お電話でお問い合わせください。');
        }
      })
      .catch(function () { fail('通信エラーが発生しました。お電話でお問い合わせください。'); });
  });
})();
