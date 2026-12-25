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
})();
