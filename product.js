(()=>{
  // 한글(공식몰)·영어(판매 내역) 이름 같이 보여 주기
  var __off = null;
  (async function () { try {
    if (!window.sewonOfficial || !window.sewonMat) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/siblings.js?t=' + Date.now(), { cache: 'no-store' })).text());
    __off = await window.sewonOfficial();
  } catch (e) {} })();
  function __nm(t) {
    var c = String(t.code || '').toUpperCase(), ko = __off && __off.byCode[c] || '', en = '';
    try { var c0 = JSON.parse(localStorage.getItem('sewon_names') || '{}'); en = (c0.nm || {})[c] || (c0.nb || {})[c.split('/')[0]] || ''; } catch (e) {}
    var a = [en, t.name && t.name !== t.code ? t.name : '', ko].filter(function (v, i, arr) { return v && arr.indexOf(v) === i; });
    return a.length ? ' · ' + a.join(' · ') : '';
  }
  // 한글 검색: 한글 모델명·소재·색상을 영어 제품명 단어로 바꿔서 찾음 (모르는 단어는 알려 주면 추가)
  var KO = {
    '베이스워터': 'BAYSWATER', '알렉사': 'ALEXA', '오버사이즈': 'OVERSIZED', '오버사이즈드': 'OVERSIZED', '릴리': 'LILY', '록산느': 'ROXANNE', '록산': 'ROXANNE',
    '달리': 'DARLEY', '아이리스': 'IRIS', '앰벌리': 'AMBERLEY', '엠벌리': 'AMBERLEY', '핌리코': 'PIMLICO', '이즐링턴': 'ISLINGTON', '트리': 'TREE',
    '토트': 'TOTE', '헤리티지': 'HERITAGE', '브리프케이스': 'BRIEFCASE', '보스턴': 'BOSTON', '클로벨리': 'CLOVELLY', '칠턴': 'CHILTERN', '칠튼': 'CHILTERN',
    '백팩': 'BACKPACK', '리포터': 'REPORTER', '어반': 'URBAN', '벨티드': 'BELTED', '미니': 'MINI', '스몰': 'SMALL', '미디엄': 'MEDIUM', '라지': 'LARGE',
    '버킷': 'BUCKET', '크로셰': 'CROCHET', '크로쉐': 'CROCHET', '지퍼': 'ZIP', '지갑': 'WALLET', '카드': 'CARD', '스카프': 'SCARF', '숄더': 'SHOULDER',
    '크로스바디': 'CROSSBODY', '메신저': 'MESSENGER', '클러치': 'CLUTCH', '파우치': 'POUCH', '키링': 'KEY', '벨트': 'BELT', '바렐': 'BARREL', '배럴': 'BARREL',
    '앤서니': 'ANTONY', '안토니': 'ANTONY', '딜라일라': 'DELILAH', '세라': 'SERA', '레거시': 'LEGACY', '헤비': 'HEAVY', '그레인': 'GRAIN', '스카치그레인': 'SCOTCHGRAIN',
    '하이샤인': 'HIGHSHINE', '글로시': 'GLOSSY', '고트': 'GOAT', '크링클': 'CRINKLED', '페이턴트': 'PATENT', '스웨이드': 'SUEDE', '나일론': 'NYLON', '체크': 'CHECK',
    '블랙': 'BLACK', '오크': 'OAK', '초크': 'CHALK', '차콜': 'CHARCOAL', '체스트넛': 'CHESTNUT', '탄': 'TAN', '옥스블러드': 'OXBLOOD', '그린': 'GREEN', '핑크': 'PINK',
    '앰버': 'AMBER', '네이비': 'NAVY', '그레이': 'GREY', '화이트': 'WHITE', '크림': 'CREAM', '베이지': 'BEIGE', '블루': 'BLUE', '레드': 'RED', '버건디': 'BURGUNDY'
  };
  var KO_KEYS = Object.keys(KO).sort(function (a, b) { return b.length - a.length; });
  // 검색어 → 찾을 영어 단어 목록 (한글이 없으면 그대로 한 덩어리)
  function koTerms(raw) {
    var s = String(raw || '').trim();
    if (!/[가-힣]/.test(s)) { var t = s.toUpperCase().replace(/\s+/g, ''); return t ? [t] : []; }
    var out = [];
    s.split(/\s+/).forEach(function (w) {
      while (w) {
        var hit = KO_KEYS.filter(function (k) { return w.indexOf(k) === 0; })[0];
        if (hit) { out.push(KO[hit]); w = w.slice(hit.length); }
        else if (/^[A-Za-z0-9\/]+/.test(w)) { var m = w.match(/^[A-Za-z0-9\/]+/)[0]; out.push(m.toUpperCase()); w = w.slice(m.length); }
        else {
          // 앞부분만 친 경우 (예: 알렉 → 알렉사, 베이스 → 베이스워터)
          var pre = w.length >= 2 && KO_KEYS.filter(function (k) { return k.indexOf(w) === 0; })[0];
          out.push(pre ? KO[pre] : '?' + w); break;
        }
      }
    });
    return out;
  }
  function koMatch(x, terms) {
    if (!terms.length) return true;
    var nm = (x.name || '').toUpperCase().replace(/\s+/g, ''), cd = x.code;
    return terms.every(function (t) { return t.charAt(0) !== '?' && (nm.indexOf(t) >= 0 || cd.indexOf(t) >= 0); });
  }

  // 최근 본 품번 (저장은 menu.js의 sewonRecent)
  function __recent(add) { return window.sewonRecent ? window.sewonRecent(add) : []; }
  function __recPaint(o) {
    var b = o && o.querySelector('.rec'), L = __recent(); if (!b) return;
    var go = (window.top.__sewonDq || []).filter(function (x) { return x.s && !x.f; })[0];
    b.innerHTML = (go ? '<button data-rec="' + __rtEsc(go.c) + '" style="background:#6b3d8f;color:#fff">직출고 이어서</button>' : '') + (L.length ? '<span>최근</span>' + L.map(function (c) { var v = __rtEsc(c); return '<button data-rec="' + v + '">' + v + '</button>'; }).join('') : '');
  }
  // 품번을 대충 쳐도 찾기: 7941275110, 7941/275110, HH7941275G110 → HH7941/275G110
  async function __loose(q, find) {
    var l = await find(q); if (l.length) return l;
    var m = q.replace(/[\s\/\-.]/g, '').match(/^([A-Z]{0,2}\d{4})([0-9A-Z]{1,8})$/); if (!m) return l;
    var dg = function (v) { return (v || '').replace(/\D/g, ''); };
    // 컬러 앞 3자리까지로 찾고, 나머지는 영문자를 뺀 숫자로 비교. 영문자까지 쳤으면 그대로 맞는 것만
    return (await find(m[1] + '/' + m[2].slice(0, 3))).filter(function (t) {
      var c = String(t.code).toUpperCase().split('/')[1] || '';
      return /\D/.test(m[2]) ? c.indexOf(m[2]) === 0 : dg(c).indexOf(m[2]) === 0;
    });
  }
  async function __yko(q, find) {
    if (!/[가-힣]/.test(q)) return __loose(q, find);
    var err = function (m) { var e = new Error(m); e.ko = 1; return e; };
    var bases = {}, offName = {};
    // 1) 공식몰 한글 제품명에서 찾기
    try {
      if (!window.sewonOfficial || !window.sewonMat) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/siblings.js?t=' + Date.now(), { cache: 'no-store' })).text());
      var off = await window.sewonOfficial();
      Object.keys(off.byModel).forEach(function (m) {
        off.byModel[m].forEach(function (c) { if (!window.sewonKoHit(m, q, c)) return; var b = c.split('/')[0]; bases[b] = bases[b] || m; offName[c] = m; });
      });
    } catch (e) {}
    // 2) 판매 내역 제품명(영어)에서 한글 → 영어 단어로 찾기
    var mt = window.sewonMat ? window.sewonMat(q) : { rest: q, ok: function () { return true; } }, terms = koTerms(mt.rest); // 소재는 품번의 소재 번호로 따로 비교
    var nm = {}, nb = {};
    try { var c0 = JSON.parse(localStorage.getItem('sewon_names') || '{}'); nm = c0.nm || {}; nb = c0.nb || {}; } catch (e) {}
    if (!terms.some(function (t) { return t.charAt(0) === '?'; })) {
      Object.keys(nm).forEach(function (c) { if (koMatch({ name: nm[c], code: c }, terms) && mt.ok(c, '', nm[c])) { var b = c.split('/')[0]; bases[b] = bases[b] || nm[c]; } });
      Object.keys(nb).forEach(function (b) { if (!mt.has && !bases[b] && koMatch({ name: nb[b], code: b }, terms)) bases[b] = nb[b]; });
    }
    var bl = Object.keys(bases).slice(0, 40);
    if (!bl.length) throw err('"' + q + '" 제품을 못 찾았어요. 공식몰 이름(예: 미니 록산, 베이스워터)이나 품번으로 찾아 주세요.');
    var lists = await Promise.all(bl.map(function (b) {
      return find(b).then(function (l) {
        return l.filter(function (t) { var c = t.code.toUpperCase(); return c.split('/')[0] === b.toUpperCase() && mt.ok(c, offName[c] || '', nm[c]); })
          .map(function (t) { var c = t.code.toUpperCase(); t.name = offName[c] || nm[c] || bases[b]; return t; });
      }).catch(function () { return []; });
    }));
    return [].concat.apply([], lists);
  }

  // ===== RT 요청 순서 (백화점 2025.01 기준 · 온라인 FY27 기준) =====
  // 백화점: 위(1)일수록 상위 매장. (신세계 강남·현대 목동·롯데 대구는 철수해서 뺌) 재고 같으면 하위 매장(숫자 큰 쪽)부터 요청
  var RT_DEPT = [
    { nm: '현대 판교', lv: 1, top3: 1, code: '561', re: /판교/ },
    { nm: '롯데 본점', lv: 1, top3: 1, code: '552', re: function (s) { return /본점/.test(s) && !/부산/.test(s); } },
    { nm: '스타필드 하남', lv: 2, code: '567', re: /하남/ },
    { nm: '롯데 월드타워', lv: 3, code: '554', re: /월드|타워|잠실/ },
    { nm: '롯데 수원', lv: 4, code: '573', re: /수원/ },
    { nm: '롯데 부산', lv: 5, code: '551', re: /부산/ },
    { nm: '신세계 대전', lv: 6, code: '569', re: /대전/ }
  ];
  // 온라인(M.COM) 순서
  var RT_ONL = ['554', '551', '569', '573', '567', '552', '561'];
  function __rtStore(r) {
    var s = String(r.store || '').replace(/\s+/g, ''), c = String(r.storeCode || '');
    var hit = RT_DEPT.filter(function (d) { return d.code && d.code === c; })[0];
    if (hit) return hit;
    return RT_DEPT.filter(function (d) { return !d.code && (typeof d.re === 'function' ? d.re(s) : d.re.test(s)); })[0] || null;
  }
  function __rtEsc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // ===== RT 요청 메일: 내용이 채워진 새 메일 창만 연다(보내기는 직접). 매장별 주소·참조는 이 PC(localStorage)에만 저장, 코드에는 넣지 않음 =====
  var __mk = 'sewon_rt_mail';
  function __mBook() { try { var b = JSON.parse(localStorage.getItem(__mk) || '{}'); return { to: b.to || {}, cc: b.cc || '', ab: b.ab || {} }; } catch (e) { return { to: {}, cc: '', ab: {} }; } }
  // 매장 주소는 '매장코드@회사주소' 구성 → 한 매장만 저장돼 있으면 나머지는 같은 뒷부분으로 만든다 (주소를 코드에 적지 않으려고)
  function __mTo(b, code) {
    if (b.to[code]) return b.to[code];
    for (var k in b.to) { var m = String(b.to[k]).match(/^([^@;]+)(@[^@;]+)$/); if (m && m[1] === k) return code + m[2]; }
    return '';
  }
  // 메일에 적는 매장 줄임말: 고쳐 적은 적이 있으면 그것, 없으면 이름에서 만듦 (스타필드(하남점) → 하남)
  function __mAb(code, name) {
    var b = __mBook().ab[code]; if (b) return b; if (code === '554') return '롯타';
    var m = String(name).match(/\(([^)]*)\)?/), w = (m ? m[1] : String(name)).replace(/애비뉴엘/g, '').trim().split(/\s+/).pop();
    w = w.length > 2 ? w.replace(/점$/, '') : w;
    return /^(본점|강남)$/.test(w) ? String(name).split('(')[0] + w : w; // 롯데·신세계에 둘 다 있는 이름
  }
  // 앞 매장이 안 된 사유 줄: *컨디션이슈: 롯타 2PCS (같은 사유끼리 한 줄, 요청한 순서대로)
  function __mWhy(key) {
    var L = __mLog(key), o = [], at = {};
    Object.keys(L).filter(function (c) { return L[c].no && L[c].why; }).sort(function (a, b) { return L[a].no - L[b].no; }).forEach(function (c) {
      var v = L[c], t = v.ab + (v.q ? ' ' + v.q + 'PCS' : ''); if (at[v.why] === undefined) { at[v.why] = o.length; o.push('*' + v.why + ': ' + t); } else o[at[v.why]] += ', ' + t;
    });
    return o;
  }
  // 직원 이름: 세원 메뉴 '엑셀 입력'에 저장한 이름을 같이 씀(이 PC에만, 코드에 적지 말 것). 마지막에 고른 이름이 계속 선택됨
  function __mNames() { try { var a = JSON.parse(localStorage.getItem('sewon_xl_staff') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function __mMe(v) { try { if (v !== undefined) localStorage.setItem('sewon_rt_me', v); return localStorage.getItem('sewon_rt_me') || ''; } catch (e) { return ''; } }
  function __mEx(btn, it) { return btn.dataset.rtx || it.nw ? parseInt(btn.closest('tr').cells[2].textContent, 10) || 0 : 0; }
  function __mText(it, size, ex) { // ex: 새상품 요청(Top3 예외 매장이거나 '새상품'을 켠 경우)이면 그 매장 재고 수
    var why = __mWhy(it.code + '|' + size), me = __mMe(); if (__mNames().indexOf(me) < 0) me = '';
    var line = [it.code, [it.name, it.color, size && size !== 'F' ? '사이즈 ' + size : ''].filter(Boolean).join(' · ')].filter(Boolean).join('\r\n'); // 품번 한 줄, 제품명 · 색상 한 줄
    return { subj: '[매장RT] 롯데부산본점_' + it.code,
      body: ['안녕하세요 😊', '롯데부산본점입니다.', (it.rs || '완주') + ' 건 요청드립니다.', '', line, ''].concat(ex ? ['고객님께서 새 상품을 원하셔서 부득이하게 ' + ex + 'PCS 보유 매장에 요청드립니다.', ''] : [], why.length ? why.concat('') : [], ['가능하시면 ' + (it.how || '행낭') + ' 출고 부탁드립니다.', '확인 후 회신 부탁드립니다.', '', (me || '롯데부산본점') + ' 드림']).join('\r\n') };
  }
  // 요청한 매장에 보내는 답장 (그 매장 메일에서 회신을 눌러 붙여넣음). k: ry 받겠다 · rt 출고해 준다고 해서 감사 · rn 다른 매장에 요청하겠다
  function __mReply(it, k) {
    var me = __mMe(); if (__mNames().indexOf(me) < 0) me = '';
    return ['안녕하세요.'].concat(k === 'rt' ? ['도움 주셔서 감사합니다.'] : ['자세한 사진 감사합니다.', k === 'ry' ? '해당 상품 ' + (it.how || '행낭') + (it.how === '택배' ? '로' : '으로') + ' 부탁드립니다.' : '타점 요청하겠습니다.'], ['오늘도 수고하세요!', '', (me ? me + ' ' : '롯데부산본점 ') + '드림']).join('\r\n');
  }
  function __mCopy(D, v) {
    var t = D.createElement('textarea'), ok = false; t.value = v; t.style.cssText = 'position:fixed;top:0;left:-999px'; D.body.appendChild(t); t.select();
    try { ok = D.execCommand('copy'); } catch (e) {} t.remove(); return ok;
  }
  // 품번·제품명·색상·금액 글자를 누르면 그 글자만 복사 (색상은 앞의 'G924:'를 빼고 이름만)
  function __cp(el, box) {
    if (!__mCopy(el.ownerDocument, el.textContent.trim().replace(/^[A-Z0-9]{3,5}\s*:\s*/, ''))) return;
    var off = function () { box.querySelectorAll('.cpd').forEach(function (o) { o.classList.remove('cpd'); }); };
    off(); el.classList.add('cpd'); clearTimeout(__cp.t); __cp.t = setTimeout(off, 1200);
  }
  // 품번별 요청 기록 (이 PC에만, 30일): 어디에 요청했고 어디가 안 됐는지 → 다음 순위 매장으로 넘길 때 씀
  var __lk = 'sewon_rt_log';
  function __mLog(key, set) {
    var L = {}, old = Date.now() - 30 * 864e5; try { L = JSON.parse(localStorage.getItem(__lk) || '{}'); } catch (e) {}
    Object.keys(L).forEach(function (k) { if (!(L[k].t > old)) delete L[k]; });
    if (set !== undefined) { if (set) L[key] = { t: Date.now(), s: set }; else delete L[key]; try { localStorage.setItem(__lk, JSON.stringify(L)); } catch (e) {} }
    return (L[key] || {}).s || {};
  }
  function __mKey(btn, it) { return it.code + '|' + btn.dataset.rts; }
  function __mHow(rt, it) { // 출고 방법 줄에 직원 이름 단추를 같이 (한 줄, 작게)
    var h = rt.querySelector('.how'), D = rt.ownerDocument, N = __mNames(); if (!h) return;
    var lb = h.querySelector('span'), nb = h.querySelector('i'); if (lb) lb.style.display = 'none';
    if (!nb) { nb = D.createElement('i'); nb.style.cssText = 'display:flex;gap:4px;margin-left:4px;padding-left:8px;border-left:1px solid #d8cfe2;font-style:normal'; h.appendChild(nb); }
    nb.innerHTML = N.length ? N.map(function (n) { return '<button data-nm="' + __rtEsc(n) + '"' + (n === __mMe() ? ' class="on"' : '') + ' title="메일 끝에 이 이름으로 적기">' + __rtEsc(n) + '</button>'; }).join('') : '<button data-nm="" style="width:62px">+ 이름</button>';
    nb.innerHTML += '<span style="margin:0 4px;border-left:1px solid #d8cfe2"></span>' + ['완주', '재고보충'].map(function (w) { return '<button data-rs="' + w + '"' + (w === (it.rs || '완주') ? ' class="on"' : '') + ' title="메일에 적을 요청 사유">' + w + '</button>'; }).join('') + '<span style="margin:0 4px;border-left:1px solid #d8cfe2"></span><button data-nw' + (it.nw ? ' class="on"' : '') + ' title="고객이 새상품을 원할 때: 메일에 그 문구를 넣음">새상품</button>';
    h.style.flexWrap = 'wrap';
    Array.prototype.forEach.call(h.querySelectorAll('button'), function (b) { if (b.dataset.nm !== '') b.style.width = b.textContent.length > 3 ? 'auto' : '46px'; if (b.textContent.length > 3) b.style.padding = '0 6px'; b.style.fontSize = '11px'; });
    nb.onclick = function (e) {
      var rs = e.target.closest('[data-rs]'); if (rs) { e.stopPropagation(); it.rs = rs.dataset.rs; return __mHow(rt, it); }
      if (e.target.closest('[data-nw]')) { e.stopPropagation(); it.nw = !it.nw; return __mHow(rt, it); }
      var b = e.target.closest('[data-nm]'); if (!b) return; e.stopPropagation();
      if (b.dataset.nm) { __mMe(b.dataset.nm === __mMe() ? '' : b.dataset.nm); return __mHow(rt, it); }
      nb.innerHTML = '<input placeholder="이름 이름 이름" style="width:130px;height:26px;box-sizing:border-box;margin:0;padding:0 6px;border:1px solid #d8cfe2;border-radius:6px;font-size:11px"><button style="width:46px;font-size:11px">저장</button>';
      var i = nb.querySelector('input'), ok = function () { var v = i.value.split(/[\s,]+/).filter(Boolean); if (v.length) try { localStorage.setItem('sewon_xl_staff', JSON.stringify(v)); } catch (x) {} __mHow(rt, it); };
      nb.querySelector('button').onclick = function (x) { x.stopPropagation(); ok(); }; i.onkeydown = function (x) { x.stopPropagation(); if (x.key === 'Enter') ok(); }; i.focus();
    };
  }
  // ===== 다른 매장이 우리에게 요청한 메일의 답장: 문구를 복사만 함(보내기는 아웃룩에서 직접). 반출등록 안 한 품번은 이 PC(sewon_rt_out)에 남겨 알려 줌 =====
  function __rqOut(f) { var L = {}, old = Date.now() - 30 * 864e5; try { L = JSON.parse(localStorage.getItem('sewon_rt_out') || '{}') || {}; } catch (e) {} Object.keys(L).forEach(function (k) { if (!(L[k].t > old)) delete L[k]; }); if (f) { f(L); try { localStorage.setItem('sewon_rt_out', JSON.stringify(L)); } catch (e) {} } return L; }
  // 반출등록 열기: 세원 도우미(helper.js)의 'RT 메일 → 반출등록' 기능에 받는 매장·품번을 넘김. 저장은 직접 누름
  function __rqGo(code, to, text) { // text: 매장·품번 대신 넘길 표(직출고)
    var run = window.sewonGo ? window.sewonGo('helper.js') : fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/helper.js?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) { (0, eval)(t); });
    var n = 0, find = function (w) { var x = null; try { x = w.document.getElementById('__l_q'); } catch (e) {} for (var i = 0; !x && i < w.frames.length; i++) x = find(w.frames[i]); return x; };
    Promise.resolve(run).then(function () { var iv = setInterval(function () { var x = find(window.top); if (x) { clearInterval(iv); x.value = text || to + '@mulberry.com\n' + code + '\n'; x.ownerDocument.getElementById('__l_go').click(); } else if (++n > 40) clearInterval(iv); }, 250); });
  }
  // 이동 내역(P03041FR 조회)에 답장한 날 이후 우리 매장 반출이 있으면 등록한 것으로 보고 표시를 지움
  var __rqAt = 0;
  async function __rqCheck(done) {
    var L = __rqOut(), ks = Object.keys(L); if (!ks.length || Date.now() - __rqAt < 4000) return; __rqAt = Date.now();
    var iso = function (t) { var d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }, from = iso(Math.min.apply(null, ks.map(function (k) { return L[k].t; })));
    try {
      var r = await fetch('/mulberry/03_Move/P03041FR.asp', { method: 'POST', credentials: 'include', body: new URLSearchParams({ h_act_yn: 'Y', txt_sdate: from, txt_edate: iso(Date.now() + 7 * 864e5), Rdo_Gu2: 'Z', Rdo_Gu1: 'Z', txt_num: '' }) });
      var hit = Array.prototype.filter.call(new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html').querySelectorAll('tr'), function (t) { return t.cells.length >= 12 && !t.querySelector('tr'); }).map(function (t) { return Array.prototype.map.call(t.cells, function (c) { return c.textContent.trim(); }); }).filter(function (c) { var v = L[(c[1] || '').toUpperCase()]; return v && /부산/.test(c[5]) && c[11] >= iso(v.t); });
      if (hit.length) { __rqOut(function (L) { hit.forEach(function (c) { delete L[c[1].toUpperCase()]; }); }); done(); }
    } catch (e) {}
  }
  // 답장 받는 매장: 백화점(RT_DEPT) + 아울렛은 버튼, 나머지는 세원 RT 매장 목록에서 고름
  var RQ_OUT = [['590', '파주', '롯데아울렛 파주'], ['591', '여주', '신세계아울렛 여주'], ['592', '김포', '현대아울렛 김포'], ['597', '동부산', '롯데아울렛 동부산']], __rqMore = null;
  var __rqMain = RT_DEPT.filter(function (d) { return d.code !== '551'; }).map(function (d) { return [d.code, d.nm.replace(/^(현대|스타필드|신세계|롯데)\s*(?!본점)/, ''), d.nm]; }).concat(RQ_OUT);
  function __rqNm(c) { var x = __rqMain.concat(__rqMore || []).filter(function (v) { return v[0] === c; })[0]; return x ? x[2] : c; }
  async function __rqStores() { // 세원 매장 선택 창과 같은 목록 (조회만)
    var h = new TextDecoder('euc-kr').decode(await (await fetch('/mulberry/00_Common/Popup/Pop_RTMaejang.asp?ps_gu=M&sel_zone=A&txt_search=&po_obj1=fm.h_banip_shop&po_obj2=fm.txt_banip_shop', { credentials: 'include' })).arrayBuffer()), seen = { '551': 1 }, L = [], m, re = /SetValue\(\s*'([^']*)'\s*,\s*'([^']*)'/g;
    __rqMain.forEach(function (v) { seen[v[0]] = 1; }); while ((m = re.exec(h))) if (!seen[m[1]] && !/SAMPLE/i.test(m[2])) { seen[m[1]] = 1; L.push([m[1], m[2], m[2]]); }
    return L;
  }
  function __rqText(q, k, why) {
    var me = __mMe(), dy = q.day ? q.day + ' ' : '', mv = dy + q.how + ' 이동'; if (__mNames().indexOf(me) < 0) me = '';
    var b = k === 'ok' ? [(q.nw ? '새 상품으로 ' : '') + mv + '하겠습니다.'] : k === 'yes' ? ['확인 감사합니다.', '', dy + q.how + (q.how === '택배' ? '로' : '으로') + ' 이동 진행하겠습니다.'] : k === 'pic' ? ['해당 건 컨디션 이슈가 있어 우선 사진 공유드립니다.', '', '확인 후 이동 여부 회신 부탁드립니다.'] : [why === '재고 없음' ? '해당 상품은 현재 매장에 재고가 없어 이동이 어렵습니다.' : why === '컨디션 이슈' ? '해당 상품은 컨디션 이슈가 있어 이동이 어렵습니다.' : '해당 상품은 판매 예정으로 이동이 어렵습니다.'];
    return ['안녕하세요, 롯데부산본점입니다 😊', ''].concat(b, ['', '수고하세요!', (me || '롯데부산본점') + ' 드림']).join('\r\n');
  }
  // 택배 보내기(ship.js)로 상품명·받는 매장을 넘김. 매장은 반출등록 때 고른 곳, 없으면 메뉴 검색창에 붙여넣은 메일 제목에서 찾음
  function __rqShip(it) {
    var code = String(it.code).toUpperCase(), to = (__rqOut()[code] || {}).to || '', S = window.top.__sewonShip = window.top.__sewonShip || { L: [], f: {}, shop: '', saved: '' };
    var N = { 552: '롯데 본점', 554: '롯데 월드타워', 573: '롯데 수원', 561: '현대 판교', 567: '스타필드 하남', 569: '신세계 대전', 590: '파주 아울렛', 591: '여주 아울렛', 592: '김포 아울렛', 597: '동부산 아울렛' };
    to = to || __rqFrom(code);
    S.go = { it: [it.name && it.name !== it.code ? it.name : '', it.code].filter(Boolean).join(' '), shop: N[to] || '' };
    if (window.sewonGo) window.sewonGo('ship.js'); else alert('세원 메뉴에서 품번 조회를 열고 눌러 주세요.');
  }
  // 붙여넣은 메일(window.top.__sewonRtFrom = { t 글, c 품번들 })이 이 품번의 것이면 돌려줌. 품번만 새로 붙여넣으면 지워짐
  function __rqMail(code) { var fr = window.top.__sewonRtFrom; code = String(code).toUpperCase(); return fr && fr.c.some(function (c) { return code.indexOf(c) === 0; }) ? fr : null; }
  // 요청한 매장코드: 제목([매장RT] 매장_품번) → 인사말(안녕하세요, ○○입니다) → 글 전체 순서로 찾고, 한 곳으로 정해지지 않으면 빈 값
  function __rqFrom(code) {
    var fr = __rqMail(code); if (!fr) return '';
    var t = fr.t.replace(/\s+/g, '').replace(/(롯데)?(백화점)?부산본점/g, ''), R = [[/동부산/, 597], [/판교/, 561], [/하남/, 567], [/월드|타워|잠실|롯타/, 554], [/수원/, 573], [/대전/, 569], [/파주/, 590], [/여주/, 591], [/김포/, 592], [/롯데(백화점)?\(?본점/, 552]];
    var P = [(t.match(/매장RT\]?(.*?)[A-Z]{2}\d{4}/i) || [])[1], (t.match(/안녕하세요.{0,25}?입니다/) || [])[0], t];
    for (var i = 0; i < P.length; i++) { var h = R.filter(function (x) { return P[i] && x[0].test(P[i]); }); if (h.length === 1) return String(h[0][1]); }
    return '';
  }
  // 품번 칸에 RT 요청 메일을 통째로 붙여넣으면 매장·행낭/택배를 기억하고 첫 품번을 조회
  function __rqPaste(t, e, a) {
    if (/^[A-Z0-9\/\-.\s]+$/i.test(t)) { window.top.__sewonRtFrom = null; return false; }
    if (!/매장\s*RT/i.test(t) && !(/안녕하세요/.test(t) && /행낭|택배|이동|출고|완주/.test(t))) return false;
    var c = (t.toUpperCase().match(/(?:^|[^A-Z0-9])[A-Z]{2}\d{4}(?:\s?[\/\-]?\s?\d{3}[A-Z]\d{3})?/g) || []).map(function (x) { x = x.replace(/[^A-Z0-9]/g, ''); return x.slice(0, 6) + (x.length > 6 ? '/' + x.slice(6) : ''); });
    c = c.filter(function (x, i) { return c.indexOf(x) === i && !(x.length === 6 && c.some(function (y) { return y.indexOf(x + '/') === 0; })); }); if (!c.length) return false;
    e.preventDefault(); window.top.__sewonRtFrom = { t: t, c: c }; __dqGo(a, c[0]); return true;
  }
  // 붙여넣은 메일에 '택배'만 있으면 택배로 시작 (행낭도 같이 적혀 있거나 다른 품번이면 행낭)
  function __rqHow(it) { var fr = __rqMail(it.code); return fr && /택배/.test(fr.t) && !/행낭/.test(fr.t) ? '택배' : '행낭'; }
  function __rqPaint(rt, it) {
    var D = rt.ownerDocument, box = rt.querySelector('.rq'), my = 0, wd = new Date().getDay(), days = ['오늘', '내일', '월요일'];
    rt.querySelectorAll('tr.me').forEach(function (t) { my += parseInt(t.cells[4].textContent, 10) || 0; });
    if (!box) { box = D.createElement('details'); box.className = 'rq'; rt.querySelector('.rtm').after(box); if (__rqMail(it.code)) box.open = true; }
    if (wd === 0) days = ['오늘', '월요일', '화요일'];
    __rqCheck(function () { if (box.isConnected) __rqPaint(rt, it); });
    var more = []; for (var di = 2; di <= 8; di++) { var dt = new Date(); dt.setDate(dt.getDate() + di); var dn = '일월화수목금토'.charAt(dt.getDay()) + '요일'; if (days.indexOf(dn) < 0 && !more.some(function (m) { return m[0] === dn; })) more.push([dn, (dt.getMonth() + 1) + '/' + dt.getDate()]); } // 앞으로 일주일 중 버튼에 없는 요일
    var q = it.rq = it.rq || { day: wd === 0 || wd >= 5 ? '월요일' : '내일', how: __rqHow(it), nw: 1 }, me = __mMe(), N = __mNames(), L = __rqOut(), left = Object.keys(L);
    var ch = function (a, v, on) { return '<button data-q="' + a + '" data-v="' + __rtEsc(v) + '"' + (on ? ' class="on"' : '') + '>' + __rtEsc(v) + '</button>'; }, bar = '<i></i>';
    var pop = '<div class="qp"><b>어느 매장으로 보내나요?</b>' + [['백화점', __rqMain.slice(0, -RQ_OUT.length)], ['아울렛', RQ_OUT], ['그 외', __rqMore || []]].map(function (g) { return g[1].length ? '<div class="qg">' + g[0] + '</div><div class="qc">' + g[1].map(function (d) { return '<button data-q="to" data-v="' + __rtEsc(d[0]) + '" title="' + __rtEsc(d[2] + ' ' + d[0]) + '"' + '' + '>' + __rtEsc(d[1]) + '</button>'; }).join('') + '</div>' : ''; }).join('') + '</div>';
    var ml = __rqMail(it.code), fm = __rqFrom(it.code), oth = ml ? ml.c.filter(function (c) { return String(it.code).toUpperCase().indexOf(c) !== 0; }) : [];
    box.innerHTML = '<summary><b>요청 답장</b> 우리 매장 ' + my + '개' + (left.length ? ' · <span style="color:#c62828">반출등록 전 ' + left.length + '건</span>' : '') + '</summary>' +
      (ml ? '<div class="qh" style="color:' + (fm ? '#1a7f37' : '#c62828') + '">' + (fm ? '메일에서 읽음: ' + __rtEsc(__rqNm(fm)) + ' ' + fm : '메일에서 매장을 못 찾았어요. 반출등록 때 골라 주세요') + (/행낭|택배/.test(ml.t) ? ' · ' + __rqHow(it) : '') + '</div>' : '') +
      (oth.length ? '<div class="qr">' + oth.map(function (c) { return ch('go', c); }).join('') + '<span style="color:#777;font-size:11px">같은 메일의 다른 품번</span></div>' : '') +
      '<div class="qr">' + ch('how', '행낭', q.how === '행낭') + ch('how', '택배', q.how === '택배') + bar + days.map(function (d) { return ch('day', d, q.day === d); }).join('') + '<select data-qd' + (q.day && days.indexOf(q.day) < 0 ? ' class="on"' : '') + '><option value="">다른 날</option>' + more.map(function (d) { return '<option value="' + d[0] + '"' + (q.day === d[0] ? ' selected' : '') + '>' + d[0] + ' ' + d[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="qr">' + ch('nw', '새 상품', q.nw) + (N.length ? bar + N.map(function (n) { return ch('me', n, n === me); }).join('') : '') + '</div>' +
      '<div class="qb"><button data-q="ok" class="on">이동 가능</button><button data-q="pic">컨디션 사진</button><button data-q="yes">이동 확정</button><button data-q="no">불가</button></div>' +
      (q.how === '택배' ? '<div class="qb"><button data-q="ship" title="상품명과 매장을 택배 보내기 창으로 넘김">택배 보내기로 넘기기 →</button></div>' : '') +
      (q.no ? '<div class="qb">' + ['판매 예정', '컨디션 이슈', '재고 없음'].map(function (w) { return '<button data-q="why" data-v="' + w + '">' + w + '</button>'; }).join('') + '</div>' : '') +
      (q.tx ? '<div class="qt">' + __rtEsc(q.tx) + '</div>' : '') +
      '<div class="qh">누르면 답장이 복사돼요. 아웃룩에서 [전체 회신] 후 Ctrl+V</div>' +
      left.map(function (c) { return '<div class="ql"><span><b>' + __rtEsc(c) + '</b> ' + __rtEsc(L[c].d) + ' 답장' + (L[c].to ? ' · <u data-q="chg" data-v="' + __rtEsc(c) + '" title="눌러서 받는 매장 바꾸기" style="cursor:pointer">' + __rtEsc(__rqNm(L[c].to)) + '</u>' : '') + '</span><button class="on" data-q="reg" data-v="' + __rtEsc(c) + '">반출등록 열기</button><button data-q="done" data-v="' + __rtEsc(c) + '" title="등록할 필요가 없으면 지우기" style="padding:0 7px">✕</button></div>' + (q.pop === c ? pop : ''); }).join('');
    var qd = box.querySelector('[data-qd]'); qd.onclick = function (e) { e.stopPropagation(); };
    qd.onchange = function () { q.day = qd.value; if (q.tx && q.k !== 'why') { q.tx = __rqText(q, q.k); __mCopy(D, q.tx); } __rqPaint(rt, it); };
    if (!__rqMore) { __rqMore = []; __rqStores().then(function (L) { __rqMore = L; if (box.isConnected && L.length) __rqPaint(rt, it); }).catch(function () { __rqMore = null; }); }
    box.onclick = function (e) {
      var b = e.target.closest('[data-q]'); if (!b) { if (q.pop && !e.target.closest('.qp,summary')) { q.pop = 0; __rqPaint(rt, it); } return; } e.stopPropagation(); if (q.pop && b.dataset.q !== 'to') q.pop = 0; var k = b.dataset.q, v = b.dataset.v, n = new Date();
      if (k === 'how') q.how = v; else if (k === 'day') q.day = q.day === v ? '' : v; /* 켜진 날을 다시 누르면 날짜 없이 */ else if (k === 'nw') q.nw = q.nw ? 0 : 1; else if (k === 'to') { var pc = q.pop; q.pop = 0; __rqOut(function (L) { if (L[pc]) L[pc].to = v; }); __rqPaint(rt, it); return __rqGo(pc, v); } else if (k === 'me') { __mMe(v === __mMe() ? '' : v); __mHow(rt, it); } else if (k === 'no') q.no = !q.no; else if (k === 'done') __rqOut(function (L) { delete L[v]; });
      else if (k === 'ship') return __rqShip(it);
      else if (k === 'go') return __dqGo(D.querySelector('#ybp-style-panel .bd > input'), v);
      else if (k === 'chg') q.pop = v;
      else if (k === 'reg') { var to = __rqOut()[v].to; if (to) return __rqGo(v, to); q.pop = v; }
      else {
        q.tx = __rqText(q, k, v); q.k = k; if (k !== 'why') q.no = 0; var ok = __mCopy(D, q.tx), code = String(it.code).toUpperCase();
        if (ok && (k === 'ok' || k === 'yes')) __rqOut(function (L) { L[code] = { t: Date.now(), to: __rqFrom(code) || (L[code] || {}).to || '', d: (n.getMonth() + 1) + '/' + n.getDate() }; });
        if (k === 'why') __rqOut(function (L) { delete L[code]; });
        __rqPaint(rt, it); var c = box.querySelector(k === 'why' ? '[data-q=why][data-v="' + v + '"]' : '[data-q=' + k + ']'), t = c.textContent; c.textContent = ok ? '복사됨 ✓' : '복사 실패'; setTimeout(function () { c.textContent = t; }, 1500); return;
      }
      if (q.tx && /^(how|day|nw|me)$/.test(k) && q.k !== 'why') { q.tx = __rqText(q, q.k); __mCopy(D, q.tx); } // 바꾸면 바뀐 답장으로 다시 복사
      __rqPaint(rt, it); var pp = box.querySelector('.qp'); if (pp) pp.scrollIntoView({ block: 'nearest' });
    };
  }
  // ===== 온라인 직출고 답장: 직출고 요청 메일(반출지·반입지·상품코드·수취고객명 표)에서 우리 매장(551) 건만 골라 회신 문구를 복사만 함. 답장에는 품번만 적음(수취고객명은 같은 건이 겹치는지 볼 때만 씀) =====
  // 두 번째 메일(운송장번호 칸이 있는 표)이면 '출고 완료' 단계: 운송장번호 → 반출등록 채우기(비고 = 수취고객명/운송장) → 표가 든 완료 답장 복사
  var __dqL = window.top.__sewonDq || []; // 붙여넣은 메일의 551 건: c 품번, n 수취고객명, to 반입지, k 답(ok·재고 없음·제품 이상), s 출고 완료 단계, w 운송장번호, f 완료 답장 복사함. 세원을 새로고침하면 사라짐(저장 안 함)
  function __dqParse(t) {
    var ship = /운송장\s*번호/.test(t), cut = ship ? t.search(/\n\s*(?:From|보낸\s*사람)\s*:/i) : -1, top = cut > 0 ? __dqRows(t.slice(0, cut)) : null, L = top && top.length ? top : __dqRows(t);
    if (L && ship) L.forEach(function (x) { x.s = 1; x.w = ''; });
    return L;
  }
  function __dqRows(t) { // 직출고 메일이 아니면 null, 맞으면 551 건 목록(같은 메일을 여러 번 붙여넣어도 한 번만)
    var re = /(?:^|\s)([0-9A-Z]{3,6})(?:\([^)\n]*\))?\s+(\d{3})\s+([A-Z]{2}\d{4}\/[0-9A-Z]{3,8})(?:\s+([0-9A-Z\-]{6,}(?!\/)|[가-힣]{2,5})(?=\s|$))?/gi, m, any = 0, L = [];
    while ((m = re.exec(t))) { any = 1; var x = { c: m[3].toUpperCase(), n: m[4] || '', to: m[2], k: '' }; if (m[1] === '551' && !L.some(function (v) { return v.c === x.c && v.n === x.n; })) L.push(x); }
    return any ? L : null;
  }
  function __dqNames() { var N = __mNames(); return N.length ? N : NB_STAFF; } // 이 PC에 저장한 직원 이름, 없으면 기본 직원
  function __dqText(L) {
    var g = function (k, head) { var A = L.filter(function (x) { return x.k === k; }); var N = {}; A.forEach(function (x) { N[x.c] = (N[x.c] || 0) + 1; }); return A.length ? [head, ''].concat(Object.keys(N).map(function (c) { return '- 상품코드: ' + c + (N[c] > 1 ? ' (' + N[c] + '건)' : ''); }), '') : []; }, ok = L.some(function (x) { return x.k === 'ok'; });
    return ['안녕하세요, 롯데 부산본점입니다.', ''].concat(g('ok', '문의 주신 아래 건 출고 가능합니다.'), g('재고 없음', '아래 건은 매장에 재고가 없어 출고가 어렵습니다.'), g('제품 이상', '아래 건은 제품 상태 이슈로 출고가 어렵습니다.'), ok ? ['주문정보 파일 전달 주시면 출고 진행하겠습니다.'] : [], ['감사합니다.', '', __dqMe() + ' 드림']).join('\r\n');
  }
  function __dqDate() { var d = new Date(); return d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); }
  function __dqMe() { return __dqNames().indexOf(__mMe()) >= 0 ? __mMe() : '롯데 부산본점'; }
  function __dqDone(D, L) { // 완료 답장: 아웃룩에 표로 붙도록 HTML과 글을 같이 복사
    var a = ['안녕하세요, 롯데 부산본점입니다.', '', '요청하신 건 출고 및 세원 반출 등록 완료했습니다.', '운송장 파일 첨부드리니 확인 부탁드립니다.', ''], z = ['', '감사합니다.', '', __dqMe() + ' 드림'];
    var R = [['반출지', '반입지', '상품코드', '수취고객명', '운송장번호', '세원 반출']].concat(L.map(function (x) { return ['551', x.to, x.c, x.n, x.w, '완료']; }));
    var p = function (v) { return '<p style="margin:0;font:10pt \'맑은 고딕\',sans-serif">' + (__rtEsc(v) || '&nbsp;') + '</p>'; };
    var html = a.map(p).join('') + '<table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;font:10pt \'맑은 고딕\',sans-serif;text-align:center">' + R.map(function (r, i) { return '<tr>' + r.map(function (v, j) { return '<td style="border:1px solid #000;white-space:nowrap' + (i ? '' : ';background:' + (j > 3 ? '#d9f2d0' : '#bfbfbf')) + '">' + __rtEsc(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' + z.map(p).join('');
    var on = function (e) { e.preventDefault(); e.clipboardData.setData('text/html', html); e.clipboardData.setData('text/plain', a.concat(R.map(function (r) { return r.join('\t'); }), z).join('\r\n')); };
    D.addEventListener('copy', on, true); try { return __mCopy(D, ' '); } finally { D.removeEventListener('copy', on, true); }
  }
  // 출고 파일 비번 풀기(xl-unlock.js): 이 PC 안에서만 처리. 비번은 늘 같아서 이 PC에만 기억(sewon_dq_pw)하고 칸은 숨김. 기억한 게 없거나 틀릴 때만 칸이 보임
  function __dqPw(v) { try { if (v !== undefined) localStorage.setItem('sewon_dq_pw', v); return localStorage.getItem('sewon_dq_pw') || ''; } catch (e) { return v || ''; } }
  // 비번 걸린 파일 → 풀기(출고 파일). 비번 없는 파일 → 비번을 걸고 이름을 '날짜송장_551'로(송장 파일)
  async function __dqFile(D, f, pw, L) {
    var b = await f.arrayBuffer(), u = new Uint8Array(b), nm = f.name.normalize('NFC'), utf = new TextDecoder('utf-16le').decode(u.slice(0, Math.floor(u.length / 2) * 2)), lock = !(u[0] === 0xd0 && utf.indexOf('EncryptedPackage') >= 0);
    if (lock && /출고|비번해제/.test(nm)) throw { ko: '비번이 이미 풀린 출고 파일이에요. 그대로 일양 프로그램에 넣으면 돼요.' };
    if (!lock && /송장/.test(nm)) throw { ko: '이미 비번이 걸린 송장 파일이에요. 그대로 첨부하면 돼요.' };
    var r = await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/xl-unlock.js?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0; (0, eval)(await r.text());
    var o = lock ? await window.sewonLock(b, pw, L.map(function (x) { return x.w; })) : { u: await window.sewonUnlock(b, pw), miss: [] };
    var a = D.createElement('a'), url = URL.createObjectURL(new Blob([o.u], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    a.href = url; a.download = lock ? __dqDate() + '송장_551.xlsx' : nm.replace(/\.xls[xm]?$/i, '') + '_비번해제.xlsx'; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 60000); return { nm: a.download, lock: lock, miss: o.miss };
  }
  function __dqShip(rt, box, L, code) { // 출고 완료 단계
    var D = rt.ownerDocument, note = '', bad = 0, ask = 0, fn = __dqDate() + '송장_551_원본'; // 일양에서 받을 때 쓰는 이름. 비번 건 파일(날짜송장_551)과 겹쳐 (1)이 붙지 않게 '_원본'을 붙임
    var draw = function () {
      box.innerHTML = '<summary><b>직출고 답장</b> 출고 완료 · ' + L.length + '건</summary>' +
        '<div style="display:flex;gap:4px;margin:6px 0"><label data-df style="flex:1;min-width:0;height:34px;box-sizing:border-box;line-height:30px;text-align:center;border:1px dashed #6b3d8f;border-radius:6px;background:#fff;color:#6b3d8f;font-size:12px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">출고 파일 → 비번 풀기 · 송장 파일 → 비번 걸기<input type="file" accept=".xlsx,.xls" style="display:none"></label>' + (__dqPw() && !ask ? '' : '<input data-dp placeholder="비번" value="' + __rtEsc(__dqPw()) + '" autocomplete="off" style="flex:none;width:64px;height:34px;box-sizing:border-box;margin:0;padding:0 6px;border:1px solid #d8cfe2;border-radius:6px;font-size:12px">') + '</div>' + L.map(function (x, i) {
        return '<div style="margin:6px 0 0;overflow-wrap:anywhere"><b data-dc="' + __rtEsc(x.c) + '"' + (x.c === code ? '' : ' style="color:#6b3d8f;cursor:pointer;text-decoration:underline"') + '>' + __rtEsc(x.c) + '</b> · ' + __rtEsc(x.n) + ' → ' + __rtEsc(x.to) + '</div>' +
          '<input data-dw="' + i + '" inputmode="numeric" placeholder="운송장번호" value="' + __rtEsc(x.w) + '" autocomplete="off" style="display:block;width:100%;height:28px;box-sizing:border-box;margin:4px 0;padding:0 6px;border:1px solid #d8cfe2;border-radius:6px;font-size:12px">';
      }).join('') + '<div class="qr">' + __dqNames().map(function (v) { return '<button data-dm="' + __rtEsc(v) + '"' + (v === __mMe() ? ' class="on"' : '') + '>' + __rtEsc(v) + '</button>'; }).join('') + '<span>드림</span></div>' +
        '<div class="qb"><button data-ds="reg" class="on">① 반출등록 열기</button><button data-ds="done" class="on">② 완료 답장 복사</button></div><div class="qb"><button data-ds="fn">일양 저장용 이름 복사 · ' + fn + '</button></div>' +
        '<div class="qh"' + (bad ? ' style="color:#c62828"' : '') + '>' + (note || '①에서 저장은 직접 눌러요. 저장한 뒤 품번 조회를 다시 열고 [직출고 이어서]를 누르면 ②를 할 수 있어요.') + '</div>';
    };
    var say = function (t, b) { note = t; bad = b; draw(); };
    var open = async function (f) {
      if (!f) return; var pw = __dqPw().trim(); if (!pw) return say('오른쪽 칸에 파일 비번을 먼저 적어 주세요. 이 PC에만 기억해요.', 1);
      say('파일 처리 중… 몇 초 걸려요.', 0);
      try { var o = await __dqFile(D, f, pw, L); ask = 0; if (o.miss.length) return say('비번은 걸었지만 이 파일에 운송장번호 ' + __rtEsc(o.miss.join(', ')) + ' 이(가) 없어요. 맞는 송장 파일인지 확인해 주세요.', 1); say(o.lock ? '<b style="color:#1a7f37">비번을 걸었어요 ✓</b> 다운로드 폴더의 ' + __rtEsc(o.nm) + ' 을 메일에 첨부하세요.' : '<b style="color:#1a7f37">풀었어요 ✓</b> 다운로드 폴더의 ' + __rtEsc(o.nm) + ' 을 일양 프로그램에 넣으세요.', 0); } catch (x) { if (x && /비번이 달라요/.test(x.ko)) ask = 1; say(x && x.ko || '파일을 못 풀었어요. 다시 해 주세요.', 1); }
    };
    box.onchange = function (e) { if (e.target.type === 'file') open(e.target.files[0]); };
    box.ondragover = function (e) { e.preventDefault(); };
    box.ondrop = function (e) { e.preventDefault(); open(e.dataTransfer.files[0]); };
    box.oninput = function (e) { if (e.target.dataset.dp !== undefined) return void __dqPw(e.target.value); var i = e.target.dataset.dw; if (i !== undefined) L[+i].w = e.target.value.replace(/[\s\-]/g, ''); };
    box.onclick = function (e) {
      var w = e.target.closest('[data-dm]'), c = e.target.closest('[data-dc]'), b = e.target.closest('[data-ds]');
      if (w) { e.stopPropagation(); __mMe(w.dataset.dm === __mMe() ? '' : w.dataset.dm); return draw(); }
      if (c && c.dataset.dc !== code) { e.stopPropagation(); return __dqGo(D.querySelector('#ybp-style-panel .bd > input'), c.dataset.dc); }
      if (!b) return; e.stopPropagation(); var k = b.dataset.ds;
      if (k === 'fn') return say(__mCopy(D, fn) ? '이름을 복사했어요. 일양에서 엑셀로 저장할 때 붙여넣고, 그 파일을 위 점선 칸에 넣으세요.' : '복사 실패', 0);
      if (L.some(function (x) { return !/^\d{8,}$/.test(x.w); })) return say('운송장번호를 숫자로 모두 넣어 주세요.', 1);
      if (k === 'reg') return __rqGo('', '', ['받는매장\t품번\t수량\t색상\t사이즈\t비고'].concat(L.map(function (x) { return [x.to, x.c, '1', '', '', x.n.replace(/[가-힣]/g, '') + '/' + x.w].join('\t'); })).join('\n'));
      var ok = __dqDone(D, L); if (ok) L.forEach(function (x) { x.f = 1; });
      say(ok ? '<b style="color:#1a7f37">복사됨 ✓</b> [전체 회신] 후 Ctrl+V, 송장 파일을 첨부하세요. 세원 반출 저장을 마친 뒤에 보내세요.' : '복사 실패', !ok);
    };
    draw();
  }
  function __dqPaint(rt, it) {
    if (rt.querySelector('.dq')) return;
    var D = rt.ownerDocument, box = D.createElement('details'), code = String(it.code).toUpperCase(), my = 0, tx = '', note = '', mail = __dqL.some(function (x) { return x.c === code; }), L = mail ? __dqL : [{ c: code, n: '', k: '' }];
    rt.querySelectorAll('tr.me').forEach(function (t) { my += parseInt(t.cells[4].textContent, 10) || 0; });
    box.className = 'rq dq'; box.open = mail; rt.querySelector('.rq').after(box);
    if (mail && L[0].s) return __dqShip(rt, box, L, code);
    var draw = function () {
      box.innerHTML = '<summary><b>직출고 답장</b> ' + (mail ? '우리 매장 건 ' + L.length + '건 · ' : '') + '<span' + (my ? '' : ' style="color:#c62828"') + '>이 품번 재고 ' + my + '개</span></summary>' +
        L.map(function (x, i) {
          return (mail ? '<div style="margin:6px 0 0;overflow-wrap:anywhere"><b data-dc="' + __rtEsc(x.c) + '"' + (x.c === code ? '' : ' title="누르면 이 품번 재고 보기" style="color:#6b3d8f;cursor:pointer;text-decoration:underline"') + '>' + __rtEsc(x.c) + '</b></div>'
            : '') +
            '<div class="qb">' + [['ok', '출고 가능'], ['재고 없음', '재고 없음'], ['제품 이상', '제품 이상']].map(function (v) { return '<button data-dk="' + v[0] + '" data-i="' + i + '"' + (x.k === v[0] ? ' class="on"' : '') + '>' + v[1] + '</button>'; }).join('') + '</div>';
        }).join('') + (__dqNames().length ? '<div class="qr">' + __dqNames().map(function (v) { return '<button data-dm="' + __rtEsc(v) + '"' + (v === __mMe() ? ' class="on"' : '') + '>' + __rtEsc(v) + '</button>'; }).join('') + '<span>드림</span></div>' : '') + (tx ? '<div class="qt">' + __rtEsc(tx) + '</div>' : '') + '<div class="qh">' + (note || '누르면 답장이 복사돼요. [전체 회신] 후 다른 매장은 빼고 Ctrl+V') + '</div>';
    };
    var make = function () {
      var left = L.filter(function (x) { return !x.k; }).length; tx = '';
      if (left) note = '남은 ' + left + '건도 골라 주세요. 다 고르면 복사돼요.';
      else { tx = __dqText(L); note = __mCopy(D, tx) ? '<b style="color:#1a7f37">복사됨 ✓</b> [전체 회신] 후 다른 매장은 빼고 Ctrl+V' : '<b style="color:#c62828">복사 실패</b> 위 글을 직접 복사해 주세요.'; }
      draw();
    };
    box.onclick = function (e) {
      var b = e.target.closest('[data-dk]'), c = e.target.closest('[data-dc]'), w = e.target.closest('[data-dm]');
      if (w) { e.stopPropagation(); __mMe(w.dataset.dm === __mMe() ? '' : w.dataset.dm); __mHow(rt, it); __rqPaint(rt, it); if (tx) make(); else draw(); return; } // 이름은 요청 답장과 같이 씀
      if (b) { e.stopPropagation(); L[+b.dataset.i].k = b.dataset.dk; make(); }
      else if (c && c.dataset.dc !== code) { e.stopPropagation(); __dqGo(D.querySelector('#ybp-style-panel .bd > input'), c.dataset.dc); }
    };
    draw();
  }
  function __dqGo(a, code) { a.value = code; a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); }
  function __dqPaste(e, a) { // 직출고 메일이면 551 건을 담고 첫 품번을 조회
    var L = __dqParse(e.clipboardData ? e.clipboardData.getData('text') : ''); if (!L) return false;
    e.preventDefault(); __dqL = window.top.__sewonDq = L;
    if (L.length) __dqGo(a, L[0].c); else { a.value = ''; a.closest('.bd').querySelector('.out').innerHTML = '<div class="msg">붙여넣은 메일에 우리 매장(551) 건이 없어요.</div>'; }
    return true;
  }
  // ===== 구매 고객: 이 품번을 산 고객 명단 (판매내역 조회만, 저장하지 않음). 고객 정보라 접어 두고 눌렀을 때만 조회 =====
  // 2022년 초까지는 같은 제품이 옛 품번(MA19FWBG150처럼 '/' 없음)으로 팔려서, 제품명이 똑같은 옛 품번 판매도 합침 (c[4] 공식 품번, c[5] 제품명, c[6] 색상 번호)
  async function __byLoad(base) {
    var n = new Date(), ed = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2), num = function (v) { return parseInt(String(v).replace(/[^\d-]/g, ''), 10) || 0; };
    var get = function (sn) { return Promise.all([0, 1, 2, 3, 4, 5, 6, 7, 8].map(async function (st) {
      var q = new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: '2015-01-01', txt_edate: ed, Txt_StyleNo: sn, sel_zone: '', sel_sletype: st }), x = await fetch('/mulberry/01_Sale/P01031FR.asp?' + q, { credentials: 'include' }); if (!x.ok) throw 0;
      return Array.prototype.filter.call(new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await x.arrayBuffer()), 'text/html').querySelectorAll('tr'), function (t) { return t.cells.length >= 19 && !t.querySelector('tr'); }).map(function (t) { return Array.prototype.map.call(t.cells, function (c) { return c.textContent.replace(/\s+/g, ' ').trim(); }); });
    })).then(function (A) { return [].concat.apply([], A).filter(function (c) { return /^\d{4}-\d\d-\d\d$/.test(c[0]); }); }); };
    var B = await Promise.all([get(base), get('MA')]), up = function (s) { return String(s || '').toUpperCase().replace(/\s+/g, ' ').trim(); }, nm = {};
    var cur = B[0].filter(function (c) { return up(c[3]).split('/')[0] === base; }); cur.forEach(function (c) { nm[up(c[5])] = 1; });
    try { nm[up((JSON.parse(localStorage.getItem('sewon_names') || '{}').nb || {})[base])] = 1; } catch (e) {} // 아직 한 번도 안 팔린 품번은 모아 둔 제품명으로
    delete nm[''];
    var old = B[1].filter(function (c) { return c[3].indexOf('/') < 0 && (nm[up(c[5])] || up(c[4]).split('/')[0] === base); });
    return cur.concat(old).map(function (c) { var o = c[3].indexOf('/') < 0; return { d: c[0], e: c[1], code: up(c[3]), old: o, col: up(c[6]), nm: c[9], ph: c[10], t: c[12], q: num(c[15]), a: num(c[18]) }; });
  }
  function __byPaint(rt, it) {
    var D = rt.ownerDocument, code = String(it.code).toUpperCase(), base = code.split('/')[0], sib = (rt.closest('.out') || D).querySelector('.sib'), b = D.createElement('details'), all = 0, R = null; if (!sib) return;
    var had = sib.parentNode.querySelector('.rb'); if (had) { if (had.dataset.c === code) return; had.remove(); }
    b.className = 'rb'; b.dataset.c = code; b.innerHTML = '<summary><b>구매 고객</b> 우리 매장에서 이 제품을 산 고객 보기</summary><div></div>'; sib.before(b);
    var box = b.lastChild, draw = function () {
      var P = {}, un = 0, ret = 0; R.filter(function (x) { return all || x.code === code || (x.old && x.col === code.slice(-4)); }).forEach(function (x) { var k = x.ph.replace(/\D/g, '') || x.nm; if (!k) { un += Math.max(0, x.q); return; } var p = P[k] = P[k] || { nm: x.nm, ph: x.ph, q: 0, a: 0, L: [] }; p.q += x.q; p.a += x.a; if (x.q > 0) p.L.push(x); });
      var L = Object.keys(P).map(function (k) { return P[k]; }).filter(function (p) { if (p.q > 0 && p.L.length) return true; ret++; return false; }); L.forEach(function (p) { p.L.sort(function (x, y) { return x.d < y.d ? 1 : -1; }); }); L.sort(function (x, y) { return x.L[0].d < y.L[0].d ? 1 : -1; });
      box.innerHTML = '<div class="br"><button data-b="0"' + (all ? '' : ' class="on"') + '>이 색상만</button><button data-b="1"' + (all ? ' class="on"' : '') + '>모든 색상</button><span><b>' + L.length + '명</b>' + (ret ? ' · 반품 ' + ret + '명 뺌' : '') + (un ? ' · 고객 정보 없음 ' + un + '건' : '') + '</span>' + (L.length ? '<button data-b="c" class="on">명단 복사</button>' : '') + '</div>' +
        (L.length ? '<div style="color:#777;font-size:11px;margin-bottom:4px">고객을 누르면 판매한 직원이 보여요.</div><div class="bl"><table><tr><th>구매일</th><th>이름</th><th>연락처</th><th>색상</th><th>구분</th><th>금액</th></tr>' + L.map(function (p, i) { var x = p.L[0]; return '<tr data-p="' + i + '" title="누르면 판매한 직원 보기"><td>' + x.d + '</td><td>' + __rtEsc(p.nm || '-') + (p.q > 1 ? ' <b style="color:#6b3d8f">' + p.q + '개</b>' : '') + '</td><td>' + __rtEsc(p.ph || '-') + '</td><td>' + (x.old ? __rtEsc(x.col) + ' <span style="color:#777;font-size:11px">옛 품번</span>' : __rtEsc(x.code.split('/')[1] || '')) + '</td><td>' + __rtEsc(x.t) + '</td><td style="text-align:right">' + p.a.toLocaleString('ko-KR') + '</td></tr><tr class="bd" hidden><td colspan="6">' + p.L.map(function (y) { return '<div>' + y.d + ' · 판매 <b>' + __rtEsc(y.e || '-') + '</b> · ' + __rtEsc(y.code) + (y.old ? ' (옛 품번)' : '') + ' · ' + __rtEsc(y.t) + (y.q > 1 ? ' · ' + y.q + '개' : '') + ' · ' + y.a.toLocaleString('ko-KR') + '원</div>'; }).join('') + '</td></tr>'; }).join('') + '</table></div>' : '<div class="bn">' + (all ? '우리 매장에서 산 고객이 없어요.' : '이 색상을 산 고객이 없어요. [모든 색상]도 눌러 보세요.') + '</div>');
      box.onclick = function (e) {
        var pr = e.target.closest('[data-p]'); if (pr) { e.stopPropagation(); pr.nextElementSibling.hidden = !pr.nextElementSibling.hidden; pr.classList.toggle('op'); return; }
        var t = e.target.closest('[data-b]'); if (!t) return; e.stopPropagation(); if (t.dataset.b !== 'c') { all = +t.dataset.b; return draw(); }
        var ok = __mCopy(D, ['구매일\t이름\t연락처\t품번\t구분\t금액'].concat(L.map(function (p) { var x = p.L[0]; return [x.d, p.nm, p.ph, x.code, x.t, p.a].join('\t'); })).join('\r\n')); t.textContent = ok ? '복사됨 ✓' : '복사 실패'; setTimeout(function () { t.textContent = '명단 복사'; }, 1500);
      };
    };
    b.ontoggle = function () { if (!b.open || R) return; box.innerHTML = '<div class="bn">찾는 중…</div>'; __byLoad(base).then(function (x) { R = x; draw(); }).catch(function () { box.innerHTML = '<div class="bn" style="color:#c62828">조회가 안 됐어요. 로그인을 확인하고 접었다가 다시 펼쳐 주세요.</div>'; }); };
  }
  // 비구매 고객 → 업무일지 '비구매' 시트에 붙여넣을 한 줄(방문날짜~비고 10칸) 복사. 고객 정보는 저장하지 않음(담당자만 이 PC에 기억)
  var NB_STAFF = ['김정미', '송예나', '허주현']; // customer-card.js의 STAFF와 같게
  function __nbHp(v) { v = v.replace(/\D/g, ''); return v.length === 8 ? '010' + v : v; } // 뒷자리 8개만 적으면 010을 붙임
  function __nbRow(it, q, memo) { // memo: 업무 시트 '전달사항' 칸에 넣을 한 줄
    var n = new Date(), z = function (v) { return String(v).padStart(2, '0'); }, hp = __nbHp(q.hp), np = +String(it.np || '').replace(/\D/g, '');
    hp = hp.length === 11 ? hp.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3') : hp.length === 10 ? hp.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3') : q.hp;
    var item = [it.ko || it.name, it.color].filter(Boolean).join(' ') + '(' + it.code + ')' + (np ? ' ' + (np / 1e4).toLocaleString('ko-KR', { maximumFractionDigits: 4 }) + '만원' : '');
    if (memo) return ((q.nm.trim() ? q.nm.trim() + ' 고객님' : '고객님(' + hp + ')') + ' > ' + item + (q.me.trim() ? ' / ' + q.me.trim() : '')).replace(/[\t\r\n]+/g, ' ').replace(/^["=]+/, '');
    // 비구매 시트 13칸: 방문날짜·고객명·연락처·담당자·콜링날짜·구매날짜·세원 구매날짜·세원 구매제품·세원 금액·신규/기존·원하는 혜택·관심상품·비고
    return [n.getFullYear() + '-' + z(n.getMonth() + 1) + '-' + z(n.getDate()), q.nm, hp, q.st, '', '', '', '', '', q.kd, '', item, q.me].map(function (v) { return String(v).replace(/[\t\r\n]+/g, ' ').trim().replace(/^["=]+/, ''); }).join('\t');
  }
  // 메모장 글(연락처·이름·품번·색상·가격·메모)을 통째로 붙여넣으면 품번은 조회하고 나머지는 비구매 복사 칸에 채움
  var __nbP = null, NB_NOT = /문의|방문|구매|예정|문자|입고|전화|연락|신규|기존|관심|상담|예약|대기|재고|완료|보류|고민|색상|스카프|가방|지갑/;
  function __nbParse(t) {
    var c = t.match(/[A-Z]{2}\d{4}\/[0-9A-Z]{3,8}/i), r = { code: c ? c[0].toUpperCase() : '', nm: '', hp: '', me: [] };
    t.split(/\r?\n/).forEach(function (l) {
      l = l.trim(); if (!l || (r.code && l.toUpperCase().indexOf(r.code) >= 0) || /^색상\s*:|^(최초|현재)판매가|실재고\s*:/.test(l)) return;
      if (!r.hp) { var m = l.match(/(?<!\d)01[016789][\s.\-]*\d{3,4}[\s.\-]*\d{4}(?!\d)/) || l.match(/^\d{4}[\s\-]?\d{4}$/); if (m) { r.hp = m[0].replace(/\D/g, ''); l = l.replace(m[0], ' ').trim(); if (!l) return; } }
      var st = l.replace(/^담당자?\s*:?\s*/, ''); if (NB_STAFF.indexOf(st) >= 0) { r.st = st; return; }
      if (/^(신규|기존)$/.test(l)) { r.kd = l; return; }
      var n = l.replace(/^(이름|고객명?|성함)\s*:\s*/, '').replace(/\s*(고객님|고객|님)$/, '').trim();
      if (!r.nm && /^[가-힣]{2,4}$/.test(n) && !NB_NOT.test(n)) { r.nm = n; return; }
      r.me.push(l);
    });
    r.me = r.me.join(' '); return r;
  }
  function __nbPaste(e, a) {
    if (__dqPaste(e, a)) return;
    var t = e.clipboardData ? e.clipboardData.getData('text') : ''; if (__rqPaste(t, e, a)) return;
    var p = /\n/.test(t.trim()) ? __nbParse(t) : null;
    if (!p || !p.code || !(p.nm || p.hp)) return; // 품번만 붙여넣는 평소 방식은 그대로
    e.preventDefault(); __nbP = p; a.value = p.code; a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  }
  function __nbPaint(rt, it) {
    if (rt.querySelector('.nb')) return;
    var D = rt.ownerDocument, box = D.createElement('details'), st = ''; try { st = localStorage.getItem('sewon_card_staff') || ''; } catch (e) {}
    var q = it.nb = it.nb || { nm: '', hp: '', me: '', kd: '신규', st: NB_STAFF.indexOf(st) < 0 ? '송예나' : st };
    if (__nbP && __nbP.code === String(it.code).toUpperCase()) { ['nm', 'hp', 'me', 'kd', 'st'].forEach(function (k) { if (__nbP[k]) q[k] = __nbP[k]; }); box.open = true; }
    __nbP = null;
    var ch = function (k, v) { return '<button data-nb="' + k + '" data-v="' + v + '"' + (q[k] === v ? ' class="on"' : '') + '>' + v + '</button>'; };
    var inp = function (k, ph) { return '<input data-nf="' + k + '" placeholder="' + ph + '" value="' + __rtEsc(q[k]) + '" autocomplete="off">'; };
    box.className = 'nb'; rt.querySelector('.rq').after(box);
    box.innerHTML = '<summary><b>비구매 복사</b> 비구매 시트 · 전달사항 한 줄</summary><div class="nr">' + inp('nm', '이름') + inp('hp', '연락처 (뒷자리 8개만)') + '</div><div class="nr">' + inp('me', '메모 (비고 칸)') + '</div>' +
      '<div class="nr">' + NB_STAFF.map(function (v) { return ch('st', v); }).join('') + '<i></i>' + ch('kd', '신규') + ch('kd', '기존') + '</div>' +
      '<div class="nr"><button data-nb="c" class="on">비구매 시트 복사</button><button data-nb="m" class="on">전달사항 복사</button></div><div class="nh">비구매 시트는 A열, 전달사항은 업무 시트 F열 빈 칸에 Ctrl+V</div>';
    var h = box.querySelector('.nh'), h0 = h.textContent, say = function (t, bad) { h.textContent = t; h.style.color = bad ? '#c62828' : ''; };
    var copy = function (k) {
      var d = __nbHp(q.hp);
      if (!q.nm.trim() && !d) return say('이름이나 연락처를 적어 주세요.', 1);
      if (q.hp.trim() && !/^0\d{9,10}$/.test(d)) return say('연락처 자릿수를 확인해 주세요.', 1);
      var b = box.querySelector('[data-nb=' + k + ']'), ok = __mCopy(D, __nbRow(it, q, k === 'm')); say(h0); b.textContent = ok ? '복사됨 ✓' : '복사 실패'; setTimeout(function () { b.textContent = k === 'm' ? '전달사항 복사' : '비구매 시트 복사'; }, 1500);
    };
    box.oninput = function (e) { var k = e.target.dataset.nf; if (k) { q[k] = e.target.value; say(h0); } };
    box.onkeydown = function (e) { if (e.key === 'Enter' && !e.isComposing && e.target.dataset.nf) { e.preventDefault(); copy('c'); } };
    box.onclick = function (e) {
      var b = e.target.closest('[data-nb]'); if (!b) return; e.stopPropagation(); var k = b.dataset.nb; if (k === 'c' || k === 'm') return copy(k);
      q[k] = b.dataset.v; box.querySelectorAll('[data-nb=' + k + ']').forEach(function (x) { x.classList.toggle('on', x === b); });
      if (k === 'st') try { localStorage.setItem('sewon_card_staff', q.st); } catch (x) {}
    };
  }
  // 요청 사유(완주·재고보충). 판매등록(helper.js)에서 넘어왔으면 그 사유로, 이미 요청한 매장이 있으면 그때 사유로 맞춤
  function __mRs(rt, it) {
    if (it.rs) return; var g = null; try { g = window.top.__sewonRtWhy; } catch (e) {}
    if (g && g.c === String(it.code).toUpperCase() && Date.now() - g.at < 6e5) { it.rs = g.w; window.top.__sewonRtWhy = null; var d = rt.closest('details') || rt.querySelector('details'); if (d) d.open = true; return; }
    rt.querySelectorAll('[data-rtm]').forEach(function (b) { var v = __mLog(__mKey(b, it))[b.dataset.rtm]; if (v && v.rs) it.rs = v.rs; }); it.rs = it.rs || '완주';
  }
  function __mPaint(rt, it) { // 매장 줄에 '요청함 / 안 됨' 표시, 진행 중인 요청이 있으면 그 단추를 돌려줌
    var wait = null; __rqPaint(rt, it); __nbPaint(rt, it); __dqPaint(rt, it); __byPaint(rt, it);
    if (!it.how) rt.querySelectorAll('[data-rtm]').forEach(function (b) { var v = __mLog(__mKey(b, it))[b.dataset.rtm]; if (v && v.how) { it.how = v.how; if (it.nw === undefined) it.nw = v.nw; } }); // 다음 매장에도 같은 방법으로
    __mRs(rt, it); __mHow(rt, it);
    rt.querySelectorAll('[data-how]').forEach(function (b) { b.classList.toggle('on', b.dataset.how === (it.how || '행낭')); });
    rt.querySelectorAll('[data-rtm]').forEach(function (b) {
      var v = __mLog(__mKey(b, it))[b.dataset.rtm];
      b.textContent = !v ? (b.dataset.rtx ? '✉ 예외' : '✉ 메일') : v.no ? '안 됨' : '요청함';
      var tr = b.closest('tr'), c = tr.cells[3]; tr.style.opacity = v && v.no ? '.45' : '';
      if (c) { if (c.dataset.o === undefined) c.dataset.o = c.innerHTML; c.innerHTML = v && v.no && v.why ? __rtEsc(v.why) : c.dataset.o; }
      if (v && !v.no) wait = b;
    });
    return wait;
  }
  function __mStat(btn, it, just) {
    var D = btn.ownerDocument, rt = btn.closest('.rt'), box = rt.querySelector('.rtm'), key = __mKey(btn, it), me = btn.dataset.rtm, log = __mLog(key);
    var next = Array.prototype.filter.call(rt.querySelectorAll('[data-rtm]'), function (b) { return b.dataset.rts === btn.dataset.rts && b.dataset.rtm !== me && !log[b.dataset.rtm]; }).sort(function (a, b) { return (a.dataset.rtx ? 1 : 0) - (b.dataset.rtx ? 1 : 0); })[0]; // 예외 매장은 맨 나중
    box.innerHTML = '<div><b>' + __rtEsc(btn.dataset.rtn) + '</b> ' + (just ? '메일 창을 열었어요. 확인하고 보내기를 누르세요.' : __rtEsc((log[me] || {}).d) + '에 요청했어요.') + '</div>' +
      '<div class="r"><button data-m="next"' + (next ? '' : ' disabled') + '>' + (next ? '안 됨 → ' + __rtEsc(next.dataset.rtn) + (next.dataset.rtx ? ' 예외' : '') : '더 요청할 매장이 없어요') + '</button></div>' +
      '<div class="r"><button data-m="ry" title="그 매장 메일에 회신으로 붙여넣기: 해당 상품 부탁드립니다">답장 · 받기</button><button data-m="rt" title="그 매장 메일에 회신으로 붙여넣기: 도움 주셔서 감사합니다">답장 · 감사</button><button data-m="rn" title="그 매장 메일에 회신으로 붙여넣기: 타점 요청하겠습니다">답장 · 안 됨</button></div>' +
      '<div class="r"><button data-m="s">제목 복사</button><button data-m="b">본문 복사</button><button data-m="e">주소 수정</button><button data-m="x">기록 지우기</button></div>';
    box.onkeydown = null;
    box.onclick = function (e) {
      var k = e.target.dataset.m, L = __mLog(key);
      if (k === 'e') __mail(btn, it, true);
      else if (k === 'x') { __mLog(key, null); __mPaint(rt, it); box.innerHTML = ''; }
      else if (k === 'next' && next) __mNo(btn, it, next);
      else if (k === 'ry' || k === 'rt' || k === 'rn') { var rb = e.target; rb.textContent = __mCopy(D, __mReply(it, k)) ? '복사됨 ✓' : '복사 실패'; setTimeout(function () { rb.textContent = '답장 · ' + { ry: '받기', rt: '감사', rn: '안 됨' }[k]; }, 1500); }
      else if (k === 's' || k === 'b') { var tx = __mText(it, btn.dataset.rts, __mEx(btn, it)); e.target.textContent = __mCopy(D, k === 's' ? tx.subj : tx.body) ? '복사됨 ✓' : '복사 실패'; }
    };
  }
  // '안 된대요' → 사유 고르기: 누르면 바로 다음 매장 메일이 열림. 매장 줄임말·수량은 채워져 있고 고칠 수 있음
  function __mNo(btn, it, next) {
    var rt = btn.closest('.rt'), box = rt.querySelector('.rtm'), key = __mKey(btn, it), me = btn.dataset.rtm, v = __mLog(key)[me] || {}, st = 'style="padding:0;font-size:11px"';
    var q = v.q || parseInt(btn.closest('tr').cells[2].textContent, 10) || '', ip = 'style="flex:none;height:24px;box-sizing:border-box;margin:0;padding:0 4px;border:1px solid #d8cfe2;border-radius:6px;font-size:12px;width:';
    box.innerHTML = '<div style="display:flex;align-items:center;gap:4px;white-space:nowrap"><b>안 된 사유</b><span style="flex:1"></span><input data-m="ab" title="메일에 적을 매장 줄임말" ' + ip + '64px"><input data-m="q" title="수량" ' + ip + '30px;text-align:center">PCS</div>' +
      '<div class="r" style="gap:4px">' + ['컨디션 이슈', '판매됨', '고객 예약'].map(function (w) { return '<button ' + st + ' data-w="' + w + '">' + w + '</button>'; }).join('') + '<button ' + st + ' data-m="in">직접 입력</button><button ' + st + ' data-w="">사유 없이</button></div>';
    var ab = box.querySelector('[data-m=ab]'), qi = box.querySelector('[data-m=q]'), ab0 = __mAb(me, btn.dataset.rtn); ab.value = ab0; qi.value = q;
    var go = function (w) {
      var L = __mLog(key), a = ab.value.trim() || ab0; L[me] = L[me] || {}; L[me].no = Date.now(); L[me].why = w; L[me].ab = a; L[me].q = parseInt(qi.value, 10) || 0; __mLog(key, L);
      if (a !== ab0) { var b = __mBook(); b.ab[me] = a; try { localStorage.setItem(__mk, JSON.stringify(b)); } catch (e) {} }
      __mPaint(rt, it); __mail(next, it);
    };
    box.onkeydown = null;
    box.onclick = function (e) {
      var t = e.target;
      if (t.dataset.w !== undefined) return go(t.dataset.w);
      if (t.dataset.m === 'in') {
        t.parentNode.innerHTML = '<input data-m="why" placeholder="사유" style="flex:1;min-width:0;height:28px;box-sizing:border-box;margin:0;padding:0 6px;border:1px solid #d8cfe2;border-radius:6px;font-size:12px"><button data-m="go" style="flex:none;width:76px">메일 열기</button>';
        box.querySelector('[data-m=why]').focus();
        box.onkeydown = function (x) { if (x.key === 'Enter' && x.target.dataset.m === 'why') { x.preventDefault(); if (x.target.value.trim()) go(x.target.value.trim()); } };
      } else if (t.dataset.m === 'go') { var w = box.querySelector('[data-m=why]'); if (w.value.trim()) go(w.value.trim()); else w.focus(); }
    };
  }
  function __mail(btn, it, edit) {
    var D = btn.ownerDocument, rt = btn.closest('.rt'), box = rt.querySelector('.rtm'), code = btn.dataset.rtm, store = btn.dataset.rtn, bk = __mBook(), key = __mKey(btn, it);
    var clean = function (v) { return String(v || '').split(/[;,\n]/).map(function (s) { return s.trim(); }).filter(Boolean).join(';'); };
    var open = function () {
      var tx = __mText(it, btn.dataset.rts, __mEx(btn, it)), b = __mBook(), a = D.createElement('a'), enc = function (v) { return encodeURIComponent(v).replace(/%3B/g, ';').replace(/%40/g, '@'); };
      a.href = 'mailto:' + enc(__mTo(b, code)) + '?' + (b.cc ? 'cc=' + enc(b.cc) + '&' : '') + 'subject=' + encodeURIComponent(tx.subj) + '&body=' + encodeURIComponent(tx.body);
      D.body.appendChild(a); a.click(); a.remove();
      var L = __mLog(key), n = new Date(); L[code] = { d: (n.getMonth() + 1) + '/' + n.getDate() + ' ' + ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2), how: it.how || '행낭', rs: it.rs || '완주', nw: it.nw ? 1 : 0, q: parseInt(btn.closest('tr').cells[2].textContent, 10) || 0 }; __mLog(key, L);
      __mPaint(rt, it); __mStat(btn, it, true);
    };
    if (!edit) { var had = __mLog(key)[code]; if (had && !had.no) return __mStat(btn, it); } // 이미 요청한 매장은 메일을 또 열지 않음
    if (__mTo(bk, code) && !edit) return open();
    box.innerHTML = '<div><b>' + __rtEsc(store) + '</b> 메일 주소를 한 번만 넣어 주세요. 이 기기에만 저장돼요.</div>' +
      '<label>받는 사람<input data-m="to" placeholder="여러 명이면 ; 로 구분"></label><label>참조<input data-m="cc" placeholder="모든 매장에 똑같이 들어가요"></label>' +
      '<div class="r"><button data-m="ok">저장하고 메일 열기</button><button data-m="no">닫기</button></div>';
    var to = box.querySelector('[data-m=to]'), cc = box.querySelector('[data-m=cc]');
    to.value = __mTo(bk, code); cc.value = bk.cc;
    var save = function () {
      if (!clean(to.value)) { to.focus(); return; }
      var b = __mBook(); b.to[code] = clean(to.value); b.cc = clean(cc.value);
      try { localStorage.setItem(__mk, JSON.stringify(b)); } catch (e) {}
      open();
    };
    box.onclick = function (e) { var k = e.target.dataset.m; if (k === 'ok') save(); else if (k === 'no') box.innerHTML = ''; };
    box.onkeydown = function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); save(); } };
    to.focus();
  }
  /* 제품 택과 같은 바코드(Code 93): 품번+색상+사이즈 */
  function __bc93(txt) {
    var AB = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%';
    var E = [276, 328, 324, 322, 296, 292, 290, 336, 274, 266, 424, 420, 418, 404, 402, 394, 360, 356, 354, 308, 282, 344, 332, 326, 300, 278, 436, 434, 428, 422, 406, 410, 364, 358, 310, 314, 302, 468, 466, 458, 366, 374, 430, 294, 474, 470, 306, 350];
    var v = txt.split('').map(function (c) { return AB.indexOf(c); });
    if (!v.length || v.indexOf(-1) >= 0) return '';
    [20, 15].forEach(function (mx) { var w = 1, t = 0; for (var i = v.length - 1; i >= 0; i--) { t += v[i] * w; if (++w > mx) w = 1; } v.push(t % 47); });
    var bits = [47].concat(v, 47).map(function (i) { return E[i].toString(2); }).join('') + '1', d = '';
    bits.replace(/1+/g, function (m, at) { d += 'M' + (at + 10) + ' 0h' + m.length + 'v40h-' + m.length + 'z'; });
    return '<svg viewBox="0 0 ' + (bits.length + 20) + ' 40" preserveAspectRatio="none" shape-rendering="crispEdges"><path d="' + d + '" fill="#000"/></svg>';
  }
  function __bcBox(code, color, rows, me) {
    var zs = [];
    rows.filter(function (x) { return x.storeCode === me && x.real > 0; }).concat(rows).forEach(function (x) { var z = String(x.size || 'F').toUpperCase(); if (zs.indexOf(z) < 0) zs.push(z); });
    if (!zs.length) zs = ['F'];
    var L = zs.map(function (z) { return { z: z, svg: __bc93((code + color + z).toUpperCase()) }; }).filter(function (x) { return x.svg; });
    if (!L.length) return '';
    var dp = window.devicePixelRatio || 1, mw = +L[0].svg.match(/viewBox="0 0 (\d+)/)[1], px = function (w) { return Math.max(1, Math.floor(w * dp / mw)) * mw / dp; }; // 막대 하나가 화면 점에 딱 맞아야 스캐너가 읽는다
    return '<div class="bcd" style="--s:' + px(228) + 'px;--b:' + px(600) + 'px" title="누르면 크게 / 작게" onclick="if(event.target.tagName!==\'SELECT\')this.classList.toggle(\'big\')">' + L.map(function (x, i) { return '<div data-z="' + __rtEsc(x.z) + '"' + (i ? ' hidden' : '') + '>' + x.svg + '<span>' + __rtEsc(code + '-' + color + '-' + x.z) + '</span><i>크게</i></div>'; }).join('')
      + (L.length > 1 ? '<select onchange="var v=this.value;[].forEach.call(this.parentNode.querySelectorAll(\'[data-z]\'),function(x){x.hidden=x.dataset.z!==v})">' + L.map(function (x) { return '<option value="' + __rtEsc(x.z) + '">사이즈 ' + __rtEsc(x.z) + '</option>'; }).join('') + '</select>' : '') + '</div>';
  }
  function __rtOrder(rows, me) {
    var bySize = {};
    rows.forEach(function (r) { var k = r.size || ''; (bySize[k] = bySize[k] || []).push(r); });
    var sizes = Object.keys(bySize), multi = sizes.length > 1;
    var td = 'padding:2px 5px;border-bottom:1px solid #eee';
    var dept = '', onl = '', top = null;
    sizes.forEach(function (sz) {
      var list = bySize[sz];
      var head = multi ? '<div style="font-weight:bold;margin:6px 0 2px">사이즈 ' + __rtEsc(sz || '-') + '</div>' : '';
      // 백화점
      var ok = [], no = [];
      list.forEach(function (r) {
        if (r.storeCode === me || !(r.real > 0)) return;
        var d = __rtStore(r); if (!d) return;
        var x = { r: r, d: d };
        if (d.top3 && r.real < 3) no.push(x); else ok.push(x);
      });
      ok.sort(function (a, b) { return b.r.real - a.r.real || b.d.lv - a.d.lv; });
      if (!top) top = ok.slice(0, 2).map(function (x, i) { return (i + 1) + '순위 <b>' + __rtEsc(x.d.nm) + '(' + __rtEsc(x.r.storeCode) + ') ' + x.r.real + '개</b>'; });
      var h = '';
      ok.forEach(function (x, i) {
        var tag = x.r.real >= 3 ? '<span style="color:#1a7f37">3개 이상</span>' : '';
        if (x.d.top3) tag = '<span style="color:#b36b00">Top3 · 2개는 남기기</span>';
        h += '<tr' + (i === 0 ? ' style="background:#e9f7ec;font-weight:bold"' : '') + '><td style="' + td + ';width:18px">' + (i + 1) + '</td><td style="' + td + ';text-align:left">' + __rtEsc(x.r.store) + ' <b>' + __rtEsc(x.r.storeCode) + '</b></td><td style="' + td + ';white-space:nowrap">' + x.r.real + '개</td><td style="' + td + ';text-align:left;font-size:11px">' + tag + '</td><td style="' + td + ';text-align:right;width:52px"><button class="ml" data-rtm="' + __rtEsc(x.r.storeCode) + '" data-rtn="' + __rtEsc(x.r.store) + '" data-rts="' + __rtEsc(x.r.size) + '">✉ 메일</button></td></tr>';
      });
      no.forEach(function (x) {
        h += '<tr style="color:#aaa"><td style="' + td + '">–</td><td style="' + td + ';text-align:left">' + __rtEsc(x.r.store) + ' <b>' + __rtEsc(x.r.storeCode) + '</b></td><td style="' + td + ';white-space:nowrap">' + x.r.real + '개</td><td style="' + td + ';text-align:left;font-size:11px;white-space:nowrap">Top3 2개 유지</td><td style="' + td + ';text-align:right;width:52px"><button class="ml" data-rtx="1" title="Top3라 원래 요청 X · 고객이 새상품을 원할 때만" data-rtm="' + __rtEsc(x.r.storeCode) + '" data-rtn="' + __rtEsc(x.r.store) + '" data-rts="' + __rtEsc(x.r.size) + '">✉ 예외</button></td></tr>';
      });
      dept += head + (h ? '<table style="width:100%;border-collapse:collapse;margin:0">' + h + '</table>' : '<div style="color:#888">요청할 수 있는 백화점 매장이 없어요.</div>');
      // 온라인
      var on = list.filter(function (r) { return RT_ONL.indexOf(r.storeCode) >= 0 && r.real > 0; });
      on.sort(function (a, b) { return b.real - a.real || RT_ONL.indexOf(a.storeCode) - RT_ONL.indexOf(b.storeCode); });
      var g = '';
      on.forEach(function (r, i) {
        g += '<tr' + (i === 0 ? ' style="background:#e8f0fb;font-weight:bold"' : '') + '><td style="' + td + ';width:18px">' + (i + 1) + '</td><td style="' + td + ';text-align:left">' + __rtEsc(r.store) + ' <b>' + __rtEsc(r.storeCode) + '</b>' + (r.storeCode === me ? ' <span style="color:#6b3d8f">(우리)</span>' : '') + '</td><td style="' + td + ';white-space:nowrap">' + r.real + '개</td><td style="' + td + ';font-size:11px;color:#888">M.COM ' + (RT_ONL.indexOf(r.storeCode) + 1) + '위</td></tr>';
      });
      onl += head + (g ? '<table style="width:100%;border-collapse:collapse;margin:0">' + g + '</table>' : '<div style="color:#888">재고 있는 온라인 대상 매장이 없어요.</div>');
    });
    var sm = 'color:#666;font-size:11px;line-height:1.55;margin:4px 0 2px';
    var line = top && top.length ? top.join(' · ') : '<span style="color:#888">요청할 매장 없음</span>';
    if (multi) line = '사이즈별로 보기';
    return '<details style="margin:6px 0;border:1px solid #d9cce6;border-radius:6px;padding:3px 8px;font-size:12px;background:#fbf9fd">' +
      '<summary style="cursor:pointer;padding:2px 0;color:#444"><b style="color:#6b3d8f">RT</b> ' + line + '</summary>' + (dept.indexOf('data-rtm') < 0 ? '' : '<div class="how"><span>출고 방법</span><button data-how="행낭" class="on">행낭</button><button data-how="택배">택배</button></div>') + dept +
      '<details style="' + sm + '"><summary style="cursor:pointer">백화점 규칙</summary>' +
      '· 재고 많은 매장부터 (3개 이상 있으면 그 매장)<br>· 재고 같으면 하위 매장부터: 대전 → 부산 → 수원 → 월드타워 → 하남 → 판교·본점<br>' +
      '· 현대판교·롯데본점(Top3)은 SKU당 2pcs 유지<br>· 메일 제목 맨 앞에 <b>[매장RT]</b><br>· 고객 상태 비교로는 요청 불가 · 홀딩 중이어도 다른 매장 판매면 이동<br>' +
      '· 불량은 수선 먼저, 수선 불가는 MD 레포트 · 사소한 스크래치·DP 상품은 상태 공유 후 합의<br>· MD 지시가 있으면 MD 지시 우선</details>' +
      '<details style="margin:4px 0 2px"><summary style="cursor:pointer;color:#2e5e8f;font-weight:bold">💻 온라인 요청 순서</summary>' + onl +
      '<div style="' + sm + '">· 재고 많은 매장부터 · 같으면 M.COM 순(월드타워 → 부산 → 대전 → 수원 → 하남 → 본점 → 판교)<br>· Retail 공유메일 기준 <b>행사 진행 매장은 빼고</b> 다음 순서로<br>· 재고 이동·전산 처리는 <b>오후 3시까지</b> · 오배송은 최종 출고 매장이 고객 연락·전산 처리</div></details></details>';
  }


const t=window.top,e=location.origin+"/mulberry",n="ybp-style-panel",o="551",r={q:"",html:'<div class="msg">품번을 입력하세요. (일부만 쳐도 돼요 · 한글 제품명도 돼요, 예: 미니 록산느)<br>메모장에 적은 이름·연락처·품번을 통째로 붙여넣으면 비구매 복사까지 채워요.<br>RT 요청 메일을 통째로 붙여넣으면 매장·행낭/택배까지 읽어요.<br>온라인 직출고 메일을 통째로 붙여넣으면 우리 매장 건 답장을 만들어요.</div>',list:[],win:null},a=e=>{let n=null;return function o(r){try{!n&&r!==t&&e(r)&&(n=r);for(let t=0;t<r.frames.length;t++)o(r.frames[t])}catch(t){}}(t),n},i=()=>a(t=>/^mainframe$/i.test(t.name))||a(t=>/ZZ_Main_Frame\.asp|Main\.asp/i.test(t.location.pathname))||null,s=()=>{let e=window,n=0;return function t(o){try{const r=o.document.body;r&&"BODY"===r.tagName&&o.innerWidth*o.innerHeight>n&&(n=o.innerWidth*o.innerHeight,e=o);for(let e=0;e<o.frames.length;e++)t(o.frames[e])}catch(t){}}(t),e},c=t=>new Promise(e=>setTimeout(e,t)),d=async t=>new TextDecoder("euc-kr").decode(await t.arrayBuffer()),l=t=>(Number(String(t).replace(/[^\d]/g,""))||0).toLocaleString("ko-KR"),p=t=>String(t??"").replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[t])),m=()=>{const t=new Date;return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`},u=t=>"https://www.google.com/search?tbm=isch&q="+encodeURIComponent(t),f=t=>(r.win=window.open(t,"ybp_img","width=900,height=750,left=80,top=60"),r.win),h=t=>{if(r.win&&!r.win.closed)try{return void(r.win.location.href=t)}catch(t){}f(t)};async function g(t){const n=()=>i()||s(),o=()=>{const t=n();try{return t&&/04_Stock\/ZZ_Main_Frame/.test(t.location.pathname)&&"complete"===t.document.readyState&&t.document.forms.fm&&t.document.forms.fm.txt_styleno&&"function"==typeof t.sbSelect}catch(t){return!1}};if(!o()||!/menu=01/.test(n().location.search)){const t=a(t=>/^leftframe$/i.test(t.name))||a(t=>/Left_Menu_Frame\.asp/i.test(t.location.pathname));try{t&&!/pick=04/.test(t.location.search)&&(t.location.href=`${e}/ZZ_FRAME/Left_Menu_Frame.asp?pick=04&menu=01`)}catch(t){}await c(400);const r=n()&&n().document;n().location.href=`${e}/04_Stock/ZZ_Main_Frame.asp?menu=01`;for(let t=0;t<50&&(await c(200),!o()||n().document===r);t++);}if(!o())return!1;const r=n(),d=r.document.forms.fm;return d.txt_styleno.value=t.code,d.txt_stylename.value=t.name,d.txt_fprice.value=l(t.fprice),d.txt_nprice.value=l(t.nprice),d.txt_sizest.value=t.sizest||"",d.txt_color.value="",d.txt_size.value="",r.sbSelect(),!0}const __mBack=()=>{try{const R=(i()||s()).document.getElementById(n).querySelector(".rt"),W=R&&__mPaint(R,r.mail);W&&__mStat(W,r.mail)}catch(t){}};async function __sib(code){ // 다른 컬러·같은 모델(siblings.js) + 재고. 우리 매장 재고 상세창과 같은 방식
  const put=h=>{if(r.q!==code)return;r.html=r.html.replace(/<!--C-->[\s\S]*?<!--\/C-->/,()=>"<!--C-->"+h+"<!--/C-->");const w=(i()||s()).document.getElementById(n)?.querySelector(".sib");w&&(w.innerHTML="<!--C-->"+h+"<!--/C-->")};
  try{
    if(!window.sewonSiblings)(0,eval)(await(await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/siblings.js?t='+Date.now(),{cache:'no-store'})).text());
    const L=await window.sewonSiblings(code);if(r.q!==code)return;
    if(!L.length)return put('<div class="msg">다른 컬러·같은 모델은 없어요.</div>');
    put('<div class="msg">다른 컬러 '+L.length+'개 재고 확인 중…</div>');let k=0;
    await Promise.all([0,1,2,3].map(async()=>{while(k<L.length&&r.q===code){const v=L[k++];try{
      const b=new URLSearchParams({h_act_yn:"Y",h_colornm:"",txt_sizest:"",txt_styleno:v.code,txt_color:"",txt_size:"",Rdo_Gu:"A",txt_stylename:"",txt_fprice:"",txt_nprice:"",txt_sdate:m()});
      const t=(new DOMParser).parseFromString(await d(await fetch(`${e}/04_Stock/P04011FR.asp`,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:b.toString()})),"text/html");
      const R=[...t.querySelectorAll("tr")].map(t=>[...t.cells].map(t=>t.textContent.trim())).filter(t=>t.length>=10&&/^\d+$/.test(t[0])),c=(R.find(t=>t[1])||[])[1]||"";
      v.cn=(c.split(":")[1]||c).trim();v.my=R.filter(t=>t[3]===o).reduce((a,t)=>a+(+t[9]||0),0);v.all=R.reduce((a,t)=>a+(+t[9]||0),0)}catch(x){v.bad=1}}}));
    if(r.q!==code)return;L.sort((a,b)=>(a.rel!=="same")-(b.rel!=="same")||(b.all||0)-(a.all||0));r.sib=L;
    const T=(v,x)=>`<div data-sib="${x}" title="${p(v.code+(v.name?" "+v.name:"")+" · "+l(v.np)+"원"+(v.closed==="Y"?" · 판매마감":""))}"><img loading="lazy" src="https://images.mulberry.com/i/mulberrygroup/G_${p(v.code.replace("/","_"))}.webp?w=100" onerror="this.style.visibility='hidden'"><div><b>${v.rel!=="same"?'<i>다른 가죽</i> ':""}${p(v.cn||"-")}</b><span style="color:#6b3d8f">${p(v.code)}</span><span>${v.bad?"재고 확인 못 함":`우리 <b style="color:#1a7f37">${v.my}</b> · 전체 <b>${v.all}</b>`}</span></div></div>`;
    const H=L.map(T),on=H.filter((h,x)=>L[x].all>0||L[x].bad),off=H.filter((h,x)=>!(L[x].all>0||L[x].bad));
    put('<b style="color:#6b3d8f">다른 컬러·같은 모델</b> <span style="color:#888;font-size:12px">재고 있는 것 '+on.length+'개 · 누르면 바뀌어요</span>'+(on.length?'<div class="cg">'+on.join("")+'</div>':"")+(off.length?'<details><summary>재고 없는 컬러 '+off.length+'개</summary><div class="cg">'+off.join("")+'</div></details>':""));
  }catch(x){put("")}
}
// 품번 목록의 '컬러' 칸: 품번 끝 네 자리가 컬러 번호라 번호마다 한 번만 조회하고 브라우저에 기억해 둠(sewonColorNm)
async function __cns(q){
  const K="sewonColorNm",box=()=>r.q===q?(i()||s()).document.getElementById(n)?.querySelector(".out"):null,key=c=>c.split("/")[1]?.slice(-4)||c;
  let M={};try{M=JSON.parse(localStorage.getItem(K))||{}}catch(x){}
  const paint=end=>{const w=box();if(!w)return;w.querySelectorAll("[data-cn]").forEach(c=>{const v=M[key(c.dataset.cn)];if(v||end){c.textContent=v||"-";c.style.color=v?"":"#aaa"}});r.html=w.innerHTML},w=box();
  if(!w)return;paint();
  const G={};w.querySelectorAll("[data-cn]").forEach(c=>{const z=key(c.dataset.cn);M[z]||(G[z]=G[z]||[]).push(c.dataset.cn)});
  const L=Object.keys(G);let k=0;
  await Promise.all([0,1,2,3].map(async()=>{while(k<L.length&&box()){const z=L[k++];for(const code of G[z].slice(0,3)){try{
    const b=new URLSearchParams({h_act_yn:"Y",h_colornm:"",txt_sizest:"",txt_styleno:code,txt_color:"",txt_size:"",Rdo_Gu:"A",txt_stylename:"",txt_fprice:"",txt_nprice:"",txt_sdate:m()});
    const D=(new DOMParser).parseFromString(await d(await fetch(`${e}/04_Stock/P04011FR.asp`,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:b.toString()})),"text/html");
    const c=([...D.querySelectorAll("tr")].map(t=>[...t.cells].map(t=>t.textContent.trim())).find(t=>t.length>=10&&/^\d+$/.test(t[0])&&t[1])||[])[1]||"",v=(c.split(":")[1]||"").trim();
    if(v){M[z]=v;paint();break}}catch(x){}}}}));
  paint(1);try{localStorage.setItem(K,JSON.stringify(M))}catch(x){}
}
// 품번 목록의 '매장 재고' 칸: 우리 매장 실재고를 한 번에 받아 채움(2분 동안 다시 씀). 재고 화면을 한 번도 안 열어 빈 결과가 오면 숨은 창으로 준비한 뒤 다시 조회(rank.js와 같음)
async function __stk(q){
  const box=()=>(i()||s()).document.getElementById(n)?.querySelector(".out"),
  one=async()=>{const o={};let k=0;(new DOMParser).parseFromString(await d(await fetch(`${e}/04_Stock/P04091FR.asp`,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({h_act_yn:"Y",txt_sizest:"",size_wi:"",txt_G1:"",txt_G2:"",txt_G3:"",txt_G4:"",txt_G5:"",txt_sdate:m(),txt_sstyleno:"",txt_sstylename:"",sel_zone:"",chk_jaego:"Y",txt_PG:""}).toString()})),"text/html").querySelectorAll('tr[onclick*="Pop_StyleDetail"]').forEach(t=>{const c=[...t.children].map(t=>t.textContent.trim()),z=c[0].toUpperCase();o[z]=(o[z]||0)+(+String(c[7]).replace(/[^\d-]/g,"")||0);k++});return k?o:null};
  let S=t.__sewonMy&&Date.now()-t.__sewonMy.at<12e4?t.__sewonMy.o:null;
  try{if(!S){S=await one();if(!S){const D=(i()||s()).document;if(!D.querySelector("iframe[data-sewon-prime]"))for(const u of["/mulberry/ZZ_FRAME/Frame.asp","/mulberry/04_Stock/ZZ_Main_Frame.asp?menu=02"])await new Promise(ok=>{const f=D.createElement("iframe"),go=()=>setTimeout(ok,1500);f.style.cssText="position:fixed;left:-10000px;top:0;width:1000px;height:700px;border:0";f.setAttribute("data-sewon-prime","1");f.src=u;f.onload=go;setTimeout(go,12e3);D.body.appendChild(f)});S=await one()}S&&(t.__sewonMy={at:Date.now(),o:S})}}catch(x){}
  const w=box();if(r.q!==q||!w)return;w.querySelectorAll("[data-st]").forEach(c=>{const v=S?S[c.dataset.st]||0:null;c.textContent=v===null?"-":v+"개";c.style.color=v>0?"#1a7f37":"#aaa";c.style.fontWeight=v>0?"bold":""});
  if(S){const T=[...w.querySelectorAll("tr.pick")],g=x=>S[x.querySelector("[data-st]").dataset.st]||0,h=T[0]&&T[0].parentNode;T.map((x,k)=>[x,Math.max(0,g(x)),k]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).forEach(x=>h.appendChild(x[0]))} // 우리 매장에 있는 것 먼저(많은 순), 나머지는 원래 순서
  r.html=w.innerHTML;
}
// 검색칸에 '다이어리': 이름이 제각각이라 품번 앞글자(NQ 커버 · NL 노트 · NZ 속지)로 찾아 전 매장에 남은 것만 보여 줌
async function __diary(){
  const Q="다이어리",G=[["NQ","다이어리 (속지 교체형)"],["NL","노트 · 저널"],["NZ","속지 · 부속품"]],M={};x('<div class="msg">다이어리 재고 확인 중…</div>');
  try{
    for(const g of G)[...(await d(await fetch(`${e}/00_Common/Popup/Pop_Style_Reg.asp?`+new URLSearchParams({txt_styleno:g[0],sdate:""})))).matchAll(/SetValue\(([^)]*)\)/g)].map(t=>[...t[1].matchAll(/'([^']*)'/g)].map(t=>t[1].trim())).filter(t=>t.length>=7).forEach(t=>{const c=t[1].toUpperCase();/^N[QLZ]\d{4}\//.test(c)&&(M[c]={code:c,name:c,closed:t[0],fp:t[5],np:t[6]})});
    Object.keys(__off&&__off.byCode||{}).forEach(c=>{/^N[QLZ]\d{4}\//.test(c)&&!M[c]&&(M[c]={code:c,name:c,fp:"",np:""})});
    const L=Object.values(M);let k=0,BC=__off&&__off.byCode||{},nm=c=>__nm({code:c}).replace(/^ · /,"")||(BC[Object.keys(BC).find(k=>k.split("/")[0]===c.split("/")[0])]||"").replace(/^20\d\d\s*/,"");
    if(!L.length)throw 0;
    await Promise.all([0,1,2,3,4].map(async()=>{while(k<L.length&&r.q===Q){const v=L[k++];try{
      const b=new URLSearchParams({h_act_yn:"Y",h_colornm:"",txt_sizest:"",txt_styleno:v.code,txt_color:"",txt_size:"",Rdo_Gu:"A",txt_stylename:"",txt_fprice:"",txt_nprice:"",txt_sdate:m()});
      const R=[...(new DOMParser).parseFromString(await d(await fetch(`${e}/04_Stock/P04011FR.asp`,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:b.toString()})),"text/html").querySelectorAll("tr")].map(t=>[...t.cells].map(t=>t.textContent.trim())).filter(t=>t.length>=10&&/^\d+$/.test(t[0])),c=(R.find(t=>t[1])||[])[1]||"";
      v.cn=(c.split(":")[1]||c).trim();v.my=0;v.all=0;const S={};R.forEach(t=>{const q=+t[9]||0;if(q>0){v.all+=q;t[3]===o?v.my+=q:(S[t[3]]=S[t[3]]||{n:__mAb(t[3],t[4]),q:0}).q+=q}});v.at=Object.keys(S).map(a=>S[a].n+" "+S[a].q).join(" · ")}catch(z){v.bad=1}}}));
    if(r.q!==Q)return;L.sort((a,b)=>b.my-a.my||b.all-a.all||(a.code<b.code?1:-1));r.sib=L;
    const T=(v,i)=>`<div data-sib="${i}" title="누르면 매장별 재고"><img loading="lazy" src="https://images.mulberry.com/i/mulberrygroup/G_${p(v.code.replace("/","_"))}.webp?w=160" style="width:60px;height:75px" onerror="this.style.visibility='hidden'"><div><b>${p(nm(v.code)||v.cn||"-")}</b><span style="color:#6b3d8f">${p(v.code)}</span><span>${p(v.cn||"")}${v.np?" · "+l(v.np)+"원":""}</span><span style="white-space:normal">우리 <b style="color:#1a7f37">${v.my}</b>${v.at?" · "+p(v.at):""}</span></div></div>`;
    const bad=L.filter(v=>v.bad).length;
    x('<div class="msg">전 매장에 남은 것만 보여요 · 누르면 매장별 재고</div>'+(bad?`<div class="msg" style="color:#c62828">재고를 확인하지 못한 품번이 ${bad}개 있어요. 다시 눌러 주세요.</div>`:"")+G.map(g=>{const H=L.map((v,i)=>v.code.startsWith(g[0])&&v.all>0?T(v,i):"").filter(Boolean),z=L.filter(v=>v.code.startsWith(g[0])&&!v.bad&&!v.all).length;return`<div class="sib" style="margin-bottom:10px"><b style="color:#6b3d8f">${g[1]}</b> <span style="color:#888;font-size:12px">${H.length?"재고 있는 것 "+H.length+"개":"전 매장 재고 없음"}${z?" · 없는 것 "+z+"개":""}</span>${H.length?'<div class="cg">'+H.join("")+"</div>":""}</div>`}).join(""));
  }catch(z){r.q===Q&&x('<div class="msg">다이어리를 불러오지 못했어요. 로그인 상태를 확인해 주세요.</div>')}
}
// 우리 매장에 처음 들어온 날: 수불(P04021FR)의 가장 빠른 날. newin.js와 같은 기록(sewon_first_in)을 같이 써서 한 번 찾은 품번은 바로 나옴
async function __first(code){
  const C=String(code).trim().toUpperCase(),K="sewon_first_in",get=()=>{try{return JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(x){return{}}};let v=get()[C],h="";
  if(!v)try{
    const q=await fetch(`${e}/04_Stock/P04021FR.asp`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({h_act_yn:"Y",h_colornm:"",txt_sizest:"",txt_styleno:C,txt_color:"",txt_size:"",txt_sdate:"2010-01-01",txt_edate:m(),txt_stylename:"",txt_fprice:"",txt_nprice:"",sel_zone:"",Rdo_Gu:"A"}).toString()});if(!q.ok)throw 0;
    v=[...(new DOMParser).parseFromString(await d(q),"text/html").querySelectorAll("tr")].filter(t=>!t.querySelector("tr")&&t.cells.length>=20).map(t=>t.cells[0].textContent.trim().slice(0,10)).filter(t=>/^\d{4}-\d\d-\d\d$/.test(t)).sort()[0];
    if(v){const F=get();F[C]=v;try{localStorage.setItem(K,JSON.stringify(F))}catch(x){}}else h="들어온 기록 없음";
  }catch(x){h="확인하지 못했어요"}
  __firstAll(code,v||"");
  if(v)h=__ago(v);
  __fput(code,"F","fin",h);
}
// 날짜(요일) · 며칠 전
function __ago(v){const D=v.split("-").map(Number),t=new Date(D[0],D[1]-1,D[2]),N=Math.round((new Date((new Date).toDateString())-t)/864e5);return`<b>${v}(${"일월화수목금토"[t.getDay()]})</b>`+(N>0?` · ${N.toLocaleString("ko-KR")}일 전`:"")}
function __fput(code,k,cls,h){if(r.q!==code)return;const R=new RegExp("<!--"+k+"-->[\\s\\S]*?<!--/"+k+"-->"),H="<!--"+k+"-->"+h+"<!--/"+k+"-->";r.html=r.html.replace(R,()=>H);const w=(i()||s()).document.getElementById(n)?.querySelector("."+cls);w&&(w.innerHTML=H)}
// 전체 매장 첫 입고: 타매장 재고현황(P04011FR)의 기준일을 바꿔 가며 어느 매장이든 실재고가 처음 생긴 날을 찾음(조회만, 10~40번). 온라인(0…)·창고(C…)·샘플(M…)은 뺌. 찾은 날은 이 PC에 저장
async function __firstAll(code,own){
  const C=String(code).trim().toUpperCase(),K="sewon_first_all",get=()=>{try{return JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(x){return{}}},D=864e5,iso=t=>new Date(t).toISOString().slice(0,10),T=Date.parse;let v=get()[C],h="";
  const at=async day=>{
    if(r.q!==code)throw"stop";
    const q=await fetch(`${e}/04_Stock/P04011FR.asp`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({h_act_yn:"Y",h_colornm:"",txt_sizest:"",txt_styleno:C,txt_color:"",txt_size:"",Rdo_Gu:"A",txt_stylename:"",txt_fprice:"",txt_nprice:"",txt_sdate:day}).toString()});if(!q.ok)throw 0;
    const A=[...(new DOMParser).parseFromString(await d(q),"text/html").querySelectorAll("tr")].map(t=>[...t.cells].map(t=>t.textContent.trim())).filter(t=>t.length>=10&&/^\d+$/.test(t[0]));if(!A.length)throw 0;
    return[...new Map(A.filter(t=>+t[9]>0&&!/^[0CM]/.test(t[3])).map(t=>[t[3],t[4].replace(/\s+/g," ")]))]
  };
  if(!v)try{
    let lo="2010-01-01",hi=own,S=null;
    if(!hi){ // 우리 매장에 들어온 적이 없으면 반년 간격으로 먼저 훑음
      const Y=[];for(let k=T("2010-07-01");k<T(m());k+=182*D)Y.push(iso(k));Y.push(m());
      for(let k=0;k<Y.length&&!hi;k+=6){const g=await Promise.all(Y.slice(k,k+6).map(at)),j=g.findIndex(x=>x.length);if(j>=0){hi=Y[k+j];S=g[j];if(k+j)lo=Y[k+j-1]}}
    }
    if(hi){
      while(T(hi)-T(lo)>D){const q=iso(T(lo)+Math.floor((T(hi)-T(lo))/D/2)*D),g=await at(q);if(g.length){hi=q;S=g}else lo=q}
      S=S||await at(hi);v=[hi,S.map(t=>t[1])];
      const F=get();F[C]=v;try{localStorage.setItem(K,JSON.stringify(F))}catch(x){}
    }else h="들어온 기록 없음";
  }catch(x){if(x==="stop")return;h="확인하지 못했어요"}
  if(v){const L=v[1]||[];h=__ago(v[0])+(L.length?` · <span title="${p(L.join(", "))}">${p(L[0])}${L.length>1?` 외 ${L.length-1}곳`:""}</span>`:"")}
  __fput(code,"G","fia",h);
}
async function __new(code){try{if(!window.sewonNewIn)(0,eval)(await(await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/newin.js?t='+Date.now(),{cache:'no-store'})).text());const v=(await window.sewonNewIn())[String(code).toUpperCase()];if(!v||r.q!==code)return;const h="<!--N-->"+window.sewonNewTag(v)+"<!--/N-->",R=/<!--N-->[\s\S]*?<!--\/N-->/;r.html=r.html.replace(R,h);const w=(i()||s()).document.getElementById(n)?.querySelector(".info .nm");w&&(w.innerHTML=w.innerHTML.replace(R,h))}catch(t){}}async function J(code){(async()=>{try{if (!window.sewonPhoto) (0, eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/photo-keep.js?t=' + Date.now(), { cache: 'no-store' })).text());const o=t.getElementById(n);o&&!o.__ph&&(o.__ph=1,window.sewonPhoto.watch(o));window.sewonPhoto.keep([code])}catch(e){}})();const id="G_"+code.replace("/","_");let L=[];try{const q=await fetch(`https://images.mulberry.com/s/mulberrygroup/${id}_IS.json`);q.ok&&(L=(await q.json()).items.filter(t=>"img"===t.type).map(t=>t.src))}catch(t){}if(r.q!==code)return;const h=L.length?`<img class="big" src="${L[0]}.webp?w=600">`+(L.length>1?`<div class="th">${L.map((t,e)=>`<img data-big="${t}.webp?w=600" src="${t}.webp?w=100"${e?"":' class="on"'}>`).join("")}</div>`:""):'<div class="msg">공식몰 이미지가 없어요.</div><div data-sewon-photo="'+code+'"></div>';r.html=r.html.replace(/<!--P-->[\s\S]*?<!--\/P-->/,"<!--P-->"+h+"<!--/P-->");const w=(i()||s()).document.getElementById(n)?.querySelector(".pimg");w&&(w.innerHTML="<!--P-->"+h+"<!--/P-->")}function b(){const t=(i()||s()).document;t.getElementById(n)?.remove();const o=t.createElement("div");o.id=n,o.innerHTML=`\n    <style>\n      #${n}{position:fixed;top:16px;right:10px;width:640px;max-width:calc(100vw - 20px);box-sizing:border-box;max-height:calc(100vh - 28px);overflow:auto;z-index:2147483647;background:#fff;\n        border:2px solid #6b3d8f;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.25);font:13px 'Malgun Gothic',sans-serif;color:#222}\n      #${n} .hd{background:#6b3d8f;color:#fff;padding:8px 10px;cursor:move;display:flex;justify-content:space-between;align-items:center}\n      #${n} .hd b{font-size:14px} #${n} .x{cursor:pointer;font-size:16px}\n      #${n} .bd{padding:10px}\n      #${n} input{display:block;width:100%;box-sizing:border-box;padding:7px;font-size:14px;border:1px solid #aaa;border-radius:5px;text-transform:uppercase}\n      #${n} .info{margin:10px 0;line-height:1.7} #${n} .info .nm{font-size:15px;font-weight:bold} #${n} [data-cp]{position:relative;cursor:pointer;border-radius:4px} #${n} [data-cp]:hover{background:#f5effa} #${n} [data-cp].cpd{background:#e3f4e7} #${n} .cpd::after{content:"복사됨 ✓";position:absolute;left:0;top:100%;z-index:5;padding:1px 7px;border-radius:5px;background:#1a7f37;color:#fff;font:12px/1.6 'Malgun Gothic',sans-serif;white-space:nowrap}\n      #${n} .btns{display:flex;gap:6px;margin:8px 0} #${n} .btns button{flex:1;padding:6px;border:1px solid #6b3d8f;background:#f5effa;border-radius:5px;cursor:pointer;font-size:12px}\n      #${n} table{width:100%;border-collapse:collapse;font-size:12px} #${n} th,#${n} td{border:1px solid #ddd;padding:4px;text-align:center}\n      #${n} th{background:#efe8f5} #${n} tr.has td{background:#fffbe0;font-weight:bold} #${n} tr.me td{background:#dff3e4;font-weight:bold}\n      #${n} tr.pick{cursor:pointer} #${n} tr.pick:hover td{background:#efe8f5}\n      #${n} .msg{color:#888;padding:6px 0} #${n} .rec:not(:empty){display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:6px 0 2px} #${n} .rec span{color:#888;font-size:12px} #${n} .rec button{box-sizing:border-box;height:26px;min-width:108px;padding:0 6px;border:1px solid #d8cfe2;border-radius:13px;background:#f5effa;color:#6b3d8f;font:12px 'Malgun Gothic',sans-serif;white-space:nowrap;cursor:pointer}\n      #${n} .cols{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap} #${n} .cols .pr{flex:0 0 210px} #${n} .cols .rt{flex:1 1 300px;min-width:0} #${n} .cols .rt>table td,#${n} .cols .rt>table th{padding:2px 4px}\n      #${n} .ml{box-sizing:border-box;width:52px;height:22px;padding:0;border:1px solid #6b3d8f;border-radius:6px;background:#f5effa;color:#6b3d8f;font:bold 11px 'Malgun Gothic',sans-serif;white-space:nowrap;cursor:pointer}\n      #${n} .how{display:flex;align-items:center;gap:4px;margin:4px 0 6px;color:#444} #${n} .how span{margin-right:4px} #${n} .how button{box-sizing:border-box;width:58px;height:26px;padding:0;border:1px solid #6b3d8f;border-radius:13px;background:#fff;color:#6b3d8f;font:bold 12px 'Malgun Gothic',sans-serif;cursor:pointer} #${n} .how button.on{background:#6b3d8f;color:#fff}\n      #${n} .rtm:not(:empty){margin:0 0 6px;padding:8px;border:1px solid #d8cfe2;border-radius:6px;background:#f5effa;font-size:12px} #${n} .rtm label{display:flex;align-items:center;gap:6px;margin-top:6px;white-space:nowrap} #${n} .rtm label input{flex:1;min-width:0;height:28px;margin:0;padding:0 6px;font-size:12px} #${n} .rtm .r{display:flex;gap:6px;margin-top:6px} #${n} .rtm .r button{flex:1 1 0;height:28px;border:1px solid #6b3d8f;border-radius:6px;background:#fff;color:#6b3d8f;font:bold 12px 'Malgun Gothic',sans-serif;white-space:nowrap;cursor:pointer} #${n} .rtm .r button{overflow:hidden;text-overflow:ellipsis;padding:0 4px} #${n} .rtm .r button:disabled{border-color:#ccc!important;background:#eee!important;color:#888!important;cursor:default} #${n} .rtm .r [data-m=next],#${n} .rtm .r [data-m=ok]{background:#6b3d8f;color:#fff}\n      #${n} .rq{margin:0 0 6px;border:1px solid #d9cce6;border-radius:6px;padding:3px 8px;font-size:12px;background:#fbf9fd} #${n} .rq summary{cursor:pointer;padding:2px 0;color:#444} #${n} .rq summary b{color:#6b3d8f} #${n} .rq .qr,#${n} .rq .qb{display:flex;flex-wrap:wrap;gap:4px;margin:5px 0;align-items:center} #${n} .rq button{box-sizing:border-box;height:26px;margin:0;padding:0 9px;border:1px solid #6b3d8f;border-radius:13px;background:#fff;color:#6b3d8f;font:bold 11px 'Malgun Gothic',sans-serif;white-space:nowrap;cursor:pointer} #${n} .rq button.on{background:#6b3d8f;color:#fff} #${n} .rq{position:relative} #${n} .rq .qp{position:absolute;left:0;right:0;top:100%;z-index:5;max-height:250px;overflow:auto;padding:4px 10px 10px;border:2px solid #6b3d8f;border-radius:8px;background:#fff;box-shadow:0 6px 20px rgba(0,0,0,.25)} #${n} .rq .qg{margin:7px 0 4px;color:#6b3d8f;font-weight:bold} #${n} .rq .qc{display:grid;grid-template-columns:repeat(3,1fr);gap:4px} #${n} .rq .qc button{width:100%;padding:0 4px;overflow:hidden;text-overflow:ellipsis} #${n} .rq .qr span{color:#666;margin-right:2px} #${n} .rq .qh{color:#777;font-size:11px;margin:2px 0} #${n} .rq select{box-sizing:border-box;height:26px;margin:0;padding:0 4px;border:1px solid #6b3d8f;border-radius:13px;background:#fff;color:#6b3d8f;font:bold 11px 'Malgun Gothic',sans-serif;cursor:pointer} #${n} .rq select.on{background:#6b3d8f;color:#fff} #${n} .rq select option{background:#fff;color:#222} #${n} .rb{margin:10px 0 0;border:1px solid #d9cce6;border-radius:6px;padding:3px 8px;font-size:12px;background:#fbf9fd} #${n} .rb summary{cursor:pointer;padding:2px 0;color:#777} #${n} .rb summary b{color:#6b3d8f} #${n} .rb .br{display:flex;gap:4px;align-items:center;margin:6px 0} #${n} .rb .br span{flex:1;min-width:0;padding-left:4px;color:#444} #${n} .rb button{box-sizing:border-box;height:26px;width:76px;margin:0;padding:0;border:1px solid #6b3d8f;border-radius:13px;background:#fff;color:#6b3d8f;font:bold 11px 'Malgun Gothic',sans-serif;white-space:nowrap;cursor:pointer} #${n} .rb button.on{background:#6b3d8f;color:#fff} #${n} .rb .bl{max-height:260px;overflow:auto;margin-bottom:6px} #${n} .rb table{width:100%;margin:0;border-collapse:collapse;background:#fff} #${n} .rb td,#${n} .rb th{white-space:nowrap;padding:4px 6px;text-align:left} #${n} .rb th{position:sticky;top:0} #${n} .rb [data-p]{cursor:pointer} #${n} .rb [data-p]:hover td,#${n} .rb .op td{background:#f5effa} #${n} .rb .bd td{background:#fbf9fd;color:#444;line-height:1.7;white-space:normal} #${n} .rb .bd b{color:#6b3d8f} #${n} .nb{margin:0 0 6px;border:1px solid #d9cce6;border-radius:6px;padding:3px 8px;font-size:12px;background:#fbf9fd} #${n} .nb summary{cursor:pointer;padding:2px 0;color:#444} #${n} .nb summary b{color:#6b3d8f} #${n} .nb .nr{display:flex;gap:4px;margin:5px 0;align-items:center} #${n} .nb .nr i{width:1px;height:16px;background:#d8cfe2} #${n} .nb input{flex:1 1 0;min-width:0;height:28px;margin:0;padding:0 6px;font-size:12px;text-transform:none} #${n} .nb button{box-sizing:border-box;flex:1 1 0;min-width:0;height:26px;margin:0;padding:0 4px;border:1px solid #6b3d8f;border-radius:13px;background:#fff;color:#6b3d8f;font:bold 11px 'Malgun Gothic',sans-serif;white-space:nowrap;cursor:pointer} #${n} .nb button.on{background:#6b3d8f;color:#fff} #${n} .nb .nh{color:#777;font-size:11px;margin:2px 0} #${n} .bcd{float:right;width:calc(var(--s) + 6px);margin:0 0 4px 10px;padding:4px 2px 2px;box-sizing:border-box;background:#fff;border:1px solid #d8cfe2;border-radius:6px;text-align:center;cursor:pointer;line-height:1.3} #${n} .bcd svg{display:block;width:var(--s);height:24px;margin:0 auto} #${n} .bcd i{font-style:normal;font-size:10px;color:#6b3d8f;margin-left:5px} #${n} .bcd.big i{display:none} #${n} .bcd span{font-size:10px;color:#444;white-space:nowrap} #${n} .bcd select{font-size:11px;height:22px;margin-left:6px} #${n} .bcd.big{float:none;width:100%;margin:0 0 8px;padding:14px 4px 8px} #${n} .bcd.big svg{width:var(--b);height:150px} #${n} .bcd.big span{font-size:14px} #${n} .rb .bn{padding:8px 0;color:#777} #${n} .rq .qr i{width:1px;height:16px;background:#d8cfe2} #${n} .rq .qb button{flex:1 1 0;height:28px;padding:0 2px;border-radius:6px} #${n} .rq .qt{white-space:pre-wrap;margin:5px 0;padding:8px;border-radius:6px;background:#fff;border:1px solid #eee;line-height:1.5} #${n} .rq .ql{display:flex;gap:6px;align-items:center;padding:4px 0;border-top:1px solid #eee} #${n} .rq .ql span{flex:1;min-width:0}\n      #${n} .sib{margin:10px 0 4px} #${n} .sib .cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px;margin-top:6px} #${n} .sib .cg>div{display:flex;gap:6px;align-items:center;min-width:0;padding:4px;border:1px solid #d8cfe2;border-radius:6px;cursor:pointer} #${n} .sib .cg>div:hover{background:#f5effa} #${n} .sib img{flex:none;width:36px;height:45px;object-fit:contain;background:#f6f6f6;border-radius:4px} #${n} .sib .cg>div>div{min-width:0;font-size:12px;line-height:16px} #${n} .sib .cg>div>div>*{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} #${n} .sib span b{display:inline} #${n} .sib i{font-style:normal;color:#b26a00} #${n} .sib summary{cursor:pointer;margin-top:8px;font-size:12px;color:#666}\n      #${n} .info{margin:6px 0;line-height:1.5}\n      #${n} .pr{display:flex;gap:8px;align-items:center} #${n} .pr .pimg{flex:1;min-width:0} #${n} .btns{flex-wrap:wrap} #${n} .btns button{white-space:nowrap}\n      #${n} .pimg{margin:6px 0 0;text-align:center} #${n} .pimg .big{display:block;width:210px;height:262px;object-fit:contain;background:#f6f6f6;border-radius:6px} #${n} .pimg .th{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin-top:4px} #${n} .pimg .th img{width:30px;height:38px;object-fit:cover;cursor:pointer;border:2px solid transparent;border-radius:4px;background:#f6f6f6} #${n} .pimg .th img.on{border-color:#6b3d8f}\n    </style>\n    <div class="hd"><b>품번 조회</b><span class="x" title="닫기">✕</span></div>\n    <div class="bd">\n      <input placeholder="품번이나 이름 입력 후 Enter (예: RL6665, 라지 딜라일라 스웨이드)">
      <div class="rec"></div>
      <div class="out"></div>\n    </div>`,t.body.appendChild(o);const a=o.querySelector("input"),c=o.querySelector(".out");return a.value=r.q,c.innerHTML=r.html,__recPaint(o),o.querySelector(".rec").onclick=e=>{const k=e.target.closest("[data-rec]");k&&(a.value=k.dataset.rec,a.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter"})))},o.querySelector(".x").onclick=()=>o.remove(),o.querySelector(".hd").onmousedown=e=>{const n=e.clientX-o.offsetLeft,r=e.clientY-o.offsetTop,a=t=>{o.style.left=t.clientX-n+"px",o.style.top=t.clientY-r+"px",o.style.right="auto"};t.addEventListener("mousemove",a),t.addEventListener("mouseup",()=>t.removeEventListener("mousemove",a),{once:!0})},a.addEventListener("paste",t=>__nbPaste(t,a)),a.addEventListener("keydown",t=>{"Enter"===t.key&&async function(t){const n=t.trim().toUpperCase();if(!n)return;r.q=n;if(n==="다이어리")return void __diary();x('<div class="msg">검색 중…</div>');try{const t=await __yko(n,async function(t){return[...(await d(await fetch(`${e}/00_Common/Popup/Pop_Style_Reg.asp?`+new URLSearchParams({txt_styleno:t,sdate:""})))).matchAll(/SetValue\(([^)]*)\)/g)].map(t=>[...t[1].matchAll(/'([^']*)'/g)].map(t=>t[1].trim())).filter(t=>t.length>=7).map(t=>({closed:t[0],code:t[1],name:t[2]||t[1],sizest:t[4],fprice:t[5],nprice:t[6]})).filter((t,e,n)=>n.findIndex(e=>e.code===t.code)===e)});if(r.list=t,!t.length)return void x('<div class="msg">UbiPOS에 해당 품번이 없어요.</div>');const o=t.find(t=>t.code.toUpperCase()===n);if(o||1===t.length)return void y(o||t[0]);x(`<div class="msg">${t.length}개 찾았어요. 조회할 품번을 누르세요.</div>\n        <table><tr><th></th><th>품번</th><th>품명</th><th>컬러</th><th>현재가</th><th style="white-space:nowrap">매장 재고</th></tr>\n        ${t.map((t,e)=>`<tr class="pick" data-i="${e}"><td style="padding:2px;width:76px"><img loading="lazy" src="https://images.mulberry.com/i/mulberrygroup/G_${p(String(t.code).trim().toUpperCase().replace("/","_"))}.webp?w=240" style="width:76px;height:95px;object-fit:contain;background:#f6f6f6;border-radius:3px;display:block" onerror="this.style.visibility='hidden'"></td><td>${p(t.code)}</td><td style="text-align:left">${t.name===t.code?"":p(t.name)}</td><td data-cn="${p(String(t.code).trim().toUpperCase())}" style="width:104px;color:#aaa">…</td><td>${l(t.nprice)}</td><td data-st="${p(String(t.code).trim().toUpperCase())}" style="color:#aaa">…</td></tr>`).join("")}\n        </table>`);__stk(n);__cns(n)}catch(t){x(`<div class="msg">${t.ko?p(t.message):"오류: "+p(t.message)+" — 로그인 상태를 확인해 주세요."}</div>`)}}(a.value)}),c.addEventListener("click",t=>{const cp=t.target.closest("[data-cp]");if(cp)return void __cp(cp,c);const k=t.target.closest("[data-big]");if(k){const w=k.closest(".pimg");w.querySelector(".big").src=k.dataset.big;w.querySelectorAll(".th img").forEach(t=>t.classList.toggle("on",t===k));return}const sb=t.target.closest("[data-sib]");if(sb){const v=(r.sib||[])[+sb.dataset.sib];return void(v&&(a.value=v.code,y({code:v.code,name:v.name||v.code,sizest:"",fprice:v.fp,nprice:v.np,closed:v.closed})))}const ml=t.target.closest("[data-rtm]");if(ml)return void __mail(ml,r.mail);const hw=t.target.closest("[data-how]");if(hw){r.mail.how=hw.dataset.how;__mPaint(hw.closest(".rt"),r.mail);return}const e=t.target.closest("[data-u]");if(e)return void f(e.dataset.u);const n=t.target.closest("[data-i]");if(n){const t=r.list[+n.dataset.i];y(t)}}),a.focus(),{input:a,out:c}}const x=t=>{r.html=t;const e=(i()||s()).document.getElementById(n);e?e.querySelector(".out").innerHTML=t:b()};async function y(t){__recent(t.code);try{__recPaint((i()||s()).document.getElementById(n))}catch(e){}r.q=t.code,x('<div class="msg">재고 조회 중…</div>');try{const n=await async function(t){const n=new URLSearchParams({h_act_yn:"Y",h_colornm:"",txt_sizest:t.sizest||"",txt_styleno:t.code,txt_color:"",txt_size:"",Rdo_Gu:"A",txt_stylename:"",txt_fprice:"",txt_nprice:"",txt_sdate:m()}),o=await d(await fetch(`${e}/04_Stock/P04011FR.asp`,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:n.toString()}));let r="";return[...(new DOMParser).parseFromString(o,"text/html").querySelectorAll("tr")].map(t=>[...t.cells].map(t=>t.textContent.trim())).filter(t=>t.length>=10&&/^\d+$/.test(t[0])).map(t=>(t[1]&&(r=t[1]),{color:r,size:t[2],storeCode:t[3],store:t[4],sys:+t[7]||0,real:+t[9]||0}))}(t),a=n.find(t=>t.color)?.color||"",i=a.split(":")[1]?.trim()||"",s=`Mulberry ${t.code.split("/")[0]} ${i}`.trim();const KD=await(async()=>{const F=+String(t.fprice).replace(/\D/g,""),N=+String(t.nprice).replace(/\D/g,"");if(!(F&&N&&N<F))return"";const r0=n.find(x=>x.color)||n[0]||{},cc=(r0.color||"").split(":")[0].trim()||t.code.slice(-4);try{const q=new TextDecoder("euc-kr").decode(await(await fetch(`${e}/00_Common/lib/CommInfoPrcs.asp?mode=price&styleno=${encodeURI(t.code)}&color=${encodeURI(cc)}&size=${encodeURI(r0.size||"F")}&sdate=${m().replace(/-/g,"")}&type=0`)).arrayBuffer());return(q.match(/g_slekind\s*=\s*"([^"]*)"/)||[])[1]||""}catch(x){return""}})();n.sort((t,e)=>(e.storeCode===o)-(t.storeCode===o)||e.real-t.real||e.sys-t.sys);const c=n.find(t=>t.storeCode===o),f=n.reduce((t,e)=>t+e.real,0),x=`\n        <div class="info">${__bcBox(t.code,(String(a||"").match(/^\s*([A-Z0-9]{3,5})\s*:/i)||[])[1]||t.code.slice(-4),n,o)}\n          <div class="nm"><span data-cp>${p(t.code)}</span>${__nm(t).split(" · ").slice(1).map(v=>" · <span data-cp>"+p(v)+"</span>").join("")} <!--N--><!--/N--></div>\n          색상: ${a?"<span data-cp>"+p(a)+"</span>":"-"}<br>\n          최초판매가: <span data-cp>${l(t.fprice)}</span>원 · <b>현재판매가: <span data-cp>${l(t.nprice)}</span>원</b>${((F,N)=>F&&N&&N<F?(KD&&KD!=="0"?` <span style="color:#c00">(${({"0":"정상","1":"할인","2":"가격인하","3":"균일","8":"수선","9":"기획","10":"MFO","11":"SPECIALS","12":"MFS"})[KD]||"세일"} ${Math.round((1-N/F)*100)}%)</span>`:""):F&&N&&N>F?' <span style="color:#c00">(가격인상)</span>':"")(+String(t.fprice).replace(/\D/g,""),+String(t.nprice).replace(/\D/g,""))}<br>\n          <b>우리매장 실재고: ${c?c.real:0}개</b> · 전체 실재고: <b>${f}</b>개${"Y"===t.closed?' · <span style="color:#c00">판매마감</span>':""}<br>우리 매장 첫 입고: <span class="fin"><!--F-->확인 중…<!--/F--></span><br>전체 매장 첫 입고: <span class="fia"><!--G-->확인 중…<!--/G--></span>\n        </div>\n        <div class="cols"><div class="pr"><div class="pimg"><!--P--><div class="msg">이미지 불러오는 중…</div><!--/P--></div>\n        </div>\n        <div class="rt">${__rtOrder(n,o)}<div class="rtm"></div>\n        <table><tr><th>매장</th><th>코드</th><th>사이즈</th><th>전산</th><th>실재고</th></tr>\n        ${n.map(t=>`<tr class="${t.storeCode===o?"me":t.real>0?"has":""}">\n          <td style="text-align:left">${p(t.store)}</td><td>${p(t.storeCode)}</td><td>${p(t.size)}</td><td>${t.sys}</td><td>${t.real}</td></tr>`).join("")}\n        </table></div></div><div class="sib"><!--C--><div class="msg">다른 컬러 찾는 중…</div><!--/C--></div><div class="btns">\n          <button data-u="${u(s)}">🔍 구글 이미지</button>\n          <button data-u="${u(t.code)}">품번 그대로 검색</button>\n          <button data-u="https://www.mulberry.com/kr/search?q=${encodeURIComponent(t.code.split("/")[0])}">🛍 멀버리 공식몰</button>\n          <button data-u="https://brand.naver.com/mulberry/search?q=${encodeURIComponent(t.code.split("/")[0])}">🟢 네이버 스토어</button>\n        </div>`;r.mail={code:t.code,name:(__nm(t).split(" · ")[1]||""),ko:__nm(t).split(" · ").pop(),np:t.nprice,color:i},r.html=x,await g(t),b(),__mBack(),J(t.code),__new(t.code),__first(t.code),__sib(t.code)}catch(t){x(`<div class="msg">오류: ${p(t.message)} — 로그인 상태를 확인해 주세요.</div>`)}}b()})();
