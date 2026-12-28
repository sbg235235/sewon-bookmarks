// 전달사항: 카톡·메일로 온 안내를 사진과 함께 모아 두고 검색 (세원 메뉴 맨 위 '전달사항')
// 내용과 사진은 이 PC 브라우저(IndexedDB sewon_notice)에만 저장. 이 코드(공개 저장소)에 내용을 적지 말 것
(async function () {
  var ID = 'sewon_notice', C = '#6b3d8f', CATS = ['롯데', '본사', '행사', '교육', '기타'], F = '"Malgun Gothic",sans-serif';
  function frames(w, a) { a = a || []; try { a.push(w); for (var i = 0; i < w.frames.length; i++) frames(w.frames[i], a); } catch (e) {} return a; }
  var host = null, best = -1;
  frames(window.top).forEach(function (w) {
    try {
      var o = w.document.getElementById(ID); if (o) o.remove();
      if (!w.document.body || w.document.body.tagName !== 'BODY' || (w.frameElement && w.frameElement.tagName === 'IFRAME')) return;
      var s = (w.innerWidth || 0) * (w.innerHeight || 0); if (s > best) { best = s; host = w; }
    } catch (e) {}
  });
  host = host || window;
  var D = host.document, P = D.createElement('div'), I = '#' + ID;
  P.id = ID; P.tabIndex = -1;
  P.style.cssText = 'position:fixed;top:16px;right:10px;width:640px;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);box-sizing:border-box;overflow:auto;z-index:2147483646;background:#fff;outline:none;' +
    'border:2px solid ' + C + ';border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:13px ' + F + ';color:#222';
  P.innerHTML = '<style>' +
    I + ' button{height:28px;padding:0 10px;border:1px solid ' + C + ';border-radius:6px;background:#f5effa;color:' + C + ';font:bold 12px ' + F + ';white-space:nowrap;cursor:pointer}' + I + ' button.m{background:' + C + ';color:#fff}' +
    I + ' .bt{display:flex;gap:6px;margin-top:10px}' + I + ' .bt button{flex:1 1 0;height:38px;padding:0 4px}' +
    I + ' .ch{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0}' + I + ' .ch button{height:26px;border-color:#d8cfe2;border-radius:13px;background:#fff;font-weight:normal;color:#666}' + I + ' .ch button.on{background:' + C + ';border-color:' + C + ';color:#fff}' +
    I + ' input[type=text],' + I + ' input[type=date],' + I + ' textarea{box-sizing:border-box;border:1px solid #d8cfe2;border-radius:6px;padding:0 8px;height:28px;font:13px ' + F + ';min-width:0}' + I + ' textarea{width:100%;height:120px;padding:6px 8px;line-height:1.6;resize:vertical}' +
    I + ' .it{border-bottom:1px solid #eee}' + I + ' .hd{display:flex;gap:8px;align-items:center;padding:9px 2px;cursor:pointer}' + I + ' .hd:hover{background:#faf7fc}' + I + ' .hd b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' + I + ' .it.op .hd b{white-space:normal}' +
    I + ' .g{color:#888;font-size:12px;white-space:nowrap}' + I + ' .tg{flex:none;padding:1px 7px;border-radius:9px;background:#f5effa;color:' + C + ';font-size:11px;white-space:nowrap}' + I + ' .du{flex:none;font-size:12px;font-weight:bold;color:#c62828;white-space:nowrap}' +
    I + ' .bd{padding:0 2px 10px}' + I + ' .mm{white-space:pre-wrap;word-break:break-word;line-height:1.6;margin-bottom:8px}' +
    I + ' .im{display:flex;flex-wrap:wrap;gap:6px}' + I + ' .im span{position:relative}' + I + ' .im img{display:block;height:110px;max-width:180px;object-fit:cover;object-position:top;border:1px solid #d8cfe2;border-radius:6px;cursor:pointer}' +
    I + ' .im i{position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:10px;background:rgba(0,0,0,.6);color:#fff;font:bold 12px/20px ' + F + ';text-align:center;cursor:pointer}' +
    I + ' .dr{border:2px dashed #d8cfe2;border-radius:8px;padding:14px;text-align:center;color:#888;line-height:1.7;margin:8px 0;cursor:pointer}' + I + '.over .dr{background:#f5effa;border-color:' + C + '}' + I + ' .er{color:#c62828;margin-top:8px}' + I + ' .lk{color:#888;font-size:12px;text-decoration:underline;cursor:pointer}' +
    I + ' .big{position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;cursor:zoom-out}' + I + ' .big img{max-width:96%;max-height:94%;background:#fff}' +
    '</style><div style="background:' + C + ';color:#fff;padding:8px 12px;display:flex;align-items:center"><b style="font-size:14px;flex:1">전달사항</b><button data-m title="세원 메뉴" style="height:24px;margin-right:12px;border:1px solid #cdb9dd;border-radius:12px;background:none;color:#fff;font-weight:normal">메뉴</button><span data-x style="cursor:pointer;font-size:18px">✕</span></div>' +
    '<div data-b style="padding:10px 12px 12px"></div><input data-f type="file" accept="image/*" multiple style="display:none"><input data-r type="file" accept=".json" style="display:none">';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); }, B = $('[data-b]');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var ymd = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var today = ymd(new Date()), md = function (s) { return (s.slice(0, 4) === today.slice(0, 4) ? '' : s.slice(2, 4) + '/') + +s.slice(5, 7) + '/' + +s.slice(8, 10) + '(' + '일월화수목금토'.charAt(new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).getDay()) + ')'; };
  var gap = function (s) { return Math.round((Date.UTC(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)) - Date.UTC(+today.slice(0, 4), today.slice(5, 7) - 1, +today.slice(8, 10))) / 864e5); };

  // 분류 자동 고르기: 제목(없으면 메모 첫 줄)에 있는 말을 더 크게 침. 직접 누르면 그 뒤로는 안 바꿈
  var RULE = [['교육', /교육|트레이닝|이수|러닝|수강|강의/g, 1.5], ['행사', /프로모션|사은|상품권|할인|세일|시즌\s*오프|마크다운|이벤트|행사|무이자/g, 1.5],
    ['본사', /본사|엠바고|런칭|론칭|컬렉션|신상품|바잉|LNY|멀버리|mulberry|가격 ?인상|재고 ?실사|RT\b/gi, 1], ['롯데', /롯데|백화점|점내|전광판|DID|키오스크|휴점|영업 ?시간|주차|파트너|층|매장 ?점검|소방/gi, 1]];
  var guess = function (t, m) {
    t = t.trim(); m = m.trim(); if (!t) { t = m.split('\n')[0]; m = m.slice(t.length); }
    var top = '기타', max = 0, uniq = function (x, re) { var o = {}; (x.match(re) || []).forEach(function (w) { o[w.toLowerCase()] = 1; }); return Object.keys(o).length; };
    RULE.forEach(function (r) { var n = (uniq(t, r[1]) * 3 + Math.min(3, uniq(m, r[1]))) * r[2]; if (n > max) { max = n; top = r[0]; } }); return top;
  };
  var full = function (s) { return s + '(' + '일월화수목금토'.charAt(new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).getDay()) + ')'; };

  // 저장소
  var db; try {
    db = await new Promise(function (ok, no) { var r = indexedDB.open('sewon_notice', 1); r.onupgradeneeded = function () { r.result.createObjectStore('n', { keyPath: 'id' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; });
  } catch (e) { B.innerHTML = '<div class="er">이 브라우저에 저장할 수 없어요. 시크릿 창이면 일반 창에서 열어 주세요.</div>'; $('[data-x]').onclick = function () { P.remove(); }; return; }
  var tx = function (mode, fn) { return new Promise(function (ok, no) { var t = db.transaction('n', mode), q = fn(t.objectStore('n')); t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); };

  var L = [], cat = '', q = '', open = 0, ed = null, urls = [], err = '', sure = '';
  var url = function (b) { var u = URL.createObjectURL(b); urls.push(u); return u; };
  var load = async function () { L = await tx('readonly', function (s) { return s.getAll(); }); };
  var blank = function () { return { id: 0, date: ymd(new Date()), title: '', cat: cat || '기타', auto: !cat, due: '', memo: '', imgs: [] }; };
  var dirty = function () { return ed && (ed.title.trim() || ed.memo.trim() || ed.imgs.length) && !ed.same; };

  // 사진: 큰 것만 글자가 읽히는 크기(긴 쪽 2000px)로 줄여 저장
  async function shrink(f) {
    var im = new Image(), u = URL.createObjectURL(f);
    try {
      await new Promise(function (ok, no) { im.onload = ok; im.onerror = no; im.src = u; });
      var k = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)); if (k === 1 && f.size < 6e5) return f;
      var c = D.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      var b = await new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', .88); }); return b && (k < 1 || b.size < f.size) ? b : f;
    } finally { URL.revokeObjectURL(u); }
  }
  async function add(files) {
    files = Array.prototype.filter.call(files || [], function (f) { return f && /^image\//.test(f.type); }); if (!files.length) return;
    if (!ed) ed = blank(); else keep();
    var me = ed; err = '';
    for (var i = 0; i < files.length; i++) try { me.imgs.push(await shrink(files[i])); me.same = false; } catch (e) { err = '사진 한 장을 읽지 못했어요. 다시 복사해 주세요.'; }
    if (ed === me) draw();
  }
  function keep() { ['title', 'due', 'memo'].forEach(function (k) { var o = B.querySelector('[data-k=' + k + ']'); if (o && o.value !== ed[k]) { ed[k] = o.value; ed.same = false; } }); if (ed.auto) ed.cat = guess(ed.title, ed.memo); }

  function list() {
    var w = q.toLowerCase().split(/\s+/).filter(Boolean);
    var A = L.filter(function (n) { var t = (n.title + ' ' + n.memo + ' ' + n.cat + ' ' + n.date).toLowerCase(); return (!cat || n.cat === cat) && w.every(function (x) { return t.indexOf(x) >= 0; }); });
    A.sort(function (a, b) { var x = a.due && a.due >= today, y = b.due && b.due >= today; return x && y ? (a.due < b.due ? -1 : a.due > b.due ? 1 : b.id - a.id) : x ? -1 : y ? 1 : a.date === b.date ? b.id - a.id : a.date < b.date ? 1 : -1; });
    return A.length ? A.map(function (n) {
      var g = n.due ? gap(n.due) : -1, op = open === n.id;
      return '<div class="it' + (op ? ' op' : '') + '"><div class="hd" data-o="' + n.id + '"><span class="g">' + md(n.date) + '</span><span class="tg">' + esc(n.cat) + '</span><b>' + esc(n.title) + '</b>' +
        (n.imgs.length ? '<span class="g">사진 ' + n.imgs.length + '</span>' : '') + (g >= 0 ? '<span class="du">' + (g ? 'D-' + g : '오늘') + '까지</span>' : '') + '</div>' +
        (op ? '<div class="bd">' + '<div class="g" style="margin-bottom:6px">입력일 ' + full(n.date) + (n.due ? ' · 마감 ' + full(n.due) : '') + '</div>' + (n.memo ? '<div class="mm">' + esc(n.memo) + '</div>' : '') +
          '<div class="im">' + n.imgs.map(function (b, i) { return '<span><img data-z="' + i + '" src="' + url(b) + '"></span>'; }).join('') + '</div>' +
          '<div style="display:flex;gap:6px;margin-top:8px"><button data-a="copy">글 복사</button><button data-a="edit">고치기</button><button data-a="del">' + (sure === 'del' + n.id ? '정말 삭제' : '삭제') + '</button></div></div>' : '') + '</div>';
    }).join('') : '<div style="padding:26px 0;text-align:center;color:#888;line-height:1.8">' + (L.length ? '찾는 내용이 없어요' : '아직 적은 내용이 없어요<br>카톡 사진을 복사해서 여기서 바로 <b>Ctrl+V</b> 하세요') + '</div>';
  }
  function draw() {
    urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = [];
    if (ed) {
      B.innerHTML = '<b style="color:' + C + '">' + (ed.id ? '고치기' : '새 전달사항') + '</b> <span class="g">입력일 ' + full(ed.date) + (ed.id ? '' : ' · 자동 기록') + '</span>' +
        '<div class="dr" data-a="pick">사진은 여기서 <b>Ctrl+V</b> · 여러 장이면 한 장씩 이어서 붙여넣기<br>파일을 끌어다 놓거나, 눌러서 골라도 돼요</div>' +
        '<div class="im">' + ed.imgs.map(function (b, i) { return '<span><img data-z="' + i + '" src="' + url(b) + '"><i data-d="' + i + '" title="사진 빼기">✕</i></span>'; }).join('') + '</div>' +
        '<input type="text" data-k="title" placeholder="제목 (안 적으면 자동으로 넣어요)" value="' + esc(ed.title) + '" style="width:100%;height:32px;margin-top:8px">' +
        '<div class="ch">' + CATS.map(function (c) { return '<button data-c="' + c + '"' + (ed.cat === c ? ' class="on"' : '') + '>' + c + '</button>'; }).join('') + (ed.auto ? '<span class="g" style="align-self:center">자동</span>' : '') + '<label class="g" style="display:flex;align-items:center;gap:6px;margin-left:auto">마감일(있을 때만) <input type="date" data-k="due" value="' + esc(ed.due) + '"></label></div>' +
        '<textarea data-k="memo" placeholder="메모 (사진 속 글자는 검색이 안 되니, 중요한 말은 여기에 적어 주세요)">' + esc(ed.memo) + '</textarea>' +
        (err ? '<div class="er">' + err + '</div>' : '') + '<div class="bt"><button class="m" data-a="save">저장</button><button data-a="cancel">' + (sure === 'cancel' ? '저장 안 하고 닫기' : '취소') + '</button></div>';
      B.oninput = function () { if (!ed || !ed.auto) return; keep(); B.querySelectorAll('[data-c]').forEach(function (b) { b.className = b.dataset.c === ed.cat ? 'on' : ''; }); }; // 적는 대로 분류 표시
      return;
    }
    B.innerHTML = '<div style="display:flex;gap:6px"><input type="text" data-q placeholder="검색 (예: 전광판, AI 라벨)" value="' + esc(q) + '" style="flex:1"><button class="m" data-a="new">+ 새로 적기</button></div>' +
      '<div class="ch">' + [''].concat(CATS).map(function (c) { return '<button data-c="' + c + '"' + (cat === c ? ' class="on"' : '') + '>' + (c || '전체') + '</button>'; }).join('') + '</div>' +
      (err ? '<div class="er" style="margin:0 0 8px">' + err + '</div>' : '') + '<div data-l>' + list() + '</div>' +
      '<div style="display:flex;gap:12px;margin-top:10px;align-items:center"><span class="g" style="flex:1;white-space:normal">이 PC의 이 브라우저에만 저장돼요 · ' + L.length + '건</span><span class="lk" data-a="backup">백업 받기</span><span class="lk" data-a="restore">백업 넣기</span></div>';
    B.querySelector('[data-q]').oninput = function () { q = this.value; B.querySelector('[data-l]').innerHTML = list(); };
  }
  function auto(m) { // 제목을 안 적으면 메모에서: 인사말·받는 사람 줄은 건너뛰고 첫 줄
    var A = m.split('\n').map(function (x) { return x.replace(/^[\s\-·•*▶■□※]+/, '').trim(); }).filter(Boolean);
    return (A.filter(function (x) { return !/^(안녕하|감사합니다|수고|좋은 (아침|하루)|(from|to|cc|sent|date|보낸 ?사람|받는 ?사람|날짜)\s*[:：])/i.test(x) && x.length > 3; })[0] || A[0] || '').slice(0, 80);
  }
  async function save() {
    keep(); var t = ed.title.trim(), m = ed.memo.trim();
    if (!t && m) t = auto(m); if (!t && ed.imgs.length) t = (ed.cat === '기타' ? '' : ed.cat + ' ') + '사진 ' + md(ed.date);
    if (!t) { err = '사진이나 메모를 넣어 주세요.'; draw(); return; }
    var n = { id: ed.id || Date.now(), date: ed.date, title: t, cat: ed.cat, due: ed.due, memo: m, imgs: ed.imgs };
    try { await tx('readwrite', function (s) { return s.put(n); }); } catch (e) { err = '저장하지 못했어요. PC 저장 공간이 부족한지 확인해 주세요.'; draw(); return; }
    ed = null; err = ''; sure = ''; open = n.id; q = ''; if (cat && cat !== n.cat) cat = ''; await load(); draw();
  }
  function copy(v) { var t = D.createElement('textarea'), ok = false; t.value = v; t.style.cssText = 'position:fixed;top:0;left:-999px'; D.body.appendChild(t); t.select(); try { ok = D.execCommand('copy'); } catch (e) {} t.remove(); return ok; }
  var b64 = function (b) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(b); }); };
  async function backup() {
    var out = []; for (var i = 0; i < L.length; i++) { var o = Object.assign({}, L[i]); o.imgs = []; for (var j = 0; j < L[i].imgs.length; j++) o.imgs.push(await b64(L[i].imgs[j])); out.push(o); }
    var a = D.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify({ app: 'sewon_notice', list: out })], { type: 'application/json' }));
    a.href = u; a.download = '전달사항_백업_' + today + '.json'; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 10000);
  }
  async function restore(f) {
    if (!f) return; var n = 0;
    try {
      var o = JSON.parse(await f.text()), ok = [], day = /^\d{4}-\d\d-\d\d$/; if (o.app !== 'sewon_notice') throw 0;
      for (var i = 0; i < o.list.length; i++) {
        var x = o.list[i]; if (typeof x.id !== 'number' || !day.test(x.date) || (x.due && !day.test(x.due))) throw 0;
        var im = []; for (var j = 0; j < x.imgs.length; j++) { var m = /^data:(image\/[\w.+-]+);base64,(.*)$/.exec(x.imgs[j]); if (!m) throw 0; var s = atob(m[2]), a = new Uint8Array(s.length); for (var k = 0; k < s.length; k++) a[k] = s.charCodeAt(k); im.push(new Blob([a], { type: m[1] })); }
        if (!L.some(function (y) { return y.id === x.id; })) ok.push({ id: x.id, date: x.date, title: String(x.title), cat: CATS.indexOf(x.cat) >= 0 ? x.cat : '기타', due: x.due || '', memo: String(x.memo || ''), imgs: im });
      }
      n = ok.length; await tx('readwrite', function (s) { ok.forEach(function (x) { s.put(x); }); }); err = n + '건을 넣었어요' + (o.list.length > n ? ' (이미 있는 ' + (o.list.length - n) + '건은 그대로 뒀어요)' : '');
    } catch (e) { err = '백업 파일을 읽지 못했어요. 전달사항_백업 파일인지 확인해 주세요.'; }
    await load(); draw();
  }

  B.onclick = async function (e) {
    var t = e.target, o = t.closest('[data-o]'), c = t.closest('[data-c]'), z = t.closest('[data-z]'), d = t.closest('[data-d]'), a = t.closest('[data-a]'), cur = L.filter(function (n) { return n.id === open; })[0];
    if (a) a = a.dataset.a; else if (!d && !z && !c && !o) return;
    var was = sure; sure = ''; if (!a) err = ''; if (ed) keep();
    if (d) { ed.imgs.splice(+d.dataset.d, 1); ed.same = false; draw(); }
    else if (z) { var big = D.createElement('div'); big.className = 'big'; big.innerHTML = '<img src="' + url((ed || cur).imgs[+z.dataset.z]) + '">'; big.onclick = function () { big.remove(); }; P.appendChild(big); }
    else if (c) { if (ed) { ed.cat = c.dataset.c; ed.auto = false; ed.same = false; } else cat = c.dataset.c; draw(); }
    else if (o) { open = open === +o.dataset.o ? 0 : +o.dataset.o; draw(); }
    else if (a === 'new') { ed = blank(); err = ''; draw(); B.querySelector('[data-k=title]').focus(); }
    else if (a === 'pick') $('[data-f]').click();
    else if (a === 'save') save();
    else if (a === 'cancel') { if (dirty() && was !== 'cancel') sure = 'cancel'; else { ed = null; err = ''; } draw(); }
    else if (a === 'edit') { ed = Object.assign({}, cur, { imgs: cur.imgs.slice(), same: true, auto: false }); err = ''; draw(); }
    else if (a === 'copy') { t.textContent = copy(cur.title + (cur.memo && cur.memo.split('\n')[0].trim() !== cur.title ? '\n' + cur.memo : cur.memo.slice(cur.memo.split('\n')[0].length))) ? '복사됨 ✓' : '복사 실패'; }
    else if (a === 'del') { if (was !== 'del' + cur.id) { sure = 'del' + cur.id; draw(); return; } await tx('readwrite', function (s) { return s.delete(cur.id); }); open = 0; await load(); draw(); }
    else if (a === 'backup') backup(); else if (a === 'restore') $('[data-r]').click();
  };
  $('[data-f]').onchange = function () { add(Array.prototype.slice.call(this.files)); this.value = ''; };
  $('[data-r]').onchange = function () { restore(this.files[0]); this.value = ''; };
  var off = false;
  if (!window.sewonMenu) $('[data-m]').style.display = 'none';
  var leave = function () { if (ed) keep(); if (dirty() && !off) { off = true; err = '저장하지 않은 내용이 있어요. 그냥 나가려면 한 번 더 누르세요.'; draw(); return false; } P.remove(); return true; };
  $('[data-x]').onclick = leave; $('[data-m]').onclick = function () { if (leave()) window.sewonMenu(); };
  function onPaste(e) { // 이 창이 떠 있으면 어디서 Ctrl+V 해도 사진을 받음. 글자는 평소처럼 적던 칸에 들어감
    if (!P.isConnected) { D.removeEventListener('paste', onPaste, true); return; }
    var f = Array.prototype.filter.call((e.clipboardData && e.clipboardData.files) || [], function (x) { return /^image\//.test(x.type); });
    if (f.length) { e.preventDefault(); e.stopPropagation(); add(f); }
  }
  D.addEventListener('paste', onPaste, true);
  P.addEventListener('dragover', function (e) { e.preventDefault(); P.classList.add('over'); });
  P.addEventListener('dragleave', function (e) { if (!P.contains(e.relatedTarget)) P.classList.remove('over'); });
  P.addEventListener('drop', function (e) { e.preventDefault(); P.classList.remove('over'); add(e.dataTransfer.files); });
  await load(); draw(); P.focus();
})();
