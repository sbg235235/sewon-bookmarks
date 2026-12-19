// 세원 북마크 메뉴: 즐겨찾기 하나로 기능을 버튼으로 실행
(function () {
  // 폰(아이폰·안드로이드)인지
  var PHONE = /iPhone|iPod|Android.*Mobile/i.test(navigator.userAgent) || (window.screen && Math.min(screen.width, screen.height) < 500);
  // 세원이 아닌 페이지에서 누르면 세원으로 이동
  if (!/ubipos\.com$/i.test(location.hostname)) {
    location.href = 'http://www.ubipos.com/mulberry/';
    alert('세원으로 이동했어요. 로그인한 뒤 세원 메뉴를 한 번 더 눌러 주세요.');
    return;
  }
  var REPO = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/';
  // 폰에서는 PC 메뉴 대신 폰 전용 화면(재고조회·사진 스캔)을 바로 연다
  if (PHONE) {
    fetch(REPO + 'phone-stock.js?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (code) { (0, eval)(code); })
      .catch(function (err) { alert('폰 재고조회 불러오기 실패: ' + err.message); });
    return;
  }
  var ITEMS = [
    ['세원 도우미', 'helper.js', '고객 조회·등록 · R/T 반출'],
    ['사후 문자', 'sms.js', '6일 · 3개월 · 6개월'],
    ['품번 조회', 'product.js', '재고 · 제품 사진'],
    ['우리 매장 재고', 'stock-gallery.js', '전체 재고 · 사진으로'],
    ['전 매장 재고', 'all-stock.js', '매장별 재고 · 사진으로'],
    ['고객 바로 조회', 'customer.js', '이름·번호 일부로'],
    ['신규/기존 구분', 'new-existing.js', '기간별 판매고객'],
    ['품번 이력', 'style-history.js', '입출고 · 가격 · R/T'],
    ['전년 동요일 비교', 'yoy.js', '판매구분별 매출']
  ];
  if (PHONE) ITEMS.unshift(['폰 재고조회', 'phone-stock.js', '폰 화면용 · 바코드 스캔']);
  var ID = 'sewon_menu';
  var PW = 400; // 폰에서 패널을 이 너비로 맞춘 뒤 화면 너비만큼 확대

  // 폰: 패널을 화면 너비에 맞게 확대해서 왼쪽 위에 붙이기
  function fit(el) {
    try {
      var w = el.ownerDocument.defaultView;
      var vis = window.top.visualViewport ? window.top.visualViewport.width : window.top.innerWidth;
      var avail = Math.min(w.innerWidth || vis, vis) - 8;
      var z = Math.max(1, avail / PW);
      var s = el.style;
      s.setProperty('left', '4px', 'important');
      s.setProperty('top', '4px', 'important');
      s.setProperty('right', 'auto', 'important');
      s.setProperty('bottom', 'auto', 'important');
      s.setProperty('transform', 'none', 'important');
      s.setProperty('width', PW + 'px', 'important');
      s.setProperty('max-width', 'none', 'important');
      s.setProperty('max-height', Math.floor((w.innerHeight - 8) / z) + 'px', 'important');
      s.setProperty('overflow', 'auto', 'important');
      s.setProperty('box-sizing', 'border-box', 'important');
      s.zoom = z;
      el.setAttribute('data-yfit', '1');
    } catch (e) {}
  }
  // 폰: 기능을 실행한 뒤 새로 뜬 패널을 찾아 화면에 맞추기 (15초 동안)
  function watchPanels() {
    var n = 0;
    var t = setInterval(function () {
      if (++n > 50) { clearInterval(t); return; }
      frames(window.top).forEach(function (w) {
        try {
          var kids = w.document.body ? w.document.body.children : [];
          for (var i = 0; i < kids.length; i++) {
            var el = kids[i];
            if (el.tagName === 'IFRAME' || el.tagName === 'SCRIPT' || el.getAttribute('data-yfit')) continue;
            var cs = w.getComputedStyle(el);
            if (cs.position !== 'fixed' || cs.display === 'none') continue;
            if ((parseInt(cs.zIndex, 10) || 0) < 9999) continue;
            var r = el.getBoundingClientRect();
            if (r.right < 0 || r.width < 150) continue;
            fit(el);
          }
        } catch (e) {}
      });
    }, 300);
  }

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
    'font:13px "Malgun Gothic",sans-serif;color:#222;width:460px';
  var h = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
    '<b style="font-size:14px;color:#6b3d8f">세원 메뉴</b>' +
    '<span data-x="1" style="cursor:pointer;font-size:16px;padding:0 4px">✕</span></div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
  ITEMS.forEach(function (it, i) {
    h += '<button data-i="' + i + '" style="text-align:left;padding:7px 9px;border:1px solid #6b3d8f;background:#f5effa;' +
      'border-radius:6px;cursor:pointer;font:13px \'Malgun Gothic\',sans-serif">' +
      '<b style="color:#6b3d8f">' + it[0] + '</b><br><span style="color:#888;font-size:11px">' + it[2] + '</span></button>';
  });
  h += '</div><div data-m="1" style="color:#888;font-size:11px;margin-top:6px"></div>';
  P.innerHTML = h;
  if (PHONE) {
    P.querySelector('div[style*="grid"]').style.gridTemplateColumns = '1fr';
    [].forEach.call(P.querySelectorAll('button'), function (b) { b.style.padding = '10px 12px'; b.style.fontSize = '15px'; });
  }
  D.body.appendChild(P);
  if (PHONE) fit(P);
  var msg = P.querySelector('[data-m]');

  P.onclick = function (e) {
    var t = e.target;
    if (t.closest && t.closest('[data-x]')) { P.remove(); return; }
    var b = t.closest && t.closest('[data-i]');
    if (!b) return;
    var it = ITEMS[+b.getAttribute('data-i')];
    msg.textContent = it[0] + ' 불러오는 중…';
    fetch(REPO + it[1] + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (code) { P.remove(); (0, eval)(code); if (PHONE && it[1] !== 'phone-stock.js') watchPanels(); })
      .catch(function (err) { msg.textContent = it[0] + ' 불러오기 실패: ' + err.message; });
  };
})();
