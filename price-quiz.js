// 가격 퀴즈: 우리 매장 재고(세원 P04091FR) + 공식몰 사진으로 현재판매가 맞히기 (조회만, 아무것도 바꾸지 않음)
(async function () {
  var ID = 'sewon_price_quiz';
  var IMG = 'https://images.mulberry.com/i/mulberrygroup/';
  var C = '#6b3d8f';
  var SK = 'sewon_quiz_stats';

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
  var won = function (n) { return Number(n || 0).toLocaleString('ko-KR') + '원'; };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var now = new Date();
  var today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  var imgId = function (code) { return 'G_' + String(code).trim().toUpperCase().replace('/', '_'); };
  var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  var P = D.createElement('div');
  P.id = ID;
  P.style.cssText = 'position:fixed;inset:12px;z-index:2147483646;background:#faf8fc;border:2px solid ' + C + ';border-radius:10px;' +
    'box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222;display:flex;flex-direction:column;overflow:hidden';
  P.innerHTML =
    '<style>' +
    '#' + ID + ' button{font:13px "Malgun Gothic",sans-serif;cursor:pointer}' +
    '#' + ID + ' .chip{border:1px solid ' + C + ';background:#fff;color:' + C + ';border-radius:12px;padding:3px 10px;margin:2px}' +
    '#' + ID + ' .ft{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0}' +
    '#' + ID + ' .top .chip{background:none;border-color:#cdb8dd;color:#fff}#' + ID + ' .top .chip.on{background:#fff;color:' + C + ';font-weight:bold}' +
    '#' + ID + ' .chip.on{background:' + C + ';color:#fff}' +
    '#' + ID + ' .wrap{max-width:760px;margin:0 auto;padding:14px 16px}' +
    '#' + ID + ' .q{background:#fff;border-radius:12px;box-shadow:0 1px 4px rgba(0,0,0,.1);padding:16px;display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start}' +
    '#' + ID + ' .pic{flex:0 0 200px;max-width:100%;height:250px;background:#f3f1f5;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#aaa;overflow:hidden}' +
    '#' + ID + ' .pic img{width:100%;height:100%;object-fit:contain}' +
    '#' + ID + ' .side{flex:1 1 280px;min-width:0}' +
    '#' + ID + ' .kd{display:inline-block;margin:4px 0 2px;padding:2px 10px;border-radius:10px;font-weight:bold;font-size:13px;background:#eee;color:#555}' +
    '#' + ID + ' .kd.n{background:#e3f1e7;color:#1a7f37}#' + ID + ' .kd.s{background:#fde4e4;color:#c62828}#' + ID + ' .kd.p{background:#fff1dc;color:#b26a00}' +
    '#' + ID + ' .nm{font-size:22px;font-weight:bold;line-height:1.3;margin:4px 0 2px;word-break:keep-all}' +
    '#' + ID + ' .en{color:#666;font-size:13px;margin-bottom:8px}' +
    '#' + ID + ' .cd{font:bold 17px Consolas,monospace;color:' + C + ';line-height:1.4}' +
    '#' + ID + ' .cd .cl{font:bold 16px "Malgun Gothic",sans-serif;color:#333}' +
    '#' + ID + ' .cd .st{display:inline-block;font:bold 16px "Malgun Gothic",sans-serif;color:#fff;background:#1a7f37;border-radius:10px;padding:1px 10px;margin-left:2px}' +
    '#' + ID + ' .opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '#' + ID + ' .opt{min-height:56px;font-size:18px!important;font-weight:bold;border:1px solid #d8cfe2;background:#fff;border-radius:10px}' +
    '#' + ID + ' .opt:hover{border-color:' + C + '}' +
    '#' + ID + ' .opt.good{background:#1a7f37;border-color:#1a7f37;color:#fff}' +
    '#' + ID + ' .opt.bad{background:#c62828;border-color:#c62828;color:#fff}' +
    '#' + ID + ' .res{min-height:22px;margin-top:8px;font-size:15px;line-height:1.5}' +
    '#' + ID + ' .ok{color:#1a7f37;font-weight:bold}#' + ID + ' .ng{color:#c62828;font-weight:bold}' +
    '#' + ID + ' .inp{width:100%;font-size:20px;padding:10px 12px;border:1px solid #d8cfe2;border-radius:10px;text-align:right;box-sizing:border-box}' +
    '#' + ID + ' .nx{display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:38px;padding:6px 10px;line-height:1.2;font-size:13px;text-decoration:none;border:1px solid ' + C + ';background:#f5effa;color:' + C + ';border-radius:8px;font-weight:bold}' +
    // PC: 품번 조회 창과 같은 크기(640px)·오른쪽 위. 폰은 phone-stock.js 쪽 스타일을 씀
    '@media(min-width:900px){#' + ID + '{inset:16px 10px auto auto!important;width:640px;box-sizing:border-box;height:min(580px,calc(100vh - 28px))}#' + ID + ' [data-sum]{order:9;flex:0 0 100%;font-size:12px}#' + ID + ' .top .chip{min-width:76px}#' + ID + ' [data-chips]{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:4px}#' + ID + ' .chip{margin:0;padding:0 4px;height:26px;font-size:12px;box-sizing:border-box}#' + ID + ' .wrap{padding:10px}#' + ID + ' .q{padding:12px;gap:14px;flex-wrap:nowrap}#' + ID + ' .pic{flex-basis:210px;height:262px}#' + ID + ' .cd{font-size:14px}#' + ID + ' .cd .cl,#' + ID + ' .cd .st{font-size:13px}#' + ID + ' .nm{font-size:18px}#' + ID + ' .opt{min-height:46px;font-size:16px!important}}' +
    '</style>' +
    '<div class="top" style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
    '<b style="font-size:15px">가격 퀴즈</b><span data-sum style="opacity:.9"></span><span style="flex:1"></span>' +
    '<button data-mode="choice" class="chip">보기 4개</button><button data-mode="input" class="chip">직접 입력</button>' +
    '<button data-wo class="chip">틀린 것만</button>' +
    '<button data-x style="border:0;background:none;color:#fff;font-size:18px">✕</button></div>' +
    '<div data-chips style="padding:6px 10px;border-bottom:1px solid #e5dced;background:#fff"></div>' +
    '<div data-body style="flex:1;overflow:auto"><div style="padding:30px;color:#888">우리 매장 재고 불러오는 중…</div></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); };
  $('[data-x]').onclick = function () { P.remove(); D.removeEventListener('keydown', onKey, true); };

  // 1) 우리 매장 재고 (우리 매장 재고 화면과 같은 조회)
  async function loadStock() {
    var body = new URLSearchParams({ h_act_yn: 'Y', txt_sizest: '', size_wi: '', txt_G1: '', txt_G2: '', txt_G3: '', txt_G4: '', txt_G5: '',
      txt_sdate: today, txt_sstyleno: '', txt_sstylename: '', sel_zone: '', chk_jaego: 'Y', txt_PG: '' });
    var res = await fetch('/mulberry/04_Stock/P04091FR.asp', { method: 'POST', credentials: 'include',
      referrer: location.origin + '/mulberry/04_Stock/ZZ_Main_Frame.asp?menu=02',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() });
    var doc = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await res.arrayBuffer()), 'text/html');
    var seen = {};
    return Array.prototype.map.call(doc.querySelectorAll('tr[onclick*="Pop_StyleDetail"]'), function (tr) {
      var c = Array.prototype.map.call(tr.children, function (td) { return td.textContent.replace(/\s+/g, ' ').trim(); });
      return { code: c[0].toUpperCase(), color: c[1], size: c[2], fp: num(c[3]), np: num(c[4]), real: num(c[7]), name: '', ko: '' };
    }).filter(function (x) {
      if (!/^[A-Z]{2}\d{4}/.test(x.code) || !x.np || seen[x.code]) return false; // 사이즈만 다른 줄은 한 문제로
      seen[x.code] = 1; return true;
    });
  }
  function openHidden(url) {
    return new Promise(function (res) {
      var fr = D.createElement('iframe');
      fr.style.cssText = 'position:fixed;left:-10000px;top:0;width:1000px;height:700px;border:0';
      fr.src = url;
      var done = function () { setTimeout(function () { res(fr); }, 1500); };
      fr.onload = done; setTimeout(done, 12000);
      fr.setAttribute('data-sewon-prime', '1');
      D.body.appendChild(fr);
    });
  }
  var items;
  try {
    items = await loadStock();
    if (!items.length) {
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
  if (!items.length) { $('[data-body]').innerHTML = '<div style="padding:30px;color:#888">재고가 조회되지 않았어요.</div>'; return; }

  // 2) 제품명: 저장된 세원 판매 상품명 + 공식몰 한글 이름
  try {
    var c1 = JSON.parse(localStorage.getItem('sewon_names') || '{}'), nm1 = c1.nm || {}, nb1 = c1.nb || {};
    items.forEach(function (x) { x.name = nm1[x.code] || nb1[x.code.split('/')[0]] || ''; });
  } catch (e) {}
  try {
    if (!window.sewonOfficial) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/siblings.js?t=' + Date.now(), { cache: 'no-store' })).text());
    var off = await window.sewonOfficial();
    items.forEach(function (x) { x.ko = off.byCode[x.code] || ''; });
  } catch (e) {}

  // 판매구분 (세원 판매등록이 쓰는 가격정보 조회 · 조회만)
  var KIND = { '0': '정상', '1': '할인', '2': '가격인하', '3': '균일', '8': '수선', '9': '기획', '10': 'MFO', '11': 'SPECIALS', '12': 'MFS' };
  var kindCache = {};
  async function kindOf(x) {
    if (kindCache[x.code] !== undefined) return kindCache[x.code];
    var r = null;
    try {
      var q = await fetch('/mulberry/00_Common/lib/CommInfoPrcs.asp?mode=price&styleno=' + encodeURI(x.code) + '&color=' + encodeURI(x.color || '') +
        '&size=' + encodeURI(x.size || 'F') + '&sdate=' + today.replace(/-/g, '') + '&type=0', { credentials: 'include' });
      var t = new TextDecoder('euc-kr').decode(await q.arrayBuffer());
      var g = function (n) { var m = t.match(new RegExp(n + '\\s*=\\s*"([^"]*)"')); return m ? m[1] : null; };
      if (g('g_slekind') != null) r = { k: g('g_slekind'), dc: +g('g_dc') || 0, p: +g('g_sdanga') || 0 };
    } catch (e) {}
    return (kindCache[x.code] = r);
  }
  // 컬러 이름: 타매장 재고현황(P04011FR)의 '컬러코드 : 이름' (조회만)
  var colCache = {};
  async function colorName(x) {
    if (colCache[x.code] !== undefined) return colCache[x.code];
    var n = '';
    try {
      var b = new URLSearchParams({ h_act_yn: 'Y', h_colornm: '', txt_sizest: '', txt_styleno: x.code, txt_color: '', txt_size: '', Rdo_Gu: 'A',
        txt_stylename: '', txt_fprice: '', txt_nprice: '', txt_sdate: today });
      var r = await fetch('/mulberry/04_Stock/P04011FR.asp', { method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: b.toString() });
      var d = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html');
      Array.prototype.some.call(d.querySelectorAll('tr'), function (t) {
        if (t.querySelector('tr') || t.cells.length < 10 || !/^\d+$/.test((t.cells[0].textContent || '').trim())) return false;
        var c = (t.cells[1].textContent || '').replace(/\s+/g, ' ').trim();
        if (!c) return false;
        var p = c.split(':'); n = (p[1] || p[0] || '').trim(); return true;
      });
    } catch (e) {}
    if (n && x.color && n.toUpperCase() === x.color.toUpperCase()) n = '';
    return (colCache[x.code] = n);
  }
  function kindTag(x, r) {
    var off = x.fp && x.np < x.fp ? Math.round((1 - x.np / x.fp) * 100) : 0;
    if (r && r.k === '1' && r.dc > 0) return ['p', '기간행사 ' + r.dc + '% → ' + won(r.p)];
    if (r && r.k === '0') return off ? ['n', '정상 (가격조정 ' + off + '%↓)'] : ['n', '정상'];
    if (r && KIND[r.k]) return ['s', KIND[r.k] + (off ? ' ' + off + '%↓' : '')];
    return off ? ['s', '세일 ' + off + '%↓'] : ['n', '정상'];
  }

  // 3) 퀴즈
  var stats = {};
  try { stats = JSON.parse(localStorage.getItem(SK) || '{}') || {}; } catch (e) {}
  var saveStats = function () { try { localStorage.setItem(SK, JSON.stringify(stats)); } catch (e) {} };
  var mode = 'choice', wrongOnly = false, sel = {}, cur = null, opts = [], answered = false, recent = [], qid = 0;
  var ses = { n: 0, ok: 0, st: 0, best: 0 };
  try { mode = localStorage.getItem('sewon_quiz_mode') || 'choice'; } catch (e) {}

  var pre = {};
  items.forEach(function (x) { var k = x.code.slice(0, 2); pre[k] = (pre[k] || 0) + 1; });
  var keys = Object.keys(pre).sort(function (a, b) { return pre[b] - pre[a]; });
  $('[data-chips]').innerHTML = '<button class="chip on" data-k="">전체</button>' + keys.map(function (k) {
    return '<button class="chip" data-k="' + k + '">' + k + ' <span style="opacity:.7">' + pre[k] + '</span></button>';
  }).join('');
  $('[data-chips]').onclick = function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return;
    var k = b.getAttribute('data-k');
    if (!k) sel = {}; else if (sel[k]) delete sel[k]; else sel[k] = 1;
    P.querySelectorAll('[data-k]').forEach(function (x) { var kk = x.getAttribute('data-k'); x.classList.toggle('on', kk ? !!sel[kk] : !Object.keys(sel).length); });
    next();
  };
  function setTop() {
    P.querySelectorAll('[data-mode]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === mode); });
    $('[data-wo]').classList.toggle('on', wrongOnly);
  }
  P.querySelectorAll('[data-mode]').forEach(function (b) {
    b.onclick = function () { mode = b.getAttribute('data-mode'); try { localStorage.setItem('sewon_quiz_mode', mode); } catch (e) {} setTop(); next(); };
  });
  $('[data-wo]').onclick = function () { wrongOnly = !wrongOnly; setTop(); next(); };

  // 가방·지갑을 더 자주 (이름으로 구분, 모르면 품번 앞자리로)
  var BAG = /BAG|TOTE|SHOULDER|CROSSBODY|SATCHEL|BUCKET|BACKPACK|CLUTCH|HOBO|MESSENGER|BRIEFCASE|BAYSWATER|ALEXA|LILY|IRIS|ROXANNE|DARLEY|AMBERLEY|PIMLICO|ISLINGTON|ANTONY|BELTED|REPORTER|BOSTON|CLOVELLY|백|토트|숄더|크로스바디|버킷|백팩|클러치|베이스워터|알렉사|릴리|아이리스|록산/i;
  var WAL = /WALLET|PURSE|CARD|COIN|지갑|카드|코인/i;
  function catW(x) {
    var t = (x.ko || '') + ' ' + (x.name || '');
    if (WAL.test(t)) return 3;
    if (BAG.test(t)) return 3;
    if (!t.trim() && /^(HH|RL|RK)/.test(x.code)) return 2;
    return 1;
  }
  function pool() {
    var ks = Object.keys(sel);
    return items.filter(function (x) { return (!ks.length || sel[x.code.slice(0, 2)]) && (!wrongOnly || (stats[x.code] || {}).last === 0); });
  }
  function pick() {
    var L = pool(); if (!L.length) return null;
    var w = L.map(function (x) {
      var s = stats[x.code] || {}, v = 1 + (s.ng || 0) * 2 - (s.ok || 0) * 0.4;
      if (!s.ok && !s.ng) v += 1; if (s.last === 0) v += 2;
      if (recent.indexOf(x.code) >= 0) v *= L.length > 6 ? 0.02 : 0.3;
      return Math.max(0.2, v) * catW(x);
    });
    var r = Math.random() * w.reduce(function (a, b) { return a + b; }, 0);
    for (var i = 0; i < L.length; i++) { r -= w[i]; if (r <= 0) return L[i]; }
    return L[L.length - 1];
  }
  var rnd = function (p) { return p >= 100000 ? Math.round(p / 10000) * 10000 : Math.round(p / 1000) * 1000; };
  function options(x) {
    var pf = x.code.slice(0, 2), seen = {}, near = [];
    items.forEach(function (o) { if (o.np !== x.np && o.code.slice(0, 2) === pf && !seen[o.np]) { seen[o.np] = 1; near.push(o.np); } });
    near.sort(function (a, b) { return Math.abs(a - x.np) - Math.abs(b - x.np); });
    var out = shuffle(near.slice(0, 6)).slice(0, 3), k = 0;
    while (out.length < 3 && k++ < 80) {
      var v = rnd(x.np * [0.8, 0.85, 0.9, 0.95, 1.05, 1.1, 1.15, 1.2][Math.floor(Math.random() * 8)]);
      if (v > 0 && v !== x.np && out.indexOf(v) < 0) out.push(v);
    }
    return shuffle([x.np].concat(out));
  }
  function sum() {
    var seen = items.filter(function (x) { return stats[x.code]; }).length;
    $('[data-sum]').textContent = '이번에 ' + ses.n + '문제 중 ' + ses.ok + '개 정답' + (ses.n ? ' (' + Math.round(ses.ok / ses.n * 100) + '%)' : '') +
      ' · 연속 ' + ses.st + ' (최고 ' + ses.best + ') · 재고 ' + items.length + '개 품번 중 ' + seen + '개 풀어 봄';
  }
  function next() {
    qid++; answered = false; cur = pick();
    if (cur) { recent.push(cur.code); if (recent.length > 5) recent.shift(); opts = mode === 'choice' ? options(cur) : []; }
    draw();
  }
  function draw() {
    sum();
    if (!cur) { $('[data-body]').innerHTML = '<div style="padding:30px;color:#888">' + (wrongOnly ? '최근에 틀린 품번이 없어요 👍' : '고른 품번에 재고가 없어요') + '</div>'; return; }
    var s = stats[cur.code] || {};
    var title = cur.ko || cur.name || cur.code;
    $('[data-body]').innerHTML = '<div class="wrap"><div class="q">' +
      '<div class="pic"><img src="' + IMG + imgId(cur.code) + '.webp?w=600" alt=""></div>' +
      '<div class="side"><div class="cd">' + esc(cur.code) + ' <span data-col class="cl">' + esc(cur.color || '') + '</span>' +
        ' <span class="st">재고 ' + cur.real + '개</span></div>' +
      '<div class="kd" data-kd>판매구분 확인 중…</div>' +
      '<div class="nm">' + esc(title) + '</div>' +
      (cur.name && cur.name !== title ? '<div class="en">' + esc(cur.name) + '</div>' : '<div class="en"></div>') +
      (mode === 'choice'
        ? '<div class="opts">' + opts.map(function (v, i) { return '<button class="opt" data-v="' + v + '">' + won(v) + '</button>'; }).join('') + '</div>' +
          ''
        : '<input class="inp" data-in inputmode="numeric" placeholder="현재판매가 (125 = 125만원)" autocomplete="off">') +
      '<div class="res" data-res></div>' +
      '<div class="ft"><button class="nx" data-nx>다음 문제 →</button>' +
      '<a class="nx" style="background:#fff" target="_blank" rel="noopener" href="https://www.mulberry.com/kr/search?q=' + encodeURIComponent(cur.code.split('/')[0]) + '">공식몰 상세 ↗</a></div>' +
      ' <span style="color:#888;font-size:12px">답하면 자동으로 넘어가요 · 상세는 새 탭(가격도 나와요)</span>' +
      (s.ok || s.ng ? '<div style="color:#888;font-size:12px;margin-top:8px">이 품번 지금까지 맞힘 ' + (s.ok || 0) + ' / 틀림 ' + (s.ng || 0) + '</div>' : '') +
      '</div></div></div>';
    fit();
    var im = $('.pic img');
    im.onerror = function () { im.parentNode.innerHTML = '공식몰 사진 없음'; };
    if (mode === 'input') setTimeout(function () { var i = $('[data-in]'); if (i) i.focus(); }, 30);
    var q0 = cur, k0 = qid;
    colorName(q0).then(function (n) { var el = $('[data-col]'); if (el && k0 === qid && n) el.textContent = (q0.color ? q0.color + ' ' : '') + n; });
    [60, 400].forEach(function (ms) { setTimeout(function () { if (k0 === qid) fit(); }, ms); });
    kindOf(q0).then(function (r) {
      var el = $('[data-kd]'); if (!el || k0 !== qid) return;
      var t = kindTag(q0, r); el.className = 'kd ' + t[0]; el.textContent = t[1];
    });
  }
  // 사진이 위에 쌓이는 좁은 화면(폰): 스크롤 없이 한 화면에 들어오는 만큼 사진을 최대한 크게
  function fit() {
    var pic = $('.pic'), body = $('[data-body]'); if (!pic || !body) return;
    var side = $('.side');
    if (side && side.getBoundingClientRect().top < pic.getBoundingClientRect().bottom - 5) { pic.style.removeProperty('height'); return; } // 옆으로 나란히(PC)
    pic.style.setProperty('height', '60vh', 'important');
    var over = body.scrollHeight - body.clientHeight;
    var h = Math.max(130, Math.min(pic.getBoundingClientRect().height - over - 4, 460));
    pic.style.setProperty('height', h + 'px', 'important');
  }
  host.addEventListener('resize', function () { if (P.isConnected) fit(); });
  function answer(v) {
    if (answered || !cur) return;
    answered = true;
    var ok = v === cur.np, s = stats[cur.code] || (stats[cur.code] = { ok: 0, ng: 0 });
    if (ok) s.ok++; else s.ng++;
    s.last = ok ? 1 : 0; saveStats();
    ses.n++; if (ok) { ses.ok++; ses.st++; ses.best = Math.max(ses.best, ses.st); } else ses.st = 0;
    P.querySelectorAll('.opt').forEach(function (b) {
      var x = +b.getAttribute('data-v'); b.disabled = true;
      if (x === cur.np) b.classList.add('good'); else if (x === v) b.classList.add('bad');
    });
    var inp = $('[data-in]'); if (inp) inp.readOnly = true;
    var sale = cur.fp && cur.np < cur.fp ? ' <span style="color:#888">(최초가 ' + won(cur.fp) + ' · ' + Math.round((1 - cur.np / cur.fp) * 100) + '%↓)</span>' : '';
    var gap = mode === 'input' && !ok && v != null ? '<br><span style="color:#888">입력 ' + won(v) + ' (' + (v > cur.np ? '+' : '') + (v - cur.np).toLocaleString('ko-KR') + '원)</span>' : '';
    $('[data-res]').innerHTML = (ok ? '<span class="ok">정답! ' + won(cur.np) + '</span>' : '<span class="ng">정답은 ' + won(cur.np) + '</span>') + sale + gap;
    sum();
    var t = qid; setTimeout(function () { if (t === qid && P.isConnected) next(); }, ok ? 1000 : 2300); // 틀리면 정답 볼 시간을 조금 더
  }
  $('[data-body]').addEventListener('click', function (e) {
    var o = e.target.closest('.opt'); if (o) { answer(+o.getAttribute('data-v')); return; }
    if (e.target.closest('[data-nx]')) next();
  });
  function onKey(e) {
    if (!P.isConnected) { D.removeEventListener('keydown', onKey, true); return; }
    if (!cur) return;
    var t = e.target;
    if (t && t.hasAttribute && t.hasAttribute('data-in')) {
      if (e.key === 'Enter') {
        e.preventDefault(); e.stopPropagation();
        if (answered) { next(); return; }
        var n = num(t.value); if (!n) return; if (n < 10000) n *= 10000; answer(n);
      }
      return;
    }
    if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
    if (mode === 'choice' && !answered && /^[1-4]$/.test(e.key)) {
      var b = P.querySelectorAll('.opt')[+e.key - 1]; if (b) { e.preventDefault(); e.stopPropagation(); b.click(); }
    } else if (e.key === 'Enter' && answered) { e.preventDefault(); e.stopPropagation(); next(); }
  }
  D.addEventListener('keydown', onKey, true);
  setTop();
  next();
})();
