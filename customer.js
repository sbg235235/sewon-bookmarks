// 고객 바로 조회: 이름·전화번호 일부로 세원 고객정보조회(P05021FR)를 조회만 함. 누르면 구매내역 창
// 예전에는 숨은 창에 결과 전체를 그려서 "010"까지만 쳐도 전 고객이 불려 와 엣지가 멈췄음 → 글자로만 받고, 너무 넓은 검색은 막고, 100명까지만 읽음
(function () {
  var ID = 'yn-quick', C = '#6b3d8f', MAX = 100, CAP = 300 * 1024, WAIT = 10000;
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
  var D = host.document, P = D.createElement('div'), I = '#' + ID;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  P.id = ID;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:640px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);box-sizing:border-box;z-index:2147483646;background:#fff;border:2px solid ' + C +
    ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222;text-align:left;display:flex;flex-direction:column;overflow:hidden';
  P.innerHTML = '<style>' + I + ' .li{display:grid;grid-template-columns:minmax(0,1.3fr) 118px 92px 92px minmax(0,1fr);gap:8px;padding:7px 12px;border-bottom:1px solid #eee;cursor:pointer;white-space:nowrap}' +
    I + ' .li:hover{background:#f5effa}' + I + ' .li>*{overflow:hidden;text-overflow:ellipsis}' + I + ' .li span{color:#666;font-size:12px}' + I + ' .li span:last-child{text-align:right}</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="font-size:14px;flex:1">고객 바로 조회</b><span data-x style="cursor:pointer;font-size:18px">✕</span></div>' +
    '<div style="padding:10px 12px 6px"><input data-q autocomplete="off" placeholder="이름 2글자 이상 또는 전화번호 4자리 이상" style="width:100%;box-sizing:border-box;height:38px;padding:0 10px;font:15px \'Malgun Gothic\',sans-serif;border:1px solid #d8cfe2;border-radius:6px">' +
    '<div data-m style="color:#666;font-size:12px;margin-top:6px">누르면 구매내역이 열려요</div></div><div data-l style="overflow:auto"></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); }, Q = $('[data-q]'), M = $('[data-m]'), L = $('[data-l]'), timer = null, run = null, seq = 0, last = '';
  $('[data-x]').onclick = function () { clearTimeout(timer); if (run) run.abort(); P.remove(); };

  // 세원은 번호를 010-1234-5678 모양으로 찾음 → 붙여 쳐도 줄표를 넣어 줌
  function tel(d) {
    if (/^01\d/.test(d)) {
      if (d.length <= 3) return d;
      if (d.length === 10 && d.slice(0, 3) !== '010') return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
      return d.slice(0, 3) + '-' + d.slice(3, 7) + (d.length > 7 ? '-' + d.slice(7, 11) : '');
    }
    return d.length > 4 ? d.slice(0, 4) + '-' + d.slice(4, 8) : d;
  }
  // 검색해도 되는지: 너무 넓으면 이유를 돌려줌 (전 고객이 불려 오는 것 방지)
  function plan(v, enter) {
    v = v.trim(); if (!v) return { no: '누르면 구매내역이 열려요' };
    if (/^[\d\s\-.]+$/.test(v)) {
      var d = v.replace(/\D/g, '');
      if (/^01\d/.test(d) ? d.length < 6 : d.length < (enter ? 3 : 4)) return { no: /^01/.test(d) ? '010 뒤로 3자리 이상 더 넣어 주세요' : '번호를 4자리 이상 넣어 주세요' };
      return { name: '', tel: tel(d) };
    }
    if (/[ㄱ-ㅎㅏ-ㅣ]/.test(v)) return { no: '…' };
    return v.replace(/\s/g, '').length < 2 ? { no: '이름을 2글자 이상 넣어 주세요' } : { name: v, tel: '' };
  }
  var pad = function (n) { return String(n).padStart(2, '0'); }, ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  // 처음 한 번 고객정보조회 화면을 불러 세션만 준비 (화면에 그리지 않음)
  var ready = fetch('/mulberry/05_Cust/ZZ_Main_Frame.asp?menu=02', { credentials: 'include' }).then(function (r) { return r.arrayBuffer(); }).catch(function () {});
  async function load(p, sig) {
    var e = new Date(), s = new Date(); s.setDate(s.getDate() - 7);
    var r = await fetch('/mulberry/05_Cust/P05021FR.asp', { method: 'POST', credentials: 'include', signal: sig, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: enc({
      h_act_yn: 'Y', h_cust_code: '', txt_custnm: p.name, txt_tel: p.tel, Rdo_Gu1: 'Z', txt_edit: '1', txt_sdate: ymd(s), txt_edate: ymd(e), txt_sdate1: ymd(s).slice(5), txt_edate1: ymd(e).slice(5),
      Rdo_Gu2: 'Z', Rdo_Gu3: 'Z', Rdo_Gu4: 'Z', Rdo_Gu5: 'A' }) });
    if (!r.ok) throw new Error(r.status);
    var rd = r.body.getReader(), parts = [], n = 0, cut = false;
    for (;;) { var x = await rd.read(); if (x.done) break; parts.push(x.value); n += x.value.length; if (n > CAP) { cut = true; rd.cancel().catch(function () {}); break; } }
    var buf = new Uint8Array(n), o = 0; parts.forEach(function (b) { buf.set(b, o); o += b.length; });
    var doc = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(buf), 'text/html'), out = [];
    doc.querySelectorAll('tr').forEach(function (tr) {
      if (tr.cells.length < 11 || tr.querySelector('tr')) return;
      var c = Array.prototype.map.call(tr.cells, function (t) { return t.textContent.replace(/\s+/g, ' ').trim(); }), a = tr.querySelector('a[href*="Pop_CustSale"]'), m = a && a.getAttribute('href').match(/Pop_CustSale\(\s*'([^']+)'/);
      if (m) out.push({ id: m[1], code: c[1], name: c[2], hp: c[3].replace(/\s/g, ''), birth: c[7], etc: c[10].replace(/^\/\s*/, '') });
    });
    return { rows: out, cut: cut };
  }
  // 세원은 한글을 EUC-KR로 받음 → 글자표를 한 번 만들어 두고 바꿔 보냄
  var KR = null;
  function kr() {
    if (KR) return KR; KR = {};
    var b = [], at = [], a, t;
    for (a = 0x81; a <= 0xfe; a++) for (t = 0x41; t <= 0xfe; t++) if (t <= 0x5a || (t >= 0x61 && t <= 0x7a) || t >= 0x81) { b.push(a, t, 10); at.push([a, t]); }
    new TextDecoder('euc-kr').decode(new Uint8Array(b)).split('\n').forEach(function (c, i) { if (c.length === 1 && c !== '\ufffd' && !KR[c]) KR[c] = '%' + at[i][0].toString(16) + '%' + at[i][1].toString(16); });
    return KR;
  }
  function enc(o) {
    return Object.keys(o).map(function (k) {
      return k + '=' + Array.from(String(o[k])).map(function (c) { return c.charCodeAt(0) < 128 ? encodeURIComponent(c) : kr()[c] || '?'; }).join('');
    }).join('&');
  }
  async function go(enter) {
    clearTimeout(timer);
    var p = plan(Q.value, enter), key = p.no ? '' : p.name + '|' + p.tel;
    if (p.no) { if (run) run.abort(); last = ''; M.textContent = p.no; L.innerHTML = ''; return; }
    if (key === last && !enter) return;
    last = key;
    if (run) run.abort(); // 새로 치면 앞 검색은 바로 그만둠
    var me = ++seq, ac = run = new AbortController(), late = false, kill = setTimeout(function () { late = true; ac.abort(); }, WAIT);
    M.textContent = '찾는 중…';
    try {
      await ready; if (me !== seq) return;
      var r = await load(p, ac.signal); if (me !== seq || !P.isConnected) return;
      var V = r.rows.slice(0, MAX), many = r.cut || r.rows.length > MAX;
      M.textContent = !V.length ? '찾는 고객이 없어요' : many ? '많아서 앞 ' + V.length + '명만 보여요. 더 넣어서 좁혀 주세요' : V.length + '명 · 누르면 구매내역이 열려요';
      L.innerHTML = V.map(function (x, i) { return '<div class="li" data-n="' + i + '"><b title="' + esc(x.name) + '">' + esc(x.name) + '</b><b>' + esc(x.hp) + '</b><span>' + esc(x.birth) + '</span><span>' + esc(x.code) + '</span><span>' + esc(x.etc) + '</span></div>'; }).join('');
      L.scrollTop = 0; L.onclick = function (e) {
        var b = e.target.closest('[data-n]'); if (!b) return;
        host.open('/mulberry/00_Common/Popup/Pop_CustSale.asp?ps_cust=' + encodeURIComponent(V[+b.dataset.n].id), 'Pop_CustSale', 'width=800,height=400,scrollbars=yes,resizable=yes');
      };
    } catch (e) {
      if (me !== seq || !P.isConnected || (ac.signal.aborted && !late)) return;
      last = ''; L.innerHTML = ''; M.textContent = late ? '세원 응답이 늦어서 멈췄어요. 이름이나 번호를 더 넣어 주세요' : '조회하지 못했어요. 세원 로그인 상태를 확인해 주세요';
    } finally { clearTimeout(kill); }
  }
  Q.oninput = function () { clearTimeout(timer); timer = setTimeout(function () { go(false); }, 500); };
  Q.onkeydown = function (e) { if (e.key === 'Enter' && !e.isComposing) go(true); };
  Q.focus();
})();
