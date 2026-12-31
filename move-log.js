// 이동내역: 세원 R/T 진행현황을 한 줄씩 보기 좋게 보여 주고, 검색·필터로 걸러 봄. 세원은 조회만 함(P03041FR)
// c[1] 품번 c[3] 사이즈 c[4] 수량 c[5] 보낸 매장 c[8] 받는 매장 c[11] 반출일 c[12] 반입일 c[13] 처리 c[14] 반출비고 c[15] 반입비고. 바이백(ZAX)은 비고에 적은 가방 품번으로 보여 줌
(function () {
  var ID = 'sewon_movelog', C = '#6b3d8f', RAW = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/';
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
  var flat = function (s) { return String(s).toLowerCase().replace(/[\s\/\-·()]/g, ''); };
  var fmt = function (x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); };
  var ymd = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return fmt(d); }, isD = function (s) { return /^20\d\d-\d\d-\d\d$/.test(s || ''); };
  var md = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10) + '(' + '일월화수목금토'.charAt(new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).getDay()) + ')'; };
  // 앞날짜(다음 달 1일자 등)로 등록한 것도 보이게 끝 날짜는 한 달 뒤까지
  var PER = { m1: ['최근 한 달', ymd(-30), ymd(31)], m3: ['3개월', ymd(-91), ymd(31)], pm: (function () { var n = new Date(); return ['지난달', fmt(new Date(n.getFullYear(), n.getMonth() - 1, 1)), fmt(new Date(n.getFullYear(), n.getMonth(), 0))]; })() };
  var F = { a: PER.m1[1], b: PER.m1[2], dir: '', st: '', ty: '', q: '' }, R = null, V = [], seq = 0;
  var GR = { dir: [['', '전체'], ['out', '보낸 것'], ['in', '받은 것']], st: [['', '전체'], ['go', '이동중'], ['ok', '완료']], ty: [['', '전체'], ['shop', '매장'], ['bb', '바이백'], ['on', '온라인'], ['etc', '본사·기타']] };

  P.id = ID;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:760px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);box-sizing:border-box;z-index:2147483646;background:#fff;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.3);font:13px "Malgun Gothic",sans-serif;color:#222;display:flex;flex-direction:column;overflow:hidden';
  P.innerHTML = '<style>' + I + ' button{font:12px "Malgun Gothic",sans-serif;cursor:pointer;white-space:nowrap;height:26px;padding:0 10px;border:1px solid ' + C + ';border-radius:13px;background:#fff;color:' + C + '}' + I + ' button.on{background:' + C + ';color:#fff}' + I + ' button:disabled{opacity:.4;cursor:default}' +
    I + ' input{font:13px "Malgun Gothic",sans-serif;border:1px solid #d8cfe2;border-radius:6px;box-sizing:border-box;height:28px;padding:0 6px}' + I + ' .r{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin-top:7px;white-space:nowrap}' + I + ' .gp{display:flex;gap:4px;margin-right:12px}' +
    I + ' table{width:100%;border-collapse:collapse;font-size:13px}' + I + ' th{position:sticky;top:0;background:#f5effa;color:' + C + ';font-size:12px;padding:5px 6px;text-align:left;white-space:nowrap}' + I + ' td{padding:5px 6px;border-bottom:1px solid #eee;vertical-align:top;white-space:nowrap}' +
    I + ' .c{font:12px Consolas,monospace;font-weight:bold;color:' + C + '}' + I + ' .n{color:#777;font-size:12px;white-space:normal;word-break:keep-all}' + I + ' .g{color:#777;font-size:12px}' + I + ' td.m{white-space:normal;overflow-wrap:anywhere;font-size:12px;color:#555;width:150px}</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="font-size:15px;flex:1">이동내역</b><span data-x role="button" style="cursor:pointer;font-size:18px;line-height:1">✕</span></div>' +
    '<div style="padding:3px 12px 8px;border-bottom:1px solid #e5dced"><div class="r"><input data-q placeholder="품번 · 상품명 · 매장 · 비고 (예: 바이백, 동부산, 릴리)" style="flex:1;min-width:0;height:34px;padding:0 10px"></div>' +
    '<div class="r">' + Object.keys(PER).map(function (k) { return '<button data-p="' + k + '">' + PER[k][0] + '</button>'; }).join('') + '<input type="date" data-d="a" style="width:122px;margin-left:6px">~<input type="date" data-d="b" style="width:122px"></div>' +
    '<div class="r">' + Object.keys(GR).map(function (g) { return '<span class="gp">' + GR[g].map(function (o) { return '<button data-g="' + g + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</span>'; }).join('') + '</div></div>' +
    '<div data-out style="flex:1;overflow:auto;min-height:120px"></div>' +
    '<div style="display:flex;align-items:center;gap:8px;padding:7px 12px;border-top:1px solid #e5dced"><b data-n style="flex:1;color:' + C + '"></b><button data-r>조건 지우기</button><button data-cp class="on" disabled>엑셀용 복사</button></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); }, each = function (s, f) { Array.prototype.forEach.call(P.querySelectorAll(s), f); };
  $('[data-x]').onclick = function () { P.remove(); };

  function paint() {
    each('[data-p]', function (b) { var p = PER[b.dataset.p]; b.classList.toggle('on', p[1] === F.a && p[2] === F.b); });
    each('[data-g]', function (b) { b.classList.toggle('on', F[b.dataset.g] === b.dataset.v); });
    each('[data-d]', function (x) { x.value = F[x.dataset.d]; });
  }
  function draw() {
    if (!R) return; var W = F.q.trim().split(/\s+/).map(flat).filter(Boolean);
    V = R.filter(function (x) { return (!F.dir || x.dir === F.dir) && (!F.st || x.st === F.st) && (!F.ty || x.ty === F.ty) && W.every(function (w) { return x.s.indexOf(w) >= 0; }); });
    var n = V.reduce(function (s, x) { return s + x.k; }, 0), go = V.filter(function (x) { return x.dir === 'in' && x.st === 'go'; }).length;
    $('[data-n]').innerHTML = V.length + '건' + (n !== V.length ? ' · ' + n + '개' : '') + (go ? ' <span style="color:#b26a00;font-weight:normal;font-size:12px">받는 중 ' + go + '건</span>' : ''); $('[data-cp]').disabled = !V.length;
    $('[data-out]').innerHTML = !V.length ? '<div class="g" style="padding:36px 0;text-align:center">' + (R.length ? '조건에 맞는 내역이 없어요.' : '이 기간에는 내역이 없어요. 세원에 로그인돼 있는지도 확인해 주세요.') + '</div>' :
      '<table><tr><th>날짜</th><th>구분</th><th>매장</th><th>품번 · 상품명</th><th>수량</th><th>상태</th><th>비고</th></tr>' + V.map(function (x) {
        return '<tr><td>' + md(x.d) + '</td><td style="color:' + (x.dir === 'in' ? '#1a7f37' : C) + '">' + (x.dir === 'in' ? '받음' : '보냄') + '</td><td>' + esc(x.o) + '</td><td style="white-space:normal"><span class="c">' + esc(x.c) + '</span>' + (x.bb ? ' <span class="g">바이백</span>' : '') + (x.z && x.z !== 'F' ? ' <span class="g">' + esc(x.z) + '</span>' : '') + (x.n ? '<div class="n">' + esc(x.n) + '</div>' : '') + '</td><td style="text-align:center">' + x.k + '</td><td>' + (x.st === 'go' ? '<b style="color:#b26a00">이동중</b>' : '<span style="color:#1a7f37">' + esc(x.t) + '</span>') + '</td><td class="m">' + esc(x.m) + '</td></tr>';
      }).join('') + '</table>';
  }
  async function load() {
    paint(); if (!isD(F.a) || !isD(F.b) || F.a > F.b) { R = null; V = []; $('[data-cp]').disabled = true; $('[data-n]').textContent = ''; $('[data-out]').innerHTML = '<div style="padding:36px 0;text-align:center;color:#c62828">기간을 다시 확인해 주세요.</div>'; return; }
    var me = ++seq, h; R = null; V = []; $('[data-cp]').disabled = true; $('[data-n]').textContent = ''; $('[data-out]').innerHTML = '<div class="g" style="padding:36px 0;text-align:center">세원에서 불러오는 중…</div>';
    try {
      var r = await fetch('/mulberry/03_Move/P03041FR.asp', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ h_act_yn: 'Y', txt_sdate: F.a, txt_edate: F.b, Rdo_Gu2: 'Z', Rdo_Gu1: 'Z', txt_num: '' }).toString() });
      if (!r.ok) throw 0; h = new TextDecoder('euc-kr').decode(await r.arrayBuffer());
    } catch (e) { if (me === seq) $('[data-out]').innerHTML = '<div style="padding:36px 0;text-align:center;color:#c62828">세원 조회가 안 됐어요. 로그인을 확인하고 다시 열어 주세요.</div>'; return; }
    var off = {}, N = {}; try { if (!window.sewonOfficial) (0, eval)(await (await fetch(RAW + 'siblings.js?t=' + Date.now(), { cache: 'no-store' })).text()); off = (await window.sewonOfficial()).byCode; } catch (e) {}
    try { N = JSON.parse(localStorage.getItem('sewon_names') || '{}') || {}; } catch (e) {} if (me !== seq || !P.isConnected) return;
    var L = Array.prototype.filter.call(new DOMParser().parseFromString(h, 'text/html').querySelectorAll('tr'), function (t) { return t.cells.length >= 14 && !t.querySelector('tr'); }).map(function (t) { return Array.prototype.map.call(t.cells, function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); }); }).filter(function (c) { return /^[A-Z]{2,3}\d{4}\//i.test(c[1]); });
    var cnt = {}, own = ''; L.forEach(function (c) { [c[5], c[8]].forEach(function (n) { cnt[n] = (cnt[n] || 0) + 1; }); });
    Object.keys(cnt).forEach(function (n) { if (/부산/.test(n) && !/동부산/.test(n)) own = n; }); if (!own) own = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
    R = L.map(function (c, i) {
      var z = c[1].toUpperCase(), bb = /^ZAX/.test(z), dir = c[5] === own ? 'out' : 'in', o = (dir === 'out' ? c[8] : c[5]).replace(/^M-/, ''), a = c[14] || '', b = c[15] || '', code = bb ? (a.toUpperCase().match(/[A-Z]{2}(?=[A-Z0-9\/\-]*\d{3})[A-Z0-9\/\-]{8,18}/) || [z])[0] : z;
      var x = { i: i, d: c[11].replace(/[.\/]/g, '-').replace(/\s/g, '').slice(0, 10), dir: dir, o: o, c: code, bb: bb, z: c[3], k: +c[4].replace(/[^\d-]/g, '') || 0, t: c[13], st: /이동중/.test(c[13]) ? 'go' : /완료/.test(c[13]) ? 'ok' : 'x', m: a && b && a.indexOf(b) < 0 ? a + ' / ' + b : a || b };
      x.ty = bb ? 'bb' : /\(/.test(o) ? 'shop' : /[가-힣]/.test(o) ? 'etc' : 'on';
      x.n = [(N.nm || {})[code] || (N.nb || {})[code.split('/')[0]] || '', off[code] || ''].filter(Boolean).join(' · ');
      x.s = [z, code, x.n, o, x.m, bb ? '바이백' : '', x.t, isD(x.d) ? md(x.d) : ''].map(flat).join('|') + '|' + (isD(x.d) ? +x.d.slice(5, 7) + '/' + +x.d.slice(8, 10) : ''); return x;
    }).filter(function (x) { return isD(x.d); }).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : a.i - b.i; });
    draw();
  }
  P.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p) { F.a = PER[b.dataset.p][1]; F.b = PER[b.dataset.p][2]; load(); }
    else if (b.dataset.g) { F[b.dataset.g] = b.dataset.v; paint(); draw(); }
    else if (b.hasAttribute('data-r')) { F.dir = F.st = F.ty = F.q = ''; $('[data-q]').value = ''; paint(); draw(); $('[data-q]').focus(); }
    else if (b.hasAttribute('data-cp')) {
      var t = [['날짜', '구분', '매장', '품번', '상품명', '사이즈', '수량', '상태', '비고'].join('\t')].concat(V.map(function (x) { return [x.d, x.dir === 'in' ? '받음' : '보냄', x.o, x.c, x.n, x.z, x.k, x.t, x.m].join('\t'); })).join('\n'), a = D.createElement('textarea'), ok = false;
      a.value = t; a.style.cssText = 'position:fixed;top:0;left:-9999px'; D.body.appendChild(a); a.select(); try { ok = D.execCommand('copy'); } catch (x) {} a.remove(); b.textContent = ok ? '복사됨 ✓' : '복사가 안 됐어요'; setTimeout(function () { b.textContent = '엑셀용 복사'; }, 1500);
    }
  });
  $('[data-q]').oninput = function () { F.q = this.value; draw(); };
  each('[data-d]', function (x) { x.onchange = function () { F[x.dataset.d] = x.value; load(); }; });
  load(); $('[data-q]').focus();
})();
