// RT 요청 메일 (우리 매장 재고 상세창이 씀). 아래 함수들은 product.js 안의 것과 같은 코드 — 고칠 때 둘 다 고칠 것. 주소·요청 기록은 같은 localStorage를 같이 씀
(function () {
  function __rtEsc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // ===== RT 요청 메일: 내용이 채워진 새 메일 창만 연다(보내기는 직접). 매장별 주소·참조는 이 PC(localStorage)에만 저장, 코드에는 넣지 않음 =====
  var __mk = 'sewon_rt_mail';
  function __mBook() { try { var b = JSON.parse(localStorage.getItem(__mk) || '{}'); return { to: b.to || {}, cc: b.cc || '' }; } catch (e) { return { to: {}, cc: '' }; } }
  // 매장 주소는 '매장코드@회사주소' 구성 → 한 매장만 저장돼 있으면 나머지는 같은 뒷부분으로 만든다 (주소를 코드에 적지 않으려고)
  function __mTo(b, code) {
    if (b.to[code]) return b.to[code];
    for (var k in b.to) { var m = String(b.to[k]).match(/^([^@;]+)(@[^@;]+)$/); if (m && m[1] === k) return code + m[2]; }
    return '';
  }
  function __mText(it, size) {
    var line = [it.code, [it.name, it.color, size && size !== 'F' ? '사이즈 ' + size : ''].filter(Boolean).join(' · ')].filter(Boolean).join('\r\n'); // 품번 한 줄, 제품명 · 색상 한 줄
    return { subj: '[매장RT] 롯데부산본점_' + it.code,
      body: ['안녕하세요.😊', '롯데부산본점입니다.', '완주건 요청드립니다.', '', line, '', '가능하시면 ' + (it.how || '행낭') + ' 출고부탁드립니다.', '확인 후 회신부탁드립니다.', '', '드림'].join('\r\n') };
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
  function __mPaint(rt, it) { // 매장 줄에 '요청함 / 안 됨' 표시, 진행 중인 요청이 있으면 그 단추를 돌려줌
    var wait = null;
    if (!it.how) rt.querySelectorAll('[data-rtm]').forEach(function (b) { var v = __mLog(__mKey(b, it))[b.dataset.rtm]; if (v && v.how) it.how = v.how; }); // 다음 매장에도 같은 방법으로
    rt.querySelectorAll('[data-how]').forEach(function (b) { b.classList.toggle('on', b.dataset.how === (it.how || '행낭')); });
    rt.querySelectorAll('[data-rtm]').forEach(function (b) {
      var v = __mLog(__mKey(b, it))[b.dataset.rtm];
      b.textContent = !v ? '✉ 메일' : v.no ? '안 됨' : '요청함';
      b.closest('tr').style.opacity = v && v.no ? '.45' : '';
      if (v && !v.no) wait = b;
    });
    return wait;
  }
  function __mStat(btn, it, just) {
    var D = btn.ownerDocument, rt = btn.closest('.rt'), box = rt.querySelector('.rtm'), key = __mKey(btn, it), me = btn.dataset.rtm, log = __mLog(key);
    var next = Array.prototype.filter.call(rt.querySelectorAll('[data-rtm]'), function (b) { return b.dataset.rts === btn.dataset.rts && b.dataset.rtm !== me && !log[b.dataset.rtm]; })[0];
    box.innerHTML = '<div><b>' + __rtEsc(btn.dataset.rtn) + '</b> ' + (just ? '메일 창을 열었어요. 확인하고 보내기를 누르세요.' : __rtEsc((log[me] || {}).d) + '에 요청했어요.') + '</div>' +
      '<div class="r"><button data-m="next"' + (next ? '' : ' disabled') + '>' + (next ? '안 된대요 → ' + __rtEsc(next.dataset.rtn) + '에 요청' : '더 요청할 매장이 없어요') + '</button></div>' +
      '<div class="r"><button data-m="s">제목 복사</button><button data-m="b">본문 복사</button><button data-m="e">주소 수정</button><button data-m="x">기록 지우기</button></div>';
    box.onkeydown = null;
    box.onclick = function (e) {
      var k = e.target.dataset.m, L = __mLog(key);
      if (k === 'e') __mail(btn, it, true);
      else if (k === 'x') { __mLog(key, null); __mPaint(rt, it); box.innerHTML = ''; }
      else if (k === 'next' && next) { if (L[me]) { L[me].no = 1; __mLog(key, L); } __mPaint(rt, it); __mail(next, it); }
      else if (k === 's' || k === 'b') { var tx = __mText(it, btn.dataset.rts); e.target.textContent = __mCopy(D, k === 's' ? tx.subj : tx.body) ? '복사됨 ✓' : '복사 실패'; }
    };
  }
  function __mail(btn, it, edit) {
    var D = btn.ownerDocument, rt = btn.closest('.rt'), box = rt.querySelector('.rtm'), code = btn.dataset.rtm, store = btn.dataset.rtn, bk = __mBook(), key = __mKey(btn, it);
    var clean = function (v) { return String(v || '').split(/[;,\n]/).map(function (s) { return s.trim(); }).filter(Boolean).join(';'); };
    var open = function () {
      var tx = __mText(it, btn.dataset.rts), b = __mBook(), a = D.createElement('a'), enc = function (v) { return encodeURIComponent(v).replace(/%3B/g, ';').replace(/%40/g, '@'); };
      a.href = 'mailto:' + enc(__mTo(b, code)) + '?' + (b.cc ? 'cc=' + enc(b.cc) + '&' : '') + 'subject=' + encodeURIComponent(tx.subj) + '&body=' + encodeURIComponent(tx.body);
      D.body.appendChild(a); a.click(); a.remove();
      var L = __mLog(key), n = new Date(); L[code] = { d: (n.getMonth() + 1) + '/' + n.getDate(), how: it.how || '행낭' }; __mLog(key, L);
      __mPaint(rt, it); __mStat(btn, it, true);
    };
    if (!edit) { var had = __mLog(key)[code]; if (had && !had.no) return __mStat(btn, it); } // 이미 요청한 매장은 메일을 또 열지 않음
    if (__mTo(bk, code) && !edit) return open();
    box.innerHTML = '<div><b>' + __rtEsc(store) + '</b> 메일 주소를 한 번만 넣어 주세요. 이 PC에만 저장돼요.</div>' +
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
    '.rtx .rtm .r [data-m=ok],.rtx .rtm .r [data-m=next]{background:#6b3d8f;color:#fff}.rtx .rtm .r button:disabled{border-color:#ccc;background:#eee;color:#888;cursor:default}';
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
