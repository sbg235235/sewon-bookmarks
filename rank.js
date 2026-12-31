// 판매순위: 기간별로 많이 팔린 상품. 세원은 조회만 함(판매 P01031FR · 재고 P04091FR)
// 반품은 빼고, 바이백(ZAX)·수선은 넣지 않음. 달·연도는 회사 회계 기준(4월 1일에 가장 가까운 일요일 시작, 4·5·4주, 일~토)
(async function () {
  var ID = 'sewon_rank', C = '#6b3d8f', RAW = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/', IMG = 'https://images.mulberry.com/i/mulberrygroup/G_';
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
  var D = (host || window).document, P = D.createElement('div'), I = '#' + ID, DAY = 864e5;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var flat = function (s) { return String(s).toLowerCase().replace(/[\s\/\-·()]/g, ''); }, num = function (s) { return +String(s == null ? '' : s).replace(/[^\d-]/g, '') || 0; };
  var fmt = function (x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); };
  var par = function (s) { return new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)); }, add = function (s, n) { var d = par(s); d.setDate(d.getDate() + n); return fmt(d); };
  var gap = function (a, b) { return Math.round((par(b) - par(a)) / DAY); }, isD = function (s) { return /^20\d\d-\d\d-\d\d$/.test(s || ''); }, today = fmt(new Date());
  var md = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10) + '(' + '일월화수목금토'.charAt(par(s).getDay()) + ')'; };

  // 회계 기간
  function fy(y) { var s = y + '-04-01', w = par(s).getDay(); return add(s, w <= 3 ? -w : 7 - w); }
  function fyOf(s) { var y = +s.slice(0, 4); return s >= fy(y) ? fy(y) : fy(y - 1); }
  function month(s) { // 날짜 s가 든 회계 월
    var f = fyOf(s), w = Math.floor(gap(f, s) / 7) + 1, E = [4, 9, 13, 17, 22, 26, 30, 35, 39, 43, 48, 52], i = 0; while (i < 11 && w > E[i]) i++;
    var a = i ? E[i - 1] : 0; return { a: add(f, a * 7), b: i === 11 ? add(fy(+f.slice(0, 4) + 1), -1) : add(f, E[i] * 7 - 1), m: (i + 3) % 12 + 1 };
  }
  var sun = add(today, -par(today).getDay()), M = month(today), L = month(add(M.a, -1));
  var PER = { w: ['이번 주', sun, today], lw: ['지난주', add(sun, -7), add(sun, -1)], m: ['이번 달(' + M.m + '월)', M.a, today], lm: ['지난달(' + L.m + '월)', L.a, L.b], y: ['올해(회계)', fyOf(today), today] };
  var st = gap(M.a, today) >= 14 ? 'm' : 'lm'; // 회계 월이 막 바뀌었으면 지난달부터 보여 줌
  var F = { a: PER[st][1], b: PER[st][2], by: 'q', gr: 'model', k: '', sale: '', no: '', q: '' };
  var GR = { by: [['q', '수량순'], ['a', '금액순']], gr: [['model', '모델별'], ['code', '색상별']], k: [['', '전체'], ['bag', '가방'], ['slg', '지갑·소품'], ['scf', '스카프·모자']], sale: [['', '전체'], ['n', '정상'], ['s', '할인']] };
  var R = null, S = null, V = [], seq = 0, off = {}, N = {}, cache = {}, more = 0;

  P.id = ID;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:760px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);box-sizing:border-box;z-index:2147483646;background:#fff;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.3);font:13px "Malgun Gothic",sans-serif;color:#222;display:flex;flex-direction:column;overflow:hidden';
  var btn = function (g) { return '<span class="gp">' + GR[g].map(function (o) { return '<button data-g="' + g + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</span>'; };
  P.innerHTML = '<style>' + I + ' button{font:12px "Malgun Gothic",sans-serif;cursor:pointer;white-space:nowrap;height:26px;padding:0 10px;border:1px solid ' + C + ';border-radius:13px;background:#fff;color:' + C + '}' + I + ' button.on{background:' + C + ';color:#fff}' + I + ' button:disabled{opacity:.4;cursor:default}' +
    I + ' input{font:13px "Malgun Gothic",sans-serif;border:1px solid #d8cfe2;border-radius:6px;box-sizing:border-box;height:28px;padding:0 6px}' + I + ' .r{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin-top:7px;white-space:nowrap}' + I + ' .gp{display:flex;gap:4px;margin-right:10px}' +
    I + ' table{width:100%;border-collapse:collapse;font-size:13px}' + I + ' th{position:sticky;top:0;z-index:1;background:#f5effa;color:' + C + ';font-size:12px;padding:5px 6px;white-space:nowrap}' + I + ' td{padding:4px 6px;border-bottom:1px solid #eee;white-space:nowrap;text-align:right}' +
    I + ' .c{font:bold 12px Consolas,monospace;color:' + C + '}' + I + ' .n{white-space:normal;word-break:keep-all}' + I + ' .g{color:#777;font-size:12px}' + I + ' img{display:block;width:44px;height:52px;object-fit:contain;background:#f3f1f5;border-radius:4px}</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="font-size:15px;flex:1">판매순위</b><span data-x role="button" style="cursor:pointer;font-size:18px;line-height:1">✕</span></div>' +
    '<div style="padding:1px 12px 8px;border-bottom:1px solid #e5dced"><div class="r">' + Object.keys(PER).map(function (k) { return '<button data-p="' + k + '">' + PER[k][0] + '</button>'; }).join('') + '<input type="date" data-d="a" style="width:118px;margin-left:4px">~<input type="date" data-d="b" style="width:118px"></div>' +
    '<div class="r">' + btn('by') + btn('gr') + btn('k') + '</div><div class="r">' + btn('sale') + '<button data-no>매장 재고 없는 것만</button><input data-q placeholder="상품명 · 품번 검색" style="flex:1;min-width:120px;margin-left:6px"></div></div>' +
    '<div data-out style="flex:1;overflow:auto;min-height:140px"></div>' +
    '<div style="display:flex;align-items:center;gap:8px;padding:7px 12px;border-top:1px solid #e5dced"><span data-n style="flex:1;font-size:12px;color:#555"></span><button data-cp class="on" disabled>엑셀용 복사</button></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); }, each = function (s, f) { Array.prototype.forEach.call(P.querySelectorAll(s), f); };
  $('[data-x]').onclick = function () { P.remove(); };

  var dec = async function (r) { if (!r.ok) throw 0; return new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html'); };
  var txt = function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); };
  function group(c, n, tag) { // 가방 / 지갑·소품 / 스카프·모자
    if (/^V/.test(c) || /SCARF|SQUARE|\bHAT\b|BEANIE|스카프|모자/i.test(n)) return 'scf'; if (/^H/.test(c)) return 'bag';
    if (/^RL/.test(c)) return tag >= 9e5 || /MINI ALEXA/i.test(n) ? 'bag' : 'slg'; return /BAG|TOTE|SHOULDER|CROSSBODY|SATCHEL|BACKPACK|CLUTCH|BAYSWATER|ALEXA|LILY/i.test(n) && !/STRAP|WALLET|PURSE/i.test(n) ? 'bag' : 'slg';
  }
  async function sales(a, b, say) { // c[0]일자 c[3]품번 c[5]상품명 c[11]TAG가 c[12]판매구분 c[15]수량 c[18]실판매금액. 석 달씩 나눠 판매유형 0~8을 모두 합침
    var J = [], s = a, out = [], i = 0, dn = 0; while (s <= b) { var e = add(s, 90); if (e > b) e = b; for (var t = 0; t < 9; t++) J.push([s, e, t]); s = add(e, 1); }
    await Promise.all([0, 1, 2].map(async function () {
      while (i < J.length) {
        var j = J[i++], k = j.join('|'); if (!cache[k] || j[1] >= today) {
          var o = []; (await dec(await fetch('/mulberry/01_Sale/P01031FR.asp?' + new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: j[0], txt_edate: j[1], Txt_StyleNo: '', sel_zone: '', sel_sletype: String(j[2]) }), { credentials: 'include' }))).querySelectorAll('tr').forEach(function (tr) {
            if (tr.cells.length < 19 || tr.querySelector('tr')) return; var c = Array.prototype.map.call(tr.cells, txt), z = c[3].toUpperCase();
            if (!isD(c[0]) || c[0] < j[0] || c[0] > j[1] || /^(ZAX|MBR)/.test(z) || /수선/.test(c[12]) || /REPAIR FEE/i.test(c[5]) || !z) return; // MBR = 수선비
            o.push({ c: z, n: c[5] && c[5] !== c[3] ? c[5] : '', q: num(c[15]), a: num(c[18]), s: /할인|가격인하|균일|MFS|MFO|SPECIAL/i.test(c[12]), k: group(z, c[5], num(c[11])) });
          }); cache[k] = o;
        }
        out.push.apply(out, cache[k]); say(Math.round(++dn / J.length * 100));
      }
    })); return out;
  }
  async function stock() { // 품번별 우리 매장 실재고. 재고 화면을 한 번도 안 열었으면 빈 결과가 와서, 숨은 창으로 준비한 뒤 다시 조회(move.js와 같음)
    var one = async function () {
      var d = await dec(await fetch('/mulberry/04_Stock/P04091FR.asp', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ h_act_yn: 'Y', txt_sizest: '', size_wi: '', txt_G1: '', txt_G2: '', txt_G3: '', txt_G4: '', txt_G5: '', txt_sdate: today, txt_sstyleno: '', txt_sstylename: '', sel_zone: '', chk_jaego: 'Y', txt_PG: '' }).toString() })), o = {}, n = 0;
      d.querySelectorAll('tr[onclick*="Pop_StyleDetail"]').forEach(function (tr) { var c = Array.prototype.map.call(tr.children, txt), k = c[0].toUpperCase(); if (!/^[A-Z]{2}\d{4}\//.test(k)) return; o[k] = (o[k] || 0) + num(c[7]); n++; }); return n ? o : null;
    }, o = await one(); if (o || D.querySelector('iframe[data-sewon-prime]')) return o;
    for (var u of ['/mulberry/ZZ_FRAME/Frame.asp', '/mulberry/04_Stock/ZZ_Main_Frame.asp?menu=02']) await new Promise(function (ok) { var f = D.createElement('iframe'), go = function () { setTimeout(ok, 1500); }; f.style.cssText = 'position:fixed;left:-10000px;top:0;width:1000px;height:700px;border:0'; f.setAttribute('data-sewon-prime', '1'); f.src = u; f.onload = go; setTimeout(go, 12000); D.body.appendChild(f); });
    return one();
  }

  function paint() {
    each('[data-p]', function (b) { var p = PER[b.dataset.p]; b.classList.toggle('on', p[1] === F.a && p[2] === F.b); }); each('[data-g]', function (b) { b.classList.toggle('on', F[b.dataset.g] === b.dataset.v); });
    $('[data-no]').classList.toggle('on', !!F.no); $('[data-no]').disabled = !S; each('[data-d]', function (x) { x.value = F[x.dataset.d]; });
  }
  function draw() {
    if (!R) return; var G = {}, W = F.q.trim().split(/\s+/).map(flat).filter(Boolean), sum = [0, 0], base = function (c) { return c.split('/')[0]; };
    R.forEach(function (x) {
      if ((F.k && x.k !== F.k) || (F.sale && (F.sale === 's') !== x.s)) return; var k = F.gr === 'model' ? base(x.c) : x.c, g = G[k] = G[k] || { k: k, q: 0, a: 0, C: {}, n: {} };
      g.q += x.q; g.a += x.a; g.C[x.c] = (g.C[x.c] || 0) + x.q; if (x.n) g.n[x.n] = (g.n[x.n] || 0) + 1;
    });
    var A = Object.keys(G).map(function (k) { return G[k]; }).filter(function (g) { return g.q > 0; }).sort(function (x, y) { return F.by === 'q' ? y.q - x.q || y.a - x.a : y.a - x.a || y.q - x.q; });
    A.forEach(function (g, i) {
      g.r = i + 1; g.L = Object.keys(g.C).filter(function (c) { return g.C[c] > 0; }).sort(function (x, y) { return g.C[y] - g.C[x]; }); g.top = g.L[0] || g.k;
      g.en = Object.keys(g.n).sort(function (x, y) { return g.n[y] - g.n[x]; })[0] || (N.nm || {})[g.top] || (N.nb || {})[base(g.top)] || ''; g.ko = off[g.top] || ''; if (!g.ko) g.L.some(function (c) { return (g.ko = off[c] || ''); });
      g.st = !S ? null : F.gr === 'model' ? Object.keys(S).reduce(function (s, c) { return s + (base(c) === g.k ? S[c] : 0); }, 0) : S[g.k] || 0; sum[0] += g.q; sum[1] += g.a;
    });
    V = A.filter(function (g) { return (!F.no || (g.st !== null && g.st <= 0)) && (!W.length || W.every(function (w) { return flat([g.k, g.L.join(' '), g.en, g.ko].join('|')).indexOf(w) >= 0; })); });
    var show = V.slice(0, 50 + more), col = function (c) { return c.split('/')[1] || c; };
    $('[data-n]').innerHTML = md(F.a) + ' ~ ' + md(F.b) + ' · <b style="color:' + C + '">' + sum[0].toLocaleString('en-US') + '개 · ' + sum[1].toLocaleString('en-US') + '원</b> · 반품 뺌, 바이백·수선 제외'; $('[data-cp]').disabled = !V.length;
    $('[data-out]').innerHTML = !V.length ? '<div class="g" style="padding:40px 0;text-align:center">' + (R.length ? '조건에 맞는 상품이 없어요.' : '이 기간에는 판매 내역이 없어요. 세원에 로그인돼 있는지도 확인해 주세요.') + '</div>' :
      '<table><tr><th>순위</th><th></th><th style="text-align:left">품번 · 상품명</th><th style="text-align:right">판매</th><th style="text-align:right">금액</th><th style="text-align:right">매장 재고</th></tr>' + show.map(function (g) {
        return '<tr><td style="text-align:center;font-weight:bold;font-size:15px;color:' + (g.r <= 3 ? C : '#777') + '">' + g.r + '</td><td style="width:44px"><img loading="lazy" src="' + IMG + esc(g.top.replace('/', '_')) + '.webp?w=100" alt="" onerror="this.style.visibility=\'hidden\'"></td><td style="text-align:left;white-space:normal"><span class="c">' + esc(g.k) + '</span><div class="n">' + esc([g.en, g.ko].filter(Boolean).join(' · ')) + '</div>' +
          (F.gr === 'model' ? '<div class="g n">' + g.L.slice(0, 5).map(function (c) { return esc(col(c)) + ' ' + g.C[c] + '개'; }).join(' · ') + (g.L.length > 5 ? ' 외 ' + (g.L.length - 5) + '색' : '') + '</div>' : '') + '</td><td><b>' + g.q + '</b>개</td><td>' + g.a.toLocaleString('en-US') + '</td><td>' + (g.st === null ? '<span class="g">-</span>' : g.st > 0 ? g.st + '개' : '<b style="color:#c62828">없음</b>') + '</td></tr>';
      }).join('') + '</table>' + (V.length > show.length ? '<div style="text-align:center;padding:10px"><button data-more>더 보기 (' + (V.length - show.length) + '개 남음)</button></div>' : '');
  }
  async function load() {
    paint(); var me = ++seq, o = $('[data-out]'), fail = function (t) { o.innerHTML = '<div style="padding:40px 0;text-align:center;color:#c62828">' + t + '</div>'; }; R = null; V = []; more = 0; $('[data-cp]').disabled = true; $('[data-n]').textContent = '';
    if (!isD(F.a) || !isD(F.b) || F.a > F.b) return fail('기간을 다시 확인해 주세요.');
    if (gap(F.a, F.b) > 800) return fail('기간은 2년까지 볼 수 있어요.');
    var say = function (p) { if (me === seq) o.innerHTML = '<div class="g" style="padding:40px 0;text-align:center">판매 내역을 모으는 중… ' + p + '%</div>'; }; say(0);
    try { var r = await sales(F.a, F.b, say); if (me !== seq || !P.isConnected) return; R = r; draw(); } catch (e) { if (me === seq) fail('세원 조회가 안 됐어요. 로그인을 확인하고 다시 열어 주세요.'); }
  }
  P.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p) { F.a = PER[b.dataset.p][1]; F.b = PER[b.dataset.p][2]; load(); }
    else if (b.dataset.g) { F[b.dataset.g] = b.dataset.v; more = 0; paint(); draw(); $('[data-out]').scrollTop = 0; }
    else if (b.hasAttribute('data-no')) { F.no = F.no ? '' : '1'; more = 0; paint(); draw(); }
    else if (b.hasAttribute('data-more')) { more += 50; draw(); }
    else if (b.hasAttribute('data-cp')) {
      var t = [['순위', '품번', '상품명', '판매수량', '금액', '매장재고'].join('\t')].concat(V.map(function (g) { return [g.r, g.k, [g.en, g.ko].filter(Boolean).join(' · '), g.q, g.a, g.st === null ? '' : g.st].join('\t'); })).join('\n'), a = D.createElement('textarea'), ok = false;
      a.value = t; a.style.cssText = 'position:fixed;top:0;left:-9999px'; D.body.appendChild(a); a.select(); try { ok = D.execCommand('copy'); } catch (x) {} a.remove(); b.textContent = ok ? '복사됨 ✓' : '복사가 안 됐어요'; setTimeout(function () { b.textContent = '엑셀용 복사'; }, 1500);
    }
  });
  $('[data-q]').oninput = function () { F.q = this.value; more = 0; draw(); };
  each('[data-d]', function (x) { x.onchange = function () { F[x.dataset.d] = x.value; load(); }; });
  load();
  try { N = JSON.parse(localStorage.getItem('sewon_names') || '{}') || {}; } catch (e) {}
  try { if (!window.sewonOfficial) (0, eval)(await (await fetch(RAW + 'siblings.js?t=' + Date.now(), { cache: 'no-store' })).text()); off = (await window.sewonOfficial()).byCode; draw(); } catch (e) {}
  try { S = await stock(); } catch (e) {} if (P.isConnected) { $('[data-no]').disabled = !S; draw(); }
})();
