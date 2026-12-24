// 신상·입고 표시 (조회만): 입점/반품 현황(P02051FR) → 전표별 품번(P02052FR) → 처음 들어온 날(P04021FR 수불)
// 신상 = 우리 매장에 처음 들어온 지 30일 이내 · 입고 = 전에도 있던 품번이 7일 안에 다시 들어옴(물류·RT). 재매입(판매구분만 바뀜)·반품은 뺌
(function () {
  var NEW_DAYS = 30, IN_DAYS = 7, KEEP = 10 * 60 * 1000, SK = 'sewon_first_in';
  var CODE = /^[A-Z]{2,3}\d{4}\/\w+$/, job = null, at = 0;
  var p2 = function (n) { return String(n).padStart(2, '0'); };
  var fmt = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  var ago = function (n) { var d = new Date(); d.setDate(d.getDate() - n); return fmt(d); };
  async function rowsOf(url, body) {
    var r = await fetch(url, body ? { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(body).toString() } : { credentials: 'include' });
    if (!r.ok) throw new Error(r.status);
    var d = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html');
    return Array.prototype.filter.call(d.querySelectorAll('tr'), function (t) { return !t.querySelector('tr'); }).map(function (t) {
      return { on: t.getAttribute('onclick') || '', c: Array.prototype.map.call(t.cells, function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); }) };
    });
  }
  async function each(list, fn) { // 한 번에 4개씩만
    var k = 0;
    await Promise.all([0, 1, 2, 3].map(async function () { while (k < list.length) await fn(list[k++]); }));
  }
  async function load() {
    var from = ago(NEW_DAYS), today = ago(0), inFrom = ago(IN_DAYS), last = {}, got = {}, way = {}, out = {};
    var slips = (await rowsOf('/mulberry/02_Order/P02051FR.asp', { h_act_yn: 'Y', MaxSize: '', txt_sdate: from, txt_edate: today, Rdo_Gu: 'A', Rmove_Gu: 'Z', sel_warehouse: '' }))
      .filter(function (r) { return /Detail01/.test(r.on) && /^\d{4}-\d\d-\d\d$/.test(r.c[1] || '') && r.c[4] === '입점' && r.c[3] !== '재매입'; });
    await each(slips, async function (s) {
      var a = (s.on.match(/'([^']*)'/g) || []).map(function (v) { return v.slice(1, -1); });
      var rows = await rowsOf('/mulberry/02_Order/P02052FR.asp?' + new URLSearchParams({ Num1: a[0], Date2: a[1], GuH2: a[5], GuJ2: a[6], GuS2: a[7], MaxSize: 47, Susu1: a[8] }));
      rows.forEach(function (r) {
        var code = r.c.map(function (v) { return v.toUpperCase(); }).filter(function (v) { return CODE.test(v); })[0];
        if (!code) return;
        var d = s.c[1], w = s.c[3] === 'RT' ? 'rt' : 'hq', g = got[code] || (got[code] = {});
        if (!g[w] || d > g[w]) g[w] = d;
        if (!last[code] || d > last[code]) last[code] = d;
        if (way[code + d] !== 'hq') way[code + d] = w; // 같은 날 둘 다면 본사로
      });
    });
    var first = {};
    try { first = JSON.parse(localStorage.getItem(SK) || '{}'); } catch (e) {}
    await each(Object.keys(last).filter(function (c) { return !first[c]; }), async function (c) {
      try {
        var ds = (await rowsOf('/mulberry/04_Stock/P04021FR.asp', { h_act_yn: 'Y', h_colornm: '', txt_sizest: '', txt_styleno: c, txt_color: '', txt_size: '', txt_sdate: '2010-01-01', txt_edate: today,
          txt_stylename: '', txt_fprice: '', txt_nprice: '', sel_zone: '', Rdo_Gu: 'A' }))
          .filter(function (r) { return r.c.length >= 20 && /^\d{4}-\d\d-\d\d/.test(r.c[0]); }).map(function (r) { return r.c[0].slice(0, 10); }).sort();
        if (ds.length) first[c] = ds[0];
      } catch (e) {}
    });
    try { localStorage.setItem(SK, JSON.stringify(first)); } catch (e) {}
    Object.keys(last).forEach(function (c) {
      var hq = got[c].hq || '', rt = got[c].rt || '', f = first[c], v = { hq: hq >= inFrom ? hq : '', rt: rt >= inFrom ? rt : '' };
      if (f && f >= from) { v.t = 'new'; v.d = f; v.how = way[c + f] || ''; out[c] = v; }
      else if (v.hq || v.rt) { v.t = 'in'; v.d = last[c]; out[c] = v; }
    });
    return out;
  }
  // 품번 → {t: 'new' | 'in', d: 날짜, how: 처음 들어온 길 'hq'(본사)|'rt', hq·rt: 7일 안에 들어온 날짜}
  window.sewonNewIn = function () {
    if (!job || Date.now() - at > KEEP) { at = Date.now(); job = load().catch(function (e) { job = null; throw e; }); }
    return job;
  };
  // 신상 초록 · 본사 입고 파랑 · RT 입고 주황 (신상인데 RT로 처음 들어온 건 '신상·RT')
  function chip(txt, d, bg, tip) {
    return '<span title="' + tip + ' ' + d + '" style="display:inline-block;margin-right:3px;background:' + bg + ';color:#fff;border-radius:10px;padding:1px 8px;' +
      'font:bold 11px/16px \'Malgun Gothic\',sans-serif;white-space:nowrap;vertical-align:middle">' + txt + ' ' + +d.slice(5, 7) + '/' + +d.slice(8, 10) + '</span>';
  }
  window.sewonNewTag = function (v) {
    if (!v) return '';
    if (v.t === 'new') return chip(v.how === 'rt' ? '신상·RT' : '신상', v.d, '#1a7f37', '우리 매장에 처음 들어온 날' + (v.how === 'rt' ? '(RT)' : v.how === 'hq' ? '(본사)' : ''));
    return (v.hq ? chip('본사', v.hq, '#1c6fb8', '본사에서 다시 들어온 날') : '') + (v.rt ? chip('RT', v.rt, '#b85c00', 'RT로 들어온 날') : '');
  };
})();
