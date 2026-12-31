// 판매 내역 복사: 기간 판매를 영수증(날짜·직원·고객) 단위로 모아 '매장 일일 노트'에 붙여넣을 줄로 복사
// 상품명·판매구분·수량·금액·신규/기존(가입일 = 판매일이면 신규). 고객명은 가운데 글자를 가리고, 연락처는 넣지 않음.
(async () => {
  const PID = 'yn_salelist';
  const T = window.top.document;
  const allDocs = (d, a = []) => { a.push(d); d.querySelectorAll('iframe,frame').forEach(f => { try { f.contentDocument && allDocs(f.contentDocument, a); } catch (x) {} }); return a; };
  const host = allDocs(T).filter(d => d.body && d.body.tagName === 'BODY' && !/Top_Menu|Left_Menu|Calendar|P0\d+FR/i.test(d.location.pathname) && d.location.href !== 'about:blank' && !(d.defaultView.frameElement && d.defaultView.frameElement.tagName === 'IFRAME')).pop() || T;
  const old = host.getElementById(PID); if (old) { old.remove(); return; }

  const isD = v => /^\d{4}-\d\d-\d\d$/.test(v || '');
  const num = v => +(String(v || '0').replace(/[^\d-]/g, '') || 0) || 0;
  const digits = v => String(v || '').replace(/\D/g, '');
  const p2 = n => String(n).padStart(2, '0');
  const fmt = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const parseD = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const won = n => n.toLocaleString('ko-KR');
  const WD = '일월화수목금토';
  const lab = s => s + '(' + WD[parseD(s).getDay()] + ')';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mask = n => { n = String(n || '').trim(); if (!n) return '비회원'; if (n.length <= 2) return n[0] + '*'; return n[0] + '*'.repeat(n.length - 2) + n[n.length - 1]; };

  // 기본 기간: 토요일이면 이번 주, 아니면 지난주 (회사 기준 일~토) — 주간 리포트와 같음
  const now = new Date(); now.setHours(0, 0, 0, 0);
  let sun = addD(now, -now.getDay());
  if (now.getDay() !== 6) sun = addD(sun, -7);

  const S = 'font:13px "맑은 고딕",sans-serif;padding:2px 4px;border:1px solid #bbb;border-radius:4px';
  const B = S + ';background:#6b4a9b;color:#fff;border-color:#6b4a9b;cursor:pointer;padding:3px 9px';
  const P = host.createElement('div');
  P.id = PID;
  P.style.cssText = 'position:fixed;top:40px;right:10px;z-index:99999;background:#fff;border:2px solid #6b4a9b;border-radius:8px;padding:12px 14px;font:13px "맑은 고딕",sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.25);max-height:85vh;overflow:auto;width:600px';
  P.innerHTML =
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:14px">판매 내역 복사 <span style="font-weight:normal;color:#868e96;font-size:12px">· 매장 일일 노트용</span></b><span data-x="1" style="cursor:pointer;font-size:16px;padding:0 4px">✕</span></div>' +
    '<div style="display:flex;gap:4px;align-items:center;margin-bottom:10px"><input id="yn_sl_s" type="date" style="' + S + '"> ~ <input id="yn_sl_e" type="date" style="' + S + '"><button data-w="-7" style="' + B + '">◀ 주</button><button data-w="7" style="' + B + '">주 ▶</button><button id="yn_sl_go" style="' + B + '">조회</button></div>' +
    '<div style="display:flex;gap:6px;align-items:center;margin-bottom:10px"><button id="yn_sl_buy" style="' + B + '">구매내역 복사</button><span id="yn_sl_bm" style="color:#868e96;font-size:11px">비구매 시트 구매 체크용 · 최근 90일 · 연락처 포함</span></div>' +
    '<div id="yn_sl_out"></div>';
  host.body.appendChild(P);
  const $ = id => host.getElementById(id);
  const out = $('yn_sl_out');
  const setWeek = d => { sun = addD(d, -d.getDay()); $('yn_sl_s').value = fmt(sun); $('yn_sl_e').value = fmt(addD(sun, 6)); };
  setWeek(sun);

  // 품번별 판매현황 (주간 리포트와 같은 조회) — c[0]일자 c[1]직원 c[3]품번 c[5]상품명 c[9]고객 c[10]연락처 c[12]판매구분 c[15]수량 c[18]금액
  async function getRows(sd, ed, st) {
    const q = new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: sd, txt_edate: ed, Txt_StyleNo: '', sel_zone: '', sel_sletype: st });
    const r = await fetch('/mulberry/01_Sale/P01031FR.asp?' + q.toString(), { credentials: 'include' });
    const h = new TextDecoder('euc-kr').decode(await r.arrayBuffer());
    const d = new DOMParser().parseFromString(h, 'text/html');
    return [...d.querySelectorAll('tr')].filter(t => !t.querySelector('table'))
      .map(t => [...t.cells].map(c => c.textContent.replace(/\s+/g, ' ').trim()))
      .filter(c => c.length >= 19 && isD(c[0]));
  }

  // 가입일 (신규/기존 구분 북마크와 같은 방식: 보이지 않는 창에서 고객 조회)
  async function waitRows(win, key, ok) {
    const r = win.document;
    allDocs(r).forEach(d => { if (d.location.href.includes(key)) d.__ynOld = 1; });
    win.sbCheck('S');
    for (let i = 0; i < 80; i++) {
      await sleep(400);
      const d = allDocs(r).find(d => d.location.href.includes(key) && !d.__ynOld);
      if (d && d.readyState === 'complete' && d.body) {
        const rows = [...d.querySelectorAll('tr')].filter(t => !t.querySelector('table')).map(t => [...t.cells].map(c => c.innerText.trim())).filter(ok);
        if (rows.length || /조회된 정보가 없습니다/.test(d.body.innerText)) return rows;
      }
    }
    return null;
  }
  async function joinDates(sd, ed) {
    const f = host.createElement('iframe');
    f.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px';
    f.src = '/mulberry/05_Cust/ZZ_Main_Frame.asp?menu=02';
    host.body.appendChild(f);
    await new Promise(r => f.onload = r);
    try {
      const fm = f.contentDocument.forms.fm;
      const radio = (n, v) => [...fm.elements].filter(e => e.name === n).forEach(e => e.checked = e.value === v);
      radio('Rdo_Gu1', 'A'); radio('Rdo_Gu5', 'A');
      fm.txt_sdate.value = sd; fm.txt_edate.value = ed;
      const rows = await waitRows(f.contentWindow, 'P05021FR', t => t.length > 8 && /^\d+$/.test(t[0]));
      if (!rows) return null;
      const m = {}; rows.forEach(t => { m[digits(t[3])] = t[6]; }); return m;
    } finally { f.remove(); }
  }

  function copy(s, btn) {
    const done = () => { const t = btn.textContent; btn.textContent = '복사됨 ✓'; setTimeout(() => btn.textContent = t, 1500); };
    const fb = () => { const ta = host.createElement('textarea'); ta.value = s; ta.style.cssText = 'position:fixed;left:-9999px'; host.body.appendChild(ta); ta.select(); try { host.execCommand('copy'); done(); } catch (e) { alert('복사 실패'); } ta.remove(); };
    try { navigator.clipboard.writeText(s).then(done, fb); } catch (e) { fb(); }
  }

  let busy = false;
  async function run() {
    if (busy) return;
    const sd = $('yn_sl_s').value, ed = $('yn_sl_e').value;
    if (!isD(sd) || !isD(ed) || sd > ed) { out.innerHTML = '<span style="color:#d6336c">기간을 다시 확인해 주세요.</span>'; return; }
    busy = true; out.innerHTML = '판매 내역 조회 중…';
    try {
      let rows = [];
      for (const st of ['0', '1', '2', '3', '4', '5', '6', '7', '8']) rows = rows.concat(await getRows(sd, ed, st));
      rows = rows.filter(c => c[0] >= sd && c[0] <= ed);
      if (!rows.length) { out.innerHTML = '이 기간에는 판매 내역이 없어요.'; return; }
      out.innerHTML = '가입일 확인 중 (신규/기존)…';
      let jd = null; try { jd = await joinDates(sd, ed); } catch (e) {}

      // 영수증 = 날짜·직원·고객 단위
      const rc = {};
      rows.forEach(c => {
        const ph = digits(c[10]);
        const k = c[0] + '|' + c[1] + '|' + (c[9] || ph ? c[9] + '|' + ph : '비회원');
        const o = rc[k] || (rc[k] = { d: c[0], emp: c[1] || '-', nm: c[9], ph, items: [], q: 0, a: 0 });
        const q = num(c[15]), a = num(c[18]);
        o.items.push({ code: c[3], name: c[5] && c[5] !== c[3] ? c[5] : '', gb: c[12] || '', q, bb: /^ZAX/i.test(c[3]) });
        o.q += q; o.a += a;
      });
      const list = Object.values(rc).sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0);
      list.forEach(o => {
        const j = o.ph && jd ? jd[o.ph] : '';
        o.t = !o.nm && !o.ph ? '비회원' : !jd ? '' : j ? (j === o.d ? '신규' : '기존') : '확인필요';
        o.ret = o.q < 0 && !o.items.some(i => i.bb);
      });

      const itemTxt = i => (i.bb ? '바이백 ' : '') + (i.name || '') + (i.name ? '(' + i.code + ')' : i.code) + (i.gb ? ' ' + i.gb : '') + ' ' + i.q + '개';
      const line = o => [lab(o.d), o.emp, mask(o.nm), o.ret ? '반품' : (o.t || '-'), o.items.map(itemTxt).join(' + '), won(o.a) + '원'].join(' | ');
      const text = '[세원 판매내역] ' + sd + ' ~ ' + ed + '\n(일자 | 직원 | 고객 | 신규/기존 | 상품 판매구분 수량 | 금액)\n' + list.map(line).join('\n');

      const n = list.filter(o => !o.ret).length, r = list.length - n;
      const E = 'padding:3px 5px;border-top:1px solid #eee;vertical-align:top';
      let h = '<div style="margin-bottom:6px">영수증 <b>' + n + '</b>건' + (r ? ' · 반품 ' + r + '건' : '') + (jd ? '' : ' · <span style="color:#f08c00">가입일을 못 가져와 신규/기존은 비워 뒀어요</span>') + '</div>' +
        '<div style="display:flex;gap:6px;align-items:center;margin-bottom:8px"><button id="yn_sl_cp" style="' + B + '">📋 노트용 복사</button><span style="color:#868e96;font-size:11px">매장 일일 노트 → ‘세원 판매내역으로 구매완료 메모 채우기’에 붙여넣기</span></div>' +
        '<table style="border-collapse:collapse;width:100%;font-size:12px"><tr style="background:#f1ecf8"><th style="padding:3px 5px">일자</th><th style="padding:3px 5px">직원</th><th style="padding:3px 5px">고객</th><th style="padding:3px 5px">구분</th><th style="padding:3px 5px;text-align:left">상품</th><th style="padding:3px 5px;text-align:right">금액</th></tr>';
      const col = { '신규': '#d6336c', '기존': '#1c7ed6', '반품': '#868e96', '확인필요': '#f08c00' };
      list.forEach(o => {
        const t = o.ret ? '반품' : (o.t || '-');
        h += '<tr' + (o.ret ? ' style="color:#868e96"' : '') + '><td style="' + E + ';white-space:nowrap">' + esc(o.d.slice(5)) + '</td><td style="' + E + '">' + esc(o.emp) + '</td><td style="' + E + '">' + esc(mask(o.nm)) + '</td><td style="' + E + ';font-weight:bold;color:' + (col[t] || '#555') + '">' + esc(t) + '</td><td style="' + E + '">' + o.items.map(i => esc(itemTxt(i))).join('<br>') + '</td><td style="' + E + ';text-align:right;white-space:nowrap">' + won(o.a) + '</td></tr>';
      });
      h += '</table><div style="color:#868e96;font-size:11px;margin-top:6px">고객명은 가운데 글자를 가리고, 연락처는 복사에 넣지 않아요. 신규 = 가입일과 판매일이 같은 고객.</div>';
      out.innerHTML = h;
      $('yn_sl_cp').onclick = e => copy(text, e.target);
    } catch (e) {
      out.innerHTML = '<span style="color:#d6336c">오류가 났어요. 세원 로그인을 확인하고 조회를 다시 눌러 주세요.</span>';
    } finally { busy = false; }
  }

  // 구매내역 복사: 업무일지 '구매체크' 매크로가 읽을 줄 (연락처·날짜·제품·금액). 화면에는 안 보이고 복사만. 반품한 만큼 최근 구매부터 빼고, 수선은 제외, ZAX는 '바이백'
  let buyTxt = '', buyN = 0;
  async function buyLoad() {
    const ed = fmt(now), sd = fmt(addD(now, -90)), by = {}, L = [];
    const all = (await Promise.all(['0', '1', '2', '3', '4', '5', '6', '7', '8'].map(st => getRows(sd, ed, st)))).flat();
    if (!all.length) throw 0;
    all.filter(c => c[0] >= sd && c[0] <= ed && /^01\d{8,9}$/.test(digits(c[10])) && !/수선/.test(c[12])).forEach(c => {
      const x = { p: digits(c[10]), d: c[0], c: c[3].toUpperCase(), n: c[5] && c[5] !== c[3] ? c[5] : '', q: num(c[15]), a: num(c[18]) };
      if (/^ZAX/.test(x.c)) L.push(x); else (by[x.p + x.c] = by[x.p + x.c] || []).push(x);
    });
    Object.values(by).forEach(g => {
      g.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : b.q - a.q);
      const keep = [];
      g.forEach(x => {
        if (x.q > 0) { keep.push(x); return; }
        let r = -x.q; while (r > 0 && keep.length) { const k = keep[keep.length - 1], m = Math.min(r, k.q); k.a -= k.a / k.q * m; k.q -= m; r -= m; if (!k.q) keep.pop(); }
      });
      L.push(...keep);
    });
    L.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
    buyN = L.length;
    buyTxt = ['#세원구매\t' + sd + '\t' + ed].concat(L.map(x => /^ZAX/.test(x.c) ? [x.p, lab(x.d), '바이백', '-'] : [x.p, lab(x.d), (x.n ? x.n + ' ' : '') + x.c + (x.q > 1 ? ' ' + x.q + '개' : ''), won(Math.round(x.a))]).map(r => r.join('\t'))).join('\r\n');
  }
  function buyCopy() { const ta = host.createElement('textarea'); let ok = false; ta.value = buyTxt; ta.style.cssText = 'position:fixed;top:0;left:-9999px'; host.body.appendChild(ta); ta.select(); try { ok = host.execCommand('copy'); } catch (e) {} ta.remove(); return ok; }
  $('yn_sl_buy').onclick = async () => {
    const b = $('yn_sl_buy'), m = $('yn_sl_bm'), say = (t, c) => { m.textContent = t; m.style.color = c || '#868e96'; };
    if (b.disabled) return;
    if (!buyTxt) {
      b.disabled = true; say('최근 90일 구매내역 조회 중…');
      try { await buyLoad(); } catch (e) { say('조회하지 못했어요. 세원 로그인을 확인하고 다시 눌러 주세요.', '#c62828'); return; } finally { b.disabled = false; }
    }
    if (buyCopy()) { say('복사됨 ✓ ' + buyN + '건 · 업무일지에서 Alt+F8 → 구매체크 실행', '#1a7f37'); buyTxt = ''; }
    else say('조회 끝 · 한 번 더 누르면 복사돼요', '#6b3d8f'); // 조회가 길면 브라우저가 자동 복사를 막음
  };

  P.onclick = e => {
    const t = e.target;
    if (t.closest('[data-x]')) { P.remove(); return; }
    const w = t.closest('[data-w]');
    if (w) { setWeek(addD(parseD($('yn_sl_s').value || fmt(sun)), +w.getAttribute('data-w'))); run(); }
  };
  $('yn_sl_go').onclick = run;
  run();
})();
