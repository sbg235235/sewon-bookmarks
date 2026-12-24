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
    var from = ago(NEW_DAYS), today = ago(0), inFrom = ago(IN_DAYS), last = {}, how = {}, out = {};
    var slips = (await rowsOf('/mulberry/02_Order/P02051FR.asp', { h_act_yn: 'Y', MaxSize: '', txt_sdate: from, txt_edate: today, Rdo_Gu: 'A', Rmove_Gu: 'Z', sel_warehouse: '' }))
      .filter(function (r) { return /Detail01/.test(r.on) && /^\d{4}-\d\d-\d\d$/.test(r.c[1] || '') && r.c[4] === '입점' && r.c[3] !== '재매입'; });
    await each(slips, async function (s) {
      var a = (s.on.match(/'([^']*)'/g) || []).map(function (v) { return v.slice(1, -1); });
      var rows = await rowsOf('/mulberry/02_Order/P02052FR.asp?' + new URLSearchParams({ Num1: a[0], Date2: a[1], GuH2: a[5], GuJ2: a[6], GuS2: a[7], MaxSize: 47, Susu1: a[8] }));
      rows.forEach(function (r) {
        var code = r.c.map(function (v) { return v.toUpperCase(); }).filter(function (v) { return CODE.test(v); })[0];
        if (code && (!last[code] || s.c[1] > last[code])) { last[code] = s.c[1]; how[code] = s.c[3]; }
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
      var isNew = first[c] && first[c] >= from;
      if (isNew) out[c] = { t: 'new', d: first[c], how: how[c] };
      else if (last[c] >= inFrom) out[c] = { t: 'in', d: last[c], how: how[c] };
    });
    return out;
  }
  // 품번 → {t: 'new' | 'in', d: 날짜, how: 물류/RT}
  window.sewonNewIn = function () {
    if (!job || Date.now() - at > KEEP) { at = Date.now(); job = load().catch(function (e) { job = null; throw e; }); }
    return job;
  };
  window.sewonNewTag = function (v) {
    if (!v) return '';
    var n = v.t === 'new', md = +v.d.slice(5, 7) + '/' + +v.d.slice(8, 10);
    return '<span title="' + (n ? '우리 매장에 처음 들어온 날 ' : '다시 들어온 날 ') + v.d + (v.how ? ' · ' + v.how : '') + '" style="display:inline-block;background:' + (n ? '#1a7f37' : '#1c6fb8') +
      ';color:#fff;border-radius:10px;padding:1px 8px;font:bold 11px/16px \'Malgun Gothic\',sans-serif;white-space:nowrap;vertical-align:middle">' + (n ? '신상 ' : '입고 ') + md + '</span>';
  };
})();
