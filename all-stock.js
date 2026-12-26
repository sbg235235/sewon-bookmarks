// 전 매장 재고 보기: 우리 매장이 다뤄본 품번(지금 재고 + 판매 이력 + R/T 이력)의 매장별 재고를 사진과 함께
(async function () {
  var ID = 'sewon_all_stock';
  var ME = '551';
  var IMG = 'https://images.mulberry.com/i/mulberrygroup/';
  var SET = 'https://images.mulberry.com/s/mulberrygroup/';
  var C = '#2e5e8f';
  var BASE = '/mulberry';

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
  var ago = function (y) { return (now.getFullYear() - y) + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()); };
  var imgId = function (code) { return 'G_' + String(code).trim().toUpperCase().replace('/', '_'); };
  var dec = async function (r) { return new TextDecoder('euc-kr').decode(await r.arrayBuffer()); };
  var rowsOf = function (h, n) {
    return Array.prototype.filter.call(new DOMParser().parseFromString(h, 'text/html').querySelectorAll('tr'), function (t) {
      return !t.querySelector('tr') && t.cells.length >= n;
    }).map(function (t) { return Array.prototype.map.call(t.cells, function (c) { return c.textContent.replace(/\s+/g, ' ').trim(); }); });
  };
  var CODE = /^[A-Z]{2}\d{4}\/[0-9A-Z]{3,8}$/;
  async function pool(list, n, fn) {
    var k = 0;
    await Promise.all(Array.apply(null, Array(n)).map(async function () { while (k < list.length) { var i = k++; await fn(list[i], i); } }));
  }

  var P = D.createElement('div');
  P.id = ID;
  P.style.cssText = 'position:fixed;inset:12px;z-index:2147483646;background:#f7f9fc;border:2px solid ' + C + ';border-radius:10px;' +
    'box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222;display:flex;flex-direction:column;overflow:hidden';
  var sel = 'font:12px \'Malgun Gothic\',sans-serif;padding:3px;border-radius:6px;border:0';
  P.innerHTML =
    '<style>' +
    '#' + ID + ' button{font:12px "Malgun Gothic",sans-serif;cursor:pointer}' +
    '#' + ID + ' .chip{border:1px solid ' + C + ';background:#fff;color:' + C + ';border-radius:12px;padding:2px 9px;margin:2px}' +
    '#' + ID + ' .chip.on{background:' + C + ';color:#fff}' +
    '#' + ID + ' .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;padding:10px 12px}' +
    '#' + ID + ' .card{background:#fff;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.1);overflow:hidden;cursor:pointer;position:relative}' +
    '#' + ID + ' .card:hover{outline:2px solid ' + C + '}' +
    '#' + ID + ' .card img{display:block;width:100%;aspect-ratio:4/5;object-fit:contain;background:#f1f3f6}' +
    '#' + ID + ' .card .b{padding:6px 8px;line-height:1.45}' +
    '#' + ID + ' .card .c{font:12px Consolas,monospace;font-weight:bold;color:' + C + ';word-break:break-all}' +
    '#' + ID + ' .nm{color:#555;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#' + ID + ' .q{position:absolute;top:6px;right:6px;background:' + C + ';color:#fff;border-radius:10px;padding:1px 8px;font-weight:bold}' +
    '#' + ID + ' .me{position:absolute;top:6px;left:6px;border-radius:10px;padding:1px 7px;font-size:11px;font-weight:bold}' +
    '#' + ID + ' .dc{color:#c62828;font-weight:bold}' +
    '#' + ID + ' .pr{color:#e65100;font-weight:bold}' +
    '#' + ID + ' .mod{position:absolute;inset:0;z-index:5;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center}' +
    '#' + ID + ' .mod>div{background:#fff;border-radius:10px;padding:14px;max-width:900px;width:94%;max-height:92%;overflow:auto}' +
    '#' + ID + ' .mod .big{width:100%;max-height:380px;object-fit:contain;background:#f1f3f6;border-radius:8px}' +
    '#' + ID + ' .mod .th img{width:48px;height:60px;object-fit:cover;margin:3px;border:2px solid transparent;border-radius:4px;cursor:pointer;background:#f1f3f6}' +
    '#' + ID + ' .mod .th img.on{border-color:' + C + '}' +
    '#' + ID + ' .mod table{border-collapse:collapse;width:100%;font-size:12px;margin-top:8px}' +
    '#' + ID + ' .mod th,#' + ID + ' .mod td{border:1px solid #dde3ea;padding:4px 6px;text-align:center}' +
    '#' + ID + ' .mod th{background:#e8eef5}' +
    '#' + ID + ' .mod tr.mine td{background:#dff3e4;font-weight:bold}' +
    '</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
    '<b style="font-size:15px">전 매장 재고</b><span data-sum style="opacity:.9"></span><span style="flex:1"></span>' +
    '<datalist id="' + ID + '_rec"></datalist><input data-q list="' + ID + '_rec" autocomplete="off" placeholder="품번·제품명 검색" style="font:13px Consolas,monospace;padding:4px 8px;border:0;border-radius:6px;width:150px;text-transform:uppercase">' +
    '<select data-v style="' + sel + '"><option value="">전체</option><option value="none">우리 매장에 없는 것</option><option value="mine">우리 매장에 있는 것</option></select>' +
    '<select data-f style="' + sel + '"><option value="">구분 전체</option><option value="sale">세일 (가격인하·MFS 등)</option><option value="promo">기간행사</option><option value="norm">정상가</option></select>' +
    '<select data-sort style="' + sel + '"><option value="qty">전체 수량 많은순</option><option value="code">품번순</option><option value="pd">가격 높은순</option>' +
    '<option value="pa">가격 낮은순</option><option value="dc">할인율 높은순</option></select>' +
    '<button data-x style="border:0;background:none;color:#fff;font-size:18px">✕</button></div>' +
    '<div data-chips style="padding:6px 10px;border-bottom:1px solid #dde3ea;background:#fff"></div>' +
    '<div data-body style="flex:1;overflow:auto"><div style="padding:30px;color:#888" data-st>품번 목록 모으는 중…</div></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); };
  $('[data-x]').onclick = function () { P.remove(); };
  var status = function (t) { var e = $('[data-st]'); if (e) e.textContent = t; $('[data-sum]').textContent = t; };

  // 1) 품번 목록: 우리 매장 지금 재고 + 판매 이력(3년) + R/T 이력(2년)
  var codes = {}, names = {}, nbase = {};
  try { var c0 = JSON.parse(localStorage.getItem('sewon_names') || '{}'); names = c0.nm || {}; nbase = c0.nb || {}; } catch (e) {}
  try {
    var jobs = [];
    jobs.push((async function () {
      var b = new URLSearchParams({ h_act_yn: 'Y', txt_sizest: '', size_wi: '', txt_G1: '', txt_G2: '', txt_G3: '', txt_G4: '', txt_G5: '',
        txt_sdate: today, txt_sstyleno: '', txt_sstylename: '', sel_zone: '', chk_jaego: 'Y', txt_PG: '' });
      var h = await dec(await fetch(BASE + '/04_Stock/P04091FR.asp', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: b.toString() }));
      new DOMParser().parseFromString(h, 'text/html').querySelectorAll('tr[onclick*="Pop_StyleDetail"]').forEach(function (tr) {
        var k = (tr.children[0].textContent || '').trim().toUpperCase(); if (CODE.test(k)) codes[k] = 1;
      });
    })());
    ['0', '1', '2', '3', '4', '5', '6'].forEach(function (st) {
      jobs.push((async function () {
        var q = new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: ago(3), txt_edate: today, Txt_StyleNo: '', sel_zone: '', sel_sletype: st });
        rowsOf(await dec(await fetch(BASE + '/01_Sale/P01031FR.asp?' + q, { credentials: 'include' })), 19).forEach(function (c) {
          var k = (c[3] || '').toUpperCase(); if (!CODE.test(k)) return;
          codes[k] = 1; if (c[5] && c[5] !== c[3]) { names[k] = c[5]; nbase[k.split('/')[0]] = c[5]; }
        });
      })());
    });
    jobs.push((async function () {
      var b = new URLSearchParams({ h_act_yn: 'Y', txt_sdate: ago(2), txt_edate: today, Rdo_Gu2: 'Z', Rdo_Gu1: 'Z', txt_num: '' });
      rowsOf(await dec(await fetch(BASE + '/03_Move/P03041FR.asp', { method: 'POST', credentials: 'include', body: b })), 14).forEach(function (c) {
        var k = (c[1] || '').toUpperCase(); if (CODE.test(k)) codes[k] = 1;
      });
    })());
    await Promise.all(jobs);
  } catch (e) {
    status('품번 목록을 못 가져왔어요. 세원에 로그인돼 있는지 확인해 주세요.'); return;
  }
  var list = Object.keys(codes).sort();
  if (!list.length) { status('품번을 찾지 못했어요.'); return; }

  // 2) 품번마다 타매장 재고 조회
  var items = [];
  var done = 0;
  await pool(list, 8, async function (code) {
    if (!P.isConnected) return;
    try {
      var b = new URLSearchParams({ h_act_yn: 'Y', h_colornm: '', txt_sizest: '', txt_styleno: code, txt_color: '', txt_size: '', Rdo_Gu: 'A',
        txt_stylename: '', txt_fprice: '', txt_nprice: '', txt_sdate: today });
      var rows = rowsOf(await dec(await fetch(BASE + '/04_Stock/P04011FR.asp', { method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: b.toString() })), 10).filter(function (c) { return /^\d+$/.test(c[0]); });
      var color = '', st = [], total = 0, mine = 0, shops = {};
      rows.forEach(function (c) {
        if (c[1]) color = c[1];
        var r = { color: color, size: c[2], code: c[3], store: c[4], sys: num(c[7]), real: num(c[9]) };
        if (r.real > 0) { total += r.real; if (r.code === ME) mine += r.real; else if (!/^C/i.test(r.code)) shops[r.code] = 1; }
        st.push(r);
      });
      if (total > 0) items.push({ code: code, name: names[code] || nbase[code.split('/')[0]] || '', color: color, rows: st, total: total, mine: mine,
        shops: Object.keys(shops).length, size: (st[0] || {}).size || 'F', price: 0, fp: 0, kind: null, dc: 0, promo: null });
    } catch (e) {}
    done++;
    if (done % 25 === 0) status('매장별 재고 조회 중… ' + done + '/' + list.length);
  });
  if (!P.isConnected) return;
  if (!items.length) { status('재고가 있는 품번이 없어요.'); return; }

  // 3) 칩
  var pre = {};
  items.forEach(function (x) { var k = x.code.slice(0, 2); pre[k] = (pre[k] || 0) + x.total; });
  var keys = Object.keys(pre).sort(function (a, b) { return pre[b] - pre[a]; });
  var chip = {};
  $('[data-chips]').innerHTML = '<button class="chip on" data-k="">전체</button>' + keys.map(function (k) {
    return '<button class="chip" data-k="' + k + '">' + k + ' <span style="opacity:.7">' + pre[k] + '</span></button>';
  }).join('');
  $('[data-chips]').onclick = function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return;
    var k = b.getAttribute('data-k');
    if (!k) chip = {}; else if (chip[k]) delete chip[k]; else chip[k] = 1;
    P.querySelectorAll('[data-k]').forEach(function (x) { var kk = x.getAttribute('data-k'); x.classList.toggle('on', kk ? !!chip[kk] : !Object.keys(chip).length); });
    draw();
  };

  function tag(x) {
    if (x.promo) return '<div class="pr">기간행사 ' + x.promo.dc + '% → ' + won(x.promo.price) + '원</div>';
    if (x.dc) return ' <span class="dc">' + esc(x.kind) + ' ' + x.dc + '%</span>';
    return '';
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
  function draw() {
    var rawq = $('[data-q]').value, terms = koTerms(rawq);
    var v = $('[data-v]').value, fl = $('[data-f]').value, srt = $('[data-sort]').value, ks = Object.keys(chip);
    var okF = { '': function () { return true; }, sale: function (x) { return x.dc > 0; }, promo: function (x) { return !!x.promo; }, norm: function (x) { return !x.dc && !x.promo; } }[fl];
    var okV = { '': function () { return true; }, none: function (x) { return !x.mine; }, mine: function (x) { return x.mine > 0; } }[v];
    shown = items.filter(function (x) {
      return (!ks.length || chip[x.code.slice(0, 2)]) && (koMatch(x, terms) || (window.sewonKoHit && window.sewonKoHit(x.ko, rawq, x.code))) && okF(x) && okV(x);
    });
    var top = function (x) { return Math.max(x.dc, x.promo ? x.promo.dc : 0); };
    shown.sort({
      qty: function (a, b) { return b.total - a.total; },
      code: function (a, b) { return a.code < b.code ? -1 : a.code > b.code ? 1 : 0; },
      pd: function (a, b) { return b.price - a.price; }, pa: function (a, b) { return a.price - b.price; },
      dc: function (a, b) { return top(b) - top(a) || b.price - a.price; }
    }[srt]);
    var cnt = shown.reduce(function (s, x) { return s + x.total; }, 0);
    $('[data-sum]').textContent = shown.length + '개 품번 · 전 매장 ' + cnt + '개 (' + today + ' 기준 · 우리 매장이 다뤄본 품번 ' + list.length + '개 중)';
    $('[data-body]').innerHTML = '<div class="grid">' + shown.map(function (x, i) {
      return '<div class="card" data-i="' + i + '"><span class="q">' + x.total + '</span>' +
        '<span class="me" style="' + (x.mine ? 'background:#1a7f37;color:#fff' : 'background:#eee;color:#888') + '">우리 ' + x.mine + '</span>' +
        '<img loading="lazy" src="' + IMG + imgId(x.code) + '.webp?w=300" alt="">' +
        '<div class="b"><div class="c">' + esc(x.code) + '</div>' +
        (x.ko ? '<div class="nm" style="color:#222" title="' + esc(x.ko) + '">' + esc(x.ko) + '</div>' : '') +
        (x.name && x.name !== x.ko ? '<div class="nm" style="font-size:11px" title="' + esc(x.name) + '">' + esc(x.name) + '</div>' : '') +
        '<div>' + (x.price ? won(x.price) + '원' : '<span style="color:#aaa">가격 확인 중</span>') + tag(x) + '</div>' +
        '<div style="color:#888;font-size:12px">매장 ' + x.shops + '곳</div></div></div>';
    }).join('') + '</div>' + (!shown.length && items.length ? '<div style="padding:40px 16px;text-align:center;color:#555;font-size:14px;line-height:1.7">' + (terms.length ? '<b>' + esc(rawq.trim().toUpperCase()) + '</b> 재고를 못 찾았어요.<br>우리 매장이 다뤄본 품번만 나와요. 다른 품번은 메뉴의 <b>품번 조회</b>에서 찾아 주세요.' : '조건에 맞는 재고가 없어요.') + '</div>' : '');
  }
  $('[data-q]').oninput = draw;
  // 검색칸을 누르면 최근 본 품번 5개 (menu.js의 sewonRecent)
  function recent(add) { var l = window.sewonRecent ? window.sewonRecent(add) : []; $('datalist').innerHTML = l.map(function (c) { return '<option value="' + esc(c) + '">'; }).join(''); }
  recent();
  if (window.__sewonAllQ) { $('[data-q]').value = window.__sewonAllQ; window.__sewonAllQ = ''; } // '우리 매장 재고'에서 넘어온 검색어
  ['[data-v]', '[data-f]', '[data-sort]'].forEach(function (s) { $(s).onchange = draw; });

  async function rtLoad() {
    if (!window.sewonRtOrder) try { (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/rt-order.js?t=' + Date.now(), { cache: 'no-store' })).text()); } catch (e) {}
    return window.sewonRtOrder || function () { return ''; };
  }
  // 4) 카드 클릭: 사진 + 매장별 재고
  $('[data-body]').onclick = async function (e) {
    var card = e.target.closest('[data-i]'); if (!card) return;
    var x = shown[+card.getAttribute('data-i')];
    recent(x.code);
    var rs = x.rows.filter(function (r) { return r.real !== 0 || r.code === ME; }).sort(function (a, b) { return (b.code === ME) - (a.code === ME) || b.real - a.real; });
    var RT = (await rtLoad())(x.rows.map(function (r) { return { store: r.store, storeCode: r.code, size: r.size, real: r.real }; }), ME);
    var M = D.createElement('div'); M.className = 'mod';
    M.innerHTML = '<div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
      '<span><b style="font:15px Consolas,monospace;color:' + C + '">' + esc(x.code) + '</b> <span style="color:#555">' + esc([x.name, x.ko].filter(function (v, i, a) { return v && a.indexOf(v) === i; }).join(' · ')) + '</span></span>' +
      '<button data-mx style="border:0;background:none;font-size:18px">✕</button></div>' +
      '<div style="display:flex;gap:14px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><img class="big" src="' + IMG + imgId(x.code) + '.webp?w=800"><div class="th" data-th></div></div>' +
      '<div style="flex:1;min-width:300px">색상 ' + esc(x.color || '-') + '<br>' +
      (x.fp ? '최초판매가 ' + won(x.fp) + '원 · ' : '') + '<b>판매가 ' + won(x.price) + '원</b>' +
      (x.promo ? '<br><span class="pr">기간행사 ' + x.promo.dc + '% 적용 중 → ' + won(x.promo.price) + '원</span>' : '') +
      (x.dc ? ' <span class="dc">(' + esc(x.kind) + ' ' + x.dc + '%)</span>' : '') +
      '<br>전 매장 실재고 <b>' + x.total + '개</b> · 우리 매장 <b>' + x.mine + '개</b>' +
      RT +
      '<table><tr><th>매장</th><th>코드</th><th>사이즈</th><th>전산</th><th>실재고</th></tr>' +
      rs.map(function (r) { return '<tr class="' + (r.code === ME ? 'mine' : '') + '"><td style="text-align:left">' + esc(r.store) + '</td><td>' + esc(r.code) + '</td><td>' + esc(r.size) + '</td><td>' + r.sys + '</td><td>' + r.real + '</td></tr>'; }).join('') +
      '</table></div></div></div>';
    P.appendChild(M);
    M.onclick = function (ev) {
      if (ev.target === M || ev.target.closest('[data-mx]')) { M.remove(); return; }
      var t = ev.target.closest('[data-big]');
      if (t) { M.querySelector('.big').src = t.getAttribute('data-big'); M.querySelectorAll('.th img').forEach(function (i) { i.classList.toggle('on', i === t); }); }
    };
    try {
      var r = await fetch(SET + imgId(x.code) + '_IS.json');
      if (!r.ok) { M.querySelector('[data-th]').innerHTML = '<div data-mini data-sewon-photo="' + esc(x.code) + '" style="margin-top:6px"></div>'; return; }
      var L = (await r.json()).items.filter(function (t) { return t.type === 'img'; }).map(function (t) { return t.src; });
      if (L.length > 1) M.querySelector('[data-th]').innerHTML = L.map(function (s, k) {
        return '<img data-big="' + s + '.webp?w=800" src="' + s + '.webp?w=100"' + (k ? '' : ' class="on"') + '>';
      }).join('');
    } catch (err) {}
  };

  await loadOfficial();
  draw();

  // 5) 가격·판매구분·기간행사 (세원 판매등록이 쓰는 가격정보 조회)
  var KIND = { '0': '정상', '1': '할인', '2': '가격인하', '3': '균일', '8': '수선', '9': '기획', '10': 'MFO', '11': 'SPECIALS', '12': 'MFS' };
  var sd = today.replace(/-/g, ''); done = 0;
  await pool(items, 8, async function (x) {
    if (!P.isConnected) return;
    try {
      var cc = (x.color.split(':')[0] || '').trim() || x.code.slice(-4);
      var t = await dec(await fetch(BASE + '/00_Common/lib/CommInfoPrcs.asp?mode=price&styleno=' + encodeURI(x.code) + '&color=' + encodeURI(cc) +
        '&size=' + encodeURI(x.size) + '&sdate=' + sd + '&type=0', { credentials: 'include' }));
      var g = function (n) { var m = t.match(new RegExp(n + '\\s*=\\s*"([^"]*)"')); return m ? m[1] : null; };
      var fpm = t.match(/txt_fprice\.value\s*=\s*addComma\("([^"]*)"\)/);
      var k = g('g_slekind'), p = +g('g_sdanga') || 0, d = +g('g_dc') || 0;
      x.fp = fpm ? num(fpm[1]) : 0;
      x.kind = KIND[k] || (k ? '구분' + k : null);
      if (k === '1' && d > 0) {
        x.promo = { dc: d, price: p };
        // 행사 전 가격: 세원 가격정보(cost_Y = 행사할인 빼기 전)
        var ty = await dec(await fetch(BASE + '/00_Common/lib/CommInfoPrcs.asp?mode=cost_Y&styleno=' + encodeURI(x.code) + '&color=' + encodeURI(cc) +
          '&size=' + encodeURI(x.size) + '&sdate=' + sd, { credentials: 'include' }));
        var ym = ty.match(/txt_nprice\.value\s*=\s*addComma\("([^"]*)"\)/);
        x.price = ym && num(ym[1]) ? num(ym[1]) : p;
      }
      else x.price = p;
      x.dc = k && k !== '0' && k !== '1' && x.fp && p < x.fp ? Math.round((1 - p / x.fp) * 100) : 0;
    } catch (e) {}
    done++;
    if (done % 40 === 0) $('[data-sum]').textContent = '가격·행사 확인 중… ' + done + '/' + items.length;
  });
  if (P.isConnected) draw();
})();
