// 주간 리포트: 한 주(일~토) 매출을 엑셀 주간 리포트 칸 순서대로 복사
(async () => {
  const PID = 'yn_weekly';
  const T = window.top.document;
  const allDocs = (d, a = []) => { a.push(d); d.querySelectorAll('iframe,frame').forEach(f => { try { f.contentDocument && allDocs(f.contentDocument, a); } catch (x) {} }); return a; };
  const host = allDocs(T).filter(d => d.body && d.body.tagName === 'BODY' && !/Top_Menu|Left_Menu|Calendar|P0\d+FR/i.test(d.location.pathname) && d.location.href !== 'about:blank' && !(d.defaultView.frameElement && d.defaultView.frameElement.tagName === 'IFRAME')).pop() || T;
  const old = host.getElementById(PID); if (old) { old.remove(); return; }

  const isD = v => /^\d{4}-\d\d-\d\d$/.test(v || '');
  const num = v => +(String(v || '0').replace(/[^\d-]/g, '') || 0) || 0;
  const p2 = n => String(n).padStart(2, '0');
  const fmt = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const parseD = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const won = n => n.toLocaleString('ko-KR');
  const WD = '일월화수목금토';
  const lab = s => s.slice(5) + '(' + WD[parseD(s).getDay()] + ')';

  // 기본 주: 토요일이면 이번 주, 아니면 지난주 (회사 기준 일~토)
  const now = new Date(); now.setHours(0, 0, 0, 0);
  let sun = addD(now, -now.getDay());
  if (now.getDay() !== 6) sun = addD(sun, -7);

  let order = '';
  try { order = localStorage.getItem('nvx_emp_order') || ''; } catch (e) {}

  const S = 'font:13px "맑은 고딕",sans-serif;padding:2px 4px;border:1px solid #bbb;border-radius:4px';
  const B = S + ';background:#6b4a9b;color:#fff;border-color:#6b4a9b;cursor:pointer;padding:3px 9px';
  const P = host.createElement('div');
  P.id = PID;
  P.style.cssText = 'position:fixed;top:40px;right:10px;z-index:99999;background:#fff;border:2px solid #6b4a9b;border-radius:8px;padding:12px 14px;font:13px "맑은 고딕",sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.25);max-height:85vh;overflow:auto;width:560px';
  P.innerHTML =
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:14px">주간 리포트</b><span data-x="1" style="cursor:pointer;font-size:16px;padding:0 4px">✕</span></div>' +
    '<div style="display:flex;gap:4px;align-items:center;margin-bottom:6px"><button data-w="-7" style="' + B + '">◀</button><input id="yn_wk_d" type="date" style="' + S + '"><span id="yn_wk_lab" style="color:#555"></span><button data-w="7" style="' + B + '">▶</button><button id="yn_wk_go" style="' + B + '">조회</button></div>' +
    '<div style="display:flex;gap:4px;align-items:center;margin-bottom:10px;font-size:12px;color:#555"><span>엑셀 순서</span><input id="yn_wk_ord" placeholder="이름을 쉼표로 (예: 김정미,송예나,허주현,임도경)" value="' + order + '" style="' + S + ';flex:1;font-size:12px"></div>' +
    '<div id="yn_wk_out"></div>';
  host.body.appendChild(P);
  const $ = id => host.getElementById(id);
  const out = $('yn_wk_out');
  const setWeek = d => { sun = addD(d, -d.getDay()); $('yn_wk_d').value = fmt(sun); $('yn_wk_lab').textContent = '~ ' + lab(fmt(addD(sun, 6))); };
  setWeek(sun);

  async function getRows(sd, ed, st) {
    const q = new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: sd, txt_edate: ed, Txt_StyleNo: '', sel_zone: '', sel_sletype: st });
    const r = await fetch('/mulberry/01_Sale/P01031FR.asp?' + q.toString(), { credentials: 'include' });
    const h = new TextDecoder('euc-kr').decode(await r.arrayBuffer());
    const d = new DOMParser().parseFromString(h, 'text/html');
    return [...d.querySelectorAll('tr')].filter(t => !t.querySelector('table'))
      .map(t => [...t.cells].map(c => c.textContent.replace(/\s+/g, ' ').trim()))
      .filter(c => c.length >= 19 && isD(c[0]));
  }
  async function week(sd, ed) {
    let rows = [];
    for (const st of ['0', '1', '2', '3', '4', '5', '6', '7', '8']) rows = rows.concat(await getRows(sd, ed, st));
    rows = rows.filter(c => c[0] >= sd && c[0] <= ed);
    // 사람별: 요일별 매출, 영수증(사람·날짜·고객 단위, 반품만 있는 건 제외, 바이백 ZAX는 포함), 합계
    const g = {}, get = n => g[n] || (g[n] = { day: [0, 0, 0, 0, 0, 0, 0], a: 0, rc: {} });
    let tot = 0;
    rows.forEach(c => {
      const nm = c[1] || '(미지정)', o = get(nm), a = num(c[18]), q = num(c[15]);
      o.day[parseD(c[0]).getDay()] += a; o.a += a; tot += a;
      const k = c[0] + '|' + (c[9] || c[10] ? c[9] + '|' + c[10] : '비회원');
      const r = o.rc[k] || (o.rc[k] = { sale: 0 });
      if (q > 0 || /^ZAX/i.test(c[3])) r.sale = 1;
    });
    Object.values(g).forEach(o => { o.t = Object.values(o.rc).filter(r => r.sale).length; });
    return { g, tot };
  }
  function copy(s, btn) {
    const done = () => { const t = btn.textContent; btn.textContent = '복사됨 ✓'; setTimeout(() => btn.textContent = t, 1500); };
    const fb = () => { const ta = host.createElement('textarea'); ta.value = s; ta.style.cssText = 'position:fixed;left:-9999px'; host.body.appendChild(ta); ta.select(); try { host.execCommand('copy'); done(); } catch (e) { alert('복사 실패'); } ta.remove(); };
    try { navigator.clipboard.writeText(s).then(done, fb); } catch (e) { fb(); }
  }

  let busy = false;
  async function run() {
    if (busy) return;
    const d0 = $('yn_wk_d').value;
    if (!isD(d0)) { out.innerHTML = '<span style="color:#d6336c">날짜를 확인해 주세요.</span>'; return; }
    setWeek(parseD(d0));
    const sd = fmt(sun), ed = fmt(addD(sun, 6)), lsd = fmt(addD(sun, -364)), led = fmt(addD(sun, -358));
    const ord = $('yn_wk_ord').value.split(/[,\s]+/).map(s => s.trim()).filter(Boolean);
    try { localStorage.setItem('nvx_emp_order', ord.join(',')); } catch (e) {}
    busy = true; out.innerHTML = '판매 내역 조회 중…';
    try {
      const A = await week(sd, ed), L = await week(lsd, led);
      const Z = { day: [0, 0, 0, 0, 0, 0, 0], a: 0, t: 0 };
      const names = ord.length ? ord.slice() : Object.keys(A.g).sort((x, y) => A.g[y].a - A.g[x].a);
      const extra = Object.keys(A.g).concat(Object.keys(L.g)).filter((n, i, a) => !names.includes(n) && a.indexOf(n) === i);
      const E = 'padding:3px 5px;text-align:right', TH = 'padding:3px 5px;background:#f1ecf8';
      const gr = (a, b) => b ? ((a / b - 1) * 100).toFixed(1) + '%' : '-';
      const blank = n => n ? String(n) : '';

      let h = '<div style="font-weight:bold;color:#6b4a9b;margin:4px 0">① 월간 매출 현황 (이번 주 줄)</div>' +
        '<table style="border-collapse:collapse;width:100%;margin-bottom:4px"><tr><th style="' + TH + '">전년 같은 주 ' + lab(lsd) + '~' + lab(led) + '</th><th style="' + TH + '">이번 주 매출</th><th style="' + TH + '">전년대비</th></tr>' +
        '<tr><td style="' + E + '">' + won(L.tot) + ' <button data-c="ly" style="' + B + ';font-size:11px;padding:1px 6px">복사</button></td><td style="' + E + '">' + won(A.tot) + ' <button data-c="ty" style="' + B + ';font-size:11px;padding:1px 6px">복사</button></td><td style="' + E + '">' + gr(A.tot, L.tot) + '</td></tr></table>';

      h += '<div style="font-weight:bold;color:#6b4a9b;margin:10px 0 4px">② 인원 별 요일 매출금액</div><table style="border-collapse:collapse;width:100%"><tr><th style="' + TH + ';text-align:left">성명</th>';
      for (let i = 0; i < 7; i++) h += '<th style="' + TH + '">' + WD[i] + '<br><span style="font-weight:normal;font-size:11px">' + fmt(addD(sun, i)).slice(5) + '</span></th>';
      h += '<th style="' + TH + '">합계</th></tr>';
      const rowH = (n, o, grey) => { let r = '<tr style="border-top:1px solid #eee' + (grey ? ';color:#868e96' : '') + '"><td style="padding:3px 5px;font-weight:bold">' + n + '</td>'; o.day.forEach(v => r += '<td style="' + E + '">' + (v ? won(v) : '') + '</td>'); return r + '<td style="' + E + ';font-weight:bold">' + won(o.a) + '</td></tr>'; };
      names.forEach(n => h += rowH(n, A.g[n] || Z));
      extra.filter(n => A.g[n]).forEach(n => h += rowH(n + ' *', A.g[n], 1));
      h += '</table><div style="display:flex;gap:4px;margin:6px 0 2px">';
      for (let i = 0; i < 7; i++) h += '<button data-c="d' + i + '" style="' + B + '">' + WD[i] + '</button>';
      h += '</div><div style="color:#868e96;font-size:11px">요일 버튼 → 엑셀 그 요일 <b>매출금액</b> 열의 첫 직원 칸 선택 후 Ctrl+V (판매 없는 날은 빈칸)</div>';

      h += '<div style="font-weight:bold;color:#6b4a9b;margin:12px 0 4px">③ 인원 별 전년 매출 · 판매한 티켓 수</div><table style="border-collapse:collapse;width:100%"><tr><th style="' + TH + ';text-align:left">성명</th><th style="' + TH + '">전년 매출(FY2526)</th><th style="' + TH + '">판매한 티켓 수</th><th style="' + TH + '">이번 주 매출</th></tr>';
      const rowC = (n, grey) => { const a = A.g[n] || Z, l = L.g[n] || Z; return '<tr style="border-top:1px solid #eee' + (grey ? ';color:#868e96' : '') + '"><td style="padding:3px 5px;font-weight:bold">' + n + (grey ? ' *' : '') + '</td><td style="' + E + '">' + (l.a ? won(l.a) : '') + '</td><td style="' + E + ';text-align:center">' + a.t + '</td><td style="' + E + '">' + won(a.a) + '</td></tr>'; };
      names.forEach(n => h += rowC(n));
      extra.forEach(n => h += rowC(n, 1));
      h += '</table><div style="display:flex;gap:6px;margin:6px 0 2px"><button data-c="lyp" style="' + B + '">전년 매출 복사</button><button data-c="tk" style="' + B + '">티켓 수 복사</button></div>' +
        '<div style="color:#868e96;font-size:11px">티켓 = 직원·날짜·고객별 영수증 1건 (반품만 있는 건 제외, 바이백 포함) · 전년은 같은 요일 기준 364일 전</div>';
      if (extra.length) h += '<div style="color:#868e96;font-size:11px;margin-top:4px">* 엑셀 순서에 없는 이름이라 복사에는 안 들어가요. 넣으려면 위 순서에 추가해 주세요.</div>';
      out.innerHTML = h;

      const col = f => names.map(n => f(n)).join('\r\n');
      const data = {
        ly: String(L.tot), ty: String(A.tot),
        lyp: col(n => blank((L.g[n] || Z).a)),
        tk: col(n => String((A.g[n] || Z).t))
      };
      for (let i = 0; i < 7; i++) data['d' + i] = col(n => blank((A.g[n] || Z).day[i]));
      out.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => copy(data[b.getAttribute('data-c')], b); });
    } catch (e) {
      out.innerHTML = '<span style="color:#d6336c">오류가 났어요. 세원 로그인을 확인하고 조회를 다시 눌러 주세요.</span>';
    } finally { busy = false; }
  }

  P.onclick = e => {
    const t = e.target;
    if (t.closest('[data-x]')) { P.remove(); return; }
    const w = t.closest('[data-w]');
    if (w) { setWeek(addD(sun, +w.getAttribute('data-w'))); run(); }
  };
  $('yn_wk_go').onclick = run;
  $('yn_wk_d').onchange = () => { setWeek(parseD($('yn_wk_d').value)); };
  run();
})();
