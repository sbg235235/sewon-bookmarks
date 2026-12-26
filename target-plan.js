// 타겟 짜기: 한 달 총액을 날짜별로 나누고 주별·전체 합계를 보며 고침 (target.js의 '타겟 짜기' 버튼). 짜던 내용은 이 PC(localStorage sewon_plan)에만 저장
// 나누는 기준: 요일별 비중(저장된 타겟의 평균) × 전년 같은 주 비중(절반만 반영), 공휴일은 일요일만큼, 휴점은 빈칸
(function () {
  var HOL = {'2025-01-01':'신정','2025-01-27':'임시공휴일','2025-01-28':'설 연휴','2025-01-29':'설날','2025-01-30':'설 연휴','2025-03-01':'삼일절','2025-03-03':'삼일절 대체','2025-05-05':'석가탄신일','2025-05-06':'석가탄신일 대체','2025-06-03':'대통령 선거일','2025-06-06':'현충일','2025-08-15':'광복절','2025-10-03':'개천절','2025-10-05':'추석 연휴','2025-10-06':'추석','2025-10-07':'추석 연휴','2025-10-08':'추석 대체','2025-10-09':'한글날','2025-12-25':'성탄절','2026-01-01':'신정','2026-02-16':'설 연휴','2026-02-17':'설날','2026-02-18':'설 연휴','2026-03-01':'삼일절','2026-03-02':'삼일절 대체','2026-05-01':'노동절','2026-05-05':'어린이날','2026-05-24':'석가탄신일','2026-05-25':'석가탄신일 대체','2026-06-03':'지방선거일','2026-06-06':'현충일','2026-07-17':'제헌절','2026-08-15':'광복절','2026-08-17':'광복절 대체','2026-09-24':'추석 연휴','2026-09-25':'추석','2026-09-26':'추석 연휴','2026-10-03':'개천절','2026-10-05':'개천절 대체','2026-10-09':'한글날','2026-12-25':'성탄절','2027-01-01':'신정','2027-02-06':'설 연휴','2027-02-07':'설날','2027-02-08':'설 연휴','2027-02-09':'설날 대체','2027-03-01':'삼일절','2027-05-01':'노동절','2027-05-03':'노동절 대체','2027-05-05':'어린이날','2027-05-13':'석가탄신일','2027-06-06':'현충일','2027-07-17':'제헌절','2027-07-19':'제헌절 대체','2027-08-15':'광복절','2027-08-16':'광복절 대체','2027-09-14':'추석 연휴','2027-09-15':'추석','2027-09-16':'추석 연휴','2027-10-03':'개천절','2027-10-04':'개천절 대체','2027-10-09':'한글날','2027-10-11':'한글날 대체','2027-12-25':'성탄절','2027-12-27':'성탄절 대체','2028-01-01':'신정','2028-01-26':'설 연휴','2028-01-27':'설날','2028-01-28':'설 연휴','2028-03-01':'삼일절','2028-05-01':'노동절','2028-05-02':'석가탄신일','2028-05-05':'어린이날','2028-06-06':'현충일','2028-07-17':'제헌절','2028-08-15':'광복절','2028-10-02':'추석 연휴','2028-10-03':'추석','2028-10-04':'추석 연휴','2028-10-05':'추석 대체','2028-10-09':'한글날','2028-12-25':'성탄절','2029-01-01':'신정','2029-02-12':'설 연휴','2029-02-13':'설날','2029-02-14':'설 연휴','2029-03-01':'삼일절','2029-05-01':'노동절','2029-05-05':'어린이날','2029-05-07':'어린이날 대체','2029-05-20':'석가탄신일','2029-05-21':'석가탄신일 대체','2029-06-06':'현충일','2029-07-17':'제헌절','2029-08-15':'광복절','2029-09-21':'추석 연휴','2029-09-22':'추석','2029-09-23':'추석 연휴','2029-09-24':'추석 대체','2029-10-03':'개천절','2029-10-09':'한글날','2029-12-25':'성탄절'};
  var KEY = 'sewon_plan', C = '#6b3d8f', G = '#1a7f37', RED = '#c62828', STEP = 500000, WD = '일월화수목금토';
  // B 그릴 곳, T 계산(sewonTarget), o { month: 볼 날짜, back(), saved(), copy(글) }
  window.sewonPlan = async function (B, T, o) {
    var p = T.period(o.month), D = [], k, all = {}, LY = null, seq = window.__planSeq = (window.__planSeq || 0) + 1;
    for (k = p.from; k <= p.to; k = T.add(k, 1)) D.push(k);
    try { all = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    var S = all[p.from] || { tot: 0, v: {}, lock: {}, off: null }, st = T.get(), days = st ? st.days : {};
    var dow = function (s) { return new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).getDay(); }, md = function (s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10); }, man = function (n) { return Math.round(n / 1e4).toLocaleString('ko-KR'); };
    var big = function (s) { return HOL[s] === '설날' || HOL[s] === '추석' ? HOL[s] : ''; };
    if (!S.off) { S.off = {}; D.forEach(function (d) { if (HOL[d] === '신정' || big(d)) S.off[d] = 1; }); } // 처음에는 신정·명절 당일만 휴점으로 둠
    if (!Object.keys(S.v).length && D.every(function (d) { return days[d] !== undefined; })) D.forEach(function (d) { S.v[d] = days[d]; if (days[d]) delete S.off[d]; else S.off[d] = 1; }); // 이미 저장된 달이면 그 타겟에서 시작
    if (!S.tot) S.tot = D.reduce(function (a, d) { return a + (S.v[d] || 0); }, 0);
    var keep = function () { all[p.from] = S; Object.keys(all).sort().slice(0, -6).forEach(function (x) { delete all[x]; }); try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {} };
    var sum = function (L) { return L.reduce(function (a, d) { return a + (S.off[d] ? 0 : S.v[d] || 0); }, 0); }, lySum = function (L) { return L.reduce(function (a, d) { return a + ((LY || {})[T.add(d, -364)] || 0); }, 0); };
    // 작년 명절과 날짜가 어긋나는 날: 올해 명절 앞뒤 사흘은 작년 명절의 같은 날을 따로 보여 줌
    var feast = function (d) {
      for (var i = -3; i <= 3; i++) { var x = T.add(d, i), n = big(x); if (!n) continue; var y = Object.keys(HOL).filter(function (q) { return HOL[q] === n && q.slice(0, 4) === String(+x.slice(0, 4) - 1); })[0]; return y ? { d: T.add(y, -i), n: n } : null; }
      return null;
    };
    var pos = function () { var a = D.map(function (d) { return (LY || {})[T.add(d, -364)] || 0; }).filter(function (v) { return v > 0; }), m = a.reduce(function (x, y) { return x + y; }, 0) / (a.length || 1); return Math.max(3e6, m * 2.2); }; // 이보다 크면 '튄 날'
    function base() { // 요일별 평균 타겟
      var s = [0, 0, 0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0, 0, 0]; Object.keys(days).sort().slice(-91).forEach(function (d) { if (days[d] > 0 && !HOL[d]) { s[dow(d)] += days[d]; n[dow(d)]++; } });
      return s.map(function (v, i) { return n[i] ? v / n[i] : [3, 1, 1, 1, 1, 2.5, 3.5][i] * 1e6; });
    }
    function share() { // 총액에서 직접 고친 날을 빼고 나머지 날에 나눔
      var w = base(), cap = pos(), wk = {}, tot = 0, nw = 0;
      D.forEach(function (d, i) { var j = Math.floor(i / 7), v = Math.max(0, Math.min(cap, (LY || {})[T.add(d, -364)] || 0)); wk[j] = (wk[j] || 0) + v; tot += v; }); nw = Object.keys(wk).length;
      var free = D.filter(function (d) { return !S.off[d] && !S.lock[d]; }), left = S.tot - sum(D.filter(function (d) { return S.lock[d]; }));
      var W = free.map(function (d) { var f = tot ? wk[Math.floor(D.indexOf(d) / 7)] / (tot / nw) : 1; f = Math.max(.7, Math.min(1.3, 1 + (f - 1) / 2)); return Math.max(w[dow(d)], HOL[d] ? w[0] : 0) * f; }), sw = W.reduce(function (a, b) { return a + b; }, 0);
      if (!free.length || left <= 0) return '직접 고친 날의 합계가 총액보다 커요. 총액이나 고친 날을 확인해 주세요.';
      var raw = W.map(function (x) { return left * x / sw; }), v = raw.map(function (x) { return Math.max(STEP, Math.round(x / STEP) * STEP); });
      for (var i = 0; i < 500; i++) { // 50만원 단위로 맞추고 남는 차이는 가장 덜/더 준 날에서 조절
        var df = left - v.reduce(function (a, b) { return a + b; }, 0); if (Math.abs(df) < STEP) { if (df) v[v.indexOf(Math.max.apply(null, v))] += df; break; }
        var sg = df > 0 ? 1 : -1, bi = -1, bv = -1e18; v.forEach(function (x, q) { if (sg < 0 && x <= STEP) return; var e = sg * (raw[q] - x) / raw[q]; if (e > bv) { bv = e; bi = q; } }); if (bi < 0) break; v[bi] += sg * STEP;
      }
      free.forEach(function (d, q) { S.v[d] = v[q]; }); return '';
    }
    var pc = function (a, b) { return b > 0 && a ? (a >= b ? '+' : '') + Math.round((a / b - 1) * 100) + '%' : '-'; };
    function wkBox(w, j) { var a = sum(w), b = lySum(w); return '<span class="s">' + (p.no ? p.no + j + '주' : '') + '</span><br><b style="font-size:13px">' + man(a) + '</b><div class="s">' + (LY ? man(b) : '…') + '<br>' + pc(a, b) + '</div>'; }
    function sumBox() { var t = sum(D); return '<span>합계 <b style="font-size:16px">' + T.won(t) + '</b></span><span style="color:' + (t === S.tot ? G : RED) + '">' + (t === S.tot ? '총액과 같아요 ✓' : '총액보다 ' + T.won(Math.abs(t - S.tot)) + (t > S.tot ? ' 많아요' : ' 모자라요')) + '</span><span class="sub">전년대비 ' + pc(t, lySum(D)) + '</span>'; }
    function live() { B.querySelectorAll('[data-w]').forEach(function (e) { var j = +e.dataset.w; e.innerHTML = wkBox(D.slice(j * 7, j * 7 + 7), j); }); B.querySelector('[data-sum]').innerHTML = sumBox(); } // 칸은 그대로 두고 합계만 바꿈
    function draw(note, bad) {
      var wks = []; for (var i = 0; i < D.length; i += 7) wks.push(D.slice(i, i + 7));
      var cap = pos(), l = lySum(D), nav = 'width:44px;height:28px;padding:0;border:1px solid #d8cfe2;border-radius:6px;background:#f5effa;color:' + C + ';cursor:pointer';
      B.innerHTML = '<style>.pl{width:100%;min-width:560px;border-collapse:collapse;margin:8px 0 0!important;table-layout:fixed}.pl th{padding:3px 2px!important;text-align:center!important}.pl td{padding:4px 2px!important;text-align:center!important;border:1px solid #eee!important;vertical-align:top;line-height:1.35;font-size:11px}.pl td.w{background:#f5effa;vertical-align:middle}.pl input{width:100%;height:26px;box-sizing:border-box;border:1px solid #d8cfe2;border-radius:5px;text-align:center;font:bold 13px "Malgun Gothic",sans-serif;padding:0;color:#222;background:#fff}.pl input.k{border-color:' + C + ';color:' + C + '}.pl .d{cursor:pointer;white-space:nowrap}.pl .hr{color:' + RED + '}.pl .off{background:#f0f0f0}.pl .s{color:#888;white-space:nowrap}</style>' +
        '<div style="display:flex;align-items:center;gap:4px 8px;flex-wrap:wrap;padding:8px 0 4px"><button data-p="prev" style="' + nav + '">◀</button><b style="font-size:14px;white-space:nowrap;color:' + C + '">' + (p.m ? p.m + '월' : '') + ' 타겟 짜기</b><span class="sub">' + md(p.from) + '(일)~' + md(p.to) + '(토) · ' + wks.length + '주</span><button data-p="next" style="' + nav + '">▶</button><span class="sub" data-p="back" style="margin-left:auto;white-space:nowrap;text-decoration:underline;cursor:pointer">돌아가기</span></div>' +
        '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 0"><b>한 달 총액</b><input data-tot inputmode="numeric" value="' + (S.tot ? T.won(S.tot) : '') + '" placeholder="예: 50,000,000" style="width:130px;height:30px;box-sizing:border-box;border:1px solid ' + C + ';border-radius:6px;text-align:right;padding:0 8px;font:bold 14px \'Malgun Gothic\',sans-serif"><button data-p="share" style="height:30px;padding:0 12px;border:1px solid ' + C + ';border-radius:6px;background:' + C + ';color:#fff;font:bold 12px \'Malgun Gothic\',sans-serif;cursor:pointer">날짜별로 나누기</button><span class="sub">전년 ' + (LY ? T.won(l) + '원' : '불러오는 중…') + '</span></div>' +
        (note ? '<div class="' + (bad ? 'er' : 'sub ok') + '">' + note + '</div>' : '') +
        '<div data-sum style="display:flex;gap:14px;flex-wrap:wrap;align-items:baseline;margin-top:4px;padding:8px 10px;background:#f5effa;border-radius:8px">' + sumBox() + '</div>' +
        '<div style="overflow-x:auto"><table class="pl"><tr>' + WD.split('').map(function (x, i) { return '<th' + (i ? '' : ' class="hr"') + '>' + x + '</th>'; }).join('') + '<th>주 합계</th></tr>' + wks.map(function (w, j) {
          return '<tr>' + w.map(function (d) {
            var y = (LY || {})[T.add(d, -364)] || 0, f = feast(d), off = S.off[d], red = HOL[d] || !dow(d);
            return '<td class="' + (off ? 'off' : '') + '"><div class="d' + (red ? ' hr' : '') + '" data-off="' + d + '" title="' + (HOL[d] ? HOL[d] + ' · ' : '') + '누르면 휴점/영업">' + md(d) + (HOL[d] ? '<br>' + HOL[d] : '') + '</div>' + (off ? '<div data-off="' + d + '" style="height:26px;line-height:26px;cursor:pointer;color:#888">휴점</div>' : '<input data-v="' + d + '" inputmode="numeric" class="' + (S.lock[d] ? 'k' : '') + '" value="' + (S.v[d] ? man(S.v[d]) : '') + '">') +
              '<div class="s"' + (y > cap ? ' style="color:#b26a00" title="작년에 매출이 유난히 컸던 날"' : '') + '>' + (LY ? (y ? man(y) + (y > cap ? '↑' : '') : '-') : '…') + '</div>' + (f && LY ? '<div class="s" style="font-size:10px" title="작년 ' + f.n + ' 기준 같은 날: ' + md(f.d) + '(' + WD[dow(f.d)] + ')">명절 ' + (LY[f.d] ? man(LY[f.d]) : '-') + '</div>' : '') + '</td>';
          }).join('') + '<td class="w" data-w="' + j + '">' + wkBox(w, j) + '</td></tr>';
        }).join('') + '</table></div>' +
        '<div class="sub" style="margin-top:4px">단위 만원 · 위 칸은 타겟, 아래 회색은 전년 같은 요일 · 보라색은 직접 고친 날</div>' +
        '<div class="bt"><button class="m" data-p="copy">📋 공유파일용 복사</button><button data-p="save">세원 타겟으로 저장</button><button data-p="reset">직접 고친 것 풀기</button></div>' +
        '<div class="sub" style="margin-top:6px">복사 → 공유파일 Lotte Busan <b>Target 칸 ' + md(p.from) + '(일)</b>에 붙여넣기 (' + D.length + '칸)</div>';
    }
    var toTot = function (x) { var n = T.num(x); return n && n < 1e5 ? n * 1e4 : n; }; // 5000이라고만 적으면 만원으로 봄
    B.oninput = function (e) {
      var t = e.target; if (!o.root.__plan) return;
      if (t.hasAttribute('data-tot')) S.tot = toTot(t.value);
      else if (t.dataset.v) { var d = t.dataset.v, x = t.value.replace(/[^\d.]/g, ''), v = x === '' ? 0 : Math.round(+x * (+x >= 1e5 ? 1 : 1e4)); S.v[d] = v; if (v) S.lock[d] = 1; else delete S.lock[d]; t.className = v ? 'k' : ''; }
      else return; keep(); live();
    };
    B.onkeydown = function (e) { // 방향키·엔터로 칸 옮기기
      if (!e.target.dataset || !e.target.dataset.v) { if (e.key === 'Enter' && e.target.hasAttribute('data-tot')) { e.preventDefault(); e.target.blur(); B.querySelector('[data-p=share]').click(); } return; }
      var g = { ArrowDown: 7, ArrowUp: -7, Enter: 1 }[e.key]; if (!g) return; e.preventDefault(); var to = T.add(e.target.dataset.v, g); var n = B.querySelector('[data-v="' + to + '"]'); if (n) { n.focus(); n.select(); }
    };
    o.root.__plan = {
      change: function (t) { if (t.hasAttribute('data-tot')) t.value = S.tot ? T.won(S.tot) : ''; else if (t.dataset.v) t.value = S.v[t.dataset.v] ? man(S.v[t.dataset.v]) : ''; },
      click: function (e) {
        var f = e.target.closest('[data-off]'), b = e.target.closest('[data-p]');
        if (f) { var d = f.dataset.off; if (S.off[d]) delete S.off[d]; else { S.off[d] = 1; delete S.lock[d]; S.v[d] = 0; } keep(); draw(S.off[d] ? md(d) + ' 휴점으로 바꿨어요. 합계를 맞추려면 다시 나누기를 누르세요.' : ''); return true; }
        if (!b) return !e.target.closest('[data-x]'); var a = b.dataset.p;
        if (a === 'back') { o.root.__plan = null; o.back(); }
        else if (a === 'prev' || a === 'next') { o.month = T.add(a === 'prev' ? p.from : p.to, a === 'prev' ? -1 : 1); window.sewonPlan(B, T, o); }
        else if (a === 'share') { S.tot = toTot(B.querySelector('[data-tot]').value); if (!S.tot) { draw('한 달 총액을 먼저 적어 주세요.', 1); B.querySelector('[data-tot]').focus(); return true; } var er = share(); keep(); draw(er, 1); }
        else if (a === 'reset') { S.lock = {}; if (S.tot) share(); keep(); draw(); }
        else if (a === 'copy') { b.textContent = o.copy(D.map(function (d) { return S.off[d] || !S.v[d] ? '' : S.v[d]; }).join('\r\n')) ? '복사됨 ✓' : '복사 실패'; setTimeout(function () { b.textContent = '📋 공유파일용 복사'; }, 1500); }
        else if (a === 'save') {
          if (sum(D) !== S.tot && b.dataset.sure !== '1') { b.dataset.sure = 1; b.textContent = '총액과 달라요. 그래도 저장'; b.style.color = RED; return true; }
          if (!sum(D)) return true; var v = {}; D.forEach(function (d) { v[d] = S.off[d] ? 0 : S.v[d] || 0; }); T.save(v, {}); T.fresh(); st = T.get(); days = st.days; draw('세원 메뉴 타겟으로 저장했어요. ' + md(p.from) + '(일)부터 적용돼요.');
        }
        return true;
      }
    };
    draw();
    try { // 전년: 같은 요일 + 작년 명절 앞뒤
      var need = D.map(function (d) { return T.add(d, -364); }); D.forEach(function (d) { var f = feast(d); if (f) need.push(f.d); }); need.sort();
      var got = await T.other(need[0], need[need.length - 1]); if (seq !== window.__planSeq || !o.root.isConnected || !o.root.__plan) return; LY = got;
      var ac = B.ownerDocument.activeElement, was = ac && B.contains(ac) && (ac.dataset.v ? '[data-v="' + ac.dataset.v + '"]' : ac.hasAttribute('data-tot') ? '[data-tot]' : ''), val = was && ac.value; draw(); if (was) { ac = B.querySelector(was); if (ac) { ac.value = val; ac.focus(); } }
    } catch (e) { if (seq === window.__planSeq) draw('전년 매출을 불러오지 못했어요. 세원 로그인을 확인해 주세요.', 1); }
  };
})();
