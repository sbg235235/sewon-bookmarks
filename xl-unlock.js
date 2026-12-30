// 비번 걸린 엑셀(.xlsx) 풀기: 이 PC의 브라우저 안에서만 처리하고 파일을 보내거나 저장하지 않음. 내용은 원본 그대로(비번만 없어짐)
// window.sewonUnlock(ArrayBuffer, 비번) → Uint8Array. 못 풀면 { ko: 안내 글 } 을 던짐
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
})();
