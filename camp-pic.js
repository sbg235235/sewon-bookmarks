// 가방 사진 4장을 밝은 배경 한 장(1200x1200)으로 합침 — 행사 문자(camp.js)가 불러 씀. 사진은 공식몰 이미지 서버에서 받고, 합치기는 이 PC 안에서만 함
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
  window.sewonBagPic = async function (codes) {
    var L = await Promise.all(codes.map(one)), c = document.createElement('canvas'), g; c.width = c.height = S * 2; g = c.getContext('2d'); g.fillStyle = 'rgb(' + T + ',' + T + ',' + T + ')'; g.fillRect(0, 0, S * 2, S * 2); g.imageSmoothingQuality = 'high';
    L.forEach(function (b, i) {
      var s = Math.min(465 / b.w, 465 / b.h), X = (i % 2) * S, Y = (i >> 1) * S; g.save(); g.beginPath(); g.rect(X, Y, S, S); g.clip();
      g.drawImage(b.c, X + S / 2 - (b.x + b.w / 2) * s, Y + S / 2 - (b.y + b.h / 2) * s, b.c.width * s, b.c.height * s); g.restore();
    });
    return c;
  };
  // 템플릿: 합친 사진 위에 로고(직원이 넣은 파일)나 매장 이름을 얹음. 로고 그림은 저장소에 두지 않음
  window.sewonPicTpl = function (base, k, logo, title) {
    var c = document.createElement('canvas'), W = S * 2, top = k === 'title' ? 150 : 0, g; c.width = W; c.height = W + (top ? top + 110 : 0); g = c.getContext('2d');
    g.fillStyle = 'rgb(' + T + ',' + T + ',' + T + ')'; g.fillRect(0, 0, W, c.height); g.drawImage(base, 0, top); g.textAlign = 'center'; g.textBaseline = 'middle'; g.imageSmoothingQuality = 'high'; if (k === 'plain') return c;
    var fit = function (t, font, px, max) { do { g.font = font.replace('$', px); px -= 2; } while (px > 12 && g.measureText(t).width > max); };
    var name = '멀버리 롯데부산본점', mark = function (y, mw, mh, bg) {
      var w, h, s; if (logo) { s = Math.min(mw / logo.width, mh / logo.height); w = logo.width * s; h = logo.height * s; } else { fit(name, '600 $px "Malgun Gothic",sans-serif', 44, mw); w = g.measureText(name).width; h = 44; }
      if (bg) { g.fillStyle = 'rgb(' + T + ',' + T + ',' + T + ')'; g.fillRect(W / 2 - w / 2 - 34, y - h / 2 - 22, w + 68, h + 44); }
      if (logo) g.drawImage(logo, W / 2 - w / 2, y - h / 2, w, h); else { g.fillStyle = '#333'; g.fillText(name, W / 2, y); }
    };
    if (k === 'line') { g.fillStyle = '#cbc3b8'; g.fillRect(S - 1, 60, 2, W - 120); g.fillRect(60, S - 1, W - 120, 2); }
    if (k === 'frame') { g.strokeStyle = '#a08c66'; g.lineWidth = 3; g.strokeRect(26, 26, W - 52, W - 52); g.lineWidth = 1; g.strokeRect(36, 36, W - 72, W - 72); }
    if (k === 'title') { fit(title, '$px Georgia,"Malgun Gothic",serif', 76, W - 160); g.fillStyle = '#333'; g.fillText(title, W / 2, 96); g.fillStyle = '#a08c66'; g.fillRect(W / 2 - 40, 156, 80, 3); mark(W + top + 40, 400, 60); }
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
