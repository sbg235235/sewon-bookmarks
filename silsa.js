// 재고 실사: 폰(QRbot)으로 찍은 CSV 여러 개 + 무선 바코드로 찍은 것을 합쳐 세원 매장재고(P04091FR)와 비교해 차이를 보여 줌
// 세원에는 조회만 함(실사등록은 건드리지 않음). 찍은 기록은 이 PC의 이 브라우저(localStorage sewon_silsa)에만 저장
(async () => {
  const PID = 'sewon_silsa', KEY = 'sewon_silsa', C = '#6b3d8f', T = window.top.document;
  const allDocs = (d, a = []) => { a.push(d); d.querySelectorAll('iframe,frame').forEach(f => { try { f.contentDocument && allDocs(f.contentDocument, a); } catch (x) {} }); return a; };
  const host = allDocs(T).filter(d => d.body && d.body.tagName === 'BODY' && !/Top_Menu|Left_Menu|Calendar|P0\d+FR/i.test(d.location.pathname) && d.location.href !== 'about:blank' && !(d.defaultView.frameElement && d.defaultView.frameElement.tagName === 'IFRAME')).pop() || T;
  const old = host.getElementById(PID); if (old) { old.remove(); return; }
  const p2 = n => String(n).padStart(2, '0'), num = v => +(String(v || '0').replace(/[^\d-]/g, '') || 0) || 0;
  const now = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()); };
  const day = s => { const a = s.split('-').map(Number); return a[1] + '/' + a[2] + '(' + '일월화수목금토'[new Date(a[0], a[1] - 1, a[2]).getDay()] + ')'; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // 저장: f 파일들[{n 이름, r [[일시, 품번, 사이즈, 수량]], x [상품 택이 아닌 바코드]}], m 무선 바코드로 찍은 것, fix 직접 고친 수량
  let S = { f: [], m: [], fix: {}, why: {} }; // why 차이 난 이유
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); S = { f: Array.isArray(o.f) ? o.f : [], m: Array.isArray(o.m) ? o.m : [], fix: o.fix || {}, why: o.why || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { msg('저장 공간이 부족해서 저장하지 못했어요. 창을 닫지 말고 끝내 주세요.', 1); return false; } };

  // 택 바코드: 품번 + 색상 + 사이즈 (VS4503/576Q633 Q633 F)
  const parse = t => { const m = String(t || '').trim().toUpperCase().match(/^([A-Z]{2}\d{4}\/[0-9A-Z]{3})([A-Z]\d{3})-?\2-?(.+)$/); return m ? { c: m[1] + m[2], z: m[3].trim() } : null; };
  const key = (c, z) => c + '|' + (z || 'F').toUpperCase().replace(/\s/g, '');
  function csv(t) {
    const out = []; let row = [], v = '', q = false; t = t.replace(/^\uFEFF/, '');
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { v += '"'; i++; } else q = false; } else v += ch; }
      else if (ch === '"') q = true; else if (ch === ',' || ch === ';' || ch === '\t') { row.push(v); v = ''; } else if (ch === '\n') { row.push(v.replace(/\r$/, '')); out.push(row); row = []; v = ''; } else v += ch;
    }
    if (v || row.length) { row.push(v.replace(/\r$/, '')); out.push(row); }
    return out;
  }

  const P = host.createElement('div'), I = '#' + PID; P.id = PID;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:640px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);box-sizing:border-box;overflow:auto;z-index:99999;background:#fff;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px "Malgun Gothic",sans-serif;color:#222';
  P.innerHTML = '<style>' + I + ' button{box-sizing:border-box;height:28px;padding:0 10px;border:1px solid ' + C + ';border-radius:6px;background:#f5effa;color:' + C + ';font:bold 12px "Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer}' + I + ' button.m{background:' + C + ';color:#fff}' +
    I + ' .ch{height:26px;border-radius:13px;background:#fff;border-color:#d8cfe2;font-weight:normal}' + I + ' .ch.on{background:' + C + ';color:#fff;border-color:' + C + '}' +
    I + ' .b{padding:10px 12px 12px}' + I + ' .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap}' + I + ' .s{color:#777;font-size:12px}' + I + ' .bx{border:1px solid #d8cfe2;border-radius:8px;padding:8px 10px;margin-top:8px}' +
    I + ' input{box-sizing:border-box;height:28px;padding:0 6px;border:1px solid #d8cfe2;border-radius:6px;background:#fff;font:12px "Malgun Gothic",sans-serif}' +
    I + ' .dz{border:2px dashed #d8cfe2;border-radius:8px;padding:12px;text-align:center;color:#777;cursor:pointer}' + I + ' .dz.ov{background:#f5effa;border-color:' + C + '}' +
    I + ' .fl{display:flex;gap:6px;align-items:center;padding:3px 0;font-size:12px}' + I + ' .fl span:first-child{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' + I + ' .x{cursor:pointer;color:#999;padding:2px 4px}' +
    I + ' table{width:100%;border-collapse:collapse;margin-top:8px;font-size:12px}' + I + ' th{background:#efe8f5;white-space:nowrap}' + I + ' th,' + I + ' td{border:1px solid #ddd;padding:4px 6px}' + I + ' .c{text-align:center;white-space:nowrap}' + I + ' td input{width:46px;height:24px;text-align:center}' + I + ' td button{height:24px;padding:0 8px;font-size:11px}' + I + ' .fx{border-color:' + C + ';color:' + C + ';font-weight:bold}' +
    I + ' .pc{white-space:nowrap;cursor:pointer}' + I + ' .pc img{width:36px;height:45px;object-fit:contain;background:#f7f5f9;border-radius:4px;vertical-align:middle;margin-right:6px}' + I + ' .bg td{text-align:center;background:#fbf9fd}' + I + ' .bi{max-width:100%;height:300px;object-fit:contain}' + I + ' .th{width:44px;height:55px;object-fit:cover;border:2px solid transparent;border-radius:4px;cursor:pointer}' + I + ' .th.on{border-color:' + C + '}' + I + ' .mi{color:#c62828;font-weight:bold}' + I + ' .pl{color:#1565c0;font-weight:bold}' + I + ' summary{cursor:pointer;color:' + C + ';font-weight:bold}' + I + ' .last{margin-top:8px;padding:8px;border-radius:6px;font-size:16px;font-weight:bold;text-align:center}' + I + ' .last.g{background:#e6f4ea;color:#1a7f37}' + I + ' .last.e{background:#fdecea;color:#c62828}</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="flex:1;font-size:14px">재고 실사 비교</b><span data-x style="cursor:pointer;font-size:18px;padding:0 4px">✕</span></div>' +
    '<div class="b"><div class="dz" data-dz>폰에서 받은 <b>CSV 파일</b>을 여기에 끌어다 놓거나 눌러서 고르세요 (여러 개 한꺼번에 가능)</div><input type="file" data-file accept=".csv,text/csv,.txt" multiple style="display:none"><div data-files></div>' +
    '<details class="bx" data-sc><summary>무선 바코드로 바로 찍기</summary><div class="r" style="margin-top:8px"><input data-in autocomplete="off" spellcheck="false" placeholder="이 칸을 누르고 찍으세요" style="flex:1;min-width:180px;height:38px;font-size:14px;ime-mode:disabled"><button data-un style="height:38px">방금 것 취소</button></div><div data-last></div></details>' +
    '<div data-log></div>' +
    '<div data-msg class="s" style="margin-top:8px"></div><div data-out></div></div>';
  host.body.appendChild(P);
  const $ = s => P.querySelector(s), msg = (t, bad) => { const e = $('[data-msg]'); e.textContent = t || ''; e.style.color = bad ? '#c62828' : '#777'; };
  $('[data-x]').onclick = () => P.remove();

  // ── 파일 넣기: QRbot 파일에는 예전 기록까지 다 들어 있어서, 이미 넣은 줄(같은 시각·같은 바코드)은 뺀다
  async function addFiles(list) {
    const say = []; let bad = 0;
    for (const f of [...list]) {
      const L = csv(await f.text()), h = (L[0] || []).map(v => v.trim().toUpperCase()), iD = h.indexOf('DATE'), iC = h.indexOf('CODECONTENT'), iQ = h.indexOf('QUANTITY');
      if (iD < 0 || iC < 0) { say.push(f.name + ': QRbot CSV가 아니에요.'); bad = 1; continue; }
      const seen = {}; S.f.forEach(o => { o.r.forEach(r => { seen[r[0] + r[1] + r[2]] = 1; }); o.x.forEach(r => { seen[r[0] + r[1]] = 1; }); });
      const o = { n: f.name, r: [], x: [] }; let dup = 0;
      L.slice(1).forEach(a => {
        const t = (a[iD] || '').slice(0, 19), v = (a[iC] || '').trim(); if (!/^\d{4}-\d\d-\d\d \d\d:\d\d/.test(t) || !v) return;
        const p = parse(v), q = iQ < 0 ? 1 : Math.max(1, num(a[iQ]));
        if (seen[t + (p ? p.c + p.z : v)]) { dup++; return; }
        if (p) o.r.push([t, p.c, p.z, q]); else o.x.push([t, v]);
      });
      if (o.r.length || o.x.length) S.f.push(o);
      if (dup) say.push(f.name + ': 이미 넣은 ' + dup + '줄은 뺐어요.');
      else if (!o.r.length) { say.push(f.name + ': 제품 바코드가 없어요.'); bad = 1; }
    }
    days = null; from = to = ''; if (save()) msg(say.join(' '), bad); refresh();
  }
  const dz = $('[data-dz]'), fi = $('[data-file]');
  dz.onclick = () => fi.click(); fi.onchange = () => { addFiles(fi.files).then(() => { fi.value = ''; }); };
  P.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('ov'); }); P.addEventListener('dragleave', () => dz.classList.remove('ov'));
  P.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('ov'); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });

  // ── 무선 바코드: 한글 입력 상태에서도 되게 글자 대신 '눌린 키'로 읽는다. 되면 삑, 안 되면 낮은 소리 두 번
  let ac = null; const beep = ok => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); (ok ? [[1500, 0, .09]] : [[220, 0, .22], [220, .3, .3]]).forEach(a => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ok ? 'sine' : 'square'; o.frequency.value = a[0]; g.gain.value = ok ? .4 : .25; o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + a[1]); o.stop(ac.currentTime + a[1] + a[2]); }); } catch (e) {} };
  const inp = $('[data-in]'), last = (t, ok) => { $('[data-last]').innerHTML = '<div class="last ' + (ok ? 'g' : 'e') + '">' + esc(t) + '</div>'; };
  let keys = '';
  inp.addEventListener('keydown', e => {
    e.stopPropagation(); const k = e.code || '';
    if (k !== 'Enter' && k !== 'NumpadEnter' && e.key !== 'Enter') {
      const m = k.match(/^(?:Key([A-Z])|(?:Digit|Numpad)(\d))$/);
      keys = k === 'Backspace' ? keys.slice(0, -1) : keys + (m ? m[1] || m[2] : k === 'Slash' || k === 'NumpadDivide' ? '/' : k === 'Minus' || k === 'NumpadSubtract' ? '-' : ''); return;
    }
    e.preventDefault(); const p = parse(inp.value) || parse(keys), raw = inp.value; keys = ''; if (!raw && !p) return;
    if (!p) { beep(false); last('✕ 안 됐어요. 다시 찍어 주세요 (' + raw.slice(0, 30) + ')', false); }
    else {
      const t = now(), dd = t.slice(0, 10); S.m.push([t, p.c, p.z, 1]); const saved = save(); beep(saved);
      if (days && !days[dd]) { days = null; from = to = ''; }
      const n = S.m.filter(r => r[0].slice(0, 10) === dd); last('✓ ' + p.c + (p.z === 'F' ? '' : ' ' + p.z) + ' · 이 제품 ' + n.filter(r => r[1] === p.c && r[2] === p.z).length + '개째 · 모두 ' + n.length + '개', saved); refresh();
    }
    inp.blur(); inp.value = ''; inp.focus();
  });
  $('[data-un]').onclick = () => { const r = S.m.pop(); if (r) { save(); last('취소했어요: ' + r[1], false); refresh(); } inp.focus(); };

  // ── 세원 매장재고 (조회만). 기준일은 찍은 날
  const cache = {};
  async function query(d) {
    const b = new URLSearchParams({ h_act_yn: 'Y', txt_sizest: '', size_wi: '', txt_G1: '', txt_G2: '', txt_G3: '', txt_G4: '', txt_G5: '', txt_sdate: d, txt_sstyleno: '', txt_sstylename: '', sel_zone: '', chk_jaego: 'Y', txt_PG: '' });
    const r = await fetch('/mulberry/04_Stock/P04091FR.asp', { method: 'POST', credentials: 'include', referrer: location.origin + '/mulberry/04_Stock/ZZ_Main_Frame.asp?menu=02', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: b.toString() });
    const o = {};
    new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html').querySelectorAll('tr[onclick*="Pop_StyleDetail"]').forEach(tr => {
      const c = [...tr.children].map(x => x.textContent.replace(/\s+/g, ' ').trim()), cd = c[0].toUpperCase(); if (!/^[A-Z]{2}\d{4}\//.test(cd)) return;
      const k = key(cd, c[2]), x = o[k] = o[k] || { c: cd, z: (c[2] || 'F').toUpperCase(), col: cd.endsWith(c[1]) ? '' : c[1], real: 0, mi: 0 }; x.real += num(c[7]); x.mi += num(c[6]);
    });
    return o;
  }
  const hidden = url => new Promise(res => { const fr = host.createElement('iframe'); fr.style.cssText = 'position:fixed;left:-10000px;top:0;width:1000px;height:700px;border:0'; fr.setAttribute('data-sewon-prime', '1'); fr.src = url; const done = () => setTimeout(res, 1500); fr.onload = done; setTimeout(done, 12000); host.body.appendChild(fr); });
  async function stock(d) {
    if (cache[d]) return cache[d];
    let o = await query(d);
    if (!Object.keys(o).length && !host.querySelector('iframe[data-sewon-prime]')) { await hidden('/mulberry/04_Stock/ZZ_Main_Frame.asp?menu=02'); o = await query(d); } // 재고 화면을 한 번도 안 연 상태면 빈 결과가 온다
    if (Object.keys(o).length) cache[d] = o; return o;
  }

  // ── 비교
  let days = null, from = '', to = '', view = 'diff', off = null, seq = 0, R = [], nms = {}, nb = {};
  try { const o = JSON.parse(localStorage.getItem('sewon_names') || '{}'); nms = o.nm || {}; nb = o.nb || {}; } catch (e) {}
  // 이름: 영어(판매 기록에서 모은 것) · 한글(공식몰). 사진은 멀버리 공식 이미지 주소
  let ko = {}; const nameOf = c => [nms[c] || nb[c.split('/')[0]] || '', ko[c] || ''].filter((v, i, a) => v && a.indexOf(v) === i).join(' · ');
  const RAW = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/', gid = c => 'G_' + c.replace('/', '_'), IMG = 'https://images.mulberry.com/i/mulberrygroup/', SET = 'https://images.mulberry.com/s/mulberrygroup/';
  (async () => { try { if (!window.sewonOfficial) (0, eval)(await (await fetch(RAW + 'siblings.js?t=' + Date.now(), { cache: 'no-store' })).text()); ko = (await window.sewonOfficial()).byCode || {}; if (P.isConnected && P.lastV) refresh(); } catch (e) {} })();
  let kept = ''; (async () => { try { if (!window.sewonPhoto) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/photo-keep.js?t=' + Date.now(), { cache: 'no-store' })).text()); if (P.isConnected) window.sewonPhoto.watch(P); keepNow(); } catch (e) {} })();
  const keepNow = () => { const k = R.map(x => x.c).join(); if (window.sewonPhoto && k && k !== kept) { kept = k; window.sewonPhoto.keep(R.map(x => x.c)); } }; // 이번에 나온 제품의 공식 사진을 저장해 둠
  // 사진을 누르면 바로 아래에 크게 (한 번 더 누르면 접힘)
  let big = '', bigL = {}, alt = {}; // alt: 공식 사진이 없는 품번
  const btns = c => '<div class="r" style="justify-content:center;margin-top:8px"><button data-uk="' + esc(c) + '">영국 공식몰</button><button data-goo="' + esc(c) + '">구글 이미지</button></div>';
  (async () => { try { if (!window.sewonBarcode) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/barcode.js?t=' + Date.now(), { cache: 'no-store' })).text()); if (P.isConnected && big) refresh(); } catch (e) {} })();
  const bar = c => window.sewonBarcode ? window.sewonBarcode(c, R.filter(x => x.c === c).map(x => x.z), { w: 300, b: 480, a: 'c' }) : ''; // 택 바코드(나온 사이즈마다)
  const noHtml = c => '<tr class="bg"><td colspan="7"><div style="padding:6px">공식몰에 이 컬러 사진이 없어요.</div><div data-sewon-photo="' + esc(c) + '" style="max-width:460px;margin:0 auto"></div>' + bar(c) + '</td></tr>';
  const bigHtml = c => { if (alt[c]) return noHtml(c); const L = bigL[c] || [], one = L.length ? L[0] : IMG + gid(c); return '<tr class="bg"><td colspan="7"><img class="bi" src="' + esc(one) + '.webp?w=600" alt="" data-err><div class="r" style="justify-content:center;margin-top:6px">' + (L.length > 1 ? L.map((u, i) => '<img class="th' + (i ? '' : ' on') + '" data-big="' + esc(u) + '" src="' + esc(u) + '.webp?w=100" alt="">').join('') : '') + '</div>' + bar(c) + btns(c) + '</td></tr>'; };
  P.addEventListener('error', e => { const t = e.target; if (t.tagName !== 'IMG') return; if ('err' in t.dataset) t.outerHTML = '<div class="s" style="padding:14px">공식몰 사진이 없는 제품이에요. 구글 이미지에서 찾아보세요.</div>'; else t.style.visibility = 'hidden'; }, true);
  async function openBig(c) {
    big = big === c ? '' : c; await refresh(); const v = P.querySelector('.bg'); if (v) v.scrollIntoView({ block: 'nearest' }); if (!big || bigL[c]) return;
    try { const r = await fetch(SET + gid(c) + '_IS.json'); bigL[c] = r.ok ? (await r.json()).items.filter(t => t.type === 'img').map(t => t.src) : []; } catch (e) { bigL[c] = []; }
    // 사진 서버는 없는 품번에도 빈 그림을 주므로, 있을 수 없는 품번의 그림과 크기가 같으면 '없음'으로 본다
    if (!bigL[c].length) try {
      const sz = async k => { const r = await fetch(IMG + gid(k) + '.webp?w=300'); return r.ok ? (await r.blob()).size : 0; }, a = await sz(c);
      if (!a || a === await sz('ZZ9999/999Z999')) {
        alt[c] = 1;
      }
    } catch (e) {}
    if (P.isConnected && big === c && (alt[c] || bigL[c].length > 1)) refresh();
  }
  const inSel = t => days[t.slice(0, 10)] && (!from || t.slice(11, 16) >= from) && (!to || t.slice(11, 16) <= to);
  async function refresh() {
    const src = S.f.map(o => o).concat(S.m.length ? [{ n: '무선 바코드', r: S.m, x: [], me: 1 }] : []), all = {};
    src.forEach(o => o.r.forEach(r => { const d = r[0].slice(0, 10); all[d] = (all[d] || 0) + r[3]; }));
    const D = Object.keys(all).sort().reverse(); if (!D.length) { $('[data-files]').innerHTML = $('[data-out]').innerHTML = ''; seq++; return; }
    if (!days || !D.some(d => days[d])) { days = { [D[0]]: 1 }; off = null; } // 파일에 예전 실사까지 들어 있어서 가장 최근 날만 고른다
    $('[data-files]').innerHTML = '<div style="margin-top:6px">' + src.map((o, i) => { const L = o.r.filter(r => inSel(r[0])), t = L.map(r => r[0].slice(11, 16)).sort(); return '<div class="fl"><span title="' + esc(o.n) + '">' + esc(o.n) + '</span><span class="s" style="white-space:nowrap">' + (L.length ? '<b style="color:#222">' + L.reduce((a, r) => a + r[3], 0) + '개</b> · ' + t[0] + '~' + t[t.length - 1] : '고른 날에 찍은 것 없음') + '</span><span class="x" data-del="' + (o.me ? 'm' : i) + '" title="빼기">✕</span></div>'; }).join('') + '</div>' +
      '<div class="r" style="margin-top:6px"><span class="s">찍은 날</span>' + D.slice(0, 6).map(d => '<button class="ch' + (days[d] ? ' on' : '') + '" data-day="' + d + '">' + day(d) + ' ' + all[d] + '개</button>').join('') + '<span style="white-space:nowrap"><input type="time" data-from value="' + from + '" title="이 시각부터"> ~ <input type="time" data-to value="' + to + '" title="이 시각까지"></span></div>';
    const base = Object.keys(days).filter(d => days[d]).sort().pop(), my = ++seq;
    if (!cache[base]) msg('세원 재고 불러오는 중…');
    let st; try { st = await stock(base); } catch (e) { st = {}; } if (my !== seq || !P.isConnected) return;
    if (!Object.keys(st).length) { msg('세원 재고를 불러오지 못했어요. 세원에 로그인돼 있는지 확인해 주세요.', 1); $('[data-out]').innerHTML = ''; return; }
    if (/불러/.test($('[data-msg]').textContent)) msg('');
    const M = {}; Object.keys(st).forEach(k => { const x = st[k]; if (x.real || x.mi) M[k] = { k, c: x.c, z: x.z, col: x.col, s: x.real, mi: x.mi, n: 0 }; });
    const X = {};
    src.forEach(o => { o.r.forEach(r => { if (!inSel(r[0])) return; const k = key(r[1], r[2]), x = M[k] = M[k] || { k, c: r[1], z: r[2], col: '', s: 0, mi: 0, n: 0 }; x.n += r[3]; }); o.x.forEach(r => { if (inSel(r[0])) X[r[1]] = (X[r[1]] || 0) + 1; }); });
    R = Object.values(M).map(x => { const f = S.fix[base + k0(x)]; x.b = x.n; if (f && f[1] === x.n) { x.n = f[0]; x.f = 1; } x.d = x.n - x.s; return x; }).filter(x => x.s || x.n || x.f).sort((a, b) => a.c < b.c ? -1 : a.c > b.c ? 1 : a.z < b.z ? -1 : 1);
    draw(base, X); keepNow();
  }
  const k0 = x => ' ' + x.k;
  function draw(base, X) {
    const G = {}; R.forEach(x => { const g = G[x.c.slice(0, 2)] = G[x.c.slice(0, 2)] || { s: 0, n: 0 }; g.s += x.s; g.n += x.n; });
    if (!off) { off = {}; Object.keys(G).forEach(g => { if (!G[g].n) off[g] = 1; }); } // 하나도 안 찍은 종류는 이번 실사 대상이 아닌 것으로 봄
    const L = R.filter(x => !off[x.c.slice(0, 2)]), sum = (a, f) => a.reduce((t, x) => t + f(x), 0), mi = L.filter(x => x.d < 0), pl = L.filter(x => x.d > 0), ok = L.filter(x => x.f && !x.d); // ok: 다시 확인해서 숫자를 맞춘 것
    const V = view === 'all' ? L : view === 'mi' ? mi : view === 'pl' ? pl : view === 'ok' ? ok : L.filter(x => x.d), no = Object.keys(G).filter(g => !G[g].n);
    const vb = (k, t) => '<button class="ch' + (view === k ? ' on' : '') + '" data-v="' + k + '">' + t + '</button>', xs = Object.keys(X);
    const op = $('[data-kind]') && $('[data-kind]').open;
    $('[data-out]').innerHTML = '<div class="bx"><div class="r"><span>세원 <b>' + sum(L, x => x.s) + '</b>개 · 실사 <b>' + sum(L, x => x.n) + '</b>개 · <span class="mi">부족 ' + -sum(mi, x => x.d) + '개</span> · <span class="pl">남음 ' + sum(pl, x => x.d) + '개</span></span><button data-re style="margin-left:auto">세원 다시 조회</button></div>' +
      '<div class="s" style="margin-top:4px">세원 재고는 ' + day(base) + ' 기준이에요. 찍은 뒤에 팔리거나 이동한 것은 차이로 나올 수 있어요.</div>' +
      '<details data-kind style="margin-top:6px"' + (op ? ' open' : '') + '><summary style="font-weight:normal;font-size:12px">상품 종류 고르기' + (no.length ? ' · 하나도 안 찍어서 뺀 종류: ' + no.map(g => g + ' ' + G[g].s + '개').join(', ') : '') + '</summary><div class="r" style="margin-top:6px">' + Object.keys(G).sort().map(g => '<button class="ch' + (off[g] ? '' : ' on') + '" data-g="' + g + '">' + g + ' ' + G[g].n + '/' + G[g].s + '</button>').join('') + '</div></details></div>' +
      '<div class="r" style="margin-top:8px">' + vb('diff', '차이만 ' + (mi.length + pl.length) + '종') + vb('mi', '부족 ' + mi.length) + vb('pl', '남음 ' + pl.length) + vb('ok', '완료 ' + ok.length) + vb('all', '전체 ' + L.length) + '<button class="m" data-cp style="margin-left:auto">엑셀로 복사</button></div>' +
      (V.length ? '<table><tr><th>품번</th><th>제품명</th><th>사이즈</th><th>세원</th><th>실사</th><th>차이</th><th></th></tr>' + V.map(x => '<tr><td class="pc" data-ph="' + esc(x.c) + '" title="누르면 사진 크게"><img loading="lazy" src="' + IMG + gid(x.c) + '.webp?w=100" alt=""><span>' + esc(x.c) + '</span></td><td>' + esc(nameOf(x.c)) + (x.col ? ' <span class="s">' + esc(x.col.replace(/^\w+\s*:\s*/, '')) + '</span>' : '') + (x.b !== x.s || x.f || S.why[base + k0(x)] ? '<input data-why="' + esc(x.k) + '" list="silsa_why" maxlength="60" placeholder="이유 (예: RT 이동 중)" value="' + esc(S.why[base + k0(x)] || '') + '" style="display:block;width:100%;min-width:110px;margin-top:4px;text-align:left;font-size:11px">' : '') + '</td><td class="c">' + esc(x.z) + '</td><td class="c">' + x.s + (x.mi ? '<br><span class="s" title="보냈는데 아직 입고 확인이 안 된 것">미착 ' + x.mi + '</span>' : '') + '</td><td class="c"><input data-k="' + esc(x.k) + '" class="' + (x.f ? 'fx' : '') + '" value="' + x.n + '" inputmode="numeric" title="' + (x.f ? '찍은 것은 ' + x.b + '개, 직접 고침' : '다시 세어 보고 고칠 수 있어요') + '"></td><td class="c ' + (x.d < 0 ? 'mi' : x.d > 0 ? 'pl' : '') + '">' + (x.d > 0 ? '+' : '') + x.d + '</td><td class="c">' + (x.d ? '<button data-ok="' + esc(x.k) + '" title="찾았거나 이유를 확인했으면 누르세요. 실사를 세원 수량에 맞추고 목록에서 빼요">완료</button>' : x.f ? '<button data-back="' + esc(x.k) + '" title="처음 찍은 수량으로">되돌리기</button>' : '') + '</td></tr>' + (big === x.c && V.find(y => y.c === big) === x ? bigHtml(big) : '')).join('') + '</table>' : '<div style="padding:18px;text-align:center;color:#1a7f37;font-weight:bold">' + (view === 'ok' ? '아직 완료한 제품이 없어요.' : ok.length && !mi.length && !pl.length ? '✓ 모두 맞췄어요. 완료 ' + ok.length + '종' : '차이 나는 제품이 없어요.') + '</div>') +
      (xs.length ? '<details style="margin-top:8px"><summary style="font-weight:normal;font-size:12px">제품 택이 아닌 바코드 ' + xs.length + '개는 뺐어요</summary><div class="s" style="margin-top:4px">' + xs.map(esc).join(', ') + '</div></details>' : '') +
      (L.length ? '<div class="r" style="margin-top:10px"><button class="m" data-end style="flex:1;height:38px">실사 마감 · ' + day(base) + ' 결과 기록하기</button></div>' : '') +
      '<div class="r" style="margin-top:8px"><span data-sewon-photo-bk class="s"></span><span data-clr class="s" style="cursor:pointer;margin-left:auto">찍은 기록 모두 지우기</span></div>';
    P.lastV = V; P.lastB = base; P.lastL = L;
  }
  // ── 실사 마감 기록: 그때의 결과를 날짜와 함께 따로 저장(찍은 기록을 지워도 남음). w [품번, 이름, 사이즈, 세원, 처음 찍은 수, 확인 후, 이유]
  const LK = 'sewon_silsa_log'; let openL = 0, allL = 0;
  const logs = () => { try { const a = JSON.parse(localStorage.getItem(LK) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const putLogs = a => { try { localStorage.setItem(LK, JSON.stringify(a)); return true; } catch (e) { msg('저장 공간이 부족해서 기록하지 못했어요. 지난 실사를 엑셀로 복사한 뒤 오래된 것을 지워 주세요.', 1); return false; } };
  const sg = d => (d > 0 ? '+' : '') + d, res = w => w[5] !== w[3] ? '차이 남음' : w[4] !== w[3] ? '확인 완료' : '';
  function drawLog() {
    const A = logs().sort((a, b) => b.id - a.id); if (!A.length) { $('[data-log]').innerHTML = ''; return; }
    $('[data-log]').innerHTML = '<div class="bx"><b style="color:' + C + '">지난 실사</b>' + A.map(o => {
      const lf = o.w.filter(w => w[5] !== w[3]), ch = o.w.filter(w => w[4] !== w[3] || w[5] !== w[4] || w[6]), on = openL === o.id, V = allL ? o.w : ch;
      return '<div style="border-top:1px solid #eee;margin-top:6px;padding-top:6px"><div class="r" data-lo="' + o.id + '" style="cursor:pointer"><b>' + day(o.d) + '</b><span class="s">' + (o.t.slice(0, 10) === o.d ? '' : day(o.t.slice(0, 10)) + ' ') + o.t.slice(11, 16) + ' 마감</span><span>세원 ' + o.w.reduce((a, w) => a + w[3], 0) + ' · 실사 ' + o.w.reduce((a, w) => a + w[5], 0) + '</span><span class="' + (lf.length ? 'mi' : 's') + '" style="margin-left:auto">' + (lf.length ? '차이 ' + lf.length + '종 남음' : ch.length ? '확인 완료 ' + ch.length + '종' : '차이 없음') + ' ' + (on ? '▴' : '▾') + '</span></div>' +
        (on ? '<div class="r" style="margin-top:6px"><button class="ch' + (allL ? '' : ' on') + '" data-la="0">차이 났던 것 ' + ch.length + '</button><button class="ch' + (allL ? ' on' : '') + '" data-la="1">전체 ' + o.w.length + '</button><button data-lc="' + o.id + '" style="margin-left:auto">엑셀로 복사</button><button data-ld="' + o.id + '">기록 삭제</button></div>' +
          (V.length ? '<div style="max-height:320px;overflow:auto"><table><tr><th>품번</th><th>제품명</th><th>사이즈</th><th>세원</th><th>찍은 수</th><th>확인 후</th><th>결과·이유</th></tr>' + V.map(w => '<tr><td style="white-space:nowrap">' + esc(w[0]) + '</td><td>' + esc(w[1]) + '</td><td class="c">' + esc(w[2]) + '</td><td class="c">' + w[3] + '</td><td class="c">' + w[4] + (w[4] !== w[3] ? ' <span class="' + (w[4] < w[3] ? 'mi' : 'pl') + '">(' + sg(w[4] - w[3]) + ')</span>' : '') + '</td><td class="c">' + w[5] + '</td><td>' + esc([res(w), w[6]].filter(Boolean).join(' · ')) + '</td></tr>').join('') + '</table></div>' : '<div class="s" style="padding:10px;text-align:center">차이 난 제품이 없었어요.</div>') : '') + '</div>';
    }).join('') + '</div>';
  }
  function closeOut(b) {
    const left = P.lastL.filter(x => x.d).length;
    if (left && b.dataset.sure !== '1') { b.dataset.sure = 1; b.textContent = '차이가 ' + left + '종 남아 있어요. 그래도 기록하려면 한 번 더 누르세요'; b.style.cssText += ';background:#c62828;border-color:#c62828'; return; }
    const o = { id: Date.now(), d: P.lastB, t: now(), w: P.lastL.map(x => [x.c, nameOf(x.c), x.z, x.s, x.b, x.n, S.why[P.lastB + k0(x)] || '']) }, A = logs(), k = JSON.stringify(o.w), same = A.find(y => y.d === o.d && JSON.stringify(y.w) === k);
    if (same) { openL = same.id; drawLog(); msg('이미 같은 내용으로 기록돼 있어요.'); return; }
    if (!putLogs(A.concat(o))) return; openL = o.id; allL = 0; refresh(); drawLog(); msg(day(o.d) + ' 실사 결과를 기록했어요. 위의 지난 실사에서 볼 수 있어요.'); $('[data-log]').scrollIntoView({ block: 'nearest' });
  }
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = host.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; host.body.appendChild(a); a.select(); const ok = host.execCommand('copy'); a.remove(); return ok; } };
  P.addEventListener('click', async e => {
    const b = e.target.closest('[data-day],[data-v],[data-g],[data-del],[data-re],[data-cp],[data-clr],[data-ok],[data-back],[data-ph],[data-big],[data-goo],[data-uk],[data-end],[data-lo],[data-la],[data-lc],[data-ld]'); if (!b) return; const s = b.dataset;
    if ('end' in s) closeOut(b);
    else if (s.lo) { openL = openL === +s.lo ? 0 : +s.lo; allL = 0; drawLog(); }
    else if (s.la) { allL = +s.la; drawLog(); }
    else if (s.lc) { const o = logs().find(x => x.id === +s.lc), ok = await copy([['실사일', '품번', '제품명', '사이즈', '세원', '찍은 수', '처음 차이', '확인 후', '결과', '이유'].join('\t')].concat(o.w.map(w => [day(o.d), w[0], w[1], w[2], w[3], w[4], w[4] - w[3], w[5], res(w), w[6]].join('\t'))).join('\n')); b.textContent = ok ? '복사됨 ✓' : '복사 안 됨'; setTimeout(() => { b.textContent = '엑셀로 복사'; }, 1500); }
    else if (s.ld) { if (b.textContent !== '정말 삭제') { b.textContent = '정말 삭제'; b.style.color = '#c62828'; return; } putLogs(logs().filter(x => x.id !== +s.ld)); openL = 0; drawLog(); }
    else if (s.ph) openBig(s.ph);
    else if (s.big) { const i = P.querySelector('.bi'); if (i) i.src = s.big + '.webp?w=600'; P.querySelectorAll('.th').forEach(t => t.classList.toggle('on', t === b)); }
    else if (s.uk) window.open('https://www.mulberry.com/gb/search?q=' + encodeURIComponent(s.uk), '_blank');
    else if (s.goo) window.open('https://www.google.com/search?tbm=isch&q=' + encodeURIComponent('Mulberry ' + s.goo), '_blank');
    else if (s.day) { days[s.day] = !days[s.day]; if (!Object.values(days).some(Boolean)) days[s.day] = true; off = null; refresh(); }
    else if (s.v) { view = s.v; refresh(); }
    else if (s.ok || s.back) { const x = R.find(r => r.k === (s.ok || s.back)); if (x) { if (s.ok) S.fix[P.lastB + k0(x)] = [x.s, x.b]; else delete S.fix[P.lastB + k0(x)]; save(); refresh(); } }
    else if (s.g) { off[s.g] = !off[s.g]; refresh(); }
    else if (s.del) { if (b.textContent === '✕') { b.textContent = '뺄까요?'; b.style.color = '#c62828'; setTimeout(() => { if (b.isConnected) { b.textContent = '✕'; b.style.color = ''; } }, 3000); return; } if (s.del === 'm') S.m = []; else S.f.splice(+s.del, 1); save(); days = null; refresh(); }
    else if ('re' in s) { Object.keys(cache).forEach(k => delete cache[k]); refresh(); }
    else if ('cp' in s) { const ok = await copy([['품번', '제품명', '사이즈', '세원', '실사', '차이', '비고', '이유'].join('\t')].concat(P.lastV.map(x => [x.c, nameOf(x.c), x.z, x.s, x.n, x.d, x.f ? '처음 찍은 수 ' + x.b + ' → 확인 후 ' + x.n : '', S.why[P.lastB + k0(x)] || ''].join('\t'))).join('\n')); b.textContent = ok ? '복사됨 ✓' : '복사 안 됨'; setTimeout(() => { b.textContent = '엑셀로 복사'; }, 1500); }
    else { if (b.textContent !== '한 번 더 누르면 지워요') { b.textContent = '한 번 더 누르면 지워요'; b.style.color = '#c62828'; return; } S = { f: [], m: [], fix: {}, why: {} }; save(); days = null; $('[data-last]').innerHTML = ''; msg('찍은 기록을 지웠어요.'); refresh(); }
  });
  P.addEventListener('change', e => {
    const t = e.target, s = t.dataset;
    if (s.why) { const x = R.find(r => r.k === s.why), v = t.value.replace(/\s+/g, ' ').trim(); if (x) { if (v) S.why[P.lastB + k0(x)] = v; else delete S.why[P.lastB + k0(x)]; save(); } }
    else if ('from' in s) { from = t.value; off = null; refresh(); } else if ('to' in s) { to = t.value; off = null; refresh(); }
    else if (s.k) { const x = R.find(r => r.k === s.k), v = /^\d+$/.test(t.value.trim()) ? +t.value : null; if (x) { if (v === null || v === x.b) delete S.fix[P.lastB + k0(x)]; else S.fix[P.lastB + k0(x)] = [v, x.b]; save(); refresh(); } }
  });
  const dl = host.createElement('datalist'); dl.id = 'silsa_why'; dl.innerHTML = ['판매 후 미등록', 'RT 이동 중', '수선·드라이', '택 누락·못 찍음', '중복으로 찍음', '창고·다른 곳에서 찾음', '못 찾음'].map(v => '<option value="' + v + '">').join(''); P.appendChild(dl);
  drawLog(); refresh();
})();
