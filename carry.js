// 옮기기: 이 브라우저에 쌓인 세원 메뉴 기록을 파일 하나로 내보내고, 다른 브라우저(엣지↔크롬)에서 통째로 가져옴 (세원 메뉴 맨 위 '옮기기')
// 파일에는 고객 이름·전화번호가 들어감: 저장소나 인터넷에 올리지 말 것. 비밀번호·로그인(sewon_dq_pw, ybp_login)은 절대 넣지 말 것
// 새 기능이 localStorage에 기록을 남기면 아래 G에 열쇠 이름을 더할 것 (여기 없는 이름은 내보내지도 받지도 않음)
(function () {
  var ID = 'sewon_carry', C = '#6b3d8f', I = '#' + ID;
  var G = [
    ['타겟 · 타겟 짜기', ['sewon_target', 'sewon_plan']],
    ['주간보고 메모·글 · 미팅', ['sewon_weeknote', 'sewon_meeting', 'sewon_wk_cs', 'sewon_daily']],
    ['행사 문자 기록 · 문구', ['sewon_camp', 'sewon_camp_call', 'sewon_camp_tpl', 'sewon_camp_line', 'sewon_camp_n']],
    ['전화번호부', ['sewon_phone']],
    ['매장 메일 · 택배 주소', ['sewon_rt_mail', 'sewon_ship_book']],
    ['담당자 이름', ['sewon_xl_staff', 'nvx_emp_order', 'sewon_rt_me', 'sewon_card_staff', 'sewon_slip']],
    ['RT 요청 · 매장 이동 · 바이백', ['sewon_rt_log', 'sewon_rt_out', 'sewon_move', 'sewon_move_off', 'sewon_slip_done', 'sewon_buyback']],
    ['재고 실사', ['sewon_silsa', 'sewon_silsa_log']],
    ['프로모션 엑셀', ['sewon_promo_list']],
    ['상품 이름 · 입고 · 가격 퀴즈', ['sewon_names', 'sewon_first_in', 'sewon_recent_code', 'sewon_quiz_stats', 'sewon_quiz_mode']]
  ];
  var DBS = [['전달사항', 'sewon_notice', 'n', 'id', '건'], ['저장한 제품 사진', 'sewon_photo', 'p', 'c', '장']];
  function frames(w, a) { a = a || []; try { a.push(w); for (var i = 0; i < w.frames.length; i++) frames(w.frames[i], a); } catch (e) {} return a; }
  var host = null, best = -1;
  frames(window.top).forEach(function (w) {
    try {
      var o = w.document.getElementById(ID); if (o) o.remove();
      if (!w.document.body || w.document.body.tagName !== 'BODY' || (w.frameElement && w.frameElement.tagName === 'IFRAME')) return;
      var s = (w.innerWidth || 0) * (w.innerHeight || 0); if (s > best) { best = s; host = w; }
    } catch (e) {}
  });
  var D = (host || window).document, P = D.createElement('div'), LS = window.localStorage;
  P.id = ID;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:640px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);overflow-y:auto;overflow-x:hidden;box-sizing:border-box;z-index:2147483647;background:#fff;border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.3);font:13px/1.6 "Malgun Gothic",sans-serif;color:#222';
  P.innerHTML = '<style>' + I + ' button{flex:1 1 0;min-width:0;height:46px;box-sizing:border-box;border:1px solid ' + C + ';border-radius:6px;background:#f5effa;color:' + C + ';font:bold 14px "Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer}' +
    I + ' button.m{background:' + C + ';color:#fff}' + I + ' button:disabled{opacity:.4;cursor:default}' + I + ' .bt{display:flex;gap:8px;margin-top:10px}' + I + ' .g{color:#888;font-size:12px}' + I + ' .er{color:#c62828}' +
    I + ' label{display:flex;align-items:center;gap:8px;padding:6px 2px;border-bottom:1px solid #eee;cursor:pointer}' + I + ' label b{flex:1;font-weight:normal}' + I + ' label span{white-space:nowrap;font-size:12px}</style>' +
    '<div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="font-size:14px;flex:1">옮기기 (엣지 ↔ 크롬)</b><span data-x role="button" style="cursor:pointer;font-size:18px;line-height:1">✕</span></div>' +
    '<div data-b style="padding:12px"></div><input type="file" data-f accept=".json,application/json" style="display:none">';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); }, B = $('[data-b]'), F = $('[data-f]');
  $('[data-x]').onclick = function () { P.remove(); };

  function db(d) { return new Promise(function (ok, no) { var r = indexedDB.open(d[1], 1); r.onupgradeneeded = function () { r.result.createObjectStore(d[2], { keyPath: d[3] }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  async function tx(d, mode, fn) {
    var x = await db(d); try { return await new Promise(function (ok, no) { var t = x.transaction(d[2], mode), q = fn(t.objectStore(d[2])); t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); } finally { x.close(); }
  }
  // 사진(Blob)은 글자로 바꿔 파일에 넣고, 받을 때 되돌림
  async function enc(v) {
    if (Object.prototype.toString.call(v) === '[object Blob]' || Object.prototype.toString.call(v) === '[object File]') return { __b: await new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(v); }) };
    if (Array.isArray(v)) { var a = []; for (var i = 0; i < v.length; i++) a.push(await enc(v[i])); return a; }
    if (v && typeof v === 'object') { var o = {}; for (var k in v) o[k] = await enc(v[k]); return o; }
    return v;
  }
  function dec(v) {
    if (Array.isArray(v)) return v.map(dec);
    if (v && typeof v === 'object') {
      if (typeof v.__b === 'string') {
        var m = v.__b.match(/^data:(image\/(?:webp|jpeg|png|avif|gif|bmp));base64,(.*)$/); if (!m) throw 0;
        var s = atob(m[2]), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u], { type: m[1] });
      }
      var o = {}; Object.keys(v).forEach(function (k) { o[k] = dec(v[k]); }); return o;
    }
    return v;
  }

  function home(t, bad) {
    B.innerHTML = (t ? '<div style="margin-bottom:10px;font-weight:bold" class="' + (bad ? 'er' : '') + '">' + t + '</div>' : '') +
      '<div>1. 기록이 있는 브라우저에서 <b>내보내기</b> → 파일이 저장돼요.<br>2. 다른 브라우저에서 <b>가져오기</b> → 그 파일을 골라요.</div>' +
      '<div class="bt"><button class="m" data-o>내보내기</button><button data-i>가져오기</button></div>' +
      '<div class="g" style="margin-top:10px">파일에 고객 이름과 전화번호가 들어 있어요. 옮긴 뒤에는 지워 주세요.<br>비밀번호와 로그인 정보는 들어가지 않아요.</div>';
    $('[data-o]').onclick = out; $('[data-i]').onclick = function () { F.value = ''; F.click(); };
  }
  async function out() {
    var b = $('[data-o]'); b.disabled = true; b.textContent = '모으는 중…';
    try {
      var o = { sewon_carry: 1, at: new Date().toISOString(), ls: {}, db: {} }, n = 0;
      G.forEach(function (g) { g[1].forEach(function (k) { var v = LS.getItem(k); if (v) { o.ls[k] = v; n++; } }); });
      for (var i = 0; i < DBS.length; i++) {
        var d = DBS[i], a = await tx(d, 'readonly', function (s) { return s.getAll(); });
        if (d[2] === 'p') a = a.filter(function (x) { return x.b && (x.own || x.gone); }); // 공식 사진은 그 브라우저가 다시 받으므로, 직접 넣은 것과 공식에서 없어진 것만
        o.db[d[1]] = await enc(a); n += a.length;
      }
      if (!n) return home('이 브라우저에는 옮길 기록이 없어요. 기록이 있는 브라우저에서 눌러 주세요.', 1);
      var t = new Date(), nm = '세원옮기기_' + t.getFullYear() + ('0' + (t.getMonth() + 1)).slice(-2) + ('0' + t.getDate()).slice(-2) + '.json', l = D.createElement('a');
      l.href = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })); l.download = nm; D.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(l.href); }, 60000);
      home('다운로드 폴더에 저장했어요: ' + nm + '<br>이제 다른 브라우저에서 [가져오기]를 누르세요.');
    } catch (e) { home('내보내지 못했어요. 잠시 뒤 다시 눌러 주세요.', 1); }
  }
  F.onchange = async function () {
    var f = F.files[0], o; if (!f) return; B.textContent = '파일 읽는 중…';
    try {
      o = JSON.parse(await f.text()); if (o.sewon_carry !== 1 || !o.ls || typeof o.ls !== 'object') throw 0;
      var L = [], i, d, a, have;
      G.forEach(function (g) {
        var ks = g[1].filter(function (k) { return typeof o.ls[k] === 'string'; }); if (!ks.length) return;
        var diff = ks.filter(function (k) { return LS.getItem(k) !== o.ls[k]; }), old = diff.some(function (k) { return LS.getItem(k); });
        L.push({ n: g[0], ks: diff, s: !diff.length ? '<span class="g">이미 같음</span>' : old ? '<span class="er">여기 있던 기록이 바뀜</span>' : '<span style="color:#1a7f37">새로 들어감</span>', off: !diff.length });
      });
      for (i = 0; i < DBS.length; i++) {
        d = DBS[i]; a = o.db && o.db[d[1]]; if (!Array.isArray(a) || !a.length) continue;
        a = a.filter(function (x) { return x && (typeof x[d[3]] === 'string' || typeof x[d[3]] === 'number'); }).map(dec);
        have = await tx(d, 'readonly', function (s) { return s.getAllKeys(); });
        a = a.filter(function (x) { return have.indexOf(x[d[3]]) < 0; }); // 이미 있는 것은 그대로 두고 없는 것만 더함
        L.push({ n: d[0], d: d, a: a, s: a.length ? '<span style="color:#1a7f37">' + a.length + d[4] + ' 더함</span>' : '<span class="g">이미 있음</span>', off: !a.length });
      }
    } catch (e) { return home('옮기기 파일이 아니에요. [내보내기]로 받은 파일을 골라 주세요.', 1); }
    B.innerHTML = '<div style="margin-bottom:6px"><b>가져올 것을 확인하세요.</b> <span class="g">그대로 둘 것은 체크를 푸세요</span></div>' +
      L.map(function (x, j) { return '<label><input type="checkbox" data-k="' + j + '"' + (x.off ? ' disabled' : ' checked') + '><b>' + x.n + '</b>' + x.s + '</label>'; }).join('') +
      '<div class="bt"><button class="m" data-ok>적용</button><button data-no>취소</button></div>';
    $('[data-no]').onclick = function () { home(); };
    if (L.every(function (x) { return x.off; })) { $('[data-ok]').disabled = true; $('[data-ok]').textContent = '이미 모두 같아요'; }
    $('[data-ok]').onclick = async function () {
      var S = L.filter(function (x, j) { return !x.off && $('[data-k="' + j + '"]').checked; }), old = {}, k, x, q; if (!S.length) return;
      this.disabled = true;
      try { // 도중에 막히면(저장 공간 부족) 바꾸기 전으로 되돌림
        for (x of S) if (x.ks) for (k of x.ks) { old[k] = LS.getItem(k); LS.setItem(k, o.ls[k]); }
      } catch (e) {
        for (k in old) LS.removeItem(k); for (k in old) if (old[k] !== null) LS.setItem(k, old[k]);
        return home('저장 공간이 부족해서 가져오지 못했어요. 원래 기록은 그대로예요.', 1);
      }
      try { for (x of S) if (x.a) { q = x.a; await tx(x.d, 'readwrite', function (s) { q.forEach(function (r) { s.put(r); }); }); } }
      catch (e) { return home('기록은 가져왔는데 전달사항이나 사진은 저장하지 못했어요. 다시 가져오기를 눌러 주세요.', 1); }
      home('가져왔어요 (' + S.length + '가지). 세원 화면을 새로고침(F5)한 뒤 메뉴를 다시 열면 보여요.<br><span class="er">다운로드 폴더의 옮기기 파일은 지워 주세요.</span>');
    };
  };
  home();
})();
