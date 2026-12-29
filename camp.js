// 행사 문자: 바이백·신상품처럼 가끔 보내는 문자. 구매 기간·상품으로 고객을 추려(전화번호 기준 한 명으로 합침) QR로 한 명씩 보내고, 누구에게 보냈는지 기록
// 고객 정보·기록은 이 PC의 이 브라우저(localStorage sewon_camp)에만 저장. 저장소나 인터넷에 올리지 말 것. 세원에는 판매내역(P01031FR) 조회만
(async function () {
  var ID = 'sewon_camp', KEY = 'sewon_camp', C = '#6b3d8f', RAW = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/';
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
  P.id = ID;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:640px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);box-sizing:border-box;overflow:auto;z-index:2147483646;background:#fff;' +
    'border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222';
  P.innerHTML = '<style>' +
    I + ' [data-b] button{box-sizing:border-box;height:28px;padding:0 10px;border:1px solid ' + C + ';border-radius:6px;background:#f5effa;color:' + C + ';font:bold 12px "Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer}' +
    I + ' [data-b] button.m,' + I + ' [data-b] button.on{background:' + C + ';color:#fff}' + I + ' [data-b] button.w{height:38px;flex:1 1 0;padding:0 4px}' + I + ' button:disabled{opacity:.4;cursor:default}' +
    I + ' .tps{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:8px}' + I + ' [data-b] .tps button{flex:1 1 0;min-width:0;height:auto;padding:4px;display:flex;flex-direction:column;align-items:center;gap:4px}' + I + ' .tps img{width:100%;aspect-ratio:1;object-fit:contain;border-radius:3px;background:#f6f6f6}' +
    I + ' .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px}' + I + ' .row>.l{width:60px;flex:none;font-weight:bold;color:' + C + '}' +
    I + ' [data-b] input,' + I + ' select{box-sizing:border-box;height:28px;padding:0 6px;border:1px solid #d8cfe2;border-radius:6px;background:#fff;font:12px "Malgun Gothic",sans-serif}' +
    I + ' textarea{width:100%;box-sizing:border-box;height:190px;margin-top:6px;padding:8px;border:1px solid #d8cfe2;border-radius:6px;font:12px/1.5 "Malgun Gothic",sans-serif;resize:vertical}' +
    I + ' .sub{color:#777;font-size:12px}' + I + ' .er{color:#c62828;margin-top:8px}' + I + ' .ok{color:#1a7f37}' + I + ' .lk{color:#888;font-size:12px;text-decoration:underline;cursor:pointer;white-space:nowrap}' +
    I + ' .bx{border:1px solid #d8cfe2;border-radius:8px;padding:10px;margin-top:10px}' + I + ' .hd{display:flex;gap:8px;align-items:center}' + I + ' .hd>b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:' + C + ';font-size:14px}' +
    I + ' .g{display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid #eee;margin-top:6px}' + I + ' .g>span:first-child{flex:1;min-width:0}' +
    I + ' .pp{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px solid #eee;line-height:18px}' + I + ' .pp>span:first-child{flex:1;min-width:0}' + I + ' .pp b,' + I + ' .nw{white-space:nowrap}' +
    I + ' .list{max-height:300px;overflow:auto;border-top:1px solid #eee;margin-top:8px}' + I + ' .tag{color:#b26a00;font-size:12px}' +
    I + ' .ov{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:5}' + I + ' .ov>div{background:#fff;padding:14px 20px;border-radius:12px;text-align:center;max-height:calc(100vh - 20px);overflow:auto;box-sizing:border-box;width:460px;max-width:calc(100vw - 20px)}' +
    I + ' .ov img{display:block;margin:6px auto;width:min(380px,calc(100vh - 250px),calc(100vw - 80px));height:auto;image-rendering:pixelated}' +
    I + ' .mq{display:flex;gap:14px;align-items:center;justify-content:center}' + I + ' .mq img{margin:6px 0;flex:none;width:min(380px,calc(100vh - 305px),calc(100vw - 230px))}' + I + ' .ck{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;justify-content:center;margin-top:4px;font-size:12px;color:#555;white-space:nowrap}' + I + ' .ck label{display:flex;align-items:center;gap:3px;cursor:pointer}' + I + ' .ck input[type=checkbox]{width:14px;height:14px;margin:0}' + I + ' .ck label+.lk{margin-left:-5px;text-decoration:none;font-size:11px}' + I + ' .nm{text-align:left;line-height:17px;font-size:12px;white-space:nowrap}' + I + ' .nm>[data-q]{cursor:pointer;overflow:hidden;text-overflow:ellipsis;max-width:150px}' +
    I + ' .pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:6px;margin-top:8px;max-height:calc(100vh - 330px);min-height:200px;overflow:auto}' + I + ' .pg>div{position:relative;border:2px solid #eee;border-radius:8px;padding:2px 2px 4px;text-align:center;cursor:pointer;font-size:11px;white-space:nowrap;overflow:hidden}' + I + ' .pg>div.on{border-color:' + C + ';background:#f5effa}' + I + ' .pg img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;object-position:bottom;border-radius:6px;background:#f3f1f5}' + I + ' .pg span{display:block;font-size:11px;overflow:hidden;text-overflow:ellipsis}' + I + ' .pg .nm2{color:#555}' + I + ' .pg .no{opacity:.35}' + I + ' .pg p{grid-column:1/-1;padding:20px;text-align:center}' + I + ' .pg i{position:absolute;top:5px;left:5px;width:20px;height:20px;line-height:20px;border-radius:50%;background:' + C + ';color:#fff;font-style:normal;font-weight:bold}' +
    '</style><div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="font-size:14px;flex:1">행사 문자</b><span data-x style="cursor:pointer;font-size:18px">✕</span></div>' +
    '<div data-b style="padding:4px 12px 12px"></div><input data-file type="file" accept=".json" style="display:none">';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); }, B = $('[data-b]');
  $('[data-x]').onclick = function () { P.remove(); };

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var num = function (s) { return +(String(s || '').replace(/[^\d-]/g, '') || 0) || 0; }, p2 = function (n) { return ('0' + n).slice(-2); };
  var fmt = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }, par = function (s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); };
  var add = function (s, n) { var d = par(s); d.setDate(d.getDate() + n); return fmt(d); }, now = function () { return fmt(new Date()); }, sd = function (s) { return s ? (s.slice(0, 4) === now().slice(0, 4) ? '' : s.slice(2, 4) + '/') + +s.slice(5, 7) + '/' + +s.slice(8, 10) : ''; };
  var tel = function (p) { return p.length === 11 ? p.slice(0, 3) + '-' + p.slice(3, 7) + '-' + p.slice(7) : p.slice(0, 3) + '-' + p.slice(3, 6) + '-' + p.slice(6); };
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }, isD = function (s) { return /^\d{4}-\d\d-\d\d$/.test(s || ''); };

  // 저장: 바꿀 때마다 먼저 새로 읽어서, 창을 두 개 띄워도 기록이 지워지지 않게 함
  // {c:[{id,name,text,at,g:[{id,label,at,p:[{ph,nm,d,it}]}],sent:{번호:날짜}}], no:{번호:{nm,d}}}
  function load() {
    var s = localStorage.getItem(KEY); if (!s) return { c: [], no: {} };
    var d = JSON.parse(s); if (!d || !Array.isArray(d.c) || !d.no) throw 0; return d;
  }
  function mut(f) { var d = load(); f(d); localStorage.setItem(KEY, JSON.stringify(d)); return d; }
  var find = function (d, id) { return d.c.filter(function (c) { return c.id === id; })[0]; }, grp = function (c, id) { return c.g.filter(function (g) { return g.id === id; })[0]; };
  var left = function (d, c, g) { return g.p.filter(function (p) { return !c.sent[p.ph] && !d.no[p.ph]; }); }, cnt = function (c, g) { return g.p.filter(function (p) { return c.sent[p.ph]; }).length; };
  function guard(f) { return async function () { try { return await f.apply(null, arguments); } catch (e) { fail(e); } }; }
  function fail(e) {
    var o = $('.fail'); if (o) o.remove(); o = D.createElement('div'); o.className = 'er fail';
    o.textContent = typeof e === 'string' ? e : e && /quota/i.test(e.name + e.message) ? '저장 공간이 부족해서 저장하지 못했어요. 백업한 뒤 오래된 문자를 지워 주세요.' : '저장된 기록을 읽거나 쓰지 못했어요. 이 화면을 캡처해 주세요.'; B.insertBefore(o, B.firstChild); P.scrollTop = 0;
  }

  var FOOT = '\n\nT. 051-810-3158\nM. 010-5177-7824\n주소: 부산 부산진구 가야대로 772 롯데백화점 부산본점 1층 멀버리\n[영업시간]\n월~목: 10:30 ~ 20:00\n금~일, 공휴일: 10:30 ~ 20:30', HOLE = '(여기에 내용을 적어 주세요)';
  // 업무일지 한 줄: '2022-06-11 ~ 2022-10-31 80명 시즌오프임박, 바이백 LMS'. 오늘 보낸 사람이 있으면 오늘 인원만, 없으면 그 명단에서 보낸 전체
  var memo = function (c) { return c.memo || (c.id === 'past202612' ? '시즌오프 임박, 바이백 LMS' : c.name.replace(/^\d+월\s*/, '').replace(/\s*·\s*/g, ', ') + ' LMS'); };
  function span(g) { // 예전 명단은 이름(2022.06.11~10.31 구매, 2023년 구매)에서 기간을 읽음
    if (isD(g.f) && isD(g.t)) return g.f + ' ~ ' + g.t;
    if (g.w || /^\d+일차 /.test(g.label)) return g.w || oldDay(g);
    var m = g.label.match(/^(\d{4})\.(\d\d)\.(\d\d)~(?:(\d{4})\.)?(\d\d)\.(\d\d)/); if (m) return m[1] + '-' + m[2] + '-' + m[3] + ' ~ ' + (m[4] || m[1]) + '-' + m[5] + '-' + m[6];
    if (/^직접/.test(g.label)) return '개별 고객'; m = g.label.match(/^(\d{4})년/); return m ? m[1] + '-01-01 ~ ' + m[1] + '-12-31' : g.label;
  }
  // 조건 붙여넣기로 만든 날짜별 명단: '2025-01-01 ~ 2026-12-28 가방(베이스워터 등), 지갑·소품 구매 고객'. L: [{ f 시작일, t 끝일, k 상품 구분, q 검색어 }]
  var KO = { BAYSWATER: '베이스워터', ALEXA: '알렉사', LILY: '릴리', DARLEY: '달링', AMBERLEY: '앰벌리', ISLINGTON: '이즐링턴', ANTONY: '안토니', IRIS: '아이리스', ROXANNE: '록산느' };
  function target(L) {
    var f = L.map(function (x) { return x.f; }).sort()[0], t = L.map(function (x) { return x.t; }).sort().pop(), T = [];
    [['bag', '가죽가방'], ['allbag', '가방'], ['slg', '지갑·소품'], ['', '전체 상품']].forEach(function (k) {
      var X = L.filter(function (x) { return x.k === k[0]; }), N = X.filter(function (x) { return x.q; }).map(function (x) { return KO[x.q.toUpperCase()] || x.q; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
      if (X.length) T.push(X.every(function (x) { return x.q; }) ? N.join('·') : k[1] + (N.length ? '(' + N.join('·') + ' 등)' : ''));
    });
    return f + ' ~ ' + t + ' ' + T.join(', ') + ' 구매 고객';
  }
  function oldDay(g) { // 조건을 함께 저장하기 전(2026-12-28)에 만든 명단은 고객별 구매일·상품명으로 되짚음
    if (!g.p.length || !g.p.every(function (p) { return isD(p.d); })) return g.label; var Y = g.at.slice(0, 4);
    return target(g.p.map(function (p) { var y = p.d.slice(0, 4), m = y === Y && p.it.match(/bayswater|alexa/i); return { f: y + '-01-01', t: y === Y ? g.at : y + '-12-31', k: kind('slg', { c: (p.it.match(/[A-Z]{2}\d{4}\/\w+/) || [''])[0], n: p.it.split(', ')[0].replace(/^[\d\/]+ /, '') }) ? 'slg' : 'allbag', q: m ? /bayswater/i.test(p.it) ? 'Bayswater' : 'Alexa' : '' }; }));
  }
  function diary(c, g) { var t = now(), n = g.p.filter(function (p) { return c.sent[p.ph] === t; }).length || cnt(c, g); return span(g) + ' ' + n + '명 ' + (g.m || memo(c)); } // g.m: 다 보낸 뒤 일지 문구를 바꿔도 예전 문구 유지
  // 주간보고: 한 주(일~토)에 보낸 것을 명단별로 합침. 두 명단에 겹친 사람은 나중 명단에서 한 번만 셈
  function weekly(d, k) {
    var t = now(), a = add(t, -new Date(t + 'T00:00:00').getDay() - 7 * k), b = add(a, 6), n = 0, L = [], sl = function (v) { return +v.slice(5, 7) + '/' + +v.slice(8); };
    d.c.forEach(function (c) {
      var seen = {}, X = []; c.g.slice().reverse().forEach(function (g) {
        var m = g.p.filter(function (p) { var s = c.sent[p.ph]; if (!s || s < a || s > b || seen[p.ph]) return false; return seen[p.ph] = 1; }).length;
        if (m) { n += m; X.unshift({ s: span(g), m: m, o: (g.m || memo(c)).replace(/\s*LMS$/, '') }); }
      }); L = L.concat(X);
    });
    var O = L.map(function (x) { return x.o; }).filter(function (v, i, z) { return z.indexOf(v) === i; }), k = calls()[a] || '', how = /^\d+$/.test(k) ? (+k ? 'LMS, 콜링 ' + +k + '명' : 'LMS') : k ? 'LMS, 콜링' : 'LMS';
    return { n: n, a: a, k: k, w: sl(a) + '~' + sl(b), tx: (O.length && O.every(function (o) { return /바이백/.test(o); }) ? '바이백 ' : '') + '고객 CRM (' + how + ') 총 ' + n + '명 (' + sl(a) + '~' + sl(b) + ')\n' +
      L.map(function (x) { return '· ' + x.s + (/^\d{4}-/.test(x.s) && !/구매 고객$/.test(x.s) ? ' 구매 고객 ' : ' ') + x.m + '명' + (O.length > 1 ? ' - ' + x.o : ''); }).join('\n') + (O.length === 1 ? '\n· 내용: ' + O[0] + ' 안내' : '') };
  }
  function calls() { try { return JSON.parse(localStorage.getItem('sewon_camp_call') || '{}') || {}; } catch (e) { return {}; } } // 주별 콜링 { 일요일 날짜: '5' 또는 인원을 모르면 아무 글자 }. 직접 적은 주에만 보고에 들어감
  var WK = 0; // 0 이번 주, 1 지난주
  function when(c, g) { // 보낸 날: 하루면 2026-12-21, 며칠이면 2026-12-21 ~ 2026-12-23
    var L = g.p.map(function (p) { return c.sent[p.ph]; }).filter(Boolean).sort(); return !L.length ? '' : L[0] + (L[0] === L[L.length - 1] ? '' : ' ~ ' + L[L.length - 1]);
  }
  function copy(b, v) {
    var x = D.createElement('textarea'), ok = false, t = b.dataset.t || (b.dataset.t = b.textContent); x.value = v; x.style.cssText = 'position:fixed;top:0;left:-999px'; D.body.appendChild(x); x.select();
    try { ok = D.execCommand('copy'); } catch (e) {} x.remove(); b.textContent = ok ? '복사됨 ✓' : '복사 실패'; setTimeout(function () { b.textContent = t; }, 1500);
  }
  var act = {}, F = null, PV = null, busy = false; // F 고른 조건, PV 뽑은 명단

  // 다 보냈고 오늘 보낸 것이 아닌 명단은 한 줄로 접어 둠. 펼친 상태는 창을 닫을 때까지 기억
  var OPEN = {};
  function fold(c, d, f) {
    var t = now(), old = function (g) { return !left(d, c, g).length && !g.p.some(function (p) { return c.sent[p.ph] === t; }); }, O = c.g.filter(old), N = c.g.filter(function (g) { return !old(g); }), u = {};
    O.forEach(function (g) { g.p.forEach(function (p) { if (c.sent[p.ph]) u[p.ph] = 1; }); });
    return (O.length ? '<details data-fold="' + c.id + '"' + (OPEN[c.id] ? ' open' : '') + ' style="border-top:1px solid #eee;margin-top:6px;padding-top:6px"><summary style="cursor:pointer" class="sub">지난 발송 ' + O.length + '개 · ' + Object.keys(u).length + '명 <b class="ok">완료 ✓</b></summary>' + O.map(f).join('') + '</details>' : '') + N.map(f).join('');
  }
  P.addEventListener('toggle', function (e) { var k = e.target.dataset && e.target.dataset.fold; if (k) OPEN[k] = e.target.open; }, true);

  // ── 첫 화면: 문자별 기록
  function home() {
    var d = load(), nos = Object.keys(d.no);
    B.innerHTML = '<div class="row"><button class="m w" data-a="new">＋ 새 문자 만들기</button><button class="w" data-a="pic">상품 사진 만들기</button></div>' +
      (d.c.length ? d.c.slice().reverse().map(function (c) {
        return '<div class="bx"><div class="hd"><b>' + esc(c.name) + '</b><span class="sub nw">보냄 ' + Object.keys(c.sent).length + '명</span><button data-a="pick" data-c="' + c.id + '">＋ 고객 추리기</button></div>' +
          (c.g.length ? fold(c, d, function (g) {
            var s = cnt(c, g), l = left(d, c, g).length;
            return '<div class="g"><span>' + esc(g.label) + '<br><span class="sub">' + (l ? (s ? '<b>' + when(c, g) + '</b> · ' : '') + g.p.length + '명 중 <b>' + s + '명</b> 보냄 · ' + l + '명 남음' : '<b class="ok">완료 ✓</b> ' + (s ? '<b>' + when(c, g) + '</b> · ' : '') + s + '명 보냄') + (s ? ' · <span class="lk" data-a="dia" data-c="' + c.id + '" data-g="' + g.id + '" title="' + esc(diary(c, g)) + '">일지 복사</span>' : '') + '</span></span>' +
              '<button data-a="list" data-c="' + c.id + '" data-g="' + g.id + '">명단</button><button class="m" data-a="send" data-c="' + c.id + '" data-g="' + g.id + '"' + (l ? '' : ' disabled') + '>QR 보내기</button></div>';
          }) : '<div class="sub" style="margin-top:6px">아직 추린 고객이 없어요.</div>') +
          '<div style="margin-top:6px;text-align:right"><span class="lk" data-a="next" data-c="' + c.id + '" style="float:left;color:' + C + '">다음 기간 추천</span>' + (Object.keys(c.sent).length ? '<span class="lk" data-a="res2" data-c="' + c.id + '" style="float:left;margin-left:12px;color:' + C + '">구매 확인</span>' : '') + '<span class="lk" data-a="edit" data-c="' + c.id + '">문구 보기·수정</span> &nbsp; <span class="lk" data-a="delc" data-c="' + c.id + '">지우기</span></div></div>';
      }).join('') : '<div class="bx sub" style="text-align:center;line-height:1.8">아직 만든 문자가 없어요.<br>예) 12월 바이백, 1월 신상품<br><br>전에 보낸 기록이 있었는데 비어 보이면, 새로 보내지 말고 평소 쓰던 브라우저로 열거나 아래 백업 불러오기를 눌러 주세요.</div>') +
      (d.c.some(function (c) { return Object.keys(c.sent).length; }) ? (function (w) {
        return '<div class="bx"><div class="hd"><b>주간보고</b><button data-a="wk" data-k="1"' + (WK ? ' class="m"' : '') + '>지난주</button><button data-a="wk" data-k="0"' + (WK ? '' : ' class="m"') + '>이번 주</button><button data-a="wkc"' + (w.n ? '' : ' disabled') + '>합계 복사</button></div>' +
          (w.n ? '<div class="row" style="margin-top:8px"><span class="l">콜링</span><input data-call maxlength="6" value="' + esc(w.k) + '" placeholder="5 또는 ㅇ" style="width:100px"><span class="sub">전화한 인원, 모르면 ㅇ (없으면 비워 두세요)</span></div>' : '') +
          '<div data-wk class="sub" style="margin-top:6px;white-space:pre-wrap;line-height:1.6">' + (w.n ? esc(w.tx) : w.w + '에 보낸 문자가 없어요.') + '</div></div>';
      })(weekly(d, WK)) : '') +
      (nos.length ? '<details class="sub" style="margin-top:10px"><summary style="cursor:pointer">수신 거부 ' + nos.length + '명</summary>' + nos.map(function (p) { return '<div class="pp"><span>' + esc(d.no[p].nm) + ' ' + tel(p) + '</span><span class="lk" data-a="unno" data-p="' + p + '">해제</span></div>'; }).join('') + '</details>' : '') +
      '<div class="sub" style="margin-top:12px">기록은 이 PC의 이 브라우저에만 저장돼요 · <span class="lk" data-a="csv">엑셀로 저장</span> · <span class="lk" data-a="bak">백업 파일</span> · <span class="lk" data-a="res">백업 불러오기</span></div>';
  }
  act.home = home;
  act.wk = function (b) { WK = +b.dataset.k; var y = P.scrollTop; home(); P.scrollTop = y; };
  P.addEventListener('input', function (e) {
    if (!e.target.matches || !e.target.matches('[data-call]')) return; var d = load(), a = weekly(d, WK).a, k = calls(), v = e.target.value.trim().replace(/\s*(명|콜링)$/, ''); if (v) k[a] = v; else delete k[a];
    try { localStorage.setItem('sewon_camp_call', JSON.stringify(k)); } catch (x) {} $('[data-wk]').textContent = weekly(d, WK).tx;
  });
  act.wkc = function (b) { copy(b, weekly(load(), WK).tx); };
  act.dia = function (b) { var c = find(load(), b.dataset.c); copy(b, diary(c, grp(c, b.dataset.g))); };

  // ── 문자 이름·문구
  function edit(c) {
    B.innerHTML = '<div class="row"><span class="l">문자 이름</span><input data-n maxlength="40" value="' + esc(c ? c.name : '') + '" placeholder="예) 12월 바이백" style="flex:1"></div>' +
      '<div class="row"><span class="l">일지 문구</span><input data-me maxlength="60" value="' + esc(c ? memo(c) : '') + '" placeholder="예) 시즌오프임박, 바이백 LMS (안 적으면 문자 이름으로)" style="flex:1"></div>' +
      '<textarea data-t></textarea><div class="sub" data-len></div>' +
      '<div class="sub">사진은 QR로 안 넘어가요. 문자 앱이 열리면 직접 붙여 주세요.<br>행사·할인 안내는 (광고) 표시와 수신거부 안내가 필요할 수 있으니 본사 기준을 확인해 주세요.</div>' +
      '<div class="row"><button class="m w" data-a="save" data-c="' + (c ? c.id : '') + '">저장</button><button class="w" data-a="home">돌아가기</button></div>';
    var t = $('[data-t]'), len = function () { var n = new TextEncoder().encode(t.value).length; $('[data-len]').innerHTML = n > 1600 ? '<span class="er">문구가 길어서 QR이 잘 안 찍힐 수 있어요. 조금 줄여 주세요.</span>' : t.value.length + '자'; };
    t.value = c ? c.text : '안녕하세요, 고객님.\n멀버리 롯데부산본점입니다.\n\n' + HOLE + '\n\n감사합니다 😊' + FOOT; t.oninput = len; len();
  }
  act['new'] = function () { edit(null); };
  act.edit = function (b) { edit(find(load(), b.dataset.c)); };
  act.save = function (b) {
    var n = $('[data-n]').value.trim(), t = $('[data-t]').value.trim(), id = b.dataset.c, me = $('[data-me]').value.trim();
    if (!n) return fail('문자 이름을 적어 주세요.'); if (!t || t.indexOf(HOLE) >= 0) return fail('문구에 내용을 적어 주세요.');
    if (new TextEncoder().encode(t).length > 2300) return fail('문구가 너무 길어서 QR로 만들 수 없어요. 줄여 주세요.');
    if (load().c.some(function (c) { return c.name === n && c.id !== id; })) return fail('같은 이름의 문자가 이미 있어요. 이어서 보내려면 그 문자에서 고객 추리기를 눌러 주세요.');
    var nid = id || uid();
    mut(function (d) { var c = find(d, id); if (c) { if (memo(c) !== me) c.g.forEach(function (g) { if (!g.m && cnt(c, g) && !left(d, c, g).length) g.m = memo(c); }); c.name = n; c.text = t; c.memo = me; } else d.c.push({ id: nid, name: n, text: t, memo: me, at: now(), g: [], sent: {} }); });
    if (id) home(); else pick(nid);
  };
  function twice(b, f) { // 지우기는 두 번 눌러야 됨
    if (b.dataset.sure) return f(); var t = b.textContent; b.dataset.sure = 1; b.textContent = '한 번 더 누르면 돼요'; b.style.color = '#c62828';
    setTimeout(function () { delete b.dataset.sure; b.textContent = t; b.style.color = ''; }, 3000);
  }
  act.delc = function (b) { twice(b, function () { mut(function (d) { d.c = d.c.filter(function (c) { return c.id !== b.dataset.c; }); }); home(); }); };
  act.unno = function (b) { mut(function (d) { delete d.no[b.dataset.p]; }); home(); };

  // ── 고객 추리기
  var KIND = [['bag', '가죽가방'], ['allbag', '가방 전체(나일론 포함)'], ['slg', '지갑·소품'], ['', '전체 상품']];
  // 2021~2026년 실제 판매 상품명으로 맞춘 구분 (손잡이·가방용 스카프·팔찌는 가방 아님, Millie·Bryn·Darley 등은 가방)
  var SLG = /WALLET|PURSE|CARD|COIN|POUCH|KEY ?RING|CHARM|지갑|카드|코인|파우치|키링|참\b/i, NOLEA = /NYLON|CANVAS|COTTON|RAFFIA|VELVET|TWEED|DENIM|나일론|캔버스/i;
  var ETC = /SCARF|SQUARE|BRACELET|\bRING\b|EARRING|NECKLACE|\bHAT\b|BEANIE|GLOVE|\bBELT\b(?! BAG)|PULLER|SUITCASE|TROLLEY|DRESS|\bTOP\b(?! HANDLE)|JACKET|COAT|SHOE|SNEAKER|LOAFER|스카프|팔찌|모자|벨트|수트케이스/i;
  var BAG = /BAG|TOTE|SHOULDER|CROSSBODY|SATCHEL|BUCKET|BACKPACK|CLUTCH|HOBO|MESSENGER|BRIEFCASE|CLIPPER|HOLDALL|BAYSWATER|ALEXA|LILY|\bIRIS\b|ROXANNE|DARLEY|MILLIE|BRYN|(BIG|LITTLE) GUY|AMBERLEY|PIMLICO|ISLINGTON|ANTONY|백|토트|숄더|크로스바디|버킷|클러치|베이스워터|알렉사|릴리|아이리스|록산/i;
  var piece = function (n) { return (/HANDLE/i.test(n) && !/TOP HANDLE|BAG & HANDLE/i.test(n)) || (/STRAP|스트랩/i.test(n) && !/WITH STRAP/i.test(n)); }; // 손잡이·어깨끈만 산 것
  function kind(k, i) { // 멀버리 품번: H로 시작하면 가방, RL 지갑·소품(단, Mini Alexa 같은 미니백은 가방 — 바이백도 가능). 그 외 품번(MA 등)은 상품명으로 봄
    if (!k) return true; if (ETC.test(i.n)) return false;
    var rl = /^RL/i.test(i.c), mini = rl && BAG.test(i.n) && !SLG.test(i.n) && !piece(i.n) && !/CASE|LAPTOP|SLIP|WASH|PLAQUE|\bZIP\b|워시|케이스|월릿/i.test(i.n);
    if (mini) return k === 'allbag' || (k === 'bag' && !NOLEA.test(i.n)); var slg = rl || SLG.test(i.n) || piece(i.n), bag = !slg && (/^H[A-Z]/i.test(i.c) || BAG.test(i.n));
    return k === 'slg' ? slg : bag && (k === 'allbag' || !NOLEA.test(i.n));
  }
  function pick(cid, keep) {
    var c = find(load(), cid), y = new Date().getFullYear(), t = now();
    if (!keep || !F || F.cid !== cid) { var lg = c.g.filter(function (g) { return typeof g.k === 'string'; }).pop(); F = { cid: cid, from: y + '-01-01', to: t, k: lg ? lg.k : /바이백/.test(c.name) ? 'bag' : '', q: lg && lg.q || '', rec: 0 }; }
    PV = null; DP = []; var ys = []; for (var i = y; i > y - 7; i--) ys.push(i);
    B.innerHTML = '<div class="row hd"><b>' + esc(c.name) + '</b><span class="lk" data-a="home">돌아가기</span></div>' +
      (c.g.length ? '<div class="sub" style="margin-top:4px">이미 추린 고객: ' + c.g.map(function (g) { return esc(g.label); }).join(' / ') + '</div>' : '') +
      '<div class="row"><button class="on">조건으로 추리기</button><button data-a="dir" data-c="' + cid + '">한 명씩 고르기</button><button data-a="paste" data-c="' + cid + '">조건 붙여넣기</button></div>' +
      '<div class="row"><span class="l">구매 연도</span>' + ys.map(function (v) { return '<button data-a="yr" data-y="' + v + '">' + v + '</button>'; }).join('') + '</div>' +
      '<div class="row"><span class="l">기간</span><input type="date" data-f="from" max="' + t + '"> ~ <input type="date" data-f="to" max="' + t + '"></div>' +
      '<div class="row"><span class="l">상품</span>' + KIND.map(function (k) { return '<button data-a="kd" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>' +
      '<div class="row"><span class="l">검색어</span><input data-f="q" placeholder="품번이나 상품명 (안 적어도 돼요)" style="flex:1"></div>' +
      '<div class="row"><span class="l">다른 문자</span><select data-f="rec"><option value="0">최근에 받았어도 넣고 날짜만 표시</option><option value="7">최근 7일 안에 받은 고객 빼기</option><option value="14">최근 14일 안에 받은 고객 빼기</option><option value="30">최근 30일 안에 받은 고객 빼기</option></select></div>' +
      '<div class="row"><button class="m w" data-a="go">고객 추리기</button><button class="w" data-a="rec">다음 기간 추천</button></div><div data-out></div>';
    sync();
  }
  // ── 한 명씩 고르기: 이름·번호로 세원 고객을 찾아(고객정보조회 P05021FR, 조회만) 담거나, 번호를 직접 넣음
  var DP = [], KR = null, dq = 0, dt = 0;
  function kr(c) { // 세원은 한글을 EUC-KR로 받음
    if (!KR) { KR = {}; var b = [], at = [], a, t; for (a = 0x81; a <= 0xfe; a++) for (t = 0x41; t <= 0xfe; t++) if (t <= 0x5a || (t >= 0x61 && t <= 0x7a) || t >= 0x81) { b.push(a, t, 10); at.push('%' + a.toString(16) + '%' + t.toString(16)); }
      new TextDecoder('euc-kr').decode(new Uint8Array(b)).split('\n').forEach(function (x, i) { if (x.length === 1 && x !== '\ufffd' && !KR[x]) KR[x] = at[i]; }); }
    return c.charCodeAt(0) < 128 ? encodeURIComponent(c) : KR[c] || '?';
  }
  var ready = null;
  async function lookup(v) {
    if (!ready) ready = fetch('/mulberry/05_Cust/ZZ_Main_Frame.asp?menu=02', { credentials: 'include' }).then(function (x) { return x.arrayBuffer(); }); await ready;
    var tl = /\d/.test(v), t = now(), a = add(t, -7), o = { h_act_yn: 'Y', h_cust_code: '', txt_custnm: tl ? '' : v, txt_tel: tl ? v.replace(/\D/g, '').replace(/^010(?=\d{4,})/, '') : '', Rdo_Gu1: 'Z', txt_edit: '1', txt_sdate: a, txt_edate: t, txt_sdate1: a.slice(5), txt_edate1: t.slice(5), Rdo_Gu2: 'Z', Rdo_Gu3: 'Z', Rdo_Gu4: 'Z', Rdo_Gu5: 'A' };
    var r = await fetch('/mulberry/05_Cust/P05021FR.asp', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: Object.keys(o).map(function (k) { return k + '=' + Array.from(o[k]).map(kr).join(''); }).join('&') });
    if (!r.ok) throw 0; var out = [], seen = {};
    new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html').querySelectorAll('tr').forEach(function (tr) {
      if (tr.cells.length < 11 || tr.querySelector('tr') || !tr.querySelector('a[href*="Pop_CustSale"]')) return; var p = tr.cells[3].textContent.replace(/\D/g, ''), n = tr.cells[2].textContent.replace(/\s+/g, ' ').trim();
      if (/^01\d{8,9}$/.test(p) && !seen[p]) { seen[p] = 1; out.push({ ph: p, nm: n }); }
    });
    return out;
  }
  act.dir = function (b) { DP = []; direct(b.dataset.c); };
  function direct(cid) {
    var c = find(load(), cid);
    B.innerHTML = '<div class="row hd"><b>' + esc(c.name) + '</b><span class="lk" data-a="home">돌아가기</span></div>' +
      '<div class="row"><button data-a="pick" data-c="' + cid + '">조건으로 추리기</button><button class="on">한 명씩 고르기</button><button data-a="paste" data-c="' + cid + '">조건 붙여넣기</button></div>' +
      '<div class="row"><span class="l">고객 찾기</span><input data-dq placeholder="이름 2글자 이상, 또는 번호 4자리 이상" style="flex:1"></div><div data-dr></div>' +
      '<div class="bx" data-dl></div>';
    var q = $('[data-dq]'); q.oninput = function () { clearTimeout(dt); dt = setTimeout(function () { hunt(cid, q.value.trim()); }, 400); }; q.focus(); picked(cid);
  }
  async function hunt(cid, v) {
    var me = ++dq, o = $('[data-dr]'); if (!o) return; if (/\d/.test(v) ? v.replace(/\D/g, '').length < 4 : v.length < 2) { o.innerHTML = ''; return; }
    o.innerHTML = '<div class="sub" style="padding:8px">찾는 중…</div>'; var L;
    try { L = await lookup(v); } catch (e) { ready = null; if (me === dq && o.isConnected) o.innerHTML = '<div class="er">조회하지 못했어요. 로그인을 확인해 주세요.</div>'; return; }
    if (me !== dq || !o.isConnected) return;
    var d = load(), c = find(d, cid), p = v.replace(/\D/g, ''), raw = /^01\d{8,9}$/.test(p) && !L.some(function (x) { return x.ph === p; });
    if (raw) L.unshift({ ph: p, nm: '', raw: 1 });
    o.innerHTML = (L.length ? '<div class="list" style="max-height:200px">' + L.slice(0, 40).map(function (x) {
      var no = d.no[x.ph] ? '수신 거부' : c.sent[x.ph] ? c.sent[x.ph] + ' 이 문자 받음' : c.g.some(function (g) { return g.p.some(function (y) { return y.ph === x.ph; }); }) ? '명단에 있음' : DP.some(function (y) { return y.ph === x.ph; }) ? '담음' : '';
      return '<div class="pp"><span><b>' + (x.raw ? '세원에 없는 번호' : esc(x.nm)) + '</b> <span class="nw">' + tel(x.ph) + '</span></span>' + (no ? '<span class="tag nw">' + no + '</span>' : '<button data-a="dadd" data-c="' + cid + '" data-p="' + x.ph + '" data-n="' + esc(x.nm) + '">담기</button>') + '</div>';
    }).join('') + '</div>' + (L.length > 40 ? '<div class="sub">' + L.length + '명 중 40명만 보여요. 번호로 찾아 주세요.</div>' : '') : '<div class="sub" style="padding:8px">찾은 고객이 없어요. 번호 전체를 적으면 직접 넣을 수 있어요.</div>');
  }
  function picked(cid) {
    $('[data-dl]').innerHTML = '<b style="color:' + C + '">고른 고객 ' + DP.length + '명</b>' + DP.map(function (x) { return '<div class="pp"><span><b>' + esc(x.nm) + '</b> <span class="nw">' + tel(x.ph) + '</span></span><span class="lk" data-a="ddel" data-c="' + cid + '" data-p="' + x.ph + '">빼기</span></div>'; }).join('') +
      '<div class="row"><button class="m w" data-a="dgo" data-c="' + cid + '"' + (DP.length ? '' : ' disabled') + '>저장하고 QR 보내기</button></div>';
  }
  act.dadd = function (b) { DP.push({ ph: b.dataset.p, nm: b.dataset.n || '이름 없음' }); picked(b.dataset.c); return hunt(b.dataset.c, $('[data-dq]').value.trim()); };
  act.ddel = function (b) { DP = DP.filter(function (x) { return x.ph !== b.dataset.p; }); picked(b.dataset.c); return hunt(b.dataset.c, $('[data-dq]').value.trim()); };
  act.dgo = function (b) {
    var g = { id: uid(), label: '직접 고른 고객', at: now(), p: DP.map(function (x) { return { ph: x.ph, nm: x.nm, d: '', it: '직접 고름' }; }) }, cid = b.dataset.c;
    mut(function (d) { find(d, cid).g.push(g); }); DP = []; home(); return qr(cid, g.id, g.p, home);
  };
  function sync() {
    ['from', 'to', 'q', 'rec'].forEach(function (k) { $('[data-f="' + k + '"]').value = F[k]; });
    var y = F.from.slice(0, 4), full = F.from === y + '-01-01' && (F.to === y + '-12-31' || F.to === now());
    P.querySelectorAll('[data-y]').forEach(function (b) { b.classList.toggle('on', full && b.dataset.y === y); });
    P.querySelectorAll('[data-k]').forEach(function (b) { b.classList.toggle('on', b.dataset.k === F.k); });
  }
  var stale = function () { PV = null; var o = $('[data-out]'); if (o && !busy) o.innerHTML = ''; }; // 조건을 바꾸면 전에 뽑은 명단은 지움
  act.pick = function (b) { pick(b.dataset.c); };
  act.yr = function (b) { if (busy) return; var y = b.dataset.y; F.from = y + '-01-01'; F.to = y === now().slice(0, 4) ? now() : y + '-12-31'; sync(); stale(); };
  act.kd = function (b) { if (busy) return; F.k = b.dataset.k; sync(); stale(); };
  B.addEventListener('input', function (e) { var k = e.target.dataset.f; if (!k) return; F[k] = k === 'rec' ? +e.target.value : e.target.value; if (k !== 'q') sync(); stale(); });
  function label() {
    var y = F.from.slice(0, 4), full = F.from === y + '-01-01' && F.to === y + '-12-31', k = KIND.filter(function (x) { return x[0] === F.k; })[0][1];
    return (full ? y + '년 구매' : F.from.replace(/-/g, '.') + '~' + (F.to.slice(0, 4) === y ? F.to.slice(5) : F.to).replace(/-/g, '.') + ' 구매') + ' · ' + k + (F.q.trim() ? ' · ' + F.q.trim() : '');
  }
  var cache = {};
  async function part(a, b, st) { // 판매내역: c[0]일자 c[3]품번 c[5]상품명 c[9]고객 c[10]연락처 c[15]수량 c[18]금액
    var k = a + b + st; if (cache[k]) return cache[k];
    var r = await fetch('/mulberry/01_Sale/P01031FR.asp?' + new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: a, txt_edate: b, Txt_StyleNo: '', sel_zone: '', sel_sletype: st }), { credentials: 'include' });
    if (!r.ok) throw '세원 조회가 실패했어요. 로그인을 확인하고 다시 눌러 주세요.';
    var d = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html'), o = [];
    d.querySelectorAll('tr').forEach(function (tr) {
      if (tr.querySelector('table')) return;
      var c = Array.prototype.map.call(tr.cells, function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); });
      if (c.length >= 19 && isD(c[0]) && c[0] >= a && c[0] <= b) o.push({ d: c[0], c: c[3].toUpperCase(), n: c[5] && c[5] !== c[3] ? c[5] : '', nm: c[9], ph: c[10].replace(/\D/g, ''), q: num(c[15]), a: num(c[18]), k: c[12] });
    });
    return cache[k] = o;
  }
  async function rows(a, b, say) { // 6개월씩 나눠서, 한 번에 3개만 조회
    var jobs = [], s = a, out = [], done = 0, i = 0;
    while (s <= b) { var e = add(s, 181); if (e > b) e = b; for (var t = 0; t < 9; t++) jobs.push([s, e, String(t)]); s = add(e, 1); }
    await Promise.all([0, 1, 2].map(async function () { while (i < jobs.length) { var j = jobs[i++]; var x = await part(j[0], j[1], j[2]); x.forEach(function (r) { out.push(r); }); say(Math.round(++done / jobs.length * 100)); } }));
    return out;
  }
  // 전화번호로 한 명씩 합치기. 반품은 기간 뒤 90일까지 봐서, 산 품번이 남아 있는 고객만
  function people(R, f, d, c) {
    var by = {}, bad = {}, S = { ret: 0, dup: 0, no: 0, rec: 0, buys: 0 }, out = [], q = f.q.trim().toUpperCase(), listed = {};
    c.g.forEach(function (g) { g.p.forEach(function (p) { listed[p.ph] = 1; }); });
    R.forEach(function (r) {
      if (/^ZAX/.test(r.c)) { if (r.ph && by[r.ph]) by[r.ph].bb = r.d; else if (r.ph) (by[r.ph] = { ph: r.ph, nm: r.nm, i: {} }).bb = r.d; return; }
      if (!/^01\d{8,9}$/.test(r.ph)) { if (r.d <= f.to && r.q > 0 && kind(f.k, r) && (!q || (r.c + ' ' + r.n).toUpperCase().indexOf(q) >= 0)) bad[r.nm + r.ph || r.d + r.c] = 1; return; }
      var o = by[r.ph] = by[r.ph] || { ph: r.ph, nm: r.nm, i: {} }; if (r.nm) o.nm = o.nm || r.nm;
      var x = o.i[r.c] = o.i[r.c] || { c: r.c, n: r.n, q: 0, e: 0, d: '', days: {} }; x.n = x.n || r.n;
      if (r.d <= f.to) { x.q += r.q; if (r.q > 0) { x.days[r.d] = 1; if (r.d > x.d) x.d = r.d; } } else x.e += r.q;
    });
    Object.keys(by).forEach(function (ph) {
      var o = by[ph], hit = Object.keys(o.i).map(function (k) { return o.i[k]; }).filter(function (x) { return x.d && kind(f.k, x) && (!q || (x.c + ' ' + x.n).toUpperCase().indexOf(q) >= 0); });
      if (!hit.length) return;
      var keep = hit.filter(function (x) { return x.q + Math.min(0, x.e) > 0; }); if (!keep.length) { S.ret++; return; }
      if (d.no[ph]) { S.no++; return; } if (c.sent[ph] || listed[ph]) { S.dup++; return; }
      var last = null; d.c.forEach(function (k) { var v = k.id !== c.id && k.sent[ph]; if (v && (!last || v > last.d)) last = { d: v, n: k.name }; });
      if (f.rec && last && last.d > add(now(), -f.rec)) { S.rec++; return; }
      keep.sort(function (a, b) { return a.d < b.d ? 1 : -1; }); keep.forEach(function (x) { S.buys += Object.keys(x.days).length; });
      out.push({ ph: ph, nm: o.nm || '이름 없음', d: keep[0].d, it: keep.slice(0, 6).map(function (x) { return sd(x.d) + ' ' + (x.n || x.c); }).join(', ') + (keep.length > 6 ? ' 외 ' + (keep.length - 6) + '개' : ''), n: keep.length, last: last, bb: o.bb });
    });
    out.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; }); S.bad = Object.keys(bad).length; return { p: out, s: S };
  }
  act.go = async function (b) {
    if (busy) return; if (!isD(F.from) || !isD(F.to) || F.from > F.to) return fail('기간을 다시 확인해 주세요.');
    if (F.to > now()) F.to = now();
    var f = JSON.parse(JSON.stringify(F)), lb = label(), o = $('[data-out]'), er = $('.fail'); if (er) er.remove();
    busy = true; b.disabled = true; o.innerHTML = '<div class="sub" style="padding:16px;text-align:center">세원 판매 내역 조회 중… <b data-pc>0</b>%</div>';
    try {
      var end = add(f.to, 90); if (end > now()) end = now();
      var R = await rows(f.from, end, function (n) { var x = $('[data-pc]'); if (x) x.textContent = n; });
      if (!o.isConnected) return;
      if (!R.length) { o.innerHTML = '<div class="er">판매 내역이 없어요. 기간이 맞는지, 세원에 로그인되어 있는지 확인해 주세요.</div>'; return; }
      var d = load(); PV = people(R, f, d, find(d, f.cid)); PV.label = lb; PV.cid = f.cid; PV.f = f.from; PV.t = f.to; PV.k = f.k; PV.q = f.q.trim(); view();
    } catch (e) { if (o.isConnected) { o.innerHTML = ''; fail(typeof e === 'string' ? e : '세원 조회가 끊겼어요. 로그인을 확인하고 다시 눌러 주세요.'); } }
    finally { busy = false; b.disabled = false; }
  };
  // ── 다음 기간 추천: 반년씩 끊어 아직 안 보낸 고객 수를 세고, 지금까지 보낸 기간의 바로 앞을 추천. 상품·검색어는 고른 조건 그대로
  act.rec = async function () {
    if (busy) return; var cid = F.cid, f0 = JSON.parse(JSON.stringify(F)), o = $('[data-out]'), er = $('.fail'), t = now(), S = '', L = [], y, h; if (er) er.remove(); PV = null;
    find(load(), cid).g.forEach(function (g) { var m = span(g).match(/^(\d{4}-\d\d-\d\d) ~/); if (m && (!S || m[1] < S)) S = m[1]; }); // S 지금까지 보낸 기간 중 가장 앞 날짜
    for (y = +t.slice(0, 4); y >= 2019; y--) for (h = 1; h >= 0; h--) {
      var a = y + (h ? '-07-01' : '-01-01'), b = y + (h ? '-12-31' : '-06-30'); if (a > t) continue; if (b > t) b = t;
      if (S && S > a && S <= b) { L.push([S, b]); b = add(S, -1); } L.push([a, b]);
    }
    busy = true; P.querySelectorAll('[data-a=go],[data-a=rec]').forEach(function (b) { b.disabled = true; });
    o.innerHTML = '<div class="sub" style="padding:16px;text-align:center">2019년부터 안 보낸 고객 세는 중… <b data-pc>0</b>%<br>처음 한 번은 30초쯤 걸려요</div>'; o.scrollIntoView({ block: 'nearest' });
    try {
      var R = await rows('2019-01-01', t, function (n) { var x = $('[data-pc]'); if (x) x.textContent = n; }); if (!o.isConnected) return;
      if (!R.length) throw '판매 내역이 없어요. 세원에 로그인되어 있는지 확인해 주세요.';
      var d = load(), c = find(d, cid), top = -1;
      L = L.map(function (p) { var e = add(p[1], 90), f = JSON.parse(JSON.stringify(f0)); f.from = p[0]; f.to = p[1]; return { a: p[0], b: p[1], n: people(R.filter(function (r) { return r.d >= p[0] && r.d <= e; }), f, d, c).p.length }; });
      L.some(function (x, i) { if (x.n && (!S || x.b < S)) { top = i; return true; } });
      var row = function (x, i) { return '<div class="pp" style="align-items:center"><span' + (i === top ? ' style="font-weight:bold;color:' + C + '"' : '') + '><span class="nw">' + x.a + ' ~ ' + x.b + '</span>' + (i === top ? ' <span class="nw">← 추천</span>' : '') + '</span><b class="nw">' + x.n + '명</b><button data-a="use" data-f0="' + x.a + '" data-t0="' + x.b + '"' + (i === top ? ' class="m"' : '') + '>이 기간으로</button></div>'; };
      var ix = L.map(function (x, i) { return i; }).filter(function (i) { return L[i].n; }), old = ix.filter(function (i) { return !S || L[i].b < S; }), late = ix.filter(function (i) { return S && L[i].a >= S; });
      o.innerHTML = '<div class="bx"><b style="color:' + C + '">아직 안 보낸 고객</b> <span class="sub">' + esc(KIND.filter(function (k) { return k[0] === f0.k; })[0][1]) + (f0.q.trim() ? ' · ' + esc(f0.q.trim()) : '') + (S ? ' · ' + S + ' 이후 구매 고객까지 보냄' : '') + '</span>' +
        (old.length ? '<div style="margin-top:4px">' + old.map(function (i) { return row(L[i], i); }).join('') + '</div>' : '<div class="sub" style="margin-top:6px">더 예전에 산 고객은 모두 보냈어요.</div>') +
        (late.length ? '<details style="margin-top:8px"' + (old.length ? '' : ' open') + '><summary style="cursor:pointer" class="sub">' + S + ' 이후에 산 고객 중 남은 분 (이미 보낸 기간도 포함)</summary>' + late.map(function (i) { return row(L[i], i); }).join('') + '</details>' : '') +
        '<div class="sub" style="margin-top:6px">여러 번 산 고객은 기간마다 세어서, 앞 기간을 보내면 다음 기간 인원이 조금 줄어요.</div></div>';
      o.scrollIntoView({ block: 'nearest' });
    } catch (e) { if (o.isConnected) { o.innerHTML = ''; fail(typeof e === 'string' ? e : '세원 조회가 끊겼어요. 로그인을 확인하고 다시 눌러 주세요.'); } }
    finally { busy = false; P.querySelectorAll('[data-a=go],[data-a=rec]').forEach(function (b) { b.disabled = false; }); }
  };
  act.use = function (b) { F.from = b.dataset.f0; F.to = b.dataset.t0; sync(); return act.go($('[data-a=go]')); };
  // ── 구매 확인: 문자를 보낸 날부터 오늘까지 산 고객 (번호 기준, 반품·수선은 뺌, 바이백은 따로 표시). 조회만 하고 기록은 바꾸지 않음
  act.res2 = async function (b) {
    if (busy) return; var c = find(load(), b.dataset.c), T = c.sent, K = Object.keys(T).filter(function (p) { return isD(T[p]); }), t = now(), who = {};
    c.g.forEach(function (g) { g.p.forEach(function (p) { who[p.ph] = who[p.ph] || p.nm; }); });
    B.innerHTML = '<div class="row hd"><b>' + esc(c.name) + ' · 구매 확인</b><span class="lk" data-a="home">돌아가기</span></div><div data-out></div>';
    var o = $('[data-out]'); P.scrollTop = 0; if (!K.length) { o.innerHTML = '<div class="sub" style="padding:16px">보낸 날짜가 적힌 고객이 없어요.</div>'; return; }
    var a = K.map(function (p) { return T[p]; }).sort()[0]; busy = true; cache = {};
    o.innerHTML = '<div class="sub" style="padding:16px;text-align:center">' + a + '부터 세원 판매 내역 조회 중… <b data-pc>0</b>%</div>';
    try {
      var R = await rows(a, t, function (n) { var x = $('[data-pc]'); if (x) x.textContent = n; }), by = {}; if (!o.isConnected) return;
      if (!R.length) throw '판매 내역이 없어요. 세원에 로그인되어 있는지 확인해 주세요.';
      R.forEach(function (r) {
        if (!isD(T[r.ph]) || r.d < T[r.ph] || /수선/.test(r.k)) return; var x = by[r.ph] = by[r.ph] || { nm: r.nm, i: {}, bb: '' };
        if (/^ZAX/.test(r.c)) { x.bb = r.d; return; } var y = x.i[r.c] = x.i[r.c] || { n: r.n || r.c, q: 0, a: 0, d: '' }; y.q += r.q; y.a += r.a; if (r.q > 0 && (!y.d || r.d < y.d)) y.d = r.d;
      });
      var L = Object.keys(by).map(function (p) { var x = by[p], I = Object.keys(x.i).map(function (k) { return x.i[k]; }).filter(function (y) { return y.q > 0 && y.d; }).sort(function (m, n) { return m.d < n.d ? -1 : 1; }); return { p: p, nm: who[p] || x.nm, I: I, bb: x.bb, a: I.reduce(function (s, y) { return s + y.a; }, 0) }; }).filter(function (x) { return x.I.length || x.bb; });
      L.sort(function (m, n) { return n.a - m.a; }); var N = L.filter(function (x) { return x.I.length; }), W = L.filter(function (x) { return x.bb; }).length;
      o.innerHTML = '<div class="bx"><div><b style="font-size:16px;color:' + C + '">보낸 ' + K.length + '명 중 ' + N.length + '명 구매</b> <span class="nw">' + N.reduce(function (s, x) { return s + x.a; }, 0).toLocaleString('ko-KR') + '원</span>' + (W ? ' <span class="tag nw">바이백 ' + W + '명</span>' : '') + '</div>' +
        '<div class="sub">각자 문자 받은 날부터 ' + dow(t) + '까지 · 반품과 수선은 뺐어요</div>' +
        (L.length ? '<div class="list" style="max-height:none">' + L.map(function (x) {
          return '<div class="pp"><span><b>' + esc(x.nm || '이름 없음') + '</b> <span class="nw">' + tel(x.p) + '</span> <span class="sub nw">' + dow(T[x.p]) + ' 문자</span>' + x.I.map(function (y) { return '<br><span class="nw">' + dow(y.d) + '</span> ' + esc(y.n) + (y.q > 1 ? ' ' + y.q + '개' : '') + (y.d === T[x.p] ? ' <span class="tag nw">문자 받은 날 구매</span>' : ''); }).join('') + (x.bb ? '<br><span class="tag nw">' + dow(x.bb) + ' 바이백 이용</span>' : '') + '</span><b class="nw">' + (x.I.length ? x.a.toLocaleString('ko-KR') + '원' : '') + '</b></div>';
        }).join('') + '</div>' : '<div style="margin-top:8px">아직 구매한 고객이 없어요.</div>') +
        '<div class="sub" style="margin-top:8px">우리 매장에서 같은 휴대폰 번호로 등록된 구매만 나와요. 구경만 하고 간 고객이나 다른 번호로 산 고객은 안 나와요. 문자 받은 날 구매는 문자보다 먼저 샀을 수도 있어요.</div></div>';
    } catch (e) { if (o.isConnected) { o.innerHTML = ''; fail(typeof e === 'string' ? e : '세원 조회가 끊겼어요. 로그인을 확인하고 다시 눌러 주세요.'); } }
    finally { busy = false; }
  };
  act.next = function (b) { pick(b.dataset.c); return act.rec(); }; // 첫 화면에서 바로 추천 보기
  function view() {
    var s = PV.s, L = PV.p, x = [[s.dup, '이 문자를 이미 받았거나 명단에 있음'], [s.ret, '반품'], [s.no, '수신 거부'], [s.rec, '최근 다른 문자 받음'], [s.bad, '휴대폰 번호 없음']].filter(function (v) { return v[0]; });
    $('[data-out]').innerHTML = '<div class="bx"><div><b style="font-size:16px;color:' + C + '">' + L.length + '명</b> <span class="sub">' + (s.buys > L.length ? '구매 ' + s.buys + '건을 사람별로 합쳤어요' : esc(PV.label)) + '</span></div>' +
      (x.length ? '<div class="sub">뺀 고객: ' + x.map(function (v) { return v[1] + ' ' + v[0] + '명'; }).join(' · ') + '</div>' : '') +
      (L.length ? '<div class="list">' + L.map(function (p) {
        return '<div class="pp"><span><b>' + esc(p.nm) + '</b> <span class="nw">' + tel(p.ph) + '</span>' + (p.n > 1 ? ' <span class="sub">' + p.n + '개 구매</span>' : '') + '<br><span class="sub">' + esc(p.it) + '</span>' +
          (p.last ? '<br><span class="tag">' + p.last.d + ' ' + esc(p.last.n) + ' 문자 받음</span>' : '') + (p.bb ? '<br><span class="tag">' + sd(p.bb) + ' 바이백 이용</span>' : '') + '</span><span class="lk" data-a="out" data-p="' + p.ph + '">빼기</span></div>';
      }).join('') + '</div><div class="row"><button class="m w" data-a="keep">이 명단 저장</button></div>' +
        '<details class="sub" style="margin-top:8px"><summary style="cursor:pointer">이미 문자를 보낸 고객이에요 (기록만 남기기)</summary><div class="row">보낸 날 <input type="date" data-sd max="' + now() + '" value="' + now() + '"><button data-a="past">' + L.length + '명 보냄으로 기록</button></div></details>' : '<div class="sub" style="margin-top:6px">새로 보낼 고객이 없어요.</div>') + '</div>';
  }
  act.out = function (b) { PV.p = PV.p.filter(function (p) { return p.ph !== b.dataset.p; }); var l = $('.list'), t = l ? l.scrollTop : 0; view(); if ($('.list')) $('.list').scrollTop = t; };
  function store(day) {
    var v = PV, g = { id: uid(), label: v.label, f: v.f, t: v.t, k: v.k, q: v.q, at: now(), p: v.p.map(function (p) { return { ph: p.ph, nm: p.nm, d: p.d, it: p.it }; }) };
    mut(function (d) { var c = find(d, v.cid); if (!c) throw '이 문자가 지워졌어요.'; c.g.push(g); if (day) g.p.forEach(function (p) { if (!c.sent[p.ph]) c.sent[p.ph] = day; }); }); PV = null; home();
  }
  act.keep = function () { store(''); };
  act.past = function () { var v = $('[data-sd]').value; if (!isD(v) || v > now()) return fail('보낸 날을 확인해 주세요.'); store(v); };

  // ── 조건 붙여넣기: 여러 조건을 글로 받아 순서대로 추리고(앞 조건에 나온 고객은 뒤에서 빠짐), 날짜별 명단으로 똑같이 나눔
  // 나누기: 4일 / 시작: 2026-12-28 / 최근 문자: 14일 빼기 / 2026 / 가방 전체 / Bayswater (한 줄에 조건 하나)
  var BK = null; // { cid, days, from, rec, L:[{ f, lb, R, off, p, s }] }
  var dow = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8) + '(' + '일월화수목금토'[par(s).getDay()] + ')'; };
  function terms(t) {
    var o = { days: 1, from: now(), rec: 0, L: [] };
    t.split('\n').forEach(function (x) {
      x = x.replace(/\s+/g, ' ').trim(); if (!x || /^```/.test(x)) return;
      var m = x.match(/^(나누기|시작|최근 문자)\s*[:：]\s*(.+)$/), bad = '이 줄을 읽지 못했어요: ' + x;
      if (m) {
        var v = m[2], n = parseInt(v, 10);
        if (m[1] === '시작') { if (!isD(v) || isNaN(par(v)) || fmt(par(v)) !== v) throw bad; o.from = v < now() ? now() : v; }
        else if (!(n >= 0) || (m[1] === '나누기' && (n < 1 || n > 14))) throw bad; else if (m[1] === '나누기') o.days = n; else o.rec = n;
        return;
      }
      var a = x.split('/').map(function (v) { return v.trim(); }), y = a[0].match(/^(20\d\d)년?$/), r = a[0].match(/^(\d{4}-\d\d-\d\d) ?~ ?(\d{4}-\d\d-\d\d)$/), k = a[1] || '';
      var kd = /^가죽/.test(k) ? 'bag' : /^가방/.test(k) ? 'allbag' : /^(지갑|소품)/.test(k) ? 'slg' : /^전체/.test(k) ? '' : null;
      if ((!y && !r) || kd === null || a.length > 3) throw bad;
      var f = { from: y ? y[1] + '-01-01' : r[1], to: y ? y[1] + '-12-31' : r[2], k: kd, q: a[2] || '' }; if (f.to > now()) f.to = now(); if (f.from > f.to) throw bad;
      o.L.push({ f: f, lb: (y ? y[1] + '년' : a[0]) + ' ' + KIND.filter(function (z) { return z[0] === kd; })[0][1].replace(/\(.*/, '') + (f.q ? ' · ' + f.q : '') });
    });
    if (!o.L.length) throw '조건이 없어요. 받은 글을 통째로 붙여넣어 주세요.';
    return o;
  }
  act.paste = function (b) {
    if (busy) return; var c = find(load(), b.dataset.c), at = ' data-c="' + c.id + '"'; PV = null; BK = null;
    B.innerHTML = '<div class="row hd"><b>' + esc(c.name) + '</b><span class="lk" data-a="home">돌아가기</span></div>' +
      '<div class="row"><button data-a="pick"' + at + '>조건으로 추리기</button><button data-a="dir"' + at + '>한 명씩 고르기</button><button class="on">조건 붙여넣기</button></div>' +
      '<textarea data-tm style="height:170px" placeholder="Claude에게 받은 조건 글을 통째로 붙여넣으세요"></textarea>' +
      '<div class="row"><button class="m w" data-a="bgo"' + at + '>명단 만들기</button></div><div data-out></div>'; $('[data-tm]').focus();
  };
  act.bgo = async function (b) {
    if (busy) return; var er = $('.fail'), o = $('[data-out]'), K; if (er) er.remove(); BK = null; o.innerHTML = '';
    K = terms($('[data-tm]').value); K.cid = b.dataset.c;
    busy = true; b.disabled = true; o.innerHTML = '<div class="sub" style="padding:16px;text-align:center">세원 판매 내역 조회 중… <b data-pc>0</b>%</div>';
    try {
      for (var i = 0; i < K.L.length; i++) {
        var f = K.L[i].f, e = add(f.to, 90); if (e > now()) e = now();
        K.L[i].R = await rows(f.from, e, function (n) { var x = $('[data-pc]'); if (x) x.textContent = Math.round((i * 100 + n) / K.L.length); });
        if (!o.isConnected) return; if (!K.L[i].R.length) throw K.L[i].lb + ': 판매 내역이 없어요. 세원에 로그인되어 있는지 확인해 주세요.';
      }
      BK = K; bview();
    } catch (x) { if (o.isConnected) { o.innerHTML = ''; fail(typeof x === 'string' ? x : '세원 조회가 끊겼어요. 로그인을 확인하고 다시 눌러 주세요.'); } }
    finally { busy = false; b.disabled = false; }
  };
  function bcalc() { // 저장할 때도 다시 계산해서, 그사이 보낸 고객·수신 거부가 들어가지 않게 함
    var d = load(), c = find(d, BK.cid), all = []; if (!c) throw '이 문자가 지워졌어요.';
    BK.L.forEach(function (x) {
      if (x.off) { x.p = []; x.s = null; return; } var f = { from: x.f.from, to: x.f.to, k: x.f.k, q: x.f.q, rec: BK.rec };
      var v = people(x.R, f, d, { id: c.id, sent: c.sent, g: c.g.concat([{ p: all }]) }); x.p = v.p; x.p.forEach(function (p) { p.src = { f: f.from, t: f.to, k: f.k, q: f.q }; }); x.s = v.s; all = all.concat(v.p);
    });
    var out = [], at = 0; for (var i = 0; i < BK.days; i++) { var n = Math.floor(all.length / BK.days) + (i < all.length % BK.days ? 1 : 0); if (n) out.push({ lb: (BK.days > 1 ? i + 1 + '일차 ' : '') + dow(add(BK.from, i)), p: all.slice(at, at + n) }); at += n; }
    return { n: all.length, days: out };
  }
  function bview() {
    var v = bcalc();
    $('[data-out]').innerHTML = '<div class="bx"><b style="font-size:16px;color:' + C + '">모두 ' + v.n + '명</b>' + (v.n ? ' <span class="sub">' + v.days.map(function (x) { return '<span class="nw">' + x.lb + ' <b>' + x.p.length + '명</b></span>'; }).join(' · ') + '</span>' : '') +
      '<div style="margin-top:6px">' + BK.L.map(function (x, i) {
        return '<div class="pp" style="align-items:center' + (x.off ? ';opacity:.5' : '') + '"><span>' + (i + 1) + '. ' + esc(x.lb) + (x.s && x.s.rec ? ' <span class="sub nw">최근 문자 받아 뺌 ' + x.s.rec + '명</span>' : '') + '</span><b class="nw">' + (x.off ? '뺐어요' : x.p.length + '명') + '</b><span class="lk" data-a="boff" data-i="' + i + '">' + (x.off ? '넣기' : '빼기') + '</span></div>'; }).join('') + '</div>' +
      '<div class="sub" style="margin-top:6px">위 순서대로 먼저 보내요. 여러 조건에 맞는 고객은 앞 조건에서 한 번만 세요.</div>' +
      '<div class="row"><button class="m w" data-a="bkeep"' + (v.n ? '' : ' disabled') + '>' + (v.days.length > 1 ? v.days.length + '일 명단 저장' : '명단 저장') + '</button></div></div>';
  }
  act.boff = function (b) { if (busy || !BK) return; var x = BK.L[+b.dataset.i]; x.off = !x.off; bview(); };
  act.bkeep = function () {
    if (!BK) return; var v = bcalc(), id = BK.cid;
    mut(function (d) { var c = find(d, id); v.days.forEach(function (x) { c.g.push({ id: uid(), label: x.lb, at: now(), w: target(x.p.map(function (p) { return p.src; })), p: x.p.map(function (p) { return { ph: p.ph, nm: p.nm, d: p.d, it: p.it }; }) }); }); }); BK = null; home();
  };
  $('[data-b]').addEventListener('input', function (e) { if (e.target.matches('[data-tm]') && !busy) { BK = null; $('[data-out]').innerHTML = ''; } });

  // ── 명단 보기
  function list(cid, gid) {
    var d = load(), c = find(d, cid), g = grp(c, gid), l = left(d, c, g).length, at = ' data-c="' + cid + '" data-g="' + gid + '"';
    B.innerHTML = '<div class="row hd"><b>' + esc(c.name) + '</b><span class="lk" data-a="home">돌아가기</span></div><div class="sub">' + esc(g.label) + ' · ' + g.p.length + '명 중 ' + cnt(c, g) + '명 보냄</div>' +
      '<div class="row"><button class="m w" data-a="send"' + at + (l ? '' : ' disabled') + '>' + (l ? '남은 ' + l + '명 QR 보내기' : '모두 보냈어요') + '</button></div>' + (g.tx ? '<div class="sub" style="margin-top:8px">이 명단은 할인 없는 문구로 나가요 · <span class="lk" data-a="gtx"' + at + '>문구 보기·수정</span></div>' : l ? '<div class="row"><span class="l" style="width:auto;white-space:nowrap">프로모션 상품 산 고객 빼기</span><button data-a="dq" data-n="0"' + at + '>' + (now().slice(0, 4) - 1) + '년부터 전체</button><button data-a="dq" data-n="30"' + at + '>최근 30일</button></div><div class="row"><span class="l" style="width:auto;white-space:nowrap">같이 뺄 라인</span><input data-ln value="' + esc(localStorage.getItem(KEY + '_line') || 'Alexa, Mini Zipped Bayswater') + '" title="색상·할인과 상관없이 이 이름이 들어간 상품을 산 고객도 찾아요. 쉼표로 여러 개, 영어 상품명" style="flex:1;min-width:0"></div><div data-dqo></div>' : '') + (Array.isArray(g.h) && g.h.length ? '<details style="margin-top:8px"><summary class="sub" style="cursor:pointer">보낸 문구 보기 (' + g.h.length + ')</summary>' + g.h.slice().reverse().map(function (v) { return '<div class="bx" style="margin-top:6px"><b style="color:' + C + '">' + esc(v.d) + ' 보낸 문구</b><div style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:4px;line-height:1.6">' + esc(v.t) + '</div></div>'; }).join('') + '</details>' : '') + '<div class="list" style="max-height:none">' + g.p.map(function (p) {
        var s = c.sent[p.ph], n = d.no[p.ph], pa = at + ' data-p="' + p.ph + '"';
        return '<div class="pp"><span><b>' + esc(p.nm) + '</b> <span class="nw">' + tel(p.ph) + '</span><br><span class="sub">' + esc(p.it) + '</span></span><span style="text-align:right">' + (s ? '<b class="ok nw">' + s + ' 보냄</b><br><span class="lk" data-a="undo"' + pa + '>취소</span>' : n ? '<span class="tag">수신 거부</span>' : '<button data-a="one"' + pa + '>QR</button>') + '</span></div>';
      }).join('') + '</div><div style="margin-top:8px;text-align:right"><span class="lk" data-a="delg"' + at + '>안 보낸 고객만 지우기</span> &nbsp; <span class="lk" data-a="redo"' + at + ' title="문자는 그대로 두고 보냄 표시만 없앰">보낸 기록만 지우기</span> &nbsp; <span class="lk" data-a="dela"' + at + '>명단 통째로 지우기</span></div><div class="sub" style="text-align:right;margin-top:4px">기록을 지우면 다시 보낼 고객으로 바뀌어요. 이미 간 문자는 취소되지 않아요.</div>';
  }
  // ③ '같이 뺄 라인' 칸의 이름이 들어간 상품을 산 사람(색상·할인 상관없이)
  // 프로모션 상품을 산 고객: ① 할인(할인·가격인하·MFS 등)받아 산 사람 ② 오늘 기준 할인 중인 품번을 전에 정가로 산 사람. 세원 판매에서 찾아 보여 주고, 체크한 사람만 안 보낸 명단에서 뺌. 반품한 상품은 안 침
  act.dq = async function (b) {
    if (busy) return; var cid = b.dataset.c, gid = b.dataset.g, o = $("[data-dqo]"), LV = $('[data-ln]').value.trim(), LN = LV.toLowerCase().split(',').map(function (v) { return v.trim(); }).filter(Boolean), t = now(), a = +b.dataset.n ? add(t, -b.dataset.n) : (t.slice(0, 4) - 1) + '-01-01', R;
    localStorage.setItem(KEY + '_line', LV || ' '); var line = function (x) { return LN.some(function (v) { return (x.n || '').toLowerCase().indexOf(v) >= 0; }); };
    busy = true; o.innerHTML = '<div class="sub" style="padding:8px">세원 판매 내역 조회 중… <b data-pc>0</b>%</div>';
    try { R = await rows(a, t, function (n) { var x = $('[data-pc]'); if (x) x.textContent = n; }); if (!R.length) throw 0; }
    catch (e) { if (o.isConnected) o.innerHTML = '<div class="er">판매 내역을 불러오지 못했어요. 세원 로그인을 확인해 주세요.</div>'; return; }
    finally { busy = false; }
    if (!o.isConnected) return; var d = load(), c = find(d, cid), by = {};
    var LF = left(d, c, grp(c, gid)), mine = {}, on = {}, fail2 = 0, i2 = 0, OFF = /할인|가격인하|균일|MFS|MFO|SPECIAL/i; LF.forEach(function (p) { mine[p.ph] = 1; });
    var Q = Object.keys(R.reduce(function (z, x) { if (mine[x.ph] && x.q > 0 && !OFF.test(x.k) && !/^ZAX/.test(x.c)) z[x.c] = 1; return z; }, {}));
    busy = true; o.innerHTML = '<div class="sub" style="padding:8px">지금 할인 중인 상품인지 확인 중… <b data-pc>0</b>%</div>';
    try { await Promise.all([0, 1, 2, 3, 4, 5].map(async function () {
      while (i2 < Q.length) { var q = Q[i2++]; try { var g = new TextDecoder('euc-kr').decode(await (await fetch('/mulberry/00_Common/lib/CommInfoPrcs.asp?mode=price&styleno=' + encodeURI(q) + '&color=' + encodeURI(q.slice(-4)) + '&size=F&sdate=' + t.replace(/-/g, '') + '&type=0', { credentials: 'include' })).arrayBuffer()).match(/g_slekind\s*=\s*"([^"]*)"/); if (!g) fail2++; else if (/^(1|2|3|10|11|12)$/.test(g[1])) on[q] = 1; } catch (e) { fail2++; }
        var pc = $('[data-pc]'); if (pc) pc.textContent = Math.round(i2 / Q.length * 100); }
    })); } finally { busy = false; }
    if (!o.isConnected) return;
    R.forEach(function (x) { if ((!OFF.test(x.k) && !on[x.c] && !line(x)) || /^ZAX/.test(x.c)) return; var m = by[x.ph] = by[x.ph] || {}, i = m[x.c] = m[x.c] || { q: 0, d: '', n: x.n || x.c, k: OFF.test(x.k) ? x.k : on[x.c] ? '정가 · 지금 할인 중' : '같은 라인' }; i.q += x.q; if (x.q > 0 && x.d > i.d) i.d = x.d; });
    var L = left(d, c, grp(c, gid)).map(function (p) { var m = by[p.ph] || {}; return { p: p, i: Object.keys(m).map(function (k) { return m[k]; }).filter(function (i) { return i.q > 0 && i.d; }) }; }).filter(function (x) { return x.i.length; });
    var at = ' data-c="' + cid + '" data-g="' + gid + '"', all = left(d, c, grp(c, gid)).length;
    o.innerHTML = L.length ? '<div class="bx"><b style="color:' + C + '">남은 ' + all + '명 중 ' + L.length + '명이 프로모션 상품이나 같은 라인을 샀어요</b><div class="sub">' + a.replace(/-/g, '.') + ' ~ ' + t.slice(5).replace('-', '.') + ' · 뺄 고객만 체크해 두세요</div>' + L.map(function (x) {
      return '<label class="pp" style="cursor:pointer"><span><b>' + esc(x.p.nm) + '</b> <span class="nw">' + tel(x.p.ph) + '</span><br><span class="sub">' + x.i.map(function (i) { return sd(i.d) + ' ' + esc(i.n) + ' (' + esc(i.k) + ')'; }).join(', ') + '</span></span><input type="checkbox" checked data-dx="' + x.p.ph + '" style="flex:none;width:18px;height:18px"></label>';
    }).join('') + '<div class="row"><button class="m" style="flex:2" data-a="dqm"' + at + '>체크한 ' + L.length + '명 할인 없는 문구로 보내기</button><button style="flex:1" data-a="dqx"' + at + '>안 보내고 빼기</button></div></div>' : '<div class="sub" style="padding:8px">' + a.replace(/-/g, '.') + ' ~ ' + t.slice(5).replace('-', '.') + '에 프로모션 상품이나 적은 라인을 산 고객이 이 명단에 없어요.</div>';
    if (fail2) o.insertAdjacentHTML('afterbegin', '<div class="er">할인 여부를 확인하지 못한 품번이 ' + fail2 + '개 있어요. 다시 눌러 주세요.</div>');
    o.onchange = function () { var n = o.querySelectorAll('[data-dx]:checked').length, x = o.querySelector('[data-a=dqm]'); if (!x) return; x.textContent = '체크한 ' + n + '명 할인 없는 문구로 보내기'; x.disabled = o.querySelector('[data-a=dqx]').disabled = !n; };
  };
  // 할인 없는 문구: 고른 고객을 같은 문자 안의 새 명단으로 옮기고 그 명단에만 다른 문구(g.tx)를 씀. 같은 문자라 중복 방지·일지·주간보고가 그대로 이어짐
  var NOSALE = ' · 할인 없는 문구', MV = null;
  function textView(cid, gid, t, sub, a) {
    B.innerHTML = '<div class="row hd"><b>이 명단에만 보낼 문구</b><span class="lk" data-a="list" data-c="' + cid + '" data-g="' + gid + '">돌아가기</span></div><div class="sub">' + sub + '</div><textarea data-t></textarea><div class="sub" data-len></div><div class="row"><button class="m w" data-a="' + a + '" data-c="' + cid + '" data-g="' + gid + '">저장</button></div>';
    var x = $('[data-t]'); x.value = t; x.oninput = function () { $('[data-len]').innerHTML = new TextEncoder().encode(x.value).length > 1600 ? '<span class="er">문구가 길어서 QR이 잘 안 찍힐 수 있어요. 조금 줄여 주세요.</span>' : x.value.length + '자'; }; x.oninput(); P.scrollTop = 0;
  }
  var textOk = function () { var t = $('[data-t]').value.trim(); if (!t) throw '문구를 적어 주세요.'; if (new TextEncoder().encode(t).length > 2300) throw '문구가 너무 길어서 QR로 만들 수 없어요. 줄여 주세요.'; return t; };
  act.dqm = function (b) {
    MV = {}; Array.prototype.forEach.call(B.querySelectorAll('[data-dx]:checked'), function (i) { MV[i.dataset.dx] = 1; });
    var c = find(load(), b.dataset.c), g = grp(c, b.dataset.g), o = c.g.filter(function (x) { return x.label === g.label + NOSALE; })[0];
    var t = o && o.tx || c.text.split(/\n\s*\n/).filter(function (v) { return !/할인|\d\s*%/.test(v); }).join('\n\n');
    textView(c.id, g.id, t, Object.keys(MV).length + '명에게 보낼 문구예요. 할인이 적힌 문단은 빼 뒀으니 읽어 보고 저장하세요. 남은 고객의 문구는 그대로예요.', 'dqs');
  };
  act.dqs = function (b) {
    var t = textOk(), nid = '';
    mut(function (d) {
      var c = find(d, b.dataset.c), g = grp(c, b.dataset.g), go = g.p.filter(function (p) { return !c.sent[p.ph] && MV[p.ph]; }), o = c.g.filter(function (x) { return x.label === g.label + NOSALE; })[0]; if (!go.length) return;
      if (!o) { o = { id: uid(), label: g.label + NOSALE, at: g.at, w: g.w || (/^\d+일차 /.test(g.label) ? oldDay(g) : ''), f: g.f, t: g.t, m: memo(c).replace(/\s*[·,&]?\s*(선물\s*)?(프로모션|할인)/g, ''), p: [] }; c.g.splice(c.g.indexOf(g) + 1, 0, o); }
      o.tx = t; o.p = o.p.concat(go); g.p = g.p.filter(function (p) { return go.indexOf(p) < 0; }); if (!g.p.length) c.g = c.g.filter(function (x) { return x !== g; }); nid = o.id;
    }); MV = null; home();
  };
  act.gtx = function (b) { var g = grp(find(load(), b.dataset.c), b.dataset.g); textView(b.dataset.c, b.dataset.g, g.tx, esc(g.label), 'gts'); };
  act.gts = function (b) { var t = textOk(); mut(function (d) { grp(find(d, b.dataset.c), b.dataset.g).tx = t; }); list(b.dataset.c, b.dataset.g); };
  act.dqx = function (b) {
    var X = {}; Array.prototype.forEach.call(B.querySelectorAll('[data-dx]:checked'), function (i) { X[i.dataset.dx] = 1; });
    mut(function (d) { var c = find(d, b.dataset.c), g = grp(c, b.dataset.g); g.p = g.p.filter(function (p) { return c.sent[p.ph] || !X[p.ph]; }); if (!g.p.length) c.g = c.g.filter(function (x) { return x !== g; }); });
    if (grp(find(load(), b.dataset.c), b.dataset.g)) list(b.dataset.c, b.dataset.g); else home();
  };
  act.list = function (b) { list(b.dataset.c, b.dataset.g); };
  act.undo = function (b) { mut(function (d) { delete find(d, b.dataset.c).sent[b.dataset.p]; }); var t = P.scrollTop; list(b.dataset.c, b.dataset.g); P.scrollTop = t; };
  act.delg = function (b) { // 보낸 기록은 남겨야 중복을 막을 수 있어서, 안 보낸 고객만 지움
    twice(b, function () { mut(function (d) { var c = find(d, b.dataset.c), g = grp(c, b.dataset.g); g.p = g.p.filter(function (p) { return c.sent[p.ph]; }); if (!g.p.length) c.g = c.g.filter(function (x) { return x !== g; }); }); home(); });
  };

  act.redo = function (b) { twice(b, function () { mut(function (d) { var c = find(d, b.dataset.c); grp(c, b.dataset.g).p.forEach(function (p) { delete c.sent[p.ph]; }); }); list(b.dataset.c, b.dataset.g); }); };
  act.dela = function (b) { // 같은 문자의 다른 명단에도 있는 고객은 그쪽 기록을 남김
    twice(b, function () { mut(function (d) { var c = find(d, b.dataset.c), g = grp(c, b.dataset.g), o = {}; c.g = c.g.filter(function (x) { return x !== g; }); c.g.forEach(function (x) { x.p.forEach(function (p) { o[p.ph] = 1; }); }); g.p.forEach(function (p) { if (!o[p.ph]) delete c.sent[p.ph]; }); }); home(); });
  };

  // ── QR로 보내기 (1명씩, 또는 10·20명 묶음)
  function url(ps, t) { // 묶음은 iPhone 문자 앱의 여러 명 주소 형식
    return (ps.length > 1 ? 'sms:/open?addresses=' + ps.map(function (p) { return p.ph; }).join(',') : 'sms:' + ps[0].ph) + '&body=' + t.replace(/[%&#?+\n ]/g, function (c) { return { '\n': '%0A', ' ': '%20' }[c] || encodeURIComponent(c); });
  }
  // 확인용 번호: 묶음으로 보낼 때 같이 받는 우리 번호. 매장 폰은 기본, 직원 번호는 화면에서 추가(이 PC에만 저장, 코드에 적지 말 것). 고객 수·기록에는 안 들어감
  var cks = function (d) { return Array.isArray(d.ck) ? d.ck : [{ nm: '매장 폰', ph: '01051777824', on: 1 }]; };
  async function qr(cid, gid, seq, back) {
    if (!window.sewonQR) { var r = await fetch(RAW + 'qr-core.js?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 'QR 도구를 받지 못했어요. 5분쯤 뒤에 다시 눌러 주세요.'; (0, eval)(await r.text()); }
    var i = 0, ex = {}, test = false, adding = false, per = 1, n = seq.length > 1 ? +localStorage.getItem(KEY + '_n') || 1 : 1, O = D.createElement('div'); O.className = 'ov'; P.appendChild(O);
    var end = function () { O.remove(); back(); };
    function draw() {
      if (i >= seq.length) { // 다 보냈으면 일지 한 줄을 보여 줌
        var dc = find(load(), cid), dg = grp(dc, gid); if (seq.length < 2 && dg.p.length > 1 || !cnt(dc, dg)) return end(); var ln = diary(dc, dg), rest = left(load(), dc, dg).length;
        O.innerHTML = '<div><b style="font-size:16px;color:#1a7f37">' + (rest ? '끝까지 봤어요 · ' + rest + '명 남음' : '다 보냈어요 ✓') + '</b><div class="sub" style="margin-top:8px">업무일지에 붙여넣을 내용</div><div style="margin:6px 0 10px;padding:10px;border-radius:6px;background:#f5effa;font-size:13px">' + esc(ln) + '</div>' +
          '<div data-b style="display:flex;gap:6px"><button class="w m" data-q="dia">일지 복사</button><button class="w" data-q="next">다음 기간 추천</button><button class="w" data-q="end">닫기</button></div></div>'; O.dataset.ln = ln; return;
      }
      var d = load(), c = find(d, cid), K = cks(d), on = n > 1 ? K.filter(function (x) { return x.on; }) : []; per = Math.max(1, n - on.length); // 확인용까지 합쳐 10·20명
      var part = seq.slice(i, i + per), go = part.filter(function (p) { return !ex[p.ph] && !d.no[p.ph]; }), p = part[0], many = n > 1, q = null, last = i + per >= seq.length, tos = many ? (test ? [] : go).concat(on.filter(function (x) { return test || !go.some(function (y) { return y.ph === x.ph; }); })) : go;
      if (!test && !go.length) tos = [];
      var done = go.length && go.every(function (x) { return c.sent[x.ph]; });
      if (tos.length) try { q = window.sewonQR(0, 'L'); q.addData(url(tos, grp(c, gid).tx || c.text)); /* g.tx: 그 명단만 쓰는 문구 */ q.make(); } catch (e) { if (many) { n = n > 10 ? 10 : 1; draw(); var w = O.querySelector('[data-w]'); w.textContent = '문구가 길어서 ' + n + '명씩으로 줄였어요.'; w.className = 'er'; return; } O.remove(); return fail('문구가 너무 길어서 QR을 만들지 못했어요. 문구를 줄여 주세요.'); }
      O.innerHTML = '<div' + (many ? ' style="width:680px"' : '') + '>' +
        (seq.length > 1 ? '<div data-b style="display:flex;gap:6px;justify-content:center;margin-bottom:8px">' + [1, 10, 20].map(function (k) { return '<button data-q="n" data-n="' + k + '" style="width:72px"' + (k === n ? ' class="on"' : '') + '>' + k + '명씩</button>'; }).join('') + '</div>' : '') +
        '<b style="font-size:16px">' + (test ? '시험 · 확인용 번호 ' + on.length + '개에만' : many ? '고객 ' + go.length + '명' + (on.length ? ' + 확인용 ' + on.length + '개' : '') : esc(p.nm) + ' ' + tel(p.ph)) + '</b><div style="color:' + C + '">' + esc(c.name) + ' · <b>' + (i + 1) + (many && part.length > 1 ? '~' + (i + part.length) : '') + ' / ' + seq.length + '</b></div>' +
        (many ? '<div class="ck"><b>확인용</b>' + K.map(function (x, k) { return '<label><input type="checkbox" data-q="ck" data-k="' + k + '"' + (x.on ? ' checked' : '') + '>' + esc(x.nm) + ' ' + x.ph.slice(-4) + '</label><span class="lk" data-q="ckx" data-k="' + k + '" title="번호 지우기">✕</span>'; }).join('') +
          (adding ? '<span data-b style="display:flex;gap:4px"><input data-cn placeholder="이름 (명단 붙여넣기)" style="width:132px"><input data-cp placeholder="010-0000-0000" inputmode="tel" style="width:112px"><button data-q="ckadd">저장</button></span>' : '<span class="lk" data-q="add">＋ 직원 번호</span>') +
          '<span class="lk" data-q="test">' + (test ? '시험 끝내기' : '확인용으로만 시험') + '</span></div>' : '') +
        (many ? '<div class="er" style="margin:4px 0 0">' + (test ? on.length < 2 ? '번호가 2개는 있어야 단체방이 되는지 알 수 있어요. 직원 번호를 추가해 주세요.' : '직원 폰에 매장 번호만 보이는지 확인해 주세요. 다른 번호가 보이면 1명씩 보내세요.' : 'iMessage·RCS·그룹 메시지를 끄고 보내세요. 켜져 있으면 고객끼리 번호가 보일 수 있어요.') + '</div>' : '<div class="sub" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(p.it) + '</div>') +
        '<div class="' + (many ? 'mq' : '') + '">' + (q ? q.createImgTag(Math.max(3, Math.floor(380 / q.getModuleCount())), 8) : '<div class="sub" style="padding:40px">' + (test ? '확인용 번호를 체크해 주세요.' : '보낼 고객이 없어요.') + '</div>') +
          (many && !test ? '<div class="nm"><div class="sub">누르면 이번에 빼요</div>' + part.map(function (x) { var off = ex[x.ph] || d.no[x.ph]; return '<div data-q="ex" data-p="' + x.ph + '" title="' + esc(x.it) + '" style="' + (off ? 'color:#bbb;text-decoration:line-through' : '') + '">' + esc(x.nm) + ' ' + x.ph.slice(-4) + '</div>'; }).join('') + '</div>' : '') + '</div>' +
        '<div class="sub" data-w>' + (test ? '시험은 보낸 기록에 안 남아요' : done ? '<b class="ok">보냄으로 기록됨</b> · <span class="lk" data-q="undo">보냄 취소</span>' : many ? '찍고 나서 받는 사람이 ' + tos.length + '명인지 보고, 보낸 뒤 눌러 주세요' : '아이폰 카메라로 찍고, 문자를 보낸 뒤 눌러 주세요') + '</div>' +
        (test ? '<div data-b style="display:flex;margin-top:8px"><button class="w m" data-q="test">시험 끝내기</button></div>' : '<div data-b style="display:flex;gap:6px;margin-top:8px"><button class="w" data-q="prev"' + (i ? '' : ' disabled') + '>◀ 이전</button><button class="w" data-q="skip">건너뛰기</button><button class="w m" data-q="ok">' + (done || !go.length ? '다음 ▶' : (many ? go.length + '명 ' : '') + (last ? '보냄 · 완료 ✓' : '보냄 · 다음 ▶')) + '</button></div>') +
        '<div style="margin-top:8px">' + (many ? '' : '<span class="lk" data-q="no">수신 거부 고객</span> &nbsp; ') + '<span class="lk" data-q="end">닫기 (나중에 이어서)</span></div></div>';
    }
    O.addEventListener('paste', guard(async function (e) { // '이름 번호' 여러 줄을 붙여넣으면 한꺼번에 저장. 처음엔 체크를 꺼 두고 보낼 때 고름
      if (!e.target.matches('[data-cn],[data-cp]')) return;
      var L = e.clipboardData.getData('text').split(/\r?\n/).map(function (x) { var m = x.match(/01\d[\s.-]*\d{3,4}[\s.-]*\d{4}/); return m && { nm: x.replace(m[0], ' ').replace(/[\s,:·]+/g, ' ').trim().slice(0, 12) || '직원', ph: m[0].replace(/\D/g, ''), on: 0 }; }).filter(Boolean);
      if (!L.length || (L.length < 2 && L[0].nm === '직원')) return; e.preventDefault();
      mut(function (d) { d.ck = cks(d); L.forEach(function (x) { if (!d.ck.some(function (y) { return y.ph === x.ph; })) d.ck.push(x); }); }); adding = false; draw();
    }));
    O.onclick = guard(async function (e) {
      e.stopPropagation(); var b = e.target.closest('[data-q]'); if (!b || b.disabled) return; var a = b.dataset.q, part = seq.slice(i, i + per), go = part.filter(function (x) { return !ex[x.ph]; });
      if (a === 'end') return end(); if (a === 'dia') return copy(b, O.dataset.ln); if (a === 'next') { O.remove(); pick(cid); return act.rec(); }
      if (a === 'test') { test = !test; return draw(); }
      if (a === 'add') { adding = true; draw(); return O.querySelector('[data-cn]').focus(); }
      if (a === 'ck') { mut(function (d) { d.ck = cks(d); d.ck[+b.dataset.k].on = b.checked ? 1 : 0; }); return draw(); }
      if (a === 'ckx') return twice(b, function () { mut(function (d) { d.ck = cks(d); d.ck.splice(+b.dataset.k, 1); }); draw(); });
      if (a === 'ckadd') {
        var cp = O.querySelector('[data-cp]'), v = cp.value.replace(/\D/g, ''), nm = O.querySelector('[data-cn]').value.trim() || '직원';
        if (!/^01\d{8,9}$/.test(v) || cks(load()).some(function (x) { return x.ph === v; })) { cp.style.borderColor = '#c62828'; cp.focus(); return; }
        mut(function (d) { d.ck = cks(d); d.ck.push({ nm: nm, ph: v, on: 1 }); }); adding = false; return draw();
      }
      if (a === 'n') { test = false; n = +b.dataset.n; localStorage.setItem(KEY + '_n', n); return draw(); }
      if (a === 'ex') { ex[b.dataset.p] = !ex[b.dataset.p]; return draw(); }
      if (a === 'undo') { mut(function (d) { var c = find(d, cid); go.forEach(function (x) { delete c.sent[x.ph]; }); }); return draw(); }
      if (a === 'no') return twice(b, function () { mut(function (d) { d.no[part[0].ph] = { nm: part[0].nm, d: now() }; }); i++; draw(); });
      if (a === 'ok') mut(function (d) {
        var c = find(d, cid), g = grp(c, gid), k = 0; go.forEach(function (x) { if (!c.sent[x.ph] && !d.no[x.ph]) { c.sent[x.ph] = now(); k = 1; } });
        if (k) { var t = g.tx || c.text, h = g.h = Array.isArray(g.h) ? g.h : []; if (!h.some(function (v) { return v.d === now() && v.t === t; })) h.push({ d: now(), t: t }); } // g.h: 그날 실제로 보낸 문구. 나중에 문구를 고쳐도 남음
      });
      i = a === 'prev' ? Math.max(0, i - per) : i + per; draw();
    });
    draw();
  }
  act.send = function (b) { var d = load(), c = find(d, b.dataset.c), g = grp(c, b.dataset.g); return qr(c.id, g.id, left(d, c, g), home); };
  act.one = function (b) { var c = find(load(), b.dataset.c), g = grp(c, b.dataset.g), t = P.scrollTop; return qr(c.id, g.id, g.p.filter(function (p) { return p.ph === b.dataset.p; }), function () { list(c.id, g.id); P.scrollTop = t; }); };

  // ── 상품 사진 4개(2칸 2줄)나 6개(3칸 2줄) 합치기: 우리 매장 재고 중에서 골라 문자에 붙일 사진 한 장으로 (camp-pic.js)
  var BG = null, SEL = [], PT = 'bag', PS = true, PQ = ''; // PT 종류, PS 할인·행사만, PQ 검색어
  async function bags() { // 재고 조회(P04091FR)와 판매구분 확인만 함
    var t = now(), b = new URLSearchParams({ h_act_yn: 'Y', txt_sizest: '', size_wi: '', txt_G1: '', txt_G2: '', txt_G3: '', txt_G4: '', txt_G5: '', txt_sdate: t, txt_sstyleno: '', txt_sstylename: '', sel_zone: '', chk_jaego: 'Y', txt_PG: '' });
    var r = await fetch('/mulberry/04_Stock/P04091FR.asp', { method: 'POST', credentials: 'include', referrer: location.origin + '/mulberry/04_Stock/ZZ_Main_Frame.asp?menu=02', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: b.toString() });
    var d = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html'), nm = {}, nb = {}, L = [], by = {}, off = {};
    try { var k = JSON.parse(localStorage.getItem('sewon_names') || '{}'); nm = k.nm || {}; nb = k.nb || {}; } catch (e) {}
    try { if (!window.sewonOfficial) (0, eval)(await (await fetch(RAW + 'siblings.js?t=' + Date.now(), { cache: 'no-store' })).text()); off = (await window.sewonOfficial()).byCode || {}; } catch (e) {}
    d.querySelectorAll('tr[onclick*="Pop_StyleDetail"]').forEach(function (tr) {
      var c = Array.prototype.map.call(tr.children, function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); }), cd = c[0].toUpperCase(), f = num(c[3]), n = num(c[4]);
      if (!/^[A-Z]{2}\d{4}\//.test(cd) || /^ZA/.test(cd) || num(c[7]) <= 0) return; if (by[cd]) { by[cd].q += num(c[7]); return; } // 사이즈만 다른 줄은 합침
      L.push(by[cd] = { c: cd, ko: off[cd] || '', color: c[1], size: c[2], q: num(c[7]), n: nm[cd] || nb[cd.split('/')[0]] || '', off: f && n < f ? Math.round((1 - n / f) * 100) : 0, tag: '' });
    });
    if (!L.length) throw '재고를 불러오지 못했어요. 로그인을 확인하고, 재고 메뉴를 한 번 열었다가 다시 해주세요.';
    return L.sort(function (a, b) { return b.q - a.q; });
  }
  async function tags(L, say) { // 할인·행사 확인은 보려는 종류만
    var t = now();
    var done = 0, i = 0;
    await Promise.all([0, 1, 2, 3, 4, 5].map(async function () {
      while (i < L.length) {
        var x = L[i++], h = new TextDecoder('euc-kr').decode(await (await fetch('/mulberry/00_Common/lib/CommInfoPrcs.asp?mode=price&styleno=' + encodeURI(x.c) + '&color=' + encodeURI(x.color) + '&size=' + encodeURI(x.size) + '&sdate=' + t.replace(/-/g, '') + '&type=0', { credentials: 'include' })).arrayBuffer());
        var g = function (n) { var m = h.match(new RegExp(n + '\\s*=\\s*"([^"]*)"')); return m ? m[1] : ''; }, kd = g('g_slekind'), dc = +g('g_dc') || 0;
        if (kd === '1' && dc) x.tag = '행사 ' + dc + '%'; else if (kd && kd !== '0' && kd !== '1' && kd !== '8') x.tag = '할인' + (x.off ? ' ' + x.off + '%' : '');
        x.ok = 1; say(Math.round(++done / L.length * 100));
      }
    }));
  }
  var PK = [['bag', '가방'], ['slg', '지갑·소품'], ['etc', '그 외'], ['', '전체 재고']];
  var ptype = function (x) { var y = { c: x.c, n: x.n + ' ' + x.ko }; return kind('allbag', y) ? 'bag' : kind('slg', y) ? 'slg' : 'etc'; }, inType = function (x) { return !PT || ptype(x) === PT; };
  function grid() {
    var q = PQ.trim().toUpperCase().split(/\s+/).filter(Boolean), L = BG.filter(function (x) { var t = (x.c + ' ' + x.n + ' ' + x.ko + ' ' + x.ko.replace(/\s+/g, '')).toUpperCase(); return inType(x) && (!PS || x.tag) && q.every(function (w) { return t.indexOf(w) >= 0; }); });
    $('[data-pn]').textContent = L.length + '종 · 고른 상품 ' + SEL.length + '개';
    $('.pg').innerHTML = L.map(function (x) { var k = SEL.indexOf(x.c) + 1; return '<div data-a="ps" data-p="' + esc(x.c) + '" title="' + esc(x.ko || x.n) + '"' + (k ? ' class="on"' : '') + '>' + (k ? '<i>' + k + '</i>' : '') + '<img loading="lazy" src="https://images.mulberry.com/i/mulberrygroup/G_' + esc(x.c.replace('/', '_')) + '.webp?w=200" alt="" onerror="this.parentNode.classList.add(\'no\')"><span>' + esc(x.c) + '</span><span class="nm2">' + esc(x.ko || x.n || ' ') + '</span><span class="sub">' + x.q + '개' + (x.tag ? ' · ' + x.tag : '') + '</span></div>'; }).join('') || '<p class="sub">맞는 상품이 없어요.' + (PS ? ' [할인·행사만]을 끄고 보세요.' : '') + '</p>';
    var m = $('[data-a=mk]'); n = SEL.length; m.disabled = n !== 4 && n !== 6; m.textContent = n === 4 ? '4개를 한 장으로 합치기 (2칸 2줄) · 2개 더 고르면 3칸 2줄' : n === 6 ? '6개를 한 장으로 합치기 (3칸 2줄)' : (n < 4 ? 4 - n : 1) + '개 더 골라 주세요 (4개나 6개)';
  }
  function picView() {
    B.innerHTML = '<div class="row hd"><b>상품 사진 만들기</b><span class="lk" data-a="home">돌아가기</span></div><div class="sub">누른 순서대로 왼쪽 위부터 들어가요 · 재고 많은 순</div>' +
      '<div class="row">' + PK.map(function (k) { return '<button data-a="pt" data-v="' + k[0] + '"' + (PT === k[0] ? ' class="on"' : '') + '>' + k[1] + '</button>'; }).join('') + '<button data-a="pf"' + (PS ? ' class="on"' : '') + ' style="margin-left:auto">할인·행사만' + (PS ? ' ✓' : '') + '</button></div>' +
      '<div class="row"><input data-pq placeholder="품번이나 상품명 · 품번 여러 개를 붙여넣으면 바로 골라져요" value="' + esc(PQ) + '" style="flex:1"><span class="sub nw" data-pn></span></div><div class="tag" data-pm></div>' +
      '<div class="pg"></div><div class="row pb"><button class="m w" data-a="mk"></button></div>';
    $('[data-pq]').oninput = function () { PQ = this.value; grid(); };
    $('[data-pq]').onpaste = function (e) { // 품번이 2개 이상이면 적힌 순서대로 최대 6개를 골라 맨 앞에 보여 줌 (우리 매장 재고에 있는 것만)
      var a = (e.clipboardData.getData('text').toUpperCase().match(/[A-Z]{2}\d{4}\s?[\/_-]\s?\d{3}[A-Z]\d{3}/g) || []).map(function (x) { return x.slice(0, 6) + '/' + x.slice(-7); }).filter(function (x, i, z) { return z.indexOf(x) === i; });
      if (a.length < 2 || busy) return; e.preventDefault();
      var has = a.filter(function (x) { return BG.some(function (y) { return y.c === x; }); }), no = a.filter(function (x) { return has.indexOf(x) < 0; });
      SEL = has.slice(0, 6); PT = ''; PS = false; PQ = ''; BG = SEL.map(function (x) { return BG.filter(function (y) { return y.c === x; })[0]; }).concat(BG.filter(function (y) { return SEL.indexOf(y.c) < 0; }));
      picView(); $('[data-pm]').textContent = (no.length ? '우리 매장 재고에 없어서 뺐어요: ' + no.join(', ') : '') + (has.length > 6 ? (no.length ? ' · ' : '') + '사진에는 6개까지 들어가서 앞의 6개를 골랐어요' : '');
    }; grid();
  }
  async function need() { // 할인·행사만 볼 때, 아직 확인 안 한 상품만 세원에 물어봄
    var L = PS ? BG.filter(function (x) { return inType(x) && !x.ok; }) : []; if (!L.length) return;
    busy = true; $('.pg').innerHTML = '<p class="sub">할인·행사 확인 중… <b data-pc>0</b>%</p>';
    try { await tags(L, function (n) { var x = $('[data-pc]'); if (x) x.textContent = n; }); } catch (e) { throw '할인·행사 확인이 끊겼어요. 로그인을 확인하고 다시 눌러 주세요.'; } finally { busy = false; }
  }
  act.pic = async function () {
    if (busy) return;
    if (!BG) {
      busy = true; B.innerHTML = '<div class="sub" style="padding:24px;text-align:center">우리 매장 재고 불러오는 중…</div>';
      try { BG = await bags(); } catch (e) { home(); throw typeof e === 'string' ? e : '재고를 불러오지 못했어요. 로그인을 확인해 주세요.'; } finally { busy = false; }
      if (!B.isConnected) return;
    }
    picView(); await need(); if ($('.pg')) grid();
  };
  act.pt = async function (b) { PT = b.dataset.v; picView(); await need(); if ($('.pg')) grid(); };
  act.pf = async function () { PS = !PS; picView(); await need(); if ($('.pg')) grid(); };
  act.ps = function (b) {
    var c = b.dataset.p, i = SEL.indexOf(c); if (i >= 0) SEL.splice(i, 1); else if (SEL.length < 6) SEL.push(c); else return;
    var t = $('.pg').scrollTop; grid(); $('.pg').scrollTop = t;
  };
  act.mk = async function (b) {
    b.disabled = true; b.textContent = '합치는 중…';
    try {
      if (!window.sewonBagPic || !window.sewonPicFont) { var r = await fetch(RAW + 'camp-pic.js?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw '사진 도구를 받지 못했어요. 5분쯤 뒤에 다시 눌러 주세요.'; (0, eval)(await r.text()); }
      PB = await window.sewonBagPic(SEL);
    } catch (e) { picView(); throw typeof e === 'string' ? e : '사진을 합치지 못했어요. 사진이 안 보이는 상품은 빼고 다시 해주세요.'; }
    await tplView(); P.scrollTop = 0;
  };
  // 사진 템플릿 고르기. 로고 그림·고른 템플릿·제목은 이 PC에만 저장
  var PB = null, TK = 'sewon_camp_tpl', TP = [['hero', '대표 크게'], ['card', '크림 카드'], ['color', '컬러 칸'], ['gold', '새해 버건디'], ['plain', '기본'], ['logo', '가운데 로고'], ['line', '선 나눔'], ['frame', '테두리'], ['title', '제목']];
  function tset(v) { var o = {}; try { o = JSON.parse(localStorage.getItem(TK) || '{}') || {}; } catch (e) {} if (v) { Object.keys(v).forEach(function (k) { o[k] = v[k]; }); localStorage.setItem(TK, JSON.stringify(o)); } return { k: TP.some(function (t) { return t[0] === o.k; }) ? o.k : 'logo', title: typeof o.title === 'string' ? o.title : 'WINTER SELECTION', f: o.f || 'eb-garamond', logo: /^data:image\/png;base64,/.test(o.logo || '') ? o.logo : '' }; }
  async function tplView() {
    var o = tset(), lg = null, TS = TP.filter(function (t) { return PB.cells.length === 4 || !window.sewonPicNew[t[0]]; }); if (!TS.some(function (t) { return t[0] === o.k; })) o.k = 'line'; if (o.logo) try { lg = new Image(); lg.src = o.logo; await lg.decode(); } catch (e) { lg = null; }
    var fok = await window.sewonPicFont(o.f); if (!B.isConnected) return;
    var u = function (k, w) { var c = window.sewonPicTpl(PB, k, lg, o.title.trim() || ' ', o.f); if (!w) return c.toDataURL('image/jpeg', 0.9); var t = D.createElement('canvas'); t.width = w; t.height = Math.round(w * c.height / c.width); var g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', 0.85); }, big = u(o.k);
    B.innerHTML = '<div class="row hd"><b>사진 완성</b><span class="lk" data-a="pic">다시 고르기</span></div>' +
      '<div class="tps">' + TS.map(function (t) { return '<button data-a="tp" data-v="' + t[0] + '"' + (t[0] === o.k ? ' class="on"' : '') + '><img src="' + u(t[0], 200) + '"><span>' + t[1] + '</span></button>'; }).join('') + '</div>' +
      (o.k === 'title' || window.sewonPicNew[o.k] ? '<div class="row"><span class="l">제목</span><input data-tt maxlength="30" value="' + esc(o.title) + '" style="flex:1"><button data-a="tt">바꾸기</button></div><div class="row"><span class="l">글씨체</span>' + window.sewonPicFonts.map(function (f) { return '<button data-a="tf" data-v="' + f[0] + '"' + (f[0] === o.f ? ' class="on"' : '') + '>' + f[1] + '</button>'; }).join('') + (fok ? '' : '<span class="er">글씨체를 받지 못해 기본으로 나와요. 다시 눌러 보세요.</span>') + '</div>' : '') +
      (o.k === 'plain' ? '' : '<div class="row"><span class="l">로고</span><button data-a="lgf">' + (lg ? '로고 바꾸기' : '로고 파일 넣기') + '</button>' + (lg ? '<button data-a="lgx">로고 빼기</button>' : '') + '<span class="sub">' + (lg ? '다음에도 이 로고가 들어가요' : '로고를 캡처해서 Ctrl+V 해도 돼요') + '</span></div>') +
      '<img data-res style="display:block;max-width:100%;max-height:max(260px,calc(100vh - 330px));margin:8px auto;border:1px solid #eee" src="' + big + '">' +
      '<div class="row"><a data-dl download="상품 사진 ' + now() + '.jpg" href="' + big + '" style="flex:1;height:38px;line-height:38px;border-radius:6px;background:' + C + ';color:#fff;font-weight:bold;text-align:center;text-decoration:none">사진 저장</a></div>' +
      '<div class="sub">저장한 뒤 카카오톡 나와의 채팅 등으로 매장 폰에 보내서 문자에 붙여 주세요. 배경을 맞추느라 색이 조금 밝게 보일 수 있어요.</div>';
  }
  act.tp = function (b) { tset({ k: b.dataset.v }); return tplView(); };
  act.tf = function (b) { tset({ f: b.dataset.v, title: $('[data-tt]').value }); return tplView(); };
  act.tt = function () { tset({ title: $('[data-tt]').value }); return tplView(); };
  act.lgx = function () { tset({ logo: '' }); return tplView(); };
  var useLogo = guard(async function (f) { if (!f || !PB || !$('[data-res]')) return; var v = await window.sewonLogoCut(f), o = tset(); tset({ logo: v, k: o.k === 'plain' ? 'logo' : o.k }); await tplView(); });
  act.lgf = function () { var i = D.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = function () { useLogo(i.files[0]); }; i.click(); };
  D.addEventListener('paste', function pst(e) {
    if (!P.isConnected) return D.removeEventListener('paste', pst); if (!$('[data-res]')) return;
    var f = [].filter.call(e.clipboardData && e.clipboardData.files || [], function (x) { return /^image\//.test(x.type); })[0]; if (f) { e.preventDefault(); useLogo(f); }
  });

  // ── 엑셀 저장·백업
  function down(name, txt, type) { var a = D.createElement('a'), u = URL.createObjectURL(new Blob([txt], { type: type })); a.href = u; a.download = name; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 10000); }
  act.csv = function () {
    var d = load(), R = [['문자', '고객 조건', '이름', '연락처', '구매 내역', '보낸 날', '수신 거부']], q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    d.c.forEach(function (c) { c.g.forEach(function (g) { g.p.forEach(function (p) { R.push([c.name, g.label, p.nm, tel(p.ph), p.it, c.sent[p.ph] || '', d.no[p.ph] ? 'O' : '']); }); }); });
    down('행사문자_기록_' + now() + '.csv', '\ufeff' + R.map(function (r) { return r.map(q).join(','); }).join('\r\n'), 'text/csv;charset=utf-8');
  };
  act.bak = function () { down('행사문자_백업_' + now() + '.json', JSON.stringify(load()), 'application/json'); };
  act.res = function () { $('[data-file]').click(); };
  $('[data-file]').onchange = guard(async function (e) {
    var f = e.target.files[0], n; if (!f) return; var tx = await f.text(); e.target.value = '';
    var ph = /^01\d{8,9}$/, id = /^[a-z0-9]+$/, str = function (v) { return typeof v === 'string'; };
    try { // 형식이 다른 파일은 받지 않음
      n = JSON.parse(tx);
      if (!n.no || !Object.keys(n.no).every(function (p) { return ph.test(p); }) || !n.c.every(function (c) { return id.test(c.id) && str(c.name) && str(c.text) && Object.keys(c.sent).every(function (p) { return ph.test(p) && isD(c.sent[p]); }) && c.g.every(function (g) { return id.test(g.id) && str(g.label) && g.p.every(function (p) { return ph.test(p.ph); }); }); })) throw 0;
    } catch (e) { throw '행사 문자 백업 파일이 아니에요.'; }
    mut(function (d) { // 지금 기록은 두고 합침
      n.c.forEach(function (c) { var o = find(d, c.id); if (!o) return d.c.push(c); Object.keys(c.sent).forEach(function (p) { o.sent[p] = o.sent[p] || c.sent[p]; }); c.g.forEach(function (g) { if (!grp(o, g.id)) o.g.push(g); }); });
      Object.keys(n.no).forEach(function (p) { d.no[p] = d.no[p] || n.no[p]; });
    });
    home();
  });

  B.addEventListener('click', guard(async function (e) { var b = e.target.closest('[data-a]'); if (b && !b.disabled && act[b.dataset.a]) { if (busy && b.dataset.a !== 'home') return; await act[b.dataset.a](b); } }));
  guard(home)();
})();
