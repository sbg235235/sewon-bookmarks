// 프로모션 미리보기: 본사에서 받은 엑셀(라인리스트·매장재고)을 끌어다 놓으면 곧 시작할 할인만 사진으로 추려 보여 줌
// 엑셀 내용은 이 PC에서만 읽고 저장(localStorage) — 시작 전 행사 내용이므로 코드·저장소에 넣지 말 것. 세원은 재고 조회만 함
(async function () {
  var ID = 'sewon_promo', KEY = 'sewon_promo_list', C = '#6b3d8f', IMG = 'https://images.mulberry.com/i/mulberrygroup/';
  var LIB = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', SRI = 'sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw';
  var KIND = { new: ['새로 추가', '#1a7f37'], keep: ['계속 할인', '#1c6fb8'], back: ['정가로', '#b85c00'] };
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
  var D = host.document;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var num = function (s) { return +String(s == null ? '' : s).replace(/[^\d.-]/g, '') || 0; };
  var won = function (n) { return Math.round(n || 0).toLocaleString('ko-KR'); };

  var P = D.createElement('div');
  P.id = ID;
  P.style.cssText = 'position:fixed;inset:12px;z-index:2147483646;background:#faf8fc;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);' +
    'font:13px "Malgun Gothic",sans-serif;color:#222;display:flex;flex-direction:column;overflow:hidden';
  var I = '#' + ID;
  P.innerHTML = '<style>' +
    I + ' button{font:12px "Malgun Gothic",sans-serif;cursor:pointer}' +
    I + ' .chip{border:1px solid ' + C + ';background:#fff;color:' + C + ';border-radius:13px;height:26px;padding:0 10px;white-space:nowrap}' + I + ' .chip.on{background:' + C + ';color:#fff}' +
    I + ' .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;padding:10px 12px}' +
    I + ' .card{background:#fff;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.1);overflow:hidden;position:relative}' +
    I + ' .card img{display:block;width:100%;aspect-ratio:4/5;object-fit:contain;background:#f3f1f5}' +
    I + ' .card .b{padding:6px 8px;line-height:1.45}' + I + ' .card .c{font:bold 12px Consolas,monospace;color:' + C + '}' +
    I + ' .nm{color:#555;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    I + ' .q{position:absolute;top:6px;right:6px;background:' + C + ';color:#fff;border-radius:10px;padding:1px 8px;font-weight:bold}' + I + ' .q.z{background:#aaa}' +
    I + ' .k{position:absolute;top:6px;left:6px;color:#fff;border-radius:10px;padding:1px 8px;font:bold 11px/16px "Malgun Gothic",sans-serif}' +
    I + ' .old{color:#999;text-decoration:line-through;font-size:12px}' + I + ' .pr{color:#c62828;font-weight:bold}' +
    I + ' .drop{margin:24px;padding:48px 20px;border:2px dashed ' + C + ';border-radius:10px;background:#fff;text-align:center;line-height:1.9;color:#555}' +
    I + '.over .drop,' + I + '.over [data-body]{background:#f5effa}' + I + ' .note{padding:8px 12px 0;color:#666;font-size:12px}' +
    '</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap"><b style="font-size:15px">프로모션 미리보기</b><span data-sum style="opacity:.9"></span><span style="flex:1"></span>' +
    '<select data-st style="border:0"><option value="">전국 상품</option><option value="1">우리 매장 상품만</option></select>' +
    '<button data-xl data-open style="border:0;background:#fff;color:' + C + '">엑셀 불러오기</button><button data-xl data-save style="border:0;background:#fff;color:' + C + '">⬇ 목록 받기</button><button data-xl data-clear style="border:0;background:#fff;color:' + C + '">목록 비우기</button>' +
    '<button data-x style="border:0;background:none;color:#fff;font-size:18px">✕</button><input data-file type="file" accept=".xls,.xlsx" style="display:none"></div>' +
    '<div data-chips style="padding:6px 10px;border-bottom:1px solid #e5dced;background:#fff"></div><div data-body style="flex:1;overflow:auto"></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); };
  $('[data-x]').onclick = function () { P.remove(); };

  function lib() {
    if (host.XLSX) return Promise.resolve(host.XLSX);
    return new Promise(function (ok, no) {
      var s = D.createElement('script'); s.src = LIB; s.integrity = SRI; s.crossOrigin = 'anonymous';
      s.onload = function () { host.XLSX ? ok(host.XLSX) : no('x'); }; s.onerror = function () { no('엑셀 읽는 도구를 받지 못했어요. 인터넷 연결을 확인해 주세요.'); };
      D.head.appendChild(s);
    });
  }
  // 엑셀 → 상품 목록. 칸 위치가 바뀌어도 제목 글자로 찾음 (숨긴 줄도 읽음)
  function parse(X, buf) {
    var wb = X.read(buf, { type: 'array' }), out = [], seen = {};
    wb.SheetNames.forEach(function (sn) {
      var R = X.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: '' }), h = -1;
      for (var i = 0; i < Math.min(R.length, 30) && h < 0; i++) if (R[i].some(function (v) { return String(v).trim() === 'Product'; })) h = i;
      if (h < 0) return;
      var T = R[h].map(function (v) { return String(v).replace(/\s+/g, ' ').trim(); });
      var col = function () { for (var k = 0; k < arguments.length; k++) for (var j = 0; j < T.length; j++) if (arguments[k] instanceof RegExp ? arguments[k].test(T[j]) : T[j] === arguments[k]) return j; return -1; };
      var c = { code: col('Product'), name: col('Product Description'), color: col('Colour Short Desc', '색상명'), rrp: col(/^\d\dS\d RRP$/, '현재가', '택가'),
        price: col(/^Promo\.* RRP$/, '프로모션가'), promo: col('Promo.', '비고'), back: col('Promo. Comments'), memo: col('Comments') };
      if (c.promo < 0) return;
      R.slice(h + 1).forEach(function (r) {
        var g = function (k) { return c[k] < 0 ? '' : r[c[k]]; }, code = String(g('code')).trim().toUpperCase(), t = String(g('promo')), back = /back to fp/i.test(String(g('back')));
        if (!/^[A-Z]{2}\d{4}\/\w+$/.test(code) || seen[code]) return;
        var dates = t.match(/\d{1,2}\/\d{1,2}(?=\s*(\([^)]*\))?\s*~)/g), pc = t.match(/\d+(?=\s*%)/g), rrp = num(g('rrp')), price = num(g('price'));
        if (!back && !(dates && (pc || price))) return;
        var pct = pc ? +pc[pc.length - 1] : 0;
        if (!price && pct) price = rrp * (1 - pct / 100);
        if (!pct && rrp) pct = Math.round((1 - price / rrp) * 100);
        seen[code] = 1;
        out.push({ code: code, name: String(g('name')).replace(/\s+/g, ' ').trim(), color: String(g('color')).trim(), rrp: rrp, price: back ? rrp : price, pct: back ? 0 : pct,
          start: back ? '' : dates[dates.length - 1], kind: back ? 'back' : /유지/.test(String(g('memo'))) ? 'keep' : 'new' });
      });
    });
    return out.filter(function (x) { return x.kind !== 'back'; }).concat(out.filter(function (x) { return x.kind === 'back'; })); // 할인 상품 먼저, 정가로 돌아가는 상품은 뒤에
  }

  // 전 매장 실재고 (타매장 재고현황 P04011FR, 품번마다 조회만 · 4개씩). 품번 조회의 '전체 실재고'와 같은 값
  var tot = {}, totJob = 0;
  async function loadTot() {
    var me = ++totJob, L = data.items.filter(function (x) { return !tot[x.code]; }), k = 0, n = new Date(), p2 = function (v) { return String(v).padStart(2, '0'); };
    await Promise.all([0, 1, 2, 3].map(async function () {
      while (k < L.length && me === totJob && P.isConnected) {
        var c = L[k++].code;
        try {
          var r = await fetch('/mulberry/04_Stock/P04011FR.asp', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ h_act_yn: 'Y', h_colornm: '', txt_sizest: '', txt_styleno: c, txt_color: '', txt_size: '', Rdo_Gu: 'A', txt_stylename: '', txt_fprice: '', txt_nprice: '',
              txt_sdate: n.getFullYear() + '-' + p2(n.getMonth() + 1) + '-' + p2(n.getDate()) }).toString() });
          var d = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html'), o = { n: 0, by: {} }, got = false;
          d.querySelectorAll('tr').forEach(function (tr) {
            var v = Array.prototype.map.call(tr.cells, function (t) { return t.textContent.trim(); });
            if (v.length < 10 || !/^\d+$/.test(v[0])) return;
            got = true; var q = num(v[9]); if (q > 0) { o.n += q; o.by[v[4]] = (o.by[v[4]] || 0) + q; }
          });
          if (got) { tot[c] = o; P.querySelectorAll('[data-t="' + c + '"]').forEach(function (e) { e.outerHTML = totTag(c); }); P.querySelectorAll('[data-q="' + c + '"]').forEach(function (e) { e.outerHTML = badge(c); }); }
        } catch (e) {}
      }
    }));
    if (me === totJob && P.isConnected) sum();
  }
  // 사진 위 동그라미 = 전국 재고
  function badge(c) { var o = tot[c]; return '<span data-q="' + esc(c) + '" title="전국 재고" class="q' + (o && !o.n ? ' z' : '') + '">' + (o ? o.n : '…') + '</span>'; }
  function totTag(c) {
    var o = tot[c], q = stock ? stock[c] || 0 : '-';
    return '<div data-t="' + esc(c) + '" style="font-size:12px;color:#444"' + (o ? ' title="' + esc(Object.keys(o.by).map(function (k) { return k + ' ' + o.by[k]; }).join(' · ') || '재고 없음') + '"' : '') + '>전국 <b>' + (o ? o.n : '…') + '</b> · 우리 <b>' + q + '</b></div>';
  }
  var data = null, stock = null, kind = '', shown = [];
  function sum() {
    var starts = data.items.map(function (x) { return x.start; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }), done = shown.length && shown.every(function (x) { return tot[x.code]; });
    $('[data-sum]').textContent = starts.join(', ') + '부터 · ' + shown.length + '개 품번' + (done ? ' · 전국 재고 ' + won(shown.reduce(function (s, x) { return s + tot[x.code].n; }, 0)) + '개' : '') +
      (stock ? ' · 우리 ' + won(shown.reduce(function (s, x) { return s + (stock[x.code] || 0); }, 0)) + '개' : '');
  }
  try { data = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  function msg(t, bad) { $('[data-body]').innerHTML = '<div class="drop"' + (bad ? ' style="color:#c62828"' : '') + '>' + t + '</div>'; }
  async function read(f) {
    if (!f) return;
    msg('<b>' + esc(f.name) + '</b> 읽는 중…');
    try {
      var X = await lib(), L = parse(X, new Uint8Array(await f.arrayBuffer()));
      if (!L.length) return msg('이 엑셀에서 프로모션 상품을 찾지 못했어요.<br>"Product"와 "Promo." 또는 "비고" 칸이 있는 파일인지 확인해 주세요.', true);
      data = { file: f.name, items: L }; kind = '';
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
      draw(); if (stock !== null) loadTot();
    } catch (e) { msg(esc(typeof e === 'string' ? e : '엑셀을 읽지 못했어요. 파일이 잠겨 있거나 손상됐는지 확인해 주세요.'), true); }
  }
  // 정가로 돌아가는 날 = 같은 파일의 새 프로모션 시작일 (엑셀에는 따로 안 적혀 있음). 시작일이 여러 개면 알 수 없어 비움
  function when(x) {
    if (x.start) return x.start;
    var a = data.items.map(function (y) { return y.start; }).filter(function (v, i, r) { return v && r.indexOf(v) === i; });
    return a.length === 1 ? a[0] : '';
  }
  function list() {
    var only = $('[data-st]').value && stock;
    return data.items.filter(function (x) { return !only || (stock[x.code] || 0) > 0; });
  }
  // 처음 화면은 할인 상품만. 정가로 돌아가는 상품은 '정가로'를 눌렀을 때만
  function pick(L) { return L.filter(function (x) { return kind ? x.kind === kind : x.kind !== 'back'; }); }
  function draw() {
    if (!data) { $('[data-chips]').innerHTML = ''; $('[data-sum]').textContent = ''; return msg('<b style="font-size:15px;color:' + C + '">본사에서 받은 엑셀을 여기에 끌어다 놓으세요</b><br>또는 위의 [엑셀 불러오기]를 누르세요. 내용은 이 PC에만 저장돼요.'); }
    var L = list(), n = { '': L.filter(function (x) { return x.kind !== 'back'; }).length };
    L.forEach(function (x) { n[x.kind] = (n[x.kind] || 0) + 1; });
    if (kind && !n[kind]) kind = '';
    $('[data-chips]').innerHTML = [['', '할인 전체']].concat(Object.keys(KIND).map(function (k) { return [k, KIND[k][0]]; })).map(function (k) {
      return '<button class="chip' + (k[0] === kind ? ' on' : '') + '" data-k="' + k[0] + '">' + k[1] + ' ' + (n[k[0]] || 0) + '</button>'; }).join('');
    var V = pick(L);
    shown = V; sum();
    $('[data-body]').innerHTML = '<div class="note">' + esc(data.file) + (stock ? '' : stock === null ? ' · 세원 재고 불러오는 중…' : ' · 세원 재고를 불러오지 못해 전체를 보여 줘요') + '</div>' +
      (V.length ? '<div class="grid">' + V.map(function (x) {
        var k = KIND[x.kind];
        return '<div class="card">' + badge(x.code) + '<span class="k" style="background:' + k[1] + '">' + k[0] + (when(x) ? ' ' + esc(when(x)) : '') + '</span>' +
          '<img loading="lazy" src="' + IMG + 'G_' + esc(x.code.replace('/', '_')) + '.webp?w=300" alt=""><div class="b"><div class="c">' + esc(x.code) + '</div>' +
          '<div class="nm" title="' + esc(x.name) + '">' + esc(x.name) + '</div><div class="nm">' + esc(x.color) + '</div>' + totTag(x.code) +
          (x.kind === 'back' ? '<div>' + (when(x) ? esc(when(x)) + '부터 ' : '') + '정가</div><div><b>' + won(x.rrp) + '원</b></div>' : '<div class="old">' + won(x.rrp) + '원</div><div class="pr">' + won(x.price) + '원 · ' + x.pct + '%</div>') + '</div></div>';
      }).join('') + '</div>' : '<div class="drop">해당하는 상품이 없어요.</div>');
  }
  $('[data-chips]').onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) { kind = b.dataset.k; draw(); } };
  $('[data-st]').onchange = function () { if (data) draw(); };
  $('[data-open]').onclick = function () { $('[data-file]').click(); };
  // 목록 비우기: 이 PC에 저장된 엑셀 목록만 지움 (세원에는 영향 없음). 두 번 눌러야 지워짐
  var clr = 0;
  $('[data-clear]').onclick = function () {
    var b = this, reset = function () { clearTimeout(clr); clr = 0; b.textContent = '목록 비우기'; };
    if (!data) return;
    if (!clr) { b.textContent = '한 번 더 누르면 비워요'; clr = setTimeout(reset, 4000); return; }
    reset(); totJob++;
    try { localStorage.removeItem(KEY); } catch (e) {}
    data = null; kind = ''; shown = []; draw();
  };
  $('[data-file]').onchange = function () { read(this.files[0]); this.value = ''; };
  P.addEventListener('dragover', function (e) { e.preventDefault(); P.classList.add('over'); });
  P.addEventListener('dragleave', function (e) { if (!P.contains(e.relatedTarget)) P.classList.remove('over'); });
  P.addEventListener('drop', function (e) { e.preventDefault(); P.classList.remove('over'); read(e.dataTransfer.files[0]); });
  $('[data-save]').onclick = async function () {
    if (!data) return;
    var b = this, V = pick(list());
    try {
      var X = await lib(), ws = X.utils.aoa_to_sheet([['구분', '적용일', '품번', '제품명', '색상', '정가', '할인율', '프로모션가', '우리 재고', '전국 재고']].concat(V.map(function (x) {
        return [KIND[x.kind][0], when(x), x.code, x.name, x.color, x.rrp, x.pct / 100, x.price, stock ? stock[x.code] || 0 : '', tot[x.code] ? tot[x.code].n : '']; })));
      V.forEach(function (x, i) { ['F', 'H'].forEach(function (c) { ws[c + (i + 2)].z = '#,##0'; }); ws['G' + (i + 2)].z = '0%'; });
      ws['!cols'] = [10, 8, 18, 42, 20, 12, 8, 12, 9, 9].map(function (w) { return { wch: w }; });
      var wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, '프로모션'); X.writeFile(wb, '프로모션_미리보기.xlsx');
      b.textContent = '받았어요 ✓';
    } catch (e) { b.textContent = '받기 실패'; }
    setTimeout(function () { b.textContent = '⬇ 목록 받기'; }, 2000);
  };
  draw();
  // 세원 우리 매장 실재고 (조회만)
  try {
    var n = new Date(), p2 = function (v) { return String(v).padStart(2, '0'); };
    var res = await fetch('/mulberry/04_Stock/P04091FR.asp', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ h_act_yn: 'Y', txt_sizest: '', size_wi: '', txt_G1: '', txt_G2: '', txt_G3: '', txt_G4: '', txt_G5: '', txt_sdate: n.getFullYear() + '-' + p2(n.getMonth() + 1) + '-' + p2(n.getDate()),
        txt_sstyleno: '', txt_sstylename: '', sel_zone: '', chk_jaego: 'Y', txt_PG: '' }).toString() });
    var doc = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await res.arrayBuffer()), 'text/html'), S = {};
    doc.querySelectorAll('tr[onclick*="Pop_StyleDetail"]').forEach(function (tr) { var k = tr.children[0].textContent.trim().toUpperCase(); S[k] = (S[k] || 0) + num(tr.children[7].textContent); });
    stock = Object.keys(S).length ? S : false;
  } catch (e) { stock = false; }
  if (P.isConnected && data) { draw(); loadTot(); }
})();
