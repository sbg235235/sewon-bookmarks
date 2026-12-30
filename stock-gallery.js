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
    '#' + ID + ' .pr{color:#e65100;font-weight:bold}' +
    '#' + ID + ' .nm{color:#555;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#' + ID + ' .mod{position:absolute;inset:0;z-index:5;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center}' +
    '#' + ID + ' .mod>div{background:#fff;border-radius:10px;padding:12px 14px;max-width:1290px;width:97%;max-height:97%;box-sizing:border-box;overflow:auto}' +
    '#' + ID + ' .cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:5px;margin-top:6px}' +
    '#' + ID + ' .cg>div{display:flex;gap:7px;align-items:center;min-width:0;background:#faf8fc;border:1px solid #e0d6ea;border-radius:6px;padding:3px 6px 3px 3px;cursor:pointer;font-size:11px;line-height:1.35;color:#555}' +
    '#' + ID + ' .cg>div:hover{border-color:' + C + '}#' + ID + ' .cg img{flex:none;width:36px;height:44px;object-fit:contain;background:#f3f1f5;border-radius:4px}' +
    '#' + ID + ' .cg span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '@media(min-width:900px){#' + ID + ' [data-colors]{max-height:calc(100vh - 110px);overflow:auto}}' +
    '#' + ID + ' .mod .big{width:100%;max-height:320px;object-fit:contain;background:#f3f1f5;border-radius:8px}' +
    '#' + ID + ' .mod .th img{width:44px;height:56px;object-fit:cover;margin:3px;border:2px solid transparent;border-radius:4px;cursor:pointer;background:#f3f1f5}' +
    '#' + ID + ' .mod .th img.on{border-color:' + C + '}' +
    '</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
    '<b style="font-size:15px">우리 매장 재고</b><span data-sum style="opacity:.9"></span>' +
    '<span style="flex:1"></span>' +
    '<datalist id="' + ID + '_rec"></datalist><input data-q list="' + ID + '_rec" autocomplete="off" placeholder="품번·제품명 검색" style="font:13px Consolas,monospace;padding:4px 8px;border:0;border-radius:6px;width:150px;text-transform:uppercase">' +
    '<select data-sort style="font:12px \'Malgun Gothic\';padding:3px;border-radius:6px;border:0">' +
    '<option value="code">품번순</option><option value="pd">가격 높은순</option><option value="pa">가격 낮은순</option>' +
    '<option value="qty">수량 많은순</option><option value="dc">할인율 높은순</option></select>' +
    '<select data-f style="font:12px \'Malgun Gothic\';padding:3px;border-radius:6px;border:0"><option value="">전체</option><option value="sale">세일 (가격인하·MFS 등)</option><option value="promo">기간행사</option><option value="norm">정상가</option><option value="new">신상만 (30일)</option><option value="hq">최근 입고 (7일)</option></select>' +
    '<button data-xl title="지금 보이는 목록(검색·필터 그대로)을 엑셀 파일로 받기" style="border:0;background:#fff;color:' + C + ';border-radius:6px;padding:4px 10px;font-weight:bold">⬇ 엑셀</button>' +
    '<button data-x style="border:0;background:none;color:#fff;font-size:18px">✕</button></div>' +
    '<div data-chips style="padding:6px 10px;border-bottom:1px solid #e5dced;background:#fff"></div>' +
    '<div data-body style="flex:1;overflow:auto"><div style="padding:30px;color:#888">세원에서 매장 재고 불러오는 중…</div></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); };
  $('[data-x]').onclick = function () { P.remove(); };

  // 1) 세원 매장재고 조회 (조회만, 아무것도 바꾸지 않음)
  var items, diag = '';
  async function loadStock() {
    var body = new URLSearchParams({ h_act_yn: 'Y', txt_sizest: '', size_wi: '', txt_G1: '', txt_G2: '', txt_G3: '', txt_G4: '', txt_G5: '',
      txt_sdate: today, txt_sstyleno: '', txt_sstylename: '', sel_zone: '', chk_jaego: 'Y', txt_PG: '' });
    var res = await fetch('/mulberry/04_Stock/P04091FR.asp', { method: 'POST', credentials: 'include',
      referrer: location.origin + '/mulberry/04_Stock/ZZ_Main_Frame.asp?menu=02',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() });
    var html = new TextDecoder('euc-kr').decode(await res.arrayBuffer());
    var doc = new DOMParser().parseFromString(html, 'text/html');
    diag = (doc.body ? doc.body.textContent : html).replace(/\s+/g, ' ').trim().slice(0, 150);
    return Array.prototype.map.call(doc.querySelectorAll('tr[onclick*="Pop_StyleDetail"]'), function (tr) {
      var c = Array.prototype.map.call(tr.children, function (td) { return td.textContent.replace(/\s+/g, ' ').trim(); });
      var fp = num(c[3]), np = num(c[4]);
      return { code: c[0].toUpperCase(), color: c[1], size: c[2], fp: fp, np: np, sys: num(c[5]), mi: num(c[6]), real: num(c[7]),
        off: fp && np && np < fp ? Math.round((1 - np / fp) * 100) : 0, kind: null, dc: 0, promo: null, name: '' };
    }).filter(function (x) { return /^[A-Z]{2}\d{4}/.test(x.code); });
  }
  // 폰처럼 세원 재고 화면을 한 번도 안 연 상태면 세션 정보가 없어 빈 결과가 옴 → 숨은 창에 세원 화면을 열어 준비한 뒤 다시 조회
  function openHidden(url) {
    return new Promise(function (res) {
      var fr = D.createElement('iframe');
      fr.style.cssText = 'position:fixed;left:-10000px;top:0;width:1000px;height:700px;border:0';
      fr.src = url;
      var done = function () { setTimeout(function () { res(fr); }, 1500); };
      fr.onload = done; setTimeout(done, 12000);
      fr.setAttribute('data-sewon-prime', '1');
      D.body.appendChild(fr); // 창을 지우면 세원이 로그아웃 처리할 수 있어서 패널을 닫아도 남겨 둠
    });
  }
  try {
    items = await loadStock();
    if (!items.length) {
      $('[data-body]').innerHTML = '<div style="padding:30px;color:#888">세원 재고 화면 준비 중… 다시 조회할게요</div>';
      if (!D.querySelector('iframe[data-sewon-prime]')) {
        await openHidden('/mulberry/ZZ_FRAME/Frame.asp');
        await openHidden('/mulberry/04_Stock/ZZ_Main_Frame.asp?menu=02');
      }
      items = await loadStock();
    }
  } catch (e) {
    $('[data-body]').innerHTML = '<div style="padding:30px;color:#c62828">매장 재고를 불러오지 못했어요. 세원에 로그인돼 있는지 확인해 주세요.</div>';
    return;
  }
  if (!items.length) { $('[data-body]').innerHTML = '<div style="padding:30px;color:#888">재고가 조회되지 않았어요.<br><span style="font-size:12px;color:#aaa">세원 응답: ' + esc(diag || '없음') + '</span></div>'; return; }

  // 공식 사진을 이 PC에 저장해 두고, 없어진 것은 저장본으로 보여 줌
  (async function () { try { if (!window.sewonPhoto) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/photo-keep.js?t=' + Date.now(), { cache: 'no-store' })).text()); if (P.isConnected) window.sewonPhoto.watch(P); window.sewonPhoto.keep(items.map(function (x) { return x.code; })); } catch (e) {} })();

  // 2) 품번 앞 두 글자별 칩
  var pre = {};
  items.forEach(function (x) { var k = x.code.slice(0, 2); pre[k] = (pre[k] || 0) + x.real; });
  var keys = Object.keys(pre).sort(function (a, b) { return pre[b] - pre[a]; });
  var sel = {};
  $('[data-chips]').innerHTML = '<button class="chip on" data-k="">전체</button>' + keys.map(function (k) {
    return '<button class="chip" data-k="' + k + '">' + k + ' <span style="opacity:.7">' + pre[k] + '</span></button>';
  }).join('') + '<span data-sewon-photo-bk style="margin-left:auto;align-self:center;color:#777;font-size:12px;white-space:nowrap"></span>';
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
    if (x.promo) return '<div class="pr">기간행사 ' + x.promo.dc + '% → ' + won(x.promo.price) + '원</div>';
    if (!x.off) return '';
    if (x.kind === null) return ' <span style="color:#aaa">' + x.off + '%↓</span>';
    if (x.kind === '정상') return '';
    return ' <span class="dc">' + esc(x.kind) + ' ' + x.off + '%</span>';
  }
  var shown = [];
  // 한글 검색: 한글 모델명·소재·색상을 영어 제품명 단어로 바꿔서 찾음 (모르는 단어는 알려 주면 추가)
  var KO = {
    '베이스워터': 'BAYSWATER', '알렉사': 'ALEXA', '오버사이즈': 'OVERSIZED', '오버사이즈드': 'OVERSIZED', '릴리': 'LILY', '록산느': 'ROXANNE', '록산': 'ROXANNE',
    '달리': 'DARLEY', '아이리스': 'IRIS', '앰벌리': 'AMBERLEY', '엠벌리': 'AMBERLEY', '핌리코': 'PIMLICO', '이즐링턴': 'ISLINGTON', '트리': 'TREE',
    '토트': 'TOTE', '헤리티지': 'HERITAGE', '브리프케이스': 'BRIEFCASE', '보스턴': 'BOSTON', '클로벨리': 'CLOVELLY', '칠턴': 'CHILTERN', '칠튼': 'CHILTERN',
    '백팩': 'BACKPACK', '리포터': 'REPORTER', '어반': 'URBAN', '벨티드': 'BELTED', '미니': 'MINI', '스몰': 'SMALL', '미디엄': 'MEDIUM', '라지': 'LARGE',
    '버킷': 'BUCKET', '크로셰': 'CROCHET', '크로쉐': 'CROCHET', '지퍼': 'ZIP', '지갑': 'WALLET', '카드': 'CARD', '스카프': 'SCARF', '숄더': 'SHOULDER',
    '크로스바디': 'CROSSBODY', '메신저': 'MESSENGER', '클러치': 'CLUTCH', '파우치': 'POUCH', '키링': 'KEY', '벨트': 'BELT', '바렐': 'BARREL', '배럴': 'BARREL',
    '앤서니': 'ANTONY', '안토니': 'ANTONY', '딜라일라': 'DELILAH', '세라': 'SERA', '레거시': 'LEGACY', '헤비': 'HEAVY', '그레인': 'GRAIN', '스카치그레인': 'SCOTCHGRAIN',
    '하이샤인': 'HIGHSHINE', '글로시': 'GLOSSY', '고트': 'GOAT', '크링클': 'CRINKLED', '페이턴트': 'PATENT', '스웨이드': 'SUEDE', '나일론': 'NYLON', '체크': 'CHECK',
    '블랙': 'BLACK', '오크': 'OAK', '초크': 'CHALK', '차콜': 'CHARCOAL', '체스트넛': 'CHESTNUT', '탄': 'TAN', '옥스블러드': 'OXBLOOD', '그린': 'GREEN', '핑크': 'PINK',
    '앰버': 'AMBER', '네이비': 'NAVY', '그레이': 'GREY', '화이트': 'WHITE', '크림': 'CREAM', '베이지': 'BEIGE', '블루': 'BLUE', '레드': 'RED', '버건디': 'BURGUNDY'
  };
  var KO_KEYS = Object.keys(KO).sort(function (a, b) { return b.length - a.length; });
  // 검색어 → 찾을 영어 단어 목록 (한글이 없으면 그대로 한 덩어리)
  function koTerms(raw) {
    var s = String(raw || '').trim();
    if (!/[가-힣]/.test(s)) { var t = s.toUpperCase().replace(/\s+/g, ''); return t ? [t] : []; }
    var out = [];
    s.split(/\s+/).forEach(function (w) {
      while (w) {
        var hit = KO_KEYS.filter(function (k) { return w.indexOf(k) === 0; })[0];
        if (hit) { out.push(KO[hit]); w = w.slice(hit.length); }
        else if (/^[A-Za-z0-9\/]+/.test(w)) { var m = w.match(/^[A-Za-z0-9\/]+/)[0]; out.push(m.toUpperCase()); w = w.slice(m.length); }
        else {
          // 앞부분만 친 경우 (예: 알렉 → 알렉사, 베이스 → 베이스워터)
          var pre = w.length >= 2 && KO_KEYS.filter(function (k) { return k.indexOf(w) === 0; })[0];
          out.push(pre ? KO[pre] : '?' + w); break;
        }
      }
    });
    return out;
  }
  // 품번을 대충 쳐도 찾기: 7941/275110, 7941275110, HH7941275G110 → HH7941/275G110
  function numMatch(cd, t) {
    var u = t.replace(/[\/\-.]/g, '');
    if (u.length >= 5 && /\d/.test(u) && cd.replace('/', '').indexOf(u) >= 0) return true;
    var m = t.match(/^([A-Z]{0,2})([\d\/\-.]+)$/); if (!m || cd.indexOf(m[1]) !== 0) return false;
    var c = cd.split('/'), dg = function (v) { return (v || '').replace(/\D/g, ''); }, q = m[2].split(/[\/\-.]/);
    if (q.length > 1) return !!q[1] && dg(c[0]).slice(-q[0].length || 9) === q[0] && dg(c[1]).indexOf(q[1]) === 0;
    return q[0].length >= 5 && dg(cd).indexOf(q[0]) >= 0;
  }
  function koMatch(x, terms) {
    if (!terms.length) return true;
    var nm = ((x.name || '') + (x.color || '')).toUpperCase().replace(/\s+/g, ''), cd = x.code;
    return terms.every(function (t) { return t.charAt(0) !== '?' && (nm.indexOf(t) >= 0 || cd.indexOf(t) >= 0 || numMatch(cd, t)); });
  }
  // 공식몰 한글 제품명 붙이기 (siblings.js의 official-names.tsv)
  async function loadOfficial() {
    try {
      if (!window.sewonOfficial) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/siblings.js?t=' + Date.now(), { cache: 'no-store' })).text());
      var off = await window.sewonOfficial();
      items.forEach(function (x) { x.ko = off.byCode[x.code] || ''; });
    } catch (e) {}
  }
  // 신상·입고 표시 (newin.js)
  var nin = {}, ninSt = '신상·입고 확인 중…';
  async function loadNew() {
    try {
      if (!window.sewonNewIn) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/newin.js?t=' + Date.now(), { cache: 'no-store' })).text());
      nin = await window.sewonNewIn(); ninSt = '';
    } catch (e) { ninSt = '신상·입고 내역을 불러오지 못했어요. 창을 다시 열어 주세요.'; }
  }
  // 위쪽 '전 매장 재고' 탭 (메뉴에서 열었을 때만 있음)
  function tabAll() { return Array.prototype.filter.call(D.querySelectorAll('[data-tab]'), function (b) { return b.textContent.trim() === '전 매장 재고'; })[0]; }
  function draw() {
    var rawq = $('[data-q]').value, terms = koTerms(rawq);
    var fl = $('[data-f]').value, srt = $('[data-sort]').value, ks = Object.keys(sel);
    var ok = {
      '': function () { return true; },
      sale: function (x) { return x.dc > 0; },
      promo: function (x) { return !!x.promo; },
      norm: function (x) { return !x.dc && !x.promo; },
      new: function (x) { return (nin[x.code] || {}).t === 'new'; },
      hq: function (x) { return !!(nin[x.code] || {}).hq; } // 신상도 포함
    }[fl];
    shown = items.filter(function (x) {
      return (!ks.length || sel[x.code.slice(0, 2)]) && (koMatch(x, terms) || (window.sewonKoHit && window.sewonKoHit(x.ko, rawq, x.code))) && ok(x);
    });
    var cmp = {
      code: function (a, b) { return a.code < b.code ? -1 : a.code > b.code ? 1 : 0; },
      pd: function (a, b) { return b.np - a.np; }, pa: function (a, b) { return a.np - b.np; },
      qty: function (a, b) { return b.real - a.real; }, dc: function (a, b) { return Math.max(b.dc, b.promo ? b.promo.dc : 0) - Math.max(a.dc, a.promo ? a.promo.dc : 0) || b.np - a.np; }
    }[srt];
    if (/^(new|hq)$/.test(fl) && srt === 'code') cmp = function (a, b) { var k = fl === 'new' ? 'd' : fl, p = nin[a.code][k], q = nin[b.code][k]; return p < q ? 1 : p > q ? -1 : a.code < b.code ? -1 : 1; }; // 최근 들어온 것부터
    shown.sort(cmp);
    var cnt = shown.reduce(function (s, x) { return s + x.real; }, 0);
    var amt = shown.reduce(function (s, x) { return s + x.real * x.np; }, 0);
    $('[data-sum]').textContent = shown.length + '개 품번 · ' + cnt + '개 · 현재가 합계 ' + won(amt) + '원 (' + today + ' 기준)';
    $('[data-body]').innerHTML = '<div class="grid">' + shown.map(function (x, i) {
      return '<div class="card" data-i="' + i + '"><span class="q">' + x.real + '</span>' +
        (nin[x.code] ? '<span style="position:absolute;top:6px;left:6px">' + window.sewonNewTag(nin[x.code]) + '</span>' : '') +
        '<img loading="lazy" src="' + IMG + imgId(x.code) + '.webp?w=300" alt="">' +
        '<div class="b"><div class="c">' + esc(x.code) + '</div>' +
        (x.ko ? '<div class="nm" style="color:#222" title="' + esc(x.ko) + '">' + esc(x.ko) + '</div>' : '') +
        (x.name && x.name !== x.ko ? '<div class="nm" style="font-size:11px" title="' + esc(x.name) + '">' + esc(x.name) + '</div>' : '') +
        '<div>' + won(x.np) + '원' + tag(x) + '</div>' +
        (x.size && x.size !== 'F' ? '<div style="color:#888">사이즈 ' + esc(x.size) + '</div>' : '') +
        (x.mi ? '<div style="color:#b26a00">미착 ' + x.mi + '</div>' : '') + '</div></div>';
    }).join('') + '</div>' + (!shown.length && /^(new|hq)$/.test(fl) ? '<div style="padding:30px;color:#888">' + (ninSt || '해당하는 재고가 없어요.') + '</div>' : !shown.length && items.length ? // 빈 화면이면 고장으로 보이니 이유와 다음 할 일을 알려 줌
      '<div style="padding:40px 16px;text-align:center;color:#555;font-size:14px;line-height:1.7">' + (!terms.length ? '조건에 맞는 재고가 없어요.' :
        '우리 매장 재고 중에는 <b>' + esc(rawq.trim().toUpperCase()) + '</b>' + (fl || ks.length ? ' 중 고른 조건에 맞는 것이' : '이(가)') + ' 없어요.' +
        (tabAll() ? '<br><button data-all style="margin-top:10px;height:38px;padding:0 18px;border:0;border-radius:8px;background:' + C + ';color:#fff;font:bold 14px \'Malgun Gothic\',sans-serif;white-space:nowrap;cursor:pointer">전 매장 재고에서 찾기</button>' : '')) + '</div>' : '');
    var ab = $('[data-all]'); if (ab) ab.onclick = function () { window.__sewonAllQ = rawq.trim(); tabAll().click(); };
  }
  $('[data-q]').oninput = draw;
  // 검색칸을 누르면 최근 본 품번 5개 (menu.js의 sewonRecent)
  function recent(add) { var l = window.sewonRecent ? window.sewonRecent(add) : []; $('datalist').innerHTML = l.map(function (c) { return '<option value="' + esc(c) + '">'; }).join(''); }
  recent();
  $('[data-sort]').onchange = draw;
  $('[data-f]').onchange = draw;

  // 7) 엑셀(.xlsx) 내보내기: 지금 화면에 보이는 목록(검색·필터·정렬 그대로)을 파일로 받음
  function xlsxBlob(sheetName, head, rows, widths, total) {
    var enc = new TextEncoder();
    var x = function (s) { return String(s == null ? '' : s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var col = function (i) { return String.fromCharCode(65 + i); };
    var cell = function (v, r, i, st) {
      var ref = col(i) + r;
      if (v && typeof v === 'object') return '<c r="' + ref + '" s="' + v.s + '"><v>' + v.v + '</v></c>';
      if (typeof v === 'number') return '<c r="' + ref + '" s="' + (st || 2) + '"><v>' + v + '</v></c>';
      if (v === '' || v == null) return '';
      return '<c r="' + ref + '" t="inlineStr"' + (st ? ' s="' + st + '"' : '') + '><is><t xml:space="preserve">' + x(v) + '</t></is></c>';
    };
    var last = col(head.length - 1), n = rows.length + 1;
    var sd = '<row r="1">' + head.map(function (h, i) { return cell(h, 1, i, 1); }).join('') + '</row>' +
      rows.map(function (r, k) { return '<row r="' + (k + 2) + '">' + r.map(function (v, i) { return cell(v, k + 2, i); }).join('') + '</row>'; }).join('') +
      (total ? '<row r="' + (n + 1) + '">' + total.map(function (v, i) { return cell(v, n + 1, i, typeof v === 'number' ? 5 : 4); }).join('') + '</row>' : '');
    var files = {
      '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
      '_rels/.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      'xl/workbook.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + x(sheetName) + '" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">\'' + x(sheetName) + '\'!$A$1:$' + last + '$' + n + '</definedName></definedNames></workbook>',
      'xl/_rels/workbook.xml.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
      'xl/styles.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<fonts count="3"><font><sz val="10"/><name val="맑은 고딕"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="맑은 고딕"/></font><font><b/><sz val="10"/><name val="맑은 고딕"/></font></fonts>' +
        '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF6B3D8F"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEFE7F6"/></patternFill></fill></fills>' +
        '<borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>' +
        '<cellXfs count="6"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="3" applyNumberFormat="1"/><xf xfId="0" numFmtId="9" applyNumberFormat="1"/><xf xfId="0" fontId="2" fillId="3" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="3" fontId="2" fillId="3" applyNumberFormat="1" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
      'xl/worksheets/sheet1.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
        '<cols>' + widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>' +
        '<sheetData>' + sd + '</sheetData><autoFilter ref="A1:' + last + n + '"/></worksheet>'
    };
    var T = []; for (var q = 0; q < 256; q++) { var c = q; for (var j = 0; j < 8; j++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[q] = c >>> 0; }
    var crc = function (b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    var parts = [], cen = [], off = 0, cnt = 0;
    Object.keys(files).forEach(function (name) {
      var nm = enc.encode(name), d = enc.encode(files[name]), cr = crc(d), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true);
      h.setUint32(14, cr, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(14, 0x21, true);
      c.setUint32(16, cr, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      parts.push(new Uint8Array(h.buffer), nm, d); cen.push(new Uint8Array(c.buffer), nm);
      off += 30 + nm.length + d.length; cnt++;
    });
    var cs = cen.reduce(function (s, a) { return s + a.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, cnt, true); e.setUint16(10, cnt, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(cen, [new Uint8Array(e.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  var wantXl = false;
  function exportXl() {
    wantXl = false;
    var btn = $('[data-xl]');
    var head = ['품번', '한글 제품명', '제품명', '컬러', '사이즈', '최초판매가', '현재판매가', '할인율', '판매구분', '기간행사', '실재고', '전산재고', '미착', '재고금액(현재가)'];
    var rows = shown.map(function (x) {
      return [x.code, x.ko || '', x.name || '', x.color || '', x.size && x.size !== 'F' ? x.size : '', x.fp, x.np,
        x.off ? { v: x.off / 100, s: 3 } : '', x.kind || '', x.promo ? x.promo.dc + '% → ' + won(x.promo.price) + '원' : '',
        x.real, x.sys, x.mi || '', x.real * x.np];
    });
    var tq = shown.reduce(function (s, x) { return s + x.real; }, 0), ta = shown.reduce(function (s, x) { return s + x.real * x.np; }, 0);
    var total = ['합계 ' + shown.length + '개 품번', '', '', '', '', '', '', '', '', '', tq, '', '', ta];
    var blob = xlsxBlob('우리매장재고', head, rows, [18, 24, 34, 14, 7, 11, 11, 7, 9, 18, 7, 8, 6, 15], total);
    var a = D.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '우리매장재고_' + today + '.xlsx';
    D.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    btn.textContent = '⬇ 받았어요 ✓';
    setTimeout(function () { btn.textContent = '⬇ 엑셀'; }, 2000);
  }
  $('[data-xl]').onclick = function () {
    if (busy !== false) { wantXl = true; this.textContent = '판매구분 확인 끝나면 받아요…'; return; }
    exportXl();
  };

  // 3) 카드 클릭: 큰 사진 + 다른 각도
  $('[data-body]').onclick = function (e) {
    var card = e.target.closest('[data-i]'); if (!card) return;
    recent(shown[+card.getAttribute('data-i')].code);
    openDetail(shown[+card.getAttribute('data-i')]);
  };
  async function openDetail(x) {
    P.querySelectorAll('.mod').forEach(function (m) { m.remove(); });
    var M = D.createElement('div'); M.className = 'mod';
    var g = 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent('Mulberry ' + x.code.split('/')[0]);
    // 착용 사진: 품번 대신 제품 이름으로 (소재 이름은 빼야 사람이 든 사진이 많이 나옴)
    var wear = 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(/[가-힣]/.test(x.ko || '') ? '멀버리 ' + x.ko + ' 착용샷' :
      'Mulberry ' + String(x.name || x.code.split('/')[0]).replace(/\b(heavy|small classic|classic|micro classic|natural|high shine|shiny|soft|silky)\s+(grain|calf|leather)\b|\b(grain|calf|leather)\b/gi, '').replace(/\s+/g, ' ').trim() + ' outfit');
    M.innerHTML = '<div><div style="display:flex;gap:10px;align-items:center;margin-bottom:6px">' +
      '<b style="font:15px Consolas,monospace;color:' + C + '">' + esc(x.code) + '</b>' + ' <span style="color:#555;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc([x.name, x.ko].filter(function (v, i, a) { return v && a.indexOf(v) === i; }).join(' · ')) + '</span>' +
      '<button data-mx style="border:0;background:none;font-size:18px">✕</button></div>' +
      '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">' +
      '<div style="flex:0 0 250px;max-width:100%"><img class="big" src="' + IMG + imgId(x.code) + '.webp?w=800">' +
      '<div class="th" data-th></div></div>' +
      '<div style="flex:1 1 380px;min-width:320px"><div style="line-height:1.6">최초판매가 ' + won(x.fp) + '원 · <b>현재판매가 ' + won(x.np) + '원</b>' +
      (x.dc ? ' <span class="dc">(' + esc(x.kind) + ' ' + x.dc + '%)</span>' : '') + (x.promo ? '<br><span class="pr">기간행사 ' + x.promo.dc + '% 적용 중 → ' + won(x.promo.price) + '원</span>' : '') +
      '<br>우리 매장 실재고 <b>' + x.real + '개</b> · 전산 ' + x.sys +
      (x.mi ? ' · 미착 ' + x.mi : '') + (x.size && x.size !== 'F' ? ' · 사이즈 ' + esc(x.size) : '') + '</div>' +
      '<button data-g style="margin-top:6px;width:108px;height:28px;padding:0;border:1px solid ' + C + ';background:#f5effa;border-radius:6px">🔍 구글 이미지</button>' +
      '<button data-w title="사람이 든 사진을 구글에서 찾기" style="margin:6px 0 0 6px;width:108px;height:28px;padding:0;border:1px solid ' + C + ';background:#f5effa;border-radius:6px">🔍 착용 사진</button><div data-bcbox></div>' +
      '<div data-other style="margin-top:8px;color:#888">다른 매장 재고 조회 중…</div></div>' +
      '<div data-colors style="flex:1.4 1 520px;min-width:320px;font-size:13px;color:#888">다른 컬러 찾는 중…</div></div></div>';
    P.appendChild(M);
    (async function () { try { if (!window.sewonBarcode) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/barcode.js?t=' + Date.now(), { cache: 'no-store' })).text()); if (M.isConnected) M.querySelector('[data-bcbox]').innerHTML = window.sewonBarcode(x.code, [x.size], { w: 300 }); } catch (e) {} })(); // 택 바코드
    otherStores(x, M.querySelector('[data-other]'));
    otherColors(x, M.querySelector('[data-colors]'), openDetail);
    M.onclick = function (ev) {
      if (ev.target === M || ev.target.closest('[data-mx]')) { M.remove(); return; }
      if (ev.target.closest('[data-g]')) { host.open(g, 'ybp_img', 'width=900,height=750'); return; }
      if (ev.target.closest('[data-w]')) { host.open(wear, 'ybp_img', 'width=900,height=750'); return; }
      var t = ev.target.closest('[data-big]');
      if (t) { M.querySelector('.big').src = t.getAttribute('data-big'); M.querySelectorAll('.th img').forEach(function (i) { i.classList.toggle('on', i === t); }); }
    };
    try {
      var r = await fetch(SET + imgId(x.code) + '_IS.json');
      if (!r.ok) { M.querySelector('[data-th]').innerHTML = '<div style="color:#888;margin-top:6px">공식몰 사진이 없는 제품이에요.</div><div data-mini data-sewon-photo="' + esc(x.code) + '" style="margin-top:6px"></div>'; return; }
      var L = (await r.json()).items.filter(function (t) { return t.type === 'img'; }).map(function (t) { return t.src; });
      if (L.length > 1) M.querySelector('[data-th]').innerHTML = L.map(function (s, k) {
        return '<img data-big="' + s + '.webp?w=800" src="' + s + '.webp?w=100"' + (k ? '' : ' class="on"') + '>';
      }).join('');
    } catch (err) {}
  }

  // 3-1) 카드 클릭 때 같이 보여 줄 타매장 재고 (세원 타매장 재고현황 P04011FR 조회만)
  var ME = '551';
  var otherCache = {};
  async function storeRows(code) {
    if (otherCache[code]) return otherCache[code];
    var b = new URLSearchParams({ h_act_yn: 'Y', h_colornm: '', txt_sizest: '', txt_styleno: code, txt_color: '', txt_size: '', Rdo_Gu: 'A',
      txt_stylename: '', txt_fprice: '', txt_nprice: '', txt_sdate: today });
    var r = await fetch('/mulberry/04_Stock/P04011FR.asp', { method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: b.toString() });
    var d = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html');
    var color = '';
    var rows = Array.prototype.filter.call(d.querySelectorAll('tr'), function (t) { return !t.querySelector('tr') && t.cells.length >= 10; })
      .map(function (t) { return Array.prototype.map.call(t.cells, function (c) { return c.textContent.replace(/\s+/g, ' ').trim(); }); })
      .filter(function (c) { return /^\d+$/.test(c[0]); })
      .map(function (c) { if (c[1]) color = c[1]; return { color: color, size: c[2], code: c[3], store: c[4], tel: c[5], sys: num(c[7]), mi: num(c[8]), real: num(c[9]) }; });
    otherCache[code] = rows;
    return rows;
  }
  // 같은 품번의 다른 컬러 + 재고 (누르면 그 컬러로 바뀜)
  async function otherColors(x, box, open) {
    try {
      if (!window.sewonSiblings) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/siblings.js?t=' + Date.now(), { cache: 'no-store' })).text());
      var sib = await window.sewonSiblings(x.code);
      if (!box.isConnected) return;
      if (!sib.length) { box.innerHTML = '<span style="color:#888">다른 컬러·같은 모델은 없어요</span>'; return; }
      box.innerHTML = '<span style="color:#888">다른 컬러 ' + sib.length + '개 재고 확인 중…</span>';
      await Promise.all(sib.map(async function (o) {
        try { var rows = await storeRows(o.code); } catch (e) { rows = []; }
        var col = ((rows.filter(function (r) { return r.color; })[0] || {}).color || '').split(':');
        o.cname = (col[1] || col[0] || '').trim();
        o.mine = rows.filter(function (r) { return r.code === ME; }).reduce(function (s, r) { return s + r.real; }, 0);
        o.total = rows.reduce(function (s, r) { return s + r.real; }, 0);
      }));
      if (!box.isConnected) return;
      sib.sort(function (a, b) { return (a.rel !== 'same') - (b.rel !== 'same') || b.total - a.total; });
      // 작은 줄 카드로 한눈에: 재고 있는 컬러만 먼저, 없는 컬러는 눌러서 펼침 (가격은 마우스를 올리면)
      var card = function (o, i) {
        return '<div data-col="' + i + '" title="' + esc(o.code + (o.name ? ' ' + o.name : '') + ' · ' + won(o.np) + '원' + (o.closed === 'Y' ? ' · 판매마감' : '')) + '">' +
          '<img loading="lazy" src="' + IMG + imgId(o.code) + '.webp?w=100" onerror="this.style.visibility=\'hidden\'"><div style="min-width:0">' +
          '<span style="color:#222;font-weight:bold">' + (o.rel !== 'same' ? '<b style="color:#b26a00">다른 가죽</b> ' : '') + esc(o.cname || '-') + '</span>' +
          '<span style="color:' + C + '">' + esc(o.code) + '</span><span>우리 <b style="color:#1a7f37">' + o.mine + '</b> · 전체 <b>' + o.total + '</b></span></div></div>';
      };
      var html = sib.map(card), on = html.filter(function (h, i) { return sib[i].total > 0; }), off = html.filter(function (h, i) { return !(sib[i].total > 0); });
      box.innerHTML = '<b style="color:' + C + '">다른 컬러·같은 모델</b> <span style="font-size:12px">재고 있는 것 ' + on.length + '개 · 누르면 바뀌어요</span>' +
        (on.length ? '<div class="cg">' + on.join('') + '</div>' : '') +
        (off.length ? '<details style="margin-top:8px"><summary style="cursor:pointer;font-size:12px">재고 없는 컬러 ' + off.length + '개</summary><div class="cg">' + off.join('') + '</div></details>' : '');
      box.onclick = function (e) {
        var c = e.target.closest('[data-col]'); if (!c) return;
        var o = sib[+c.getAttribute('data-col')];
        var mine = items.filter(function (it) { return it.code === o.code; })[0];
        open(mine || { code: o.code, name: o.name || '', color: '', size: 'F', fp: o.fp, np: o.np, sys: o.mine, mi: 0, real: o.mine, off: o.fp && o.np < o.fp ? Math.round((1 - o.np / o.fp) * 100) : 0, kind: null, dc: 0, promo: null });
      };
    } catch (e) { if (box.isConnected) box.innerHTML = ''; }
  }
  async function rtLoad() {
    if (!window.sewonRtOrder) try { (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/rt-order.js?t=' + Date.now(), { cache: 'no-store' })).text()); } catch (e) {}
    // 요청 메일 (폰에서는 폰의 기본 메일 앱이 열림)
    if (!window.sewonRtMail) try { (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/rt-mail.js?t=' + Date.now(), { cache: 'no-store' })).text()); } catch (e) {}
    return window.sewonRtOrder || function () { return ''; };
  }
  async function otherStores(x, box) {
    try {
      var rows = await storeRows(x.code);
      var RT = (await rtLoad())(rows.map(function (s) { return { store: s.store, storeCode: s.code, size: s.size, real: s.real }; }), ME, !!window.sewonRtMail);
      if (!box.isConnected) return;
      var rs = rows.filter(function (s) { return s.real !== 0 || s.mi || s.code === ME; })
        .sort(function (a, b) { return (b.code === ME) - (a.code === ME) || b.real - a.real; });
      var others = rs.filter(function (s) { return s.code !== ME; });
      var tot = others.reduce(function (s, v) { return s + v.real; }, 0);
      var shops = others.filter(function (s) { return s.real > 0 && !/^C/i.test(s.code); }).length;
      var multi = rs.some(function (s) { return s.size && s.size !== 'F'; });
      var tel = rs.some(function (s) { return s.tel; });
      box.style.color = '#222';
      box.innerHTML = '<b style="color:' + C + '">다른 매장 재고</b> <span style="color:#555">' +
        (others.length ? '우리 매장 빼고 ' + tot + '개 · 매장 ' + shops + '곳' : '다른 매장에는 재고가 없어요') + '</span>' +
        '<div class="rt rtx">' + RT + '<div class="rtm"></div></div>' +
        (rs.length ? '<table style="border-collapse:collapse;width:100%;font-size:12px;margin-top:6px">' +
          '<tr style="background:#efe7f6"><th style="border:1px solid #e0d6ea;padding:4px 6px;text-align:left">매장</th><th style="border:1px solid #e0d6ea;padding:4px">코드</th>' +
          (multi ? '<th style="border:1px solid #e0d6ea;padding:4px">사이즈</th>' : '') +
          '<th style="border:1px solid #e0d6ea;padding:4px">전산</th><th style="border:1px solid #e0d6ea;padding:4px">미착</th><th style="border:1px solid #e0d6ea;padding:4px">실재고</th>' + (tel ? '<th style="border:1px solid #e0d6ea;padding:4px">전화</th>' : '') + '</tr>' +
          rs.map(function (s) {
            var mine = s.code === ME, same = multi && s.size === x.size;
            var td = 'border:1px solid #e0d6ea;padding:4px 6px;text-align:center';
            return '<tr style="' + (mine ? 'background:#dff3e4;font-weight:bold' : same ? 'background:#fff8e1' : '') + '">' +
              '<td style="' + td + ';text-align:left">' + esc(s.store) + (mine ? ' (우리)' : '') + '</td><td style="' + td + '">' + esc(s.code) + '</td>' +
              (multi ? '<td style="' + td + '">' + esc(s.size) + '</td>' : '') +
              '<td style="' + td + '">' + s.sys + '</td><td style="' + td + '">' + (s.mi || '') + '</td><td style="' + td + ';font-weight:bold">' + s.real + '</td>' +
              (tel ? '<td style="' + td + ';white-space:nowrap">' + esc(s.tel) + '</td>' : '') + '</tr>';
          }).join('') + '</table>' : '');
      if (window.sewonRtMail) try {
        window.sewonRtMail(box.querySelector('.rtx'), { code: x.code, name: x.name || x.ko || '', color: (((rows.filter(function (r) { return r.color; })[0] || {}).color || '').split(':')[1] || '').trim() });
      } catch (e) {}
    } catch (e) {
      if (box.isConnected) box.innerHTML = '<span style="color:#c62828">다른 매장 재고를 불러오지 못했어요.</span>';
    }
  }

  // 4) 판매구분 확인: 세원 판매등록이 쓰는 가격정보(판매구분)를 그대로 조회
  //    정상(0)인데 가격만 내려간 건 '가격조정', 가격인하·MFS 등은 세일로 표시
  var KIND = { '0': '정상', '1': '할인', '2': '가격인하', '3': '균일', '8': '수선', '9': '기획', '10': 'MFO', '11': 'SPECIALS', '12': 'MFS' };
  var sd = today.replace(/-/g, '');
  async function kindOf(x) {
    try {
      var r = await fetch('/mulberry/00_Common/lib/CommInfoPrcs.asp?mode=price&styleno=' + encodeURI(x.code) + '&color=' + encodeURI(x.color) +
        '&size=' + encodeURI(x.size) + '&sdate=' + sd + '&type=0', { credentials: 'include' });
      var t = new TextDecoder('euc-kr').decode(await r.arrayBuffer());
      var g = function (n) { var m = t.match(new RegExp(n + '\\s*=\\s*"([^"]*)"')); return m ? m[1] : null; };
      return g('g_slekind') == null ? null : { k: g('g_slekind'), dc: +g('g_dc') || 0, p: +g('g_sdanga') || 0 };
    } catch (e) { return null; }
  }
  // 저장해 둔 제품명이 있으면 바로 붙여서 첫 화면부터 이름 표시
  try {
    var c1 = JSON.parse(localStorage.getItem('sewon_names') || '{}'), nm1 = c1.nm || {}, nb1 = c1.nb || {};
    items.forEach(function (x) { x.name = nm1[x.code] || nb1[x.code.split('/')[0]] || ''; });
  } catch (e) {}
  await loadOfficial();
  draw();
  var sum = $('[data-sum]');
  // 5) 제품명: 세원 판매 내역(품번별 판매현황)에 있는 상품명을 모아서 붙임. 같은 품번 다른 색상 이름도 사용
  async function names() {
    var nm = {}, nb = {};
    try { var c0 = JSON.parse(localStorage.getItem('sewon_names') || '{}'); nm = c0.nm || {}; nb = c0.nb || {}; } catch (e) {}
    await Promise.all(['0', '1', '2', '3', '4', '5', '6'].map(async function (st) {
      try {
        var q = new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: '2019-01-01', txt_edate: today, Txt_StyleNo: '', sel_zone: '', sel_sletype: st });
        var h = new TextDecoder('euc-kr').decode(await (await fetch('/mulberry/01_Sale/P01031FR.asp?' + q, { credentials: 'include' })).arrayBuffer());
        var d = new DOMParser().parseFromString(h, 'text/html');
        Array.prototype.forEach.call(d.querySelectorAll('tr'), function (tr) {
          if (tr.querySelector('table')) return;
          var c = Array.prototype.map.call(tr.cells, function (td) { return td.textContent.replace(/\s+/g, ' ').trim(); });
          if (c.length < 19 || !/^\d{4}-/.test(c[0]) || !c[5] || c[5] === c[3]) return;
          var k = c[3].toUpperCase(); nm[k] = c[5]; nb[k.split('/')[0]] = c[5];
        });
      } catch (e) {}
    }));
    try { localStorage.setItem('sewon_names', JSON.stringify({ nm: nm, nb: nb })); } catch (e) {}
    items.forEach(function (x) { x.name = nm[x.code] || nb[x.code.split('/')[0]] || ''; });
  }
  var busy = true;
  // 제품명은 모이는 대로 바로 다시 그림 (판매구분 확인을 기다리지 않음)
  loadNew().then(function () { if (P.isConnected) { var t = $('[data-sum]').textContent; draw(); if (busy) $('[data-sum]').textContent = t; } });
  var nameJob = names().then(function () { if (P.isConnected && busy) { var t = sum.textContent; draw(); sum.textContent = t; } });
  // 6) 판매구분·기간행사 확인 (전 품목)
  var k = 0, done = 0;
  await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(async function () {
    while (k < items.length) {
      var x = items[k++];
      var c = await kindOf(x);
      if (c) {
        x.kind = KIND[c.k] || ('구분' + c.k);
        x.dc = x.off && c.k !== '0' && c.k !== '1' ? x.off : 0;
        if (c.k === '1' && c.dc > 0) x.promo = { dc: c.dc, price: c.p };
      }
      done++;
      if (P.isConnected && done % 30 === 0) sum.textContent = '판매구분·행사 확인 중… ' + done + '/' + items.length;
    }
  }));
  busy = false;
  await nameJob;
  if (P.isConnected) draw();
  if (P.isConnected && wantXl) exportXl();
})();
