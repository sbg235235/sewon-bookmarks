// 고객 조회: 이름·전화번호 일부로 세원 고객정보조회(P05021FR)를 조회만 함. 줄을 누르면 복사, [구매내역]은 줄 아래에 사진과 함께 펼침(세원 창은 그 안의 버튼)
// 예전에는 숨은 창에 결과 전체를 그려서 "010"까지만 쳐도 전 고객이 불려 와 엣지가 멈췄음 → 글자로만 받고, 너무 넓은 검색은 막고, 100명까지만 읽음
(function () {
  var ID = 'yn-quick', C = '#6b3d8f', MAX = 100, CAP = 300 * 1024, WAIT = 10000;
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
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  P.id = ID;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:640px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);box-sizing:border-box;z-index:2147483646;background:#fff;border:2px solid ' + C +
    ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222;text-align:left;display:flex;flex-direction:column;overflow:hidden';
  P.innerHTML = '<style>' + I + ' .li{display:grid;grid-template-columns:minmax(0,1fr) 112px 72px 78px 80px minmax(0,1fr) 62px;gap:8px;align-items:center;padding:5px 12px;border-bottom:1px solid #eee;cursor:pointer;white-space:nowrap}' +
    I + ' .li:hover{background:#f5effa}' + I + ' .li.ok{background:#e3f4e7}' + I + ' .li>*{overflow:hidden;text-overflow:ellipsis}' + I + ' .li span{color:#666;font-size:12px}' + I + ' .li .am{text-align:right}' +
    I + ' .li.hd{cursor:default;background:#fff;padding:2px 12px}' + I + ' .li.hd span{color:#999;font-size:11px}' +
    I + ' .li button{height:26px;box-sizing:border-box;padding:0;border:1px solid #d8cfe2;border-radius:6px;background:#f5effa;color:' + C + ';font:12px "Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer}' +
    I + ' .li.hm{grid-template-columns:minmax(0,1fr) 112px 72px 78px 80px minmax(0,1fr) 62px 20px}' + I + ' .li i{font-style:normal;text-align:center;color:#aaa;font-size:13px;line-height:26px}' + I + ' .li i:hover{color:#c62828}' +
    I + ' .by{padding:8px 12px 12px;border-bottom:1px solid #d8cfe2;background:#fbf9fd}' + I + ' .by .t{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:#666;font-size:12px}' + I + ' .by .t span{flex:1}' +
    I + ' .by button{height:26px;box-sizing:border-box;padding:0 10px;border:1px solid #d8cfe2;border-radius:6px;background:#fff;color:' + C + ';font:12px "Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer}' +
    I + ' .by .g{border:1px solid #e6dcef;border-radius:6px;background:#fff;overflow:hidden}' + I + ' .by .c{display:grid;grid-template-columns:52px 104px minmax(0,1fr) 92px 50px;gap:0 10px;align-items:center;padding:5px 8px;border-top:1px solid #eee;font-size:12px;line-height:1.5}' + I + ' .by .c:first-child{border-top:0}' +
    I + ' .by .h{padding:3px 8px;color:#999;font-size:11px}' + I + ' .by .d,' + I + ' .by .w,' + I + ' .by .s{white-space:nowrap}' + I + ' .by .w{text-align:right}' + I + ' .by .s{text-align:center;overflow:hidden;text-overflow:ellipsis}' + I + ' .by .i{overflow-wrap:anywhere}' + I + ' .by .c small{display:block;color:#888;font-size:11px}' +
    I + ' .by .p{position:relative;width:52px;height:64px;background:#f6f6f6;border-radius:4px;text-align:center;line-height:64px;color:#aaa;font-size:10px;white-space:nowrap;overflow:hidden}' + I + ' .by .p img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;background:#f6f6f6}' + I + ' .by .p img[data-none]:not([src^="blob:"]){display:none}' + I + ' .by .p a{display:block;color:' + C + ';font-size:10px;text-decoration:underline}' +
    '@media(max-width:500px){' + I + ' .by .c{grid-template-columns:52px minmax(0,1fr) auto;grid-template-areas:"p d s" "p i w"}' + I + ' .by .p{grid-area:p}' + I + ' .by .d{grid-area:d}' + I + ' .by .i{grid-area:i}' + I + ' .by .w{grid-area:w}' + I + ' .by .s{grid-area:s;text-align:right}' + I + ' .by .h{display:none}' + I + ' .li{grid-template-columns:minmax(0,1fr) 108px 74px 58px}' + I + ' .li.hm{grid-template-columns:minmax(0,1fr) 104px 70px 56px 18px;gap:6px}' + I + ' .li .pc{display:none}}</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="font-size:14px;flex:1">고객 조회</b><span data-x style="cursor:pointer;font-size:18px">✕</span></div>' +
    '<div style="padding:10px 12px 6px"><input data-q autocomplete="off" placeholder="이름 2글자 이상 또는 전화번호 4자리 이상" style="width:100%;box-sizing:border-box;height:38px;padding:0 10px;font:15px \'Malgun Gothic\',sans-serif;border:1px solid #d8cfe2;border-radius:6px">' +
    '<div data-m style="color:#666;font-size:12px;margin-top:6px">누르면 복사돼요</div></div><div data-l style="overflow:auto"></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); }, Q = $('[data-q]'), M = $('[data-m]'), L = $('[data-l]'), timer = null, run = null, seq = 0, last = '';
  $('[data-x]').onclick = function () { clearTimeout(timer); if (run) run.abort(); P.remove(); };

  // 세원은 번호를 010-1234-5678 모양으로 찾음 → 붙여 쳐도 줄표를 넣어 줌
  function tel(d) {
    if (/^01\d/.test(d)) {
      if (d.length <= 3) return d;
      if (d.length === 10 && d.slice(0, 3) !== '010') return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
      return d.slice(0, 3) + '-' + d.slice(3, 7) + (d.length > 7 ? '-' + d.slice(7, 11) : '');
    }
    return d.length > 4 ? d.slice(0, 4) + '-' + d.slice(4, 8) : d;
  }
  // 검색해도 되는지: 너무 넓으면 이유를 돌려줌 (전 고객이 불려 오는 것 방지)
  function plan(v, enter) {
    v = v.trim(); if (!v) return { no: recent().length ? '최근 조회한 고객 · 누르면 복사돼요' : '누르면 복사돼요', home: 1 };
    // '이름 010-1234-5678 생년월일 고객코드'처럼 섞어 붙여넣어도 됨: 전화번호가 다 있으면 번호로, 없으면 이름으로 찾고 나머지 숫자로 좁힘
    var f = v.match(/(?:^|\D)(01\d[\s\-.]?\d{3,4}[\s\-.]?\d{4})(?!\d)/), ns = v.match(/\d[\d\-.]{2,}/g) || [];
    var nm = v.replace(/\d[\d\-.]{2,}/g, ' ').replace(/(^|\s)[\d\-.\/,:]+(?=\s|$)/g, ' ').replace(/[\/,:()]/g, ' ').replace(/\s+/g, ' ').trim().replace(/\s*(고객)?님$/, '');
    if (f) return { name: '', tel: tel(f[1].replace(/\D/g, '')), alt: nm.replace(/\s/g, '').length > 1 && !/[ㄱ-ㅎㅏ-ㅣ]/.test(nm) ? nm : '' };
    if (/^[\d\s\-.]+$/.test(v)) {
      var d = v.replace(/\D/g, '');
      if (/^01\d/.test(d) ? d.length < 6 : d.length < (enter ? 3 : 4)) return { no: /^01/.test(d) ? '010 뒤로 3자리 이상 더 넣어 주세요' : '번호를 4자리 이상 넣어 주세요' };
      return { name: '', tel: tel(d) };
    }
    if (/[ㄱ-ㅎㅏ-ㅣ]/.test(v)) return { no: '…' };
    return v.replace(/\s/g, '').length < 2 ? { no: '이름을 2글자 이상 넣어 주세요' } : nm.replace(/\s/g, '').length < 2 ? { name: v, tel: '' } : { name: nm, tel: '', ns: ns.map(function (x) { return x.replace(/\D/g, ''); }).filter(function (x) { return x.length > 2; }) };
  }
  // 최근 조회한 고객 5명: 이 PC의 이 브라우저(localStorage sewon_recent_cust)에만 저장. 저장소나 인터넷에 올리지 말 것
  function recent(add, del) {
    var K = 'sewon_recent_cust', A = []; try { A = JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) {}
    if (!Array.isArray(A)) A = [];
    if (del) { A = A.filter(function (x) { return x.id !== del; }); try { localStorage.setItem(K, JSON.stringify(A)); } catch (e) {} }
    if (add) { A = [add].concat(A.filter(function (x) { return x.id !== add.id; })).slice(0, 5); try { localStorage.setItem(K, JSON.stringify(A)); } catch (e) {} }
    return A;
  }
  // 세원은 http라 navigator.clipboard가 없음 → 숨은 글칸으로 복사
  function copy(t) {
    var a = D.createElement('textarea'), ok = false; a.value = t; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; P.appendChild(a); a.select();
    try { ok = D.execCommand('copy'); } catch (e) {} a.remove(); return ok;
  }
  // 구매내역: 세원 고객별 구매현황(Pop_CustSale)을 읽어 줄 아래에 사진과 함께 펼침. 다시 누르면 접음
  var names = null;
  async function nameOf() { // 한글 이름(공식몰) → 없으면 판매 내역의 영어 이름
    try { if (!window.sewonOfficial) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/siblings.js?t=' + Date.now(), { cache: 'no-store' })).text()); names = (await window.sewonOfficial()).byCode; } catch (e) { names = {}; }
  }
  // 옛 품번(MA12SSBG003처럼 '/' 없음)의 원래 품번: 세원 품번 조회의 품명 칸('HH7829 571')에 색상 번호를 붙임 → HH7829/571A100
  async function origin(R) {
    var S = R.filter(function (v) { return /^MA\w+$/.test(v.code); }).map(function (v) { return v.code; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
    await Promise.all(S.map(async function (c) {
      try {
        var t = new TextDecoder('euc-kr').decode(await (await fetch('/mulberry/00_Common/Popup/Pop_Style_Reg.asp?' + new URLSearchParams({ txt_styleno: c, sdate: '' }), { credentials: 'include' })).arrayBuffer()), m = t.match(new RegExp("SetValue\\(\\s*'[^']*'\\s*,\\s*'" + c + "'\\s*,\\s*'[^']*'\\s*,\\s*'([^']*)'")), p = m && m[1].toUpperCase().match(/^\s*([A-Z]{2}\d{4})[\s\/\-]*([0-9A-Z]{3})([0-9A-Z]{2,5})?\s*$/);
        if (p) R.forEach(function (v) { if (v.code === c) v.org = p[1] + '/' + p[2] + (p[3] || v.col || ''); });
      } catch (e) {}
    }));
  }
  // 사진 서버는 없는 품번에도 빈 그림(로고)을 줌 → 없는 품번의 크기와 같으면 '사진 없음'
  var blank = null, IMG = 'https://images.mulberry.com/i/mulberrygroup/G_';
  async function noPhoto(R) {
    var size = function (c) { return fetch(IMG + c.replace('/', '_') + '.webp?w=240').then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) { return b ? b.size : 0; }); };
    try { blank = blank || await size('ZZ9999/999Z999'); } catch (e) { return; }
    await Promise.all(R.map(async function (v) { var c = v.org || v.code; if (/^ZAX/.test(c)) return; try { v.none = c.indexOf('/') < 0 || [0, blank].indexOf(await size(c)) >= 0; } catch (e) {} }));
  }
  // 판매 직원·컬러 이름·할인: 구매현황에는 없어서 그날 우리 매장 판매 내역(P01031FR)에서 같은 고객·품번을 찾음. 정상(0) 먼저, 못 찾은 날만 나머지 구분. 다른 매장 판매와 2018년 8월 전 판매는 세원에 안 나옴
  async function sellers(x, R, live) {
    var num = function (v) { return String(v || '').replace(/[^\d-]/g, ''); };
    var day = async function (d, st) {
      if (!live()) return;
      try {
        var r = await fetch('/mulberry/01_Sale/P01031FR.asp?' + new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: d, txt_edate: d, Txt_StyleNo: '', sel_zone: '', sel_sletype: st }), { credentials: 'include' }); if (!r.ok) return;
        new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html').querySelectorAll('tr').forEach(function (tr) {
          if (tr.cells.length < 19 || tr.querySelector('tr')) return;
          var c = Array.prototype.map.call(tr.cells, function (t) { return t.textContent.replace(/\s+/g, ' ').trim(); }); if (c[0] !== d) return;
          var hp = num(c[10]), ok = hp && num(x.hp) ? hp === num(x.hp) : c[9] === x.name; if (!ok) return;
          var hit = R.filter(function (v) { return !v.sale && v.mine && v.d === d && v.code === c[3].toUpperCase(); }), same = hit.filter(function (v) { return num(v.won) === num(c[18]); })[0] || hit[0];
          if (same) same.sale = c;
        });
      } catch (e) {}
    };
    var go6 = async function (jobs) { var k = 0; await Promise.all([0, 1, 2, 3, 4, 5].map(async function () { while (k < jobs.length) { var j = jobs[k++]; await day(j[0], j[1]); } })); };
    var left = function () { return R.filter(function (v) { return v.mine && !v.sale; }).map(function (v) { return v.d; }).filter(function (d, i, a) { return a.indexOf(d) === i; }); };
    await go6(left().map(function (d) { return [d, 0]; }));
    var more = []; left().forEach(function (d) { for (var t = 1; t <= 8; t++) more.push([d, t]); }); await go6(more);
  }
  async function buys(x, row) {
    var old = row.nextElementSibling, open = old && old.classList.contains('by'), url = '/mulberry/00_Common/Popup/Pop_CustSale.asp?ps_cust=' + encodeURIComponent(x.id);
    L.querySelectorAll('.by').forEach(function (o) { o.remove(); }); if (open) return;
    var B = D.createElement('div'); B.className = 'by'; row.after(B);
    var draw = function (t, h) {
      B.innerHTML = '<div class="t"><span>' + t + '</span><button data-pop>세원 창으로 보기</button></div>' + (h || '');
      B.querySelector('[data-pop]').onclick = function () { host.open(url, 'Pop_CustSale', 'width=800,height=400,scrollbars=yes,resizable=yes'); };
    };
    draw('구매내역 불러오는 중…');
    try {
      var got = await Promise.all([fetch(url, { credentials: 'include' }).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }), names || nameOf()]); if (!B.isConnected) return;
      var doc = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(got[0]), 'text/html'), R = [], en = {};
      if (!/구매일/.test(doc.body.textContent)) throw 0; // 로그아웃 화면 등
      try { en = JSON.parse(localStorage.getItem('sewon_names') || '{}'); } catch (e) {}
      doc.querySelectorAll('tr').forEach(function (tr) {
        if (tr.cells.length < 10 || tr.querySelector('tr')) return;
        var c = Array.prototype.map.call(tr.cells, function (t) { return t.textContent.replace(/\s+/g, ' ').trim(); });
        if (/^\d{4}-\d\d-\d\d$/.test(c[1])) R.push({ d: c[1], shop: c[2], mine: /부산본점|부산서면/.test(c[2]), code: c[3].toUpperCase(), col: c[4], kind: c[6], q: c[8], won: c[9] });
      });
      R = R.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return a[0].d < b[0].d ? 1 : a[0].d > b[0].d ? -1 : b[1] - a[1]; }).map(function (v) { return v[0]; }); // 최근 구매부터
      await origin(R); if (!B.isConnected) return;
      var sell = null; // 판매 내역을 읽기 전 null, 다 읽으면 true
      var paint = function () {
        draw(R.length ? '<b>' + esc(x.name) + '</b> 구매내역 ' + R.length + '건 · 최근 구매부터' : '구매내역이 없어요', !R.length ? '' : '<div class="g"><div class="c h"><span>사진</span><span>구매일</span><span>제품</span><span class="w">금액</span><span class="s">판매 직원</span></div>' + R.map(function (v) {
          var w = new Date(+v.d.slice(0, 4), +v.d.slice(5, 7) - 1, +v.d.slice(8)).getDay(), zax = /^ZAX/.test(v.code), S = v.sale, back = v.kind && v.kind !== '판매';
          var oc = v.org || v.code, gg = '<a data-gg href="https://www.google.com/search?tbm=isch&q=' + encodeURIComponent('Mulberry ' + oc) + '" target="_blank" rel="noopener" title="구글에서 사진 찾기">구글 사진</a>';
          var nm = zax ? '바이백' : [S && S[5] !== v.code ? S[5] : (en.nm || {})[oc] || (en.nb || {})[oc.split('/')[0]], names[oc]].filter(Boolean).join(' · ');
          var off = S ? [/^(정상)?$/.test(S[12]) ? '' : S[12], /^(0%)?$/.test(S[13]) ? '' : S[13]].filter(Boolean).join(' ') : '';
          return '<div class="c"><div class="p">' + (zax ? '바이백' : v.none ? gg + '<img data-none src="' + IMG + esc(oc.replace('/', '_')) + '.webp?w=240">' : '<img loading="lazy" src="' + IMG + esc(oc.replace('/', '_')) + '.webp?w=240">') + '</div>' +
            '<div class="d">' + v.d + '(' + '일월화수목금토'.charAt(w) + ')' + (back ? ' <b style="color:#c62828">' + esc(v.kind) + '</b>' : '') + '</div>' +
            '<div class="i"><b style="color:' + C + '">' + esc(v.code) + '</b>' + (v.org ? ' <span title="원래 품번">→ <b style="color:#1a7f37">' + esc(v.org) + '</b></span>' : '') + (nm ? '<br>' + esc(nm) : '') + '<small>' + esc([S && S[7] || v.col, v.mine ? '' : v.shop].filter(Boolean).join(' · ')) + '</small></div>' +
            '<div class="w"><b>' + esc(v.won) + '원</b>' + (v.q && v.q !== '1' ? '<small>' + esc(v.q) + '개</small>' : '') + (off ? '<small>' + esc(off) + '</small>' : '') + '</div>' +
            '<div class="s">' + (S ? esc(S[1] || '-') : !v.mine ? '<small>타 매장</small>' : sell ? '-' : '…') + '</div></div>';
        }).join('') + '</div>');
      };
      paint();
      var again = function () { if (B.isConnected) { var y = L.scrollTop; paint(); L.scrollTop = y; } };
      if (R.length) { sellers(x, R, function () { return B.isConnected; }).then(function () { sell = true; again(); }); noPhoto(R).then(again); }
      row.scrollIntoView({ block: 'nearest' });
    } catch (e) { if (B.isConnected) draw('구매내역을 불러오지 못했어요. 세원 로그인 상태를 확인해 주세요'); }
  }
  function list(V, home) { // home: 최근 조회 목록 → 줄 끝에 지우기 ✕
    L.innerHTML = !V.length ? '' : '<div class="li hd' + (home ? ' hm' : '') + '"><span>이름</span><span>연락처</span><span class="pc">생년월일</span><span>가입일</span><span class="pc">고객코드</span><span class="pc am">구매금액</span><span></span>' + (home ? '<span></span>' : '') + '</div>' +
      V.map(function (x, i) { return '<div class="li' + (home ? ' hm' : '') + '" data-n="' + i + '"><b title="' + esc(x.name) + '">' + esc(x.name) + '</b><b>' + esc(x.hp) + '</b><span class="pc">' + esc(x.birth) + '</span><span>' + esc(x.join) + '</span><span class="pc">' + esc(x.code) + '</span><span class="pc am">' + esc(x.etc) + '</span><button data-buy>구매내역</button>' + (home ? '<i data-del title="최근 조회에서 지우기">✕</i>' : '') + '</div>'; }).join('');
    L.scrollTop = 0; L.onclick = function (e) {
      var b = e.target.closest('[data-n]'); if (!b) return;
      var x = V[+b.dataset.n]; if (e.target.closest('[data-del]')) { recent(null, x.id); last = ''; return go(false); } // 이 PC의 목록에서만 지움
      recent(x);
      if (e.target.closest('[data-buy]')) return buys(x, b);
      var ok = copy([x.name, x.hp, x.birth, x.join, x.code, x.etc].map(function (t) { return t || ''; }).join('\t').replace(/\t+$/, '')); // 엑셀에 칸별로 들어가게 탭으로
      L.querySelectorAll('.ok').forEach(function (o) { o.classList.remove('ok'); }); if (ok) b.classList.add('ok');
      M.textContent = ok ? '복사했어요 · ' + x.name + ' ' + x.hp : '복사하지 못했어요. 다시 눌러 주세요';
    };
  }
  var pad = function (n) { return String(n).padStart(2, '0'); }, ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  // 처음 한 번 고객정보조회 화면을 불러 세션만 준비 (화면에 그리지 않음)
  var ready = fetch('/mulberry/05_Cust/ZZ_Main_Frame.asp?menu=02', { credentials: 'include' }).then(function (r) { return r.arrayBuffer(); }).catch(function () {});
  async function load(p, sig) {
    var e = new Date(), s = new Date(); s.setDate(s.getDate() - 7);
    var r = await fetch('/mulberry/05_Cust/P05021FR.asp', { method: 'POST', credentials: 'include', signal: sig, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: enc({
      h_act_yn: 'Y', h_cust_code: '', txt_custnm: p.name, txt_tel: p.tel, Rdo_Gu1: 'Z', txt_edit: '1', txt_sdate: ymd(s), txt_edate: ymd(e), txt_sdate1: ymd(s).slice(5), txt_edate1: ymd(e).slice(5),
      Rdo_Gu2: 'Z', Rdo_Gu3: 'Z', Rdo_Gu4: 'Z', Rdo_Gu5: 'A' }) });
    if (!r.ok) throw new Error(r.status);
    var rd = r.body.getReader(), parts = [], n = 0, cut = false;
    for (;;) { var x = await rd.read(); if (x.done) break; parts.push(x.value); n += x.value.length; if (n > CAP) { cut = true; rd.cancel().catch(function () {}); break; } }
    var buf = new Uint8Array(n), o = 0; parts.forEach(function (b) { buf.set(b, o); o += b.length; });
    var doc = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(buf), 'text/html'), out = [];
    doc.querySelectorAll('tr').forEach(function (tr) {
      if (tr.cells.length < 11 || tr.querySelector('tr')) return;
      var c = Array.prototype.map.call(tr.cells, function (t) { return t.textContent.replace(/\s+/g, ' ').trim(); }), a = tr.querySelector('a[href*="Pop_CustSale"]'), m = a && a.getAttribute('href').match(/Pop_CustSale\(\s*'([^']+)'/);
      if (m) out.push({ id: m[1], code: c[1], name: c[2], hp: c[3].replace(/\s/g, ''), join: c[6], birth: c[7], etc: c[10].replace(/^\/\s*/, '') });
    });
    return { rows: out, cut: cut };
  }
  // 세원은 한글을 EUC-KR로 받음 → 글자표를 한 번 만들어 두고 바꿔 보냄
  var KR = null;
  function kr() {
    if (KR) return KR; KR = {};
    var b = [], at = [], a, t;
    for (a = 0x81; a <= 0xfe; a++) for (t = 0x41; t <= 0xfe; t++) if (t <= 0x5a || (t >= 0x61 && t <= 0x7a) || t >= 0x81) { b.push(a, t, 10); at.push([a, t]); }
    new TextDecoder('euc-kr').decode(new Uint8Array(b)).split('\n').forEach(function (c, i) { if (c.length === 1 && c !== '\ufffd' && !KR[c]) KR[c] = '%' + at[i][0].toString(16) + '%' + at[i][1].toString(16); });
    return KR;
  }
  function enc(o) {
    return Object.keys(o).map(function (k) {
      return k + '=' + Array.from(String(o[k])).map(function (c) { return c.charCodeAt(0) < 128 ? encodeURIComponent(c) : kr()[c] || '?'; }).join('');
    }).join('&');
  }
  async function go(enter) {
    clearTimeout(timer);
    var p = plan(Q.value, enter), key = p.no ? '' : p.name + '|' + p.tel + '|' + (p.ns || p.alt || '');
    if (p.no) { if (run) run.abort(); last = ''; M.textContent = p.no; list(p.home ? recent() : [], p.home); return; }
    if (key === last && !enter) return;
    last = key;
    if (run) run.abort(); // 새로 치면 앞 검색은 바로 그만둠
    var me = ++seq, ac = run = new AbortController(), late = false, kill = setTimeout(function () { late = true; ac.abort(); }, WAIT);
    M.textContent = '찾는 중…';
    try {
      await ready; if (me !== seq) return;
      var r = await load(p, ac.signal); if (me !== seq || !P.isConnected) return;
      var byName = !r.rows.length && p.alt; if (byName) { r = await load({ name: p.alt, tel: '' }, ac.signal); if (me !== seq || !P.isConnected) return; } // 번호가 바뀐 고객은 이름으로 한 번 더
      if (p.ns && p.ns.length) { var hit = r.rows.filter(function (x) { var h = [x.hp, x.birth, x.code].map(function (t) { return t.replace(/\D/g, ''); }).join(' '); return p.ns.some(function (n) { return h.indexOf(n) >= 0; }); }); if (hit.length) r.rows = hit; }
      if (r.rows.length === 1 && !r.cut) recent(r.rows[0]);
      var V = r.rows.slice(0, MAX), many = r.cut || r.rows.length > MAX;
      M.textContent = !V.length ? '찾는 고객이 없어요' : many ? '많아서 앞 ' + V.length + '명만 보여요. 더 넣어서 좁혀 주세요' : (byName ? '그 번호는 없어서 이름으로 찾았어요 · ' : '') + V.length + '명 · 누르면 복사돼요';
      list(V);
    } catch (e) {
      if (me !== seq || !P.isConnected || (ac.signal.aborted && !late)) return;
      last = ''; L.innerHTML = ''; M.textContent = late ? '세원 응답이 늦어서 멈췄어요. 이름이나 번호를 더 넣어 주세요' : '조회하지 못했어요. 세원 로그인 상태를 확인해 주세요';
    } finally { clearTimeout(kill); }
  }
  Q.oninput = function () { clearTimeout(timer); timer = setTimeout(function () { go(false); }, 500); };
  Q.onkeydown = function (e) { if (e.key === 'Enter' && !e.isComposing) go(true); };
  go(false); // 빈칸이면 최근 조회한 고객부터 보여 줌
  Q.focus();
})();
