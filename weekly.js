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
        '<tr><td style="' + E + '">' + won(L.tot) + ' <button data-c="ly" style="' + B + ';font-size:11px;padding:1px 6px">복사</button></td><td style="' + E + '">' + won(A.tot) + ' <button data-c="ty" style="' + B + ';font-size:11px;padding:1px 6px">복사</button></td><td data-one style="' + E + '">' + gr(A.tot, L.tot) + '</td></tr></table>';

      h += '<div style="font-weight:bold;color:#6b4a9b;margin:10px 0 4px">② 인원 별 요일 매출금액</div><table style="border-collapse:collapse;width:100%"><tr><th style="' + TH + ';text-align:left">성명</th>';
      for (let i = 0; i < 7; i++) h += '<th style="' + TH + '">' + WD[i] + '<br><span style="font-weight:normal;font-size:11px">' + fmt(addD(sun, i)).slice(5) + '</span></th>';
      h += '<th style="' + TH + '">합계</th></tr>';
      const rowH = (n, o, grey) => { let r = '<tr style="border-top:1px solid #eee' + (grey ? ';color:#868e96' : '') + '"><td style="padding:3px 5px;font-weight:bold">' + n + '</td>'; o.day.forEach(v => r += '<td data-one style="' + E + '">' + (v ? won(v) : '') + '</td>'); return r + '<td data-one style="' + E + ';font-weight:bold">' + won(o.a) + '</td></tr>'; };
      names.forEach(n => h += rowH(n, A.g[n] || Z));
      extra.filter(n => A.g[n]).forEach(n => h += rowH(n + ' *', A.g[n], 1));
      h += '</table>';

      h += '<div style="font-weight:bold;color:#6b4a9b;margin:12px 0 4px">③ 인원 별 전년 매출 · 응대 · 티켓 수</div><div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><input data-csin placeholder="업무일지 매출 시트의 이번 주 M~R칸(응대수·영수증수)을 복사해서 여기에 Ctrl+V" style="flex:1 1 100%;width:100%;min-width:0;box-sizing:border-box;height:30px;padding:0 8px;border:1px solid #d8cfe2;border-radius:6px;font-size:12px"></div><div data-csm style="font-size:11px;color:#868e96;margin:-2px 0 6px"></div><table style="border-collapse:collapse;width:100%"><tr><th style="' + TH + ';text-align:left">성명</th><th style="' + TH + '">전년 매출(FY2526)</th><th style="' + TH + '">응대한 고객 수</th><th style="' + TH + '">판매한 티켓 수</th><th style="' + TH + '">CVR</th><th style="' + TH + '">이번 주 매출</th></tr>';
      const rowC = (n, grey) => { const a = A.g[n] || Z, l = L.g[n] || Z; return '<tr style="border-top:1px solid #eee' + (grey ? ';color:#868e96' : '') + '"><td style="padding:3px 5px;font-weight:bold">' + n + (grey ? ' *' : '') + '</td><td data-one style="' + E + '">' + (l.a ? won(l.a) : '') + '</td><td data-one style="' + E + ';text-align:center" data-cs="' + n + '"></td><td data-one style="' + E + ';text-align:center">' + a.t + '</td><td data-one style="' + E + ';text-align:center" data-cv="' + n + '"></td><td data-one style="' + E + '">' + won(a.a) + '</td></tr>'; };
      names.forEach(n => h += rowC(n));
      extra.forEach(n => h += rowC(n, 1));
      h += '</table><div style="color:#666;font-size:11px;margin:6px 0 2px">숫자를 누르면 그 숫자만 복사돼요. 엑셀에서 합쳐진 칸 하나를 누르고 붙여넣으세요 (여러 칸을 한꺼번에 붙이면 합치기가 풀려요)</div>' +
        '<div style="color:#868e96;font-size:11px">티켓 = 직원·날짜·고객별 영수증 1건 (반품만 있는 건 제외, 바이백 포함) · 전년은 같은 요일 기준 364일 전</div>';
      if (extra.length) h += '<div style="color:#868e96;font-size:11px;margin-top:4px">* 엑셀 순서에 없는 이름이라 복사에는 안 들어가요. 넣으려면 위 순서에 추가해 주세요.</div>';
      out.innerHTML = h;

      // 응대수: 업무일지 '매출' 시트에서 붙여넣은 것을 직원별로 더해 그 주에 저장(이 PC에만). 티켓 수는 세원 기준
      const wkey = fmt(sun), CK = 'sewon_wk_cs', csAll = () => { try { return JSON.parse(localStorage.getItem(CK) || '{}') || {}; } catch (e) { return {}; } };
      const csm = (t, bad) => { const e = out.querySelector('[data-csm]'); e.textContent = t; e.style.color = bad ? '#c62828' : '#868e96'; return e; };
      const csOf = () => csAll()[wkey] || null;
      const paintCs = () => {
        const o = csOf(); names.forEach(n => { const c = out.querySelector('[data-cs="' + n + '"]'), v = out.querySelector('[data-cv="' + n + '"]'), t = (A.g[n] || Z).t, k = o ? o.v[n] || 0 : null; if (c) c.textContent = k == null ? '' : k; if (v) v.textContent = k ? Math.round(t / k * 100) + '%' : ''; });
        if (!o) return;
        const df = o.r ? names.filter(n => (o.r[n] || 0) !== (A.g[n] || Z).t).map(n => n + ' 엑셀 ' + (o.r[n] || 0) + ' / 세원 ' + (A.g[n] || Z).t) : [];
        csm('응대 ' + names.reduce((x, n) => x + (o.v[n] || 0), 0) + '명 넣었어요 (' + o.d + '일치). 숫자가 바뀌면 다시 붙여넣으세요.');
        if (o.at) { const a = new Date(o.at), h = a.getHours(), b = host.createElement('b'); b.style.color = '#1a7f37'; b.textContent = '✓ 마지막 붙여넣기 ' + (a.getMonth() + 1) + '/' + a.getDate() + '(' + WD[a.getDay()] + ') ' + (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + p2(a.getMinutes()) + ' · '; out.querySelector('[data-csm]').prepend(b); }
        if (df.length) { const w = host.createElement('div'); w.style.color = '#c62828'; w.textContent = '영수증수가 달라요: ' + df.join(', ') + ' (티켓 수는 세원 숫자로 복사돼요)'; out.querySelector('[data-csm]').appendChild(w); }
      };
      const readCs = text => {
        const N = names.length, isDate = x => (x.trim().match(/^(20\d\d)[-./]\s?(\d{1,2})[-./]\s?(\d{1,2})/) || []).slice(1).map((y, i) => i ? p2(+y) : y).join('-');
        let R = text.replace(/\r/g, '').replace(/\n$/, '').split('\n').map(l => l.split('\t')); if (!N) return '위 엑셀 순서에 직원 이름을 먼저 적어 주세요.';
        const W = Math.max(...R.map(a => a.length)), hd = R.find(a => a.filter(x => /^응대/.test(x.trim())).length >= N); let di = -1, ci = null;
        R.forEach(a => a.forEach((x, i) => { if (di < 0 && isDate(x)) di = i; }));
        if (hd) ci = hd.map((x, i) => /^응대/.test(x.trim()) ? i : -1).filter(i => i >= 0).slice(0, N); // 제목 줄까지 복사
        else if (di >= 0) ci = names.map((_, k) => di + 7 + N + 2 * k); // 날짜(C칸)부터 복사: 매출 칸 뒤가 응대수
        else if (W === 2 * N || W === 2 * N - 1) ci = names.map((_, k) => 2 * k); // M~R
        else if (W === 3 * N) ci = names.map((_, k) => N + 2 * k); // J~R
        else if (W === N) ci = names.map((_, k) => k);
        if (!ci) return 'M~R칸(직원 ' + N + '명의 응대수·영수증수)만 복사해 주세요.';
        if (di >= 0) R = R.filter(a => { const d = isDate(a[di] || ''); return d && d >= wkey && d <= fmt(addD(sun, 6)); }); else R = R.filter(a => a !== hd && !/[가-힣]/.test(a.join('')));
        if (di >= 0 && !R.length) return '고른 주(' + lab(wkey) + '~)의 날짜가 없어요.';
        if (R.length > 7) return '일주일치(7줄)만 복사해 주세요. 지금은 ' + R.length + '줄이에요.';
        if (R.some(a => ci.some(i => !/^\s*(-|\d{1,3})?\s*$/.test(a[i] || '')))) return '응대수 칸이 아닌 것 같아요. 매출 시트의 M~R칸을 복사해 주세요.';
        const v = {}, rc = {}, two = ci.length < 2 || ci[1] - ci[0] === 2; names.forEach((n, k) => { v[n] = R.reduce((x, a) => x + num(a[ci[k]]), 0); rc[n] = R.reduce((x, a) => x + num(a[ci[k] + 1]), 0); });
        const all = csAll(); all[wkey] = { v, r: two ? rc : null, d: R.length, at: Date.now() }; Object.keys(all).sort().slice(0, -20).forEach(k => delete all[k]); try { localStorage.setItem(CK, JSON.stringify(all)); } catch (e) { return '저장하지 못했어요.'; } return '';
      };
      const csin = out.querySelector('[data-csin]');
      // 붙여넣은 직후 2.5초: 입력칸과 응대수 칸을 초록으로 보여 줌 (숫자가 그대로여도 붙은 줄 알게)
      const ph = csin.placeholder; let okT = 0;
      const csOk = ok => { const g = on => { csin.placeholder = on ? '✓ 붙여넣었어요' : ph; csin.style.background = on ? '#e8f5ec' : ''; csin.style.setProperty('border-color', on ? '#1a7f37' : '#d8cfe2', 'important'); out.querySelectorAll('[data-cs]').forEach(c => { c.style.background = on ? '#e8f5ec' : ''; }); }; clearTimeout(okT); g(ok); if (ok) okT = setTimeout(() => g(0), 2500); };
      csin.onpaste = e => { e.preventDefault(); e.stopPropagation(); const er = readCs((e.clipboardData || host.defaultView.clipboardData).getData('text') || ''); csin.value = ''; if (er) { csOk(0); csm(er, 1); } else { paintCs(); csOk(1); } };
      paintCs();
      const data = {
        ly: String(L.tot), ty: String(A.tot)
      };
      out.querySelectorAll('[data-one]').forEach(td => { td.style.cursor = 'pointer'; td.title = '누르면 복사'; td.onclick = () => { const s = td.textContent.trim(), v = s.replace(/,/g, ''); if (/^-?\d+(\.\d+)?%?$/.test(v)) copy(v, td); }; });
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
