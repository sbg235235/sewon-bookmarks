// 같은 품번의 다른 컬러 + 같은 모델(다른 가죽) 찾기 — stock-gallery.js, phone-stock.js가 불러 씀
// 같은 모델 찾는 방법: ① groups.json에 직접 묶어 둔 품번 ② 판매 내역에서 모은 제품명이 같은 모델(가죽 이름 빼고 비교)
(function (G) {
  var RAW = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/';
  var CODE = /^[A-Z]{2}\d{4}\/[0-9A-Z]{3,8}$/;
  // 제품명 끝의 가죽·소재 단어를 떼어 모델명만 남김 (예: Mini Roxanne High Shine Leather → mini roxanne)
  var MAT = ('heavy grain high shine leather small classic scotchgrain scg glossy goat legacy nvt natural silky calf crinkled ' +
    'patent spongy tumbled suede nylon canvas eco recycled shiny printed embossed croc pebbled soft lux super velvet matte ' +
    'smooth vegetable tanned grained grainy oversized-patchwork patchwork mixed').split(' ');
  function modelKey(name) {
    var w = String(name || '').toLowerCase().replace(/[^a-z0-9가-힣\s]/g, ' ').split(/\s+/).filter(Boolean);
    while (w.length > 1 && MAT.indexOf(w[w.length - 1]) >= 0) w.pop();
    return w.length ? w.join(' ') : '';
  }
  var groupsP = null;
  function groups() {
    if (!groupsP) groupsP = fetch(RAW + 'groups.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
    return groupsP;
  }
  var dec = function (r) { return r.arrayBuffer().then(function (b) { return new TextDecoder('euc-kr').decode(b); }); };
  var num = function (s) { return +String(s || '').replace(/[^\d]/g, '') || 0; };
  var styleCache = {};
  function styles(base) {
    if (!styleCache[base]) styleCache[base] = fetch(location.origin + '/mulberry/00_Common/Popup/Pop_Style_Reg.asp?txt_styleno=' + encodeURIComponent(base) + '&sdate=', { credentials: 'include' })
      .then(dec).then(function (t) {
        var out = [], seen = {}, m, re = /SetValue\(([^)]*)\)/g;
        while ((m = re.exec(t))) {
          var a = [], q, r2 = /'([^']*)'/g;
          while ((q = r2.exec(m[1]))) a.push(q[1].trim());
          if (a.length < 7) continue;
          var code = [a[1], a[3], a[2]].map(function (s) { return String(s || '').toUpperCase(); }).filter(function (s) { return CODE.test(s); })[0];
          if (!code || code.split('/')[0] !== base || seen[code]) continue;
          seen[code] = 1;
          out.push({ code: code, closed: a[0], fp: num(a[5]), np: num(a[6]) });
        }
        return out;
      }).catch(function () { return []; });
    return styleCache[base];
  }
  // 공식몰 한글 제품명 목록 (official-names.tsv: 한글 모델명 \t 품번 품번 ...)
  var offP = null;
  G.sewonOfficial = function () {
    if (!offP) offP = fetch(RAW + 'official-names.tsv?d=' + new Date().toISOString().slice(0, 10))
      .then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; })
      .then(function (t) {
        var byCode = {}, byModel = {};
        t.split('\n').forEach(function (l) {
          var a = l.split('\t'); if (a.length < 2) return;
          var m = a[0].trim(), cs = a[1].trim().split(/\s+/);
          byModel[m] = cs; cs.forEach(function (c) { byCode[c] = m; });
        });
        return { byCode: byCode, byModel: byModel };
      });
    return offP;
  };
  // 같은 이름을 다르게 쓰는 경우: 앞을 뒤로 맞춰서 비교 (공식몰은 '델라일라', 세원은 '딜라일라')
  var SAME = [['델라일라', '딜라일라'], ['록산느', '록산'], ['엠벌리', '앰벌리'], ['칠튼', '칠턴'], ['앤서니', '안토니'], ['새첼', '사첼'], ['달링', '달리']];
  function norm(s) { s = String(s || '').replace(/\s+/g, '').toUpperCase(); SAME.forEach(function (p) { s = s.split(p[0]).join(p[1]); }); return s; }
  // 소재: 품번 '/' 뒤 세 자리가 소재 번호 (공식몰 상품 이름으로 확인한 것만). [검색어들, 영어 이름에 들어가는 말, 소재 번호들]
  var SCG = '205 552 013 554', MATS = [
    ['스몰클래식그레인 스몰클래식 SCG', 'SMALL CLASSIC GRAIN|SCG', SCG], ['마이크로클래식그레인', 'MICRO CLASSIC', '587'], ['클래식그레인', 'CLASSIC GRAIN|SCG', SCG + ' 648 587'],
    ['헤비그레인 헤비', 'HEAVY GRAIN', '736'], ['스카치그레인', 'SCOTCHGRAIN', '127'], ['내추럴그레인 내츄럴그레인', 'NATURAL GRAIN', '674 346'],
    ['그레인', 'GRAIN|SCG', SCG + ' 648 587 736 127 674 346'], ['스웨이드 세무', 'SUEDE', '047 785 731'], ['나파 나빠 내파 NAPPA', 'NAPPA', '676 702'],
    ['하이샤인 고광택', 'HIGH SHINE', '213 748'], ['글로시고트 유광염소 염소 고트 글로시', 'GOAT', '874'], ['베지터블 식물성 NVT', 'NVT|VEGETABLE', '275 730'],
    ['나일론', 'NYLON', '179'], ['크록 크로커 악어', 'CROC', '807 637 641'], ['리자드', 'LIZARD', '774'], ['스네이크 뱀피', 'SNAKE', '787'], ['메탈릭', 'METALLIC', '801 802']];
  var ALIAS = [];
  MATS.forEach(function (m) { m[2] = m[2].split(' '); m[0].split(' ').forEach(function (a) { ALIAS.push([a, m, new RegExp(a.split('').join('\\s*'), 'i')]); }); });
  ALIAS.sort(function (a, b) { return b[0].length - a[0].length; });
  // 검색어에서 소재를 떼어 냄 → { rest: 남은 말, has: 소재가 있었는지, ok(품번, 한글 이름, 영어 이름): 그 소재가 맞는지 }
  G.sewonMat = function (raw) {
    var rest = String(raw || ''), hit = [];
    ALIAS.forEach(function (a) { if (a[2].test(rest)) { rest = rest.replace(a[2], ' '); hit.push(a); } });
    return { rest: rest.trim(), has: hit.length > 0, ok: function (code, ko, en) {
      var c = (String(code || '').split('/')[1] || '').slice(0, 3), E = String(en || '').toUpperCase();
      return hit.every(function (a) { return a[1][2].indexOf(c) >= 0 || norm(ko).indexOf(a[0]) >= 0 || a[1][1].split('|').some(function (w) { return E.indexOf(w) >= 0; }); });
    } };
  };
  // 한글 검색어가 공식몰 한글 이름에 들어 있으면 true (띄어쓰기 무시, 단어마다). 품번을 같이 주면 소재로도 찾음
  // '남성지갑'처럼 치면: 세원·공식몰 이름에 남성 표시가 없는 남성 지갑은 여기 적은 품번으로 찾음 (품번 앞자리: 이름)
  var MEN = { RL7395: '8 카드 지갑', RL7418: '8 카드 지갑', RL7782: '8 카드 지갑', RL7394: '8 카드 코인 지갑', RL7990: '캠버웰 8 카드 지갑' }, MENW = /남성용?|남자|맨즈/g;
  G.sewonKoHit = function (ko, raw, code) {
    if (!/[가-힣]/.test(raw || '')) return false;
    if (String(raw).search(MENW) >= 0) {
      var ml = MEN[String(code || '').toUpperCase().split('/')[0]];
      if (!ml && !/남성/.test(ko || '')) return false;
      ko = ko || ml; raw = String(raw).replace(MENW, ' ').trim();
    }
    if (!ko) return false;
    var k = norm(ko), m = G.sewonMat(raw);
    return m.rest.split(/\s+/).every(function (w) { return k.indexOf(norm(w)) >= 0; }) && m.ok(code, ko);
  };
  G.sewonSiblings = async function (code) {
    code = String(code).toUpperCase();
    var base = code.split('/')[0];
    var rel = {}; rel[base] = 'same';
    (await groups()).forEach(function (g) {
      var up = g.map(function (s) { return String(s).toUpperCase().split('/')[0]; });
      if (up.indexOf(base) >= 0) up.forEach(function (b) { if (!rel[b]) rel[b] = 'group'; });
    });
    var off = await G.sewonOfficial();
    var om = off.byCode[code];
    if (om) off.byModel[om].forEach(function (c) { var b = c.split('/')[0]; if (!rel[b]) rel[b] = 'official'; });
    var nm = {}, nb = {};
    try { var c0 = JSON.parse(localStorage.getItem('sewon_names') || '{}'); nm = c0.nm || {}; nb = c0.nb || {}; } catch (e) {}
    var key = modelKey(nm[code] || nb[base]);
    if (key) {
      Object.keys(nb).forEach(function (b) { if (!rel[b] && modelKey(nb[b]) === key) rel[b] = 'name'; });
      Object.keys(nm).forEach(function (c) { var b = c.split('/')[0]; if (!rel[b] && modelKey(nm[c]) === key) rel[b] = 'name'; });
    }
    var bases = Object.keys(rel).slice(0, 10);
    var lists = await Promise.all(bases.map(styles));
    var out = [];
    lists.forEach(function (l, i) {
      l.forEach(function (s) {
        if (s.code === code) return;
        out.push({ code: s.code, closed: s.closed, fp: s.fp, np: s.np, rel: rel[bases[i]], name: off.byCode[s.code] || nm[s.code] || nb[bases[i]] || '' });
      });
    });
    return out;
  };
  G.sewonSiblings.modelKey = modelKey;
})(window);
