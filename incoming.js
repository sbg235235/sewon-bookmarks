// 입고 예정: 우리 매장에 들어올 상품을 사진으로 보기 (조회만, 아무것도 바꾸지 않음)
// 본사 = 입점/반품 현황(P02051FR)의 물류 입점 전표 → 전표별 품번(P02052FR). RT = 이동 내역(P03041FR)에서 우리 매장으로 '이동중'인 것
// 세원 전표에는 도착 여부가 없어서, 최근 3일 전표는 '도착했을 수 있음'으로 따로 묶음. 신상 = 전표 날짜 전에 우리 매장 수불(P04021FR)이 없던 품번
(async function () {
  var ID = 'sewon_incoming', C = '#6b3d8f', IMG = 'https://images.mulberry.com/i/mulberrygroup/G_', RAW = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/', BACK = 2, AHEAD = 60;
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
  var ymd = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }, today = ymd(0);
  var md = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10) + '(' + '일월화수목금토'.charAt(new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).getDay()) + ')'; };
  P.id = ID;
  P.style.cssText = 'position:fixed;inset:12px;z-index:2147483646;background:#faf8fc;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222;display:flex;flex-direction:column;overflow:hidden';
  P.innerHTML = '<style>' + I + ' button{cursor:pointer}' +
    I + ' .h{padding:12px 12px 0;font-weight:bold;font-size:14px;color:' + C + '}' + I + ' .h small{font-weight:normal;font-size:12px;color:#777;margin-left:6px}' +
    I + ' .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;padding:8px 12px}' +
    I + ' .card{background:#fff;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.1);overflow:hidden;position:relative;cursor:zoom-in}' + I + ' .card:hover{outline:2px solid ' + C + '}' +
    I + ' .card img{display:block;width:100%;aspect-ratio:4/5;object-fit:contain;background:#f3f1f5}' + I + ' .b{padding:6px 8px;line-height:1.45}' + I + ' .c{font:bold 12px Consolas,monospace;color:' + C + '}' +
    I + ' .nm{color:#555;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' + I + ' .q{position:absolute;top:6px;right:6px;background:' + C + ';color:#fff;border-radius:10px;padding:1px 8px;font-weight:bold}' +
    I + ' .t{position:absolute;top:6px;left:6px;color:#fff;border-radius:10px;padding:1px 8px;font:bold 11px/16px "Malgun Gothic",sans-serif}' +
    I + ' .big{position:absolute;inset:0;z-index:5;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;cursor:zoom-out}' + I + ' .big img{max-width:92%;max-height:92%;background:#fff;border-radius:8px}' +
    I + ' .msg{padding:40px 20px;text-align:center;color:#777;line-height:1.8}</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center;gap:10px"><b style="font-size:15px;white-space:nowrap">입고 예정</b><span data-sum style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span>' +
    '<button data-x style="border:0;background:none;color:#fff;font-size:18px">✕</button></div><div data-body style="flex:1;overflow:auto"><div class="msg">들어올 상품을 찾는 중…</div></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); };
  $('[data-x]').onclick = function () { P.remove(); };

  async function rowsOf(u, b) {
    var r = await fetch(u, b ? { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(b).toString() } : { credentials: 'include' });
    if (!r.ok) throw new Error(r.status);
    var d = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html');
    return Array.prototype.filter.call(d.querySelectorAll('tr'), function (t) { return !t.querySelector('tr'); }).map(function (t) {
      return { on: t.getAttribute('onclick') || '', c: Array.prototype.map.call(t.cells, function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); }) };
    });
  }
  async function each(list, fn) { var k = 0; await Promise.all([0, 1, 2, 3].map(async function () { while (k < list.length) await fn(list[k++]); })); } // 한 번에 4개씩만
  var N = {}; try { N = JSON.parse(localStorage.getItem('sewon_names') || '{}') || {}; } catch (e) {} // 영어 이름: 재고 창이 판매 내역에서 모아 둔 것
  var CODE = /^[A-Z]{2,3}\d{4}\/\w+$/i, L = [], bad = [];
  function add(o) { var y = L.filter(function (x) { return x.src === o.src && x.d === o.d && x.code === o.code && x.size === o.size && x.kind === o.kind; })[0]; if (y) { y.n += o.n; return; } o.en = (N.nm || {})[o.code] || (N.nb || {})[o.code.split('/')[0]] || ''; L.push(o); }

  async function hq() {
    var S = (await rowsOf('/mulberry/02_Order/P02051FR.asp', { h_act_yn: 'Y', MaxSize: '', txt_sdate: ymd(-BACK), txt_edate: ymd(AHEAD), Rdo_Gu: 'A', Rmove_Gu: 'Z', sel_warehouse: '' }))
      .filter(function (r) { return /Detail01/.test(r.on) && r.c[4] === '입점' && r.c[3] !== '재매입' && r.c[3] !== 'RT'; });
    await each(S, async function (s) {
      var a = (s.on.match(/'([^']*)'/g) || []).map(function (v) { return v.slice(1, -1); });
      (await rowsOf('/mulberry/02_Order/P02052FR.asp?' + new URLSearchParams({ Num1: a[0], Date2: a[1], GuH2: a[5], GuJ2: a[6], GuS2: a[7], MaxSize: 47, Susu1: a[8] }))).forEach(function (r) {
        var c = r.c, k = c.findIndex(function (v) { return CODE.test(v); }), z = c.length; if (k < 0 || z < k + 6) return;
        add({ src: 'hq', d: s.c[1], code: c[k].toUpperCase(), color: c[k + 1], size: '', kind: s.c[5], n: num(c[z - 4]), price: num(c[z - 3]) }); // 끝에서부터 금액 · 공급가 · 판매가 · 수량 합계
      });
    });
  }
  async function rt() {
    (await rowsOf('/mulberry/03_Move/P03041FR.asp', { h_act_yn: 'Y', txt_sdate: ymd(-14), txt_edate: ymd(7), Rdo_Gu2: 'Z', Rdo_Gu1: 'Z', txt_num: '' })).forEach(function (r) {
      var c = r.c; if (c.length < 14 || !CODE.test(c[1]) || c[13] !== '이동중' || !/부산/.test(c[8]) || /동부산/.test(c[8])) return;
      add({ src: 'rt', d: c[11].replace(/[.\/]/g, '-').slice(0, 10), code: c[1].toUpperCase(), color: '', size: c[3] === 'F' ? '' : c[3], kind: c[6], n: num(c[4]), price: 0, from: c[5].replace(/^M-/, '') });
    });
  }
  async function more(code) { // 현재가, 처음 들어오는 품번인지
    var X = L.filter(function (x) { return x.code === code; });
    try {
      var h = new TextDecoder('euc-kr').decode(await (await fetch('/mulberry/00_Common/Popup/Pop_Style_Reg.asp?txt_styleno=' + encodeURIComponent(code) + '&sdate=', { credentials: 'include' })).arrayBuffer());
      h.replace(/SetValue\(([^)]*)\)/g, function (_, v) {
        var c = (v.match(/'([^']*)'/g) || []).map(function (y) { return y.slice(1, -1).trim(); });
        if (c.length >= 7 && c[1].toUpperCase() === code) X.forEach(function (x) { x.price = x.price || num(c[6]); });
      });
    } catch (e) {}
    try {
      var R = await rowsOf('/mulberry/04_Stock/P04021FR.asp', { h_act_yn: 'Y', h_colornm: '', txt_sizest: '', txt_styleno: code, txt_color: '', txt_size: '', txt_sdate: '2010-01-01', txt_edate: today, txt_stylename: '', txt_fprice: '', txt_nprice: '', sel_zone: '', Rdo_Gu: 'A' });
      if (!R.some(function (r) { return /이\s*월/.test(r.c[0] || ''); })) return; // 이월 줄이 없으면 조회가 안 된 것
      X.forEach(function (x) { x.isNew = !R.some(function (r) { return /^\d{4}-\d\d-\d\d/.test(r.c[0] || '') && r.c[0].slice(0, 10) < x.d; }); });
    } catch (e) {}
  }

  var sum = function (V) { return V.reduce(function (n, x) { return n + x.n; }, 0); };
  function card(x) {
    return '<div class="card" data-code="' + esc(x.code) + '">' + (x.isNew ? '<span class="t" style="background:#1a7f37">신상</span>' : '') + '<span class="q">' + x.n + '개</span>' +
      '<img loading="lazy" src="' + IMG + esc(x.code.replace('/', '_')) + '.webp?w=300" alt=""><div class="b"><div class="c">' + esc(x.code) + '</div>' +
      (x.en ? '<div class="nm" title="' + esc(x.en) + '">' + esc(x.en) + '</div>' : '') + (x.ko ? '<div class="nm" title="' + esc(x.ko) + '">' + esc(x.ko) + '</div>' : '') +
      (x.color ? '<div class="nm" title="' + esc(x.color) + '" style="font-size:11px">' + esc(x.color) + '</div>' : '') + (x.size ? '<div class="nm">사이즈 ' + esc(x.size) + '</div>' : '') +
      '<div style="font-weight:bold">' + (x.price ? x.price.toLocaleString('ko-KR') + '원' : '') + (x.kind && x.kind !== '정상' ? ' <span style="color:#c62828;font-size:11px">' + esc(x.kind) + '</span>' : '') + '</div>' +
      (x.from ? '<div class="nm" style="font-size:11px" title="' + esc(x.from) + '">' + esc(x.from) + '에서</div>' : '') + '</div></div>';
  }
  function sect(t, s, V) { return V.length ? '<div class="h">' + t + ' · ' + sum(V) + '개<small>' + s + '</small></div><div class="grid">' + V.map(card).join('') + '</div>' : ''; }
  function draw() {
    if (!P.isConnected) return;
    var H = L.filter(function (x) { return x.src === 'hq'; }), F = H.filter(function (x) { return x.d > today; }), N = H.filter(function (x) { return x.d <= today; }), R = L.filter(function (x) { return x.src === 'rt'; });
    var days = function (V, up) { return V.map(function (x) { return x.d; }).filter(function (d, i, a) { return a.indexOf(d) === i; }).sort(function (a, b) { return (a < b ? -1 : 1) * (up ? 1 : -1); }); }, on = function (V, d) { return V.filter(function (x) { return x.d === d; }).sort(function (a, b) { return a.code < b.code ? -1 : 1; }); };
    var b = $('[data-body]'), t = b.scrollTop;
    $('[data-sum]').textContent = L.length ? ['예정 ' + sum(F) + '개', '최근 본사 출고 ' + sum(N) + '개', 'RT 오는 중 ' + sum(R) + '개'].join(' · ') : '';
    b.innerHTML = (bad.length ? '<div style="padding:8px 12px 0;color:#c62828">' + bad.join(', ') + ' 내역을 불러오지 못했어요. 창을 다시 열어 주세요.</div>' : '') +
      (days(F, 1).map(function (d) { return sect(md(d) + ' 입고 예정', '본사', on(F, d)); }).join('') + sect('RT 오는 중', '다른 매장에서 이동중', R) +
      days(N).map(function (d) { return sect(md(d) + ' 본사 출고', '이미 도착했을 수 있어요', on(N, d)); }).join('') || (bad.length ? '' : '<div class="msg">지금 들어올 상품이 없어요.<br>세원이 로그아웃됐다면 다시 로그인한 뒤 열어 주세요.</div>'));
    b.scrollTop = t;
  }
  $('[data-body]').onclick = function (e) {
    var c = e.target.closest('[data-code]'); if (!c) return;
    var o = D.createElement('div'); o.className = 'big'; o.innerHTML = '<img src="' + IMG + esc(c.dataset.code.replace('/', '_')) + '.webp?w=1000" alt="">'; o.onclick = function () { o.remove(); }; P.appendChild(o);
  };

  await Promise.all([hq().catch(function () { bad.push('본사'); }), rt().catch(function () { bad.push('RT'); })]);
  draw(); if (!L.length) return;
  await Promise.all([
    each(L.map(function (x) { return x.code; }).filter(function (c, i, a) { return a.indexOf(c) === i; }), more),
    (async function () {
      try {
        if (!window.sewonOfficial) (0, eval)(await (await fetch(RAW + 'siblings.js?t=' + Date.now(), { cache: 'no-store' })).text());
        var o = await window.sewonOfficial(), B = {}; Object.keys(o.byCode).forEach(function (c) { B[c.split('/')[0]] = o.byCode[c]; });
        L.forEach(function (x) { x.ko = o.byCode[x.code] || B[x.code.split('/')[0]] || ''; }); // 없는 컬러는 같은 모델의 이름
      } catch (e) {}
    })()
  ]);
  draw();
})();
