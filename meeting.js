// 수요 미팅 준비: 매주 수요일 미팅에서 나오는 질문(이번 주 예상 매출·확보 고객·신규 비중·상품 반응…)의 답을 세원 숫자로 미리 만들어 둠
// 확보 고객·메모는 이 PC의 이 브라우저(localStorage sewon_meeting)에만 저장(이름은 가운데를 가려서). 저장소에 올리지 말 것. 세원에는 조회만
// 타겟·매출은 target-core.js, 입점 수·소식은 보고 글(sewon_weeknote)에 적은 것을 읽기만 함. 숫자로 확인되지 않는 이유는 지어내지 않고 메모 칸에 적은 것만 답에 넣음
(async () => {
  const PID = 'sewon_meeting', KEY = PID, C = '#6b3d8f', RAW = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/';
  const T = window.top.document;
  const allDocs = (d, a = []) => { a.push(d); d.querySelectorAll('iframe,frame').forEach(f => { try { f.contentDocument && allDocs(f.contentDocument, a); } catch (x) {} }); return a; };
  const host = allDocs(T).filter(d => d.body && d.body.tagName === 'BODY' && !/Top_Menu|Left_Menu|Calendar|P0\d+FR/i.test(d.location.pathname) && d.location.href !== 'about:blank' && !(d.defaultView.frameElement && d.defaultView.frameElement.tagName === 'IFRAME')).pop() || T;
  const old = host.getElementById(PID); if (old) { old.remove(); return; }
  const p2 = n => String(n).padStart(2, '0'), num = v => +(String(v || '0').replace(/[^\d-]/g, '') || 0) || 0, digits = v => String(v || '').replace(/\D/g, ''), sleep = ms => new Promise(r => setTimeout(r, ms));
  const fmt = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), par = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  const add = (s, n) => { const d = par(s); d.setDate(d.getDate() + n); return fmt(d); }, WD = '일월화수목금토', wd = s => WD[par(s).getDay()], md = s => +s.slice(5, 7) + '/' + +s.slice(8) + '(' + wd(s) + ')';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const man = v => Math.round(v / 1e4).toLocaleString('ko-KR') + '만원', pc = (a, b) => b > 0 ? Math.round(a / b * 100) : 0, sg = (a, b) => { const v = Math.round((a / b - 1) * 100); return (v >= 0 ? '+' : '') + v + '%'; };
  const today = fmt(new Date()), W = add(today, -par(today).getDay()), E = add(W, 6), LW = add(W, -7), yd = add(today, -1);

  // 저장: { w: { 주 시작일: { c: [{id, n 고객, i 상품, a 만원, v 요일, ok 구매함}], p: [채울 방법], pt: 직접 적은 방법, est: 예상(만원), m: {질문: 메모}, say: 수요일까지 마지막으로 본 숫자 } } }
  const load = () => { let o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} o.w = o.w || {}; const x = o.w[W] = Object.assign({ c: [], p: [], pt: '', est: '', m: {} }, o.w[W]); return { o, x }; };
  const mut = f => { const { o, x } = load(); f(x); Object.keys(o.w).forEach(k => { if (k < add(W, -120)) delete o.w[k]; }); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { msg('저장 공간이 부족해서 저장하지 못했어요.', 1); } };
  const note = () => { try { const o = JSON.parse(localStorage.getItem('sewon_weeknote') || '{}') || {}; return { n: Array.isArray(o.n) ? o.n : [], tf: o.tf || {} }; } catch (e) { return { n: [], tf: {} }; } };
  // 이름만 적으면 가운데를 가리고, 전화번호는 지움
  const nop = s => String(s || '').replace(/01\d[-. ]?\d{3,4}[-. ]?\d{4}/g, '').replace(/\s+/g, ' ').trim(), mask = s => { s = nop(s); const m = s.match(/^([가-힣]{2,4}?)\s*(?:고객)?님?$/); if (!m || /^(신규|기존|단골|남성|여성|비구매|외국인|고객)$/.test(m[1])) return s; const n = m[1]; return n[0] + (n.length > 2 ? '*'.repeat(n.length - 2) + n[n.length - 1] : '*'); };

  const PLAN = ['비구매 고객 재콜링', '바이백 고객 연락', '사후 문자 고객 재방문 유도', '신상품 안내', '행사 상품 제안', '매장 앞 입점 권유'];
  const P = host.createElement('div'), I = '#' + PID; P.id = PID;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:640px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);box-sizing:border-box;overflow:auto;z-index:99999;background:#fff;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222';
  P.innerHTML = '<style>' + I + ' .b button{box-sizing:border-box;height:28px;padding:0 10px;border:1px solid ' + C + ';border-radius:6px;background:#f5effa;color:' + C + ';font:bold 12px "Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer}' + I + ' .b button.m{background:' + C + ';color:#fff}' +
    I + ' .b{padding:10px 12px 12px}' + I + ' .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap}' + I + ' .r>b{flex:1;min-width:0;color:' + C + '}' + I + ' .s{color:#777;font-size:12px}' + I + ' .bx{border:1px solid #d8cfe2;border-radius:8px;padding:10px;margin-top:10px}' +
    I + ' .b input,' + I + ' .b select{box-sizing:border-box;height:28px;padding:0 6px;border:1px solid #d8cfe2;border-radius:6px;background:#fff;font:12px "Malgun Gothic",sans-serif;min-width:0}' + I + ' textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:6px 8px;border:1px solid #d8cfe2;border-radius:6px;font:12px/1.6 "Malgun Gothic",sans-serif;resize:vertical}' +
    I + ' .say{margin-top:8px;padding:10px;border-radius:6px;background:#f5effa;font-size:14px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}' + I + ' .b .chip{height:26px;padding:0 8px;font-size:11px;font-weight:normal}' + I + ' .b .chip.on{background:' + C + ';color:#fff}' +
    I + ' .cu{display:flex;gap:8px;align-items:center;padding:5px 0;border-top:1px solid #eee}' + I + ' .cu>*{white-space:nowrap}' + I + ' .cu .i{flex:1;min-width:0;white-space:normal;overflow-wrap:anywhere}' + I + ' .cu.ok{color:#999}' + I + ' .x{cursor:pointer;color:#999;padding:4px}' +
    I + ' .q{border-top:1px solid #eee}' + I + ' .qh{display:flex;gap:6px;padding:9px 2px;cursor:pointer;font-weight:bold}' + I + ' .qh i{flex:none;color:' + C + ';font-style:normal}' + I + ' .qb{padding:0 0 10px}' + I + ' .qb .say{margin-top:0;font-size:13px}</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="flex:1;font-size:14px">수요 미팅 준비 <span style="font-weight:normal;font-size:12px">' + md(W) + ' ~ ' + md(E) + '</span></b><span data-x style="cursor:pointer;font-size:18px;padding:0 4px">✕</span></div>' +
    '<div class="b"><div data-msg class="s"></div>' +
    '<div class="bx" style="margin-top:0"><div class="r"><b>첫 답변</b><button data-go>다시 조회</button><button class="m" data-cp="first">복사</button></div><div data-first class="say">세원에서 조회하고 있어요…</div></div>' +
    '<div class="bx"><div class="r"><b>확보 고객</b><span class="s" data-sum></span></div><div data-cu style="margin-top:6px"></div>' +
    '<div class="r" style="margin-top:6px"><input data-n placeholder="고객" style="width:92px"><input data-i placeholder="상품" style="flex:1 1 150px"><input data-a placeholder="만원" inputmode="numeric" style="width:64px;text-align:right"><select data-v style="width:72px"></select><button class="m" data-add>추가</button></div>' +
    '<div class="s" style="margin:12px 0 6px">부족한 금액은 어떻게 채울까요?</div><div data-pl class="r" style="gap:4px"></div>' +
    '<div class="r" style="flex-wrap:nowrap;margin-top:6px"><input data-pt placeholder="직접 적기" style="flex:1"><span class="s" style="white-space:nowrap">이번 주 예상 매출</span><input data-est placeholder="만원" inputmode="numeric" style="width:72px;text-align:right"></div></div>' +
    '<div class="bx"><div class="r"><b>예상 질문</b><button data-cp="all">전체 복사</button></div><div data-qs style="margin-top:6px"></div></div></div>';
  host.body.appendChild(P);
  const $ = s => P.querySelector(s), msg = (t, er) => { const m = $('[data-msg]'); m.textContent = t || ''; m.style.cssText = t ? 'margin-bottom:8px' + (er ? ';color:#c62828' : '') : ''; };
  $('[data-v]').innerHTML = '<option value="">미정</option>' + [0, 1, 2, 3, 4, 5, 6].map(i => add(W, i)).filter(d => d >= today).map(d => '<option value="' + d + '">' + md(d) + '</option>').join('');
  { const { x } = load(); $('[data-pt]').value = x.pt; $('[data-est]').value = x.est; }
  let G = null, R = null, J = null, ly = 0, off = {}, open = '', find = '', seq = 0; // G 타겟 계산, R 지난 4주~이번 주 판매 줄, J 가입일, ly 전년 같은 요일까지

  // ── 세원 조회
  async function rows(a, b) {
    const L = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7, 8].map(async st => {
      const q = new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: a, txt_edate: b, Txt_StyleNo: '', sel_zone: '', sel_sletype: st }), r = await fetch('/mulberry/01_Sale/P01031FR.asp?' + q, { credentials: 'include' }); if (!r.ok) throw new Error(r.status);
      return [...new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html').querySelectorAll('tr')].filter(t => !t.querySelector('table')).map(t => [...t.cells].map(c => c.textContent.replace(/\s+/g, ' ').trim())).filter(c => c.length >= 19 && /^\d{4}-\d\d-\d\d$/.test(c[0]) && c[0] >= a && c[0] <= b);
    }));
    return [].concat(...L);
  }
  async function joinDates(sd, ed) { // 가입일 (보고 글과 같은 방식: 안 보이는 창에서 고객 조회)
    const f = host.createElement('iframe'); f.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px'; f.src = '/mulberry/05_Cust/ZZ_Main_Frame.asp?menu=02'; host.body.appendChild(f);
    await Promise.race([new Promise(r => f.onload = r), sleep(15000)]);
    try {
      const fm = f.contentDocument.forms.fm, w = f.contentWindow, radio = (n, v) => [...fm.elements].filter(e => e.name === n).forEach(e => e.checked = e.value === v);
      radio('Rdo_Gu1', 'A'); radio('Rdo_Gu5', 'A'); fm.txt_sdate.value = sd; fm.txt_edate.value = ed;
      allDocs(w.document).forEach(d => { if (d.location.href.includes('P05021FR')) d.__ynOld = 1; }); w.sbCheck('S');
      for (let i = 0; i < 60; i++) {
        await sleep(400); const d = allDocs(w.document).find(d => d.location.href.includes('P05021FR') && !d.__ynOld); if (!d || d.readyState !== 'complete' || !d.body) continue;
        const L = [...d.querySelectorAll('tr')].filter(t => !t.querySelector('table')).map(t => [...t.cells].map(c => c.textContent.trim())).filter(t => t.length > 8 && /^\d+$/.test(t[0]));
        if (L.length || /조회된 정보가 없습니다/.test(d.body.textContent)) { const m = {}; L.forEach(t => { m[digits(t[3])] = t[6]; }); return m; }
      }
      return null;
    } catch (e) { return null; } finally { f.remove(); }
  }
  async function run() {
    const my = ++seq, ok = () => my === seq && P.isConnected; msg('세원에서 조회하고 있어요… (10초쯤)');
    try {
      if (!window.sewonTarget || !window.sewonTarget.other) (0, eval)(await (await fetch(RAW + 'target-core.js?t=' + Date.now(), { cache: 'no-store' })).text());
      window.sewonTarget.fresh();
      const L = await Promise.all([window.sewonTarget.calc(), rows(add(W, -28), today), yd >= W ? rows(add(W, -364), add(yd, -364)) : []]); if (!ok()) return;
      G = L[0]; R = L[1]; ly = sum(L[2]); draw();
      try { if (!window.sewonOfficial) (0, eval)(await (await fetch(RAW + 'siblings.js?t=' + Date.now(), { cache: 'no-store' })).text()); off = (await window.sewonOfficial()).byCode || {}; } catch (e) {}
      if (!ok()) return; msg('신규/기존을 확인하고 있어요…'); J = R.some(c => c[0] >= LW) ? await joinDates(LW, today) : {}; if (!ok()) return;
      msg(J ? '' : '가입일을 못 가져와서 신규/기존은 비워 뒀어요. [다시 조회]를 눌러 보세요.', 1); draw();
    } catch (e) { if (ok()) { msg('세원 조회가 안 됐어요. 로그인을 확인하고 [다시 조회]를 눌러 주세요.', 1); if (!G && !R) $('[data-first]').textContent = '-'; } }
  }

  // ── 숫자 정리
  const sum = L => L.reduce((s, c) => s + num(c[18]), 0), cutr = (a, b) => (R || []).filter(c => c[0] >= a && c[0] <= b);
  const kind = v => /MFS/i.test(v) ? 'MFS' : /인하/.test(v) ? '마크다운' : /할인|행사|프로모션/.test(v) ? '프로모션' : '정상', nm = c => /[가-힣]/.test(off[c[3].toUpperCase()] || '') ? off[c[3].toUpperCase()] : c[5] && c[5] !== c[3] ? c[5] : c[3];
  function people(L) { // 손님별로 모음(같은 기간에 산 것을 반품했으면 빠짐). 바이백(ZAX)은 금액에만 들어감
    const g = {}; let i = 0;
    L.forEach(c => { const ph = digits(c[10]), k = c[9] || ph ? c[9] + '|' + ph : 'x' + i++, o = g[k] || (g[k] = { ph, s: 0, d: [], L: {} }); o.s += num(c[18]); if (num(c[15]) > 0) o.d.push(c[0]); if (/^ZAX/i.test(c[3])) return; const x = o.L[c[3]] || (o.L[c[3]] = { q: 0, a: 0, nm: nm(c), t: kind(c[12]) }); x.q += num(c[15]); x.a += num(c[18]); });
    return Object.values(g).map(o => { o.it = Object.values(o.L).filter(x => x.q > 0); const j = J && o.ph ? J[o.ph] : ''; o.t = !j ? '' : o.d.indexOf(j) >= 0 ? '신규' : '기존'; return o; }).filter(o => o.it.length);
  }
  const items = L => { const m = {}; people(L).forEach(o => o.it.forEach(x => { const y = m[x.nm] || (m[x.nm] = { nm: x.nm, q: 0, a: 0 }); y.q += x.q; y.a += x.a; })); return Object.values(m).sort((a, b) => b.q - a.q || b.a - a.a); };
  const share = L => { const p = people(L), n = p.filter(o => o.t === '신규'), e = p.filter(o => o.t === '기존'), s = l => l.reduce((v, o) => v + o.s, 0); return { n: n.length, e: e.length, ns: s(n), es: s(e), p: pc(s(n), s(n) + s(e)), any: n.length + e.length, un: p.length - n.length - e.length }; };
  const top = (a, b, w) => { // 매출이 가장 큰 날과 그날 산 손님
    const d = {}; cutr(a, b).forEach(c => { d[c[0]] = (d[c[0]] || 0) + num(c[18]); }); const k = Object.keys(d).sort((x, y) => d[y] - d[x])[0]; if (!k || d[k] <= 0) return '';
    const p = people(cutr(k, k)).sort((x, y) => y.s - x.s), all = Object.values(d).reduce((s, v) => s + v, 0);
    return w + ' 매출이 가장 큰 날은 ' + md(k) + ' ' + man(d[k]) + (all > d[k] ? '(' + w + ' 매출의 ' + pc(d[k], all) + '%)' : '') + '입니다.' + p.slice(0, 3).map(o => '\n· ' + (o.t ? o.t + ' 고객' : '고객') + ' ' + man(o.s) + ' - ' + o.it.map(x => x.nm + (x.q > 1 ? ' ' + x.q + '개' : '')).join(', ')).join('') + (p.length > 3 ? '\n· 외 ' + (p.length - 3) + '명' : '');
  };

  // ── 답변
  const wait = c => c.filter(v => !v.ok);
  function first() {
    const { x } = load(), L = wait(x.c), sec = L.reduce((s, c) => s + c.a, 0) * 1e4, w = G && G.week;
    if (!w || !w.t || w.miss) return (R ? '이번 주 현재 매출은 ' + man(sum(cutr(W, E))) + '입니다.\n' : '') + '(이번 주 타겟이 비어 있어요. [타겟 달성]에서 타겟을 넣으면 잔여 금액까지 나와요)';
    const rest = w.t - w.s, S = ['이번 주 목표 ' + man(w.t) + ' 중 현재 ' + man(w.s) + '(' + pc(w.s, w.t) + '%)' + (rest > 0 ? ', 잔여 ' + man(rest) + '입니다.' : '으로 목표를 달성했습니다.')];
    const ways = x.p.concat(x.pt.trim() ? [x.pt.trim()] : []).join(', '), gap = rest - sec, cu = '확보 고객은 ' + L.length + '명, ' + man(sec);
    if (rest > 0) S.push(L.length ? (gap >= 5e3 ? cu + '이고, 부족한 ' + man(gap) + '은 ' + (ways ? ways + '(으)로 채울 계획입니다.' : '… (아래에서 채울 방법을 골라 주세요)') : cu + '으로 잔여 금액을 채울 수 있습니다.') : '아직 확보된 고객은 없고, 잔여 금액은 ' + (ways ? ways + '(으)로 채울 계획입니다.' : '… (아래에서 채울 방법을 골라 주세요)'));
    else if (L.length) S.push('추가로 ' + cu + '이 남아 있습니다.');
    if (num(x.est)) S.push('이번 주 예상 매출은 ' + man(num(x.est) * 1e4) + '입니다.');
    return S.join('\n').replace(/([가-힣])\(으\)로/g, (a, c) => { const j = (c.charCodeAt(0) - 44032) % 28; return c + (j && j !== 8 ? '으로' : '로'); }).replace(/\(으\)로/g, '로');
  }
  // [열쇠, 질문, 답 만들기, 메모 칸 안내]. 답이 비면 메모만
  const Q = [
    ['who', '확보한 고객은 누구예요? 뭘 보고 있어요?', () => { const L = wait(load().x.c); return L.length ? L.map(c => '· ' + c.n + (c.i ? ' - ' + c.i : '') + (c.a ? ' ' + c.a.toLocaleString('ko-KR') + '만원' : '') + ', ' + (c.v ? md(c.v) + ' 방문 예정' : '방문일 조율 중')).join('\n') : '위 확보 고객 칸에 적으면 여기에 나와요.'; }, '예) 재고가 없는 상품은 RT 요청해 둠'],
    ['new', '신규 비중은 어때요? 늘거나 줄어든 이유는?', () => { if (!J) return '신규/기존을 확인하는 중이에요.'; const f = (s, w) => s.any ? w + ' 신규 ' + s.n + '명 ' + man(s.ns) + ' / 기존 ' + s.e + '명 ' + man(s.es) + ', 신규 매출 비중 ' + s.p + '%입니다.' : ''; return [f(share(cutr(LW, add(W, -1))), '지난주'), f(share(cutr(W, today)), '이번 주는 현재')].filter(Boolean).join('\n') || '지난주·이번 주에 확인된 구매 고객이 없습니다.'; }, '이유와 한 일. 예) 매장 앞 POP를 보고 멈춘 고객에게 입점을 권유함'],
    ['day', '매출 나온 날, 어떤 고객이었어요?', () => [top(LW, add(W, -1), '지난주'), top(W, today, '이번 주')].filter(Boolean).join('\n\n') || '아직 매출이 없습니다.', '예) 비구매로 적어 둔 고객이 다시 방문해 구매함'],
    ['cmp', '이번 주 시작은 어때요? 지난주·작년보다는?', () => { if (yd < W) return '이번 주는 오늘 시작이라 아직 비교할 날이 없습니다.'; const a = sum(cutr(W, yd)), b = sum(cutr(LW, add(yd, -7))); return '이번 주 ' + md(yd) + '까지 ' + man(a) + '입니다.\n지난주 같은 요일까지는 ' + man(b) + (b > 0 ? '(' + sg(a, b) + ')' : '') + ', 작년은 ' + man(ly) + (ly > 0 ? '(' + sg(a, ly) + ')' : '') + '입니다.'; }, '예) 비가 와서 백화점 전체 고객이 줄었음'],
    ['item', '신상품 반응은? 안 나가는 상품은 왜 그래요?', () => { const L = items(cutr(LW, today)).slice(0, 3); return L.length ? '지난주부터 많이 나간 상품은 ' + L.map(x => x.nm + ' ' + x.q + '개').join(', ') + '입니다.' : '지난주부터 판매된 상품이 없습니다.'; }, '고객 반응. 예) 가격은 괜찮은데 컬러가 계절과 안 맞는다고 하심'],
    ['sale', '할인 상품은 잘 나가요?', () => { const f = (a, b, w) => { const m = {}; let n = 0, s = 0, z = 0; people(cutr(a, b)).forEach(o => o.it.forEach(x => { s += x.a; if (x.t !== '정상') { m[x.t] = (m[x.t] || 0) + x.q; n += x.q; z += x.a; } })); return s > 0 ? w + ' 할인 상품은 ' + (n ? n + '개 ' + man(z) + '(' + Object.keys(m).map(k => k + ' ' + m[k] + '개').join(', ') + ')로 상품 매출의 ' + pc(z, s) + '%입니다.' : '판매가 없고 모두 정상 상품입니다.') : ''; }; return [f(LW, add(W, -1), '지난주'), f(W, today, '이번 주')].filter(Boolean).join('\n') || '아직 판매가 없습니다.'; }, '예) 어두운 컬러 위주로 찾으심'],
    ['tf', '트래픽은 어때요?', () => { const t = note().tf, ns = w => (t[w] || '').split(/[^\d]+/).filter(Boolean).map(Number).slice(0, 7), s = l => l.reduce((a, b) => a + b, 0), a = ns(LW), b = ns(W), n = l => people(l).length; const o = []; if (a.length) o.push('지난주 ' + s(a) + '명 입점' + (a.length === 7 && s(a) ? ', 구매 고객 ' + n(cutr(LW, add(W, -1))) + '명(' + pc(n(cutr(LW, add(W, -1))), s(a)) + '%)' : '') + '입니다.'); if (b.length) o.push('이번 주는 ' + md(add(W, b.length - 1)) + '까지 ' + s(b) + '명' + (a.length >= b.length ? '으로, 지난주 같은 요일까지는 ' + s(a.slice(0, b.length)) + '명입니다.' : '입니다.')); return o.join('\n') || '입점 수가 없어요. [보고 글]의 입점 수 칸에 넣으면 여기에 나와요.'; }, '예) 20~30대 유동 고객은 늘었으나 구경이 많음', 'traffic'],
    ['news', '백화점 행사 소식 있어요? 경쟁사는요?', () => '', '예) 이번 주 상품권 행사 여부는 목요일에 확정된다고 함', 'promo comp']
  ];
  const memos = k => note().n.filter(m => k.split(' ').indexOf(m.k) >= 0 && m.d >= add(W, -14)).sort((a, b) => a.d < b.d ? 1 : -1).slice(0, 6);
  const ans = q => [R || q[0] === 'who' || q[0] === 'news' ? q[2]() : '조회 중…', (load().x.m[q[0]] || '').trim()].filter(Boolean).join('\n');
  function found() { // 상품 찾기: 최근 4주 판매
    const k = find.toLowerCase().replace(/\s+/g, ''); if (k.length < 2 || !R) return ''; const L = R.filter(c => !/^ZAX/i.test(c[3]) && [c[3], c[5], off[c[3].toUpperCase()]].some(v => String(v || '').toLowerCase().replace(/\s+/g, '').indexOf(k) >= 0)), q = L.reduce((s, c) => s + num(c[15]), 0), m = {};
    L.forEach(c => { const n = nm(c); m[n] = (m[n] || 0) + num(c[15]); });
    return '최근 4주(' + md(add(W, -28)) + '부터) ' + (q > 0 ? q + '개 ' + man(sum(L)) + ' 판매 - ' + Object.keys(m).filter(n => m[n] > 0).slice(0, 4).map(n => n + ' ' + m[n] + '개').join(', ') : '판매 없음');
  }

  // ── 그리기 (적고 있는 칸은 건드리지 않음)
  function drawTop() {
    const { x } = load(), L = wait(x.c), s = L.reduce((a, c) => a + c.a, 0); if (G || R) $('[data-first]').textContent = first();
    $('[data-sum]').textContent = L.length ? L.length + '명 · 합계 ' + s.toLocaleString('ko-KR') + '만원' : '';
    $('[data-cu]').innerHTML = x.c.length ? x.c.map(c => '<div class="cu' + (c.ok ? ' ok' : '') + '"><b>' + esc(c.n) + '</b><span class="i">' + esc(c.i) + '</span><span>' + (c.v ? md(c.v) : '미정') + '</span><b style="min-width:62px;text-align:right">' + c.a.toLocaleString('ko-KR') + '만원</b><button class="chip' + (c.ok ? ' on' : '') + '" data-ok="' + c.id + '" title="구매하면 매출에 들어가므로 확보 금액에서 빼요">구매함</button><span class="x" data-del="' + c.id + '">✕</span></div>').join('') : '<div class="s">방문 예정이거나 연락 중인 고객을 적어 주세요. 이름은 가운데를 가려서 저장해요.</div>';
    $('[data-pl]').innerHTML = PLAN.map((p, i) => '<button class="chip' + (x.p.indexOf(p) >= 0 ? ' on' : '') + '" data-p="' + i + '">' + p + '</button>').join('');
    if (G && G.week && par(today).getDay() <= 3) { const w = G.week, v = { d: today, t: w.t, s: w.s, sec: s * 1e4, est: num(x.est) * 1e4 }; if (JSON.stringify(v) !== JSON.stringify(x.say)) mut(o => { o.say = v; }); } // 다음 주에 '지난주에 한 말'과 실제를 비교하려고 남김
  }
  function drawQ() {
    const x = load().x;
    $('[data-qs]').innerHTML = Q.map(q => '<div class="q"><div class="qh" data-q="' + q[0] + '"><i>' + (open === q[0] ? '▼' : '▶') + '</i><span style="flex:1">' + q[1] + '</span>' + ((x.m[q[0]] || '').trim() ? '<span class="s" style="font-weight:normal">메모 있음</span>' : '') + '</div>' + (open !== q[0] ? '' : '<div class="qb">' + (ans([q[0], '', q[2]]) || q[0] === 'news' ? '<div class="say" data-say></div>' : '') +
      (q[0] === 'item' ? '<div class="r" style="margin-top:6px;flex-wrap:nowrap"><input data-f placeholder="상품 이름이나 품번으로 판매 수량 찾기" style="flex:1"></div><div class="s" data-fr style="margin-top:4px"></div>' : '') +
      (q[4] && memos(q[4]).length ? '<div class="s" style="margin-top:6px"><b>보고 글에 적어 둔 소식</b> · 누르면 메모에 들어가요</div>' + memos(q[4]).map(m => '<div class="s" data-mm="' + esc(m.t) + '" style="padding:3px 0;cursor:pointer;overflow-wrap:anywhere">+ ' + esc(m.t) + ' <span style="color:#aaa">' + md(m.d) + ' 입력</span></div>').join('') : '') +
      '<textarea data-m="' + q[0] + '" rows="2" placeholder="' + esc(q[3]) + '">' + esc(x.m[q[0]]) + '</textarea></div>') + '</div>').join('');
    say(); const f = $('[data-f]'); if (f) { f.value = find; $('[data-fr]').textContent = found(); }
  }
  function say() { const e = $('[data-say]'), q = Q.filter(q => q[0] === open)[0]; if (e && q) e.textContent = ans(q) || '아래에 적으면 여기에 나와요.'; }
  function draw() { drawTop(); const a = host.activeElement; if (a && P.contains(a) && /TEXTAREA/.test(a.tagName) || a && a.hasAttribute && a.hasAttribute('data-f')) say(); else drawQ(); }
  function copy(v, b) { const t = host.createElement('textarea'); let ok = false; t.value = v; t.style.cssText = 'position:fixed;top:0;left:-9999px'; host.body.appendChild(t); t.select(); try { ok = host.execCommand('copy'); } catch (e) {} t.remove(); const h = b.dataset.h || (b.dataset.h = b.textContent), w = b.offsetWidth; b.style.minWidth = w + 'px'; b.textContent = ok ? '복사됨 ✓' : '실패'; setTimeout(() => { b.textContent = h; }, 1500); }

  P.addEventListener('click', e => {
    const g = a => e.target.closest('[' + a + ']'); let b;
    if (g('data-x')) return P.remove();
    if (g('data-go')) return run();
    if ((b = g('data-cp'))) return copy(b.dataset.cp === 'first' ? first() : ['[' + md(W) + ' ~ ' + md(E) + ' 미팅 준비]', first()].concat(Q.map(q => [q, ans(q)]).filter(v => v[1]).map(v => 'Q. ' + v[0][1] + '\n' + v[1])).join('\n\n'), b);
    if (g('data-add')) {
      const n = $('[data-n]'), i = $('[data-i]'), a = $('[data-a]'), v = $('[data-v]'); if (!n.value.trim() && !i.value.trim()) return n.focus(); let m = num(a.value); if (m >= 1e4) m = Math.round(m / 1e4); // 원 단위로 적은 경우
      mut(x => { x.c.push({ id: Date.now().toString(36), n: mask(n.value) || '고객', i: nop(i.value), a: m, v: v.value }); }); n.value = i.value = a.value = ''; v.value = ''; draw(); return n.focus();
    }
    if ((b = g('data-ok'))) { mut(x => { x.c.forEach(c => { if (c.id === b.dataset.ok) c.ok = c.ok ? 0 : 1; }); }); return draw(); }
    if ((b = g('data-del'))) { mut(x => { x.c = x.c.filter(c => c.id !== b.dataset.del); }); return draw(); }
    if ((b = g('data-p'))) { const p = PLAN[+b.dataset.p]; mut(x => { x.p = x.p.indexOf(p) >= 0 ? x.p.filter(v => v !== p) : x.p.concat(p); }); return drawTop(); }
    if ((b = g('data-mm'))) { mut(x => { const o = (x.m[open] || '').trim(); if (o.indexOf(b.dataset.mm) < 0) x.m[open] = (o ? o + '\n' : '') + b.dataset.mm; }); return drawQ(); }
    if ((b = g('data-q'))) { open = open === b.dataset.q ? '' : b.dataset.q; drawQ(); }
  });
  P.addEventListener('input', e => {
    const t = e.target, h = a => t.hasAttribute(a);
    if (h('data-m')) { mut(x => { x.m[t.dataset.m] = t.value; }); say(); }
    else if (h('data-pt')) { mut(x => { x.pt = t.value; }); drawTop(); }
    else if (h('data-est')) { mut(x => { x.est = t.value; }); drawTop(); }
    else if (h('data-f')) { find = t.value; $('[data-fr]').textContent = found(); }
  });
  P.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing && /^(n|i|a)$/.test(Object.keys(e.target.dataset)[0] || '')) { e.preventDefault(); $('[data-add]').click(); } });
  draw(); run();
})();
