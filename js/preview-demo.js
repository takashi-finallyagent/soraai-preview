/* 確認用サイト（GitHub Pages）だけで使う「お知らせ投稿」のお試し版。本番には入れない。
   /api.php と /data.json への通信を横取りし、投稿を見ている端末の中（localStorage）だけに保存する。 */
(function () {
  'use strict';
  var KEY = 'soraai_demo_news', BASE = '/soraai-preview';
  var SEED = [
    { id: 's1', date: '2026-12-01', category: 'taxi', title: '介護タクシー「そらあいケアタクシー」を開始しました', url: BASE + '/kaigo-taxi/', visible: true },
    { id: 's2', date: '2026-12-01', category: 'company', title: 'ホームページをリニューアルしました', url: '', visible: true },
    { id: 's3', date: '2026-09-01', category: 'nursing', title: '事業所を宇都宮市錦3丁目に移転しました', url: '', visible: true }
  ];
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || SEED; } catch (e) { return SEED; } }
  function reply(obj, status) { return Promise.resolve(new Response(JSON.stringify(obj), { status: status || 200 })); }
  function handle(b) {
    var news = read().slice(), i = news.findIndex(function (n) { return n.id === b.id; });
    if (b.action === 'newsSave') {
      var lines = b.text.trim().split('\n'), old = i < 0 ? { id: 'd' + Date.now(), visible: true } : news[i];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date)) return reply({ error: '日付を確認してください' }, 400);
      if (b.url && !/^(https?:\/\/|\/(?!\/))\S+$/.test(b.url)) return reply({ error: 'リンクは https:// から入力してください' }, 400);
      var item = Object.assign({}, old, { date: b.date, category: b.category, title: lines[0].trim(), body: lines.slice(1).join('\n').trim(), url: b.url, image: b.image || (b.removeImage ? '' : old.image || '') });
      if (i < 0) news.unshift(item); else news[i] = item;
    } else if (b.action === 'newsVisible') news[i] = Object.assign({}, news[i], { visible: b.visible });
    else if (b.action === 'newsDelete') news.splice(i, 1);
    else if (b.action === 'postLogout') { localStorage.removeItem(KEY); setTimeout(function () { location.reload(); }, 50); return reply({ success: true }); }
    try { if (b.action !== 'newsList') localStorage.setItem(KEY, JSON.stringify(news)); }
    catch (e) { return reply({ error: 'お試し版で保存できる写真の量を超えました。写真つきの投稿を削除してください。' }, 400); }
    return reply({ success: true, email: 'お試し版（ログイン不要）', news: news });
  }
  var realFetch = window.fetch;
  window.fetch = function (url, opt) {
    var path = String(url).split('?')[0];
    if (/\/data\.json$/.test(path)) return reply({ news: read() });
    if (/\/api\.php$/.test(path)) {
      var b = JSON.parse((opt && opt.body) || '{}');
      return /^(news|postLogout)/.test(b.action) ? handle(b) : reply({ error: '確認用のページのため送信されません' }, 400);
    }
    return realFetch.apply(this, arguments);
  };
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('composer')) return;
    document.getElementById('logout').textContent = 'お試しの投稿をすべて消す';
    var p = document.createElement('p');
    p.textContent = 'お試し版です。投稿はこの端末の中だけに保存され、ほかの人には見えません。';
    p.style.cssText = 'background:#FFF4CC;color:#5A4500;font-size:14px;padding:10px 16px;text-align:center';
    document.querySelector('header').after(p);
  });
})();
