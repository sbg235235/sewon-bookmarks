// 타겟 달성: 오늘·이번 주·이번 달 타겟 대비 세원 매출 (계산은 target-core.js)
(async function () {
  var ID = 'sewon_tgt', C = '#6b3d8f', G = '#1a7f37', LIB = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', SRI = 'sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw';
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
    I + ' .r{display:grid;grid-template-columns:76px 1fr;gap:4px 10px;padding:10px 0;border-bottom:1px solid #eee}' + I + ' .r>b{font-size:14px;color:' + C + '}' +
    I + ' .top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}' + I + ' .big{font-size:20px;font-weight:bold}' +
    I + ' .bar{height:12px;border-radius:6px;background:#eee6f4;overflow:hidden;margin:4px 0}' + I + ' .bar i{display:block;height:100%;background:' + C + '}' + I + ' .bar i.ok{background:' + G + '}' +
    I + ' .sub{color:#666;font-size:12px}' + I + ' .ok{color:' + G + '}' +
    I + ' table{width:100%;border-collapse:collapse;font-size:12px;margin-top:10px}' + I + ' th{background:#efe8f5;padding:4px 6px;text-align:right;white-space:nowrap}' + I + ' td{padding:4px 6px;border-bottom:1px solid #eee;text-align:right;white-space:nowrap}' +
    I + ' th:first-child,' + I + ' td:first-child{text-align:left}' + I + ' tr.now td{background:#f5effa;font-weight:bold}' +
    I + ' .bt{display:flex;gap:6px;margin-top:10px}' + I + ' .bt button{flex:1 1 0;height:38px;border:1px solid ' + C + ';border-radius:6px;background:#f5effa;color:' + C + ';font:bold 12px "Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer}' +
    I + ' .bt button.m{background:' + C + ';color:#fff}' + I + ' .drop{border:2px dashed ' + C + ';border-radius:8px;padding:24px 12px;text-align:center;line-height:1.8;color:#555;margin-top:10px}' + I + '.over .drop{background:#f5effa}' +
    I + ' textarea{width:100%;height:70px;box-sizing:border-box;margin-top:8px;font:12px Consolas,monospace}' + I + ' input[type=date]{height:28px;box-sizing:border-box;border:1px solid #d8cfe2;border-radius:6px;font:12px "Malgun Gothic",sans-serif;padding:0 6px}' +
    I + ' .er{color:#c62828;margin-top:8px}' +
    '</style><div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="font-size:14px;flex:1">타겟 달성</b><span data-x style="cursor:pointer;font-size:18px">✕</span></div>' +
    '<div data-b style="padding:4px 12px 12px"></div><input data-file type="file" accept=".xls,.xlsx,.xlsm" style="display:none">';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); }, B = $('[data-b]'), T;
  $('[data-x]').onclick = function () { P.remove(); };
  try {
    if (!window.sewonTarget || !window.sewonTarget.block) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/target-core.js?t=' + Date.now(), { cache: 'no-store' })).text());
    T = window.sewonTarget;
    if (!T.block) throw 0;
  } catch (e) { B.innerHTML = '<div class="er">새 버전을 받는 중이에요. 5분쯤 뒤에 F5를 누르고 다시 열어 주세요.</div>'; return; }
  var rng = function (a, b) { var f = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10); }; return f(a) + '~' + (a.slice(0, 7) === b.slice(0, 7) ? +b.slice(8, 10) : f(b)); },
    dd = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10) + '(' + '일월화수목금토'.charAt(new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).getDay()) + ')'; };

  function lib() {
    if (host.XLSX) return Promise.resolve(host.XLSX);
    return new Promise(function (ok, no) {
      var s = D.createElement('script'); s.src = LIB; s.integrity = SRI; s.crossOrigin = 'anonymous';
      s.onload = function () { host.XLSX ? ok(host.XLSX) : no('엑셀 읽는 도구를 열지 못했어요.'); }; s.onerror = function () { no('엑셀 읽는 도구를 받지 못했어요.'); }; D.head.appendChild(s);
    });
  }
  function day(v, X) {
    if (typeof v === 'number' && v > 40000 && v < 60000 && X) { var o = X.SSF.parse_date_code(v); return o.y + '-' + String(o.m).padStart(2, '0') + '-' + String(o.d).padStart(2, '0'); }
    var m = String(v).trim().match(/^(20\d\d)[-./]\s?(\d{1,2})[-./]\s?(\d{1,2})/); return m ? m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0') : '';
  }
  async function readFile(f) { // 매출 시트의 WK·Date·Target 칸만 읽음 (다른 시트는 열지 않음)
    if (!f) return;
    say('<b>매출 시트에서 타겟 읽는 중…</b>');
    try {
      var X = await lib(), wb = X.read(new Uint8Array(await f.arrayBuffer()), { type: 'array', sheets: '매출' }), ws = wb.Sheets['매출'];
      if (!ws) throw '"매출" 시트가 없는 파일이에요. 업무일지 엑셀인지 확인해 주세요.';
      var R = X.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }), h = -1, cd = -1, ct = -1, cw = -1, days = {}, wk = {};
      for (var i = 0; i < Math.min(R.length, 20) && h < 0; i++) { var t = R[i].map(function (v) { return String(v).trim().toLowerCase(); }); if (t.indexOf('date') >= 0 && t.indexOf('target') >= 0) { h = i; cd = t.indexOf('date'); ct = t.indexOf('target'); cw = t.indexOf('wk'); } }
      if (h < 0) throw '매출 시트에서 Date, Target 칸을 찾지 못했어요.';
      R.slice(h + 1).forEach(function (r) { var k = day(r[cd], X); if (!k) return; if (String(r[ct]).trim() !== '') days[k] = T.num(r[ct]); if (cw >= 0 && +r[cw] > 0 && +r[cw] < 54) wk[k] = +r[cw]; });
      done(days, wk);
    } catch (e) { say('', typeof e === 'string' ? e : '엑셀을 읽지 못했어요. 회사 보안이 걸린 파일이면 아래 칸에 붙여넣어 주세요.'); }
  }
  var seen = ''; // 못 읽었을 때 무엇이 붙었는지 보여 주려고 기억
  function only(v) { // 타겟 한 칸(열)만 복사한 것: 숫자·빈칸만 있는 줄. 빈칸은 휴무(0)
    var L = v.replace(/\r\n?|[\u2028\u2029\v\f]/g, '\n').replace(/\n$/, '').split('\n').map(function (x) { return x.replace(/[^\d.,\-\t A-Za-z가-힣/:]/g, '').replace(/^"|"$/g, '').trim(); }); // 안 보이는 글자·₩·따옴표는 버림
    return L.some(function (x) { return /\d/.test(x); }) && L.every(function (x) { return /^(-|\d{1,3}(,\d{3})+(\.0+)?|\d+(\.0+)?)?$/.test(x); }) ? L.map(function (x) { return x === '-' ? 0 : T.num(x); }) : null;
  }
  function clip(e) { // 글자로 못 읽으면 표(html)에서 읽음: 웹 엑셀은 표만 넘겨줄 때가 있음
    var c = e.clipboardData || host.clipboardData, v = c.getData('text') || '', h = '';
    if (/\d/.test(v) && (only(v) || /[\t]/.test(v) || v.trim().indexOf(MARK) === 0)) return v;
    try { h = c.getData('text/html') || ''; } catch (x) {}
    if (!h) return v;
    var R = new DOMParser().parseFromString(h, 'text/html').querySelectorAll('tr');
    return R.length ? Array.prototype.map.call(R, function (t) { return Array.prototype.map.call(t.cells, function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); }).join('\t'); }).join('\n') : v;
  }
  function check(L, from) { // 저장 전에 날짜별로 보여 줌
    var sum = 0, off = [], h = '';
    L.forEach(function (n, i) { var k = T.add(from, i); sum += n; if (!n) off.push(dd(k)); h += '<div' + (n ? '' : ' style="color:#c62828"') + '><span class="sub">' + dd(k) + '</span><br>' + (n ? '<b>' + (n / 1e4).toLocaleString('ko-KR') + '만</b>' : '휴무') + '</div>'; });
    var sun = new Date(+from.slice(0, 4), from.slice(5, 7) - 1, +from.slice(8, 10)).getDay() === 0;
    B.innerHTML = '<div style="margin-top:10px">첫 줄 날짜 <input type="date" data-s value="' + from + '"> <span class="sub">다르면 바꿔 주세요</span></div>' +
      (sun ? '' : '<div class="er">첫 줄이 일요일이 아니에요. 날짜가 맞는지 확인해 주세요.</div>') +
      '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px 2px;text-align:center;font-size:12px;white-space:nowrap;margin-top:10px">' + h + '</div>' +
      '<div style="margin-top:12px"><b>' + rng(from, T.add(from, L.length - 1)) + '</b> · ' + L.length + '일 · 합계 <b>' + T.won(sum) + '원</b>' + (off.length ? '<br><span class="sub">휴무: ' + off.join(', ') + '</span>' : '') + '</div>' +
      '<div class="bt"><button class="m" data-a="ok">저장</button><button data-a="new">다시 붙여넣기</button></div>';
    B.querySelector('[data-s]').onchange = function (e) { e.stopPropagation(); if (this.value) check(L, this.value); };
    B.querySelector('[data-a=ok]').onclick = function (e) { e.stopPropagation(); var days = {}; L.forEach(function (n, i) { days[T.add(from, i)] = n; }); done(days, {}); };
  }
  function paste(v) {
    var L = only(v); if (L) return check(L, T.start()); // 매출 시트 C~F열(Date, LY, LY.Traffic, Target) 또는 날짜·타겟 두 칸
    var days = {}, wk = {};
    v.split(/\r?\n/).forEach(function (l) {
      var c = l.split('\t'), i = c.findIndex(function (x) { return day(x); }); if (i < 0) return;
      var x = c.length - i >= 4 ? c[i + 3] : c[i + 1]; if (x === undefined || !/\d/.test(x)) return;
      days[day(c[i])] = T.num(x); if (i >= 2 && +c[i - 2] > 0 && +c[i - 2] < 54) wk[day(c[i])] = +c[i - 2];
    });
    done(days, wk);
  }
  // 설정 옮기기(엣지↔크롬): 타겟·담당자 이름만 글자로 복사해 다른 브라우저에 붙여넣음. 로그인 정보(ybp_login)는 절대 넣지 말 것
  var MARK = '세원설정:', KEYS = ['sewon_target', 'sewon_xl_staff', 'nvx_emp_order', 'sewon_rt_me'];
  function pack() { var o = {}; KEYS.forEach(function (k) { var v = localStorage.getItem(k); if (v) o[k] = v; }); return MARK + JSON.stringify(o); }
  function unpack(v) {
    try {
      if (v.indexOf('<') >= 0) throw 0;
      var o = JSON.parse(v.trim().slice(MARK.length)), t = o.sewon_target && JSON.parse(o.sewon_target), dt = /^\d{4}-\d\d-\d\d$/;
      if (t && !((!t.next || dt.test(t.next.from) && dt.test(t.next.to)) && t.days && dt.test(t.from) && dt.test(t.to) && Object.keys(t.days).every(function (k) { return dt.test(k) && typeof t.days[k] === 'number'; }))) throw 0;
      var ks = KEYS.filter(function (k) { return typeof o[k] === 'string'; }); if (!ks.length) throw 0;
      ks.forEach(function (k) { localStorage.setItem(k, o[k]); });
    } catch (e) { return say('', '설정을 읽지 못했어요. 다른 브라우저에서 설정 복사를 다시 눌러 주세요.'); }
    T.fresh(); show();
  }
  function onPaste(e) { // 이 창이 떠 있으면 어디서 Ctrl+V 해도 설정 글자를 받음
    if (!P.isConnected) { D.removeEventListener('paste', onPaste, true); return; }
    var v = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
    if (v.trim().indexOf(MARK) === 0) { e.preventDefault(); e.stopPropagation(); unpack(v); }
  }
  D.addEventListener('paste', onPaste, true);
  function done(days, wk) {
    if (!Object.keys(days).length) return say('', '타겟을 찾지 못했어요. 타겟 칸만 한 줄로 복사하거나, 매출 시트의 Date부터 Target까지 복사해 주세요.' + (seen ? '<br><span class="sub">붙은 내용: ' + JSON.stringify(seen.slice(0, 60)).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>' : ''));
    T.save(days, wk); T.fresh(); show();
  }
  function say(txt, err) {
    turn++; P.__plan = null;
    B.innerHTML = '<div class="drop">' + (txt || '<b style="font-size:14px;color:' + C + '">업무일지 엑셀을 여기에 끌어다 놓으세요</b><br>매출 시트의 날짜와 타겟만 읽어서 이 PC에 저장해요.<br>다른 브라우저에서 설정 복사를 눌렀다면 여기서 Ctrl+V 하세요.') + '</div>' +
      (err ? '<div class="er">' + err + '</div>' : '') + '<textarea placeholder="또는 타겟 칸만 복사해서 여기에 붙여넣기 (Date~Target 칸도 돼요)"></textarea>' +
      '<div class="bt"><button class="m" data-a="file">엑셀 고르기</button>' + (T.get() ? '<button data-a="back">돌아가기</button>' : '') + '</div>';
    B.querySelector('textarea').onpaste = function (e) { var v = clip(e); e.preventDefault(); if (!v.trim()) return say('', '복사된 내용이 비어 있어요. 엑셀에서 타겟 칸을 다시 Ctrl+C 한 뒤 바로 붙여넣어 주세요.'); seen = v; paste(v); };
  }
  function row(nm, o, sub, when) {
    var ok = o.rest <= 0 && o.t > 0;
    return '<div class="r"><b>' + nm + '<br><span class="sub" style="font-weight:normal">' + when + '</span></b><div><div class="top"><span class="big' + (ok ? ' ok' : '') + '">' + (o.t ? T.pct(o.pct) : '-') + '</span><b class="' + (ok ? 'ok' : '') + '">' +
      (!o.t ? '타겟 없음' : ok ? T.won(-o.rest) + '원 초과 달성' : T.won(o.rest) + '원 남음') + '</b></div>' +
      '<div class="bar"><i class="' + (ok ? 'ok' : '') + '" style="width:' + Math.max(0, Math.min(100, o.pct * 100)) + '%"></i></div>' +
      '<div class="sub">타겟 ' + T.won(o.t) + ' · 매출 ' + T.won(o.s) + (sub ? ' · ' + sub : '') + '</div></div></div>';
  }
  var nextTxt = '', turn = 0;
  function nav(p, now) { // 맨 위 ◀ 12월 ▶ : 타겟이 없는 앞달로는 안 넘어감
    var d = T.get(), more = d.days[T.add(p.to, 1)] !== undefined, st = 'width:64px;height:28px;border:1px solid #d8cfe2;border-radius:6px;background:#f5effa;color:' + C + ';font:bold 12px "Malgun Gothic",sans-serif;white-space:nowrap;';
    return '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0 4px"><button data-a="go" data-to="' + T.add(p.from, -1) + '" title="지난달" style="' + st + 'cursor:pointer">◀</button>' +
      '<span style="white-space:nowrap"><b style="font-size:14px;color:' + C + '">' + (p.m ? p.m + '월' : '') + '</b> <span class="sub">' + rng(p.from, p.to) + (now ? ' · 이번 달' : '') + '</span></span>' +
      '<button ' + (more ? 'data-a="go" data-to="' + T.add(p.to, 1) + '" title="다음 달"' : 'disabled title="아직 넣은 타겟이 없어요"') + ' style="' + st + (more ? 'cursor:pointer' : 'opacity:.35') + '">▶</button></div>';
  }
  async function month(s) { // 다른 달 보기: 지난달은 주별 달성률, 다음 달은 날짜별 타겟과 복사
    var d = T.get(), p = T.period(s), t = new Date(), today = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'), id = ++turn;
    if (p.from === d.from) return show();
    var future = p.from > today, S = {}, h = '', sum = 0, sale = 0, miss = 0, out = [];
    if (!future) {
      B.innerHTML = nav(p) + '<div style="padding:24px;color:#888;text-align:center">세원 매출 불러오는 중…</div>';
      try { S = await T.other(p.from, p.to); } catch (e) { if (id === turn) B.innerHTML = nav(p) + '<div class="er">세원 매출을 불러오지 못했어요. 로그인 상태를 확인해 주세요.</div>'; return; }
      if (id !== turn || !P.isConnected) return;
    }
    for (var k = p.from, n = 0; k <= p.to; k = T.add(k, 7), n++) {
      var w = 0, y = 0, c = '', mi = 0, end = k, no = p.no ? p.no + n + '주 ' : '';
      for (var i = 0; i < 7; i++) {
        var x = T.add(k, i), v = d.days[x]; if (x > p.to) { c += '<div></div>'; continue; }
        end = x; w += v || 0; y += S[x] || 0; if (v === undefined) mi++; out.push(v ? v : '');
        c += '<div' + (v ? '' : ' style="color:#c62828"') + '><span class="sub">' + dd(x) + '</span><br>' + (v ? '<b>' + (v / 1e4).toLocaleString('ko-KR') + '만</b>' : v === 0 ? '휴무' : '없음') + '</div>';
      }
      sum += w; sale += y; miss += mi;
      h += future ? '<div style="border-bottom:1px solid #eee;padding:8px 0"><div class="top"><b style="color:' + C + '">' + no + '<span class="sub" style="font-weight:normal">' + rng(k, end) + '</span></b><b>' + T.won(w) + '원</b></div>' +
        '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center;font-size:12px;white-space:nowrap;margin-top:4px">' + c + '</div></div>' :
        '<tr><td>' + no + '<span class="sub">' + rng(k, end) + '</span></td><td>' + (mi ? '-' : T.won(w)) + '</td><td>' + T.won(y) + '</td><td>' + (mi || !w ? '-' : T.pct(y / w)) + '</td><td class="' + (!mi && y >= w ? 'ok' : '') + '">' + (mi ? '-' : y < w ? T.won(w - y) : '+' + T.won(y - w)) + '</td></tr>';
    }
    nextTxt = out.join('\r\n');
    if (future) h = '<div class="top" style="padding:4px 0"><b>타겟 합계</b><span class="big">' + T.won(sum) + '원</span></div>' + h +
      '<div class="bt"><button class="m" data-a="nextcopy">📋 타겟 복사</button><button data-a="plan" data-m="' + p.from + '">타겟 짜기</button><button data-a="new">타겟 바꾸기</button><button data-a="back">이번 달로</button></div>' +
      '<div class="sub" style="margin-top:8px">업무일지에서 월 마감으로 새 표를 만든 뒤 F3 칸에 Ctrl+V</div>';
    else h = '<div class="top" style="padding:4px 0"><b>매출 ' + T.won(sale) + '원</b><span class="big' + (!miss && sale >= sum ? ' ok' : '') + '">' + (miss || !sum ? '' : T.pct(sale / sum)) + '</span></div>' +
      '<div class="sub">' + (miss ? '이 달은 저장된 타겟이 없어서 매출만 보여요' : '타겟 ' + T.won(sum) + '원') + '</div>' +
      '<table><tr><th>주차</th><th>타겟</th><th>매출</th><th>달성률</th><th>남은 금액</th></tr>' + h + '</table><div class="bt"><button data-a="back">이번 달로</button></div>';
    B.innerHTML = nav(p) + h; P.scrollTop = 0;
  }
  async function show() {
    var id = ++turn; P.__plan = null;
    if (!T.get()) return say();
    B.innerHTML = '<div style="padding:24px;color:#888;text-align:center">세원 매출 불러오는 중…</div>';
    var r; try { r = await T.calc(); } catch (e) { B.innerHTML = '<div class="er">세원 매출을 불러오지 못했어요. 로그인 상태를 확인해 주세요.</div><div class="bt"><button data-a="fresh">다시 불러오기</button></div>'; return; }
    if (id !== turn || !P.isConnected) return;
    var w = r.week, m = r.month, tip = function (o) { return o.need > 0 ? '<span title="남은 금액을 요일별 타겟 비율로 나눈 오늘 몫">오늘 <b>' + T.won(o.need) + '</b> 필요</span>' : ''; };
    var warn = w.miss ? '<div class="er">이번 주 타겟이 ' + w.miss + '일 비어 있어요. 업무일지 엑셀을 다시 넣어 주세요.</div>' : !r.inMonth ? '<div class="er">저장된 기간이 지났어요. 이번 달 업무일지 엑셀을 넣어 주세요.</div>' : '';
    var line = (w.no ? w.no + '주' : '이번 주') + ' ' + T.pct(w.pct) + (w.rest > 0 ? ' (' + T.won(w.rest) + '원 남음)' : ' (' + T.won(-w.rest) + '원 초과)') + ' / 이번 달 ' + T.pct(m.pct) + (m.rest > 0 ? ' (' + T.won(m.rest) + '원 남음)' : ' (' + T.won(-m.rest) + '원 초과)');
    B.innerHTML = nav(T.period(m.from), r.inMonth) + warn + row('오늘', r.day, '', dd(r.today)) + row('이번 주', w, tip(w), w.no ? w.no + '주' : rng(w.from, w.to)) +
      row('이번 달', m, tip(m), rng(m.from, m.to)) +
      '<table><tr><th>주차</th><th>타겟</th><th>매출</th><th>달성률</th><th>남은 금액</th></tr>' + r.weeks.map(function (x) {
        return '<tr class="' + (x.now ? 'now' : '') + '"><td>' + (x.no ? x.no + '주 ' : '') + '<span class="sub" style="font-weight:normal">' + rng(x.from, x.to) + '</span></td><td>' + T.won(x.t) + '</td><td>' + T.won(x.s) + '</td><td>' + (x.t ? T.pct(x.pct) : '-') + '</td><td class="' + (x.rest <= 0 ? 'ok' : '') + '">' + (x.rest > 0 ? T.won(x.rest) : '+' + T.won(-x.rest)) + '</td></tr>'; }).join('') + '</table>' +
      '<div class="sub" style="margin-top:10px" title="누계는 어제까지">' + T.diary(r) + '</div>' +
      '<div class="bt"><button class="m" data-a="diary">📋 업무일지 줄 복사</button><button data-a="copy">📋 달성률 복사</button><button data-a="fresh">새로고침</button><button data-a="plan">타겟 짜기</button><button data-a="new">타겟 바꾸기</button></div>' +
      (r.data.next ? '<div class="sub" style="margin-top:10px">다음 타겟 ' + rng(r.data.next.from, r.data.next.to) + ' 저장됨 · 그날부터 자동으로 바뀌어요</div>' : '') +
      '<details class="sub" style="margin-top:10px"><summary style="cursor:pointer">이번 달 기간 바꾸기</summary><input type="date" data-d="from" value="' + m.from + '">~<input type="date" data-d="to" value="' + m.to + '"></details>' +
      '<div class="sub" style="margin-top:8px">다른 브라우저로 옮기기 · <span data-a="pack" title="타겟과 담당자 이름을 복사" style="text-decoration:underline;cursor:pointer">설정 복사</span> · <span data-a="new" style="text-decoration:underline;cursor:pointer">설정 붙여넣기</span></div>';
    B.dataset.line = line; B.dataset.diary = T.diary(r);
  }
  async function plan(m) {
    turn++; B.innerHTML = '<div style="padding:24px;color:#888;text-align:center">불러오는 중…</div>';
    try { if (!window.sewonPlan) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/target-plan.js?t=' + Date.now(), { cache: 'no-store' })).text()); }
    catch (e) { return say('', '타겟 짜기를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.'); }
    window.sewonPlan(B, T, { root: P, month: m || T.start(), back: show, copy: function (v) { return T.copy(D, v); } });
  }
  B.onclick = function (e) {
    if (P.__plan) { P.__plan.click(e); return; }
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a;
    if (a === 'plan') plan(b.dataset.m); else if (a === 'file') $('[data-file]').click(); else if (a === 'new') say(); else if (a === 'back') show(); else if (a === 'go') month(b.dataset.to); else if (a === 'nextcopy') b.textContent = T.copy(D, nextTxt) ? '복사됨 ✓' : '복사 실패'; else if (a === 'fresh') { T.fresh(); show(); }
    else if (a === 'pack') { b.textContent = T.copy(D, pack()) ? '복사됨 ✓' : '복사 실패'; setTimeout(function () { b.textContent = '설정 복사'; }, 1500); }
    else if (a === 'copy' || a === 'diary') b.textContent = T.copy(D, a === 'copy' ? B.dataset.line : B.dataset.diary) ? '복사됨 ✓' : '복사 실패';
  };
  B.onchange = function (e) {
    if (P.__plan) { P.__plan.change(e.target); return; }
    var k = e.target.dataset && e.target.dataset.d, d = T.get(); if (!k || !d || !e.target.value) return;
    d[k] = e.target.value; if (d.from > d.to) return; T.put(d); show();
  };
  $('[data-file]').onchange = function () { readFile(this.files[0]); this.value = ''; };
  P.addEventListener('dragover', function (e) { e.preventDefault(); P.classList.add('over'); });
  P.addEventListener('dragleave', function (e) { if (!P.contains(e.relatedTarget)) P.classList.remove('over'); });
  P.addEventListener('drop', function (e) { e.preventDefault(); P.classList.remove('over'); readFile(e.dataTransfer.files[0]); });
  show();
})();
