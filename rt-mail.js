// RT 요청 메일 (우리 매장 재고 상세창이 씀). 아래 함수들은 product.js 안의 것과 같은 코드 — 고칠 때 둘 다 고칠 것. 주소·요청 기록은 같은 localStorage를 같이 씀
(function () {
  function __rtEsc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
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
  // 요청 사유(완주·재고보충). 판매등록(helper.js)에서 넘어왔으면 그 사유로, 이미 요청한 매장이 있으면 그때 사유로 맞춤
  function __mRs(rt, it) {
    if (it.rs) return; var g = null; try { g = window.top.__sewonRtWhy; } catch (e) {}
    if (g && g.c === String(it.code).toUpperCase() && Date.now() - g.at < 6e5) { it.rs = g.w; window.top.__sewonRtWhy = null; var d = rt.closest('details') || rt.querySelector('details'); if (d) d.open = true; return; }
    rt.querySelectorAll('[data-rtm]').forEach(function (b) { var v = __mLog(__mKey(b, it))[b.dataset.rtm]; if (v && v.rs) it.rs = v.rs; }); it.rs = it.rs || '완주';
  }
  function __mPaint(rt, it) { // 매장 줄에 '요청함 / 안 됨' 표시, 진행 중인 요청이 있으면 그 단추를 돌려줌
    var wait = null;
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
  var CSS = '.rtx .ml{box-sizing:border-box;width:52px;height:22px;padding:0;border:1px solid #6b3d8f;border-radius:6px;background:#f5effa;color:#6b3d8f;font:bold 11px "Malgun Gothic",sans-serif!important;white-space:nowrap;cursor:pointer}' +
    '.rtx .how{display:flex;align-items:center;gap:4px;margin:4px 0 6px;color:#444}.rtx .how span{margin-right:4px}.rtx .how button{box-sizing:border-box;width:58px;height:26px;padding:0;border:1px solid #6b3d8f;border-radius:13px;background:#fff;color:#6b3d8f;font:bold 12px "Malgun Gothic",sans-serif;cursor:pointer}.rtx .how button.on{background:#6b3d8f;color:#fff}' +
    '.rtx .rtm:not(:empty){margin:0 0 6px;padding:8px;border:1px solid #d8cfe2;border-radius:6px;background:#f5effa;font-size:12px}.rtx .rtm label{display:flex;align-items:center;gap:6px;margin-top:6px;white-space:nowrap}.rtx .rtm label input{flex:1;min-width:0;height:28px;box-sizing:border-box;margin:0;padding:0 6px;border:1px solid #d8cfe2;border-radius:6px;font-size:12px}' +
    '.rtx .rtm .r{display:flex;gap:6px;margin-top:6px}.rtx .rtm .r button{flex:1 1 0;min-width:0;height:28px;padding:0 4px;overflow:hidden;text-overflow:ellipsis;border:1px solid #6b3d8f;border-radius:6px;background:#fff;color:#6b3d8f;font:bold 12px "Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer}' +
    '.rtx .rtm .r [data-m=ok],.rtx .rtm .r [data-m=next]{background:#6b3d8f;color:#fff}.rtx .rtm .r button:disabled{border-color:#ccc;background:#eee;color:#888;cursor:default}' +
    '@media(max-width:600px){.rtx .ml{width:62px;height:32px}.rtx .how button{height:32px;border-radius:16px}.rtx .rtm .r button{height:36px}}'; // 폰은 손가락으로 누르기 좋게
  // rt: RT 순서표(sewonRtOrder(…, true))와 빈 .rtm 칸이 든 상자, it: {code, name, color}
  window.sewonRtMail = function (rt, it) {
    var D = rt.ownerDocument;
    if (!D.getElementById('sewon_rtx')) { var st = D.createElement('style'); st.id = 'sewon_rtx'; st.textContent = CSS; (D.head || D.documentElement).appendChild(st); }
    rt.addEventListener('click', function (e) {
      var m = e.target.closest('[data-rtm]'), h = e.target.closest('[data-how]');
      if (m) __mail(m, it); else if (h) { it.how = h.dataset.how; __mPaint(rt, it); }
    });
    var w = __mPaint(rt, it); if (w) __mStat(w, it);
  };
})();
