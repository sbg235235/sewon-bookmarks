// 주간보고 글: 세원 판매 숫자 + 직접 넣은 소식·메모 + 정해 둔 문구를 합쳐 주간보고 칸별 글과 다음 주 계획 초안을 만듦 (AI·유료 기능 없음)
// 소식·메모·고친 글은 이 PC의 이 브라우저(localStorage sewon_weeknote)에만 저장. 저장소에 올리지 말 것. 세원에는 조회만
(async () => {
  const PID = 'sewon_weeknote', KEY = 'sewon_weeknote', C = '#6b3d8f', RAW = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/';
  const T = window.top.document;
  const allDocs = (d, a = []) => { a.push(d); d.querySelectorAll('iframe,frame').forEach(f => { try { f.contentDocument && allDocs(f.contentDocument, a); } catch (x) {} }); return a; };
  const host = allDocs(T).filter(d => d.body && d.body.tagName === 'BODY' && !/Top_Menu|Left_Menu|Calendar|P0\d+FR/i.test(d.location.pathname) && d.location.href !== 'about:blank' && !(d.defaultView.frameElement && d.defaultView.frameElement.tagName === 'IFRAME')).pop() || T;
  const old = host.getElementById(PID); if (old) { old.remove(); return; }
  const p2 = n => String(n).padStart(2, '0'), num = v => +(String(v || '0').replace(/[^\d-]/g, '') || 0) || 0, digits = v => String(v || '').replace(/\D/g, '');
  const fmt = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), par = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  const add = (s, n) => { const d = par(s); d.setDate(d.getDate() + n); return fmt(d); }, today = () => fmt(new Date()), sunOf = s => add(s, -par(s).getDay());
  const WD = '일월화수목금토', md = s => +s.slice(5, 7) + '/' + +s.slice(8), won = n => n.toLocaleString('ko-KR') + '원', sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const load = () => { let o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} return { n: Array.isArray(o.n) ? o.n : [], ov: o.ov || {}, tf: o.tf || {}, nb: o.nb || {}, rot: o.rot || {}, st: o.st || '' }; };
  const mut = f => { const o = load(); f(o); const lim = add(today(), -120); o.n = o.n.filter(x => x.d > lim); ['ov', 'tf', 'nb', 'rot'].forEach(k => Object.keys(o[k]).forEach(w => { if (w < lim) delete o[k][w]; })); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { msg('저장 공간이 부족해서 저장하지 못했어요.'); } };

  // ── 소식·메모 읽기
  const KIND = [['case', '고객 사례'], ['promo', '행사'], ['etc', '매장·재고'], ['traffic', '트래픽'], ['react', '반응'], ['comp', '경쟁사'], ['edu', '교육'], ['plan', '계획']];
  function kindOf(t) {
    const cs = /고객|손님|여성|남성|\d0대|[가-힣]{2,3}님|신규|기존/.test(t) && /구매|입점|방문|고민|결제|문의|보고/.test(t);
    if (/경쟁|코치|롱샴|루이비통|디올|샤넬|구찌|프라다|버버리|셀린|로에베|생로랑|페라가모|토즈/.test(t) && !cs) return 'comp';
    if (/교육|이수|러닝플러스|스포트라이트/.test(t)) return 'edu';
    if (/트래픽|관광객|외국인|크루즈|유입|우천|태풍/.test(t)) return 'traffic';
    if (/프로모션|마크다운|시즌오프|사은|상품권|할인|세일|행사|환원/.test(t) && !(cs && /구매|고민|결제/.test(t))) return 'promo';
    if (cs) return 'case';
    if (/반응|가격저항|선호|의견/.test(t)) return 'react';
    if (/목표|하기$|할 것$/.test(t)) return 'plan';
    return 'etc';
  }
  // 글 속 날짜: 12/28(월), 12월 28일, 28일부터, 12/18~20 → [{a 시작, b 끝(없으면 '')}]
  function dates(t, base) {
    const out = [], by = +base.slice(0, 4), bm = +base.slice(5, 7), bd = +base.slice(8);
    const mk = (m, d) => { if (m < 1 || m > 12 || d < 1 || d > 31) return ''; return [by - 1, by, by + 1].map(y => y + '-' + p2(m) + '-' + p2(d)).sort((x, y) => Math.abs(par(x) - par(base)) - Math.abs(par(y) - par(base)))[0]; };
    const one = '(\\d{1,2})\\s*(?:/|월)\\s*(\\d{1,2})(?!\\d|\\s*(?:만|개|명|%|건|위))\\s*일?\\s*(?:\\([^)]{1,4}\\))?', re = new RegExp(one + '(?:\\s*[~–-]\\s*(?:' + one + '|(\\d{1,2})일?(?!\\d|\\s*(?:만|개|명|%|건))))?|(?:^|[^\\d/월.])(\\d{1,2})일(?!\\s*(?:간|동안|차|전|후|이내|\\d))', 'g');
    let m; while ((m = re.exec(t))) {
      if (m[6]) { const d = +m[6]; let mm = bm; if (d < bd - 15) mm = bm % 12 + 1; const x = mk(mm, d); if (x) out.push({ a: x, b: '' }); continue; }
      const a = mk(+m[1], +m[2]); if (!a) continue; const b = m[3] ? mk(+m[3], +m[4]) : m[5] ? mk(+m[1], +m[5]) : ''; const till = !b && (/[~–]\s*$/.test(t.slice(0, m.index)) || /^\s*(까지|[^,.~]{0,10}(종료|마감))/.test(t.slice(re.lastIndex))) && a > base, open = !b && !till && /^\s*~\s*(?:종료일|미정|TBC|TBD|추후|별도)/i.test(t.slice(re.lastIndex)); out.push(open ? { a, b: '', open } : till ? { a: base, b: a } : { a, b: b && b >= a ? b : '' });
    }
    return out;
  }
  // 붙여넣은 글(메일 포함)을 항목으로 나눔 → { L: [{t 글, k 분류(정해졌을 때만)}], cut: [뺀 문장] }
  // 메일 머리글·인사·서명은 버림. 행사는 '기간 제목 (조건)' 한 줄로 묶음. 매장에 부탁·지시하는 문장은 빼되 날짜가 있으면 할 일로 남김
  const HEAD = /^(?:(?:보낸|받는|보내는)\s*(?:사람|날짜)|제목|참조|첨부(?:\s*파일)?|from|to|cc|bcc|subject|sent|date|importance|중요도)\s*[:：]/i, WDP = '\\s*\\(\\s*[일월화수목금토](?:요일)?\\s*\\)';
  const KV = /^(행사\s*기간|진행\s*기간|적용\s*기간|판매\s*기간|기간|일정|일시|날짜|(?:런칭|론칭|출시|입고|판매\s*시작)\s*(?:예정)?일자?|할인율|할인|(?:판매\s*)?가격|판매가|컬러|색상|사이즈|품번|장소|대상\s*(?:상품|제품|고객)?|혜택|금액|내용|조건|비고)(?:\s*[:：]\s*|\s+(?=['‘]?\d))(.+)$/;
  const PROMO = /프로모션|마크다운|시즌\s*오프|사은|상품권|할인|세일|행사|이벤트|환원/;
  const nday = t => t.replace(/(^|[^\d])0(\d)(?=\s*[.\/월]\s*\d)/g, '$1$2').replace(/(?:20|['‘’])\d{2}\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})(?:\s*일|\.(?!\d))?(?!\d)/g, '$1/$2').replace(/(\d{1,2})월\s*(\d{1,2})일/g, '$1/$2').replace(/(^|[^\d.])(\d{1,2})\.(\d{1,2})\.?(\s*(?:\([^)]{1,4}\))?\s*[~–-]\s*)(\d{1,2})\.(\d{1,2})(?![\d%])/g, '$1$2/$3$4$5/$6')
    .replace(new RegExp('(^|[^\\d.])(\\d{1,2})\\.(\\d{1,2})\\.?(?=' + WDP + ')', 'g'), '$1$2/$3').replace(/(\d{1,2}\/\d{1,2}(?:\s*\([^)]{1,4}\))?)\s*[~–]\s*(?=\d)/g, '$1~').replace(/(\d{1,2}\/)0(\d)(?!\d)/g, '$1$2').replace(/(^|[^\d])0(\d\/\d)/g, '$1$2');
  function split(tx) {
    tx = String(tx).replace(/\r/g, '').replace(/\u00a0/g, ' ').replace(/[\ue000-\uf8ff]/g, '•'); // 아웃룩 글머리표(깨진 네모)
    // 회신·전달로 아래에 이어진 예전 메일은 읽지 않음: 본문이 나온 뒤 다시 '보낸 사람'이 나오면 거기서 끊음
    let older = 0; { const A = tx.split('\n'); let body = 0, end = -1; A.forEach((x, i) => { x = x.trim(); const b = /^(from|보낸\s*사람)\s*[:：]/i.test(x) || /^-{2,}\s*(original message|원본 메시지|forwarded message|전달된 메시지)/i.test(x) || /^On .{8,120} wrote:$/i.test(x); if (b && body) { if (end < 0) end = i; if (!/^-/.test(x)) older++; } else if (x && !b && !HEAD.test(x) && !/^[-_=]{3,}$/.test(x)) body = 1; }); if (end >= 0) { tx = A.slice(0, end).join('\n'); older = older || 1; } }
    const L = [], cut = [], late = [], base = today(), has = t => dates(t, base).length > 0, mail = /안녕하세요|감사합니다|안내\s*드립니다|부탁\s*드|바랍니다|바람\.?\s*(?:\([^)]*\)\s*)?$|regards/im.test(tx) || tx.split('\n').some(x => HEAD.test(x.trim()));
    let sec = null, sig = false, cols = null, run = false; // run: 바로 윗줄과 이어짐(빈 줄 없음)
    const flush = () => { if (!sec) return; const x = sec; sec = null; const rest = late.splice(0); put(x); L.push(...rest); }, put = x => { const d = x.when, v = x.more.join(', '); if (!d && !v && x.no) return; if (!d && !v) return void L.push({ t: x.t }); L.push({ t: (d ? d + ' ' : '') + x.t + (v ? ' (' + v + ')' : ''), k: PROMO.test(x.t + v) ? 'promo' : '' }); };
    // 한 줄에서 부탁·지시 문장을 덜어 냄
    const clean = t => t.split(/(?<=[가-힣)][.!?])\s+|\s*(?:>>|→→|=>)\s*/).map(x => {
      x = x.replace(/^[\s–—\-*•·]+/, '').trim(); if (!x || !mail || (/고객|손님/.test(x) && /구매|입점|방문|고민|결제/.test(x) && !/부탁|바랍니다/.test(x))) return x;
      if (/^(안녕하세요|감사합니다|고맙습니다|수고)/.test(x)) return '';
      const ask = /(부탁\s*(드립니다|드려요|드리겠습니다|드리며)|바랍니다|바람|주세요|주십시오)(\s*\([^)]*\))?[.!~\s]*$/.test(x), tell = /(아래|다음|하기|첨부)와? ?같이|안내\s*드립니다|첨부(하였|했|드|된|한|파일)|숙지|각별히|준수해야|중요한 사항|중요성|강한 주의|주의를 받/.test(x);
      if (!ask && !tell) return x.replace(/^각\s*매장(에서는|은|에서)\s*/, '');
      if (!has(x) || (tell && !ask)) { if (x.length > 5) cut.push(x); return ''; }
      return x.replace(/^각\s*매장(에서는|은|에서)\s*/, '').replace(/[.!~\s]+$/, '').replace(/\s*(?:꼭|반드시)?\s*(?:을|를)?\s*(?:(?:하여|해|하|하시어)?\s*(?:주시기|주시길|시기|시길)?\s*)?(?:부탁\s*(?:드립니다|드려요|드리겠습니다)|바랍니다|바람|주세요|주십시오)$/, '');
    }).filter(Boolean).join(' ');
    tx.split('\n').forEach(raw => {
      if (!raw.trim()) { if (sec && (sec.when || sec.more.length)) flush(); cols = null; run = false; return; }
      if (/^\s*안녕하세요/.test(raw)) { flush(); sig = false; if (raw.trim().length < 40) return; }
      if (HEAD.test(raw.trim())) { flush(); sig = false; return; }
      if (/^\s*(감사합니다|고맙습니다|(best|kind|warm)?\s*regards)[.,!\s]*$/i.test(raw)) { flush(); sig = true; return; }
      if (/https?:|www\.|^\s*\S+@\S+\s*$|^\s*(tel|fax|mobile|[tmf])\s*[.:]/i.test(raw) || /(오전|오후)\s*\d{1,2}:\d\d\s*$/.test(raw)) return;
      const cells = raw.split('\t').map(x => nday(x.replace(/\s+/g, ' ').trim()));
      if (cells.length > 1) { // 표: 제목 줄에 기간·일정이 있으면 칸 이름대로 묶음
        if (!cells.some(x => /\d/.test(x)) && cells.some(x => /기간|일정|일시|날짜|할인율/.test(x))) { flush(); cols = cells; return; }
        if (cols) { const di = cols.findIndex(x => /기간|일정|일시|날짜/.test(x)), ni = cells.findIndex((x, i) => i !== di && x); if (ni >= 0) L.push({ t: [cells[di], cells[ni]].filter(Boolean).join(' ') + (cells.filter((x, i) => x && x !== '-' && i !== di && i !== ni).length ? ' (' + cells.filter((x, i) => x && x !== '-' && i !== di && i !== ni).join(', ') + ')' : ''), k: PROMO.test(cells.join(' ')) ? 'promo' : '' }); return; }
      }
      let t = nday(raw.replace(/01[016789][-. ]?\d{3,4}[-. ]?\d{4}/g, '').replace(/\s+/g, ' ').trim());
      const no = /^\s*(?:\d{1,2}[.)]\s+|[①-⑳]\s*|[■◆▶●□◇★]\s*|\[[^\]]{2,30}\]\s*$)/.test(raw);
      t = t.replace(/^\s*(?:\d{1,2}[.)]\s+|[①-⑳]\s*|(?:[lo]\s{1,}|[-–—*•·▶■●◆□◇★>✔|ㅇ※]+\s*)+)/, '').replace(/^\[([^\]]+)\]$/, '$1').replace(/^(?:(?:행사|이벤트|프로모션|제품|상품|품|컬렉션)\s*명|(?:대상\s*)?상품)\s*[:：]\s*/, '').trim();
      if (t.length < 4 || (sig && !has(t) && !/\d%|고객/.test(t)) || /^.{0,12}(입니다|드림|올림)\.?$/.test(t) || /연락 ?(주세요|바랍니다|부탁)|문의 ?(주세요|바랍니다)/.test(t)) return;
      if (mail && /^\s*(\*|※)\s*[^*\s]/.test(raw) && !has(t)) { cut.push(t); return; }
      if (mail && ((!/[가-힣]/.test(t) && (/[A-Z]{2}\d{4}\//.test(t) || (!has(t) && !/%/.test(t)))) || /전산|\btag\b/i.test(t))) { if (/[가-힣]/.test(t) || /[A-Z]{2}\d{4}\//.test(t)) cut.push(t); return; } // 품번만 있는 줄·영어 표 제목·전산 안내
      const kv = t.match(KV), only = has(t) && t.replace(/[\d\/~\s()\-–일월화수목금토요부터까지]/g, '').length < 2;
      if (no && !kv && t.length < 40 && !/[.다함됨]$/.test(t)) { flush(); if (has(t) && /%/.test(t)) return void L.push({ t }); sec = { t, when: '', more: [], no: !PROMO.test(t) }; return; }
      const it = sec || (kv || only) && (L.length && (!has(L[L.length - 1].t) || (kv && run)) ? L[L.length - 1] : null);
      if (it && (kv || only || (sec && PROMO.test(sec.t) && t.length <= 32))) {
        const v = clean(only ? t : kv ? kv[2] : t).replace(/\.$/, ''), when = only || (kv && /기간|일정|일시|날짜/.test(kv[1]) && has(kv[2])); if (!v || /^첨부/.test(v)) return;
        if (when && /~\s*(종료일|미정|TBC|TBD|추후|별도)/i.test(v)) { const m1 = v.match(/^(.*?)\s*~/), m2 = v.match(/최소\s*(\d{1,2}월\s*(?:초|중순|말)?)\s*까지/), w = m1[1] + '~종료일 미정'; if (m2) (it === sec ? sec.more : []).push('최소 ' + m2[1] + '까지 예상'); if (it === sec) sec.when = w; else it.t = w + ' ' + it.t; return; }
        const val = when ? v : (kv && /^(대상|장소|런칭|론칭|출시|입고|판매\s*시작)/.test(kv[1]) ? kv[1] + ' ' : '') + v.replace(/\s*->\s*/g, ' → ');
        if (it === sec) { if (when) sec.when = val; else sec.more.push(val); } else it.t = when ? val + ' ' + it.t : it.t.replace(/\.$/, '').replace(it.at ? /\)$/ : /$^/, '') + (it.at ? ', ' : ' (') + val + ')', it.at = it.at || !when; if (kv && /할인|기간/.test(kv[1]) && !it.k) it.k = 'promo';
        return;
      }
      if (mail && kv && !sec) { cut.push(t); return; } // 어느 행사인지 모르는 기간·할인율
      const sys = /전산|\btag\b|택 ?교체|가격표|POS/i.test(t); // 전산·택 안내는 행사가 아니라 매장·재고로
      if (sec && (sec.when || sec.more.length)) { t = clean(t).replace(/!+$/, ''); if (t.length >= 4) late.push({ t, k: sys ? 'etc' : '' }); return; }
      if (sec) { if (sec.no) sec = null; else flush(); }
      t = clean(t).replace(/!+$/, ''); if (t.length >= 4) { L.push({ t, k: sys ? 'etc' : '' }); run = true; }
    });
    flush(); return { L, cut, older };
  }
  const END = [[/(?:[을를] )?(진행)?하고자 합니다$/, (m, a) => (a ? ' ' + a : '') + ' 예정'], [/예정입니다$/, '예정'], [/(하였|했)습니다$|했어요$/, '함'], [/(되었|됐)습니다$|됐어요$/, '됨'], [/있습니다$|있어요$/, '있음'], [/없습니다$|없어요$/, '없음'], [/바랍니다$/, '바람'], [/합니다$|해요$/, '함'], [/됩니다$|돼요$/, '됨'], [/입니다$|이에요$|예요$/, '임'], [/갔(습니다|어요)$/, '감'], [/왔(습니다|어요)$/, '옴'], [/샀(습니다|어요)$/, '구매함'], [/습니다$/, '음']];
  const tone = t => t.split(/(?<=[.!?])\s+/).map(s => { s = s.replace(/[.!~\s]+$/, ''); for (const e of END) if (e[0].test(s)) { s = s.replace(e[0], e[1]); break; } return s.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join('. ') + (/[.)]$/.test(t.trim()) || /[가-힣]$/.test(t.trim()) ? '.' : '');

  // ── 화면
  const P = host.createElement('div'); P.id = PID;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:760px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);box-sizing:border-box;overflow:auto;z-index:99999;background:#fff;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222';
  const I = '#' + PID;
  P.innerHTML = '<style>' + '#' + PID + ' .n>span:first-child{flex:1;min-width:0}#' + PID + ' .ft{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:default}#' + PID + ' .ft.op{white-space:normal}' + I + ' button{box-sizing:border-box;height:28px;padding:0 10px;border:1px solid ' + C + ';border-radius:6px;background:#f5effa;color:' + C + ';font:bold 12px "Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer}' + I + ' button.m{background:' + C + ';color:#fff}' +
    I + ' .b{padding:10px 12px 12px}' + I + ' .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap}' + I + ' .bx{border:1px solid #d8cfe2;border-radius:8px;padding:10px;margin-top:10px}' + I + ' .r>b{flex:1;min-width:0;color:' + C + '}' + I + ' .s{color:#777;font-size:12px}' +
    I + ' input,' + I + ' select{box-sizing:border-box;height:28px;padding:0 6px;border:1px solid #d8cfe2;border-radius:6px;background:#fff;font:12px "Malgun Gothic",sans-serif}' + I + ' textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:8px;border:1px solid #d8cfe2;border-radius:6px;font:12px/1.6 "Malgun Gothic",sans-serif;resize:vertical}' +
    I + ' .n{display:flex;gap:6px;align-items:flex-start;padding:5px 0;border-top:1px solid #eee}' + I + ' .n>span{flex:1;min-width:0;overflow-wrap:anywhere;line-height:1.5}' + I + ' .x{cursor:pointer;color:#999;padding:4px}' + I + ' .ok{color:#1a7f37}</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="flex:1;font-size:14px">주간보고 글</b><span data-x style="cursor:pointer;font-size:18px;padding:0 4px">✕</span></div>' +
    '<div class="b"><div class="r"><button data-w="-7">◀</button><span data-lab style="font-weight:bold;white-space:nowrap"></span><button data-w="7">▶</button><button data-go style="margin-left:auto">세원 다시 조회</button></div>' +
    '<div class="bx"><div class="r"><b>새 소식·메모</b><span class="s">메일을 통째로 붙여넣어도 돼요</span></div><textarea data-in style="height:64px" placeholder="예) 12/28(월) LNY 런칭 및 디스플레이 변경&#10;예) 신규 40대 여성 고객, 데일리백 찾아 베이스워터 구매"></textarea><div class="r" style="margin-top:6px"><input data-d type="date"><button class="m" data-add style="flex:1">반영하기</button></div><div data-notes style="margin-top:8px;max-height:200px;overflow:auto"></div></div>' +
    '<div class="bx"><div class="r"><span style="width:60px;font-weight:bold;color:' + C + '">입점 수</span><input data-tf placeholder="일~토 순서로 (엑셀 칸 복사해서 붙여넣기) 예: 13 4 5 10 11 12" style="flex:1;min-width:180px"></div><div class="r" style="margin-top:6px"><span style="width:60px;font-weight:bold;color:' + C + '">직원</span><input data-st placeholder="계획을 쓸 직원 이름 (쉼표로)" style="flex:1;min-width:180px"></div></div>' +
    '<div data-msg class="s" style="margin-top:10px"></div><div data-out></div></div>';
  host.body.appendChild(P);
  const $ = s => P.querySelector(s), msg = t => { $('[data-msg]').innerHTML = t; };
  let W = sunOf(today()), D = null, seq = 0; // W 보고 주의 일요일, D 세원에서 모은 숫자

  // ── 세원 조회
  async function rows(a, b) {
    const L = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7, 8].map(async st => {
      const q = new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: a, txt_edate: b, Txt_StyleNo: '', sel_zone: '', sel_sletype: st }), r = await fetch('/mulberry/01_Sale/P01031FR.asp?' + q, { credentials: 'include' });
      return [...new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html').querySelectorAll('tr')].filter(t => !t.querySelector('table')).map(t => [...t.cells].map(c => c.textContent.replace(/\s+/g, ' ').trim())).filter(c => c.length >= 19 && /^\d{4}-\d\d-\d\d$/.test(c[0]) && c[0] >= a && c[0] <= b);
    }));
    return [].concat(...L);
  }
  async function joinDates(sd, ed) { // 가입일 (판매 내역 복사와 같은 방식: 안 보이는 창에서 고객 조회)
    const f = host.createElement('iframe'); f.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px'; f.src = '/mulberry/05_Cust/ZZ_Main_Frame.asp?menu=02'; host.body.appendChild(f);
    await Promise.race([new Promise(r => f.onload = r), sleep(15000)]);
    try {
      const fm = f.contentDocument.forms.fm, w = f.contentWindow, radio = (n, v) => [...fm.elements].filter(e => e.name === n).forEach(e => e.checked = e.value === v);
      radio('Rdo_Gu1', 'A'); radio('Rdo_Gu5', 'A'); fm.txt_sdate.value = sd; fm.txt_edate.value = ed;
      allDocs(w.document).forEach(d => { if (d.location.href.includes('P05021FR')) d.__ynOld = 1; }); w.sbCheck('S');
      for (let i = 0; i < 60; i++) {
        await sleep(400); const d = allDocs(w.document).find(d => d.location.href.includes('P05021FR') && !d.__ynOld); if (!d || d.readyState !== 'complete' || !d.body) continue;
        const R = [...d.querySelectorAll('tr')].filter(t => !t.querySelector('table')).map(t => [...t.cells].map(c => c.textContent.trim())).filter(t => t.length > 8 && /^\d+$/.test(t[0]));
        if (R.length || /조회된 정보가 없습니다/.test(d.body.textContent)) { const m = {}; R.forEach(t => { m[digits(t[3])] = t[6]; }); return m; }
      }
      return null;
    } catch (e) { return null; } finally { f.remove(); }
  }
  const sum = L => L.reduce((s, c) => s + num(c[18]), 0);
  function digest(R, jd, off) {
    const cu = {}, tk = {}, day = [0, 0, 0, 0, 0, 0, 0], ty = { 정상: 0, 마크다운: 0, 프로모션: 0, MFS: 0 }, tm = { 정상: 0, 마크다운: 0, 프로모션: 0, MFS: 0 }, cat = { 가방: 0, 지갑: 0, 스카프: 0, 기타: 0 }, it = [], st = {}, ret = [];
    const tn = v => /MFS/i.test(v) ? 'MFS' : /인하/.test(v) ? '마크다운' : /할인|행사|프로모션/.test(v) ? '프로모션' : '정상';
    let bb = 0, blank = 0;
    R.forEach(c => {
      const ph = digits(c[10]), k = c[9] || ph ? c[9] + '|' + ph : '비회원' + blank++, q = num(c[15]), a = num(c[18]), o = cu[k] || (cu[k] = { ph, s: 0, L: {}, d: [] }), code = c[3].toUpperCase(); o.s += a; day[par(c[0]).getDay()] += a; if (q > 0) o.d.push(c[0]);
      const e = c[1] || '-'; st[e] = st[e] || { a: 0, x: 0 }; st[e].a += a;
      if (/^ZAX/.test(code)) { bb++; o.bb = (o.bb || 0) + 1; tk[c[0] + k + e] = 1; return; } if (q > 0) tk[c[0] + k + e] = 1;
      const x = o.L[code] || (o.L[code] = { code, en: c[5] !== c[3] ? c[5] : '', t: tn(c[12]), q: 0, a: 0, d: c[0], e, neg: 0 }); x.q += q; x.a += a; if (q < 0) x.neg = 1;
    });
    let nw = [0, 0], od = [0, 0], cross = [], un = 0, bbBuy = 0;
    Object.values(cu).forEach(o => {
      const L = Object.values(o.L), P1 = L.filter(x => x.q > 0); L.filter(x => x.neg).forEach(x => ret.push(x));
      if (P1.reduce((s, x) => s + x.q, 0) > 1) { cross.push({ s: P1.reduce((s, x) => s + x.a, 0), L: P1 }); if (st[P1[0].e]) st[P1[0].e].x++; }
      P1.forEach(x => { it.push(x); ty[x.t] += x.q; tm[x.t] += x.a; const n = (x.en + ' ' + x.code).toLowerCase(); x.c = /^v|scarf|shawl|muffler/.test(n) || /^V/.test(x.code) ? '스카프' : /^H[HSBG]/.test(x.code) || /mini (alexa|bays|iris|rox|lily|darley|zip)|small darley sat/.test(n) ? '가방' : /^RL/.test(x.code) ? '지갑' : '기타'; cat[x.c] += x.q; x.nm = off && /[가-힣]/.test(off[x.code] || '') ? off[x.code] : x.en || x.code; });
      if (P1.length && o.bb) bbBuy += o.bb; if (!P1.length && o.s <= 0) return; const j = jd && o.ph ? jd[o.ph] : ''; if (!j) { un++; return; } const g = o.d.indexOf(j) >= 0 ? nw : od; g[0]++; g[1] += o.s;
    });
    return { tot: sum(R), day, ty, tm, cat, it: it.sort((a, b) => b.a - a.a), st, ret, bb, bbBuy, tk: Object.keys(tk).length, nw, od, un, cross: cross.sort((a, b) => b.s - a.s), n: it.reduce((s, x) => s + x.q, 0) };
  }
  function basket(R) { // 영수증(날짜·고객) 수와 금액. 그 주에 산 것을 그 주에 반품했으면 뺌
    const g = {}; let i = 0; R.forEach(c => { const ph = digits(c[10]), k = c[9] || ph ? c[9] + '|' + ph : 'x' + i++, o = g[k] || (g[k] = { L: {}, d: {} }); if (/^ZAX/i.test(c[3])) { o.z = (o.z || 0) + num(c[18]); o.d[c[0]] = (o.d[c[0]] || 0) + num(c[18]); return; } const x = o.L[c[3]] || (o.L[c[3]] = { q: 0, d: c[0], a: 0 }); if (num(c[15]) > 0) x.d = c[0]; x.q += num(c[15]); x.a += num(c[18]); });
    const T = []; Object.values(g).forEach(o => { const t = {}; Object.values(o.L).forEach(x => { if (x.q > 0) t[x.d] = (t[x.d] || 0) + x.a; }); Object.keys(t).forEach(d => T.push(t[d] + (o.d[d] || 0))); });
    const s0 = sum(R), n0 = sum(R.filter(c => !/MFS|인하|할인|행사|프로모션/i.test(c[12]))); return { s: s0, n: T.length, at: T.length ? Math.round(s0 / T.length) : 0, low: T.filter(v => v < 5e5).length, fp: s0 > 0 ? Math.round(n0 / s0 * 100) : 0 };
  }
  async function run() {
    const my = ++seq; $('[data-lab]').textContent = md(W) + '(일) ~ ' + md(add(W, 6)) + '(토)'; $('[data-d]').value = today() >= W && today() <= add(W, 6) ? today() : add(W, 6); const o = load(); $('[data-tf]').value = o.tf[W] || ''; D = null; notes(); $('[data-out]').innerHTML = ''; msg('세원에서 판매 내역을 조회하고 있어요… (10초쯤)');
    try {
      const E = add(W, 6), G = await Promise.all([rows(W, E), rows(add(W, -364), add(E, -364)), rows(add(W, -357), add(E, -357)), rows(add(W, -7), add(W, -1))]); if (my !== seq || !P.isConnected) return;
      let off = null; try { if (!window.sewonOfficial) (0, eval)(await (await fetch(RAW + 'siblings.js?t=' + Date.now(), { cache: 'no-store' })).text()); off = (await window.sewonOfficial()).byCode; } catch (e) {}
      const jd = G[0].length ? await joinDates(W, E) : {}; if (my !== seq || !P.isConnected) return;
      D = digest(G[0], jd, off); D.jd = !!jd; D.ly = sum(G[1]); D.next = sum(G[2]); D.w = W;
      const n0 = new Date(), t0 = today(), cut = t0 > E ? E : n0.getHours() >= 20 ? t0 : add(t0, -1); // 진행 중인 주는 마감한 날까지만 전주 같은 요일과 비교
      D.cut = cut >= W ? cut : ''; if (D.cut) { D.a = basket(G[0].filter(c => c[0] <= cut)); D.b = basket(G[3].filter(c => c[0] <= add(cut, -7))); D.days = Math.round((par(cut) - par(W)) / 864e5) + 1; try { const T = JSON.parse(localStorage.getItem('sewon_target') || '{}').days || {}; let g = 0, ok = 1; for (let k = W; k <= cut; k = add(k, 1)) { if (T[k] === undefined) ok = 0; g += num(T[k]); } D.goal = ok ? g : 0; } catch (e) { D.goal = 0; } }
      if (!$('[data-st]').value) $('[data-st]').value = o.st || '김정미, 송예나, 허주현'; // 직원 고정(그 주 판매 여부와 상관없이). 칸에서 고치면 고친 이름이 저장됨
      draw();
    } catch (e) { if (my === seq) msg('<span style="color:#c62828">세원 조회가 안 됐어요. 로그인을 확인하고 [세원 다시 조회]를 눌러 주세요.</span>'); }
  }

  // ── 글 만들기
  const pick = (L, i) => L[((i % L.length) + L.length) % L.length];
  function crm() { // 행사 문자(camp.js)에서 이번 주에 보낸 인원
    try {
      const d = JSON.parse(localStorage.getItem('sewon_camp') || '{}'), k = (JSON.parse(localStorage.getItem('sewon_camp_call') || '{}') || {})[W] || '', E = add(W, 6); let n = 0; const M = [];
      (d.c || []).forEach(c => { const m = Object.keys(c.sent || {}).filter(p => c.sent[p] >= W && c.sent[p] <= E).length; if (m) { n += m; M.push(c.name.replace(/^\d+월\s*/, '')); } });
      return n ? { n, t: M.join(', ') + ' 고객 CRM (LMS' + (k ? ', 콜링' + (/^\d+$/.test(k) ? ' ' + k + '명' : '') : '') + ') 총 ' + n + '명' } : null;
    } catch (e) { return null; }
  }
  function mine(o) { // 이 주에 쓸 소식: 이 주에 적은 것 + 날짜가 이번 주·다음 주에 걸친 것
    const E = add(W, 6), N1 = add(W, 7), N2 = add(W, 13);
    return o.n.map(x => { const ds = dates(x.t, x.d), here = x.d >= W && x.d <= E, nx = ds.filter(r => (r.a >= N1 && r.a <= N2) || (r.b && r.b >= N1 && r.b <= N2)), nw = ds.some(r => r.a <= E && (r.b ? r.b >= W : r.open ? add(r.a, 60) >= W : r.a >= W)); // 종료일 미정인 행사는 두 달까지 계속 나옴
      return { x, here, nx: nx.length ? (nx[0].a >= N1 ? nx[0].a : nx[0].b) : '', now: nw }; }).filter(m => m.here || m.nx || (m.now && m.x.k === 'promo' && m.x.d <= E));
  }
  // 중복 메모: 저장은 그대로 두고 글에는 한 번만. 낱말이 같거나(순서·조사 무시) 한쪽이 다른 쪽에 다 들어 있으면 긴 것만 씀(dup)
  // 숫자·상품·손님이 조금이라도 다르면 빼지 않고 '비슷한 메모'로만 표시(sim). 고객 사례는 날짜가 다르면 다른 손님일 수 있어 빼지 않음
  const words = t => [...new Set(tone(t).toLowerCase().replace(/\(\s*[일월화수목금토]\s*\)/g, ' ').replace(/(\d{1,2})월\s*(\d{1,2})일/g, '$1/$2').replace(/(\d),(?=\d{3})/g, '$1').split(/[^0-9a-z가-힣\/%.]+/).map(w => w.replace(/^[.\/]+|[.\/]+$/g, '').replace(/^([가-힣a-z0-9\/%]{2,}?)(으로|에서|에게|까지는|은|는|이|가|을|를|의|에|도|로|함|됨|임)$/, '$1')).filter(w => w && !/^(및|등|또|그리고)$/.test(w)))];
  const near = (a, b) => { const g = L => { const t = L.join(''), o = []; for (let i = 0; i < t.length - 1; i++) o.push(t.substr(i, 2)); return o; }, x = g(a), y = g(b), n = x.length + y.length; let h = 0; x.forEach(v => { const i = y.indexOf(v); if (i >= 0) { h++; y.splice(i, 1); } }); return n ? 2 * h / n : 0; };
  function marks(M) {
    const A = M.map((m, i) => ({ m, i, w: words(m.x.t) })).sort((a, b) => b.w.length - a.w.length || a.i - b.i), K = [], plan = m => m.nx && !/^(case|traffic|comp)$/.test(m.x.k);
    A.forEach(a => {
      if (!a.m.x.keep && a.w.length) {
        const same = K.filter(k => a.w.every(w => k.w.indexOf(w) >= 0) && (a.w.length === k.w.length || a.w.length >= 3));
        const d = same.filter(k => (k.m.here || !a.m.here) && (k.m.now || !a.m.now) && (plan(k.m) || !plan(a.m)) && ((a.m.x.k !== 'case' && k.m.x.k !== 'case') || a.m.x.d === k.m.x.d))[0];
        if (d) { a.m.dup = d.m.x.t; return; }
        const c = same[0] || K.filter(k => near(a.w, k.w) >= .7)[0]; if (c) a.m.sim = c.m.x.t;
      }
      K.push(a);
    });
    return M;
  }
  // 글에 나오는 날짜에는 항상 요일을 붙임: 12/28 → 12/28(월), 12/18~20 → 12/18(금)~12/20(일). 이미 적힌 요일은 그대로
  const NOT = '\\s*(?:만|천|백|개|명|건|위|원|%|층|호|년|대)', dow = t => {
    const wd = (m, d) => { const y0 = +W.slice(0, 4), L = [y0 - 1, y0, y0 + 1].map(y => new Date(y, m - 1, d)).filter(x => x.getMonth() === m - 1).sort((a, b) => Math.abs(a - par(W)) - Math.abs(b - par(W))); return L.length && +m >= 1 && +m <= 12 ? '(' + WD[L[0].getDay()] + ')' : ''; };
    return t.replace(new RegExp('((?:^|[^\\d/A-Za-z.])(\\d{1,2})/\\d{1,2}(?:\\s*\\([일월화수목금토]\\))?)\\s*~\\s*(\\d{1,2})일?(?![\\d/.,]|' + NOT + ')', 'g'), (a, h, m, d) => +d <= 31 ? h + '~' + m + '/' + d : a)
      .replace(new RegExp('(^|[^\\d/A-Za-z.])(\\d{1,2})/(\\d{1,2})(?![\\d/]|' + NOT + ')(?:\\s*\\(([일월화수목금토])(?:요일)?\\))?', 'g'), (a, h, m, d, w) => { const x = w ? '(' + w + ')' : wd(m, d); return x ? h + m + '/' + d + x : a; });
  };
  function write(o) {
    const M = marks(mine(o)).filter(m => !m.dup), rot = o.rot[W] || {}, wk = Math.round(par(W) / 6048e5), of = (k, f) => M.filter(m => m.here && m.x.k === k && (!f || f(m))).map(m => tone(m.x.t)), out = [], R = k => wk + (rot[k] || 0), pc = (a, b) => b ? Math.round(a / b * 100) : 0;
    const tf = (o.tf[W] || '').split(/[^\d]+/).filter(Boolean).map(Number).slice(0, 7), tt = tf.reduce((s, v) => s + v, 0), uniq = L => L.filter((v, i) => v && L.indexOf(v) === i), S = D, bags = S.it.filter(x => x.c === '가방'), names = L => uniq(L.map(x => x.nm)).slice(0, 3).join(', '), hot = names(bags.length ? bags : S.it), sale = S.it.filter(x => x.t !== '정상'), sq = sale.reduce((s, x) => s + x.q, 0), sa = sale.reduce((s, x) => s + x.a, 0);
    const best = S.day.indexOf(Math.max(...S.day)), buy = M.filter(m => m.here && m.x.k === 'case' && /구매|결제/.test(m.x.t) && !/고민|예정|보류|미구매/.test(m.x.t)).map(m => tone(m.x.t)), think = of('case', m => buy.indexOf(tone(m.x.t)) < 0), c = crm();
    // X7 매출
    const F = [], sg = v => (v >= 0 ? '+' : '') + v + '%', chg = (a, b) => Math.round((a / b - 1) * 100), man = v => Math.round(v / 1e4).toLocaleString('ko-KR') + '만원', A = S.a, B = S.b, pt = (o.tf[add(W, -7)] || '').split(/[^\d]+/).filter(Boolean).map(Number).slice(0, S.days || 0).reduce((x, v) => x + v, 0), ct = tf.slice(0, S.days || 0).reduce((x, v) => x + v, 0);
    if (A && A.n) {
      const dl = md(S.cut) + '까지 '; if (S.goal) F.push(dl + '목표 ' + won(S.goal) + ' 대비 ' + pc(A.s, S.goal) + '% 달성.');
      if (B.n && B.s > 0) F.push((S.goal ? '' : dl) + '전주 같은 기간 대비 매출 ' + sg(chg(A.s, B.s)) + (pt && ct ? ', 입점 ' + sg(chg(ct, pt)) : '') + ', 구매 ' + A.n + '건(전주 ' + B.n + '건), 객단가 ' + man(A.at) + '(전주 ' + man(B.at) + ', ' + sg(chg(A.at, B.at)) + ').');
      if (A.low && (A.low / A.n >= .4 || (B.n && A.at < B.at * .9))) F.push('구매 ' + A.n + '건 중 ' + A.low + '건이 50만원 미만으로 객단가에 영향을 줌.');
      if (A.fp > 0) F.push('정상가 매출 비중 ' + A.fp + '%' + (B.n && B.fp > 0 ? '(전주 ' + B.fp + '%).' : '.'));
    }
    let H = [];
    if (S.n && S.day[best] / S.tot >= .35) H.push(md(add(W, best)) + '(' + WD[best] + ') 하루 ' + won(S.day[best]) + '으로 주간 매출의 ' + pc(S.day[best], S.tot) + '%를 차지함.');
    if (S.it[0]) H.push(S.it[0].nm + ' 제품이 ' + won(Math.round(S.it[0].a / S.it[0].q)) + '으로 단일 제품 최고 판매 금액을 기록함.');
    if (S.ly > 0) H.push('전년 같은 주(' + won(S.ly) + ') 대비 ' + (S.tot >= S.ly ? '+' : '') + pc(S.tot - S.ly, S.ly) + '%.');
    if (S.cross[0]) H.push(uniq(S.cross[0].L.map(x => x.nm)).join(' + ') + ' 동시 구매로 ' + won(S.cross[0].s) + ' 매출 기록.');
    if (S.cat.지갑 + S.cat.스카프) H.push('가방 외 ' + [S.cat.지갑 ? '지갑·소품 ' + S.cat.지갑 + '개' : '', S.cat.스카프 ? '스카프 ' + S.cat.스카프 + '개' : ''].filter(Boolean).join(', ') + '가 함께 판매됨.');
    if (S.n && S.ty.정상 / S.n >= .5) H.push('정상 상품이 판매의 ' + pc(S.ty.정상, S.n) + '%로 정상가 중심의 판매가 이루어짐.'); else if (sq) H.push('할인 상품이 판매의 ' + pc(sq, S.n) + '%로 행사 상품 중심의 판매가 이루어짐.');
    H = H.map((v, i) => pick(H, i + (rot.X7 || 0) * 3)).slice(0, F.length > 2 ? 2 : 3);
    if (S.n) out.push(['X7', '매출 코멘트', [S.jd && S.nw[0] + S.od[0] ? '신규 ' + S.nw[0] + '명 ' + won(S.nw[1]) + ' / 기존 ' + S.od[0] + '명 ' + won(S.od[1]) + ', 합계 ' + won(S.tot) : '합계 ' + won(S.tot), Object.keys(S.ty).filter(k => S.ty[k]).map(k => k + ' ' + S.ty[k] + '개').join(' / ') + ' - 총 ' + S.n + '개' + (S.cross.length ? ', 크로스셀링 ' + S.cross.length + '건' : '') + (S.bb ? ', 바이백 ' + S.bb + '건' : '')].concat(F, H, buy, c ? [c.t] : []), 1]);
    // C51 트래픽
    const Tr = [];
    if (tt) { const mx = tf.indexOf(Math.max(...tf)), we = (tf[0] || 0) + (tf[6] || 0); Tr.push('총 ' + tt + '명 입점, 구매 ' + S.tk + '건으로 CVR ' + pc(S.tk, tt) + '%.', md(add(W, mx)) + '(' + WD[mx] + ') ' + tf[mx] + '명으로 가장 많았으며, 주말 ' + we + '명 / 주중 ' + (tt - we) + '명.'); }
    const Tt = Tr.concat(of('traffic')); if (Tt.length) out.push(['C51', '트래픽', Tt]);
    // C77 고객
    const Cu = []; if (S.jd && S.nw[0] + S.od[0]) { const a = S.nw[0] + S.od[0], n = S.nw[0] >= S.od[0]; Cu.push(pick([(n ? '신규' : '기존') + ' 고객 비중이 ' + pc(Math.max(S.nw[0], S.od[0]), a) + '%로 ' + (n ? '신규 고객 중심의 구매가 이루어짐.' : '기존 고객의 재구매가 중심이 됨.'), '신규 ' + S.nw[0] + '명, 기존 ' + S.od[0] + '명 구매. 1인당 구매 금액은 신규 ' + won(S.nw[0] ? Math.round(S.nw[1] / S.nw[0]) : 0) + ', 기존 ' + won(S.od[0] ? Math.round(S.od[1] / S.od[0]) : 0) + '.'], R('C77'))); }
    if (hot) Cu.push(pick([hot + ' 등이 판매됨.', '판매 상품은 ' + hot + ' 순으로 금액이 높았음.'], R('C77'))); if (S.bb) Cu.push('바이백 ' + S.bb + '건 진행' + (S.bbBuy === S.bb ? ', 새 제품 구매로 연결함.' : '함.'));
    if (Cu.length + think.length) out.push(['C77', '고객', Cu.concat(think), 1]);
    // N81·N82 행사, AB81 경쟁사
    const Pr = M.filter(m => m.x.k === 'promo' && m.now && m.x.d <= add(W, 6)).map(m => /(니다|요)[.!]?$/.test(m.x.t) ? tone(m.x.t) : m.x.t), dept = Pr.filter(t => /롯데|백화점|카드|사은|상품권|히든/.test(t)), mul = Pr.filter(t => dept.indexOf(t) < 0);
    if (dept.length) out.push(['N81', '백화점 프로모션', dept]); if (mul.length) out.push(['N82', '멀버리 프로모션', mul]); if (of('comp').length) out.push(['AB81', '경쟁사·홍보', of('comp')]);
    // C85 프로모션 반응
    const Re = sq ? [pick(['할인 상품 ' + sq + '개 판매(' + won(sa) + ', 매출의 ' + pc(sa, S.tot) + '%). ' + names(sale) + ' 등이 판매됨.', Object.keys(S.ty).filter(k => k !== '정상' && S.ty[k]).map(k => k + ' ' + S.ty[k] + '개').join(', ') + ' 판매로 전체 매출의 ' + pc(sa, S.tot) + '%를 차지함. 주요 상품은 ' + names(sale) + '.'], R('C85'))] : []; const Rx = Re.concat(of('react')); if (Rx.length) out.push(['C85', '프로모션 반응', Rx, sq ? 1 : 0]);
    const Et = of('etc', m => !m.nx); if (Et.length) out.push(['C88', '기타 (재고·매장)', Et]);
    // 다음 주 계획
    const Nx = M.filter(m => m.nx && !/^(case|traffic|comp)$/.test(m.x.k)).sort((a, b) => a.nx < b.nx ? -1 : 1), has = re => Nx.filter(m => re.test(m.x.t))[0], cut = t => { t = tone(t); return t.length > 90 ? t.slice(0, 88).replace(/[\s,/·]+\S*$/, '') + '.' : t; };
    const nw = x => x && x >= add(W, 7) && x <= add(W, 13), starts = m => dates(m.x.t, m.x.d).some(v => nw(v.a)), ends = m => !starts(m) && dates(m.x.t, m.x.d).some(v => nw(v.b)); // 다음 주에 시작하는지, 끝나는지
    const end = has(/(마크다운|시즌오프|세일|프로모션).{0,20}(종료|마감|마지막|까지)|(종료|마감).{0,12}(마크다운|시즌오프|세일)/) || Nx.filter(m => m.x.k === 'promo' && ends(m) && !/사은|상품권/.test(m.x.t))[0], prs = Nx.filter(m => starts(m) && /프로모션|할인/.test(m.x.t) && /부터|시작|기간|진행|~/.test(m.x.t)), pr = prs.filter(m => /\d\s*%/.test(m.x.t))[0] || prs[0], la = has(/런칭|론칭|신상|LNY|출시|컬렉션/i), gi = has(/사은|상품권/), pct = pr && (pr.x.t.replace(/\d+\s*%\s*(?:→|->|에서)\s*(?=\d+\s*%)/g, '').match(/\d{1,2}\s*%/) || [''])[0], pn = pct ? pct + ' 프로모션' : '프로모션';
    const ln = la && (/LNY/i.test(la.x.t) ? 'LNY' : (la.x.t.match(/([가-힣A-Za-z]+)\s*(런칭|론칭|출시|컬렉션)/) || ['', '신상품'])[1]);
    const nd = (m, last) => { const L = []; dates(m.x.t, m.x.d).forEach(v => [v.a, v.b].forEach(x => { if (x && x >= add(W, 7) && x <= add(W, 13)) L.push(x); })); L.sort(); return md(last ? L[L.length - 1] : L[0]); };
    const ew = end && (end.x.t.match(/마크다운|시즌오프|세일/) || end.x.t.match(/프로모션/) || ['행사'])[0], done = [], SC = []; // SC 다음 주 일정 문장, done 문장으로 쓴 소식
    if (end) { done.push(end); SC.push(nd(end) + ' ' + ew + ' 마지막 날까지 판매에 집중.'); }
    if (pr) { done.push(...prs); SC.push(nd(pr, 1) + '부터 ' + pn + ' 진행. 해당 상품의 재고를 확인하고 진열 변경.'); }
    if (la) { done.push(la); SC.push(nd(la) + ' ' + ln + ' 런칭에 맞춰 디스플레이 변경 및 신상품 안내 시작.'); }
    if (gi && gi !== pr) { done.push(gi); SC.push(ends(gi) ? nd(gi) + ' 사은행사 종료 전까지 관심 고객 방문 약속 확보.' : nd(gi) + ' 사은행사 일정에 맞춰 관심 고객 방문 약속 확보.'); }
    Nx.forEach(m => { if (m.x.k === 'promo' && end && /마크다운|시즌오프/.test(m.x.t) && !/부터/.test(m.x.t)) done.push(m); });
    const loose = M.filter(m => m.here && m.x.k === 'promo' && !dates(m.x.t, m.x.d).length && /\d\s*%|예정|종료|환원|시작/.test(m.x.t) && m.x.t.length <= 60 && !/공유 ?드린|미팅|살펴|말씀|확인 후|일부는/.test(m.x.t)); // 날짜 없는 행사 소식
    const EV = []; // 다음 주 일정에서 나온 계획
    if (end) EV.push(ew + ' 종료 전까지 구매를 고민 중인 고객에게 우선 연락하여 마지막 구매 기회를 안내.'); if (pr) EV.push(pn + ' 해당 상품을 비구매 캡춰 고객의 관심 상품과 비교하여 개별 안내.', '신규 입점 고객에게 ' + pn + ' 상품을 먼저 제안하고, 정상 상품과 비교 안내하여 구매 전환 유도.'); if (la) EV.push(ln + ' 런칭에 맞춰 신상품에 관심 있을 기존 고객을 선별하여 CRM 진행.', ln + ' 진열을 활용해 매장 앞 고객의 입점을 유도하고 신상품을 한 번씩 소개하기.'); if (gi) EV.push('사은 혜택을 기다리는 고객에게 일정과 금액대를 미리 안내하여 행사 기간 방문 약속 잡기.');
    const GA = ['비구매 캡춰 고객의 관심 상품을 다시 확인하여 맞춤 상품 제안. 구매 전환 1건 목표.', '이번 주 신규 구매 고객에게 사후 연락하여 재방문으로 이어질 수 있도록 관계 형성.', '바이백 문의 고객 콜링으로 방문 예약 연결 및 새 제품 구매 유도.', '최근 6개월 내 방문이 없는 기존 고객을 선별하여 개별 CRM 진행. 방문 약속 2건 목표.', '매장 앞에서 망설이는 고객에게 먼저 다가가 입점 유도. 비구매 캡춰 3건 목표.', '고민 후 돌아간 고객에게 당일 안에 상품 사진과 가격을 문자로 안내하여 재방문 유도.', '재고가 없어 구매하지 못한 고객의 희망 상품을 확인하고 입고 시 우선 연락.', '고객별 구매 이력을 확인하여 보유하지 않은 디자인과 컬러 위주로 제안.'];
    const GB = [S.cat.스카프 ? '가방 구매 고객에게 어울리는 스카프를 함께 착용해 보시도록 제안. 크로스셀링 1건 목표.' : '이번 주 판매가 없었던 스카프를 가방과 함께 제안. 크로스셀링 1건 목표.', S.cat.지갑 ? '가방과 같은 컬러의 지갑을 연결 제안하여 객단가 향상. 크로스셀링 1건 목표.' : '이번 주 판매가 없었던 지갑·카드홀더를 선물용으로 제안. 1건 목표.', hot ? hot.split(', ')[0] + '처럼 반응이 좋았던 상품을 우선 제안하고 재고와 컬러를 미리 확인.' : '주력 가방의 재고와 컬러를 미리 확인하고 우선 제안.', S.n && S.ty.정상 / S.n < .5 ? '할인 상품 고객에게 정상 상품도 함께 비교 안내하여 정상 판매 비중 높이기.' : '정상가 신상품 위주로 제안하여 정상 판매 비중 유지.', S.nw[0] < S.od[0] ? '신규 고객 비중을 높이기 위해 첫 방문 고객의 고객 카드 등록 확대.' : '기존 고객 재구매를 높이기 위해 관심 상품 입고 시 먼저 안내.', '선물 목적 고객에게 예산대별 상품을 2~3개씩 바로 제안할 수 있도록 준비.'];
    const GS = ['비구매 캡춰 고객 중 사은 대기, 재고 문의 고객을 나눠 다음 행사와 입고 일정에 맞춰 재연락.', '요일별 입점과 매출 흐름을 참고하여 입점이 많은 시간대에 맞춰 운영.', '문의가 많았던 상품의 재고를 확인하고 부족한 컬러는 RT로 미리 확보.', '진열과 컬러 구성을 점검하여 매장 앞 고객의 시선을 끌 수 있도록 디스플레이 관리.', '객단가 향상을 위해 가방과 지갑·스카프를 함께 진열하여 연결 구매 유도.'];
    out.push(['J92', '다음 주 매장 계획', uniq(SC.concat(Nx.filter(m => done.indexOf(m) < 0).concat(loose).map(m => cut(m.x.t)))).concat(of('plan', m => !m.nx), pick(GS, R('J92')), S.next > 0 ? '전년 같은 주 매출 ' + won(S.next) + ' 감안하여 목표 관리.' : ''), 1]);
    const used = {}, take = (L, i) => { for (let j = 0; j < L.length; j++) { const v = pick(L, i + j); if (!used[v]) { used[v] = 1; return v; } } return pick(L, i); };
    ($('[data-st]').value || '').split(/[,，\s]+/).filter(Boolean).slice(0, 6).forEach((n, i) => { const k = 'J' + (93 + i), r = rot[k] || 0; out.push([k, n + ' 계획', [EV.length && i < EV.length ? take(EV, i + r) : take(GA, wk + i * 3 + r), i % 2 || EV.length > i ? take(i % 2 ? GA : GB, wk + i * 2 + r) : take(GB, wk + i + r)], 1]); });
    if (of('edu').length) out.push(['C101', '교육', of('edu')]);
    return out.map(x => [x[0], x[1], dow(uniq(x[2]).join('\n').replace(/\.\.+/g, '.')), x[3]]);
  }
  function draw() {
    const o = load(), ov = o.ov[W] || {}; notes(); if (!D) return;
    const L = write(o), t = today(), part = t >= W && t <= add(W, 6);
    msg('<span class="ok">✓</span> 세원 숫자 반영' + (part ? ' · <b>' + mdw(t) + ' 지금까지</b>의 숫자예요' : '') + (D.jd ? '' : ' · 신규/기존은 조회가 안 돼서 뺐어요') + (D.un && D.jd ? ' · 신규/기존을 모르는 고객 ' + D.un + '명은 인원에서 뺐어요' : '') + (D.ret.length ? '<br>반품: ' + esc(D.ret.map(x => x.nm || x.en || x.code).join(', ')) + ' (개수에서 뺐어요)' : '') + '<br>계획은 정해 둔 문구에서 고른 제안이에요. 실제로 할 일에 맞게 고쳐 주세요.<br><b>복사한 뒤 엑셀 칸을 한 번만 누르고 Ctrl+V</b> 하면 한 칸에 다 들어가요 (더블클릭하고 붙이면 앞뒤에 따옴표가 붙어요).');
    $('[data-out]').innerHTML = L.map(x => '<div class="bx"><div class="r"><b>' + esc(x[1]) + ' <span class="s" style="font-weight:normal">' + x[0] + (ov[x[0]] != null ? ' · 직접 고침' : '') + '</span></b>' + (ov[x[0]] != null ? '<button data-re="' + x[0] + '">처음대로</button>' : x[3] ? '<button data-ro="' + x[0] + '">다른 문구</button>' : '') + '<button class="m" data-cp="' + x[0] + '">복사</button></div><textarea data-c="' + x[0] + '">' + esc(ov[x[0]] != null ? ov[x[0]] : x[2]) + '</textarea></div>').join('');
    fit();
  }
  let ED = ''; // 고치고 있는 메모
  let skip = 0, older = 0, cuts = [], batch = []; // cuts: 방금 붙여넣은 글에서 뺀 부탁·안내 문장
  const mdw = x => md(x) + '(' + WD[par(x).getDay()] + ')';
  // 줄바꿈 없이 한 줄에: 넘치면 글자를 11px까지 줄이고, 그래도 넘치면 메모는 …로 줄임(누르면 다 보임), 글 칸은 줄바꿈
  const cv = host.createElement('canvas').getContext('2d'), wide = (t, z) => { cv.font = z + 'px "Malgun Gothic",sans-serif'; return cv.measureText(t).width; };
  const size = (L, w, z) => { while (z > 11 && L.some(t => wide(t, z) > w)) z -= .5; return z; };
  function fit() {
    P.querySelectorAll('.ft').forEach(e => { if (e.clientWidth) e.style.fontSize = size([e.textContent], e.clientWidth - 2, 13) + 'px'; });
    P.querySelectorAll('[data-c]').forEach(a => { const c = host.defaultView.getComputedStyle(a), w = a.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - 2; if (w > 0) a.style.fontSize = size(a.value.split('\n'), w, 12) + 'px'; a.style.height = 'auto'; a.style.height = Math.min(260, a.scrollHeight + 4) + 'px'; });
  }
  function notes() {
    const M = marks(mine(load())).sort((a, b) => a.x.d < b.x.d ? 1 : -1), nd = M.filter(m => m.dup).length, cut = t => esc(t.length > 24 ? t.slice(0, 23) + '…' : t);
    // 한 번에 넣은 묶음: id 앞부분이 넣은 시각이라 2초 안에 들어간 것을 같은 묶음으로 봄
    const at = x => parseInt(String(x.id).slice(0, 8), 36) || 0, all = load().n, lt = Math.max(0, ...M.map(m => at(m.x))), bt = all.filter(x => lt - at(x) < 2000); batch = bt.map(x => x.id);
    const wipe = M.length > 1 ? '<div class="s" style="display:flex;gap:12px;margin-bottom:4px">' + (bt.length > 1 && bt.length < M.length ? '<u data-wipe="last" style="cursor:pointer">마지막에 넣은 ' + bt.length + '개 지우기</u>' : '') + '<u data-wipe="all" style="cursor:pointer">메모 ' + M.length + '개 모두 지우기</u></div>' : '';
    $('[data-notes]').innerHTML = wipe + (older ? '<div class="s">아래에 이어진 예전 메일은 빼고 맨 위 메일만 넣었어요.</div>' : '') + (cuts.length ? '<details data-cutbox class="s"><summary style="cursor:pointer">본사가 매장에 부탁·안내한 문장 ' + cuts.length + '개는 뺐어요 · 보기</summary>' + cuts.map((t, i) => '<div class="n"><span>' + esc(t) + '</span><u data-cut="' + i + '" style="flex:none;cursor:pointer;color:#6b3d8f">넣기</u></div>').join('') + '</details>' : '') + (skip ? '<div class="s">이미 있는 메모 ' + skip + '건은 다시 넣지 않았어요.</div>' : '') + (nd ? '<div class="s">겹치는 메모 ' + nd + '건은 글에 한 번만 넣었어요.</div>' : '') + (M.length ? M.map(m => m.x.id === ED ? '<div class="n"><textarea data-ei style="flex:1;min-width:0;height:52px">' + esc(m.x.t) + '</textarea><button data-es class="m" style="flex:none">저장</button><button data-ec style="flex:none">취소</button></div>' : '<div class="n"><span' + (m.dup ? ' style="color:#aaa"' : '') + '><span class="ft" title="' + esc(m.x.t) + '">' + esc(m.x.t) + '</span><span class="s">' + mdw(m.x.d) + ' 적음 · <u data-edit="' + m.x.id + '" style="cursor:pointer;color:#6b3d8f">수정</u>' + (m.nx && m.x.k !== 'case' && !m.dup ? ' · <b class="ok">' + mdw(m.nx) + ' 다음 주 계획에 반영</b>' : '') + (m.dup ? ' · “' + cut(m.dup) + '”와 겹쳐서 뺌 · <u data-keep="' + m.x.id + '" style="cursor:pointer;color:#6b3d8f">그래도 넣기</u>' : m.sim ? ' · <span style="color:#b26a00">“' + cut(m.sim) + '”와 비슷해요. 같은 내용이면 ✕</span>' : '') + '</span></span><select data-k="' + m.x.id + '">' + KIND.map(k => '<option value="' + k[0] + '"' + (k[0] === m.x.k ? ' selected' : '') + '>' + k[1] + '</option>').join('') + '</select><span class="x" style="flex:none" data-del="' + m.x.id + '" title="지우기">✕</span></div>').join('') : '<div class="s">아직 넣은 소식이 없어요. 넣으면 아래 글과 계획에 바로 들어가요.</div>'); skip = 0; older = 0; fit();
  }
  function copy(b, v) { const x = host.createElement('textarea'); let ok = false; x.value = v; x.style.cssText = 'position:fixed;top:0;left:-999px'; host.body.appendChild(x); x.select(); try { ok = host.execCommand('copy'); } catch (e) {} x.remove(); const t = b.dataset.t || (b.dataset.t = b.textContent); b.textContent = ok ? '복사됨 ✓' : '복사 실패'; setTimeout(() => b.textContent = t, 1500); }
  P.addEventListener('click', e => {
    const g = a => e.target.closest('[' + a + ']'); let b;
    if (g('data-x')) return P.remove();
    if ((b = g('data-w'))) { W = add(W, +b.dataset.w); return run(); }
    if (g('data-go')) return run();
    if (g('data-add')) { const a = $('[data-in]'), Q = split(a.value), L = Q.L, d = $('[data-d]').value || today(); if (!L.length && !Q.cut.length) return a.focus(); cuts = Q.cut; older = Q.older; mut(o => { L.forEach((q, i) => { const t = q.t; if (o.n.some(x => x.t === t && x.d === d)) skip++; else o.n.push({ id: Date.now().toString(36) + i, d, t, k: q.k || kindOf(t) }); }); }); a.value = ''; return draw(); }
    if ((b = g('data-cut'))) { const t = cuts.splice(+b.dataset.cut, 1)[0]; mut(o => { o.n.push({ id: Date.now().toString(36) + 'c', d: $('[data-d]').value || today(), t, k: kindOf(t) }); }); return draw(); }
    if (e.target.classList.contains('ft')) { e.target.classList.toggle('op'); return; }
    if ((b = g('data-wipe'))) { if (b.dataset.ok !== '1') { b.dataset.ok = 1; b.textContent = '정말 지울까요? 한 번 더 누르세요'; b.style.color = '#c62828'; return; } const ids = b.dataset.wipe === 'last' ? batch : mine(load()).map(m => m.x.id); cuts = []; mut(o => { o.n = o.n.filter(x => ids.indexOf(x.id) < 0); }); return draw(); }
    if ((b = g('data-keep'))) { mut(o => { const x = o.n.find(x => x.id === b.dataset.keep); if (x) x.keep = 1; }); return draw(); }
    if ((b = g('data-edit'))) { ED = b.dataset.edit; notes(); const a = $('[data-ei]'); if (a) { a.focus(); a.setSelectionRange(a.value.length, a.value.length); } return; }
    if (g('data-ec')) { ED = ''; notes(); return fit(); }
    if (g('data-es')) return saveMemo();
    if ((b = g('data-del'))) { mut(o => { o.n = o.n.filter(x => x.id !== b.dataset.del); }); return draw(); }
    if ((b = g('data-ro'))) { mut(o => { const r = o.rot[W] = o.rot[W] || {}; r[b.dataset.ro] = (r[b.dataset.ro] || 0) + 1; }); return draw(); }
    if ((b = g('data-re'))) { mut(o => { if (o.ov[W]) delete o.ov[W][b.dataset.re]; }); return draw(); }
    if ((b = g('data-cp'))) { // 여러 줄은 따옴표로 감싸야 엑셀이 한 칸(합쳐진 칸 포함)에 줄바꿈째 넣음
      const v = $('[data-c="' + b.dataset.cp + '"]').value.replace(/\s+$/, ''); return copy(b, v.indexOf('\n') >= 0 ? '"' + v.replace(/"/g, '""') + '"' : v); }
  });
  function saveMemo() { // 메모 글만 바꿈(적은 날·구분은 그대로). 비우면 저장하지 않음
    const a = $('[data-ei]'), v = a.value.replace(/\s+/g, ' ').trim(); if (!v) return a.focus();
    mut(o => { const x = o.n.find(x => x.id === ED); if (x) x.t = v; }); ED = ''; return draw();
  }
  P.addEventListener('keydown', e => { if (!e.target.hasAttribute('data-ei') || e.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); saveMemo(); } else if (e.key === 'Escape') { ED = ''; notes(); fit(); } });
  P.addEventListener('change', e => {
    const t = e.target; if (t.dataset.k) { mut(o => { const x = o.n.find(x => x.id === t.dataset.k); if (x) x.k = t.value; }); return draw(); }
    if (t.dataset.c) { mut(o => { (o.ov[W] = o.ov[W] || {})[t.dataset.c] = t.value; }); return draw(); }
    if (t.hasAttribute('data-tf')) { mut(o => { o.tf[W] = t.value.trim(); }); return draw(); }
    if (t.hasAttribute('data-st')) { mut(o => { o.st = t.value.trim(); }); return draw(); }
  });
  $('[data-tf]').addEventListener('paste', e => { const v = (e.clipboardData && e.clipboardData.getData('text') || '').trim(); if (/\n/.test(v)) { e.preventDefault(); e.target.value = v.split(/\s+/).join(' '); mut(o => { o.tf[W] = e.target.value; }); draw(); } }); // 엑셀 세로 칸
  run();
})();
