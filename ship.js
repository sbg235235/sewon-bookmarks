// 택배 보내기: 받는 곳을 모아 일양로지스 라벨출력 '복수건' 양식(첨부2, 13칸)과 같은 엑셀을 만듦. 일양 프로그램에 넣고 출력하는 것은 직접
// 매장 주소·대표전화는 공개된 정보라 BASE에 적어 둠(개인 휴대폰은 적지 말 것). 고쳐 저장하면 이 PC(localStorage 'sewon_ship_book') 것이 먼저. 고객 정보는 저장하지 않고 세원을 새로고침하면 사라짐
(function () {
  var ID = 'sewon_ship', C = '#6b3d8f', KEY = 'sewon_ship_book', LIB = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', SRI = 'sha512-r22gChDnGvBylk90+2e/ycr3RVrDi8DIOkIGNhJlKfuyQM4tIRAI062MaV8sfjQKYVGjOBaZBOA87z+IhZE9DA==';
  var HEAD = ['수취고객명', '수취인', '수취인전화', '수취인휴대폰', '수취인우편번호', '수취인주소', '총중량', '상품명1', '수량1', '물품가격1', 'MEMO', '총수량', '고객주문번호'];
  var PRICE = '10000'; // 필수 칸이라 안내서 예시 값을 자동으로 넣음 (실제 상품 가격이 아님, 화면에는 안 보임)
  var BASE = {}, SHOPS = [
    ['롯데 본점', '02-2118-6078', '04533', '서울 중구 남대문로 81 롯데백화점 본점 1층 멀버리'],
    ['롯데 월드타워', '02-3213-2284', '05551', '서울 송파구 올림픽로 300 롯데백화점 에비뉴엘 월드타워점 2층 멀버리'],
    ['롯데 수원', '031-8066-0212', '16621', '경기도 수원시 권선구 세화로 134 롯데백화점 타임빌라스 수원점 2층 멀버리'],
    ['현대 판교', '031-5170-1155', '13529', '경기 성남시 분당구 판교역로146번길 20 현대백화점 판교점 2층 멀버리'],
    ['스타필드 하남', '031-8072-8485', '12942', '경기 하남시 미사대로 750 스타필드 하남점 2층 멀버리'],
    ['신세계 대전', '042-607-8105', '34126', '대전 유성구 엑스포로 1 신세계백화점 Art&Science점 1층 멀버리'],
    ['파주 아울렛', '031-960-2420', '10881', '경기 파주시 회동길 390 롯데프리미엄아울렛 파주점 1층 멀버리'],
    ['여주 아울렛', '031-880-1390', '12646', '경기 여주시 명품로 360 신세계프리미엄아울렛 여주점 214호 멀버리'],
    ['김포 아울렛', '031-8048-2169', '10135', '경기 김포시 고촌읍 아라육로152번길 100 현대프리미엄아울렛 김포점 1층 멀버리'],
    ['동부산 아울렛', '051-901-2392', '46084', '부산 기장군 기장읍 기장해안로 147 롯데프리미엄아울렛 동부산점 1층 멀버리'],
    ['서현사', '02-549-5034', '04780', '서울 성동구 성수이로7길 27 서울숲코오롱디지털타워2차 지층 106호', '서현사(성수본점)'],
    ['본사', '02-2018-1439', '06181', '서울 강남구 테헤란로98길 6-9 티아이타워 8층', '멀버리코리아 본사'],
    ['OS창고', '031-797-8875', '12783', '경기도 광주시 광남안로 16-4 (태전동)', '멀버리 OS창고']
  ].map(function (x) { BASE[x[0]] = { nm: x[4] || '멀버리 ' + x[0], ph: x[1], zip: x[2], ad: x[3] }; return x[0]; });
  function frames(w, a) { a = a || []; try { a.push(w); for (var i = 0; i < w.frames.length; i++) frames(w.frames[i], a); } catch (e) {} return a; }
  var all = frames(window.top), was = false, host = null, best = -1;
  all.forEach(function (w) { try { var o = w.document.getElementById(ID); if (o) { o.remove(); was = true; } } catch (e) {} });
  if (was) return;
  all.forEach(function (w) {
    try {
      if (!w.document.body || w.document.body.tagName !== 'BODY') return;
      var s = (w.innerWidth || 0) * (w.innerHeight || 0);
      if (w.frameElement && w.frameElement.tagName === 'IFRAME') s /= 100;
      if (/^mainframe$/i.test(w.name)) s *= 100;
      if (s > best) { best = s; host = w; }
    } catch (e) {}
  });
  host = host || window;
  var D = host.document, P = D.createElement('div'), I = '#' + ID;
  var S = window.top.__sewonShip = window.top.__sewonShip || { L: [], f: {}, shop: '', saved: '' }; // 다른 탭에 다녀와도 남음
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function book(v) { var b = {}; try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); b = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} return b; }
  P.id = ID;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:640px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);box-sizing:border-box;overflow:auto;z-index:2147483646;background:#fff;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222;text-align:left';
  var inp = function (k, ph, st) { return '<input data-f="' + k + '" placeholder="' + ph + '" autocomplete="off" style="' + (st || '') + '">'; };
  P.innerHTML = '<style>' + I + ' .bd{padding:10px 12px 12px}' + I + ' .r{display:flex;gap:6px;margin-top:6px;align-items:center}' + I + ' .c{display:flex;flex-wrap:wrap;gap:4px}' +
    I + ' input,' + I + ' textarea{box-sizing:border-box;height:28px;margin:0;padding:0 8px;border:1px solid #d8cfe2;border-radius:6px;background:#fff;color:#222;font:12px "Malgun Gothic",sans-serif;flex:1 1 0;min-width:0}' + I + ' textarea{display:block;width:100%;height:52px;padding:6px 8px;resize:vertical;line-height:18px}' +
    I + ' .bad{border-color:#c62828!important;background:#fff5f5!important}' +
    I + ' button{box-sizing:border-box;height:28px;margin:0;padding:0 10px;border:1px solid ' + C + ';border-radius:6px;background:#f5effa;color:' + C + ';font:bold 12px "Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer}' +
    I + ' button.m{background:' + C + ';color:#fff}' + I + ' .c button{height:26px;padding:0 9px;border-radius:13px;background:#fff}' + I + ' .c button.on{background:' + C + ';color:#fff;border:1px solid ' + C + '}' +
    I + ' .big{width:100%;height:38px;margin-top:10px}' + I + ' .h{margin:12px 0 5px;font-weight:bold;color:' + C + '}' + I + ' .s{color:#888;font-size:11px;font-weight:normal;line-height:17px}' + I + ' .er{color:#c62828;font-size:12px}' + I + ' .ok{color:#1a7f37;font-size:12px}' +
    I + ' .li{display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid #eee}' + I + ' .li>span:first-child{flex:1;min-width:0;line-height:17px;cursor:pointer}' + I + ' .x{color:#c62828;padding:0 6px;cursor:pointer}' + I + ' .nw{white-space:nowrap}</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="font-size:14px;flex:1">택배 보내기</b><span data-x style="cursor:pointer;font-size:18px">✕</span></div>' +
    '<div class="bd"><div class="h" style="margin-top:0">받는 매장·거래처 <span class="s">누르면 주소가 채워져요 · 바뀌면 고치고 [매장 주소 저장]</span></div><div class="c" data-shops></div>' +
    '<div class="h">고객에게 보낼 때 <span class="s">카톡·메일 글을 통째로 붙여넣으면 아래 칸에 나눠 넣어요</span></div><textarea data-t placeholder="홍길동 010-0000-0000 부산 부산진구 가야대로 772 1층"></textarea>' +
    '<div class="h">받는 곳 확인</div><div class="r" style="margin-top:0">' + inp('nm', '받는 분 (필수)') + inp('ph', '전화번호 (필수)') + '</div>' +
    '<div class="r">' + inp('zip', '우편번호 (필수)', 'flex:0 0 110px') + '<button data-a="zip">주소 검색</button>' + inp('ad', '주소 (필수) · 동·호수까지') + '</div><div data-zip style="display:none;margin-top:6px;height:320px;border:1px solid #d8cfe2;border-radius:6px;overflow:hidden"></div>' +
    '<div class="r">' + inp('it', '상품명 (안 적어도 돼요)') + inp('me', '배송 메모 (안 적어도 돼요)') + '</div>' +
    '<div class="r"><span data-m style="flex:1;min-width:0"></span><button data-a="shop" style="display:none">매장 주소 저장</button><button data-a="clr">칸 비우기</button><button data-a="add">목록에 담기</button></div><div data-l></div></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); }, F = {}, M = $('[data-m]'), T = $('[data-t]');
  P.querySelectorAll('[data-f]').forEach(function (i) { F[i.dataset.f] = i; i.value = S.f[i.dataset.f] || ''; });
  var say = function (t, c) { M.className = c || 's'; M.textContent = t || ''; };
  var set = function (o) { Object.keys(F).forEach(function (k) { F[k].value = o[k] || ''; F[k].classList.remove('bad'); }); keep(); };
  function keep() { Object.keys(F).forEach(function (k) { S.f[k] = F[k].value; }); }
  function tel(v) {
    var d = String(v).replace(/^\s*\+?82[-\s]?/, '0').replace(/\D/g, '').replace(/^00/, '0'); if (d.length === 8 && !/^1/.test(d)) d = '010' + d;
    if (/^1\d{7}$/.test(d)) return d.replace(/(\d{4})(\d{4})/, '$1-$2');
    var m = d.match(/^(02|0505|0\d{2})(\d{3,4})(\d{4})$/); return m ? m[1] + '-' + m[2] + '-' + m[3] : '';
  }

  // 글에서 이름·전화·우편번호·주소 나누기
  var AREA = /(?:서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충청?[북남]|전라?[북남]|경상?[북남]|충청|전라|경상|제주)(?:특별자치시|특별자치도|특별시|광역시|북도|남도|시|도)?(?=\s|[가-힣]+[시군구])/;
  var ROAD = /[가-힣]+(?:시|군|구)\s+[가-힣0-9]+/, LAB = '이\\s*름|성\\s*함|성\\s*명|받으?[는실]?\\s*(?:분|사람)|수\\s*[취령]\\s*인|고객명|수취고객명|연\\s*락\\s*처|전\\s*화(?:\\s*번호)?|휴대폰(?:\\s*번호)?|핸드폰(?:\\s*번호)?|우편\\s*번호|배송지|주\\s*소|배송\\s*메모|배송\\s*요청(?:\\s*사항)?|요청\\s*사항|메\\s*모';
  function parse(t) {
    var o = { nm: '', ph: '', zip: '', ad: '', me: '' }, name = '', rest = [], ad = [], on = false;
    t = t.replace(/\r/g, '').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\t/g, ' ').replace(/\u00a0/g, ' ');
    t = t.replace(/(?:\+?82[-\s]?)?\(?0?\d{1,3}\)?[-.\s]?\d{3,4}[-.\s]\d{4}(?!\d)|(^|[^\d])(01\d{8,9})(?!\d)/g, function (a, p, b) { var n = tel(b || a); if (!n) return a; if (!o.ph) o.ph = n; return (p || '') + ' '; });
    t.split('\n').forEach(function (l) {
      var m = l.match(new RegExp('^[\\s\\-·*\\[(]*(' + LAB + ')[\\s\\])]*[:：]?\\s*(.*)$')), k = m && (/[:：]/.test(l) || /^\s/.test(l.slice(l.indexOf(m[1]) + m[1].length)) || !m[2]) ? m[1].replace(/\s/g, '') : '', v = (k ? m[2] : l).trim(), z;
      if (k && /메모|요청/.test(k)) { o.me = v; on = false; return; }
      z = v.match(/[\[(]?\s*(?:우편\s*번호\s*[:：]?\s*)?(?:우\s*[)\]]?\s*)?(^|[^\d-])(\d{5})(?![\d-])\s*[\])]?/); if (z && !o.zip) { o.zip = z[2]; v = v.replace(z[0], z[1] === ' ' ? ' ' : '').replace(/^\s*[\])]/, '').trim(); }
      if (k && /주소|배송지/.test(k)) { if (v) ad.push(v); on = true; return; }
      if (k && !/전화|연락처|휴대폰|핸드폰|우편/.test(k)) { on = false; z = v.match(AREA); if (v && !name) name = (z ? v.slice(0, z.index) : v).replace(/[\s,/|·]+$/, ''); if (!z) return; v = v.slice(z.index); }
      if (!v) return;
      if (!o.me && !AREA.test(v) && /경비실|문\s*앞|부재\s*시/.test(v)) { o.me = v; return; }
      z = v.match(AREA) || (!ad.length && ROAD.test(v) && /\d/.test(v) ? v.match(ROAD) : null);
      if (z && !ad.length) { if (v.slice(0, z.index).trim()) rest.push(v.slice(0, z.index).trim()); ad.push(v.slice(z.index).trim()); on = true; return; }
      if (on && !k && (/\d+\s*(?:동|호|층|번지)|^\(|아파트|빌라|오피스텔|빌딩|타워|상가/.test(v))) { ad.push(v); return; }
      rest.push(v);
    });
    if (!name) rest.some(function (v) { var m = v.replace(/[,/·]/g, ' ').trim().match(/^([가-힣]{2,5}|[A-Za-z][A-Za-z .]{1,30})(?:\s*(?:고객)?\s*님)?(?:\s|$)/); if (m && !/^(안녕|감사|주소|택배|부탁|배송|네|넵)/.test(m[1])) { name = m[1]; return true; } });
    if (!name && ad.length) { var e = ad[ad.length - 1].match(/^(.*\d\s*(?:호|층))[\s,/]+([가-힣]{2,4})(?:\s*(?:고객)?\s*님)?\s*$/); if (e) { ad[ad.length - 1] = e[1]; name = e[2]; } } // '… 502호 홍길동' 순서
    o.nm = name.replace(/\s*(?:고객)?\s*님\s*$/, '').replace(/[,/]\s*$/, '').trim(); o.ad = ad.join(' ').replace(/\s+/g, ' ').replace(/^[,/\s]+|[,/\s]+$/g, '');
    return o;
  }
  T.oninput = function () {
    if (!T.value.trim()) return; var o = parse(T.value); S.shop = ''; o.it = F.it.value; set(o); /* 메모는 앞 사람 것이 남지 않게 새 글 것만 */ shops();
    var no = need(o); say(no.length ? '못 찾은 칸: ' + no.map(function (k) { return NM[k]; }).join(', ') + (no.indexOf('zip') >= 0 && o.ad ? ' · [주소 검색]을 누르세요' : '') : '다 채웠어요. 맞는지 보고 담으세요', no.length ? 'er' : 'ok');
  };
  var NM = { nm: '받는 분', ph: '전화번호', zip: '우편번호', ad: '주소' };
  function need(o) { return ['nm', 'ph', 'zip', 'ad'].filter(function (k) { var v = String(o[k] || '').trim(); return k === 'ph' ? !tel(v) : k === 'zip' ? !/^\d{5}$/.test(v) : !v; }); }
  function now() { var o = {}; Object.keys(F).forEach(function (k) { o[k] = F[k].value.replace(/\s+/g, ' ').trim(); }); return o; }
  function check() { // 필수 칸이 비었으면 빨갛게. 괜찮으면 값을 돌려줌
    var o = now(), no = need(o); Object.keys(F).forEach(function (k) { F[k].classList.toggle('bad', no.indexOf(k) >= 0); });
    if (no.length) { say(no.map(function (k) { return NM[k]; }).join(', ') + (no.length === 1 && no[0] === 'zip' ? ' 5자리를 넣어 주세요' : ' 칸을 확인해 주세요'), 'er'); F[no[0]].focus(); return null; }
    o.ph = tel(o.ph); return o;
  }
  Object.keys(F).forEach(function (k) {
    F[k].oninput = function () { F[k].classList.remove('bad'); keep(); };
    F[k].onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); act.add(); } };
  });
  F.ph.onblur = function () { var v = tel(F.ph.value); if (v) { F.ph.value = v; keep(); } };
  T.onkeydown = function (e) { e.stopPropagation(); };

  function shops() {
    $('[data-shops]').innerHTML = SHOPS.map(function (n) { return '<button data-shop="' + n + '" class="' + (S.shop === n ? 'on' : '') + '">' + n + '</button>'; }).join('');
    $('[data-a=shop]').style.display = S.shop ? '' : 'none';
  }
  function pick(n, it, me) {
    S.shop = n; T.value = ''; set(Object.assign({}, book()[n] || BASE[n], { it: it, me: me })); shops(); say('매장 주소를 채웠어요. 맞으면 담으세요', 'ok');
  }
  function list() {
    var L = S.L;
    $('[data-l]').innerHTML = (L.length ? '<div class="h">보낼 목록 ' + L.length + '건 <span class="s">누르면 다시 고칠 수 있어요</span></div>' + L.map(function (x, i) {
      return '<div class="li"><span data-ed="' + i + '"><b>' + esc(x.nm) + '</b> <span class="nw">' + esc(x.ph) + '</span>' + (x.it ? ' · ' + esc(x.it) : '') + '<br><span class="s">(' + esc(x.zip) + ') ' + esc(x.ad) + (x.me ? ' · ' + esc(x.me) : '') + '</span></span><span class="x" data-del="' + i + '" title="빼기">✕</span></div>';
    }).join('') : '') +
      '<button class="m big" data-a="save">일양용 엑셀 저장' + (L.length ? ' (' + L.length + '건)' : '') + '</button>' +
      (S.saved ? '<div class="ok" style="margin-top:6px">' + esc(S.saved) + ' 저장했어요 ✓ <span class="s">같은 파일을 두 번 넣으면 송장이 또 생겨요. 새로 담으면 이 목록은 비워져요.</span></div>' : '') +
      '<div class="r"><button data-a="open" title="처음 한 번 일양열기_등록 파일을 실행한 PC에서만 열려요">일양 프로그램 열기</button><span class="s" style="flex:1">' + (S.saved ? '누르면 파일 위치도 복사돼요 · 찾아보기 창의 파일 이름 칸에 Ctrl+V' : '일양이 깔린 매장 PC에서만 열려요') + '</span></div>' +
      '<div class="s" style="margin-top:6px">일양 프로그램: 운송장 등록/출력 → 복수건 → 찾아보기로 저장한 파일 선택 → 유효성체크 → 출력</div>';
  }
  function lib() {
    if (host.XLSX) return Promise.resolve(host.XLSX);
    return new Promise(function (ok, no) { var s = D.createElement('script'); s.charset = 'utf-8'; s.src = LIB; s.integrity = SRI; s.crossOrigin = 'anonymous'; s.onload = function () { ok(host.XLSX); }; s.onerror = no; D.head.appendChild(s); });
  }
  var act = {
    add: function () { // 저장을 마친 목록은 새로 담을 때 비움
      var o = check(); if (!o) return false; if (S.saved) { S.L = []; S.saved = ''; }
      S.L.push(o); S.shop = ''; T.value = ''; set({}); shops(); list(); say(o.nm + ' 담았어요', 'ok'); return true;
    },
    clr: function () { S.shop = ''; T.value = ''; set({}); shops(); say(''); },
    shop: function () {
      var o = check(), b = book(); if (!o || !S.shop) return; b[S.shop] = { nm: o.nm, ph: o.ph, zip: o.zip, ad: o.ad }; b = book(b); shops();
      if (b[S.shop] && b[S.shop].ad === o.ad) say(S.shop + ' 주소를 저장했어요', 'ok'); else say('이 PC에 저장하지 못했어요', 'er');
    },
    zip: function () { // 카카오 우편번호 서비스(무료, 키 없음)
      var z = $('[data-zip]'); if (z.style.display !== 'none') { z.style.display = 'none'; z.innerHTML = ''; return; }
      z.style.display = ''; z.textContent = '주소 검색 여는 중…';
      var go = function () {
        var K = (host.kakao && host.kakao.Postcode) || (host.daum && host.daum.Postcode); if (!K) return fail(); z.innerHTML = '';
        new K({ width: '100%', height: '100%', oncomplete: function (d) {
          var more = F.ad.value.match(/(?:\d+\s*동\s*)?\d+\s*호.*$|\d+\s*층.*$/); // 적어 둔 동·호수는 살림
          F.zip.value = d.zonecode; F.ad.value = (d.roadAddress || d.address) + ' ' + (more ? more[0] : ''); F.zip.classList.remove('bad'); F.ad.classList.remove('bad'); keep(); z.style.display = 'none'; z.innerHTML = '';
          F.ad.focus(); F.ad.setSelectionRange(F.ad.value.length, F.ad.value.length); say(more ? '주소를 넣었어요. 동·호수를 확인하세요' : '뒤에 동·호수나 층을 적어 주세요');
        } }).embed(z, { q: F.ad.value.replace(/,.*$/, '').replace(/\s*(?:\d+\s*동\s*)?\d+\s*호.*$|\s*\d+\s*층.*$/, '').trim() });
      }, fail = function () { z.style.display = 'none'; z.innerHTML = ''; say('주소 검색을 못 열었어요. 우편번호를 직접 넣어 주세요', 'er'); };
      if ((host.kakao && host.kakao.Postcode) || (host.daum && host.daum.Postcode)) return go();
      var s = D.createElement('script'); s.charset = 'utf-8'; s.src = 'https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js'; s.onload = go; s.onerror = fail; D.head.appendChild(s);
    },
    open: function () { // PC에 등록한 주소(sewon-ilyang:)로 프로그램만 엶. 아무 값도 넘기지 않음. 세원 화면이 안 넘어가게 숨은 창에서 부름
      if (S.saved) { var t = D.createElement('textarea'); t.value = '%USERPROFILE%\\Downloads\\' + S.saved; t.style.cssText = 'position:fixed;top:0;left:-9999px'; D.body.appendChild(t); t.select(); try { D.execCommand('copy'); } catch (e) {} t.remove(); }
      var f = D.createElement('iframe'); f.style.display = 'none'; D.body.appendChild(f); f.src = 'sewon-ilyang:open'; setTimeout(function () { f.remove(); }, 8000);
      say('확인 창이 뜨면 [열기]를 누르세요. 안 열리면 일양열기_등록 파일을 먼저 실행하세요');
    },
    save: async function (b) {
      var o = now(), any = o.nm || o.ph || o.ad; if (any && !act.add()) return; // 담지 않은 칸이 있으면 같이 담음
      if (!S.L.length) return say('받는 곳을 먼저 넣어 주세요', 'er');
      b = $('[data-a=save]'); b.disabled = true; b.textContent = '만드는 중…';
      try {
        var X = await lib(), ws = X.utils.aoa_to_sheet([HEAD].concat(S.L.map(function (x) { return [x.nm, '', x.ph, '', x.zip, x.ad, '1', x.it, '', PRICE, x.me, '1', ''].map(function (v) { return v || null; }); }))), n = new Date(), z = function (v) { return ('0' + v).slice(-2); };
        Object.keys(ws).forEach(function (k) { if (k[0] !== '!') { ws[k].t = 's'; ws[k].z = '@'; } }); ws['!cols'] = HEAD.map(function (h, i) { return { wch: i === 5 ? 50 : 14 }; });
        var wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Sheet1');
        var u = X.write(wb, { type: 'array', bookType: 'xlsx', bookSST: true }), nm = '일양택배_' + n.getFullYear() + z(n.getMonth() + 1) + z(n.getDate()) + '_' + z(n.getHours()) + z(n.getMinutes()) + '_' + S.L.length + '건.xlsx';
        var url = host.URL.createObjectURL(new host.Blob([u], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })), a = D.createElement('a'); a.href = url; a.download = nm; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { try { host.URL.revokeObjectURL(url); } catch (e) {} }, 60000);
        S.saved = nm; say('');
      } catch (e) { say('엑셀을 만들지 못했어요. 인터넷을 확인하고 다시 눌러 주세요', 'er'); }
      list(); if (S.saved) P.scrollTop = P.scrollHeight;
    }
  };
  P.onclick = function (e) {
    var q = function (s) { return e.target.closest(s); }, b;
    if (q('[data-x]')) { P.remove(); return; }
    if ((b = q('[data-shop]'))) { pick(b.dataset.shop, F.it.value, F.me.value); return; }
    if ((b = q('[data-del]'))) { S.L.splice(+b.dataset.del, 1); if (!S.L.length) S.saved = ''; list(); return; }
    if ((b = q('[data-ed]'))) { var o = now(); if ((o.nm || o.ad) && !act.add()) return; var x = S.L.splice(+b.dataset.ed, 1)[0]; S.saved = ''; S.shop = ''; set(x); shops(); list(); say('고치고 다시 담으세요'); return; }
    if ((b = q('[data-a]')) && !b.disabled) act[b.dataset.a](b);
  };
  shops(); list();
  if (S.go) { var g = S.go; S.go = null; if (g.shop) pick(g.shop, g.it, ''); else { S.shop = ''; set({ it: g.it }); shops(); say('받는 매장을 골라 주세요', 'er'); } } // 요청 답장에서 넘어온 것
})();
