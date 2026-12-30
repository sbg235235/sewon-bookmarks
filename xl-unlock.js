// 엑셀(.xlsx) 비번 풀기·걸기: 이 PC의 브라우저 안에서만 처리하고 파일을 보내거나 저장하지 않음. 내용은 원본 그대로(비번만 없어짐)
// window.sewonUnlock(ArrayBuffer, 비번) → Uint8Array. 못 풀면 { ko: 안내 글 } 을 던짐
// window.sewonLock(ArrayBuffer, 비번, [찾을 글]) → { u: Uint8Array, miss: 파일에 없는 글 }. 옛 .xls는 .xlsx로 바꿔서 검. 엑셀의 '암호 설정'과 같은 방식(AES-256)
(function () {
  var LIB = [['XLSX', 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', 'sha512-r22gChDnGvBylk90+2e/ycr3RVrDi8DIOkIGNhJlKfuyQM4tIRAI062MaV8sfjQKYVGjOBaZBOA87z+IhZE9DA=='], ['CryptoJS', 'https://cdn.jsdelivr.net/npm/crypto-js@4.2.0/crypto-js.js', 'sha512-XRbFQ+ZhXm1gOO0z66M5IEMivMr+rXWYM9DrNkqgpGQ29XY7/E9PVov++wzIXa2Lt4Zv2gLDi3f1UKFlL60HFQ==']];
  async function lib() {
    for (var i = 0; i < LIB.length; i++) if (!window[LIB[i][0]]) (0, eval)(await (await fetch(LIB[i][1], { integrity: LIB[i][2] })).text());
  }
  window.sewonUnlock = async function (buf, pw) {
    var u = new Uint8Array(buf), bad = function (t) { return { ko: t }; };
    if (u[0] === 0x50 && u[1] === 0x4b) throw bad('비번이 없는 파일이에요. 그대로 쓰면 돼요.');
    if (u[0] !== 0xd0 || u[1] !== 0xcf) throw bad('엑셀 파일이 아니에요.');
    try { await lib(); } catch (e) { throw bad('푸는 도구를 못 불러왔어요. 인터넷을 확인하고 다시 해 주세요.'); }
    var C = window.CryptoJS, W = C.lib.WordArray, F = window.XLSX.CFB.read(u, { type: 'array' });
    var get = function (n) { var x = window.XLSX.CFB.find(F, n); return x && new Uint8Array(x.content); }, info = get('EncryptionInfo'), pkg = get('EncryptedPackage');
    if (!info || !pkg || info[0] !== 4 || info[2] !== 4) throw bad('이 파일은 여기서 못 풀어요. 엑셀에서 열어 비번을 지워 주세요.');
    var xml = new DOMParser().parseFromString(new TextDecoder().decode(info.subarray(8)).replace(/\0+$/, ''), 'text/xml'), kd = xml.getElementsByTagName('keyData')[0], ek = xml.getElementsByTagNameNS('*', 'encryptedKey')[0];
    var b64 = function (s) { return C.enc.Base64.parse(s); }, hex = function (s) { return C.enc.Hex.parse(s); }, cat = function (a, b) { return a.clone().concat(b); };
    var le = function (i) { return W.create([((i & 255) << 24) | ((i >>> 8 & 255) << 16) | ((i >>> 16 & 255) << 8) | (i >>> 24)], 4); };
    var H = C[ek.getAttribute('hashAlgorithm').replace('-', '')], salt = b64(ek.getAttribute('saltValue')), n = +ek.getAttribute('spinCount'), kb = +ek.getAttribute('keyBits') / 8;
    if (!H || ek.getAttribute('cipherAlgorithm') !== 'AES') throw bad('이 파일은 여기서 못 풀어요. 엑셀에서 열어 비번을 지워 주세요.');
    var dec = function (data, key, iv) { return C.AES.decrypt({ ciphertext: data }, key, { iv: iv, mode: C.mode.CBC, padding: C.pad.NoPadding }); };
    var h = H(cat(salt, C.enc.Utf16LE.parse(pw)));
    for (var i = 0; i < n; i++) { h = H(le(i).concat(h)); if (i % 5000 === 4999) await new Promise(function (r) { setTimeout(r, 0); }); }
    var un = function (block, attr) { var k = H(cat(h, hex(block))); k.sigBytes = Math.min(kb, k.sigBytes); k.clamp(); return dec(b64(ek.getAttribute(attr)), k, salt); };
    var hs = +ek.getAttribute('hashSize'), v = un('fea7d2763b4b9e79', 'encryptedVerifierHashInput'), w = un('d7aa0f6d3061344e', 'encryptedVerifierHashValue');
    v.sigBytes = +ek.getAttribute('saltSize'); v.clamp(); w.sigBytes = hs; w.clamp();
    if (H(v).toString() !== w.toString()) throw bad('비번이 달라요. 다시 확인해 주세요.');
    var key = un('146e0be7abacd0d6', 'encryptedKeyValue'); key.sigBytes = kb; key.clamp();
    var H2 = C[kd.getAttribute('hashAlgorithm').replace('-', '')], ks = b64(kd.getAttribute('saltValue')), bs = +kd.getAttribute('blockSize');
    var size = new DataView(pkg.buffer, pkg.byteOffset).getUint32(0, true), out = new Uint8Array(Math.ceil((pkg.length - 8) / 4096) * 4096);
    for (var p = 0, at = 8; at < pkg.length; p++, at += 4096) {
      var iv = H2(cat(ks, le(p))); iv.sigBytes = bs; iv.clamp();
      var d = dec(W.create(pkg.slice(at, at + 4096)), key, iv);
      for (var j = 0; j < d.sigBytes; j++) out[p * 4096 + j] = d.words[j >>> 2] >>> (24 - (j % 4) * 8) & 255;
    }
    out = out.slice(0, size);
    if (out[0] !== 0x50 || out[1] !== 0x4b) throw bad('파일을 푸는 중에 문제가 생겼어요. 엑셀에서 열어 비번을 지워 주세요.');
    return out;
  };
  window.sewonLock = async function (buf, pw, find) {
    var u = new Uint8Array(buf), bad = function (t) { return { ko: t }; }, no = '이 파일은 여기서 비번을 못 걸어요. 엑셀에서 열어 .xlsx로 저장한 뒤 다시 넣어 주세요.', zip = u[0] === 0x50 && u[1] === 0x4b;
    if (!zip && !(u[0] === 0xd0 && u[1] === 0xcf)) throw bad(no);
    try { await lib(); } catch (e) { throw bad('비번 거는 도구를 못 불러왔어요. 인터넷을 확인하고 다시 해 주세요.'); }
    var X = window.XLSX, C = window.CryptoJS, W = C.lib.WordArray, wb;
    try { wb = X.read(u, { type: 'array', cellNF: true, cellStyles: true }); if (!zip) { wb.SheetNames.forEach(function (n) { var t = wb.Sheets[n]; if (t['!cols']) t['!cols'] = t['!cols'].map(function (c) { return c && c.wch ? { wch: c.wch } : null; }); }); u = new Uint8Array(X.write(wb, { type: 'array', bookType: 'xlsx' })); } } catch (e) { throw bad(no); }
    var all = wb.SheetNames.map(function (n) { var s = wb.Sheets[n]; return Object.keys(s).map(function (k) { return k[0] === '!' ? '' : String(s[k].v).replace(/[\s\-]/g, ''); }).join('\n'); }).join('\n'), miss = (find || []).filter(function (v) { return v && all.indexOf(v) < 0; });
    var hex = function (s) { return C.enc.Hex.parse(s); }, cat = function (a, b) { return a.clone().concat(b); }, cut = function (w, n) { w = w.clone(); w.sigBytes = n; w.clamp(); return w; }, b64 = function (w) { return C.enc.Base64.stringify(w); };
    var le = function (i) { return W.create([((i & 255) << 24) | ((i >>> 8 & 255) << 16) | ((i >>> 16 & 255) << 8) | (i >>> 24)], 4); }, H = C.SHA512;
    var enc = function (data, key, iv) { return C.AES.encrypt(data, key, { iv: iv, mode: C.mode.CBC, padding: C.pad.NoPadding }).ciphertext; };
    var ks = W.random(16), key = W.random(32), salt = W.random(16), vi = W.random(16), hk = W.random(64), N = 100000;
    var h = H(cat(salt, C.enc.Utf16LE.parse(pw)));
    for (var i = 0; i < N; i++) { h = H(le(i).concat(h)); if (i % 5000 === 4999) await new Promise(function (r) { setTimeout(r, 0); }); }
    var by = function (block, data) { return b64(enc(data, cut(H(cat(h, hex(block))), 32), salt)); }, iv = function (x) { return cut(H(cat(ks, x)), 16); };
    var pkg = cat(le(u.length), le(0));
    for (var p = 0; p * 4096 < u.length; p++) { var s = u.slice(p * 4096, p * 4096 + 4096), f = new Uint8Array(Math.ceil(s.length / 16) * 16); f.set(s); pkg.concat(enc(W.create(f), key, iv(le(p)))); }
    var at = 'saltSize="16" blockSize="16" keyBits="256" hashSize="64" cipherAlgorithm="AES" cipherChaining="ChainingModeCBC" hashAlgorithm="SHA512"', ns = 'http://schemas.microsoft.com/office/2006/';
    var xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n<encryption xmlns="' + ns + 'encryption" xmlns:p="' + ns + 'keyEncryptor/password" xmlns:c="' + ns + 'keyEncryptor/certificate"><keyData ' + at + ' saltValue="' + b64(ks) + '"/>' +
      '<dataIntegrity encryptedHmacKey="' + b64(enc(hk, key, iv(hex('5fb2ad010cb9e1f6')))) + '" encryptedHmacValue="' + b64(enc(C.HmacSHA512(pkg, hk), key, iv(hex('a0677f02b22c8433')))) + '"/>' +
      '<keyEncryptors><keyEncryptor uri="' + ns + 'keyEncryptor/password"><p:encryptedKey spinCount="' + N + '" ' + at + ' saltValue="' + b64(salt) + '" encryptedVerifierHashInput="' + by('fea7d2763b4b9e79', vi) + '" encryptedVerifierHashValue="' + by('d7aa0f6d3061344e', H(vi)) + '" encryptedKeyValue="' + by('146e0be7abacd0d6', key) + '"/></keyEncryptor></keyEncryptors></encryption>';
    var bytes = function (w) { var o = new Uint8Array(w.sigBytes); for (var j = 0; j < o.length; j++) o[j] = w.words[j >>> 2] >>> (24 - (j % 4) * 8) & 255; return o; }, xb = new TextEncoder().encode(xml), info = new Uint8Array(8 + xb.length); info.set([4, 0, 4, 0, 0x40, 0, 0, 0]); info.set(xb, 8);
    var F = X.CFB.utils.cfb_new(); X.CFB.utils.cfb_add(F, 'EncryptionInfo', info); X.CFB.utils.cfb_add(F, 'EncryptedPackage', bytes(pkg)); X.CFB.utils.cfb_del(F, '\u0001Sh33tJ5');
    var out = new Uint8Array(X.CFB.write(F, { type: 'array' })), back = await window.sewonUnlock(out.buffer.slice(out.byteOffset, out.byteOffset + out.length), pw); // 다시 풀어 원본과 같은지 확인
    if (back.length !== u.length || back.some(function (v, j) { return v !== u[j]; })) throw bad('비번을 거는 중에 문제가 생겼어요. 엑셀에서 직접 걸어 주세요.');
    return { u: out, miss: miss };
  };
})();
