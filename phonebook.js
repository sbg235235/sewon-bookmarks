// 전화 찾기: 업무일지 '전화' 시트에서 전화번호만 골라 이 PC에 저장하고 검색 (세원 메뉴 위쪽 '전화')
// 비밀번호·아이디·계좌·메일은 저장하지 않음. 번호를 이 코드(공개 저장소)에 적지 말 것
(function () {
  var KEY = 'sewon_phone', C = '#6b3d8f', F = "'Malgun Gothic',sans-serif";
  var LIB = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', SRI = 'sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw';
  var PHONE = /(?<![\d.\-])(?:0\d{1,2}[-. ]\d{3,4}[-. ]\d{4}|1[5-9]\d{2}[-. ]\d{4})(?![\d]|[-.]\d)/g; // 010-0000-0000, 051-…, 1588-0000
  var EXT = /^\s*(\d{4}(?:\s*[\/,~]\s*\d{1,4})*)(?=\s|$)/; // 내선 0000, 0000/0000, 0000~3
  var SECRET = /비번|비밀|암호|잠금|계좌|가상계좌|은행|사업자|법인|생년|힌트|고객번호|^\s*(id|pw)\s*$|password/i;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function get() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function clean(s) { // 이름·메모로 쓸 글자: 번호·메일을 빼고 남은 것
    return String(s).replace(PHONE, ' ').replace(/[^\s가-힣]+@\S*/g, ' ').replace(/^[\s*★ㄴ"(-]+(?=[\s*★ㄴ"-]|$)/, '').replace(/\s+/g, ' ').replace(/^[\s*ㄴ,"-]+|[\s,"-]+$/g, '').trim();
  }
  // 시트(2차원 배열) → [{n 이름, t 번호, m 메모}]. 세 묶음(A~D, E~G, H~L)을 따로 위에서 아래로 읽음
  function parse(rows) {
    var out = [], first = rows.findIndex(function (r) { return r.some(function (c) { return /^\s*★/.test(c || ''); }); });
    if (first < 0) first = rows.length;
    [[0, 3], [4, 7], [7, 11]].forEach(function (g, gi) {
      var name = '', label = -9, secret = false;
      for (var r = 0; r < rows.length; r++) {
        var cells = [], top = r < first; // top: 별표 위쪽 = 백화점 내선표
        for (var c = g[0]; c <= g[1]; c++) {
          if (!top && gi === 1 && c === 7) continue; // 별표 아래에서 H열은 셋째 묶음
          if (top && gi === 2 && c === 7) continue;
          cells.push(String(rows[r][c] == null ? '' : rows[r][c]));
        }
        if (cells.some(function (x) { return /^\s*(★|🎀)/.test(x); })) { name = ''; label = -9; secret = false; cells = cells.map(function (x) { return x.replace(/★|🎀/g, ''); }); }
        var text = cells.join(' ');
        if (cells.some(function (x) { return SECRET.test(x); })) { secret = true; if (!PHONE.test(text)) { PHONE.lastIndex = 0; if (!name) name = clean(cells.filter(function (x) { return x.trim() && !SECRET.test(x); })[0] || ''); continue; } PHONE.lastIndex = 0; }
        var nums = [], words = [];
        cells.forEach(function (x, i) {
          if (!x.trim() || /^\s*\d{1,4}[-\/.]\d{1,2}[-\/.]\d{1,4}(\s[\d:]+)?\s*$/.test(x)) return; // 빈칸·날짜
          var p = x.match(PHONE) || [], e = top && !p.length && x.match(EXT), w;
          p.forEach(function (n) { nums.push(n.replace(/[. ]/g, '-')); });
          if (e) { nums.push(e[1].replace(/\s/g, '')); w = clean(x.replace(EXT, '')); }
          else if (top && /^\s*ㄴ\s*\d{4}/.test(x)) { nums.push(x.replace(/[ㄴ\s]/g, '')); w = ''; }
          else w = SECRET.test(x) || (!p.length && /^\s*[\d\s\-.\/]+$/.test(x)) || (!p.length && /@/.test(x)) ? '' : clean(x);
          if (w) words.push({ w: w, i: i, p: p.length });
        });
        if (top) {
          var own = words.filter(function (x) { return x.i <= 1 && !/^\(/.test(x.w); })[0] || (gi === 2 && words[0]);
          if (own) name = own.w; else if (cells.some(function (x) { return x.trim(); }) && !nums.length) continue;
          else if (!own && gi < 2 && EXT.test(cells[2]) && cells[2].indexOf('ㄴ') < 0) name = ''; // 이름 칸이 빈 내선
          nums.forEach(function (n) { out.push({ n: name || '이름 없음', t: n, m: words.filter(function (x) { return x !== own; }).map(function (x) { return x.w; }).join(' ') }); });
          continue;
        }
        var star = !name && words.length; if (star) name = words.shift().w;
        if (!nums.length) { if (gi === 2 && !star && words.length) { name = words[0].w; label = r; } continue; }
        if (gi === 2 && !star && label !== r - 1 && words.length) name = words.shift().w; // 셋째 묶음은 줄마다 이름이 다름 (직원 번호 등)
        if (secret && !words.length && !name) continue;
        nums.forEach(function (n) { out.push({ n: name || '이름 없음', t: n, m: words.map(function (x) { return x.w; }).join(' ') }); });
      }
    });
    var seen = {};
    return out.filter(function (x) { var k = x.n + x.t; if (seen[k]) return false; seen[k] = 1; var cut = x.n.length > 20 ? x.n.indexOf(' ', 6) : -1; if (cut > 0) { x.m = (x.m + ' ' + x.n.slice(cut + 1)).trim(); x.n = x.n.slice(0, cut); } x.m = x.m.slice(0, 60); return true; });
  }
  // 붙여넣은 글자 → 목록. 탭이 사라져 띄어쓰기만 남은 '이름 번호 메모' 줄도 읽음
  function fromText(s) {
    s = String(s || '').replace(/\u00a0/g, ' ').replace(/[\u2010-\u2015\u2212]/g, '-');
    if (s.indexOf('\t') >= 0) return parse(tsv(s));
    return parse(s.split(/\r?\n/).map(function (l) {
      PHONE.lastIndex = 0; var p = PHONE.exec(l), a, n; PHONE.lastIndex = 0;
      if (p) { a = p.index; n = p[0]; } else { p = l.match(/(^|\s)(\d{4}(?:[\/,~]\d{1,4})*)(?=\s|$)/); if (!p) return [l]; a = p.index + p[1].length; n = p[2]; }
      return [l.slice(0, a).trim(), n, l.slice(a + n.length).trim()];
    }));
  }
  function tsv(s) { // 엑셀에서 복사한 글자 → 2차원 배열 (칸 안 줄바꿈 처리)
    var rows = [[]], q = false, v = '';
    s = s.replace(/\r\n?/g, '\n');
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (q) { if (ch === '"') { if (s[i + 1] === '"') { v += '"'; i++; } else q = false; } else v += ch; }
      else if (ch === '"' && !v) q = true;
      else if (ch === '\t') { rows[rows.length - 1].push(v); v = ''; }
      else if (ch === '\n') { rows[rows.length - 1].push(v); v = ''; rows.push([]); }
      else v += ch;
    }
    rows[rows.length - 1].push(v); return rows;
  }
  function lib(D) {
    var w = D.defaultView; if (w.XLSX) return Promise.resolve(w.XLSX);
    return new Promise(function (ok, no) { var s = D.createElement('script'); s.src = LIB; s.integrity = SRI; s.crossOrigin = 'anonymous'; s.onload = function () { ok(w.XLSX); }; s.onerror = function () { no(new Error('엑셀 읽는 도구를 못 받았어요')); }; D.head.appendChild(s); });
  }
  function copy(D, v) {
    var t = D.createElement('textarea'), ok = false; t.value = v; t.style.cssText = 'position:fixed;top:0;left:-999px'; D.body.appendChild(t); t.select();
    try { ok = D.execCommand('copy'); } catch (e) {} t.remove(); return ok;
  }
  function btn(k, t, main) { return '<button ' + k + ' style="flex:none;box-sizing:border-box;height:26px;padding:0 10px;border:1px solid ' + C + ';border-radius:6px;background:' + (main ? C + ';color:#fff' : '#f5effa;color:' + C) + ';font:bold 12px ' + F + ';white-space:nowrap;cursor:pointer">' + t + '</button>'; }
  function line(x, right) {
    return '<div style="display:flex;align-items:center;gap:8px;padding:4px 0;border-top:1px solid #f0eaf5"><span style="flex:1;min-width:0;line-height:16px"><b>' + esc(x.n) + '</b>' + (x.m ? '<br><span style="color:#888;font-size:11px">' + esc(x.m) + '</span>' : '') + '</span><b style="color:' + C + ';white-space:nowrap">' + esc(x.t) + '</b>' + right + '</div>';
  }
  window.sewonPhone = function (box) {
    var D = box.ownerDocument;
    box.onkeydown = function (e) { e.stopPropagation(); };
    function find(word) {
      var L = get(); if (!L.length) return load();
      box.innerHTML = '<div style="display:flex;align-items:center;gap:8px"><b style="color:' + C + ';white-space:nowrap">전화 찾기</b><input data-q placeholder="이름, 용도, 번호 일부" autocomplete="off" style="flex:1;min-width:0;height:26px;box-sizing:border-box;margin:0;padding:0 8px;border:1px solid #d8cfe2;border-radius:6px;font:12px ' + F + '">' + btn('data-ad', '+ 추가') + '<span data-re title="업무일지 엑셀을 다시 넣기" style="color:#888;font-size:11px;text-decoration:underline;white-space:nowrap;cursor:pointer">엑셀</span></div><div data-l style="margin-top:6px;max-height:220px;overflow-y:auto"></div>';
      var q = box.querySelector('[data-q]'), l = box.querySelector('[data-l]'), S = [];
      var draw = function () {
        var w = q.value.toLowerCase().split(/\s+/).filter(Boolean);
        S = !w.length ? [] : L.filter(function (x) { var t = (x.n + ' ' + x.m + ' ' + x.t).toLowerCase(), s = t.replace(/[\s\-]/g, ''); return w.every(function (k) { return t.indexOf(k) >= 0 || s.indexOf(k.replace(/-/g, '')) >= 0; }); });
        l.innerHTML = !w.length ? '<span style="color:#888">저장된 번호 ' + L.length + '개 · 일부만 쳐도 나와요 (예: 행낭, 카드)</span>' : S.length ? S.map(function (x, i) { return line(x, '<span data-e="' + i + '" style="color:#888;font-size:11px;text-decoration:underline;white-space:nowrap;cursor:pointer">수정</span>' + btn('data-c="' + i + '"', '복사')); }).join('') : '<span style="color:#888">찾는 번호가 없어요.</span>';
      };
      if (word) q.value = word; q.oninput = draw; draw(); q.focus();
      l.onclick = function (e) { var ed = e.target.closest('[data-e]'); if (ed) return form(S[+ed.dataset.e], q.value); var b = e.target.closest('[data-c]'); if (!b) return; b.textContent = copy(D, S[+b.dataset.c].t) ? '복사됨' : '실패'; setTimeout(function () { b.textContent = '복사'; }, 1200); };
      box.querySelector('[data-re]').onclick = function () { load(); };
      box.querySelector('[data-ad]').onclick = function () { form(null, ''); };
    }
    // 직접 추가·수정·삭제. 직접 넣은 것은 u: 1 (엑셀을 다시 넣어도 남음), o: 고치기 전 번호
    function form(x, word) {
      var f = function (k, t, v, ph) { return '<label style="display:flex;align-items:center;gap:8px;margin-top:6px"><span style="width:28px;color:#666">' + t + '</span><input data-i="' + k + '" value="' + esc(v) + '" placeholder="' + ph + '" autocomplete="off" style="flex:1;min-width:0;height:28px;box-sizing:border-box;margin:0;padding:0 8px;border:1px solid #d8cfe2;border-radius:6px;font:12px ' + F + '"></label>'; };
      box.innerHTML = '<b style="color:' + C + '">' + (x ? '번호 수정' : '번호 추가') + '</b>' + f('n', '이름', x ? x.n : '', '예: 행낭 기사') + f('t', '번호', x ? x.t : '', '예: 010-0000-0000, 내선 0000') + f('m', '메모', x ? x.m : '', '없으면 비워 두세요') +
        '<div style="display:flex;justify-content:flex-end;align-items:center;gap:6px;margin-top:8px"><span data-w style="flex:1;color:#c62828"></span>' + (x ? btn('data-del', '삭제') : '') + btn('data-no', '취소') + btn('data-ok', '저장', 1) + '</div>';
      var g = function (k) { return box.querySelector('[data-i=' + k + ']'); }, warn = function (t) { box.querySelector('[data-w]').textContent = t; };
      var put = function (L, w) { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) { return warn('저장하지 못했어요'); } find(w); };
      var rest = function () { return get().filter(function (y) { return !(x && y.n === x.n && y.t === x.t); }); };
      var save = function () {
        var n = g('n').value.trim(), t = g('t').value.trim(), m = g('m').value.trim();
        if (!n) { warn('이름을 적어 주세요'); return g('n').focus(); }
        if (!/\d{3}/.test(t)) { warn('번호를 적어 주세요'); return g('t').focus(); }
        if (/^01\d{8,9}$/.test(t)) t = t.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3');
        var y = { n: n, t: t, m: m, u: 1 }; if (x) y.o = x.o || x.t;
        put(rest().concat(y), n);
      };
      box.querySelector('[data-ok]').onclick = save;
      box.querySelector('[data-no]').onclick = function () { find(word); };
      if (x) { var d = box.querySelector('[data-del]'); d.onclick = function () { if (d.textContent === '삭제') { d.textContent = '정말 삭제'; return; } put(rest(), word); }; }
      Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (i) { i.onkeydown = function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); save(); } }; });
      g('n').focus();
    }
    function load(msg) {
      var has = get().length;
      box.innerHTML = '<div style="display:flex;align-items:center;margin-bottom:6px"><b style="color:' + C + ';flex:1">전화번호 넣기</b>' + (has ? '<span data-bk style="color:#888;font-size:11px;text-decoration:underline;cursor:pointer">돌아가기</span>' : '') + '</div>' +
        '<div data-d tabindex="0" style="border:2px dashed ' + C + ';border-radius:8px;padding:14px 8px;text-align:center;line-height:1.7;color:#555;cursor:pointer;outline:none">' + (msg ? '<span style="color:#c62828">' + esc(msg) + '</span><br>' : '') + '<b style="color:' + C + '">업무일지 엑셀을 여기에 끌어다 놓으세요</b> (누르면 파일 고르기)<br>전화 시트에서 번호만 읽어 이 PC에 저장해요. 비밀번호·계좌는 빼요.</div><textarea data-t placeholder="또는 여기를 누르고 Ctrl+V (전화 시트 전체 복사, 또는 이름·번호·메모 목록)" style="display:block;width:100%;height:52px;box-sizing:border-box;margin:6px 0 0;padding:6px 8px;border:1px solid #d8cfe2;border-radius:6px;resize:none;font:12px ' + F + '"></textarea><input data-f type="file" accept=".xls,.xlsx,.xlsm,.txt" style="display:none">';
      var d = box.querySelector('[data-d]'), f = box.querySelector('[data-f]');
      if (has) box.querySelector('[data-bk]').onclick = function () { find(); };
      d.onclick = function () { f.click(); };
      f.onchange = function () { if (f.files[0]) file(f.files[0]); };
      d.ondragover = function (e) { e.preventDefault(); d.style.background = '#f5effa'; }; d.ondragleave = function () { d.style.background = ''; };
      d.ondrop = function (e) { e.preventDefault(); e.stopPropagation(); if (e.dataTransfer.files[0]) file(e.dataTransfer.files[0]); };
      var t = box.querySelector('[data-t]');
      t.onpaste = d.onpaste = function (e) {
        e.preventDefault(); var v = (e.clipboardData || D.defaultView.clipboardData).getData('text');
        if (!v.trim()) return load('복사된 글자가 없어요 (캡처한 그림이 복사돼 있을 수 있어요). 번호 목록을 다시 복사해 주세요');
        check(fromText(v), v);
      };
      t.oninput = function () { if (t.value.trim()) check(fromText(t.value), t.value); };
      t.focus();
    }
    async function file(x) {
      box.querySelector('[data-d]').textContent = '읽는 중…';
      try {
        if (/\.txt$/i.test(x.name)) { var tx = await x.text(); return check(fromText(tx), tx); }
        var X = await lib(D), wb = X.read(new Uint8Array(await x.arrayBuffer()), { type: 'array', sheets: '전화' }), ws = wb.Sheets['전화'];
        if (!ws) return load("'전화' 시트가 없는 파일이에요");
        ws['!ref'] = 'A1:L300';
        check(parse(X.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '', blankrows: true })));
      } catch (e) { load(e.message || '파일을 못 읽었어요'); }
    }
    function check(L, raw) { // 저장 전 확인: 뺄 것은 ✕. 직접 추가·수정한 번호는 그대로 남김
      var mine = get().filter(function (y) { return y.u; });
      if (!L.length) return load(raw ? '붙여넣은 내용에 전화번호가 없어요. 지금 복사된 것: "' + raw.trim().slice(0, 12) + '…"' : '전화 시트에서 번호를 못 찾았어요');
      L = L.filter(function (y) { return !mine.some(function (z) { return z.t === y.t || z.o === y.t; }); });
      box.innerHTML = '<div style="margin-bottom:6px"><b style="color:' + C + '">번호 <span data-n></span>개를 찾았어요</b><br><span style="color:#888;font-size:11px">저장하기 전에 봐 주세요. 필요 없는 것은 ✕를 누르면 빠져요.' + (mine.length ? ' 직접 넣은 ' + mine.length + '개는 그대로 남아요.' : '') + '</span></div><div data-l style="max-height:220px;overflow-y:auto"></div><div style="display:flex;justify-content:flex-end;gap:6px;margin-top:8px">' + btn('data-no', '취소') + (get().length ? btn('data-ok', '전체 바꾸기') + btn('data-plus', '기존에 더하기', 1) : btn('data-ok', '이대로 저장', 1)) + '</div>';
      var l = box.querySelector('[data-l]');
      var draw = function () { var y = l.scrollTop; box.querySelector('[data-n]').textContent = L.length; l.innerHTML = L.map(function (x, i) { return line(x, '<span data-k="' + i + '" style="color:#c62828;padding:0 6px;cursor:pointer">✕</span>'); }).join(''); l.scrollTop = y; };
      draw();
      l.onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) { L.splice(+b.dataset.k, 1); draw(); } };
      box.querySelector('[data-no]').onclick = function () { if (get().length) find(); else load(); };
      // 더하기: 지금 번호는 두고 없는 것만 넣음. 직접 넣은 것(u: 1)으로 쳐서 나중에 엑셀을 다시 넣어도 남음
      var pl = box.querySelector('[data-plus]'); if (pl) pl.onclick = function () {
        var old = get(), add = L.filter(function (y) { return !old.some(function (z) { return z.n === y.n && z.t === y.t; }); }).map(function (y) { return { n: y.n, t: y.t, m: y.m, u: 1 }; });
        try { localStorage.setItem(KEY, JSON.stringify(old.concat(add))); } catch (e) { return load('저장하지 못했어요'); }
        find();
      };
      box.querySelector('[data-ok]').onclick = function () { try { localStorage.setItem(KEY, JSON.stringify(L.concat(mine))); } catch (e) { return load('저장하지 못했어요'); } find(); };
    }
    find();
  };
  window.sewonPhone.parse = parse;
})();
