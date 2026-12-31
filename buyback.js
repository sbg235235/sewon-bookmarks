// 바이백 정리: 매달 오는 바이백 메일을 붙여넣으면 날짜를 읽고, 그 기간의 바이백(품번 ZAX)을 찾아 본사 반출등록(세원 도우미)으로 넘김
// 실제 가방 품번은 판매현황의 비고1에서 읽고, 비어 있으면 판매등록 내역의 비고2(P01011FR)에서 찾음. 반출비고 = '가방 품번 롯데부산 바이백'
// 세원은 조회만 함(판매 P01031FR·P01011FR · 이동 P03041FR). 저장은 도우미 화면에서 직접 누름. 읽은 날짜와 고친 품번은 이 PC(localStorage sewon_buyback)에만 저장
(function () {
  var ID = 'sewon_buyback', KEY = 'sewon_buyback', C = '#6b3d8f', TO = '본사MD', RAW = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/';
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
  var D = (host || window).document, P = D.createElement('div'), I = '#' + ID;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var num = function (s) { return +String(s == null ? '' : s).replace(/[^\d-]/g, '') || 0; };
  var iso = function (y, m, d) { var x = new Date(y, m - 1, d); return x.getMonth() === m - 1 && x.getDate() === d ? y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2) : ''; };
  var fmt = function (x) { return iso(x.getFullYear(), x.getMonth() + 1, x.getDate()); };
  var add = function (s, n) { return fmt(new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10) + n)); };
  var md = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10) + '(' + '일월화수목금토'.charAt(new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).getDay()) + ')'; };
  var isD = function (s) { return /^20\d\d-\d\d-\d\d$/.test(s || ''); }, today = fmt(new Date());
  var CODE = /(?<![A-Z0-9])[A-Z]{2}\d{4}\/[0-9A-Z]{3,8}(?![0-9A-Z])/;

  // 가방 품번 찾기. 예전 품번은 빗금이 없음(예: MA00SSBG000A100)
  var bag = function (s) { s = String(s || '').toUpperCase(); return (s.match(CODE) || s.match(/(?<![A-Z0-9])(?=[A-Z0-9\-]*\d{3})[A-Z]{2}[A-Z0-9\-]{8,18}(?![A-Z0-9])/) || [''])[0]; };

  // 메일에서 날짜 읽기: { from, to, move 이동 일자, due 입력 마감, arr 본사 도착, fix 연도를 고친 안내 }
  function mail(t) {
    var L = t.replace(/[\u00a0\u200b\t]/g, ' ').split(/\r?\n/).map(function (s) { return s.trim().replace(/^\d{1,2}\s*[.)]\s+/, ''); }).filter(Boolean), o = { fix: [] };
    var ds = function (s) { var r = [], m, re = /(?:(20\d\d)\s*[년.\-\/]\s*)?(?<!\d)(\d{1,2})\s*[월.\-\/]\s*(\d{1,2})(?!\d)/g; while (m = re.exec(s)) if (+m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31) r.push([+m[1] || 0, +m[2], +m[3]]); return r; };
    var G = {}; L.forEach(function (s, i) {
      var k = /도착/.test(s) ? 'arr' : /대상/.test(s) ? 'range' : /이동\s*일자/.test(s) ? 'move' : /완료|마감/.test(s) ? 'due' : ''; if (!k || G[k]) return;
      var d = ds(s); if (!d.length && L[i + 1]) d = ds(L[i + 1]); if (d.length >= (k === 'range' ? 2 : 1)) G[k] = d;
    });
    if (!G.range) return null;
    var a = G.range[0], b = G.range[1], y = a[0] || b[0] && (a[1] > b[1] ? b[0] - 1 : b[0]);
    if (!y) { y = +today.slice(0, 4); if (iso(y, a[1], a[2]) > today) y--; }
    o.from = iso(y, a[1], a[2]); o.to = iso(b[1] < a[1] ? y + 1 : y, b[1], b[2]); if (!o.from || !o.to) return null;
    var NM = { move: '본사 이동일자', due: '입력 마감', arr: '본사 도착' };
    // 나머지 날짜는 접수 시작일 뒤에 처음 오는 날. 메일의 연도가 그보다 앞이면 잘못 적힌 것으로 봄
    ['move', 'due', 'arr'].forEach(function (k) {
      var d = G[k] && G[k][0]; if (!d) return; var v = d[0] ? iso(d[0], d[1], d[2]) : '';
      if (!v || v < o.from) { var z = +o.from.slice(0, 4), w = iso(z, d[1], d[2]); if (w < o.from) w = iso(++z, d[1], d[2]); if (d[0] && w) o.fix.push('메일에 ' + d[0] + '년으로 적힌 ' + NM[k] + '를 ' + z + '년으로 바꿨어요'); v = w; }
      o[k] = v;
    });
    if (G.due && /폐점/.test(t)) o.close = 1;
    return o;
  }

  var S = {}; try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  S.fx = S.fx || {}; var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  Object.keys(S.fx).forEach(function (k) { if (k.slice(0, 10) < add(today, -120)) delete S.fx[k]; });
  var F = S.m && S.m.from > add(today, -75) ? S.m : null, paste = !F;
  if (!F) { var n = new Date(), p = new Date(n.getFullYear(), n.getMonth(), 0); F = { from: iso(p.getFullYear(), p.getMonth() + 1, 1), to: fmt(p), move: iso(n.getFullYear(), n.getMonth() + 1, 1), fix: [] }; }
  var R = null, busy = false, seq = 0;

  P.id = ID;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:640px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);box-sizing:border-box;z-index:2147483646;background:#fff;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.3);font:13px "Malgun Gothic",sans-serif;color:#222;display:flex;flex-direction:column;overflow:hidden';
  P.innerHTML = '<style>' + I + ' button{font:bold 12px "Malgun Gothic",sans-serif;cursor:pointer;white-space:nowrap;border:1px solid ' + C + ';border-radius:6px;background:#f5effa;color:' + C + '}' + I + ' button.m{background:' + C + ';color:#fff}' + I + ' button:disabled{opacity:.4;cursor:default}' +
    I + ' input,' + I + ' textarea{font:12px "Malgun Gothic",sans-serif;border:1px solid #d8cfe2;border-radius:6px;box-sizing:border-box}' + I + ' .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px;white-space:nowrap}' + I + ' .r input{height:28px;width:118px;padding:0 4px}' + I + ' .r button{height:28px;padding:0 14px}' +
    I + ' .g{color:#777;font-size:12px;line-height:1.6}' + I + ' .w{color:#b26a00;font-size:12px;line-height:1.6}' + I + ' table{width:100%;border-collapse:collapse;margin-top:8px;font-size:13px}' + I + ' th{background:#f5effa;color:' + C + ';font-size:12px;padding:5px 4px;border-bottom:1px solid #d8cfe2;white-space:nowrap}' + I + ' td{padding:4px;border-bottom:1px solid #eee;white-space:nowrap;text-align:center}' +
    I + ' td input[data-k]{width:142px;height:26px;padding:0 6px;font:12px Consolas,monospace}' + I + ' tr.ok td{color:#999}' + I + ' .bar{display:flex;gap:8px;padding:8px 12px;border-top:1px solid #e5dced}' + I + ' .bar button{flex:1 1 0;height:38px;font-size:13px}</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="font-size:15px;flex:1">바이백 정리</b><span data-x role="button" style="cursor:pointer;font-size:18px;line-height:1">✕</span></div>' +
    '<div data-b style="padding:4px 12px 10px;overflow:auto;flex:1"><div data-top></div><div data-out></div></div>' +
    '<div class="bar"><button data-cp disabled>비고 문구 복사</button><button data-sl>이동전표 인쇄</button><button class="m" data-go disabled>반출등록으로</button></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); };
  $('[data-x]').onclick = function () { P.remove(); };

  function head() {
    $('[data-top]').innerHTML = (paste ? '<textarea data-t placeholder="바이백 안내 메일을 통째로 붙여넣으세요 (날짜를 자동으로 읽어요)" style="width:100%;height:58px;margin-top:8px;padding:6px 8px;resize:none"></textarea><div class="w" data-e></div>' : '') +
      '<div class="r"><b>접수 기간</b><input type="date" data-f="from" value="' + F.from + '">~<input type="date" data-f="to" value="' + F.to + '"><button class="m" data-q>조회</button>' + (paste ? '' : '<button data-p>새 메일 붙여넣기</button>') + '</div>' +
      '<div class="r"><b>이동 일자</b><input type="date" data-f="move" value="' + (F.move || '') + '"><span class="g">' + [F.due && '입력 마감 <b style="color:' + (F.due < today ? '#c62828' : C) + '">' + md(F.due) + (F.close ? ' 폐점 시' : '') + '</b>', F.arr && '본사 도착 <b style="color:' + C + '">' + md(F.arr) + '</b>'].filter(Boolean).join(' · ') + '</span></div>' +
      (F.fix || []).map(function (t) { return '<div class="w">' + esc(t) + '</div>'; }).join('');
    var t = $('[data-t]'); if (t) t.oninput = function () {
      if (t.value.trim().length < 15) return; var o = mail(t.value);
      if (!o) { $('[data-e]').textContent = '메일에서 접수 기간을 못 찾았어요. 아래 날짜를 직접 골라 주세요.'; return; }
      if (!o.move) { o.move = add(o.to, 1); o.fix.push('메일에 본사 이동일자가 없어 ' + md(o.move) + '로 넣었어요. 확인해 주세요'); }
      F = S.m = o; paste = false; save(); head(); run();
    };
    if ($('[data-p]')) $('[data-p]').onclick = function () { paste = true; head(); $('[data-t]').focus(); };
    $('[data-q]').onclick = run;
    P.querySelectorAll('[data-f]').forEach(function (x) { x.onchange = function () { F[x.dataset.f] = x.value; F.fix = []; if (S.m === F) save(); if (x.dataset.f === 'move') foot(); else { seq++; busy = false; R = null; $('[data-out]').innerHTML = ''; foot(); } }; });
  }

  var dec = async function (r) { if (!r.ok) throw 0; return new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html'); };
  var cells = function (d) { return Array.prototype.filter.call(d.querySelectorAll('tr'), function (t) { return !t.querySelector('tr'); }).map(function (t) { return Array.prototype.map.call(t.cells, function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); }); }); };
  async function sold(a, b) { // c[0]일자 c[3]품번 c[9]고객 c[10]연락처 c[18]실판매금액 c[19]비고1(가방 품번). 금액이 +인 줄은 바이백 취소
    var L = [], i = 0;
    await Promise.all([0, 1, 2].map(async function () { while (i < 9) { var st = i++; cells(await dec(await fetch('/mulberry/01_Sale/P01031FR.asp?' + new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: a, txt_edate: b, Txt_StyleNo: '', sel_zone: '', sel_sletype: String(st) }), { credentials: 'include' }))).forEach(function (c) {
      if (c.length < 19 || !isD(c[0])) return; any++; if (/^ZAX/i.test(c[3]) && c[0] >= a && c[0] <= b) L.push({ d: c[0], z: c[3].toUpperCase(), nm: c[9], ph: c[10].replace(/\D/g, ''), a: num(c[18]), m: (c[19] || '').toUpperCase() }); }); } }));
    var off = L.filter(function (x) { return x.a > 0; }); L = L.filter(function (x) { return x.a <= 0; }); cancel = 0;
    off.forEach(function (o) { var h = L.filter(function (x) { return x.z === o.z && x.ph === o.ph && x.nm === o.nm && x.a === -o.a; })[0]; if (h) { L.splice(L.indexOf(h), 1); cancel++; } });
    return L.sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; });
  }
  var any = 0, cancel = 0;
  async function moved(a, b) { // 우리 매장 → 본사로 이미 등록한 바이백. c[1]품번 c[5]보낸 매장 c[8]받는 매장 c[11]반출일자 c[13]처리 c[14]반출비고
    return cells(await dec(await fetch('/mulberry/03_Move/P03041FR.asp', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ h_act_yn: 'Y', txt_sdate: add(a, -31), txt_edate: b, Rdo_Gu2: 'Z', Rdo_Gu1: 'Z', txt_num: '' }).toString() })))
      .filter(function (c) { return c.length >= 14 && /^ZAX/i.test(c[1]) && /본사/.test(c[8]) && !/취소|삭제/.test(c[13]); })
      .map(function (c) { return { z: c[1].toUpperCase(), day: c[11].replace(/[.\/]/g, '-').replace(/\s/g, '').slice(0, 10), code: bag(c[14]) }; }).filter(function (x) { return x.day >= a && x.day <= b; });
  }

  // 비고1에 품번이 없는 건: 그날 판매등록을 판매번호 순서로 열어 비고2에서 찾음. c[2]품번 c[12]실판매금액 c[17]비고1 c[18]비고2. 빈 번호가 3번 이어지면 그날은 끝난 것으로 봄
  async function second(L) {
    var N = L.filter(function (x) { return !x.code; }), days = {}; N.forEach(function (x) { days[x.d] = 1; });
    await Promise.all(Object.keys(days).map(async function (d) {
      for (var i = 1, z = 0; i <= 80 && z < 3; i++) {
        var W = N.filter(function (x) { return x.d === d && !x.code; }); if (!W.length) return;
        var r = cells(await dec(await fetch('/mulberry/01_Sale/P01011FR.asp?mode=search', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ txt_sdate: d, old_date: '', sel_zone: 'A', txt_sleno: ('000' + i).slice(-4) }).toString() }))).filter(function (c) { return c.length >= 19 && /^(판매|반품)$/.test(c[0]); });
        z = r.length ? 0 : z + 1;
        r.forEach(function (c) { var b = bag(c[18]) || bag(c[17]), h = b && W.filter(function (x) { return !x.code && x.z === c[2].toUpperCase() && x.a === num(c[12]); })[0]; if (h) { h.code = b; h.on = true; } });
      }
    }));
  }

  async function run() {
    if (!isD(F.from) || !isD(F.to) || F.from > F.to) { R = null; $('[data-out]').innerHTML = '<div class="w">접수 기간을 다시 확인해 주세요.</div>'; foot(); return; }
    var me = ++seq; busy = true; R = null; any = 0; foot(); $('[data-out]').innerHTML = '<div class="g" style="padding:24px 0;text-align:center">세원에서 바이백을 찾는 중…</div>';
    var L, M, bad = false;
    try { L = await sold(F.from, F.to); } catch (e) { if (me === seq) { busy = false; $('[data-out]').innerHTML = '<div style="color:#c62828;padding:16px 0;text-align:center">세원 조회가 안 됐어요. 로그인을 확인하고 다시 눌러 주세요.</div>'; } return; }
    try { M = await moved(F.to, add(F.to, 30)); } catch (e) { M = []; bad = true; }
    if (me !== seq || !P.isConnected) return;
    var seen = {}; L.forEach(function (x) {
      var k = x.d + '|' + x.z + '|' + x.ph.slice(-4) + '|' + x.a; seen[k] = (seen[k] || 0) + 1; x.k = k + '|' + seen[k];
      x.code = S.fx[x.k] || bag(x.m); x.on = !!x.code;
    });
    try { await second(L); } catch (e) {} if (me !== seq || !P.isConnected) return;
    // 이미 등록한 것: 비고의 가방 품번이 같은 것끼리 짝지음. 짝을 못 찾은 등록은 따로 알림
    var left = M.filter(function (r) { var h = r.code && L.filter(function (x) { return !x.reg && x.z === r.z && x.code === r.code; })[0]; if (h) { h.reg = r.day; h.on = false; return false; } return true; });
    busy = false; R = L; R.bad = bad; R.left = left; draw();
  }
  function draw() {
    var o = $('[data-out]');
    if (!R.length) { o.innerHTML = '<div class="g" style="padding:24px 0;text-align:center">' + (any ? '이 기간에 접수한 바이백이 없어요.' : '이 기간의 판매 내역이 비어 있어요. 세원에 로그인돼 있는지 확인해 주세요.') + '</div>'; foot(); return; }
    var no = R.filter(function (x) { return !x.code && !x.reg; }).length, w = [];
    if (F.to >= today) w.push('접수 기간이 아직 안 끝났어요. 마감 후에 한 번 더 조회해 주세요.');
    if (no) w.push('비고1·비고2에 가방 품번이 없는 건이 ' + no + '건 있어요. 품번을 직접 적어 주세요.');
    if (R.bad) w.push('이미 등록한 건인지 확인하지 못했어요. R/T 진행현황을 먼저 봐 주세요.');
    if (R.left.length) w.push('본사로 등록된 바이백 중 짝을 못 찾은 건: ' + R.left.map(function (r) { return (r.code || '비고에 품번 없음') + ' ' + md(r.day); }).join(', ') + ' · 두 번 등록하지 않게 확인해 주세요.');
    o.innerHTML = w.map(function (t) { return '<div class="w" style="margin-top:6px">' + esc(t) + '</div>'; }).join('') +
      '<table><tr><th style="width:26px"></th><th>접수일</th><th>고객</th><th>가방 품번</th><th>바이백 금액</th><th>상태</th></tr>' + R.map(function (x, i) {
        return '<tr' + (x.reg ? ' class="ok"' : '') + '><td><input type="checkbox" data-c="' + i + '"' + (x.on ? ' checked' : '') + (x.reg || !x.code ? ' disabled' : '') + '></td><td>' + md(x.d) + '</td><td>' + esc(x.nm || '-') + '</td><td><input data-k="' + i + '" value="' + esc(x.code || x.m) + '" placeholder="예) HH1234/100A100"' + (x.reg ? ' disabled' : x.code ? '' : ' style="border-color:#c62828"') + '></td><td style="text-align:right">' + Math.abs(x.a).toLocaleString('en-US') + '</td><td data-s="' + i + '">' + st(x) + '</td></tr>';
      }).join('') + '</table><div class="g" style="margin-top:6px">총 ' + R.length + '건 · ' + Math.abs(R.reduce(function (s, x) { return s + x.a; }, 0)).toLocaleString('en-US') + '원' + (cancel ? ' · 취소한 ' + cancel + '건은 뺐어요' : '') + '</div>';
    o.querySelectorAll('[data-c]').forEach(function (b) { b.onchange = function () { R[b.dataset.c].on = b.checked; foot(); }; });
    o.querySelectorAll('[data-k]').forEach(function (b) { b.oninput = function () {
      var i = b.dataset.k, x = R[i], v = b.value.trim().toUpperCase(), was = x.code, c = $('[data-c="' + i + '"]'); x.code = v && bag(v) === v ? v : '';
      if (x.code) S.fx[x.k] = x.code; else delete S.fx[x.k]; save(); if (!x.code) x.on = false; else if (!was) x.on = true;
      b.style.borderColor = x.code ? '' : '#c62828'; c.disabled = !x.code; c.checked = x.on; $('[data-s="' + i + '"]').innerHTML = st(x); foot();
    }; });
    foot();
  }
  var st = function (x) { return x.reg ? '<span style="color:#1a7f37">✓ ' + md(x.reg) + ' 등록됨</span>' : x.code ? '등록 전' : '<span style="color:#c62828">품번 필요</span>'; };
  var pick = function () { return (R || []).filter(function (x) { return x.on && x.code && !x.reg; }); }, memo = function (x) { return x.code + ' 롯데부산 바이백'; };
  function foot() { var n = busy ? 0 : pick().length; $('[data-go]').textContent = '반출등록으로' + (n ? ' (' + n + '건' + (isD(F.move) ? ' · ' + md(F.move) : '') + ')' : ''); $('[data-go]').disabled = !n || !isD(F.move); $('[data-cp]').disabled = !n; }
  function copy(s) { var ok = false, x = D.createElement('textarea'); x.value = s; x.style.cssText = 'position:fixed;top:0;left:-9999px'; D.body.appendChild(x); x.select(); try { ok = D.execCommand('copy'); } catch (e) {} x.remove(); return ok; }
  $('[data-cp]').onclick = function () { var b = this; b.textContent = copy(pick().map(memo).join('\n')) ? '복사됨 ✓' : '복사가 안 됐어요'; setTimeout(function () { b.textContent = '비고 문구 복사'; }, 1500); };
  // 이동전표는 매장 이동(move.js)의 인쇄 창을 그대로 씀
  $('[data-sl]').onclick = function () {
    if (!window.sewonGo) return alert('세원 메뉴에서 [바이백 정리]를 열어야 인쇄할 수 있어요.');
    window.top.__sewonSlip = '본사'; window.sewonGo('move.js'); if (P.isConnected) P.remove();
    var n = 0, find = function (w) { var x = null; try { x = w.document.querySelector('#sewon_move [data-print]'); } catch (e) {} for (var i = 0; !x && i < w.frames.length; i++) try { x = find(w.frames[i]); } catch (e) {} return x; };
    var iv = setInterval(function () { var x = find(window.top); if (x && x.onclick) { clearInterval(iv); x.click(); } else if (++n > 60) { clearInterval(iv); alert('인쇄 창을 열지 못했어요. 세원 메뉴의 [매장 이동] → [이동전표 인쇄]로 열어 주세요.'); } }, 250);
  };
  // 도우미의 'R/T 반출등록'으로 넘김 (move.js send와 같은 방식). 반출일자는 top.__sewonRtDate로 전달(2분 안에만 유효)
  $('[data-go]').onclick = function () {
    var L = pick(); if (!L.length || !isD(F.move)) return;
    var t = '받는매장\t품번\t수량\t색상\t사이즈\t비고\n' + L.map(function (x) { return [TO, x.z, 1, '', '', memo(x)].join('\t'); }).join('\n'); copy(t);
    window.top.__sewonRtDate = { v: F.move, at: Date.now() };
    var run = window.sewonGo ? window.sewonGo('helper.js') : fetch(RAW + 'helper.js?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (c) { (0, eval)(c); });
    if (P.isConnected) P.remove();
    var n = 0, find = function (w) { var x = null; try { x = w.document.getElementById('__l_q'); } catch (e) {} for (var i = 0; !x && i < w.frames.length; i++) try { x = find(w.frames[i]); } catch (e) {} return x; };
    Promise.resolve(run).then(function () { var iv = setInterval(function () { var x = find(window.top); if (x) { clearInterval(iv); x.value = t; x.ownerDocument.getElementById('__l_go').click(); } else if (++n > 60) { clearInterval(iv); alert('세원 도우미를 열지 못했어요. 목록은 복사해 뒀으니 도우미의 반출등록 칸에 붙여넣고, 반출일자를 ' + md(F.move) + '로 맞춰 주세요.'); } }, 250); });
  };

  head(); foot(); if (!paste) run(); else $('[data-t]').focus();
})();
