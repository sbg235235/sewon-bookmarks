// 타겟 달성 계산 (target.js와 세원 메뉴가 같이 씀). 타겟은 이 PC(localStorage)에만 저장 — 금액을 코드에 넣지 말 것. 매출은 세원 판매내역(P01031FR) 조회만
(function () {
  var KEY = 'sewon_target', DAY = 864e5, cache = null;
  var p2 = function (n) { return String(n).padStart(2, '0'); };
  var fmt = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  var par = function (s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); };
  var add = function (s, n) { var d = par(s); d.setDate(d.getDate() + n); return fmt(d); };
  var sunday = function (s) { return add(s, -par(s).getDay()); };
  var num = function (s) { return +String(s == null ? '' : s).replace(/[^\d.-]/g, '') || 0; };
  function get() { try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.next && fmt(new Date()) >= d.next.from) { d.from = d.next.from; d.to = d.next.to; delete d.next; } if (d && d.days && !d.next && d.to < fmt(new Date()) && d.days[fmt(new Date())] !== undefined) { var bk = block(d, fmt(new Date())); if (bk) { d.from = bk.from; d.to = bk.to; } } return d && d.days && Object.keys(d.days).length ? d : null; } catch (e) { return null; } }
  function put(d) { localStorage.setItem(KEY, JSON.stringify(d)); }
  function block(d, s) { // 주차로 정한 회계 월(4·5·4주)
    var w = weekNo(d, s), a = 0, o = null; if (!w) return null; w = ((w - 1) % 52 + 52) % 52 + 1;
    [4, 9, 13, 17, 22, 26, 30, 35, 39, 43, 48, 52].some(function (e, i) { if (w <= e) { var f = add(sunday(s), (a + 1 - w) * 7); o = { from: f, to: add(f, (e - a) * 7 - 1), m: (i + 3) % 12 + 1, no: a + 1 }; return true; } a = e; }); return o;
  }
  function weekNo(d, s) { // 저장된 주차 번호 하나를 기준으로 계산
    var k = Object.keys(d.wk || {})[0]; if (!k) return 0;
    return d.wk[k] + Math.round((par(sunday(s)) - par(sunday(k))) / DAY / 7);
  }
  // 새 타겟 저장: 같은 날짜는 새 값으로 바꾸고, 이번 달(회계 기간)을 정함
  function save(days, wk) {
    var ks = Object.keys(days).sort(); if (!ks.length) return null;
    var d = get() || { days: {}, wk: {} }, from = ks[0], to = ks[ks.length - 1], t = fmt(new Date());
    ks.forEach(function (k) { d.days[k] = days[k]; });
    if (Object.keys(wk || {}).length) d.wk = wk;
    if (Math.round((par(to) - par(from)) / DAY) + 1 > 35) { // 여러 달이 한 번에 들어온 파일: 4·5·4주 기준으로 오늘이 든 달을 고름(화면에서 고칠 수 있음)
      var at = t < from ? from : t > to ? to : t, w = weekNo(d, at), a = 0;
      if (w) { [4, 9, 13, 17, 22, 26, 30, 35, 39, 43, 48, 53].some(function (e) { if (w <= e) { from = add(sunday(at), (a + 1 - w) * 7); to = add(from, (e - a) * 7 - 1); return true; } a = e; }); }
    }
    if (d.next && from > d.next.to || d.to >= t && d.from > to) { put(d); return d; } // 두 달 뒤 타겟이나 지난달 고치기: 기간은 그대로 두고 날짜별 값만 저장(그달이 되면 주차로 기간을 정함)
    if (from > t && d.from <= t && t <= d.to) d.next = { from: from, to: to }; // 다음 달 타겟을 미리 넣음: 그날이 되면 '이번 달'이 바뀜 (get에서)
    else { d.from = from; d.to = to; if (!(d.next && to < d.next.from)) delete d.next; }
    put(d); return d;
  }
  // 날짜 s가 든 회계 월(4·5·4주): 넣어 둔 기간이 있으면 그 기간, 없으면 주차로 계산. m: 몇 월, no: 첫 주차
  function period(s) {
    var d = get(), w = weekNo(d, s), o = null, a = 0; if (!w) w = 0; else w = ((w - 1) % 52 + 52) % 52 + 1;
    if (w) [4, 9, 13, 17, 22, 26, 30, 35, 39, 43, 48, 52].some(function (e, i) { if (w <= e) { var f = add(sunday(s), (a + 1 - w) * 7); o = { from: f, to: add(f, (e - a) * 7 - 1), m: (i + 3) % 12 + 1, no: a + 1 }; return true; } a = e; });
    [d, d.next].forEach(function (x) { if (x && x.from <= s && s <= x.to) o = { from: x.from, to: x.to, m: o && o.m, no: w ? ((weekNo(d, x.from) - 1) % 52 + 52) % 52 + 1 : 0 }; });
    return o || { from: sunday(s), to: add(sunday(s), 27), m: 0, no: 0 };
  }
  // 다른 달 매출(조회만): 이번 달 매출 저장분은 그대로 둠
  async function other(a, b) { var c = cache, v = await sales(a, b); cache = c; return v; }
  // 날짜 없이 타겟만 붙여넣을 때 시작일: 저장된 기간 다음 날부터 첫 일요일
  function start() { var d = get(), t = fmt(new Date()); if (!d || d.to < add(sunday(t), -1)) return sunday(t); var s = add(d.next ? d.next.to : d.to, 1); if (s !== sunday(s)) s = add(sunday(s), 7); while (d.days[s] !== undefined) s = add(s, 7); return s; }
  async function sales(from, to) { // 날짜별 매출 합계 (주간 리포트와 같은 계산: 판매구분 0~8, 반품·바이백 포함)
    if (cache && cache.k === from + to && Date.now() - cache.t < 60 * 1000) return cache.v;
    var out = {}, who = {};
    await Promise.all(['0', '1', '2', '3', '4', '5', '6', '7', '8'].map(async function (st) {
      var q = new URLSearchParams({ h_act_yn: 'Y', h_excel: 'N', txt_sdate: from, txt_edate: to, Txt_StyleNo: '', sel_zone: '', sel_sletype: st });
      var r = await fetch('/mulberry/01_Sale/P01031FR.asp?' + q, { credentials: 'include' });
      if (!r.ok) throw new Error(r.status);
      var d = new DOMParser().parseFromString(new TextDecoder('euc-kr').decode(await r.arrayBuffer()), 'text/html');
      d.querySelectorAll('tr').forEach(function (tr) {
        if (tr.querySelector('table')) return;
        var c = Array.prototype.map.call(tr.cells, function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); });
        if (c.length < 19 || !/^\d{4}-\d\d-\d\d$/.test(c[0]) || c[0] < from || c[0] > to) return;
        out[c[0]] = (out[c[0]] || 0) + num(c[18]);
        var dy = who[c[0]] = who[c[0]] || {}, w = dy[c[1]] = dy[c[1]] || { s: 0, c: {} }; // 담당자별 매출, 손님별 산 품번(영수증수용)
        w.s += num(c[18]); var cu = c[10] || c[9] || '-', g = w.c[cu] = w.c[cu] || {}; var t = g[c[3]] = g[c[3]] || { a: 0, q: 0 }; t.a += num(c[18]); t.q += num(c[15]);
      });
    }));
    cache = { k: from + to, from: from, to: to, t: Date.now(), v: out, who: who };
    return out;
  }
  // 전년 같은 요일(364일 전) 하루 매출. 이번 주 매출 저장분은 그대로 둠
  async function lastYear(s) { var c = cache, a = add(s, -364), v = await sales(a, a); cache = c; return v[a] || 0; }
  // 업무일지 '매출' 시트 J~L(담당자별 매출)에 넣을 값: 날짜 s가 든 주(일~토)의 담당자별 매출·영수증수
  async function staff(s) {
    var a = sunday(s), b = add(a, 6);
    if (!(cache && Date.now() - cache.t < 60 * 1000 && cache.from <= a && cache.to >= b)) await sales(a, b);
    var c = cache, days = [];
    for (var k = a; k <= b; k = add(k, 1)) {
      var d = c.who[k] || {}, o = {};
      Object.keys(d).forEach(function (n) { o[n] = { s: d[n].s, n: 0, u: 0 }; Object.keys(d[n].c).forEach(function (cu) { var g = d[n].c[cu], u = 0, hit = 0; Object.keys(g).forEach(function (k) { if (g[k].a > 0) { hit = 1; u += Math.max(0, g[k].q); } }); o[n].n += hit; o[n].u += u; }); }); // n 영수증수, u 판매 수량. 반품·당일 취소는 영수증수에서 뺌 (같은 품번끼리 합쳐서 남는 판매가 있는 손님만)
      days.push({ d: k, who: o });
    }
    return { from: a, to: b, t: c.t, days: days };
  }
  async function calc() {
    var d = get(); if (!d) return null;
    var today = fmt(new Date()), ws = sunday(today), we = add(ws, 6), lo = d.from < ws ? d.from : ws, hi = d.to > we ? d.to : we, S = await sales(lo, hi);
    var span = function (a, b) {
      var o = { from: a, to: b, t: 0, s: 0, sofar: 0, left: 0, miss: 0, days: 0 }, before = 0, w = 0;
      for (var k = a; k <= b; k = add(k, 1)) {
        var t = d.days[k]; if (t === undefined) o.miss++; t = t || 0;
        o.t += t; o.s += S[k] || 0; if (k <= today) o.sofar += t;
        if (k < today) before += S[k] || 0; else { w += t; o.days++; }
      }
      o.prev = before; o.rest = o.t - o.s; o.pct = o.t ? o.s / o.t : 0; o.pace = o.sofar ? o.s / o.sofar : 0;
      var td = d.days[today] || 0; // 오늘 할 몫: 남은 금액을 요일별 타겟 비율대로 나눔
      o.need = o.days && w && td && a <= today && today <= b ? Math.max(0, (o.t - before) * td / w) : 0;
      return o;
    };
    var weeks = [];
    for (var k = sunday(d.from); k <= d.to; k = add(k, 7)) { var x = span(k < d.from ? d.from : k, add(k, 6) > d.to ? d.to : add(k, 6)); x.no = weekNo(d, k); x.now = k === ws; weeks.push(x); }
    var W = span(ws, we); W.no = weekNo(d, ws);
    return { data: d, today: today, day: span(today, today), week: W, month: span(d.from, d.to), weeks: weeks, inMonth: d.from <= today && today <= d.to };
  }
  // 업무일지 '목표' 칸에 붙여넣을 줄: 아침에 적는 줄이라 누계는 어제까지 (오늘 매출은 뺌)
  function diary(r) {
    var w = r.week, left = w.t - w.prev, n = function (v) { return Math.round(v).toLocaleString('ko-KR'); };
    return '이번주 목표 ' + n(w.t) + '  |  현재누계 ' + n(w.prev) + (w.t ? ' (' + (w.prev / w.t * 100).toFixed(1).replace(/\.0$/, '') + '%)' : '') + '  |  ' + (left >= 0 ? '잔여 ' + n(left) : '초과 ' + n(-left)); // 한 칸에 붙도록 한 줄로
  }
  function copy(D, v) {
    var t = D.createElement('textarea'), ok = false; t.value = v; t.style.cssText = 'position:fixed;top:0;left:-999px'; D.body.appendChild(t); t.select();
    try { ok = D.execCommand('copy'); } catch (e) {} t.remove(); return ok;
  }
  window.sewonTarget = { staff: staff, lastYear: lastYear, add: add, diary: diary, copy: copy, get: get, start: start, period: period, block: block, other: other, put: put, save: save, calc: calc, num: num, fresh: function () { cache = null; },
    won: function (n) { return Math.round(n).toLocaleString('ko-KR'); }, pct: function (v) { return (v * 100).toFixed(1).replace(/\.0$/, '') + '%'; } };
})();
