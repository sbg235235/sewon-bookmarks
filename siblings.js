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
  // 한글 검색어가 공식몰 한글 이름에 들어 있으면 true (띄어쓰기 무시, 단어마다)
  G.sewonKoHit = function (ko, raw) {
    if (!ko || !/[가-힣]/.test(raw || '')) return false;
    var k = ko.replace(/\s+/g, '');
    return String(raw).trim().split(/\s+/).every(function (w) { return k.indexOf(w) >= 0; });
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
