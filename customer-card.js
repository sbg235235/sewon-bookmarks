// 고객 카드 등록 (폰 메뉴용, PC에서도 동작)
// 카드 글씨를 아이폰 라이브 텍스트로 복사해 붙여넣거나 직접 입력
// 구매 고객 → 세원 신규 고객 등록 / 비구매 고객 → 업무일지 '비구매' 시트에 붙여넣을 한 줄 복사
(async function () {
  var ID = 'sewon_card_reg';
  var C = '#5b2c83';
  var STAFF = ['김정미', '송예나', '허주현'];

  function frames(w, a) {
    a = a || [];
    try { a.push(w); } catch (e) {}
    try { for (var i = 0; i < w.frames.length; i++) frames(w.frames[i], a); } catch (e) {}
    return a;
  }
  var all = frames(window.top);
  var open = false;
  all.forEach(function (w) { try { var o = w.document.getElementById(ID); if (o) { o.remove(); open = true; } } catch (e) {} });
  if (open) return;
  var host = null, best = -1;
  all.forEach(function (w) {
    try {
      var d = w.document;
      if (!d.body || d.body.tagName !== 'BODY') return;
      var size = (w.innerWidth || 0) * (w.innerHeight || 0);
      if (w.frameElement && w.frameElement.tagName === 'IFRAME') size /= 100;
      if (/^mainframe$/i.test(w.name)) size *= 100;
      if (size > best) { best = size; host = w; }
    } catch (e) {}
  });
  host = host || window;
  var D = host.document;
  var BASE = host.location.origin + '/mulberry';

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var digits = function (s) { return String(s || '').replace(/\D/g, ''); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var now = new Date();
  var today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  var dec = async function (r) { return new TextDecoder('euc-kr').decode(await r.arrayBuffer()); };
  var lsGet = function (k, d) { try { return host.localStorage.getItem(k) || d; } catch (e) { return d; } };
  var lsSet = function (k, v) { try { host.localStorage.setItem(k, v); } catch (e) {} };
  var phoneFmt = function (h) { return h.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3'); };

  var P = D.createElement('div');
  P.id = ID;
  var inp = 'width:100%;box-sizing:border-box;font-size:16px;padding:9px;border:1px solid #cdbfdb;border-radius:8px;background:#fff';
  var lab = 'display:block;color:#666;font-size:13px;margin:10px 0 3px';
  P.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:#f6f2f9;overflow:auto;-webkit-overflow-scrolling:touch;' +
    'font:15px -apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#222';
  P.innerHTML =
    '<div style="position:sticky;top:0;background:' + C + ';color:#fff;padding:12px;padding-top:calc(12px + env(safe-area-inset-top));display:flex;align-items:center;z-index:2">' +
    '<b style="font-size:18px">고객 카드 등록</b><span style="flex:1"></span><button data-x style="border:0;background:none;color:#fff;font-size:26px;padding:0 6px">✕</button></div>' +
    '<div style="padding:12px;max-width:560px;margin:0 auto">' +
    '<div style="background:#fff;border-radius:10px;padding:12px;font-size:13px;color:#555;line-height:1.6">' +
    '아이폰 카메라로 카드를 비추고 오른쪽 아래 <b>텍스트 인식</b> 아이콘 → <b>전체 복사</b> → 아래 칸에 붙여넣으면 이름·연락처·생년월일이 채워져요. 손글씨가 틀리게 읽히면 아래 칸에서 고쳐 주세요.</div>' +
    '<button data-cam style="width:100%;margin-top:10px;font-size:18px;padding:14px;border:0;border-radius:10px;background:' + C + ';color:#fff;font-weight:bold">📷 카드 찍기</button>' +
    '<input data-camf type="file" accept="image/*" capture="environment" style="display:none">' +
    '<div data-ocrmsg style="color:#555;font-size:13px;margin-top:6px"></div>' +
    '<img data-shot style="display:none;width:100%;margin-top:8px;border-radius:10px;background:#fff" alt="">' +
    '<textarea data-paste placeholder="또는 라이브 텍스트로 복사한 글을 여기에 붙여넣기" style="' + inp + ';height:70px;margin-top:10px"></textarea>' +
    '<label style="' + lab + '">이름</label><input data-f="name" style="' + inp + '">' +
    '<label style="' + lab + '">연락처</label><input data-f="hp" inputmode="tel" placeholder="010-0000-0000" style="' + inp + '">' +
    '<label style="' + lab + '">생년월일</label><input data-f="birth" inputmode="numeric" placeholder="880923 또는 19880923" style="' + inp + '">' +
    '<div style="display:flex;gap:14px;align-items:center;margin-top:10px;flex-wrap:wrap">' +
    '<label><input type="radio" name="' + ID + '_sex" value="0" checked> 여자</label><label><input type="radio" name="' + ID + '_sex" value="1"> 남자</label>' +
    '<label><input type="checkbox" data-lunar> 음력</label><label><input type="checkbox" data-sms checked> SMS 동의</label></div>' +

    '<div style="background:#fff;border-radius:10px;padding:12px;margin-top:14px">' +
    '<b style="color:' + C + '">구매 고객 → 세원 등록</b>' +
    '<div style="color:#777;font-size:13px;margin-top:4px">같은 이름·연락처 고객이 이미 있으면 등록하지 않고 알려 줘요.</div>' +
    '<button data-reg style="width:100%;margin-top:10px;font-size:17px;padding:12px;border:0;border-radius:10px;background:' + C + ';color:#fff;font-weight:bold">세원에 고객 등록</button>' +
    '<div data-regmsg style="margin-top:8px;font-size:14px;line-height:1.6"></div></div>' +

    '<div style="background:#fff;border-radius:10px;padding:12px;margin-top:12px">' +
    '<b style="color:' + C + '">비구매 고객 → 엑셀 (업무일지 비구매 시트)</b>' +
    '<label style="' + lab + '">담당자</label><select data-f="staff" style="' + inp + '">' + STAFF.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select>' +
    '<label style="' + lab + '">신규 / 기존</label><select data-f="kind" style="' + inp + '"><option>신규</option><option>기존</option></select>' +
    '<label style="' + lab + '">관심상품</label><input data-f="item" style="' + inp + '">' +
    '<label style="' + lab + '">비고</label><input data-f="note" style="' + inp + '">' +
    '<label style="' + lab + '"><input type="checkbox" data-bnote checked> 비고 끝에 생년월일 붙이기</label>' +
    '<button data-copy style="width:100%;margin-top:10px;font-size:17px;padding:12px;border:1px solid ' + C + ';border-radius:10px;background:#f3eef7;color:' + C + ';font-weight:bold">엑셀 한 줄 복사</button>' +
    '<div style="color:#777;font-size:13px;margin-top:6px">비구매 시트 A열 빈 칸을 누르고 붙여넣기 (방문날짜~비고 10칸)</div>' +
    '<textarea data-row readonly style="' + inp + ';height:60px;margin-top:6px;font:12px Consolas,monospace"></textarea></div>' +
    '<div style="height:40px"></div></div>';
  D.body.appendChild(P);
  var $ = function (s) { return P.querySelector(s); };
  var f = function (n) { return $('[data-f="' + n + '"]'); };
  $('[data-x]').onclick = function () { P.remove(); };
  f('staff').value = lsGet('sewon_card_staff', '송예나');
  f('staff').onchange = function () { lsSet('sewon_card_staff', f('staff').value); row(); };

  // 붙여넣은 글에서 이름·연락처·생년월일 찾기
  function parse(t) {
    var r = {};
    var m = t.match(/01[016789][\s.\-]*\d{3,4}[\s.\-]*\d{4}/);
    if (m) { r.hp = digits(m[0]); t = t.replace(m[0], ' '); }
    var b = t.match(/(?:19|20)\d{2}[\s.\-\/년]*\d{1,2}[\s.\-\/월]*\d{1,2}/) || t.match(/(?<!\d)\d{6}(?!\d)/);
    if (b) { r.birth = digits(b[0]); t = t.replace(b[0], ' '); }
    var nm = t.match(/(?:이름|NAME)\s*\)?\s*[:：]?\s*([가-힣](?:\s?[가-힣]){1,4})/i);
    var sn = t.match(/(?:성|SURNAME)\s*\)\s*[:：]?\s*([가-힣])(?![가-힣])/i);
    if (nm) r.name = (sn && nm[1].replace(/\s/g, '').length <= 2 ? sn[1] : '') + nm[1].replace(/\s/g, '');
    else {
      var words = t.replace(/호칭|이름|성함|주소|도시|국가|우편번호|휴대폰|번호|이메일|생년월일|동의함|동의하지|않음|서명|날짜|귀사가|본인의|개인|정보를|수집|이용|및|제공하는|것에|동의합니다|자세한|약관은|멀버리|공식|홈페이지를|확인해주세요|고객/g, ' ')
        .match(/[가-힣](?:\s?[가-힣]){1,4}/g) || [];
      if (words.length) r.name = words[0].replace(/\s/g, '');
    }
    return r;
  }
  $('[data-paste]').addEventListener('input', function () {
    var r = parse(this.value);
    if (r.name) f('name').value = r.name;
    if (r.hp) f('hp').value = phoneFmt(r.hp);
    if (r.birth) f('birth').value = r.birth;
    row();
  });

  // 카드 찍기: 사진을 화면에 띄우고 글씨 인식(Tesseract, 한글+영어)으로 칸 채우기. 손글씨라 틀릴 수 있어 사진을 보며 고침
  function loadScript(src) {
    return new Promise(function (res, rej) {
      if (host.Tesseract) return res();
      var sc = D.createElement('script'); sc.src = src; sc.onload = res; sc.onerror = function () { rej(new Error('글씨 인식 도구를 못 불러왔어요')); };
      D.head.appendChild(sc);
    });
  }
  function shrink(file) {
    return new Promise(function (res, rej) {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, 1600 / Math.max(im.width, im.height));
        var cv = D.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        var g = cv.getContext('2d'); g.filter = 'grayscale(1) contrast(1.4)'; g.drawImage(im, 0, 0, cv.width, cv.height);
        res(cv.toDataURL('image/jpeg', 0.92));
      };
      im.onerror = function () { rej(new Error('사진을 못 열었어요')); };
      im.src = URL.createObjectURL(file);
    });
  }
  $('[data-cam]').onclick = function () { $('[data-camf]').click(); };
  $('[data-camf]').onchange = async function () {
    var file = this.files && this.files[0]; this.value = '';
    if (!file) return;
    var om = $('[data-ocrmsg]'), shot = $('[data-shot]');
    shot.src = URL.createObjectURL(file); shot.style.display = 'block';
    try {
      om.textContent = '글씨 읽는 중… (처음 한 번은 30초쯤 걸려요)';
      var url = await shrink(file);
      await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
      var r = await host.Tesseract.recognize(url, 'kor+eng', { logger: function (m) {
        if (m.status === 'recognizing text') om.textContent = '글씨 읽는 중… ' + Math.round(m.progress * 100) + '%';
      } });
      var text = r.data.text || '';
      var p = parse(text);
      if (p.name) f('name').value = p.name;
      if (p.hp) f('hp').value = phoneFmt(p.hp);
      if (p.birth) f('birth').value = p.birth;
      row();
      var got = ['name', 'hp', 'birth'].filter(function (k) { return p[k]; }).length;
      om.innerHTML = got ? '<b style="color:#1a7f37">' + got + '칸 채웠어요</b> · 손글씨라 틀릴 수 있으니 사진과 꼭 비교해 주세요' :
        '<b style="color:#c62828">손글씨를 못 읽었어요</b> · 사진을 보고 직접 넣어 주세요';
      om.scrollIntoView({ block: 'nearest' });
    } catch (e) { om.textContent = '오류: ' + (e.message || e) + ' · 사진을 보고 직접 넣어 주세요'; }
  };

  function birth8() {
    var b = digits(f('birth').value);
    if (b.length === 6) b = (+b.slice(0, 2) > +String(now.getFullYear()).slice(2) ? '19' : '20') + b;
    return b.length === 8 ? b : '';
  }
  function row() {
    var b = digits(f('birth').value);
    var note = f('note').value.trim();
    if ($('[data-bnote]').checked && b) note = (note ? note + ' ' : '') + '생년월일 ' + (b.length === 8 ? b.slice(2) : b);
    var hp = digits(f('hp').value);
    var v = [today, f('name').value.trim(), hp ? phoneFmt(hp) : '', f('staff').value, '', '', '', f('kind').value, f('item').value.trim(), note];
    $('[data-row]').value = v.map(function (s) { return String(s).replace(/[\t\r\n]+/g, ' '); }).join('\t');
  }
  ['name', 'hp', 'birth', 'kind', 'item', 'note'].forEach(function (n) { f(n).addEventListener('input', row); f(n).addEventListener('change', row); });
  $('[data-bnote]').onchange = row;
  row();

  $('[data-copy]').onclick = async function () {
    row();
    var t = $('[data-row]').value, ok = false;
    try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {}
    if (!ok) { var a = $('[data-row]'); a.focus(); a.select(); try { ok = D.execCommand('copy'); } catch (e) {} }
    this.textContent = ok ? '복사했어요 ✓' : '아래 칸을 길게 눌러 복사해 주세요';
    var b = this; setTimeout(function () { b.textContent = '엑셀 한 줄 복사'; }, 2000);
  };

  // 세원은 EUC-KR이라 한글을 EUC-KR로 바꿔서 보냄 (세원 페이지를 숨은 창에 열어 브라우저가 인코딩하게 함)
  var encDoc = null;
  function encFrame() {
    if (encDoc) return Promise.resolve(encDoc);
    return new Promise(function (res, rej) {
      var fr = D.createElement('iframe');
      fr.style.display = 'none';
      fr.src = BASE + '/00_Common/lib/CommInfoPrcs.asp?mode=none';
      var t = setTimeout(function () { rej(new Error('인코딩 준비 실패')); }, 15000);
      fr.onload = function () {
        clearTimeout(t);
        try {
          var d = fr.contentDocument;
          if (!/euc-kr/i.test(d.characterSet)) throw new Error('세원 문자 설정이 ' + d.characterSet);
          encDoc = d; res(d);
        } catch (e) { rej(e); }
      };
      P.appendChild(fr);
    });
  }
  async function formBody(obj) {
    var d = await encFrame();
    var a = d.createElement('a');
    a.href = BASE + '/x?' + Object.keys(obj).map(function (k) { return k + '=' + String(obj[k]).replace(/[&=+#%]/g, ''); }).join('&');
    return a.search.slice(1);
  }
  async function post(path, obj) {
    var r = await fetch(BASE + path, { method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: await formBody(obj) });
    return dec(r);
  }
  function splitArgs(s) {
    var out = [], cur = '', q = null;
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (q) { if (c === q) q = null; else cur += c; }
      else if (c === "'" || c === '"') q = c;
      else if (c === ',') { out.push(cur.trim()); cur = ''; }
      else cur += c;
    }
    out.push(cur.trim());
    return out;
  }
  async function findCust(q) {
    var h = await post('/00_Common/Popup/Pop_CustPoint.asp?mode=search', { ps_cust: q });
    var list = [], m, re = /SetValue\(((?:\s*(?:'[^']*'|"[^"]*"|[^,'"()]+)\s*,?)+)\)/g;
    while ((m = re.exec(h))) {
      var a = splitArgs(m[1]);
      if (a.length < 7 || /^p_/.test(a[0])) continue;
      list.push({ code: a[0], name: a[1], hp: a[3], birth: a[6], shop: a[5] });
    }
    return list;
  }
  var sameHp = function (c, hp) { var n = digits(c.hp); if (!n) return false; return /\*/.test(c.hp) ? n.slice(0, 3) === hp.slice(0, 3) && n.slice(-4) === hp.slice(-4) : n === hp; };

  var busy = false;
  $('[data-reg]').onclick = async function () {
    if (busy) return;
    var msg = $('[data-regmsg]'), say = function (h, col) { msg.style.color = col || '#333'; msg.innerHTML = h; };
    var name = f('name').value.replace(/\s/g, ''), hp = digits(f('hp').value), b = birth8();
    if (!/^[가-힣A-Za-z]{2,10}$/.test(name)) return say('이름을 확인해 주세요', '#c62828');
    if (!/^01[016789]\d{7,8}$/.test(hp)) return say('연락처를 확인해 주세요', '#c62828');
    if (!b) return say('생년월일을 6자리나 8자리로 넣어 주세요', '#c62828');
    var sex = (P.querySelector('input[name="' + ID + '_sex"]:checked') || {}).value || '0';
    var lunar = $('[data-lunar]').checked ? '1' : '0', sms = $('[data-sms]').checked ? 'Y' : 'N';
    busy = true;
    try {
      say('기존 고객인지 확인 중…');
      var found = (await findCust(name)).filter(function (c) { return sameHp(c, hp); });
      if (found.length) return say('이미 등록된 고객이에요 · ' + esc(found[0].name) + ' (' + esc(found[0].code) + ') ' + esc(found[0].hp) + ' / 생일 ' + esc(found[0].birth), '#b26a00');
      var line = name + ' / ' + phoneFmt(hp) + ' / ' + b.slice(0, 4) + '.' + b.slice(4, 6) + '.' + b.slice(6) + (lunar === '1' ? '(음력)' : '') +
        ' / ' + (sex === '1' ? '남' : '여') + ' / SMS ' + sms;
      if (!host.confirm('세원에 신규 고객으로 등록할까요?\n\n' + line)) return say('등록하지 않았어요');
      say('등록 중…');
      var res = await post('/00_Common/popup/Pop_CustReg_PRCS.asp', {
        txt_cuscardno: '', txt_cusname: name, txt_cussex: sex, txt_year: b.slice(0, 4), txt_month: b.slice(4, 6), txt_day: b.slice(6, 8),
        txt_birthgubun: lunar, txt_hp1: hp.slice(0, 3), txt_hp2: hp.slice(3, -4), txt_hp3: hp.slice(-4), txt_email: '', txt_sms: sms, sel_national: 'KR'
      });
      var alertMsg = (res.match(/alert\(\s*["']([^"']*)["']/) || [])[1] || '';
      await new Promise(function (r) { setTimeout(r, 800); });
      var after = (await findCust(name)).filter(function (c) { return sameHp(c, hp); });
      if (after.length) say('✓ 등록 완료 · ' + esc(after[0].name) + ' (' + esc(after[0].code) + ')' + (alertMsg ? ' [' + esc(alertMsg) + ']' : ''), '#1a7f37');
      else say('등록 후 조회에서 못 찾았어요' + (alertMsg ? ' [세원: ' + esc(alertMsg) + ']' : '') + ' · PC 세원에서 확인해 주세요', '#c62828');
    } catch (e) {
      say('오류: ' + esc(e.message || e) + ' · 세원 로그인 상태를 확인해 주세요', '#c62828');
    } finally { busy = false; }
  };
})();
