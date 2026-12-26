// 제품 사진 저장: 공식 사진을 이 PC 브라우저(IndexedDB sewon_photo)에 한 장씩 받아 두고, 공식 사진이 없어지면 저장본을 대신 보여 줌
// 공식에 처음부터 없는 제품은 직접 넣은 사진(Ctrl+V·파일)을 품번에 저장. 사진은 저장소에 올리지 말 것
// 쓰는 법: sewonPhoto.watch(창) → 창 안의 공식 사진을 저장본으로 바꾸고, <div data-sewon-photo="품번">에는 사진 넣기 칸을, <span data-sewon-photo-bk>에는 백업 단추를 만듦
(function () {
  if (window.sewonPhoto) return;
  var IMG = 'https://images.mulberry.com/i/mulberrygroup/G_', DAY = 86400000, C = '#6b3d8f', L = {}, cnt = 0, db = null, busy = false; // L: 저장본으로 보여 줄 품번 → 그림 주소
  var open = new Promise(function (ok, no) { var r = indexedDB.open('sewon_photo', 1); r.onupgradeneeded = function () { r.result.createObjectStore('p', { keyPath: 'c' }); }; r.onsuccess = function () { db = r.result; ok(); }; r.onerror = function () { no(r.error); }; });
  function tx(mode, fn) { return open.then(function () { return new Promise(function (ok, no) { var t = db.transaction('p', mode), q = fn(t.objectStore('p')); t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); }); }
  var get = function (c) { return tx('readonly', function (s) { return s.get(c); }); }, put = function (o) { return tx('readwrite', function (s) { return s.put(o); }); }, all = function () { return tx('readonly', function (s) { return s.getAll(); }); };
  function mark(o) { var on = o.b && (o.own ? !o.hide : o.gone); if (L[o.c]) { URL.revokeObjectURL(L[o.c]); delete L[o.c]; } if (on) L[o.c] = URL.createObjectURL(o.b); }
  var ready = all().then(function (a) { a.forEach(function (o) { mark(o); if (o.b) cnt++; }); }).catch(function () {});
  var clean = function (c) { return String(c || '').trim().toUpperCase(); };

  // 작게 줄여 저장 (긴 쪽 900px, JPG)
  async function small(blob) {
    var m = await createImageBitmap(blob), k = Math.min(1, 900 / Math.max(m.width, m.height)), c = document.createElement('canvas'); c.width = Math.round(m.width * k); c.height = Math.round(m.height * k);
    var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(m, 0, 0, c.width, c.height);
    return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(); }, 'image/jpeg', .88); });
  }
  // 공식 사진 받아 두기: 새 품번만, 받은 것은 14일마다 아직 있는지 확인. 사진 서버는 없는 품번에도 빈 그림을 주므로 크기로 가려냄
  async function keep(codes) {
    if (busy) return; busy = true;
    try {
      await ready; var have = {}; (await all()).forEach(function (o) { have[o.c] = o; });
      var now = Date.now(), Q = codes.map(clean).filter(function (c, i, a) { return /^[A-Z]{2}\d{4}\/\w{3,8}$/.test(c) && a.indexOf(c) === i && !(have[c] && now - (have[c].t || 0) < 14 * DAY); }); if (!Q.length) return;
      var fake = (await (await fetch(IMG + 'ZZ9999_999Z999.webp?w=500')).blob()).size, i = 0;
      await Promise.all([0, 1, 2].map(async function () {
        while (i < Q.length) {
          var c = Q[i++], r, b; try { r = await fetch(IMG + c.replace('/', '_') + '.webp?w=500'); if (!r.ok && r.status !== 404) continue; b = await r.blob(); } catch (e) { continue; }
          var ok = r.ok && b.size !== fake, o = have[c] || { c: c }; o.t = now;
          if (o.own) o.hide = ok ? 1 : 0; else if (ok) { if (!o.b) cnt++; o.b = b; o.gone = 0; } else o.gone = 1;
          try { await put(o); mark(o); } catch (e) { i = Q.length; }
        }
      }));
      roots.forEach(scan);
    } catch (e) {} finally { busy = false; }
  }

  var roots = [], RE = /images\.mulberry\.com\/i\/mulberrygroup\/G_([A-Z]{2}\d{4})_([0-9A-Z]{3,8})\.webp/;
  function swap(im) { var m = (im.getAttribute('src') || '').match(RE), u = m && L[m[1] + '/' + m[2]]; if (u) { im.style.visibility = ''; im.src = u; } }
  function scan(n) {
    if (!n.querySelectorAll) return; if (n.tagName === 'IMG') swap(n);
    n.querySelectorAll('img').forEach(swap); [n].concat([].slice.call(n.querySelectorAll('[data-sewon-photo]'))).forEach(function (e) { if (e.hasAttribute('data-sewon-photo') && !e.__ph) box(e); });
    [n].concat([].slice.call(n.querySelectorAll('[data-sewon-photo-bk]'))).forEach(function (e) { if (e.hasAttribute('data-sewon-photo-bk') && !e.__ph) bk(e); });
  }
  function watch(root) {
    if (root.__phw) return; root.__phw = 1;
    ready.then(function () {
      roots = roots.filter(function (r) { return r.isConnected && r !== root; }).concat(root); scan(root);
      new (root.ownerDocument.defaultView.MutationObserver)(function (ms) { ms.forEach(function (m) { if (m.type === 'attributes') swap(m.target); else [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) scan(n); }); }); }).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    });
  }
  var BT = 'box-sizing:border-box;height:28px;margin:0;padding:0 10px;border:1px solid ' + C + ';border-radius:6px;background:#f5effa;color:' + C + ';font:bold 12px "Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer';
  // 같은 품번 다른 컬러를 영국 공식몰에서 찾음 (무료 검색 화면 조회만)
  var UK = {}; function uk(c) {
    return UK[c] || (UK[c] = fetch('https://www.mulberry.com/gb/search?q=' + encodeURIComponent(c)).then(function (r) { return r.text(); }).then(function (h) {
      var g = 'G_' + c.replace('/', '_'), G = (h.match(/G_[A-Z]{2}\d{4}_[0-9A-Z]{7}(?![0-9A-Z])/g) || []).filter(function (x, i, a) { return a.indexOf(x) === i && x !== g && x.slice(0, 8) === g.slice(0, 8); }), S = G.filter(function (x) { return x.slice(0, 12) === g.slice(0, 12); });
      return (S.length ? S : G).slice(0, 4);
    }).catch(function () { return []; }));
  }
  // 사진 넣기 칸
  function box(el) {
    el.__ph = 1; var c = clean(el.getAttribute('data-sewon-photo')), d = el.ownerDocument;
    var draw = function (t, bad) {
      el.innerHTML = (L[c] ? (el.hasAttribute('data-mini') ? '' : '<img src="' + L[c] + '" alt="" style="display:block;margin:0 auto;max-width:100%;height:260px;object-fit:contain">') + '<div style="text-align:center;color:#777;font-size:12px;margin-top:4px">이 PC에 저장한 사진 · <span data-pd style="cursor:pointer;text-decoration:underline">지우기</span></div>' :
        '<div tabindex="0" data-pz style="border:2px dashed #d8cfe2;border-radius:8px;padding:10px;text-align:center;color:#777;font-size:12px;line-height:1.6;cursor:pointer;outline-color:' + C + '">사진을 복사해서 <b>여기를 누르고 Ctrl+V</b><br>(구글 사진도 돼요)</div><div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:6px"><button data-pg style=\'' + BT + '\'>구글 이미지</button><button data-pu style=\'' + BT + '\'>영국 공식몰</button><button data-pf style=\'' + BT + '\'>사진 파일</button></div><div data-pa style="color:#777;font-size:12px;text-align:center;margin-top:6px"></div><input type="file" accept="image/*" style="display:none">') + '<div style="text-align:center;font-size:12px;margin-top:4px;color:' + (bad ? '#c62828' : '#1a7f37') + '">' + (t || '') + '</div>';
      var z = el.querySelector('[data-pz]'), f = el.querySelector('input');
      if (z) uk(c).then(function (G) { var a = el.querySelector('[data-pa]'); if (a && G.length) a.innerHTML = '영국 공식몰의 <b>다른 컬러</b> 사진이에요<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:4px">' + G.map(function (g) { return '<div><img src="' + IMG.slice(0, -2) + g + '.webp?w=300" alt="" style="display:block;width:88px;height:110px;object-fit:contain"><span style="font-size:11px">' + g.slice(2).replace('_', '/') + '</span></div>'; }).join('') + '</div>'; });
      if (z) { z.ondragover = function (e) { e.preventDefault(); e.stopPropagation(); }; z.ondrop = function (e) { e.preventDefault(); e.stopPropagation(); if (e.dataTransfer.files[0]) save(e.dataTransfer.files[0]); }; f.onclick = function (e) { e.stopPropagation(); }; f.onchange = function () { if (f.files[0]) save(f.files[0]); }; }
    };
    async function save(b) {
      try { b = await small(b); } catch (e) { return draw('사진 파일이 아니에요. JPG나 PNG를 넣어 주세요.', 1); }
      try { var had = await get(c), o = { c: c, b: b, own: 1, hide: 0, t: Date.now() }; await put(o); if (!(had && had.b)) cnt++; mark(o); draw('저장했어요. 다음부터 이 품번에 이 사진이 나와요.'); roots.forEach(scan); } catch (e) { draw('저장 공간이 부족해서 저장하지 못했어요.', 1); }
    }
    el.addEventListener('click', async function (e) {
      var w = e.target.closest('[data-pg]') ? 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent('Mulberry ' + c) : e.target.closest('[data-pu]') ? 'https://www.mulberry.com/gb/search?q=' + encodeURIComponent(c) : ''; if (w) { e.stopPropagation(); d.defaultView.open(w, '_blank'); return; }
      if (e.target.closest('[data-pf]')) { e.stopPropagation(); el.querySelector('input').click(); return; }
      var p = e.target.closest('[data-pd]'); if (!p) return; e.stopPropagation();
      if (p.textContent === '지우기') { p.textContent = '한 번 더 누르면 지워요'; p.style.color = '#c62828'; return; }
      await tx('readwrite', function (s) { return s.delete(c); }); if (L[c]) { URL.revokeObjectURL(L[c]); delete L[c]; } cnt--; draw('지웠어요.');
    });
    d.addEventListener('paste', function pa(e) {
      if (!el.isConnected) { d.removeEventListener('paste', pa); return; } if (!el.querySelector('[data-pz]') || !el.offsetParent) return;
      var it = [].filter.call((e.clipboardData || {}).items || [], function (x) { return /^image\//.test(x.type); })[0];
      if (it) { e.preventDefault(); save(it.getAsFile()); } else if (el.contains(d.activeElement)) draw('복사한 것이 사진이 아니에요. 사진에서 오른쪽 단추 → 이미지 복사를 눌러 주세요.', 1);
    });
    draw();
  }
  // 백업: 저장한 사진을 파일 하나로 받고, 다시 넣기
  function bk(el) {
    el.__ph = 1; var d = el.ownerDocument, u = 'cursor:pointer;text-decoration:underline';
    var draw = function (t) { el.innerHTML = '저장한 사진 ' + cnt + '장 · <span data-bo style="' + u + '">백업 파일 받기</span> · <span data-bi style="' + u + '">불러오기</span>' + (t ? ' · <b style="color:' + C + '">' + t + '</b>' : '') + '<input type="file" accept=".json" style="display:none">'; };
    el.onclick = async function (e) {
      e.stopPropagation();
      if (e.target.closest('[data-bi]')) { el.querySelector('input').click(); return; }
      if (!e.target.closest('[data-bo]')) return;
      var P = []; for (var o of await all()) if (o.b) P.push({ c: o.c, own: o.own ? 1 : 0, d: await new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.readAsDataURL(o.b); }) });
      if (!P.length) return draw('아직 저장한 사진이 없어요');
      var n = new Date(), a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ sewon_photo: 1, p: P })], { type: 'application/json' })); a.download = '세원사진백업_' + n.getFullYear() + String(n.getMonth() + 1).padStart(2, '0') + String(n.getDate()).padStart(2, '0') + '.json'; d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000); draw(P.length + '장 받았어요');
    };
    el.addEventListener('change', async function (e) {
      e.stopPropagation(); var f = e.target.files && e.target.files[0]; if (!f) return; var k = 0;
      try {
        var j = JSON.parse(await f.text()); if (!j.sewon_photo) throw 0; var have = {}; (await all()).forEach(function (o) { have[o.c] = o; });
        for (var x of j.p) { var h = have[x.c]; if (!/^data:image\/(webp|jpeg|png|avif);base64,/.test(x.d) || (h && h.b && !(x.own && !h.own))) continue; var o = { c: clean(x.c), b: await (await fetch(x.d)).blob(), own: x.own ? 1 : 0, gone: h ? h.gone : 0, t: x.own ? Date.now() : 0 }; await put(o); if (!(h && h.b)) cnt++; mark(o); k++; }
        draw(k ? k + '장 넣었어요' : '새로 넣을 사진이 없어요'); roots.forEach(scan);
      } catch (err) { draw('사진 백업 파일이 아니에요'); }
    });
    draw();
  }
  window.sewonPhoto = { ready: ready, watch: watch, keep: function (l) { setTimeout(function () { keep(l); }, 1500); }, has: function (c) { return !!L[clean(c)]; } };
})();
