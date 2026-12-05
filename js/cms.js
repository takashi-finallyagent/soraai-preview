/* ============================================
   sora.ai — CMS Hydration
   data.json（管理画面で編集）の内容を各ページへ反映する。
   旧 index.html 内のインラインスクリプトを切り出したもの。
   対象要素が無いページでは何もしない。
   ============================================ */
(function () {
  'use strict';

  if (!document.querySelector('[data-cms]')) return;

  function escH(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function makeListRow(label, value, isLast) {
    return '<div class="flex' + (isLast ? '' : ' border-b border-navy/5') + ' pb-3">' +
      '<dt class="font-mincho text-sm text-navy w-24 shrink-0">' + escH(label) + '</dt>' +
      '<dd class="font-sans-jp text-sm text-navy/65">' + escH(value).replace(/\n/g, '<br>') + '</dd>' +
      '</div>';
  }

  fetch('/soraai-preview/data.json?v=' + Date.now())
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d) return;

      // ── Services ──
      if (Array.isArray(d.services)) {
        d.services.forEach(function (svc, i) {
          var n = i + 1;
          var t = document.querySelector('[data-cms="sv-title-' + n + '"]');
          var p = document.querySelector('[data-cms="sv-desc-' + n + '"]');
          if (t && svc.title) t.textContent = svc.title;
          if (p && svc.desc) p.textContent = svc.desc;
        });
      }

      // ── Recruitment ──
      var r = d.recruitment;
      if (r) {
        var rcHead = document.querySelector('[data-cms="rc-headline"]');
        if (rcHead && r.headline) rcHead.innerHTML = escH(r.headline).replace(/\n/g, '<br>');

        var rcBody = document.querySelector('[data-cms="rc-body"]');
        if (rcBody && r.body) rcBody.innerHTML = escH(r.body).replace(/\n/g, '<br>');

        var posListEl = document.querySelector('[data-cms="rc-position-list"]');
        if (posListEl && r.positionItems) {
          var visPos = r.positionItems.filter(function (it) { return it.visible !== false; });
          posListEl.innerHTML = visPos.map(function (it, i) { return makeListRow(it.label, it.value, i === visPos.length - 1); }).join('');
        }

        var compListEl = document.querySelector('[data-cms="rc-compensation-list"]');
        if (compListEl && r.compensationItems) {
          var visComp = r.compensationItems.filter(function (it) { return it.visible !== false; });
          compListEl.innerHTML = visComp.map(function (it, i) { return makeListRow(it.label, it.value, i === visComp.length - 1); }).join('');
        }

        var benefitsEl = document.querySelector('[data-cms="rc-benefits"]');
        if (benefitsEl) {
          if (r.benefitItems) {
            var visBen = r.benefitItems.filter(function (it) { return it.visible !== false; });
            benefitsEl.innerHTML = visBen.map(function (it) {
              return '<li class="flex items-start gap-2"><span class="text-sage-dark mt-0.5">&#9679;</span>' + escH(it.text) + '</li>';
            }).join('');
          } else if (r.benefits) {
            benefitsEl.innerHTML = r.benefits.split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
              return '<li class="flex items-start gap-2"><span class="text-sage-dark mt-0.5">&#9679;</span>' + escH(l.trim()) + '</li>';
            }).join('');
          }
        }

        var voiceEl = document.querySelector('[data-cms="rc-voice"]');
        if (voiceEl && r.staffvoice) voiceEl.textContent = r.staffvoice;
      }

      // ── News（お知らせ：管理画面の「お知らせ」で更新） ──
      var newsEl = document.querySelector('[data-cms="news-list"]');
      if (newsEl && Array.isArray(d.news)) {
        var CAT = {
          nursing: ['訪問看護', 'news-cat--n'],
          taxi:    ['介護タクシー', 'news-cat--t'],
          company: ['お知らせ', 'news-cat--c']
        };
        var max = parseInt(newsEl.getAttribute('data-max') || '5', 10);
        var items = d.news
          .filter(function (n) { return n && n.visible !== false && n.title; })
          .sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); })
          .slice(0, max);
        newsEl.innerHTML = items.length ? items.map(function (n) {
          var cat = CAT[n.category] || CAT.company;
          var date = String(n.date || '').replace(/-/g, '.');
          var inner = '<span class="news-date">' + escH(date) + '</span>' +
            '<span class="news-cat ' + cat[1] + '">' + cat[0] + '</span>' +
            '<span class="news-title">' + escH(n.title) + '</span>';
          // リンクは http(s) と サイト内（/ 始まり）だけ許可
          var url = String(n.url || '').trim();
          if (/^(https?:\/\/|\/(?!\/))/.test(url)) {
            var ext = /^https?:\/\//.test(url) && url.indexOf(location.origin) !== 0;
            return '<li><a href="' + escH(url).replace(/"/soraai-preview/g, '&quot;') + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + inner + '</a></li>';
          }
          return '<li><div class="news-row">' + inner + '</div></li>';
        }).join('') : '<li><div class="news-row"><span class="news-title">現在、お知らせはありません。</span></div></li>';
      }

      // ── Company ──
      var c = d.company;
      if (c) {
        var textPairs = {
          'co-name': c.name,
          'co-station': c.station,
          'co-rep': c.rep,
          'co-fax': c.fax,
          'co-hours': c.hours,
          'co-founded': c.founded
        };
        Object.keys(textPairs).forEach(function (key) {
          document.querySelectorAll('[data-cms="' + key + '"]').forEach(function (el) {
            if (textPairs[key]) el.textContent = textPairs[key];
          });
        });

        document.querySelectorAll('[data-cms="co-address"]').forEach(function (addrEl) {
          var zip = c.zip || '';
          var addr = c.address || '';
          if (zip || addr) addrEl.innerHTML = escH(zip) + (zip && addr ? '<br>' : '') + escH(addr);
        });

        document.querySelectorAll('[data-cms="co-tel"]').forEach(function (telEl) {
          var a = telEl.querySelector('a');
          if (a && c.tel) { a.href = 'tel:' + c.tel.replace(/-/g, ''); a.textContent = c.tel; }
        });

        document.querySelectorAll('[data-cms="co-email"]').forEach(function (emailEl) {
          var a = emailEl.querySelector('a');
          if (a && c.email) { a.href = 'mailto:' + c.email; a.textContent = c.email; }
        });
      }
    })
    .catch(function () { /* data.json が無い場合は HTML の既定表示のまま */ });
})();
