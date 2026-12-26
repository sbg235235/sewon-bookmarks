// 제품 택과 같은 바코드(Code 93: 품번+색상+사이즈)를 다른 창에서도 쓰게 만든 공용 파일. 모양·규칙은 product.js의 __bcBox와 같게 유지
// sewonBarcode(품번, [사이즈…], { w: 작을 때 폭, b: 눌렀을 때 폭, a: 정렬 }) → HTML. 누르면 크게/작게
(function () {
  function __bc93(txt) {
    var AB = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%';
    var E = [276, 328, 324, 322, 296, 292, 290, 336, 274, 266, 424, 420, 418, 404, 402, 394, 360, 356, 354, 308, 282, 344, 332, 326, 300, 278, 436, 434, 428, 422, 406, 410, 364, 358, 310, 314, 302, 468, 466, 458, 366, 374, 430, 294, 474, 470, 306, 350];
    var v = txt.split('').map(function (c) { return AB.indexOf(c); });
    if (!v.length || v.indexOf(-1) >= 0) return '';
    [20, 15].forEach(function (mx) { var w = 1, t = 0; for (var i = v.length - 1; i >= 0; i--) { t += v[i] * w; if (++w > mx) w = 1; } v.push(t % 47); });
    var bits = [47].concat(v, 47).map(function (i) { return E[i].toString(2); }).join('') + '1', d = '';
    bits.replace(/1+/g, function (m, at) { d += 'M' + (at + 10) + ' 0h' + m.length + 'v40h-' + m.length + 'z'; });
    return '<svg viewBox="0 0 ' + (bits.length + 20) + ' 40" preserveAspectRatio="none" shape-rendering="crispEdges"><path d="' + d + '" fill="#000"/></svg>';
  }
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  window.sewonBarcode = function (code, sizes, o) {
    o = o || {}; code = String(code || '').toUpperCase(); var m = code.match(/([A-Z]\d{3})$/); if (!m) return '';
    var zs = []; (sizes || []).concat(sizes && sizes.length ? [] : ['F']).forEach(function (z) { z = String(z || 'F').toUpperCase().trim() || 'F'; if (zs.indexOf(z) < 0) zs.push(z); });
    var dp = window.devicePixelRatio || 1;
    return zs.map(function (z) {
      var svg = __bc93(code + m[1] + z); if (!svg) return '';
      var mw = +svg.match(/viewBox="0 0 (\d+)/)[1], px = function (w) { return Math.max(1, Math.floor(w * dp / mw)) * mw / dp; }, s = px(o.w || 228), b = px(o.b || 520); // 막대 하나가 화면 점에 딱 맞아야 스캐너가 읽는다
      var st = function (w, h) { return 'display:block;width:' + w + 'px;height:' + h + 'px;margin:0 auto'; };
      return '<div data-sewon-bc title="누르면 크게 / 작게" onclick="event.stopPropagation();var g=this.dataset.g!==\'1\',v=this.querySelector(\'svg\');this.dataset.g=g?1:0;v.style.width=(g?' + b + ':' + s + ')+\'px\';v.style.height=g?\'130px\':\'28px\';this.lastChild.style.fontSize=g?\'14px\':\'11px\'" style="display:table;max-width:100%;overflow:auto;box-sizing:border-box;margin:' + (o.a === 'c' ? '8px auto' : '8px 0') + ';padding:6px 4px 3px;background:#fff;border:1px solid #d8cfe2;border-radius:6px;text-align:center;cursor:pointer;line-height:1.4">' +
        svg.replace('<svg', '<svg style="' + st(s, 28) + '"') + '<span style="font-size:11px;color:#444;white-space:nowrap">' + esc(code + '-' + m[1] + '-' + z) + '</span></div>';
    }).join('');
  };
})();
