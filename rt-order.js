// RT 요청 순서 (우리 매장 재고·전 매장 재고 상세창에서 불러 씀)
// 품번 조회(product.js)·폰 재고조회(phone-stock.js)에도 같은 코드가 들어 있음 — 규칙 바꿀 때 같이 고칠 것
(function () {
  // ===== RT 요청 순서 (백화점 2025.01 기준 · 온라인 FY27 기준) =====
  // 백화점: 위(1)일수록 상위 매장. (신세계 강남·현대 목동·롯데 대구는 철수해서 뺌) 재고 같으면 하위 매장(숫자 큰 쪽)부터 요청
  var RT_DEPT = [
    { nm: '현대 판교', lv: 1, top3: 1, code: '561', re: /판교/ },
    { nm: '롯데 본점', lv: 1, top3: 1, code: '552', re: function (s) { return /본점/.test(s) && !/부산/.test(s); } },
    { nm: '스타필드 하남', lv: 2, code: '567', re: /하남/ },
    { nm: '롯데 월드타워', lv: 3, code: '554', re: /월드|타워|잠실/ },
    { nm: '롯데 수원', lv: 4, code: '573', re: /수원/ },
    { nm: '롯데 부산', lv: 5, code: '551', re: /부산/ },
    { nm: '신세계 대전', lv: 6, code: '569', re: /대전/ }
  ];
  // 온라인(M.COM) 순서
  var RT_ONL = ['554', '551', '569', '573', '567', '552', '561'];
  function __rtStore(r) {
    var s = String(r.store || '').replace(/\s+/g, ''), c = String(r.storeCode || '');
    var hit = RT_DEPT.filter(function (d) { return d.code && d.code === c; })[0];
    if (hit) return hit;
    return RT_DEPT.filter(function (d) { return !d.code && (typeof d.re === 'function' ? d.re(s) : d.re.test(s)); })[0] || null;
  }
  function __rtEsc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function __rtOrder(rows, me, mail) { // mail: 요청 메일 단추 넣기 (rt-mail.js가 동작을 붙임)
    var bySize = {};
    rows.forEach(function (r) { var k = r.size || ''; (bySize[k] = bySize[k] || []).push(r); });
    var sizes = Object.keys(bySize), multi = sizes.length > 1;
    var td = 'padding:2px 5px;border-bottom:1px solid #eee';
    var dept = '', onl = '', top = null;
    sizes.forEach(function (sz) {
      var list = bySize[sz];
      var head = multi ? '<div style="font-weight:bold;margin:6px 0 2px">사이즈 ' + __rtEsc(sz || '-') + '</div>' : '';
      // 백화점
      var ok = [], no = [];
      list.forEach(function (r) {
        if (r.storeCode === me || !(r.real > 0)) return;
        var d = __rtStore(r); if (!d) return;
        var x = { r: r, d: d };
        if (d.top3 && r.real < 3) no.push(x); else ok.push(x);
      });
      ok.sort(function (a, b) { return b.r.real - a.r.real || b.d.lv - a.d.lv; });
      if (!top) top = ok.slice(0, 2).map(function (x, i) { return (i + 1) + '순위 <b>' + __rtEsc(x.d.nm) + '(' + __rtEsc(x.r.storeCode) + ') ' + x.r.real + '개</b>'; });
      var h = '';
      ok.forEach(function (x, i) {
        var tag = x.r.real >= 3 ? '<span style="color:#1a7f37">3개 이상</span>' : '';
        if (x.d.top3) tag = '<span style="color:#b36b00">Top3 · 2개는 남기기</span>';
        h += '<tr' + (i === 0 ? ' style="background:#e9f7ec;font-weight:bold"' : '') + '><td style="' + td + ';width:18px">' + (i + 1) + '</td><td style="' + td + ';text-align:left">' + __rtEsc(x.r.store) + ' <b>' + __rtEsc(x.r.storeCode) + '</b></td><td style="' + td + ';white-space:nowrap">' + x.r.real + '개</td><td style="' + td + ';text-align:left;font-size:11px">' + tag + '</td>' + (mail ? '<td style="' + td + ';text-align:right;width:52px"><button class="ml" data-rtm="' + __rtEsc(x.r.storeCode) + '" data-rtn="' + __rtEsc(x.r.store) + '" data-rts="' + __rtEsc(x.r.size) + '">✉ 메일</button></td>' : '') + '</tr>';
      });
      no.forEach(function (x) {
        h += '<tr style="color:#aaa"><td style="' + td + '">–</td><td style="' + td + ';text-align:left">' + __rtEsc(x.r.store) + ' <b>' + __rtEsc(x.r.storeCode) + '</b></td><td style="' + td + ';white-space:nowrap">' + x.r.real + '개</td><td style="' + td + ';text-align:left;font-size:11px">' + (mail ? '<span style="white-space:nowrap">Top3 2개 유지</span></td><td style="' + td + ';text-align:right;width:52px"><button class="ml" data-rtx="1" title="Top3라 원래 요청 X · 고객이 새상품을 원할 때만" data-rtm="' + __rtEsc(x.r.storeCode) + '" data-rtn="' + __rtEsc(x.r.store) + '" data-rts="' + __rtEsc(x.r.size) + '">✉ 예외</button></td></tr>' : 'Top3 최소 2pcs 유지 · 요청 X</td></tr>');
      });
      dept += head + (h ? '<table style="width:100%;border-collapse:collapse;margin:0">' + h + '</table>' : '<div style="color:#888">요청할 수 있는 백화점 매장이 없어요.</div>');
      // 온라인
      var on = list.filter(function (r) { return RT_ONL.indexOf(r.storeCode) >= 0 && r.real > 0; });
      on.sort(function (a, b) { return b.real - a.real || RT_ONL.indexOf(a.storeCode) - RT_ONL.indexOf(b.storeCode); });
      var g = '';
      on.forEach(function (r, i) {
        g += '<tr' + (i === 0 ? ' style="background:#e8f0fb;font-weight:bold"' : '') + '><td style="' + td + ';width:18px">' + (i + 1) + '</td><td style="' + td + ';text-align:left">' + __rtEsc(r.store) + ' <b>' + __rtEsc(r.storeCode) + '</b>' + (r.storeCode === me ? ' <span style="color:#6b3d8f">(우리)</span>' : '') + '</td><td style="' + td + ';white-space:nowrap">' + r.real + '개</td><td style="' + td + ';font-size:11px;color:#888">M.COM ' + (RT_ONL.indexOf(r.storeCode) + 1) + '위</td></tr>';
      });
      onl += head + (g ? '<table style="width:100%;border-collapse:collapse;margin:0">' + g + '</table>' : '<div style="color:#888">재고 있는 온라인 대상 매장이 없어요.</div>');
    });
    var sm = 'color:#666;font-size:11px;line-height:1.55;margin:4px 0 2px';
    var line = top && top.length ? top.join(' · ') : '<span style="color:#888">요청할 매장 없음</span>';
    if (multi) line = '사이즈별로 보기';
    return '<details style="margin:6px 0;border:1px solid #d9cce6;border-radius:6px;padding:3px 8px;font-size:12px;background:#fbf9fd">' +
      '<summary style="cursor:pointer;padding:2px 0;color:#444"><b style="color:#6b3d8f">RT</b> ' + line + '</summary>' + (mail && dept.indexOf('data-rtm') >= 0 ? '<div class="how"><span>출고 방법</span><button data-how="행낭" class="on">행낭</button><button data-how="택배">택배</button></div>' : '') + dept +
      '<details style="' + sm + '"><summary style="cursor:pointer">백화점 규칙</summary>' +
      '· 재고 많은 매장부터 (3개 이상 있으면 그 매장)<br>· 재고 같으면 하위 매장부터: 대전 → 부산 → 수원 → 월드타워 → 하남 → 판교·본점<br>' +
      '· 현대판교·롯데본점(Top3)은 SKU당 2pcs 유지<br>· 메일 제목 맨 앞에 <b>[매장RT]</b><br>· 고객 상태 비교로는 요청 불가 · 홀딩 중이어도 다른 매장 판매면 이동<br>' +
      '· 불량은 수선 먼저, 수선 불가는 MD 레포트 · 사소한 스크래치·DP 상품은 상태 공유 후 합의<br>· MD 지시가 있으면 MD 지시 우선</details>' +
      '<details style="margin:4px 0 2px"><summary style="cursor:pointer;color:#2e5e8f;font-weight:bold">💻 온라인 요청 순서</summary>' + onl +
      '<div style="' + sm + '">· 재고 많은 매장부터 · 같으면 M.COM 순(월드타워 → 부산 → 대전 → 수원 → 하남 → 본점 → 판교)<br>· Retail 공유메일 기준 <b>행사 진행 매장은 빼고</b> 다음 순서로<br>· 재고 이동·전산 처리는 <b>오후 3시까지</b> · 오배송은 최종 출고 매장이 고객 연락·전산 처리</div></details></details>';
  }

  window.sewonRtOrder = __rtOrder;
})();
