// 세원 북마크 메뉴: 즐겨찾기 하나로 기능을 버튼으로 실행
(function () {
  var REPO = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/';
  // 메뉴 버튼 하나 = 한 페이지. 페이지 안 위쪽 탭 버튼으로 같은 묶음 기능을 오감
  // [메뉴 이름, 메뉴 설명(메모용 · 화면에는 안 보임), [[탭 이름, 파일, 1이면 '더보기'에 접음 · 2면 더보기에도 없이 검색으로만 엶], ...]]
  var PAGES = [
    ['고객', '도우미 · 조회 · 사후·행사 문자', [
      ['세원 도우미', 'helper.js'],
      ['고객 조회', 'customer.js'],
      ['사후 문자', 'sms.js'],
      ['행사 문자', 'camp.js']
    ]],
    ['품번', '품번 조회 · 품번 이력 · 가격 퀴즈', [
      ['품번 조회', 'product.js'],
      ['품번 이력', 'style-history.js'],
      ['가격 퀴즈', 'price-quiz.js']
    ]],
    ['재고', '우리 매장 · 전 매장 · 재고 실사', [
      ['우리 매장 재고', 'stock-gallery.js'],
      ['전 매장 재고', 'all-stock.js'],
      ['입고 예정', 'incoming.js'],
      ['프로모션 미리보기', 'promo.js'],
      ['매장 이동', 'move.js', 2],
      ['바이백 정리', 'buyback.js', 2],
      ['이동내역', 'move-log.js', 2],
      ['택배 보내기', 'ship.js', 2],
      ['재고 실사', 'silsa.js', 2]
    ]],
    ['리포트', '주간 리포트 · 보고 글', [
      ['주간 리포트', 'weekly.js'],
      ['보고 글', 'weekly-note.js'],
      ['전년 동요일 비교', 'yoy.js', 1],
      ['판매순위', 'rank.js', 1],
      ['판매 내역 복사', 'sales-list.js', 1],
      ['신규/기존 구분', 'new-existing.js', 1],
      ['타겟 달성', 'target.js', 1],
      ['미팅', 'meeting.js', 1]
    ]]
  ];
  var ID = 'sewon_menu';

  // 화면에서 가장 큰 본문 프레임 찾기 (메뉴를 띄울 곳)
  // 최근 본 품번 5개: 품번 조회·품번 이력·재고 창이 같이 씀 (이 PC에만 저장). add를 주면 맨 앞에 넣고, 목록을 돌려줌
  window.sewonRecent = function (add) {
    var K = 'sewon_recent_code', L = []; try { L = JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) {}
    if (!Array.isArray(L)) L = [];
    if (add) { add = String(add).trim().toUpperCase(); L = [add].concat(L.filter(function (c) { return c !== add; })).slice(0, 5); try { localStorage.setItem(K, JSON.stringify(L)); } catch (e) {} }
    return L;
  };
  // 최근 연 기능 4개 (이 PC에만 저장): 첫 화면에서 바로 이동. add는 파일 이름
  function recentPages(add) {
    var K = 'sewon_recent_menu', L = [], ok = {}; PAGES.forEach(function (g) { g[2].forEach(function (f) { ok[f[1]] = f[0]; }); });
    try { L = JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) {}
    L = (Array.isArray(L) ? L : []).filter(function (f) { return ok.hasOwnProperty(f); });
    if (add) { L = [add].concat(L.filter(function (f) { return f !== add; })).slice(0, 4); try { localStorage.setItem(K, JSON.stringify(L)); } catch (e) {} }
    return L.map(function (f) { return [f, ok[f]]; });
  }
  // 쓴 날 기록(이 PC에만): { s 세기 시작한 날, d: { 파일: [쓴 날짜들] } }. 2주 동안 센 뒤부터, 최근 30일에 하루도 안 쓴 탭은 숨김(각 묶음 첫 탭은 항상 보임). 검색이나 '더보기'로 열면 다시 보임
  function used(add) {
    var K = 'sewon_use', u = {}, day = function (n) { var t = new Date(); t.setDate(t.getDate() - n); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }, now = day(0), old = day(30);
    try { u = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) {} if (!u.s || !u.d) u = { s: now, d: {} };
    if (add) { u.d[add] = (u.d[add] || []).filter(function (x) { return x >= old && x !== now; }).concat(now); try { localStorage.setItem(K, JSON.stringify(u)); } catch (e) {} }
    return function (f) { return u.s > day(14) || (u.d[f] || []).some(function (x) { return x >= old; }); };
  }
  function recentRow() {
    var L = recentPages(); if (!L.length) return '';
    return '<div style="display:flex;gap:4px;align-items:center;margin-bottom:6px"><span style="flex:none;color:#aaa;font-size:10px">최근</span>' + L.map(function (f) {
      return '<button data-r="' + f[0] + '" style="box-sizing:border-box;flex:0 1 84px;min-width:0;height:20px;padding:0 4px;border:1px solid #e6dcef;border-radius:10px;background:#fff;color:#888;font:10px \'Malgun Gothic\',sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer">' + f[1].replace(/ 미리보기| 동요일/, '') + '</button>';
    }).join('') + '</div>';
  }
  // 대충 친 품번(7941275110, 7941/275110, 앞 영문자 생략) → 실제 품번 목록
  window.sewonFindCode = async function (q) {
    q = String(q || '').toUpperCase().replace(/\s+/g, '');
    var find = async function (k) {
      var h = new TextDecoder('euc-kr').decode(await (await fetch('/mulberry/00_Common/Popup/Pop_Style_Reg.asp?txt_styleno=' + encodeURIComponent(k) + '&sdate=', { credentials: 'include' })).arrayBuffer()), o = {};
      (h.match(/SetValue\([^)]*\)/g) || []).forEach(function (s) {
        var a = (s.match(/'[^']*'/g) || []).map(function (v) { return v.slice(1, -1).trim().toUpperCase(); });
        var c = [a[3], a[1], a[2]].filter(function (v) { return /^[A-Z]{2}\d{4}\//.test(v || ''); })[0]; if (c) o[c] = 1;
      });
      return Object.keys(o).sort();
    };
    if (q.replace(/\W/g, '').length < 3) return [];
    var l = await find(q); if (l.length) return l;
    var m = q.replace(/[\/\-.]/g, '').match(/^([A-Z]{0,2}\d{4})([0-9A-Z]{1,8})$/); if (!m) return l;
    return (await find(m[1] + '/' + m[2].slice(0, 3))).filter(function (c) { c = c.split('/')[1]; return (/\D/.test(m[2]) ? c : c.replace(/\D/g, '')).indexOf(m[2]) === 0; });
  };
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
  // 예전에 불러온 공용 파일은 버리고 새로 받음 (F5를 안 눌러도 메뉴를 다시 열면 새 버전이 되게)
  ['sewonTarget', 'sewonRtMail', 'sewonRtOrder', 'sewonOfficial', 'sewonSiblings', 'sewonMat', 'sewonPhoto', 'sewonBarcode', 'sewonPlan'].forEach(function (k) { try { window[k] = undefined; } catch (e) {} });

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
    'font:13px "Malgun Gothic",sans-serif;color:#222;width:560px;max-width:calc(100vw - 48px);max-height:calc(100vh - 54px);overflow-y:auto';
  var h = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
    '<b style="font-size:14px;color:#6b3d8f">세원 메뉴</b>' +
    '<span style="display:none"><span data-xo="1" style="display:none;padding:4px;color:#aaa;font-size:11px;white-space:nowrap;cursor:pointer">엑셀</span>' +
    '<span data-so="1" title="월 스케줄표 새 창으로 열기" style="padding:4px;color:#aaa;font-size:11px;white-space:nowrap;cursor:pointer">월 스케줄표</span>' +
    '<span data-no="1" title="카톡·메일 안내 모아 두고 찾기" style="padding:4px;color:#aaa;font-size:11px;white-space:nowrap;cursor:pointer">전달사항</span>' +
    '<span data-cy="1" title="기록을 엣지 ↔ 크롬으로 통째로 옮기기" style="padding:4px;color:#aaa;font-size:11px;white-space:nowrap;cursor:pointer">옮기기</span>' +
    '<span data-po="1" title="전화번호 찾기" style="padding:4px;color:#aaa;font-size:11px;white-space:nowrap;cursor:pointer">전화</span></span>' +
    '<span data-x="1" style="cursor:pointer;font-size:16px;padding:0 4px">✕</span></div>' +
    '<div style="margin-bottom:8px"><input data-fq autocomplete="off" aria-label="검색" style="display:block;width:100%;height:28px;box-sizing:border-box;margin:0;padding:0 8px;border:1px solid #d8cfe2;border-radius:6px;font:12px \'Malgun Gothic\',sans-serif">' +
    '<div data-fl style="display:none;margin-top:4px;border:1px solid #d8cfe2;border-radius:6px;overflow:hidden"></div></div>' +
    '<div data-tg="1" title="타겟 달성 자세히 보기" style="cursor:pointer;overflow-x:auto;margin-bottom:8px;padding:8px 10px;border:1px solid #d8cfe2;border-radius:6px;font-size:12px;color:#888">타겟 달성 불러오는 중…</div>' +
    '<div data-pb="1" style="display:none;margin-bottom:8px;padding:8px 10px;border:1px solid #d8cfe2;border-radius:6px;font-size:12px;color:#222"></div>' +
    '<div data-xs="1" style="display:none;margin-bottom:8px;padding:8px 10px;border:1px solid #d8cfe2;border-radius:6px;font-size:12px;color:#222"></div>' +
    '<div data-dr="1" style="display:none;margin-bottom:8px;padding:8px 10px;border:1px solid #d8cfe2;border-radius:6px;font-size:12px;color:#222"></div>' +
    recentRow() + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
  PAGES.forEach(function (pg, i) {
    h += '<button data-i="' + i + '" style="height:38px;text-align:center;padding:0 10px;border:1px solid #6b3d8f;background:#f5effa;' +
      'border-radius:6px;cursor:pointer;font:13px \'Malgun Gothic\',sans-serif">' +
      '<b style="color:#6b3d8f;font-size:14px">' + pg[0] + '</b></button>';
  });
  h += '</div><div data-m="1" style="color:#888;font-size:11px;margin-top:6px"></div>';
  P.innerHTML = h;
  D.body.appendChild(P);
  var msg = P.querySelector('[data-m]');
  // 윗줄 글자(엑셀·월 스케줄표·전달사항·옮기기·전화)는 숨겨 두고 검색창(CHIPS)에서만 엶
  // 전달사항: 내용·사진은 이 PC에만 저장 (notice.js)
  P.querySelector('[data-so]').onclick = function () { window.open('https://claude.ai/artifact/BmKuHUNxeEQTFpVjBXzgTu', '_blank', 'noopener'); }; // a 태그는 세원 글꼴이 덮어써서 span으로
  P.querySelector('[data-no]').onclick = async function (e) {
    e.stopPropagation(); msg.textContent = '여는 중…';
    try { var r = await fetch(REPO + 'notice.js?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0; var c = await r.text(); P.remove(); closeCur(); (0, eval)(c); }
    catch (x) { msg.textContent = '전달사항: 불러오지 못했어요 · 잠시 뒤 다시 열어 주세요'; }
  };
  P.querySelector('[data-cy]').onclick = async function (e) {
    e.stopPropagation(); msg.textContent = '여는 중…';
    try { var r = await fetch(REPO + 'carry.js?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0; var c = await r.text(); P.remove(); closeCur(); (0, eval)(c); }
    catch (x) { msg.textContent = '옮기기: 불러오지 못했어요 · 잠시 뒤 다시 열어 주세요'; }
  };
  // 전화 찾기: 번호는 이 PC에만 저장 (phonebook.js)
  P.querySelector('[data-po]').onclick = async function () {
    var chip = this, box = P.querySelector('[data-pb]'), show = box.style.display === 'none';
    box.style.display = show ? '' : 'none'; chip.style.color = show ? '#6b3d8f' : '#aaa'; if (!show) return;
    try {
      box.textContent = '불러오는 중…';
      var r = await fetch(REPO + 'phonebook.js?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0;
      (0, eval)(await r.text()); window.sewonPhone(box);
    } catch (e) { box.textContent = '전화 찾기를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.'; }
  };

  var TAB = 'sewon_tabs';
  var cur = null; // 지금 떠 있는 기능 {els: 새로 생긴 요소들, panel}
  var past = [], here = ''; // '← 이전': 지나온 창의 파일 이름들과 지금 창. 메뉴를 새로 열면 비워지고, 비어 있으면 메뉴로 감
  function tabName(file) { var n = '세원 메뉴'; PAGES.forEach(function (g) { g[2].forEach(function (f) { if (f[1] === file) n = f[0]; }); }); return n; }
  function goBack() {
    // 세원 도우미를 직접 열어 판매등록·반출등록으로 들어간 경우는 도우미 첫 화면이 이전 (다른 창에서 넘어온 경우는 그 창)
    var o = cur && !cur.auto && here === 'helper.js' && cur.panel ? Array.prototype.filter.call(cur.panel.querySelectorAll('button'), function (b) { return b.textContent.trim() === '다른 작업'; })[0] : null;
    if (o) { o.click(); return; }
    var f = past.pop(); if (!f) { closeCur(); reopenMenu(); return; }
    here = ''; PAGES.forEach(function (g) { g[2].forEach(function (t, j) { if (t[1] === f) launch(g, j); }); });
  }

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
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:7px 10px;margin:0;border-bottom:2px solid #e6dcef;' +
      'font:12px "Malgun Gothic",sans-serif;position:relative;z-index:1';
    var hh = '<b style="color:#6b3d8f;margin-right:4px">' + pg[0] + '</b>';
    var ok = used(), hide = 0;
    pg[2].forEach(function (t, j) {
      if (t[2] === 2 && j !== idx) return;
      var on = j === idx, no = !on && (t[2] || (j && !ok(t[1]))); if (no) hide++;
      hh += '<button data-tab="' + j + '"' + (no ? ' data-hid' : '') + ' style="' + (no ? 'display:none;' : '') + 'padding:4px ' + (pg[2].length > 5 ? 8 : 11) + 'px;border-radius:14px;cursor:' + (on ? 'default' : 'pointer') + ';' +
        'border:1px solid #6b3d8f;font:bold 12px \'Malgun Gothic\',sans-serif;' +
        (on ? 'background:#6b3d8f;color:#fff' : 'background:#fff;color:#6b3d8f') + '">' + t[0] + '</button>';
    });
    if (hide) hh += '<button data-more="1" title="잘 안 써서 숨긴 탭 보기" style="padding:4px 6px;border:0;background:none;color:#999;cursor:pointer;font:11px \'Malgun Gothic\',sans-serif">더보기 ' + hide + '</button>';
    hh += '<button data-back="1" title="' + (past.length ? tabName(past[past.length - 1]) : '세원 메뉴') + '(으)로" style="margin-left:auto;padding:4px 11px;border-radius:14px;cursor:pointer;border:1px solid #bbb;background:#fff;color:#666;font:12px \'Malgun Gothic\',sans-serif">← 이전</button>';
    hh += '<button data-menu="1" title="세원 메뉴" style="padding:4px 11px;border-radius:14px;cursor:pointer;border:1px solid #bbb;background:#fff;color:#666;font:12px \'Malgun Gothic\',sans-serif">메뉴</button>';
    bar.innerHTML = hh;
    if (pg[2].length > 5) { bar.setAttribute('data-many', '1'); bar.style.gap = '3px'; Array.prototype.forEach.call(bar.querySelectorAll('button'), function (b) { b.style.fontSize = '11px'; b.style.padding = '4px 5px'; }); } // 탭이 많은 리포트도 한 줄에
    bar.onclick = function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (!b) return;
      e.stopPropagation();
      if (b.hasAttribute('data-more')) { b.style.display = 'none'; Array.prototype.forEach.call(bar.querySelectorAll('[data-hid]'), function (x) { x.style.display = ''; }); return; }
      if (b.hasAttribute('data-back')) { goBack(); return; }
      if (b.hasAttribute('data-menu')) { closeCur(); reopenMenu(); return; }
      var j = +b.getAttribute('data-tab');
      if (j !== idx) launch(pg, j);
    };
    return bar;
  }
  // ===== PC 공통 화면 규격 (CLAUDE.md 규칙). 창마다 코드는 그대로 두고 모양만 여기서 맞춤 =====
  function uiCss() {
    var L = ['#__pbx', '#yn_weekly', '#yn_yoy_panel', '#yn_salelist', '#nvx_panel'], G = ['#sewon_stock_gallery', '#sewon_all_stock', '#sewon_promo', '#sewon_move'];
    var each = function (ids, tail) { return ids.map(function (i) { return tail.split(',').map(function (t) { return i + t; }).join(','); }).join(','); };
    var H = '>.sewon_tabs+div', HG = '>.sewon_tabs+style+div';
    return '@media(min-width:900px){' +
      // 창: 오른쪽 위, 폭 640 (칸이 많은 품번 이력·전년 비교만 760)
      each(L, '') + '{top:16px!important;right:10px!important;width:640px!important;min-width:0!important;max-width:calc(100vw - 20px);box-sizing:border-box!important;' +
        'max-height:calc(100vh - 28px)!important;padding:0 12px 12px!important;border:2px solid #6b3d8f!important;border-radius:10px!important;font:13px "Malgun Gothic",sans-serif!important;color:#222}' +
      '#__pbx,#yn_yoy_panel{width:760px!important}' +
      each(L, '>.sewon_tabs') + '{margin:0 -12px!important}' +
      // 제목 줄
      each(L, H) + '{background:#6b3d8f;color:#fff;margin:0 -12px 10px!important;padding:8px 12px!important}' +
      each(L, H + ' b') + '{color:#fff!important;font-size:14px!important}' + each(L, H + ' b span') + '{color:#e6dcef!important}' +
      each(L, H + ' #__pb_x') + '{color:#fff!important;height:28px!important;padding:0 4px!important;font-size:18px!important;font-weight:normal!important;border:0!important;background:none!important}' +
      // 단추·입력칸: 높이 28, 글자 12
      each(L, ' button') + '{box-sizing:border-box;height:28px;margin:0!important;padding:0 10px!important;border:1px solid #6b3d8f!important;border-radius:6px!important;background:#f5effa!important;' +
        'color:#6b3d8f!important;font:bold 12px "Malgun Gothic",sans-serif!important;white-space:nowrap;cursor:pointer}' +
      each(L, ' input') + '{box-sizing:border-box;height:28px;margin:0;padding:0 6px!important;border:1px solid #d8cfe2!important;border-radius:6px;background:#fff;font:12px "Malgun Gothic",sans-serif!important}' +
      each(L, ' input[type=date]') + '{width:122px}' +
      '#__pbx #__pb_go,#yn_weekly #yn_wk_go,#yn_yoy_panel #yg,#yn_salelist #yn_sl_go,#nvx_panel #nvx_go,#yn_salelist #yn_sl_cp,#nvx_panel #nvx_cp{background:#6b3d8f!important;color:#fff!important}' +
      // 탭 줄 단추는 원래 모양 유지
      each(L, ' .sewon_tabs button') + '{height:27px;padding:0 ' + (PAGES[3][2].length > 5 ? 8 : 11) + 'px!important;border-radius:14px!important;background:#fff!important}' +
      each(L, ' .sewon_tabs button[data-more]') + '{border:0!important;background:none!important;color:#999!important;font-weight:normal!important;font-size:11px!important;padding:0 5px!important}' +
      each(L, ' .sewon_tabs[data-many] button') + '{padding:0 5px!important;font-size:11px!important}' +
      each(L, ' .sewon_tabs button[style*="cursor:default"]') + ',' + each(L, ' .sewon_tabs button[style*="cursor: default"]') + '{background:#6b3d8f!important;color:#fff!important}' +
      each(L, ' .sewon_tabs button[data-back]') + '{margin-left:auto!important}' + each(L, ' .sewon_tabs button[data-back], .sewon_tabs button[data-menu]') + '{border-color:#bbb!important;color:#666!important;font-weight:normal!important}' +
      // 표: 이름·금액이 세로로 쪼개지지 않게
      each(L, ' table') + '{font-size:12px!important}' + each(L, ' th') + '{white-space:nowrap;background:#efe8f5!important;color:#333!important}' +
      // 품번 이력
      '#__pbx #__pb_q{width:150px!important}#__pbx [data-m]{width:50px;padding:0!important}#__pb_go{width:56px}' +
      // 주간 리포트: 요일 7개, 복사 2개는 같은 폭
      '#yn_weekly td{white-space:nowrap}#yn_weekly [data-w]{width:34px;padding:0!important}#yn_weekly [data-c=cs],#yn_weekly [data-c=lyp],#yn_weekly [data-c=tk]{flex:1 1 0}' +
      '#yn_weekly [data-c=ly],#yn_weekly [data-c=ty]{height:22px;padding:0 8px!important;font-size:11px!important}#yn_wk_ord{flex:1}' +
      // 전년 비교
      '#yn_yoy_panel [data-p]{width:64px;padding:0!important;margin-right:4px!important}#yn_yoy_panel #yg{width:64px;padding:0!important}' +
      '#yn_yoy_panel table,#yn_yoy_panel td,#yn_yoy_panel th{border:1px solid #ddd!important}#yn_yoy_panel tr[data-i]>td{white-space:nowrap}' +
      '#yn_yoy_panel .ydet table{font-size:11px!important}#yn_yoy_panel .ydet td:not(:nth-child(5)){white-space:nowrap}#yn_yoy_panel .ydet>td{white-space:normal!important}' +
      // 판매 내역·신규/기존
      '#yn_salelist td:not(:nth-child(5)){white-space:nowrap}#yn_salelist [data-w]{width:56px;padding:0!important}#yn_sl_go,#nvx_go{width:56px;padding:0!important}' +
      '#nvx_line{flex:1}#nvx_panel details table{width:100%}#nvx_panel details td{text-align:center!important}' +
      // 재고 사진 목록: 사진을 많이 보는 화면이라 크게 두고 단추 높이만 통일
      each(G, HG + ' input') + ',' + each(G, HG + ' select') + ',' + each(G, HG + ' [data-xl]') + '{box-sizing:border-box;height:28px!important;border-radius:6px!important;padding:0 8px!important;font:12px "Malgun Gothic",sans-serif!important}' +
      each(G, HG + ' select') + '{width:140px}' + each(G, HG + ' [data-xl]') + '{font-weight:bold!important}' +
      each(G, ' [data-chips]') + '{display:flex;flex-wrap:wrap;gap:4px}' +
      each(G, ' .chip') + '{box-sizing:border-box;min-width:52px;height:26px;margin:0!important;padding:0 6px!important;white-space:nowrap}' +
      '}';
  }
  function addUi() {
    liveFrames().forEach(function (w) {
      try {
        var d = w.document, o = d.getElementById('sewon_ui'); if (o) o.remove();
        var s = d.createElement('style'); s.id = 'sewon_ui'; s.textContent = uiCss(); (d.head || d.documentElement).appendChild(s);
      } catch (e) {}
    });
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
  // 사진이 나오는 창은 모두 저장해 둔 사진을 같이 씀 (photo-keep.js)
  async function photoOn(p) {
    try { if (!window.sewonPhoto) { var c = await (await fetch(REPO + 'photo-keep.js?t=' + Date.now(), { cache: 'no-store' })).text(); if (!window.sewonPhoto) (0, eval)(c); } if (p.isConnected) window.sewonPhoto.watch(p); } catch (e) {}
  }
  // 리포트 창의 표: 숫자(금액·건수·%) 칸을 누르면 그 숫자만 복사. 주간 리포트는 weekly.js가 직접 함, 타겟 짜기 표는 입력 칸이라 뺌
  var NUMCOPY = ['yoy.js', 'sales-list.js', 'new-existing.js', 'target.js'];
  function numCell(p, e) {
    var td = e.target.closest && e.target.closest('td'); if (!td || p.__plan || td.querySelector('table,input,button,a')) return null;
    var v = td.textContent.trim().replace(/,/g, ''); return /^[+-]?\d+(\.\d+)?[%원]?$/.test(v) ? { td: td, v: v.replace(/^\+|원$/g, '') } : null;
  }
  function numCopy(p) {
    p.addEventListener('mouseover', function (e) { var c = numCell(p, e); if (c) { c.td.style.cursor = 'pointer'; c.td.title = '누르면 복사'; } });
    p.addEventListener('click', function (e) {
      var c = numCell(p, e); if (!c) return; e.stopPropagation(); // 줄을 눌러 펼치는 표에서도 숫자는 복사만
      var d = p.ownerDocument, x = d.createElement('textarea'), ok = false, h = c.td.innerHTML, w = c.td.offsetWidth;
      x.value = c.v; x.style.cssText = 'position:fixed;top:0;left:-9999px'; d.body.appendChild(x); x.select(); try { ok = d.execCommand('copy'); } catch (er) {} x.remove();
      c.td.textContent = ok ? (w < 74 ? '✓' : '복사됨 ✓') : '실패'; // 좁은 칸(수량)은 ✓만: 표 폭이 흔들리지 않게
      setTimeout(function () { c.td.innerHTML = h; }, 1500);
    }, true);
  }
  function launch(pg, idx) {
    var t = pg[2][idx];
    recentPages(t[1]); used(t[1]); if (here && here !== t[1]) past.push(here); here = t[1];
    closeCur();
    addUi();
    var state = { els: [], panel: null, timers: [], obs: [] };
    state.stop = function () {
      state.obs.forEach(function (o) { o.disconnect(); });
      state.timers.forEach(clearInterval);
      state.obs = []; state.timers = [];
    };
    cur = state;
    // 이미 떠 있는 기능 패널은 먼저 닫기 (기능 코드가 '이미 있으면 닫기'로 동작하는 경우 대비)
    var KNOWN = ['__cust', '__rtauto', 'yn-quick', '__smsPanel', '__smsQR', '__pbx', 'sewon_stock_gallery', 'sewon_all_stock', 'sewon_promo', 'sewon_move', 'sewon_buyback', 'sewon_movelog', 'sewon_rank', 'sewon_ship', 'sewon_incoming', 'sewon_tgt', 'sewon_notice', 'sewon_carry', 'sewon_camp', 'sewon_price_quiz',
      'yn_yoy_panel', 'yn_weekly', 'sewon_weeknote', 'sewon_meeting', 'sewon_silsa', 'yn_salelist', 'nvx_panel'];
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
      var live = p && p.isConnected && p.ownerDocument.defaultView; // 프레임이 다른 화면으로 넘어가면 defaultView가 없어짐
      if (live) {
        if (!p.__phm) { p.__phm = 1; photoOn(p); if (NUMCOPY.indexOf(t[1]) >= 0) numCopy(p); }
        var first = p.firstElementChild;
        if (!(first && first.className === TAB)) {
          var old = p.querySelector(':scope > .' + TAB); if (old) old.remove();
          p.insertBefore(tabBar(p.ownerDocument, pg, idx), p.firstChild);
        }
      } else if (p) {
        // 세원 도우미는 창을 바꿔 가며 띄움(시작 → 판매등록·반출등록, 화면을 옮긴 뒤 뜨기도 함): 새 창에도 탭·메뉴 버튼이 붙게 90초까지 찾음
        if (t[1] === 'helper.js') {
          var nx = null; liveFrames().forEach(function (w) { ['__rtauto', '__cust', '__launch'].forEach(function (id) { try { var o = w.document.getElementById(id); if (o && visible(o)) nx = o; } catch (e) {} }); });
          if (nx) { if (state.els.indexOf(nx) < 0) state.els.push(nx); state.panel = nx; state.gone = 0; return; }
          state.gone = state.gone || Date.now(); if (Date.now() - state.gone < 90000) return;
        }
        // 품번 조회는 세원 화면을 재고현황으로 옮기며 창을 다시 띄움: 새 창에도 탭·메뉴 버튼이 붙게 20초까지 찾음
        if (t[1] === 'product.js') {
          var np = null; liveFrames().forEach(function (w) { try { var o = w.document.getElementById('ybp-style-panel'); if (o && visible(o)) np = o; } catch (e) {} });
          if (np) { if (state.els.indexOf(np) < 0) state.els.push(np); state.panel = np; state.gone = 0; return; }
          state.gone = state.gone || Date.now(); if (Date.now() - state.gone < 20000) return;
        }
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

  // 다른 창에서 기능 열기 (예: 품번 조회의 반출등록 열기 → 세원 도우미)
  window.sewonMenu = function () { closeCur(); reopenMenu(); }; // 메뉴 목록에 없는 창(전달사항)의 '메뉴' 버튼용
  window.sewonGo = function (file) { var p = null; PAGES.forEach(function (g) { g[2].forEach(function (f, j) { if (f[1] === file) p = launch(g, j); }); }); if (cur) cur.auto = 1; return p; };
  P.onclick = function (e) {
    var t = e.target;
    if (t.closest && t.closest('[data-x]')) { P.remove(); return; }
    var jump = t.closest && (t.closest('[data-tg]') ? 'target.js' : t.closest('[data-r]') && t.closest('[data-r]').getAttribute('data-r'));
    if (jump) {
      P.remove();
      PAGES.forEach(function (g) { g[2].forEach(function (f, j) { if (f[1] === jump) launch(g, j); }); });
      return;
    }
    var b = t.closest && t.closest('[data-i]');
    if (!b) return;
    var pg = PAGES[+b.getAttribute('data-i')];
    P.remove();
    launch(pg, 0);
  };

  // 검색창: 기능은 바로 열고, 품번·제품명은 품번 조회, 이름·번호는 고객 조회에 넣어 검색까지 함
  (function () {
    var Q = P.querySelector('[data-fq]'), B = P.querySelector('[data-fl]'), L = [], at = 0, names = '';
    // 이름과 다르게 부르는 말 (빠진 말은 여기에 추가)
    var AKA = { 'helper.js': '판매등록 반출등록 rt', 'customer.js': '고객바로조회 구매내역 구매이력', 'sms.js': '444 액션 6일 3개월 6개월', 'camp.js': '바이백 신상 프로모션 lms mms', 'incoming.js': '신상', 'promo.js': '할인 세일', 'silsa.js': '재고조사 바코드',
      'weekly.js': '주간보고', 'weekly-note.js': '주간보고', 'yoy.js': '작년 매출', 'sales-list.js': '매출', 'target.js': '목표 매출', 'move.js': 'rt 반출 아울렛 이동전표', 'buyback.js': 'buyback 본사 이동 반출비고 zax', 'rank.js': '베스트 인기 상품 판매 순위 랭킹 많이 팔린', 'move-log.js': 'rt 내역 진행현황 반출 반입 이동중 이동 내역', 'ship.js': '일양 운송장 송장 배송 주소' };
    var CHIPS = [['엑셀 입력', '[data-xo]', '업무일지 매출 데일리'], ['월 스케줄표', '[data-so]', '근무표 휴무'], ['전달사항', '[data-no]', '공지 안내'], ['옮기기', '[data-cy]', '엣지 크롬 백업 기록'], ['전화 찾기', '[data-po]', '전화번호 연락처']];
    var flat = function (v) { return String(v).toLowerCase().replace(/[\s·\/]/g, ''); };
    var esc = function (v) { return String(v).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
    fetch(REPO + 'official-names.tsv').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { names = flat(t); if (Q.value) find(); }).catch(function () {});
    function find() {
      var v = Q.value.trim(), k = flat(v), hit = [], also = []; L = []; at = 0;
      if (k && !/^[ㄱ-ㅎㅏ-ㅣ]+$/.test(k)) {
        var add = function (nm, sub, aka, go) { if (flat(nm).indexOf(k) >= 0) hit.push([nm, sub, go]); else if (k.length > 1 && aka.split(' ').some(function (a) { return a.indexOf(k) === 0; })) also.push([nm, sub, go]); };
        PAGES.forEach(function (g) { g[2].forEach(function (f, j) { add(f[0], g[0], AKA[f[1]] || '', function () { P.remove(); launch(g, j); }); }); });
        add('비구매 구매 체크', '판매 내역 복사 창의 구매내역 복사', '구매내역 업무일지 엑셀', function () { P.remove(); window.sewonGo('sales-list.js'); if (cur) cur.auto = 0; });
        CHIPS.forEach(function (c) { add(c[0], '메뉴', c[2], function () { var b = P.querySelector(c[1]); Q.value = ''; find(); if (b.style.display !== 'none') b.click(); }); });
        add('비구매 엑셀 복사', '품번 조회에 메모를 통째로 붙여넣기', '비구매복사 업무일지 관심상품', function () { P.remove(); window.sewonGo('product.js'); if (cur) cur.auto = 0; });
        L = hit.concat(also).slice(0, 5);
        // 메일 제목처럼 긴 글을 붙여넣으면 그 안의 품번만 골라 줌
        var codes = /^[A-Z0-9\/\-.]+$/i.test(v) ? [] : (v.toUpperCase().match(/(?:^|[^A-Z0-9])[A-Z]{2}\d{4}(?:\s?[\/\-]?\s?\d{3}[A-Z]\d{3})?/g) || []).map(function (c) { c = c.replace(/[^A-Z0-9]/g, ''); return c.slice(0, 6) + (c.length > 6 ? '/' + c.slice(6) : ''); }).filter(function (c, i, a) { return a.indexOf(c) === i; }).slice(0, 5);
        if (codes.length) window.top.__sewonRtFrom = { t: v, c: codes }; // 요청 답장·택배 보내기에서 요청한 매장을 찾는 데 씀
        else if (/^[A-Z]{2}\d{4}/i.test(v)) window.top.__sewonRtFrom = null; // 품번만 넣으면 앞 메일은 잊음
        if (codes.length) { L = codes.map(function (c) { return ['품번 조회', c, function () { pass('product.js', '#ybp-style-panel .bd input', c); }]; }); draw(); return; }
        var d = v.replace(/[\s\-.]/g, ''), num = /^\d+$/.test(d), pd = ['품번 조회', '“' + v + '”', function () { pass('product.js', '#ybp-style-panel .bd input', v); }], cu = ['고객 조회', '“' + v + '”', function () { pass('customer.js', '#yn-quick [data-q]', v); }];
        if (num) { if (d.length >= 3) L = L.concat(/^01/.test(d) ? [cu] : d.length === 4 || d.length === 8 ? [cu, pd] : [pd, cu]); }
        else if (/[a-z]/i.test(v) || /\//.test(v)) { if (k.length > 1) L.push(pd); }
        else if (k.length > 1) L = L.concat(v.split(/\s+/).every(function (w) { return names.indexOf(flat(w)) >= 0; }) ? [pd, cu] : [cu, pd]);
      }
      draw();
    }
    function draw() {
      B.style.display = L.length ? '' : 'none';
      B.innerHTML = L.map(function (x, i) { return '<div data-f="' + i + '" style="display:flex;gap:8px;align-items:center;height:28px;padding:0 8px;cursor:pointer;white-space:nowrap;background:' + (i === at ? '#f5effa' : '#fff') + '"><b style="flex:none;color:#6b3d8f">' + x[0] + '</b><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;color:#888;font-size:11px">' + esc(x[1]) + '</span></div>'; }).join('');
    }
    // 창을 열고, 그 창의 검색 칸이 생기면 검색어를 넣고 엔터
    function pass(file, sel, v) {
      P.remove(); window.sewonGo(file); if (cur) cur.auto = 0;
      var mine = cur, n = 0, t = setInterval(function () {
        if (cur !== mine || ++n > 100) { clearInterval(t); return; }
        var i = null, w = null; liveFrames().forEach(function (f) { try { var o = f.document.querySelector(sel); if (o) { i = o; w = f; } } catch (e) {} });
        if (!i) return; clearInterval(t);
        i.value = v; i.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter' }));
      }, 100);
    }
    Q.oninput = find;
    Q.onkeydown = function (e) {
      e.stopPropagation(); if (e.isComposing) return;
      if (e.key === 'Enter') { e.preventDefault(); if (L[at]) L[at][2](); }
      else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && L.length) { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : L.length - 1)) % L.length; draw(); }
      else if (e.key === 'Escape') { Q.value = ''; find(); }
    };
    B.onclick = function (e) { var b = e.target.closest('[data-f]'); if (b) { e.stopPropagation(); L[+b.getAttribute('data-f')][2](); } };
    Q.focus({ preventScroll: true });
  })();

  // 엑셀 입력: 업무일지 '매출' 시트 J~L에 붙여넣을 담당자별 매출 (이름·순서는 이 PC에만 저장, 코드에 넣지 말 것). 응대수 칸은 건드리지 않음
  async function xlBox(T, dr) { // dr: 같이 펼쳐지는 데일리 상자
    var box = P.querySelector('[data-xs]'), chip = P.querySelector('[data-xo]'), KEY = 'sewon_xl_staff', names = [], edit = false, open = false, tf = {}, n0 = new Date();
    var today = n0.getFullYear() + '-' + ('0' + (n0.getMonth() + 1)).slice(-2) + '-' + ('0' + n0.getDate()).slice(-2), day = today;
    try { names = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
    var md = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10); };
    var btn = function (k, t, main) { return '<button ' + k + ' style="flex:1 1 0;min-width:0;height:26px;padding:0 4px;border:1px solid #6b3d8f;border-radius:6px;background:' + (main ? '#6b3d8f;color:#fff' : '#f5effa;color:#6b3d8f') + ';font:bold 12px \'Malgun Gothic\',sans-serif;white-space:nowrap;overflow:hidden;cursor:pointer">' + t + '</button>'; };
    var ar = function (k, t, off) { return '<button ' + k + (off ? ' disabled' : '') + ' style="width:26px;height:26px;padding:0;border:1px solid #d8cfe2;border-radius:6px;background:#fff;color:' + (off ? '#ccc' : '#6b3d8f') + ';font-size:11px;cursor:pointer">' + t + '</button>'; };
    function flip(v) { // 펼치기·접기. 매출은 한 번만 새로 조회해 두 상자가 같이 씀 (동시에 조회하면 캐시가 섞임)
      open = v; edit = false; if (dr) dr.show(v);
      if (v) { T.fresh(); box.style.display = ''; box.textContent = '엑셀 입력 · 매출 불러오는 중…'; chip.style.color = '#6b3d8f'; }
      draw().then(function () { if (v && open && dr) dr.load(); });
    }
    chip.style.display = ''; chip.onclick = function () { flip(!open); };
    async function draw() {
      var W; if (!open) box.style.display = 'none'; // 접을 때는 기다리지 않고 바로
      try { W = await T.staff(day); } catch (e) { box.style.display = ''; box.textContent = '엑셀 입력 · 매출을 불러오지 못했어요 (로그인 확인)'; return; }
      box.style.display = open ? '' : 'none'; chip.style.display = ''; chip.style.color = '#6b3d8f'; chip.title = '엑셀 입력 접기';
      if (!open) { // 접힌 상태: 메뉴 제목 줄의 작은 회색 글자만. 엑셀에 없는 담당자 매출이 있으면 빨간색으로 표시
        var odd = names.length && W.days.some(function (x) { return x.d <= today && Object.keys(x.who).some(function (n) { return names.indexOf(n) < 0 && x.who[n].s; }); });
        chip.style.color = odd ? '#c62828' : '#aaa';
        chip.title = odd ? '엑셀 입력 · 다른 담당자 매출 있음' : '엑셀 입력 · 팀즈 데일리';
        return;
      }
      if (!names.length || edit) {
        var seen = {}; W.days.forEach(function (x) { Object.keys(x.who).forEach(function (n) { seen[n] = 1; }); });
        box.innerHTML = '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><span style="flex:1"><b style="color:#6b3d8f">엑셀 입력</b> · 엑셀 J·K·L 순서대로 담당자 이름 (한 번만)</span><span data-cl style="height:26px;line-height:24px;box-sizing:border-box;width:64px;text-align:center;border:1px solid #6b3d8f;border-radius:6px;background:#f5effa;color:#6b3d8f;font-weight:bold;cursor:pointer">접기 ▲</span></div>' +
          '<div style="display:flex;gap:6px"><input data-nm value="' + esc((names.length ? names : Object.keys(seen).sort()).join(' ')) + '" placeholder="이름 이름 이름" style="flex:1;min-width:0;box-sizing:border-box;height:26px;padding:0 6px;border:1px solid #d8cfe2;border-radius:6px;font:12px \'Malgun Gothic\',sans-serif"><span style="display:flex;width:56px">' + btn('data-ok', '저장', 1) + '</span></div>';
        box.querySelector('[data-cl]').onclick = function () { flip(false); };
        box.querySelector('[data-ok]').onclick = function () {
          var v = box.querySelector('[data-nm]').value.split(/[\s,]+/).filter(Boolean); if (!v.length) return;
          names = v; edit = false; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} draw();
        };
        return;
      }
      var X = W.days.filter(function (x) { return x.d <= today; }), cur = X.filter(function (x) { return x.d === day; })[0], tm = new Date(W.t);
      var row = function (x) { return names.map(function (n) { var o = x.who[n]; return o && o.s ? o.s : ''; }).join('\t'); }; // 매출이 없으면 엑셀처럼 빈칸, 쉼표는 엑셀 칸 서식이 붙임
      var etc = X.map(function (x) { return Object.keys(x.who).filter(function (n) { return names.indexOf(n) < 0 && x.who[n].s; }).map(function (n) { return md(x.d) + ' ' + esc(n || '이름 없음') + ' ' + T.won(x.who[n].s); }).join(', '); }).filter(Boolean).join(', ');
      // 공유 엑셀 'Daily sales'의 우리 매장 칸: Sales·Traffic·Unit·Ticket (반품·바이백은 Unit·Ticket에서 뺌). 트래픽은 세원에 없어 직접 적음
      var tot = { s: 0, u: 0, n: 0 }; Object.keys(cur.who).forEach(function (n) { var o = cur.who[n]; tot.s += o.s; tot.u += o.u; tot.n += o.n; });
      var daily = function () {
        if (isNaN(tot.u) || (dr && day === today)) return ''; // 오늘 것은 아래 데일리 상자의 [공유 엑셀 복사]
        var v = function (t, x) { return '<span style="flex:1;text-align:center;line-height:16px"><span style="color:#888;font-size:11px">' + t + '</span><br><b>' + x + '</b></span>'; };
        return '<div style="display:flex;align-items:center;gap:6px;margin-top:8px;padding-top:8px;border-top:1px solid #eee;white-space:nowrap"><b style="color:#6b3d8f;line-height:16px">Daily<br>sales</b>' + v('Sales', tot.s ? T.won(tot.s) : '-') +
          '<span style="text-align:center;line-height:16px"><span style="color:#888;font-size:11px">Traffic</span><br><input data-tf inputmode="numeric" value="' + esc(tf[day] || '') + '" placeholder="직접" style="width:46px;height:22px;box-sizing:border-box;padding:0 4px;border:1px solid #d8cfe2;border-radius:6px;text-align:center;font:12px \'Malgun Gothic\',sans-serif"></span>' +
          v('Unit', tot.u || '-') + v('Ticket', tot.n || '-') + '<span style="display:flex;flex:none;width:64px">' + btn('data-c="x" title="공유 엑셀 그날 줄의 우리 매장 Sales 칸에 붙여넣기"', '복사', 1) + '</span></div>' +
          '<div style="color:#888;font-size:11px;margin-top:4px">공유 엑셀 그날 줄, 551의 Sales 칸에 붙여넣기 · 트래픽을 먼저 적어요</div>';
      };
      // 표: 숫자 = 그 칸, 날짜 = 그날 줄(J~R), '매출' = 한 주 J~L, 이름 = 한 주 그 칸 한 줄
      var grid = function () {
        var B = 'border:1px solid #e5dced;height:24px;padding:0 4px;white-space:nowrap;overflow:hidden;', h = function (k, t, x) { return '<th' + (k ? ' data-c="' + k + '"' : '') + (x || '') + ' style="' + B + 'background:#f5effa;color:#6b3d8f;font-weight:bold">' + t + '</th>'; };
        var c = function (k, v, t, st) { return '<td' + (v ? ' data-c="' + k + '"' : '') + ' style="' + B + 'text-align:center;' + (v ? st : 'color:#bbb') + '">' + (v ? t : '-') + '</td>'; };
        return '<style>[data-xs] table [data-c]{cursor:pointer}[data-xs] table [data-c]:hover{background:#e6dcef!important}</style><table style="width:100%;table-layout:fixed;border-collapse:collapse;margin:6px 0 4px;font-size:12px"><colgroup><col style="width:76px"><col span="' + names.length + '"><col span="' + names.length + '" style="width:58px"></colgroup>' +
          '<tr>' + h('', '', ' rowspan="2"') + h('w', '매출', ' colspan="' + names.length + '" title="한 주 매출 복사 · 일요일 줄 J칸에"') + h('', '영수증', ' colspan="' + names.length + '"') + '</tr><tr>' + ['s', 'n'].map(function (f) { return names.map(function (n, i) { return h('w' + f + i, esc(n), ' title="' + esc(n) + ' 한 주 ' + (f === 's' ? '매출' : '영수증') + ' 복사 · 일요일 줄에"'); }).join(''); }).join('') + '</tr>' +
          X.map(function (x, d) {
            var o = function (n) { return x.who[n] || { s: 0, n: 0 }; };
            return '<tr' + (x === cur ? ' style="background:#faf5ff"' : '') + '><td data-c="d' + d + '" title="그날 줄 J칸에 붙여넣기 (응대수는 빈칸)" style="' + B + 'text-align:center;color:#6b3d8f' + (x === cur ? ';font-weight:bold' : '') + '">' + md(x.d) + '(' + '일월화수목금토'.charAt(W.days.indexOf(x)) + ')</td>' +
              names.map(function (n, i) { return c('s' + d + '_' + i, o(n).s, T.won(o(n).s), 'font-weight:bold'); }).join('') + names.map(function (n, i) { return c('n' + d + '_' + i, o(n).n, o(n).n, 'color:#444'); }).join('') + '</tr>';
          }).join('') + '</table>';
      };
      box.innerHTML = '<div style="display:flex;align-items:center;gap:6px;white-space:nowrap"><b style="color:#6b3d8f">엑셀 입력</b>' + ar('data-pv', '◀') + '<b style="width:66px;text-align:center">' + md(day) + '(' + '일월화수목금토'.charAt(W.days.indexOf(cur)) + ')</b>' + ar('data-nx', '▶', day >= today) +
          '<span style="flex:1;text-align:right;color:#888;font-size:11px">' + tm.getHours() + ':' + ('0' + tm.getMinutes()).slice(-2) + ' 조회</span><span data-ed style="color:#888;font-size:11px;text-decoration:underline;cursor:pointer">이름</span><span data-cl style="height:26px;line-height:24px;box-sizing:border-box;width:64px;text-align:center;border:1px solid #6b3d8f;border-radius:6px;background:#f5effa;color:#6b3d8f;font-weight:bold;cursor:pointer">접기 ▲</span></div>' +
        grid() +
        (etc ? '<div style="color:#c62828;margin-bottom:6px">엑셀에 없는 담당자 매출: ' + etc + '</div>' : '') +
        '<div style="color:#888;font-size:11px">숫자는 그 칸만 · <b>날짜</b>는 그날 줄 전체 (J칸에, 응대수 적기 전에) · <b>제목</b>은 한 주 (일요일 줄에)</div>' + daily();
      box.querySelector('[data-cl]').onclick = function () { flip(false); };
      box.querySelector('[data-pv]').onclick = function () { day = T.add(day, -1); draw(); };
      box.querySelector('[data-nx]').onclick = function () { if (day < today) { day = T.add(day, 1); draw(); } };
      box.querySelector('[data-ed]').onclick = function () { edit = true; draw(); };
      var ti = box.querySelector('[data-tf]'); if (ti) ti.oninput = function () { tf[day] = ti.value.replace(/\D/g, ''); };
      Array.prototype.forEach.call(box.querySelectorAll('[data-c]'), function (b) {
        var t0 = b.textContent;
        b.onclick = function () {
          var k = b.getAttribute('data-c'), m = k.match(/^([sn])(\d+)_(\d+)$/), wk = k.match(/^w([sn])(\d+)$/), cell = function (x, i, f) { return (x.who[names[i]] || {})[f] || ''; };
          var v = k === 'x' ? [tot.s, tf[day] || '', tot.u || '', tot.n || ''].join('\t') : m ? String(cell(X[+m[2]], +m[3], m[1])) : wk ? X.map(function (x) { return cell(x, +wk[2], wk[1]); }).join('\r\n') : k === 'w' ? X.map(row).join('\r\n') :
            row(X[+k.slice(1)]) + names.map(function (n, i) { return '\t\t' + cell(X[+k.slice(1)], i, 'n'); }).join(''); // J~L 매출, 이어서 사람마다 응대수(빈칸)·영수증수
          b.textContent = T.copy(D, v) ? (k === 'x' ? '복사됨 ✓' : '✓ 복사') : '실패'; setTimeout(function () { b.textContent = t0; }, 1000);
        };
      });
    }
    draw();
  }

  // 데일리([엑셀]을 누르면 엑셀 입력 아래에 같이 나옴): 팀즈에 올리는 하루 리포트 (양식은 매장 대시보드와 같음: 금~일은 짧게, 월~목은 길게). 매출·전년 매출은 세원, 타겟은 저장된 값, 트래픽·액션 내용·사유는 직접 적음(이 PC에만 저장)
  function dailyBox(T) {
    var box = P.querySelector('[data-dr]'), KEY = 'sewon_daily', n0 = new Date(), dow = n0.getDay(), long = dow >= 1 && dow <= 4, L = (n0.getMonth() + 1) + '월 ' + n0.getDate() + '일';
    var today = n0.getFullYear() + '-' + ('0' + (n0.getMonth() + 1)).slice(-2) + '-' + ('0' + n0.getDate()).slice(-2), built = false, cnt = null; // cnt: 공유 엑셀용 오늘 수량·영수증 수
    var F = [['tr', '트래픽'], ['real', '실입점'], ['lytr', '전년 트래픽'], ['target', '타겟'], ['sales', '매출'], ['ly', '전년 매출']], MINE = ['tr', 'real', 'lytr', 'target'].concat(long ? ['action', 'reason'] : []); // 직접 적은 칸: 오늘 하루 동안 이 PC에 저장
    var el = function (k) { return box.querySelector('[data-f="' + k + '"]'); };
    var num = function (k) { var s = el(k).value.replace(/[^\d-]/g, ''); return s === '' || s === '-' ? null : +s; };
    var won = function (n) { return n == null ? '' : T.won(n); };
    var pct = function (c, l) { return c == null || l == null ? null : String(Math.round(l === 0 ? (c > 0 ? 100 : 0) : (c - l) / l * 100)); };
    function text() {
      var tr = num('tr'), real = num('real'), g = pct(tr, num('lytr')), sales = num('sales'), ly = num('ly'), gs = pct(sales, ly), tg = won(num('target'));
      if (!long) {
        var inn = [real != null ? '실입점:' + real : '', g != null ? '전년대비 ' + g + '%' : ''].filter(Boolean).join('  ');
        return ['1. 매장명 : 롯데부산', '2. ' + L + ' 트레픽 : ' + (tr == null ? '' : tr) + (inn ? ' (' + inn + ')' : ''), '3. ' + L + ' 데일리 타겟 :  ' + tg, '4. ' + L + ' 매출 :  ' + won(sales),
          '5. ' + L + ' 전년 대비 성장율 : ' + (gs != null ? gs + '%' : ''), '6. ' + L + ' 매출이 "0" 일 경우 사유 / 대책 :', '7. 리포트 작성자명 : SV송예나'].join('\n');
      }
      var a = el('action').value.trim(), w = el('reason').value.trim();
      return ['1. 매장명: 롯데부산', '2. 리포트 작성자 : SV송예나', '3. ' + L + ' 트레픽: ' + (tr != null ? tr + '명' : '') + ' (실입점 ' + (real != null ? real + '명' : '') + ', 전년대비 ' + (g != null ? g + '%' : '') + ')',
        '4. ' + L + ' 데일리 타겟: ' + tg, '5. ' + L + ' 매출: ' + won(sales), '6. ' + L + ' 전년 대비 성장율: ' + (gs != null ? gs + ' %' : '') + ' (LY: ' + won(ly) + ')',
        '7. ' + L + ' 데이터 캡쳐 고객 & 기존 고객 대상 액션 내용:' + (a ? ' ' + a : ''), '8. ' + L + ' 매출이 "0" 일 경우 사유/ 대책 :' + (w ? ' ' + w : '')].join('\n');
    }
    var out = function () { box.querySelector('[data-out]').textContent = text(); };
    var keep = function () { var o = { d: today }; MINE.forEach(function (m) { if (el(m).getAttribute('data-my')) o[m] = el(m).value; }); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (x) {} };
    // 엑셀 '매출' 시트 줄 붙여넣기: 날짜 칸부터 LY·LY.Traffic·Target·TY·Traffic(실입점)·트래픽 기계 순서. 매출·전년 매출은 세원 값을 그대로 씀
    function paste(e) {
      if (!P.isConnected) { D.removeEventListener('paste', paste, true); return; }
      if (box.style.display === 'none') return;
      var v = (e.clipboardData && e.clipboardData.getData('text/plain')) || '', hit = null, dated = false, ymd = today.split('-');
      if (v.indexOf('\t') < 0) return;
      v.split(/\r?\n/).forEach(function (ln) {
        var c = ln.split('\t').map(function (x) { return x.trim(); });
        for (var i = 0; i < c.length; i++) {
          var m = c[i].match(/^(?:(\d{4})\s*[-.\/년]\s*)?(\d{1,2})\s*[-.\/월]\s*(\d{1,2})\s*[.일]?$/); if (!m) continue;
          dated = true; if ((!m[1] || m[1] === ymd[0]) && +m[2] === +ymd[1] && +m[3] === +ymd[2]) hit = c.slice(i); break;
        }
      });
      e.preventDefault(); e.stopPropagation();
      var hp = box.querySelector('[data-hp]'), done = [];
      if (hit) [['tr', 6], ['real', 5], ['lytr', 2], ['target', 3]].forEach(function (a) {
        var x = hit[a[1]]; if (!x || !/^(-+|[\d,.\s₩]+)$/.test(x)) return; // 빈칸은 그대로 두고, '-'는 0
        el(a[0]).value = won(/\d/.test(x) ? Math.round(+x.replace(/[^\d.]/g, '')) : 0); el(a[0]).setAttribute('data-my', '1');
        done.push(F.filter(function (f) { return f[0] === a[0]; })[0][1]);
      });
      hp.style.color = done.length ? '#1a7f37' : '#c62828';
      hp.textContent = done.length ? '채웠어요: ' + done.join(' · ') : hit ? '오늘 줄에 숫자가 없어요 · 날짜부터 파란 칸까지 복사해 주세요' : dated ? '오늘(' + L + ') 줄이 없어요 · 오늘 줄을 복사해 주세요' : '날짜를 못 찾았어요 · 날짜 칸부터 복사해 주세요';
      if (done.length) { out(); keep(); }
    }
    D.addEventListener('paste', paste, true);
    function build() {
      var css = 'width:100%;box-sizing:border-box;border:1px solid #d8cfe2;border-radius:6px;font:12px \'Malgun Gothic\',sans-serif;', sv = {};
      try { sv = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
      if (sv.d !== today) sv = {};
      box.innerHTML = '<div style="display:flex;align-items:center;white-space:nowrap;margin-bottom:6px"><b style="color:#6b3d8f">' + L + ' 데일리</b><span data-st style="flex:1;text-align:right;color:#888;font-size:11px"></span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' + F.map(function (f) { return '<label style="min-width:0;color:#888;font-size:11px;white-space:nowrap">' + f[1] + '<input data-f="' + f[0] + '" inputmode="numeric" style="display:block;height:26px;padding:0 6px;text-align:right;color:#222;' + css + '"></label>'; }).join('') + '</div>' +
        '<div data-hp style="margin-top:4px;color:#888;font-size:11px">업무일지 매출 시트의 오늘 줄(날짜~파란 칸)을 복사해서 Ctrl+V</div>' +
        (long ? [['action', '고객 대상 액션 내용'], ['reason', '매출 0원일 때 사유 / 대책']].map(function (f) { return '<textarea data-f="' + f[0] + '" rows="2" placeholder="' + f[1] + '" style="display:block;margin-top:6px;padding:4px 6px;resize:vertical;' + css + '"></textarea>'; }).join('') : '') +
        '<div data-out style="margin:6px 0;padding:6px 8px;border-radius:6px;background:#f5effa;font-size:11px;line-height:17px;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere"></div>' +
        '<div style="display:flex;gap:6px"><button data-cp style="flex:1 1 0;min-width:0;height:26px;padding:0;border:1px solid #6b3d8f;border-radius:6px;font:bold 12px \'Malgun Gothic\',sans-serif;white-space:nowrap;cursor:pointer;background:#6b3d8f;color:#fff">팀즈 보고문 복사</button><button data-dx disabled style="flex:1 1 0;min-width:0;height:26px;padding:0;border:1px solid #6b3d8f;border-radius:6px;font:bold 12px \'Malgun Gothic\',sans-serif;white-space:nowrap;cursor:pointer;background:#f5effa;color:#6b3d8f;opacity:.5">공유 엑셀 복사</button></div>' +
        '<div data-dn style="margin-top:4px;color:#888;font-size:11px"></div>';
      MINE.forEach(function (k) { if (sv[k]) { el(k).value = sv[k]; el(k).setAttribute('data-my', '1'); } });
      box.oninput = function (e) {
        e.target.setAttribute('data-my', '1'); out(); keep();
      };
      box.addEventListener('focusout', function (e) { if (e.target.tagName === 'INPUT') { var n = num(e.target.getAttribute('data-f')); if (n != null) e.target.value = won(n); } });
      var cp = box.querySelector('[data-cp]');
      cp.onclick = function () { cp.textContent = T.copy(D, text()) ? '복사됨 ✓' : '실패'; setTimeout(function () { cp.textContent = '팀즈 보고문 복사'; }, 1500); };
      var dx = box.querySelector('[data-dx]'); // 공유 엑셀 'Daily sales' 551 칸: Sales·Traffic·Unit·Ticket. [엑셀] 상자의 Daily sales 복사와 같은 값
      dx.onclick = function () {
        var tr = num('tr'), nt = box.querySelector('[data-dn]'), s = num('sales');
        if (tr == null) { nt.style.color = '#c62828'; nt.textContent = '트래픽을 먼저 적어 주세요'; el('tr').focus(); return; }
        dx.textContent = T.copy(D, [s == null ? '' : s, tr, cnt.u || '', cnt.n || ''].join('\t')) ? '복사됨 ✓' : '실패'; note(); setTimeout(function () { dx.textContent = '공유 엑셀 복사'; }, 1500);
      };
      built = true;
    }
    function note() { var nt = box.querySelector('[data-dn]'), dx = box.querySelector('[data-dx]'); dx.disabled = !cnt; dx.style.opacity = cnt ? '' : '.5'; nt.style.color = '#888'; nt.textContent = cnt ? '공유 엑셀: Unit ' + (cnt.u || '-') + ' · Ticket ' + (cnt.n || '-') + ' · 오늘 줄 551의 Sales 칸에 붙여넣기' : ''; }
    async function load() { // 펼칠 때마다 새로 조회. 직접 고친 칸은 덮어쓰지 않음
      var st = box.querySelector('[data-st]'), set = function (k, v) { if (!el(k).getAttribute('data-my')) el(k).value = v == null ? '' : won(v); };
      var d = T.get(); set('target', d ? d.days[today] : null); out(); st.style.color = '#888'; st.textContent = '매출 불러오는 중…'; cnt = null; note();
      try {
        var W = await T.staff(today), x = W.days.filter(function (y) { return y.d === today; })[0].who, ly = await T.lastYear(today), n = new Date();
        set('sales', Object.keys(x).reduce(function (a, k) { return a + x[k].s; }, 0)); set('ly', ly);
        cnt = Object.keys(x).reduce(function (a, k) { a.u += x[k].u; a.n += x[k].n; return a; }, { u: 0, n: 0 }); if (isNaN(cnt.u)) cnt = null; note();
        st.textContent = n.getHours() + ':' + ('0' + n.getMinutes()).slice(-2) + ' 매출 기준';
      } catch (e) { st.style.color = '#c62828'; st.textContent = '매출을 불러오지 못했어요 (로그인 확인)'; }
      out();
    }
    return { show: function (v) { box.style.display = v ? '' : 'none'; if (v && !built) build(); }, load: load };
  }

  // 맨 위 타겟 막대: 이번 주·이번 달 달성률 (계산은 target-core.js, 타겟은 이 PC에만 저장)
  (async function () {
    var box = P.querySelector('[data-tg]');
    try {
      if (!window.sewonTarget || !window.sewonTarget.other) (0, eval)(await (await fetch(REPO + 'target-core.js?t=' + Date.now(), { cache: 'no-store' })).text());
      var T = window.sewonTarget, r = await T.calc();
      if (T.staff) xlBox(T, T.lastYear ? dailyBox(T) : null);
      if (!r) { box.innerHTML = '<b style="color:#6b3d8f">타겟 달성</b> · 눌러서 업무일지 엑셀을 넣으면 달성률이 보여요'; return; }
      var TD = 'padding:5px 8px;text-align:right;white-space:nowrap;border-top:1px solid #eee;', LN = 'border-left:1px solid #d8cfe2;', LB = 'background:#faf7fc;';
      var bar = function (nm, o, i) { // 한 줄: 매출 | 타겟 묶음 | 전년 묶음
        var ok = o.t > 0 && o.rest <= 0, c = ok ? '#1a7f37' : '#6b3d8f';
        return '<tr><td style="' + TD + 'text-align:left;padding-left:2px;font-weight:bold;color:#222">' + nm + '</td><td style="' + TD + 'font-size:14px;font-weight:bold;color:#222">' + T.won(o.s) + '</td>' +
          '<td style="' + TD + LN + 'color:#666">' + T.won(o.t) + '</td>' +
          '<td style="' + TD + 'font-weight:bold;color:' + c + '">' + (o.t ? T.pct(o.pct) : '-') + '<div style="width:48px;height:4px;margin:2px 0 0 auto;border-radius:2px;background:#e6dcef;overflow:hidden"><i style="display:block;height:100%;background:' + c + ';width:' + Math.max(0, Math.min(100, o.pct * 100)) + '%"></i></div></td>' +
          '<td style="' + TD + 'color:' + (ok ? c : '#666') + '">' + (!o.t ? '타겟 없음' : ok ? '+' + T.won(-o.rest) : T.won(o.rest)) + '</td>' +
          '<td data-ly="' + i + '" style="' + TD + LN + LB + 'color:#666">…</td><td data-lg="' + i + '" style="' + TD + LB + 'font-weight:bold;color:#888">…</td></tr>';
      };
      var th = function (t, st, tip) { return '<th style="padding:2px 8px;text-align:right;font-weight:normal;font-size:11px;color:#888;white-space:nowrap;' + (st || '') + '"' + (tip ? ' title="' + tip + '"' : '') + '>' + t + '</th>'; };
      var gh = function (t, n, st) { return '<th colspan="' + n + '" style="padding:3px 8px 0;text-align:center;font-size:12px;color:#6b3d8f;' + LN + (st || '') + '">' + t + '</th>'; };
      var d = r.day, rng = function (a, b) { var f = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10); }; return f(a) + '~' + (a.slice(0, 7) === b.slice(0, 7) ? +b.slice(8, 10) : f(b)); }, dd = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10) + '(' + '일월화수목금토'.charAt(new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).getDay()) + ')'; };
      box.innerHTML = '<div style="color:#222;margin-bottom:2px"><b style="color:#6b3d8f">' + dd(r.today) + (r.week.no ? ' · ' + r.week.no + '주' : '') + '</b> <span style="color:#888">' + rng(r.week.from, r.week.to) + '</span></div>' +
        '<table style="width:100%;border-collapse:collapse;font-size:12px"><tr><th></th><th></th>' + gh('타겟', 3) + gh('전년', 2, LB) + '</tr>' +
        '<tr><th></th>' + th('매출') + th('금액', LN) + th('달성률') + th('남은 금액') + th('매출', LN + LB, '작년 같은 요일(364일 전)까지') + th('전년대비', LB, '작년 같은 요일까지와 비교') + '</tr>' +
        bar('오늘', d, 0) + bar('이번 주', r.week, 1) + bar('이번 달', r.month, 2) + '</table>' +
        (r.week.miss || !r.inMonth ? '<div style="color:#c62828">타겟이 비어 있는 날이 있어요 · 눌러서 엑셀 넣기</div>' : '') +
        (r.week.miss || !T.diary ? '' : '<div style="display:flex;gap:6px;align-items:center;margin-top:6px;padding-top:6px;border-top:1px solid #eee"><span title="어제까지 누계 · 업무일지에 붙여넣는 줄" style="flex:1;display:flex;flex-wrap:wrap;gap:2px 14px;font-size:12px">' + T.diary(r).split('  |  ').map(function (x) { return '<span style="white-space:nowrap;color:#888">' + x.replace(/ (-?[\d,]+)/, ' <b style="color:#222">$1</b>') + '</span>'; }).join('') + '</span>' +
          '<button data-dc="1" style="flex:none;width:56px;height:26px;padding:0;border:1px solid #6b3d8f;border-radius:6px;background:#6b3d8f;color:#fff;font:bold 12px \'Malgun Gothic\',sans-serif;cursor:pointer">복사</button></div>');
      if (T.other) (async function () { // 전년은 나중에 채움(메뉴가 늦게 뜨지 않게). 지난해 숫자는 안 바뀌니 이 창에서 한 번만 조회
        var L = { er: 1 };
        try {
          var a = T.add(r.week.from < r.month.from ? r.week.from : r.month.from, -364), b = T.add(r.today, -364), K = 'sewon_ly_' + a + b, V = null;
          try { V = JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) {}
          if (!V) { V = await T.other(a, b); if (Object.keys(V).length) try { sessionStorage.setItem(K, JSON.stringify(V)); } catch (e) {} }
          var sum = function (f) { var n = 0; for (var k = T.add(f, -364); k <= b; k = T.add(k, 1)) n += V[k] || 0; return n; };
          L = [V[b] || 0, sum(r.week.from), r.inMonth ? sum(r.month.from) : 0];
        } catch (e) {}
        [d, r.week, r.month].forEach(function (o, i) {
          var a = box.querySelector('[data-ly="' + i + '"]'), g = box.querySelector('[data-lg="' + i + '"]'); if (!a) return;
          a.textContent = L.er ? '-' : T.won(L[i]);
          if (L.er || !(L[i] > 0) || (!i && !o.s)) { g.textContent = '-'; return; } // 오늘 매출이 아직 없으면 전년대비는 비움
          var v = o.s / L[i] - 1; g.textContent = (v > 0 ? '+' : '') + T.pct(v); g.style.color = v >= 0 ? '#1a7f37' : '#c62828';
        });
      })();
      var cp = box.querySelector('[data-dc]');
      if (cp) cp.onclick = function (e) { e.stopPropagation(); cp.textContent = T.copy(D, T.diary(r)) ? '복사됨' : '실패'; };
    } catch (e) { box.textContent = '타겟 달성 · 매출을 불러오지 못했어요 (로그인 확인)'; }
  })();
})();
