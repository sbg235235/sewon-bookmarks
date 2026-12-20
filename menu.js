// 세원 북마크 메뉴: 즐겨찾기 하나로 기능을 버튼으로 실행
(function () {
  var REPO = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/';
  // 메뉴 버튼 하나 = 한 페이지. 페이지 안 위쪽 탭 버튼으로 같은 묶음 기능을 오감
  // [메뉴 이름, 메뉴 설명, [[탭 이름, 파일], ...]]
  var PAGES = [
    ['고객', '도우미 · 바로 조회 · 사후 문자', [
      ['세원 도우미', 'helper.js'],
      ['고객 바로 조회', 'customer.js'],
      ['사후 문자', 'sms.js']
    ]],
    ['품번', '품번 조회 · 품번 이력 · 가격 퀴즈', [
      ['품번 조회', 'product.js'],
      ['품번 이력', 'style-history.js'],
      ['가격 퀴즈', 'price-quiz.js']
    ]],
    ['재고', '우리 매장 · 전 매장', [
      ['우리 매장 재고', 'stock-gallery.js'],
      ['전 매장 재고', 'all-stock.js']
    ]],
    ['리포트', '주간 · 전년 · 판매 내역 · 신규/기존', [
      ['주간 리포트', 'weekly.js'],
      ['전년 동요일 비교', 'yoy.js'],
      ['판매 내역 복사', 'sales-list.js'],
      ['신규/기존 구분', 'new-existing.js']
    ]]
  ];
  var ID = 'sewon_menu';

  // 화면에서 가장 큰 본문 프레임 찾기 (메뉴를 띄울 곳)
  function frames(w, a) {
    a = a || [];
    try { a.push(w); } catch (e) {}
    try { for (var i = 0; i < w.frames.length; i++) frames(w.frames[i], a); } catch (e) {}
    return a;
  }
  var all = frames(window.top);

  // 이미 메뉴가 떠 있으면 닫기 (즐겨찾기를 다시 누르면 토글)
  var open = false;
  all.forEach(function (w) {
    try { var o = w.document.getElementById(ID); if (o) { o.remove(); open = true; } } catch (e) {}
  });
  if (open) return;

  var host = null, best = -1;
  all.forEach(function (w) {
    try {
      var d = w.document;
      if (!d.body || d.body.tagName !== 'BODY') return;
      var size = (w.innerWidth || 0) * (w.innerHeight || 0);
      if (w.frameElement && w.frameElement.tagName === 'IFRAME') size /= 100;
      if (/^mainframe$/i.test(w.name)) size *= 100;
      if (size > best) { best = size; host = w; }
    } catch (e) {}
  });
  host = host || window;
  var D = host.document;

  var P = D.createElement('div');
  P.id = ID;
  P.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#fff;' +
    'border:2px solid #6b3d8f;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.3);padding:10px 12px;' +
    'font:13px "Malgun Gothic",sans-serif;color:#222;width:400px';
  var h = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
    '<b style="font-size:14px;color:#6b3d8f">세원 메뉴</b>' +
    '<span data-x="1" style="cursor:pointer;font-size:16px;padding:0 4px">✕</span></div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
  PAGES.forEach(function (pg, i) {
    h += '<button data-i="' + i + '" style="text-align:left;padding:8px 10px;border:1px solid #6b3d8f;background:#f5effa;' +
      'border-radius:6px;cursor:pointer;font:13px \'Malgun Gothic\',sans-serif">' +
      '<b style="color:#6b3d8f;font-size:14px">' + pg[0] + '</b><br><span style="color:#888;font-size:11px">' + pg[1] + '</span></button>';
  });
  h += '</div><div data-m="1" style="color:#888;font-size:11px;margin-top:6px"></div>';
  P.innerHTML = h;
  D.body.appendChild(P);
  var msg = P.querySelector('[data-m]');

  var TAB = 'sewon_tabs';
  var cur = null; // 지금 떠 있는 기능 {els: 새로 생긴 요소들, panel}

  function liveFrames() { return frames(window.top).filter(function (w) { try { return !!w.document.body; } catch (e) { return false; } }); }
  function visible(el) {
    try {
      var r = el.getBoundingClientRect();
      return r.width > 150 && r.height > 60 && r.right > 0 && r.left < (el.ownerDocument.defaultView.innerWidth || 9999);
    } catch (e) { return false; }
  }
  // 기능 패널 위쪽에 같은 페이지 탭 버튼 붙이기
  function tabBar(doc, pg, idx) {
    var bar = doc.createElement('div');
    bar.className = TAB;
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:0 0 7px;margin:0 0 7px;border-bottom:2px solid #e6dcef;' +
      'font:12px "Malgun Gothic",sans-serif;position:relative;z-index:1';
    var hh = '<b style="color:#6b3d8f;margin-right:4px">' + pg[0] + '</b>';
    pg[2].forEach(function (t, j) {
      var on = j === idx;
      hh += '<button data-tab="' + j + '" style="padding:4px 11px;border-radius:14px;cursor:' + (on ? 'default' : 'pointer') + ';' +
        'border:1px solid #6b3d8f;font:bold 12px \'Malgun Gothic\',sans-serif;' +
        (on ? 'background:#6b3d8f;color:#fff' : 'background:#fff;color:#6b3d8f') + '">' + t[0] + '</button>';
    });
    hh += '<button data-menu="1" title="세원 메뉴" style="margin-left:auto;padding:4px 9px;border-radius:14px;cursor:pointer;border:1px solid #bbb;background:#fff;color:#666;font:12px \'Malgun Gothic\',sans-serif">메뉴</button>';
    bar.innerHTML = hh;
    bar.onclick = function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (!b) return;
      e.stopPropagation();
      if (b.hasAttribute('data-menu')) { closeCur(); reopenMenu(); return; }
      var j = +b.getAttribute('data-tab');
      if (j !== idx) launch(pg, j);
    };
    return bar;
  }
  function closeCur() {
    if (!cur) return;
    cur.stop();
    cur.els.forEach(function (el) { try { el.remove(); } catch (e) {} });
    cur = null;
  }
  function reopenMenu() {
    fetch(REPO + 'menu.js?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.text(); }).then(function (c) { (0, eval)(c); });
  }
  function launch(pg, idx) {
    var t = pg[2][idx];
    closeCur();
    var state = { els: [], panel: null, timers: [], obs: [] };
    state.stop = function () {
      state.obs.forEach(function (o) { o.disconnect(); });
      state.timers.forEach(clearInterval);
      state.obs = []; state.timers = [];
    };
    cur = state;
    // 이미 떠 있는 기능 패널은 먼저 닫기 (기능 코드가 '이미 있으면 닫기'로 동작하는 경우 대비)
    var KNOWN = ['__cust', '__rtauto', 'yn-quick', '__smsPanel', '__smsQR', '__pbx', 'sewon_stock_gallery', 'sewon_all_stock', 'sewon_price_quiz',
      'yn_yoy_panel', 'yn_weekly', 'yn_salelist', 'nvx_panel'];
    liveFrames().forEach(function (w) {
      KNOWN.forEach(function (id) { try { var o = w.document.getElementById(id); if (o) o.remove(); } catch (e) {} });
    });
    // 새로 생기는 요소를 지켜봤다가, 가장 큰 화면 요소를 그 기능의 패널로 봄
    liveFrames().forEach(function (w) {
      var o = new w.MutationObserver(function (ms) {
        ms.forEach(function (m) {
          Array.prototype.forEach.call(m.addedNodes, function (n) {
            if (n.nodeType === 1 && n.className !== TAB && state.els.indexOf(n) < 0) state.els.push(n);
          });
        });
      });
      o.observe(w.document.body, { childList: true });
      state.obs.push(o);
    });
    var started = Date.now();
    // 기능이 처음 만드는 요소만 기억 (20초 뒤엔 그만 지켜봄)
    setTimeout(function () { state.obs.forEach(function (o) { o.disconnect(); }); state.obs = []; }, 20000);
    var tick = setInterval(function () {
      if (cur !== state) return;
      var best = null, area = 0;
      state.els.forEach(function (el) {
        if (!el.isConnected || !visible(el)) return;
        var r = el.getBoundingClientRect(), a = r.width * r.height;
        if (a > area) { area = a; best = el; }
      });
      if (best && best !== state.panel) state.panel = best;
      var p = state.panel;
      if (p && p.isConnected) {
        var first = p.firstElementChild;
        if (!(first && first.className === TAB)) {
          var old = p.querySelector(':scope > .' + TAB); if (old) old.remove();
          p.insertBefore(tabBar(p.ownerDocument, pg, idx), p.firstChild);
        }
      } else if (p && !p.isConnected) {
        // 패널을 ✕로 닫으면 끝
        state.stop(); if (cur === state) cur = null; return;
      }
      if (Date.now() - started > 15000 && !p) { state.stop(); }
    }, 300);
    state.timers.push(tick);
    return fetch(REPO + t[1] + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (code) { (0, eval)(code); })
      .catch(function (err) { state.stop(); alert(t[0] + ' 불러오기 실패: ' + err.message); });
  }

  P.onclick = function (e) {
    var t = e.target;
    if (t.closest && t.closest('[data-x]')) { P.remove(); return; }
    var b = t.closest && t.closest('[data-i]');
    if (!b) return;
    var pg = PAGES[+b.getAttribute('data-i')];
    P.remove();
    launch(pg, 0);
  };
})();
