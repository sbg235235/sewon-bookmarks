// 세원 북마크 메뉴: 즐겨찾기 하나로 기능을 버튼으로 실행
(function () {
  var REPO = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/';
  // 비슷한 기능끼리 묶음: [묶음 이름, [[버튼 이름, 파일, 설명(마우스 올리면 보임)], ...]]
  var GROUPS = [
    ['고객', [
      ['세원 도우미', 'helper.js', '고객 조회·등록 · R/T 반출'],
      ['고객 바로 조회', 'customer.js', '이름·번호 일부로'],
      ['사후 문자', 'sms.js', '6일 · 3개월 · 6개월']
    ]],
    ['품번·재고', [
      ['품번 조회', 'product.js', '재고 · 제품 사진'],
      ['품번 이력', 'style-history.js', '입출고 · 가격 · R/T'],
      ['우리 매장', 'stock-gallery.js', '우리 매장 재고 사진 · 누르면 타매장 재고'],
      ['전 매장', 'all-stock.js', '전 매장 재고 · 매장별 · 사진으로']
    ]],
    ['매출·리포트', [
      ['전년 비교', 'yoy.js', '전년 동요일 · 판매구분별 매출'],
      ['주간 리포트', 'weekly.js', '요일별·인원별 매출 · 티켓 수 복사'],
      ['판매 내역', 'sales-list.js', '영수증별 상품·신규/기존 복사 · 노트용'],
      ['신규/기존', 'new-existing.js', '기간별 판매고객 신규/기존 구분']
    ]]
  ];
  var ITEMS = [];
  GROUPS.forEach(function (g) { g[1].forEach(function (it) { ITEMS.push(it); }); });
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
    'font:13px "Malgun Gothic",sans-serif;color:#222;width:430px';
  var h = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
    '<b style="font-size:14px;color:#6b3d8f">세원 메뉴</b>' +
    '<span data-x="1" style="cursor:pointer;font-size:16px;padding:0 4px">✕</span></div><div>';
  var n = 0;
  GROUPS.forEach(function (g) {
    h += '<div style="display:flex;align-items:center;gap:6px;padding:6px 0;border-top:1px solid #eee">' +
      '<span style="width:70px;flex:none;color:#6b3d8f;font-weight:bold;font-size:12px">' + g[0] + '</span>' +
      '<span style="display:flex;flex-wrap:wrap;gap:5px">';
    g[1].forEach(function (it) {
      h += '<button data-i="' + (n++) + '" title="' + it[2] + '" style="padding:5px 9px;border:1px solid #6b3d8f;background:#f5effa;' +
        'border-radius:14px;cursor:pointer;color:#6b3d8f;font:bold 12px \'Malgun Gothic\',sans-serif">' + it[0] + '</button>';
    });
    h += '</span></div>';
  });
  h += '</div><div data-m="1" style="color:#888;font-size:11px;margin-top:6px"></div>';
  P.innerHTML = h;
  D.body.appendChild(P);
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
      .then(function (code) { P.remove(); (0, eval)(code); })
      .catch(function (err) { msg.textContent = it[0] + ' 불러오기 실패: ' + err.message; });
  };
})();
