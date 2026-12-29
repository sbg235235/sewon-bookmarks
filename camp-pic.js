// 상품 사진 4장(2칸 2줄, 1200x1200)이나 6장(3칸 2줄, 1800x1200)을 밝은 배경 한 장으로 합침 — 행사 문자(camp.js)가 불러 씀. 사진은 공식몰 이미지 서버에서 받고, 합치기는 이 PC 안에서만 함
(function () {
  var S = 600, T = 246, IMG = 'https://images.mulberry.com/i/mulberrygroup/G_';
  function solve(A, b) { // 6x6 연립방정식
    var n = b.length, i, j, k, f; A = A.map(function (r, x) { return r.concat(b[x]); });
    for (i = 0; i < n; i++) {
      var p = i; for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; f = A[i]; A[i] = A[p]; A[p] = f;
      for (j = 0; j < n; j++) if (j !== i) { f = A[j][i] / A[i][i]; for (k = i; k <= n; k++) A[j][k] -= f * A[i][k]; }
    }
    return A.map(function (r, x) { return r[n] / r[x]; });
  }
  async function one(code) { // 배경 밝기를 고르게 맞추고, 가방 위치(테두리 상자)를 찾음
    var r = await fetch(IMG + code.replace('/', '_') + '.jpg?w=900'); if (!r.ok) throw code + ' 사진을 받지 못했어요.';
    var m = await createImageBitmap(await r.blob()), w = m.width, h = m.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m, 0, 0); var d = g.getImageData(0, 0, w, h), p = d.data, E = 24, x, y, k, i, j;
    var A = [], B = [[], [], []]; for (i = 0; i < 6; i++) { A.push([0, 0, 0, 0, 0, 0]); for (k = 0; k < 3; k++) B[k].push(0); }
    var v = function (x, y) { var a = x / w, b = y / h; return [1, a, b, a * a, b * b, a * b]; };
    for (y = 0; y < h; y += 2) for (x = 0; x < w; x += 2) if (x < E || y < E || x >= w - E || y >= h - E) { var q = v(x, y), o = (y * w + x) * 4; for (i = 0; i < 6; i++) { for (j = 0; j < 6; j++) A[i][j] += q[i] * q[j]; for (k = 0; k < 3; k++) B[k][i] += q[i] * p[o + k]; } }
    var C = B.map(function (b) { return solve(A, b); }), se = 0, sn = 0;
    for (y = 0; y < h; y += 4) for (x = 0; x < w; x += 4) if (x < E || y < E || x >= w - E || y >= h - E) { var u = v(x, y), t = (y * w + x) * 4; for (k = 0; k < 3; k++) { var f = 0; for (i = 0; i < 6; i++) f += u[i] * C[k][i]; se += Math.pow(p[t + k] - f, 2); sn++; } }
    if (Math.sqrt(se / sn) > 9) return { c: c, x: 0, y: 0, w: w, h: h, full: 1 }; // 스카프처럼 상품이 사진 끝까지 차 있거나 착용 사진이면 배경을 건드리지 않고 그대로 씀
    var col = new Uint32Array(w), row = new Uint32Array(h);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var a = x / w, b = y / h, o2 = (y * w + x) * 4, e = Math.min(1, Math.min(x, y, w - 1 - x, h - 1 - y) / E), df = 0;
      for (k = 0; k < 3; k++) { var z = C[k], bg = z[0] + z[1] * a + z[2] * b + z[3] * a * a + z[4] * b * b + z[5] * a * b, n = Math.min(255, p[o2 + k] / bg * T); n = n * e + T * (1 - e); p[o2 + k] = n; df = Math.max(df, Math.abs(n - T)); }
      if (df > 24) { col[x]++; row[y]++; }
    }
    g.putImageData(d, 0, 0);
    var lo = function (L) { for (var i = 0; i < L.length; i++) if (L[i] > 5) return i; return 0; }, hi = function (L) { for (var i = L.length - 1; i >= 0; i--) if (L[i] > 5) return i; return L.length - 1; };
    return { c: c, x: lo(col), y: lo(row), w: Math.max(50, hi(col) - lo(col)), h: Math.max(50, hi(row) - lo(row)) };
  }
  // 제목 글씨체 [값, 이름, 글꼴, 굵기]. 무료 글꼴(OFL)을 jsdelivr에서 받아 이 창에서만 씀. 못 받으면 Georgia로 나옴
  var FT = window.sewonPicFonts = [['eb-garamond', '클래식', 'sewon eb', 400], ['cinzel', '우아한', 'sewon cz', 400], ['jost', '깔끔한', 'sewon jo', 400]], got = {};
  var fam = function (k) { var f = FT.filter(function (x) { return x[0] === k; })[0] || FT[0]; return '"' + f[2] + '",Georgia,"Malgun Gothic",serif'; };
  window.sewonPicFont = function (k) {
    var f = FT.filter(function (x) { return x[0] === k; })[0] || FT[0];
    return got[f[0]] = got[f[0]] || Promise.race([new FontFace(f[2], 'url(https://cdn.jsdelivr.net/npm/@fontsource/' + f[0] + '@5.1.1/files/' + f[0] + '-latin-' + f[3] + '-normal.woff2)').load().then(function (x) { document.fonts.add(x); return true; }), new Promise(function (ok, no) { setTimeout(no, 6000); })]).catch(function () { delete got[f[0]]; return false; });
  };
  window.sewonPic6 = 1; // 6장도 되는 새 파일인지 camp.js가 확인하는 표시
  window.sewonBagPic = async function (codes) {
    var N = codes.length > 4 ? 3 : 2, L = await Promise.all(codes.map(one)), c = document.createElement('canvas'), g; c.width = S * N; c.height = S * 2; g = c.getContext('2d'); g.fillStyle = 'rgb(' + T + ',' + T + ',' + T + ')'; g.fillRect(0, 0, S * N, S * 2); g.imageSmoothingQuality = 'high';
    L.forEach(function (b, i) {
      var s = Math.min(465 / b.w, 465 / b.h), X = (i % N) * S, Y = Math.floor(i / N) * S; g.save(); g.beginPath(); g.rect(X, Y, S, S); g.clip();
      g.drawImage(b.c, X + S / 2 - (b.x + b.w / 2) * s, Y + S / 2 - (b.y + b.h / 2) * s, b.c.width * s, b.c.height * s); g.restore();
    });
    c.cells = L; return c; // cells: 새 템플릿은 상품을 하나씩 다시 배치함
  };
  // 상품 사진을 하나씩 다시 놓는 템플릿 (세로 1200x1500). 밝은 배경을 곱하기로 합쳐서 칸 색이 그대로 비침
  window.sewonPicNew = { hero: 1, card: 1, color: 1, gold: 1 };
  function lay(base, k, logo, title, fk) {
    var c = document.createElement('canvas'), W = 1200, H = 1500, g, L = base.cells, name = '멀버리 롯데부산본점', SF = fam(fk); c.width = W; c.height = H; g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.textAlign = 'center'; g.textBaseline = 'middle';
    var box = function (x, y, w, h, r) { g.beginPath(); if (r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
    var cell = function (i, x, y, w, h, f, bg, r) { // f 칸에서 상품이 차지하는 비율
      var b = L[i], s = b.full ? Math.max(w / b.w, h / b.h) : Math.min(w * f / b.w, h * f / b.h); g.save(); box(x, y, w, h, r); g.fillStyle = bg; g.fill(); g.clip(); g.globalCompositeOperation = 'multiply'; g.filter = 'brightness(' + (b.full ? 1 : 256 / T) + ')';
      g.drawImage(b.c, x + w / 2 - (b.x + b.w / 2) * s, y + h / 2 - (b.y + b.h / 2) * s, b.c.width * s, b.c.height * s); g.restore();
    };
    var text = function (t, x, y, px, max, col, sp, font) { do { g.font = (font || '$px ' + SF).replace('$', px); g.letterSpacing = px * (sp || 0) + 'px'; px -= 2; } while (px > 12 && g.measureText(t).width > max); g.fillStyle = col; g.fillText(t, x + parseFloat(g.letterSpacing) / 2, y); g.letterSpacing = '0px'; };
    var mark = function (x, y, mw, mh, white) {
      if (!logo) return text(name, x, y, 40, mw, white ? '#f6ead2' : '#333', 0, '600 $px "Malgun Gothic",sans-serif');
      var s = Math.min(mw / logo.width, mh / logo.height), w = logo.width * s, h = logo.height * s; g.save(); if (white) g.filter = 'brightness(0) invert(1)'; g.drawImage(logo, x - w / 2, y - h / 2, w, h); g.restore();
    }, shop = function (y, col) { text(name, W / 2, y, 28, 700, col, 0.06, '$px "Malgun Gothic",sans-serif'); }, bg = function (col) { g.fillStyle = col; g.fillRect(0, 0, W, H); };
    if (k === 'hero') { // 첫 상품 크게 + 아래 3개
      bg('#fbf8f3'); g.fillStyle = '#eee6da'; g.fillRect(0, 0, W, 120); cell(0, 0, 118, W, 782, 0.84, '#eee6da'); mark(W / 2, 74, 330, 58); text(title, W / 2, 976, 58, 1040, '#3a2f28', 0.08); g.fillStyle = '#a88b5c'; g.fillRect(W / 2 - 30, 1024, 60, 2);
      [1, 2, 3].forEach(function (i) { cell(i, 48 + (i - 1) * 376, 1062, 352, 352, 0.76, '#f1ebe1'); }); shop(1458, '#8a7a68');
    } else if (k === 'card') { // 크림 바탕 + 흰 카드
      bg('#efe6d8'); mark(W / 2, 92, 360, 62); text(title, W / 2, 180, 44, 1000, '#5a4636', 0.14);
      [0, 1, 2, 3].forEach(function (i) { var x = 60 + (i % 2) * 552, y = 244 + (i >> 1) * 582; g.save(); g.shadowColor = 'rgba(90,65,40,.16)'; g.shadowBlur = 26; g.shadowOffsetY = 8; g.fillStyle = '#fff'; box(x, y, 528, 558, 28); g.fill(); g.restore(); cell(i, x, y, 528, 558, 0.78, '#fffdfa', 28); }); shop(1442, '#8a7259');
    } else if (k === 'color') { // 칸마다 다른 은은한 색
      bg('#fff'); ['#f0e6d6', '#e4e9de', '#f2e4df', '#e1e6ed'].forEach(function (col, i) { cell(i, (i % 2) * 600, 180 + (i >> 1) * 600, 600, 600, 0.76, col); }); mark(W / 2, 90, 400, 70); text(title, W / 2, 1440, 42, 1060, '#3a3532', 0.14);
    } else { // gold: 버건디 바탕 + 금색 선
      bg('#5a1622'); g.strokeStyle = '#c9a86a'; g.lineWidth = 3; g.strokeRect(28, 28, W - 56, H - 56); g.lineWidth = 1; g.strokeRect(40, 40, W - 80, H - 80); mark(W / 2, 112, 340, 58, true); text(title, W / 2, 200, 46, 960, '#e6cd98', 0.14);
      [0, 1, 2, 3].forEach(function (i) { cell(i, 84 + (i % 2) * 522, 262 + (i >> 1) * 560, 510, 548, 0.78, '#faf3e8'); }); shop(1418, '#e6cd98');
    }
    return c;
  }
  // 템플릿: 합친 사진 위에 로고(직원이 넣은 파일)나 매장 이름을 얹음. 로고 그림은 저장소에 두지 않음
  window.sewonPicTpl = function (base, k, logo, title, fk) {
    if (window.sewonPicNew[k] && base.cells && base.cells.length === 4) return lay(base, k, logo, title, fk);
    var c = document.createElement('canvas'), W = base.width, Q = base.height, top = k === 'title' ? 150 : 0, g; c.width = W; c.height = Q + (top ? top + 110 : 0); g = c.getContext('2d');
    g.fillStyle = 'rgb(' + T + ',' + T + ',' + T + ')'; g.fillRect(0, 0, W, c.height); g.drawImage(base, 0, top); g.textAlign = 'center'; g.textBaseline = 'middle'; g.imageSmoothingQuality = 'high'; if (k === 'plain') return c;
    var fit = function (t, font, px, max) { do { g.font = font.replace('$', px); px -= 2; } while (px > 12 && g.measureText(t).width > max); };
    var name = '멀버리 롯데부산본점', mark = function (y, mw, mh, bg) {
      var w, h, s; if (logo) { s = Math.min(mw / logo.width, mh / logo.height); w = logo.width * s; h = logo.height * s; } else { fit(name, '600 $px "Malgun Gothic",sans-serif', 44, mw); w = g.measureText(name).width; h = 44; }
      if (bg) { g.fillStyle = 'rgb(' + T + ',' + T + ',' + T + ')'; g.fillRect(W / 2 - w / 2 - 34, y - h / 2 - 22, w + 68, h + 44); }
      if (logo) g.drawImage(logo, W / 2 - w / 2, y - h / 2, w, h); else { g.fillStyle = '#333'; g.fillText(name, W / 2, y); }
    };
    if (k === 'line') { g.fillStyle = '#cbc3b8'; for (var v = S; v < W; v += S) g.fillRect(v - 1, 60, 2, Q - 120); g.fillRect(60, S - 1, W - 120, 2); }
    if (k === 'frame') { g.strokeStyle = '#a08c66'; g.lineWidth = 3; g.strokeRect(26, 26, W - 52, Q - 52); g.lineWidth = 1; g.strokeRect(36, 36, W - 72, Q - 72); }
    if (k === 'title') { var ls = 0.1, px = 78; do { g.font = px + 'px ' + fam(fk); g.letterSpacing = px * ls + 'px'; px -= 2; } while (px > 12 && g.measureText(title).width > W - 160); g.fillStyle = '#333'; g.fillText(title, W / 2 + parseFloat(g.letterSpacing) / 2, 94); g.letterSpacing = '0px'; g.fillStyle = '#a08c66'; g.fillRect(W / 2 - 40, 156, 80, 3); mark(Q + top + 40, 400, 60); }
    else mark(S, 430, 66, k === 'line');
    return c;
  };
  // 로고 파일·캡처에서 바탕색을 빼고 여백을 잘라 투명 그림(PNG 주소)으로. 바탕이 한 가지 색일 때만
  window.sewonLogoCut = async function (blob) {
    var m; try { m = await createImageBitmap(blob); } catch (e) { throw '그림 파일이 아니에요. JPG나 PNG 로고를 넣어 주세요.'; }
    var s = Math.min(1, 900 / Math.max(m.width, m.height)), w = Math.max(1, Math.round(m.width * s)), h = Math.max(1, Math.round(m.height * s)), c = document.createElement('canvas'), g, i, x, y; c.width = w; c.height = h; g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, w, h);
    var d = g.getImageData(0, 0, w, h), p = d.data, clear = p[3] < 20 && p[(w - 1) * 4 + 3] < 20, at = function (x, y) { var o = (y * w + x) * 4; return [p[o], p[o + 1], p[o + 2]]; }, B = at(0, 0), far = function (a, b) { return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])); };
    if (!clear) { var bad = 0, n = 0; for (x = 0; x < w; x++) { n += 2; bad += (far(at(x, 0), B) > 30) + (far(at(x, h - 1), B) > 30); } for (y = 0; y < h; y++) { n += 2; bad += (far(at(0, y), B) > 30) + (far(at(w - 1, y), B) > 30); } if (bad / n > 0.08) throw '로고 바탕이 한 가지 색이어야 해요. 로고 둘레에 여백이 조금 있게 캡처해 주세요.'; }
    var al = new Float32Array(w * h), mx = 0; for (i = 0; i < w * h; i++) { al[i] = clear ? p[i * 4 + 3] : far([p[i * 4], p[i * 4 + 1], p[i * 4 + 2]], B); mx = Math.max(mx, al[i]); } if (mx < 40) throw '로고를 찾지 못했어요. 글자가 또렷한 그림으로 넣어 주세요.';
    var K = [0, 0, 0], kn = 0; for (i = 0; i < w * h; i++) if (al[i] > mx * 0.9) { K[0] += p[i * 4]; K[1] += p[i * 4 + 1]; K[2] += p[i * 4 + 2]; kn++; } K = K.map(function (v) { return v / kn; }); if (Math.min(K[0], K[1], K[2]) > 150) K = [40, 40, 40]; // 흰 로고는 밝은 배경에서 안 보이니 진하게
    var x0 = w, y0 = h, x1 = 0, y1 = 0; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; var a = Math.max(0, Math.min(1, (al[i] / mx - 0.06) / 0.84)); p[i * 4] = K[0]; p[i * 4 + 1] = K[1]; p[i * 4 + 2] = K[2]; p[i * 4 + 3] = a * 255; if (a > 0.3) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    g.putImageData(d, 0, 0); var o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0); return o.toDataURL('image/png');
  };
})();
