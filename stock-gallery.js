// 우리 매장 재고 한눈에 보기: 세원 매장재고(P04091FR) + 멀버리 공식몰 사진
(async function () {
  var ID = 'sewon_stock_gallery';
  var IMG = 'https://images.mulberry.com/i/mulberrygroup/';
  var SET = 'https://images.mulberry.com/s/mulberrygroup/';
  var C = '#6b3d8f';

  function frames(w, a) {
    a = a || [];
    try { a.push(w); } catch (e) {}
    try { for (var i = 0; i < w.frames.length; i++) frames(w.frames[i], a); } catch (e) {}
    return a;
  }
  var all = frames(window.top);
  var open = false;
  all.forEach(function (w) { try { var o = w.document.getElementById(ID); if (o) { o.remove(); open = true; } } catch (e) {} });
  if (open) return;

  // 띄울 화면: 세원 오른쪽 본문 프레임 (없으면 가장 큰 화면)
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

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var num = function (s) { return +String(s || '').replace(/[^\d-]/g, '') || 0; };
  var won = function (n) { return Number(n || 0).toLocaleString('ko-KR'); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var now = new Date();
  var today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  var imgId = function (code) { return 'G_' + String(code).trim().toUpperCase().replace('/', '_'); };

  var P = D.createElement('div');
  P.id = ID;
  P.style.cssText = 'position:fixed;inset:12px;z-index:2147483646;background:#faf8fc;border:2px solid ' + C + ';border-radius:10px;' +
    'box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222;display:flex;flex-direction:column;overflow:hidden';
  P.innerHTML =
    '<style>' +
    '#' + ID + ' button{font:12px "Malgun Gothic",sans-serif;cursor:pointer}' +
    '#' + ID + ' .chip{border:1px solid ' + C + ';background:#fff;color:' + C + ';border-radius:12px;padding:2px 9px;margin:2px}' +
    '#' + ID + ' .chip.on{background:' + C + ';color:#fff}' +
    '#' + ID + ' .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;padding:10px 12px}' +
    '#' + ID + ' .card{background:#fff;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.1);overflow:hidden;cursor:pointer;position:relative}' +
    '#' + ID + ' .card:hover{outline:2px solid ' + C + '}' +
    '#' + ID + ' .card img{display:block;width:100%;aspect-ratio:4/5;object-fit:contain;background:#f3f1f5}' +
    '#' + ID + ' .card .b{padding:6px 8px;line-height:1.45}' +
    '#' + ID + ' .card .c{font:12px Consolas,monospace;font-weight:bold;color:' + C + ';word-break:break-all}' +
    '#' + ID + ' .q{position:absolute;top:6px;right:6px;background:' + C + ';color:#fff;border-radius:10px;padding:1px 8px;font-weight:bold}' +
    '#' + ID + ' .dc{color:#c62828;font-weight:bold}' +
    '#' + ID + ' .mod{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center}' +
    '#' + ID + ' .mod>div{background:#fff;border-radius:10px;padding:14px;max-width:760px;width:92%;max-height:92%;overflow:auto}' +
    '#' + ID + ' .mod .big{width:100%;max-height:520px;object-fit:contain;background:#f3f1f5;border-radius:8px}' +
    '#' + ID + ' .mod .th img{width:54px;height:68px;object-fit:cover;margin:3px;border:2px solid transparent;border-radius:4px;cursor:pointer;background:#f3f1f5}' +
    '#' + ID + ' .mod .th img.on{border-color:' + C + '}' +
    '</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
    '<b style="font-size:15px">우리 매장 재고</b><span data-sum style="opacity:.9"></span>' +
    '<span style="flex:1"></span>' +
    '<input data-q placeholder="품번 검색" style="font:13px Consolas,monospace;padding:4px 8px;border:0;border-radius:6px;width:150px;text-transform:uppercase">' +
    '<select data-sort style="font:12px \'Malgun Gothic\';padding:3px;border-radius:6px;border:0">' +
    '<option value="code">품번순</option><option value="pd">가격 높은순</option><option value="pa">가격 낮은순</option>' +
    '<option value="qty">수량 많은순</option><option value="dc">할인율 높은순</option></select>' +
    '<label style="cursor:pointer"><input type="checkbox" data-dc> 세일만</label>' +
    '<button data-x style="border:0;background:none;color:#fff;font-size:18px">✕</button></div>' +
    '<div data-chips style="padding:6px 10px;border-bottom:1px solid #e5dced;background:#fff"></div>' +
    '<div data-body style="flex:1;overflow:auto"><div style="padding:30px;color:#888">세원에서 매장 재고 불러오는 중…</div></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); };
  $('[data-x]').onclick = function () { P.remove(); };

  // 1) 세원 매장재고 조회 (조회만, 아무것도 바꾸지 않음)
  var items;
  try {
    var body = new URLSearchParams({ h_act_yn: 'Y', txt_sizest: '', size_wi: '', txt_G1: '', txt_G2: '', txt_G3: '', txt_G4: '', txt_G5: '',
      txt_sdate: today, txt_sstyleno: '', txt_sstylename: '', sel_zone: '', chk_jaego: 'Y', txt_PG: '' });
    var res = await fetch('/mulberry/04_Stock/P04091FR.asp', { method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() });
    var html = new TextDecoder('euc-kr').decode(await res.arrayBuffer());
    var doc = new DOMParser().parseFromString(html, 'text/html');
    items = Array.prototype.map.call(doc.querySelectorAll('tr[onclick*="Pop_StyleDetail"]'), function (tr) {
      var c = Array.prototype.map.call(tr.children, function (td) { return td.textContent.replace(/\s+/g, ' ').trim(); });
      var fp = num(c[3]), np = num(c[4]);
      return { code: c[0].toUpperCase(), color: c[1], size: c[2], fp: fp, np: np, sys: num(c[5]), mi: num(c[6]), real: num(c[7]),
        off: fp && np && np < fp ? Math.round((1 - np / fp) * 100) : 0, kind: null, dc: 0 };
    }).filter(function (x) { return /^[A-Z]{2}\d{4}/.test(x.code); });
  } catch (e) {
    $('[data-body]').innerHTML = '<div style="padding:30px;color:#c62828">매장 재고를 불러오지 못했어요. 세원에 로그인돼 있는지 확인해 주세요.</div>';
    return;
  }
  if (!items.length) { $('[data-body]').innerHTML = '<div style="padding:30px;color:#888">재고가 조회되지 않았어요.</div>'; return; }

  // 2) 품번 앞 두 글자별 칩
  var pre = {};
  items.forEach(function (x) { var k = x.code.slice(0, 2); pre[k] = (pre[k] || 0) + x.real; });
  var keys = Object.keys(pre).sort(function (a, b) { return pre[b] - pre[a]; });
  var sel = {};
  $('[data-chips]').innerHTML = '<button class="chip on" data-k="">전체</button>' + keys.map(function (k) {
    return '<button class="chip" data-k="' + k + '">' + k + ' <span style="opacity:.7">' + pre[k] + '</span></button>';
  }).join('');
  $('[data-chips]').onclick = function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return;
    var k = b.getAttribute('data-k');
    if (!k) sel = {}; else if (sel[k]) delete sel[k]; else sel[k] = 1;
    P.querySelectorAll('[data-k]').forEach(function (x) {
      var kk = x.getAttribute('data-k');
      x.classList.toggle('on', kk ? !!sel[kk] : !Object.keys(sel).length);
    });
    draw();
  };

  function tag(x) {
    if (!x.off) return '';
    if (x.kind === null) return ' <span style="color:#aaa">' + x.off + '%↓</span>';
    if (x.kind === '정상') return ' <span style="color:#888" title="판매구분 정상 · 가격만 조정">가격조정</span>';
    return ' <span class="dc">' + esc(x.kind) + ' ' + x.off + '%</span>';
  }
  var shown = [];
  function draw() {
    var q = $('[data-q]').value.trim().toUpperCase().replace(/\s+/g, '');
    var onlyDc = $('[data-dc]').checked, srt = $('[data-sort]').value, ks = Object.keys(sel);
    shown = items.filter(function (x) {
      return (!ks.length || sel[x.code.slice(0, 2)]) && (!q || x.code.indexOf(q) >= 0) && (!onlyDc || x.dc > 0);
    });
    var cmp = {
      code: function (a, b) { return a.code < b.code ? -1 : a.code > b.code ? 1 : 0; },
      pd: function (a, b) { return b.np - a.np; }, pa: function (a, b) { return a.np - b.np; },
      qty: function (a, b) { return b.real - a.real; }, dc: function (a, b) { return b.dc - a.dc || b.np - a.np; }
    }[srt];
    shown.sort(cmp);
    var cnt = shown.reduce(function (s, x) { return s + x.real; }, 0);
    var amt = shown.reduce(function (s, x) { return s + x.real * x.np; }, 0);
    $('[data-sum]').textContent = shown.length + '개 품번 · ' + cnt + '개 · 현재가 합계 ' + won(amt) + '원 (' + today + ' 기준)';
    $('[data-body]').innerHTML = '<div class="grid">' + shown.map(function (x, i) {
      return '<div class="card" data-i="' + i + '"><span class="q">' + x.real + '</span>' +
        '<img loading="lazy" src="' + IMG + imgId(x.code) + '.webp?w=300" alt="">' +
        '<div class="b"><div class="c">' + esc(x.code) + '</div>' +
        '<div>' + won(x.np) + '원' + tag(x) + '</div>' +
        (x.size && x.size !== 'F' ? '<div style="color:#888">사이즈 ' + esc(x.size) + '</div>' : '') +
        (x.mi ? '<div style="color:#b26a00">미착 ' + x.mi + '</div>' : '') + '</div></div>';
    }).join('') + '</div>';
  }
  $('[data-q]').oninput = draw;
  $('[data-sort]').onchange = draw;
  $('[data-dc]').onchange = draw;

  // 3) 카드 클릭: 큰 사진 + 다른 각도
  $('[data-body]').onclick = async function (e) {
    var card = e.target.closest('[data-i]'); if (!card) return;
    var x = shown[+card.getAttribute('data-i')];
    var M = D.createElement('div'); M.className = 'mod';
    var g = 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent('Mulberry ' + x.code.split('/')[0]);
    M.innerHTML = '<div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
      '<b style="font:15px Consolas,monospace;color:' + C + '">' + esc(x.code) + '</b>' +
      '<button data-mx style="border:0;background:none;font-size:18px">✕</button></div>' +
      '<img class="big" src="' + IMG + imgId(x.code) + '.webp?w=800">' +
      '<div class="th" data-th></div>' +
      '<div style="margin-top:8px;line-height:1.7">최초판매가 ' + won(x.fp) + '원 · <b>현재판매가 ' + won(x.np) + '원</b>' +
      (x.off ? ' <span style="color:' + (x.dc ? '#c62828' : '#888') + '">(' + (x.kind || '확인 중') + ' · 최초가 대비 ' + x.off + '%↓)</span>' : '') + '<br>우리 매장 실재고 <b>' + x.real + '개</b> · 전산 ' + x.sys +
      (x.mi ? ' · 미착 ' + x.mi : '') + (x.size && x.size !== 'F' ? ' · 사이즈 ' + esc(x.size) : '') + '</div>' +
      '<button data-g style="margin-top:8px;padding:5px 12px;border:1px solid ' + C + ';background:#f5effa;border-radius:6px">🔍 구글 이미지</button></div>';
    P.appendChild(M);
    M.onclick = function (ev) {
      if (ev.target === M || ev.target.closest('[data-mx]')) { M.remove(); return; }
      if (ev.target.closest('[data-g]')) { host.open(g, 'ybp_img', 'width=900,height=750'); return; }
      var t = ev.target.closest('[data-big]');
      if (t) { M.querySelector('.big').src = t.getAttribute('data-big'); M.querySelectorAll('.th img').forEach(function (i) { i.classList.toggle('on', i === t); }); }
    };
    try {
      var r = await fetch(SET + imgId(x.code) + '_IS.json');
      if (!r.ok) { M.querySelector('[data-th]').innerHTML = '<div style="color:#888;margin-top:6px">공식몰 사진이 없는 제품이에요. 구글 이미지 버튼으로 찾아보세요.</div>'; return; }
      var L = (await r.json()).items.filter(function (t) { return t.type === 'img'; }).map(function (t) { return t.src; });
      if (L.length > 1) M.querySelector('[data-th]').innerHTML = L.map(function (s, k) {
        return '<img data-big="' + s + '.webp?w=800" src="' + s + '.webp?w=100"' + (k ? '' : ' class="on"') + '>';
      }).join('');
    } catch (err) {}
  };

  // 4) 판매구분 확인: 세원 판매등록이 쓰는 가격정보(판매구분)를 그대로 조회
  //    정상(0)인데 가격만 내려간 건 '가격조정', 가격인하·MFS 등은 세일로 표시
  var KIND = { '0': '정상', '1': '할인', '2': '가격인하', '3': '균일', '8': '수선', '9': '기획', '10': 'MFO', '11': 'SPECIALS', '12': 'MFS' };
  var sd = today.replace(/-/g, '');
  async function kindOf(x) {
    try {
      var r = await fetch('/mulberry/00_Common/lib/CommInfoPrcs.asp?mode=price&styleno=' + encodeURI(x.code) + '&color=' + encodeURI(x.color) +
        '&size=' + encodeURI(x.size) + '&sdate=' + sd + '&type=0', { credentials: 'include' });
      var t = new TextDecoder('euc-kr').decode(await r.arrayBuffer());
      var m = t.match(/g_slekind\s*=\s*"([^"]*)"/);
      return m ? m[1] : null;
    } catch (e) { return null; }
  }
  draw();
  var todo = items.filter(function (x) { return x.off > 0; }), k = 0, done = 0;
  var sum = $('[data-sum]');
  await Promise.all([0, 1, 2, 3, 4, 5].map(async function () {
    while (k < todo.length) {
      var x = todo[k++];
      var c = await kindOf(x);
      x.kind = c == null ? null : (KIND[c] || ('구분' + c));
      x.dc = x.kind && x.kind !== '정상' ? x.off : 0;
      done++;
      if (P.isConnected && done % 20 === 0) sum.textContent = '판매구분 확인 중… ' + done + '/' + todo.length;
    }
  }));
  if (P.isConnected) draw();
})();
