// 매장 이동: 마크다운이 끝난 상품(가격인하·MFS)을 사진으로 보며 챙기고, 챙긴 수량을 반출등록(세원 도우미)으로 넘김
// 엑셀을 넣으면 그 파일에 있는 품번만 보여 줌(판매구분 상관없이). 파일 내용은 이 PC에만 저장하고 저장소에 올리지 말 것
// 세원은 조회만 함(재고 P04091FR · 판매구분 CommInfoPrcs · 본사 입점 P02051FR). 등록·저장은 도우미 화면에서 직접 누름. 챙긴 표시는 이 PC(localStorage sewon_move)에만 저장
(async function () {
  var ID = 'sewon_move', KEY = 'sewon_move', C = '#6b3d8f', IMG = 'https://images.mulberry.com/i/mulberrygroup/', RAW = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/';
  var OUT = [['597', '롯데(동부산)'], ['590', '롯데(파주)'], ['591', '신세계(여주)'], ['592', '현대(김포)'], ['593', '현대(송도)'], ['595', '현대(대전)'], ['596', '롯데(의왕)']];
  var LIB = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', SRI = 'sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw';
  var KN = { '0': '정상', '1': '할인', '2': '가격인하', '3': '균일', '8': '수선', '9': '기획', '10': 'MFO', '11': 'SPECIALS', '12': 'MFS' };
  var SALE = { '2': '가격인하', '12': 'MFS' }, GRP = [['', '전체'], ['bag', '가방'], ['slg', '지갑·소품'], ['scf', '스카프·모자']];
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
  var ymd = function (n) { var d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }, today = ymd(0);
  var md = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10) + '(' + '일월화수목금토'.charAt(new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).getDay()) + ')'; };
  P.id = ID;
  P.style.cssText = 'position:fixed;inset:12px;z-index:2147483646;background:#faf8fc;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222;display:flex;flex-direction:column;overflow:hidden';
  P.innerHTML = '<style>' + I + ' button{font:12px "Malgun Gothic",sans-serif;cursor:pointer;white-space:nowrap}' +
    I + ' .chip{border:1px solid ' + C + ';background:#fff;color:' + C + ';border-radius:13px;height:26px;padding:0 10px}' + I + ' .chip.on{background:' + C + ';color:#fff}' +
    I + ' .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;padding:10px 12px}' +
    I + ' .card{background:#fff;border:2px solid transparent;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.1);overflow:hidden;position:relative;cursor:pointer;user-select:none}' +
    I + ' .card.part{border-color:#b26a00}' + I + ' .card.done{border-color:#1a7f37}' + I + ' .card.done img{opacity:.35}' +
    I + ' .card img{display:block;width:100%;aspect-ratio:4/5;object-fit:contain;background:#f3f1f5}' + I + ' .b{padding:6px 8px;line-height:1.45}' + I + ' .c{font:bold 12px Consolas,monospace;color:' + C + '}' +
    I + ' .nm{color:#555;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' + I + ' .q{position:absolute;top:6px;right:6px;background:' + C + ';color:#fff;border-radius:10px;padding:1px 8px;font-weight:bold}' +
    I + ' .part .q{background:#b26a00}' + I + ' .done .q{background:#1a7f37}' + I + ' .k{position:absolute;top:6px;left:6px;background:#fff;color:#777;border-radius:10px;padding:1px 7px;font-size:11px}' +
    I + ' .hq{color:#b26a00;font-size:11px;line-height:1.35}' + I + ' .pm{display:flex;gap:4px;margin-top:4px;height:24px}' + I + ' .pm button{flex:1 1 0;height:24px;padding:0;border:1px solid #d8cfe2;border-radius:6px;background:#f5effa;color:' + C + ';font-weight:bold}' +
    I + ' .bar{display:flex;gap:8px;align-items:center;padding:8px 12px;border-top:1px solid #e5dced;background:#fff}' + I + ' .bar button{height:38px;padding:0 16px;border:1px solid ' + C + ';border-radius:6px;background:#f5effa;color:' + C + ';font-weight:bold}' + I + ' .bar button.m{background:' + C + ';color:#fff}' + I + ' .bar button:disabled{opacity:.4;cursor:default}' +
    I + ' .msg{padding:40px 20px;text-align:center;color:#777;line-height:1.8}' + '</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center;gap:10px"><b style="font-size:15px">매장 이동</b><span data-sum style="opacity:.95;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span>' +
    '<button data-xl data-open style="border:0;background:#fff;color:' + C + '">엑셀 불러오기</button><button data-xl data-off style="border:0;background:#fff;color:' + C + ';display:none">엑셀 빼기</button><input data-file type="file" accept=".xls,.xlsx,.xlsm,.csv" style="display:none">' +
    '<label style="white-space:nowrap">받는 매장 <select data-to style="border:0;border-radius:6px;height:26px;padding:0 4px;font:12px \'Malgun Gothic\'">' + OUT.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + ' ' + o[0] + '</option>'; }).join('') + '</select></label>' +
    '<button data-x style="border:0;background:none;color:#fff;font-size:18px">✕</button></div>' +
    '<div data-chips style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:6px 10px;border-bottom:1px solid #e5dced;background:#fff"></div><div data-body style="flex:1;overflow:auto"><div class="msg">세원에서 재고를 불러오는 중…</div></div>' +
    '<div class="bar"><span data-note style="flex:1;min-width:0;color:#777;font-size:12px"></span><button data-reset>표시 지우기</button><button data-print>이동전표 인쇄</button><button class="m" data-go disabled>반출등록으로</button></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); };
  $('[data-x]').onclick = function () { P.remove(); };

  // 챙긴 표시 { to, at, n: { '품번|사이즈': { n 챙긴 수, r 그때 재고 } }, x: 엑셀 { f 파일 이름, i: { 품번: 수량(없으면 -1) } }, m: 엑셀 목록의 챙긴 표시 } · 2주 지나면 버림
  var S = {}; try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  if (!S.n || !(S.at > Date.now() - 14 * 864e5)) S = { to: S.to || '597', n: {} };
  var save = function () { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { note('이 PC에 표시를 저장하지 못했어요. 창을 닫으면 지워져요.'); } };
  var note = function (t) { $('[data-note]').textContent = t || ''; };
  $('[data-to]').value = S.to || '597'; $('[data-to]').onchange = function () { S.to = this.value; save(); };

  var dec = async function (r) { if (!r.ok) throw 0; return new TextDecoder('euc-kr').decode(await r.arrayBuffer()); };
  var post = async function (u, b) { return new DOMParser().parseFromString(await dec(await fetch(u, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(b).toString() })), 'text/html'); };
  var txt = function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); };
  // 빼둔 상품(수선 등 안 보낼 것): { '품번|사이즈': 1 }. 이 PC(localStorage sewon_move_off)에만, 재고에서 없어지면 저절로 지움
  var OF = {}; try { OF = JSON.parse(localStorage.getItem('sewon_move_off') || '{}') || {}; } catch (e) {}
  var offs = function () { try { localStorage.setItem('sewon_move_off', JSON.stringify(OF)); } catch (e) {} };
  var FU = [], A = [], L = [], hq = {}, grp = '', left = false, busy = true, bad = 0, timer = 0, order = [];
  function wake() { // 세원 재고 화면을 한 번도 안 열었으면 빈 결과가 옴 → 숨은 창으로 준비
    return ['/mulberry/ZZ_FRAME/Frame.asp', '/mulberry/04_Stock/ZZ_Main_Frame.asp?menu=02'].reduce(function (p, u) { return p.then(function () { return new Promise(function (ok) {
      var f = D.createElement('iframe'), go = function () { setTimeout(ok, 1500); }; f.style.cssText = 'position:fixed;left:-10000px;top:0;width:1000px;height:700px;border:0'; f.setAttribute('data-sewon-prime', '1'); f.src = u; f.onload = go; setTimeout(go, 12000); D.body.appendChild(f); }); }); }, Promise.resolve());
  }
  async function stock() {
    var d = await post('/mulberry/04_Stock/P04091FR.asp', { h_act_yn: 'Y', txt_sizest: '', size_wi: '', txt_G1: '', txt_G2: '', txt_G3: '', txt_G4: '', txt_G5: '', txt_sdate: today, txt_sstyleno: '', txt_sstylename: '', sel_zone: '', chk_jaego: 'Y', txt_PG: '' });
    return Array.prototype.map.call(d.querySelectorAll('tr[onclick*="Pop_StyleDetail"]'), function (tr) { var c = Array.prototype.map.call(tr.children, txt); return { code: c[0].toUpperCase(), color: c[1], size: c[2], fp: num(c[3]), np: num(c[4]), real: num(c[7]) }; })
      .filter(function (x) { return /^[A-Z]{2}\d{4}\//.test(x.code) && x.real > 0; });
  }
  async function kind(x) {
    try { var m = (await dec(await fetch('/mulberry/00_Common/lib/CommInfoPrcs.asp?mode=price&styleno=' + encodeURI(x.code) + '&color=' + encodeURI(x.color) + '&size=' + encodeURI(x.size) + '&sdate=' + today.replace(/-/g, '') + '&type=0', { credentials: 'include' }))).match(/g_slekind\s*=\s*"([^"]*)"/); return m ? m[1] : null; } catch (e) { return null; }
  }
  async function inbound() { // 최근 3일 본사 입점: 전산에는 잡혔지만 아직 안 왔을 수 있음. 수량은 사이즈 칸(47개)의 합
    var d = await post('/mulberry/02_Order/P02051FR.asp', { h_act_yn: 'Y', MaxSize: '', txt_sdate: ymd(2), txt_edate: today, Rdo_Gu: 'A', Rmove_Gu: 'Z', sel_warehouse: '' }), T = [], o = {};
    d.querySelectorAll('tr').forEach(function (t) { var c = Array.prototype.map.call(t.cells, txt), on = t.getAttribute('onclick') || ''; if (!t.querySelector('tr') && /Detail01/.test(on) && c[4] === '입점' && c[3] !== '재매입' && c[3] !== 'RT') T.push([on, c[1]]); });
    for (var i = 0; i < T.length; i++) {
      var a = (T[i][0].match(/'([^']*)'/g) || []).map(function (v) { return v.slice(1, -1); });
      var q = new DOMParser().parseFromString(await dec(await fetch('/mulberry/02_Order/P02052FR.asp?' + new URLSearchParams({ Num1: a[0], Date2: a[1], GuH2: a[5], GuJ2: a[6], GuS2: a[7], MaxSize: 47, Susu1: a[8] }), { credentials: 'include' })), 'text/html');
      q.querySelectorAll('tr').forEach(function (t) {
        if (t.querySelector('tr')) return; var c = Array.prototype.map.call(t.cells, txt), k = c.findIndex(function (v) { return /^[A-Z]{2}\d{4}\/\w+$/i.test(v); }); if (k < 0) return;
        var n = c.slice(k + 2, k + 49).reduce(function (s, v) { return s + (/^\d{1,3}$/.test(v) ? +v : 0); }, 0) || 1, y = o[c[k].toUpperCase()] = o[c[k].toUpperCase()] || { n: 0, d: '' }; y.n += n; if (T[i][1] > y.d) y.d = T[i][1];
      });
    }
    return o;
  }
  var id = function (x) { return x.code + '|' + x.size; }, marks = function () { return S.x ? (S.m = S.m || {}) : S.n; }, got = function (x) { return (marks()[id(x)] || {}).n || 0; };
  var need = function (x) { var a = Math.max(0, x.real - ((hq[x.code] || {}).n || 0)); return S.x && x.q >= 0 ? Math.min(a, x.q) : a; }; // 도착 전일 수 있는 입점분은 챙길 수에서 뺌
  var done = function (x) { return got(x) >= need(x); };
  var group = function (x) { return /^V/.test(x.code) ? 'scf' : /^H/.test(x.code) || (/^RL/.test(x.code) && x.fp >= 9e5) ? 'bag' : 'slg'; };
  function put(x, n) { n = Math.max(0, Math.min(x.real, n)); if (n) marks()[id(x)] = { n: n, r: x.real }; else delete marks()[id(x)]; save(); }
  function sort() { order = L.slice().sort(function (a, b) { return (done(a) ? 1 : 0) - (done(b) ? 1 : 0) || (a.code < b.code ? -1 : 1); }); }
  function card(x) {
    var n = got(x), m = need(x), h = hq[x.code];
    return '<div class="card' + (done(x) ? (n ? ' done' : '') : n ? ' part' : '') + '" data-i="' + L.indexOf(x) + '"><span class="q">' + (n && done(x) ? '✓ ' : '') + n + '/' + Math.max(m, n) + '</span><span class="k">' + (KN[x.k] || '확인 안 됨') + '</span>' +
      '<img loading="lazy" draggable="false" src="' + IMG + 'G_' + esc(x.code.replace('/', '_')) + '.webp?w=300" alt=""><div class="b"><div class="c">' + esc(x.code) + '</div><div class="nm" title="' + esc(x.ko || x.nm) + '">' + esc(x.ko || x.nm || '') + '</div>' +
      (x.ko && x.nm ? '<div class="nm" title="' + esc(x.nm) + '" style="font-size:11px">' + esc(x.nm) + '</div>' : '') + (x.size && x.size !== 'F' ? '<div class="nm">사이즈 ' + esc(x.size) + '</div>' : '') +
      (S.x && x.q >= 0 && x.q !== x.real ? '<div class="hq">엑셀 ' + x.q + '개 · 지금 ' + x.real + '개</div>' : '') + (h ? '<div class="hq">' + md(h.d) + ' 본사 입점 ' + h.n + '개 · 도착했으면 +</div>' : '') + '<div class="pm"><button data-m' + (n ? '' : ' disabled style="opacity:.3"') + '>−</button><button data-p' + (n < x.real ? '' : ' disabled style="opacity:.3"') + '>+</button></div>' + (n ? '' : '<div data-hide title="수선 등 안 보낼 상품은 목록에서 빼기" style="margin-top:5px;text-align:center;color:#999;font-size:11px;cursor:pointer">안 보냄 · 빼두기</div>') + '</div></div>';
  }
  function draw() {
    if (!P.isConnected) return;
    var g = {}, tn = 0, tg = 0, dn = 0, ln = 0; L.forEach(function (x) { var k = group(x); if (!left || !done(x)) { g[k] = (g[k] || 0) + 1; g[''] = (g[''] || 0) + 1; } tn += Math.max(need(x), got(x)); tg += got(x); if (done(x)) dn++; else ln++; });
    $('[data-sum]').textContent = L.length ? L.length + '개 품번 중 ' + dn + '개 끝 · ' + tn + '개 중 ' + tg + '개 챙김' : '';
    $('[data-chips]').innerHTML = GRP.map(function (k) { return '<button class="chip' + (grp === k[0] ? ' on' : '') + '" data-g="' + k[0] + '">' + k[1] + ' ' + (g[k[0]] || 0) + '</button>'; }).join('') + '<button class="chip' + (left ? ' on' : '') + '" data-left style="margin-left:auto">안 챙긴 것만 ' + ln + '</button>';
    var V = order.filter(function (x) { return (!grp || group(x) === grp) && (!left || !done(x)); }), b = $('[data-body]'), t = b.scrollTop;
    $('[data-off]').style.display = S.x ? '' : 'none'; $('[data-open]').textContent = S.x ? '다른 엑셀' : '엑셀 불러오기';
    var none = S.x && !busy ? Object.keys(S.x.i).filter(function (c) { return !A.some(function (x) { return x.code === c; }); }) : [];
    var top = S.x ? '<div style="padding:8px 12px 0;color:#666;font-size:12px">엑셀 목록: ' + esc(S.x.f) + (none.length ? '<details style="margin-top:4px;color:#b26a00"><summary style="cursor:pointer">지금 우리 매장에 재고가 없는 품번 ' + none.length + '개</summary><div style="line-height:1.7">' + none.map(function (c) { return esc(c) + (S.x.i[c] >= 0 ? ' (엑셀 ' + S.x.i[c] + '개)' : ''); }).join(' · ') + '</div></details>' : '') + '</div>' : '';
    if (FU.length) { var fd = {}; FU.forEach(function (y) { fd[md(y.day) + ' ' + y.to] = (fd[md(y.day) + ' ' + y.to] || 0) + y.k; });
      top += '<details style="padding:8px 12px 0;color:#1a7f37;font-size:12px"><summary style="cursor:pointer">반출등록 끝난 상품은 뺐어요 · ' + Object.keys(fd).map(function (k) { return esc(k) + ' ' + fd[k] + '개'; }).join(', ') + '</summary><div style="line-height:1.7;color:#666">' + FU.map(function (y) { return esc(y.code) + (y.size && y.size !== 'F' ? ' ' + esc(y.size) : '') + (y.k > 1 ? ' ' + y.k + '개' : ''); }).join(' · ') + '</div></details>'; }
    var hid = A.filter(function (x) { return OF[id(x)] && x.k !== undefined && (S.x ? x.code in S.x.i : SALE[x.k]); });
    if (hid.length) top += '<div style="padding:8px 12px 0;color:#888;font-size:12px;line-height:1.8">빼둔 상품 ' + hid.length + '개: ' + hid.map(function (x) { return esc(x.code) + ' ' + esc(x.ko || x.nm || '') + (x.size && x.size !== 'F' ? ' ' + esc(x.size) : '') + ' <span data-back1="' + esc(id(x)) + '" style="color:' + C + ';text-decoration:underline;cursor:pointer;white-space:nowrap">다시 넣기</span>'; }).join(' · ') + '</div>';
    b.innerHTML = top + (V.length ? '<div class="grid">' + V.map(card).join('') + '</div>' : '<div class="msg">' + (busy ? '이동할 상품을 찾는 중…' : L.length ? (left ? '다 챙겼어요 ✓' : '이 분류에는 상품이 없어요.') : hid.length ? '보낼 상품이 없어요 ✓' : S.x ? '엑셀에 있는 품번이 지금 우리 매장 재고에 없어요.' : '가격인하·MFS 재고가 없어요.') + '</div>'); b.scrollTop = t;
    var go = $('[data-go]'); if (!go.dataset.sure) go.textContent = '반출등록으로' + (tg ? ' (' + tg + '개)' : ''); go.disabled = busy || !tg;
    if (!busy) note(bad ? '판매구분을 확인하지 못한 품번이 ' + bad + '개 있어요. 창을 다시 열어 주세요.' : '사진을 누르면 1개씩 올라가요 · 표시는 이 PC에만 저장돼요');
  }
  function later() { clearTimeout(timer); timer = setTimeout(function () { sort(); draw(); }, 1200); } // 연달아 누르는 동안 자리가 바뀌지 않게, 멈춘 뒤 다 챙긴 것을 뒤로
  $('[data-body]').onclick = function (e) {
    var bk = e.target.closest('[data-back1]'); if (bk) { delete OF[bk.dataset.back1]; offs(); build(); draw(); return; }
    var c = e.target.closest('[data-i]'); if (!c) return; var x = L[+c.dataset.i], n = got(x), b = e.target.closest('button');
    if (e.target.closest('[data-hide]')) { OF[id(x)] = 1; offs(); unsure(); build(); draw(); return; }
    if (e.target.closest('.pm') && !b) return; if (b) put(x, n + (b.hasAttribute('data-p') ? 1 : -1)); else if (n < need(x)) put(x, n + 1); else return;
    unsure(); draw(); later();
  };
  $('[data-chips]').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-left')) left = !left; else grp = b.dataset.g; sort(); draw(); $('[data-body]').scrollTop = 0; };
  function unsure() { ['[data-go]', '[data-reset]'].forEach(function (s) { delete $(s).dataset.sure; }); $('[data-reset]').textContent = '표시 지우기'; }
  $('[data-reset]').onclick = function () { if (!this.dataset.sure) { unsure(); this.dataset.sure = 1; this.textContent = '한 번 더 누르면 지워요'; return; } if (S.x) S.m = {}; else S.n = {}; save(); unsure(); sort(); draw(); };
  $('[data-go]').onclick = function () {
    var V = L.filter(got).sort(function (a, b) { return a.code < b.code ? -1 : 1; }), miss = L.filter(function (x) { return !done(x); }).length, to = $('[data-to]').value, nm = OUT.filter(function (o) { return o[0] === to; })[0][1];
    if (!this.dataset.sure) { unsure(); this.dataset.sure = 1; this.textContent = nm + '으로 넘기기 · 한 번 더'; if (miss) note('덜 챙긴 품번 ' + miss + '개가 있어요. 지금까지 챙긴 수량만 넘겨요.'); return; }
    var t = V.map(function (x) { return [to, x.code, got(x)].concat(x.size && x.size !== 'F' ? ['', x.size] : []).join('\t'); }).join('\n');
    var a = D.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;left:-999px'; D.body.appendChild(a); a.select(); try { D.execCommand('copy'); } catch (e) {} a.remove(); // 화면이 안 열리면 직접 붙여넣을 수 있게
    P.remove(); send(t);
  };
  // 상품이동전표(STYLE NO.는 RL8956/205, COLOR는 A100, SIZE는 F까지 적음): A4 가로 한 장에 출고처·입고처 보관용을 나란히. 글씨는 11pt, 20줄이 넘으면 고르게 여러 장으로 나눔(7.5pt로 한 장에 넣었더니 너무 작다고 함). 소비자가는 현재가(np)
  function slip(V, nm, T, day) { // V: { code, size, k 수량, np }
    var per = Math.ceil(V.length / Math.ceil(V.length / 20)), aq = 0, aw = 0, pages = [], out = '', d = day + ' (' + md(day).split('(')[1], blank = V.some(function (x) { return !x.np; }); // 가격을 모르는 상품이 있으면 합계 금액은 비움
    for (var i = 0; i < V.length; i += per) pages.push(V.slice(i, i + per)); V.forEach(function (x) { aq += x.k; aw += x.k * x.np; });
    var won = function (n) { return n ? n.toLocaleString('ko-KR') : ''; }, td = function (n) { return new Array(n + 1).join('<td></td>'); };
    pages.forEach(function (R, pi) {
      var n = Math.max(7, R.length), h = Math.min(9, 112 / (n + 1)), f = Math.min(11, h * 2.35), q = 0, w = 0;
      var rows = R.map(function (x) { var c = x.code.match(/^(.+\/\d{3})(\w+)$/) || x.code.match(/^(\w+\d{3})([A-Z]\d{3})$/) || ['', x.code, ''], k = x.k; q += k; w += k * x.np; return '<tr><td>' + esc(c[1]) + '</td><td>' + esc(c[2]) + '</td><td>' + esc(x.size) + '</td><td>' + k + '</td><td class="r">' + won(x.np) + '</td><td>✓</td>' + td(5) + '</tr>'; }).join('');
      for (var j = R.length; j < n; j++) rows += '<tr>' + td(11) + '</tr>';
      out += '<section>' + ['출고처보관용', '입고처보관용'].map(function (t) {
        return '<div class="s"><div class="k">' + t + '</div><h1>상품이동전표</h1><div class="top"><span>☑ BRAND: <b>Mulberry</b></span><span class="to">출고처: <b>Lotte Busan Main 051-810-3158</b><br>입고처: <b>' + esc(nm) + '</b></span></div>' +
          '<div class="box"><table class="i" style="font-size:' + f.toFixed(2) + 'pt"><colgroup><col style="width:21%"><col style="width:12%"><col style="width:6%"><col style="width:6%"><col style="width:19%"><col span="6" style="width:6%"></colgroup><thead><tr><th>STYLE NO.</th><th>COLOR</th><th>SIZE</th><th>수량</th><th>소비자가</th><th>이동</th><th>교환</th><th>반품</th><th>심의</th><th>수선</th><th>기타</th></tr></thead>' +
          '<tbody style="--h:' + h.toFixed(3) + 'mm">' + rows + '<tr class="sum"><td>합 계</td><td></td><td></td><td>' + q + '</td><td class="r">' + (blank ? '' : won(w)) + '</td>' + td(6) + '</tr></tbody></table>' +
          '<div class="memo">비 고:' + (pages.length > 1 ? ' (' + (pi + 1) + '/' + pages.length + '장 · 전체 ' + aq + '개' + (blank ? '' : ' ' + won(aw) + '원') + ')' : '') + (T.memo ? '<div class="mt">' + esc(T.memo) + '</div>' : '') + '</div><div class="info">• 심의 및 수선항목은 매장 상품의 경우 작성하고 판매분 상품의 경우에는 기존 사용하는 수선증과 심의의뢰서를 작성하시오.<br>• 인수인계자는 서로 소속, 성명, 서명, 일시를 기재하고 상품의 이상 유무를 확인하시오.</div>' +
          '<table class="g"><tr><th>일 자</th><th>인 계 자</th><th>인 수 자</th><th>일 자</th><th>인 계 자</th><th>인 수 자</th></tr><tr><td>' + d + '</td><td>' + esc(T.from) + '</td><td>' + esc(T.by) + '</td>' + td(3) + '</tr><tr>' + td(6) + '</tr></table></div><div class="mk">Mulberry Korea</div></div>';
      }).join('') + '</section>';
    });
    return '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>상품이동전표</title><style>@page{size:A4 landscape;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{color:#000;font-family:"Malgun Gothic","Noto Sans CJK KR",sans-serif}' +
      'section{width:297mm;height:209.5mm;display:flex;break-after:page;overflow:hidden}section:last-child{break-after:auto}.s{width:148.5mm;height:100%;padding:7mm 8mm 6mm;display:flex;flex-direction:column;position:relative}.s+.s{border-left:.2mm dashed #aaa}' +
      'h1{font:bold 17pt Batang,"Noto Serif CJK KR",serif;letter-spacing:3mm;text-indent:3mm;text-align:center;line-height:9mm;width:max-content;margin:0 auto;border-bottom:.8mm double #000}.k{position:absolute;right:8mm;top:8mm;border:.3mm solid #000;font-size:8.5pt;font-weight:bold;padding:.4mm 1.2mm}' +
      '.top{display:flex;justify-content:space-between;align-items:flex-end;font-size:9pt;line-height:5mm;margin:2mm 0 1.2mm;white-space:nowrap}.box{flex:1;min-height:0;border:.4mm solid #000;display:flex;flex-direction:column}table{border-collapse:collapse;width:100%;table-layout:fixed}' +
      'td,th{border:.15mm solid #000;text-align:center;font-weight:normal;white-space:nowrap;overflow:hidden}tr>:first-child{border-left:0}tr>:last-child{border-right:0}.i thead th{height:6.5mm;font-size:8pt;border-top:0}.i tbody td{height:var(--h);line-height:1}.i .r{text-align:right;padding-right:1mm}.i .sum td{border-top:.4mm solid #000;border-bottom:.4mm solid #000;font-weight:bold;font-size:10pt}' +
      '.mt{font-size:11pt;line-height:1.35;padding:.5mm 4mm 0;overflow-wrap:anywhere}.memo{overflow:hidden;flex:1;min-height:0;font-size:8.5pt;padding:1mm 2mm}.info{font-size:6pt;letter-spacing:-.05mm;word-break:keep-all;line-height:1.45;padding:0 2mm 1mm}.g th{height:5.5mm;font-size:8.5pt;border-top:.4mm solid #000}.g td{height:7mm;font-size:8pt}.g tr:last-child td{border-bottom:0}.mk{text-align:right;font-size:10pt;line-height:5mm;padding-top:1mm}</style></head><body>' + out + '</body></html>';
  }
  // 반출등록한 내역(이동 내역 P03041FR 조회): 날짜·받는 매장별로 묶음. c[1] 품번 c[2] 컬러 c[3] 사이즈 c[4] 수량 c[5] 보낸 매장 c[8] 받는 매장 c[11] 반출일 c[13] 상태
  async function sent() {
    var d = await post('/mulberry/03_Move/P03041FR.asp', { h_act_yn: 'Y', txt_sdate: ymd(14), txt_edate: ymd(-7), Rdo_Gu2: 'Z', Rdo_Gu1: 'Z', txt_num: '' }), cnt = {}, me = '', G = {};
    var R = Array.prototype.filter.call(d.querySelectorAll('tr'), function (t) { return t.cells.length >= 14 && !t.querySelector('tr'); }).map(function (t) { return Array.prototype.map.call(t.cells, txt); }).filter(function (c) { return /^(ZAX|[A-Z]{2})\d{4}\//i.test(c[1]) && num(c[4]) > 0 && !/취소|삭제/.test(c[13]); });
    R.forEach(function (c) { [c[5], c[8]].forEach(function (n) { cnt[n] = (cnt[n] || 0) + 1; }); });
    Object.keys(cnt).forEach(function (n) { if (/부산/.test(n) && !/동부산/.test(n)) me = n; }); if (!me) me = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
    R.forEach(function (c) {
      var day = c[11].replace(/[.\/]/g, '-').slice(0, 10); if (c[5] !== me || !/^20\d\d-\d\d-\d\d$/.test(day)) return;
      var g = G[day + c[8]] = G[day + c[8]] || { day: day, to: c[8].replace(/^M-/, ''), n: 0, i: {} }, code = c[1].toUpperCase(), bb = /^ZAX/.test(code); if (bb) code = ((c[14] || '').toUpperCase().match(/[A-Z]{2}(?=[A-Z0-9\/\-]*\d{3})[A-Z0-9\/\-]{8,18}/) || [code])[0]; // 바이백(ZAX)은 반출비고에 적은 실제 가방 품번으로
      var k = (bb ? 'ZAX:' : '') + code + '|' + c[3], x = g.i[k] = g.i[k] || { code: code, color: c[2], size: c[3], k: 0, np: 0, bb: bb }; x.k += num(c[4]); g.n += num(c[4]);
    });
    return Object.keys(G).map(function (k) { return G[k]; }).sort(function (a, b) { return a.day < b.day ? 1 : a.day > b.day ? -1 : b.n - a.n; });
  }
  // 전표로 뽑은 기록(이 PC localStorage sewon_slip_done, 2주): g['날짜|매장'] = 등록분에서 뽑은 수량, p['날짜|매장'] = 등록 전에 챙긴 상태로 뽑은 수량(나중에 등록되면 그만큼 뺌). 값은 { '품번|사이즈': 수량 }
  function led() { var o = {}; try { o = JSON.parse(localStorage.getItem('sewon_slip_done') || '{}') || {}; } catch (e) {} ['g', 'p'].forEach(function (k) { o[k] = o[k] || {}; Object.keys(o[k]).forEach(function (d) { if (d.slice(0, 10) < ymd(15)) delete o[k][d]; }); }); return o; }
  var keep = function (o) { try { localStorage.setItem('sewon_slip_done', JSON.stringify(o)); } catch (e) {} };
  var shop = function (t) { var k = OUT.filter(function (o) { return t.replace(/\s/g, '').indexOf(o[1]) >= 0; })[0]; return k ? k[0] : t; };
  function fresh(G) { // 묶음마다 아직 안 뽑은 것(rest)과 개수(left)를 셈. 등록 전에 뽑은 것은 뽑은 날 이후 등록분에서 오래된 날부터 뺌
    var o = led(); G.slice().reverse().forEach(function (g) {
      var sh = shop(g.to), dn = o.g[g.day + '|' + sh] || {}; g.key = g.day + '|' + sh; g.rest = {}; g.left = 0; g.used = [];
      Object.keys(g.i).forEach(function (k) {
        var x = g.i[k], n = Math.max(0, x.k - (dn[k] || 0));
        Object.keys(o.p).sort().forEach(function (d) { if (d.slice(11) !== sh || d.slice(0, 10) > g.day || !o.p[d][k] || !n) return; var t = Math.min(n, o.p[d][k]); n -= t; o.p[d][k] -= t; g.used.push([d, k, t]); });
        if (n) { g.rest[k] = { code: x.code, color: x.color, size: x.size, k: n, np: 0, bb: x.bb }; g.left += n; }
      });
    });
    return G;
  }
  function mark(g, V, to) { // 인쇄 창을 띄운 것을 뽑은 것으로 기록
    var o = led(), k, m;
    if (g) { m = o.g[g.key] = {}; Object.keys(g.i).forEach(function (i) { m[i] = g.i[i].k; }); g.used.forEach(function (u) { if (o.p[u[0]]) o.p[u[0]][u[1]] -= u[2]; }); }
    else { k = today + '|' + to; m = o.p[k] = o.p[k] || {}; V.forEach(function (x) { var i = x.code + '|' + x.size; m[i] = Math.max(m[i] || 0, x.k); }); }
    keep(o);
  }
  async function prices(V) { // 다 보낸 상품은 재고 목록에 없으니 세원 가격 조회로 현재가를 채움
    var T = V.slice(); await Promise.all([0, 1, 2, 3, 4, 5].map(async function () {
      for (var x; (x = T.shift());) {
        if (x.bb) continue; // 바이백은 소비자가를 적지 않음
        var a = (A || []).filter(function (y) { return y.code === x.code && y.size === x.size; })[0]; if (a && a.np) { x.np = a.np; continue; }
        try { // 품번 조회 창과 같은 목록: SetValue('단종', '품번', '이름', …, '최초가'[5], '현재가'[6])
          (await dec(await fetch('/mulberry/00_Common/Popup/Pop_Style_Reg.asp?txt_styleno=' + encodeURIComponent(x.code) + '&sdate=', { credentials: 'include' }))).replace(/SetValue\(([^)]*)\)/g, function (_, v) {
            var c = (v.match(/'([^']*)'/g) || []).map(function (y) { return y.slice(1, -1).trim(); }); if (c.length >= 7 && c[1].toUpperCase() === x.code) x.np = num(c[6]) || x.np;
          });
        } catch (e) {}
      }
    }));
  }
  // 인쇄 전에 비고·인계자·인수자를 한 번만 적음. 인계자·인수자는 이 PC(localStorage sewon_slip)에 기억하고, 비고는 창을 닫으면 비움
  var T = { memo: '', from: '', by: '' }; try { var t0 = JSON.parse(localStorage.getItem('sewon_slip') || '{}') || {}; T.from = t0.from || ''; T.by = t0.by || ''; } catch (e) {}
  $('[data-print]').onclick = function () {
    unsure(); draw(); var o = P.querySelector('[data-ask]'); if (o) return o.remove();
    var inp = 'style="width:100%;box-sizing:border-box;height:34px;border:1px solid #d8cfe2;border-radius:6px;padding:0 8px;font:13px \'Malgun Gothic\',sans-serif"';
    var row = function (k, h) { return '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="width:44px;white-space:nowrap">' + k + '</span><div style="flex:1;min-width:0;display:flex;gap:6px;align-items:center">' + h + '</div></div>'; };
    o = D.createElement('form'); o.setAttribute('data-ask', '1'); o.autocomplete = 'off';
    o.style.cssText = 'position:absolute;right:12px;bottom:64px;width:340px;max-width:calc(100% - 24px);box-sizing:border-box;margin:0;background:#fff;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.3);padding:12px;z-index:5';
    o.innerHTML = '<b style="display:block;margin-bottom:10px;color:' + C + '">이동전표 인쇄</b>' + row('목록', '<select name="src" ' + inp + '></select>') + row('비고', '<input name="memo" maxlength="60" placeholder="예: 재고보충" ' + inp + '>') + row('인계자', '<input name="from" maxlength="10" placeholder="이름" ' + inp + '>') +
      row('인수자', '<input name="by" maxlength="10" placeholder="직접 입력" ' + inp + '>' + ['행낭', '택배'].map(function (v) { return '<button type="button" class="chip" data-by="' + v + '">' + v + '</button>'; }).join('')) +
      '<div style="color:#888;font-size:11px;margin-bottom:10px">비워 두면 빈칸으로 나와요.</div><div class="bar" style="padding:0;border:0"><button type="button" data-no style="flex:1 1 0">취소</button><button class="m" style="flex:1 1 0">인쇄</button></div>';
    P.appendChild(o); ['memo', 'from', 'by'].forEach(function (k) { o.elements[k].value = T[k]; });
    var mark = function () { o.querySelectorAll('[data-by]').forEach(function (b) { b.classList.toggle('on', b.dataset.by === o.elements.by.value.trim()); }); }; mark();
    o.elements.by.oninput = mark; o.querySelectorAll('[data-by]').forEach(function (b) { b.onclick = function () { o.elements.by.value = b.dataset.by; mark(); }; });
    o.querySelector('[data-no]').onclick = function () { o.remove(); };
    o.onsubmit = function (e) {
      e.preventDefault(); ['memo', 'from', 'by'].forEach(function (k) { T[k] = o.elements[k].value.trim(); });
      try { localStorage.setItem('sewon_slip', JSON.stringify({ from: T.from, by: T.by })); } catch (x) {}
      var g = sel.value === 'now' ? null : G[+sel.value]; if (sel.value === '') return; o.remove(); print(g);
    };
    // 목록: 지금 챙긴 것(있으면 먼저) + 최근 2주 반출등록한 것
    var want = ''; try { want = window.top.__sewonSlip || ''; window.top.__sewonSlip = ''; } catch (e) {} // 바이백 정리에서 열었으면 본사로 보낸 것을 먼저 고름
    var G = [], sel = o.elements.src, ok = o.querySelector('.m'), tg = busy ? 0 : L.reduce(function (n, x) { return n + got(x); }, 0), to = $('[data-to]'), now = tg ? '<option value="now">지금 챙긴 것 · ' + esc(to.options[to.selectedIndex].text) + ' · ' + tg + '개</option>' : '';
    sel.innerHTML = now + '<option value="" disabled' + (now ? '' : ' selected') + '>반출등록한 것 불러오는 중…</option>'; ok.disabled = !now;
    sent().then(function (r) {
      var v = sel.value; G = []; fresh(r).forEach(function (g) { // 일부만 뽑았으면 '새로 등록한 것'과 '전체'를 둘 다
        var h = md(g.day) + ' 등록 · ' + g.to + ' · ';
        if (g.left && g.left < g.n) G.push({ g: g, i: g.rest, t: h + '새로 등록한 ' + g.left + '개만' });
        G.push({ g: g, i: g.i, old: g.left < g.n, t: (g.left ? '' : '✓ 인쇄함 · ') + h + (g.left && g.left < g.n ? '전체 ' : '') + g.n + '개' + (g.left < g.n ? ' 다시' : '') });
      });
      G = G.filter(function (c) { return !c.old; }).concat(G.filter(function (c) { return c.old; })); // 안 뽑은 것 먼저
      sel.innerHTML = now + G.map(function (c, i) { return '<option value="' + i + '">' + esc(c.t) + '</option>'; }).join('') + (G.length ? '' : '<option value="" disabled' + (now ? '' : ' selected') + '>최근 2주 반출등록한 것이 없어요</option>');
      if (v === 'now') sel.value = v; if (want) G.some(function (c, i) { if (c.g.to.indexOf(want) < 0) return false; sel.value = String(i); return true; }); ok.disabled = !now && !G.length;
    }, function () { sel.innerHTML = now + '<option value="" disabled' + (now ? '' : ' selected') + '>반출등록한 것을 불러오지 못했어요</option>'; });
    o.elements.memo.focus();
  };
  async function print(c) { // c: { g 반출등록한 묶음, i 그중 뽑을 것 }. 없으면 지금 챙긴 것
    var g = c && c.g;
    var to = $('[data-to]').value, nm = OUT.filter(function (o) { return o[0] === to; })[0][1] + ' ' + to, V, day = today;
    if (g) {
      var k = OUT.filter(function (o) { return g.to.replace(/\s/g, '').indexOf(o[1]) >= 0; })[0]; nm = g.to + (k && g.to.indexOf(k[0]) < 0 ? ' ' + k[0] : ''); day = g.day;
      V = Object.keys(c.i).map(function (k) { return c.i[k]; }); note('전표를 만드는 중…'); await prices(V); if (!P.isConnected) return;
    } else V = L.filter(got).map(function (x) { return { code: x.code, size: x.size, k: got(x), np: x.np }; });
    V.sort(function (a, b) { return a.code < b.code ? -1 : 1; }); if (!V.length) return; var nop = V.filter(function (x) { return !x.np && !x.bb; }).length, TT = !T.memo && V.every(function (x) { return x.bb; }) ? { memo: '바이백', from: T.from, by: T.by } : T;
    var old = P.querySelector('iframe[data-slip]'); if (old) old.remove();
    var f = D.createElement('iframe'); f.setAttribute('data-slip', '1'); f.style.cssText = 'position:fixed;left:-10000px;top:0;width:1200px;height:900px;border:0';
    f.onload = function () { mark(g, V, to); f.contentWindow.focus(); f.contentWindow.print(); }; f.srcdoc = slip(V, nm, TT, day); P.appendChild(f);
    note(nop ? '가격을 찾지 못한 품번 ' + nop + '개는 소비자가와 합계 금액이 빈칸이에요.' : '반출등록을 저장한 뒤에도 [이동전표 인쇄]에서 다시 뽑을 수 있어요.');
  }
  // 보여 줄 목록: 엑셀이 있으면 그 품번만, 없으면 가격인하·MFS 전체. 한 품번에 사이즈가 여럿이면 엑셀 수량을 차례로 나눔
  function build() {
    var rest = {}; L = A.filter(function (x) {
      if (OF[id(x)]) return false;
      if (!S.x) return SALE[x.k]; if (!(x.code in S.x.i)) return false;
      if (!(x.code in rest)) rest[x.code] = S.x.i[x.code]; x.q = rest[x.code] < 0 ? -1 : Math.min(rest[x.code], A.filter(function (y) { return y.code === x.code; }).length > 1 ? x.real : Infinity); if (x.q > 0) rest[x.code] = rest[x.code] - x.q; return true;
    }); sort();
  }
  function lib() {
    var W = D.defaultView; if (W.XLSX) return Promise.resolve(W.XLSX);
    return new Promise(function (ok, no) { var e = D.createElement('script'); e.src = LIB; e.integrity = SRI; e.crossOrigin = 'anonymous'; e.onload = function () { W.XLSX ? ok(W.XLSX) : no('x'); }; e.onerror = function () { no('엑셀 읽는 도구를 받지 못했어요. 인터넷 연결을 확인해 주세요.'); }; D.head.appendChild(e); });
  }
  // 품번 칸은 품번 모양이 가장 많은 칸, 수량 칸은 제목으로 찾음: '부산본점' → 수량·재고. 우리 매장 칸이 비어 있으면 우리 것이 아니므로 뺌
  function parse(X, buf) {
    var wb = X.read(buf, { type: 'array' }), CODE = /^[A-Z]{2}\d{4}\/\w{3,8}$/;
    for (var s = 0; s < wb.SheetNames.length; s++) {
      var R = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[s]], { header: 1, raw: true, defval: '' }), cnt = {}, first = -1, o = {}, to = {}, n = 0;
      R.forEach(function (r, i) { r.forEach(function (v, j) { if (CODE.test(String(v).trim().toUpperCase())) { cnt[j] = (cnt[j] || 0) + 1; if (first < 0) first = i; } }); });
      var c = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0]; if (c === undefined) continue; c = +c;
      var q = -1, tc = -1, H = R.slice(0, first).reverse(), look = function (re) { for (var i = 0; i < H.length; i++) for (var j = 0; j < H[i].length; j++) if (j !== c && re.test(String(H[i][j]).replace(/\s+/g, ''))) return j; return -1; };
      q = look(/부산본점/); if (q < 0) q = look(/^(보낼|이동|반출)?수량$|^(실|현|우리)?재고(수량)?$|^qty$/i); tc = look(/^(받는매장|반입지)/);
      if (q < 0 && H.some(function (r) { return r.some(function (v) { return /롯데|신세계|현대\(|하남/.test(String(v)); }); })) throw '이 엑셀에서 롯데부산 칸을 찾지 못했어요. 품번과 수량 두 칸만 남겨서 다시 넣어 주세요.';
      R.slice(first).forEach(function (r) {
        var k = String(r[c]).trim().toUpperCase(), v = q < 0 ? -1 : num(r[q]); if (!CODE.test(k) || (q >= 0 && !(v > 0))) return;
        o[k] = v < 0 ? -1 : (o[k] || 0) + v; n++; if (tc >= 0) to[String(r[tc]).trim()] = 1;
      });
      if (n) { var t = Object.keys(to); return { i: o, to: t.length === 1 && OUT.some(function (x) { return x[0] === t[0]; }) ? t[0] : '' }; }
    }
    throw '엑셀에서 우리 매장이 보낼 품번을 찾지 못했어요. 품번(예: RL4644/205W577)과 수량이 있는 파일인지 확인해 주세요.';
  }
  async function read(f) {
    if (!f) return; if (busy) return note('재고 확인이 끝난 뒤에 넣어 주세요.');
    try { var p = parse(await lib(), new Uint8Array(await f.arrayBuffer())); S.x = { f: f.name, i: p.i }; S.m = {}; if (p.to) { S.to = p.to; $('[data-to]').value = p.to; } save(); left = false; grp = ''; unsure(); build(); draw(); $('[data-body]').scrollTop = 0; }
    catch (e) { note(typeof e === 'string' ? e : '엑셀을 읽지 못했어요. 파일이 잠겨 있거나 손상됐는지 확인해 주세요.'); $('[data-note]').style.color = '#c62828'; setTimeout(function () { $('[data-note]').style.color = '#777'; }, 8000); }
  }
  $('[data-open]').onclick = function () { $('[data-file]').click(); };
  $('[data-file]').onchange = function () { read(this.files[0]); this.value = ''; };
  $('[data-off]').onclick = function () { delete S.x; delete S.m; save(); left = false; grp = ''; unsure(); build(); draw(); };
  P.addEventListener('dragover', function (e) { e.preventDefault(); }); P.addEventListener('drop', function (e) { e.preventDefault(); read(e.dataTransfer.files[0]); });

  // 세원 도우미를 열고 빠른 조회 칸에 넣어 'R/T 반출등록'으로 이어지게 함 (product.js __rqGo와 같은 방식). 여러 줄이어야 반출등록으로 알아봄
  function send(t) {
    var run = window.sewonGo ? window.sewonGo('helper.js') : fetch(RAW + 'helper.js?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (c) { (0, eval)(c); });
    var n = 0, find = function (w) { var x = null; try { x = w.document.getElementById('__l_q'); } catch (e) {} for (var i = 0; !x && i < w.frames.length; i++) try { x = find(w.frames[i]); } catch (e) {} return x; };
    Promise.resolve(run).then(function () { var iv = setInterval(function () { var x = find(window.top); if (x) { clearInterval(iv); x.value = '받는매장\t품번\t수량\n' + t; x.ownerDocument.getElementById('__l_go').click(); } else if (++n > 60) { clearInterval(iv); alert('세원 도우미를 열지 못했어요. 목록은 복사해 뒀으니 도우미의 반출등록 칸에 붙여넣어 주세요.'); } }, 250); });
  }

  try { A = await stock(); if (!A.length) { if (!D.querySelector('iframe[data-sewon-prime]')) await wake(); A = await stock(); } } catch (e) { A = null; }
  if (!P.isConnected) return;
  if (!A || !A.length) { busy = false; $('[data-body]').innerHTML = '<div class="msg" style="color:#c62828">매장 재고를 불러오지 못했어요. 세원에 로그인돼 있는지 확인해 주세요.</div>'; return; }
  try { // 반출일을 내일 이후(월말의 1일자 등)로 등록한 것: 오늘 재고에는 아직 남아 있으므로 그만큼 뺌
    (await sent()).forEach(function (g) {
      if (g.day <= today) return; Object.keys(g.i).forEach(function (k) {
        var y = g.i[k], n = y.k; if (y.bb) return; A.forEach(function (x) { if (!n || x.code !== y.code || x.size !== y.size || !(x.real > 0)) return; var t = Math.min(n, x.real); n -= t; x.real -= t; FU.push({ code: y.code, size: y.size, k: t, day: g.day, to: g.to }); });
      });
    }); A = A.filter(function (x) { return x.real > 0; });
  } catch (e) {}
  if (!P.isConnected) return;
  var N = {}; try { N = JSON.parse(localStorage.getItem('sewon_names') || '{}') || {}; } catch (e) {}
  var off = {}; try { if (!window.sewonOfficial) (0, eval)(await (await fetch(RAW + 'siblings.js?t=' + Date.now(), { cache: 'no-store' })).text()); off = (await window.sewonOfficial()).byCode; } catch (e) {}
  try { hq = await inbound(); } catch (e) { hq = {}; }
  // 가격이 내려간 품번부터 판매구분 확인 (전 품번을 다 확인해야 빠지는 것이 없음)
  A.sort(function (a, b) { return (b.np < b.fp ? 1 : 0) - (a.np < a.fp ? 1 : 0); });
  var k = 0, dn = 0;
  await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(async function () {
    while (k < A.length && P.isConnected) {
      var x = A[k++], v = await kind(x); if (v === null) v = await kind(x); if (v === null) bad++;
      x.k = v; {
        x.ko = off[x.code] || ''; x.nm = (N.nm || {})[x.code] || (N.nb || {})[x.code.split('/')[0]] || '';
        [S.n, S.m || {}].forEach(function (m) { var s = m[id(x)], n; if (!s || s.r === x.real) return; n = Math.min(x.real, x.real < s.r ? s.n - (s.r - x.real) : s.n); if (n > 0) m[id(x)] = { n: n, r: x.real }; else delete m[id(x)]; }); // 표시한 뒤 재고가 줄었으면(반출등록·판매) 그만큼 표시도 줄임
      }
      if (++dn % 25 === 0 && dn < A.length) { build(); draw(); note('판매구분 확인 중… ' + dn + '/' + A.length); }
    }
  }));
  if (!P.isConnected) return;
  busy = false; if (!bad) { var live = {}; A.forEach(function (x) { live[id(x)] = 1; }); Object.keys(OF).forEach(function (i) { if (!live[i]) delete OF[i]; }); offs(); A.forEach(function (x) { if (!SALE[x.k]) delete S.n[id(x)]; }); [S.n, S.m || {}].forEach(function (m) { Object.keys(m).forEach(function (i) { if (!live[i]) delete m[i]; }); }); save(); } // 재고에서 없어진 품번의 표시는 지움
  build(); draw();
})();
