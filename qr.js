/* QR Code (byte mode, versions 1-10) — ทำงานในเบราว์เซอร์ ไม่ต้องใช้บริการภายนอก */
(function () {
  'use strict';
  var ECC = { L: [7,10,15,20,26,18,20,24,30,18], M: [10,16,26,18,24,16,18,22,22,26], Q: [13,22,18,26,18,24,18,22,20,24], H: [17,28,22,16,22,28,26,26,24,28] };
  var BLK = { L: [1,1,1,1,1,2,2,2,2,4], M: [1,1,1,2,2,4,4,4,5,5], Q: [1,1,2,2,4,4,6,6,8,8], H: [1,1,2,4,4,4,5,6,8,8] };
  var FMT = { L: 1, M: 0, Q: 3, H: 2 };
  function rawMods(v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; }
  function dataCw(v, e) { return Math.floor(rawMods(v) / 8) - ECC[e][v - 1] * BLK[e][v - 1]; }
  function gmul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = ((z << 1) ^ ((z >>> 7) * 0x11D)) & 0xFF; z ^= ((y >>> i) & 1) * x; } return z & 0xFF; }
  function rsDiv(d) { var r = []; for (var i = 0; i < d - 1; i++) r.push(0); r.push(1); var root = 1; for (var k = 0; k < d; k++) { for (var j = 0; j < d; j++) { r[j] = gmul(r[j], root); if (j + 1 < d) r[j] ^= r[j + 1]; } root = gmul(root, 2); } return r; }
  function rsRem(data, div) { var r = div.map(function () { return 0; }); data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); div.forEach(function (c, i) { r[i] ^= gmul(c, f); }); }); return r; }
  function utf8(s) { return Array.prototype.slice.call(new TextEncoder().encode(s)); }

  function encode(text, ecl) {
    var data = utf8(text), v;
    for (v = 1; v <= 10; v++) if (data.length + 2 <= dataCw(v, ecl)) break;
    if (v > 10) throw new Error('ข้อความยาวเกินไปสำหรับ QR');
    var cap = dataCw(v, ecl) * 8, bits = [];
    function app(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    app(4, 4); app(data.length, 8); data.forEach(function (b) { app(b, 8); });
    app(0, Math.min(4, cap - bits.length)); app(0, (8 - bits.length % 8) % 8);
    for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) app(pad, 8);
    var cw = []; for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; cw.push(b); }
    var nb = BLK[ecl][v - 1], el = ECC[ecl][v - 1], raw = Math.floor(rawMods(v) / 8), nshort = nb - raw % nb, slen = Math.floor(raw / nb), div = rsDiv(el), blocks = [], k = 0;
    for (var bi = 0; bi < nb; bi++) { var d = cw.slice(k, k + slen - el + (bi < nshort ? 0 : 1)); k += d.length; var e = rsRem(d, div); if (bi < nshort) d.push(0); blocks.push(d.concat(e)); }
    var out = [];
    for (var x = 0; x < blocks[0].length; x++) for (var y = 0; y < blocks.length; y++) if (x !== slen - el || y >= nshort) out.push(blocks[y][x]);
    return { v: v, cw: out };
  }

  function build(text, ecl) {
    ecl = ecl || 'Q';
    var enc = encode(text, ecl), v = enc.v, cw = enc.cw, size = v * 4 + 17, M = [], F = [], i, x, y;
    for (i = 0; i < size; i++) { M.push(new Array(size).fill(false)); F.push(new Array(size).fill(false)); }
    function setf(px, py, dark) { M[py][px] = dark; F[py][px] = true; }
    for (i = 0; i < size; i++) { setf(6, i, i % 2 === 0); setf(i, 6, i % 2 === 0); }
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var xx = c[0] + dx, yy = c[1] + dy, dist = Math.max(Math.abs(dx), Math.abs(dy)); if (xx >= 0 && xx < size && yy >= 0 && yy < size) setf(xx, yy, dist !== 2 && dist !== 4); }
    });
    if (v > 1) {
      var n = Math.floor(v / 7) + 2, step = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2, pos = [6], p = size - 7;
      for (i = 0; i < n - 1; i++) { pos.splice(1, 0, p); p -= step; }
      var last = pos.length - 1;
      for (var a = 0; a < pos.length; a++) for (var b2 = 0; b2 < pos.length; b2++) {
        if ((a === 0 && b2 === 0) || (a === 0 && b2 === last) || (a === last && b2 === 0)) continue;
        for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) setf(pos[a] + dx2, pos[b2] + dy2, Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1);
      }
    }
    if (v >= 7) {
      var vr = v; for (var t7 = 0; t7 < 12; t7++) vr = (vr << 1) ^ ((vr >>> 11) * 0x1F25);
      var vbits = (v << 12) | vr;
      for (var q7 = 0; q7 < 18; q7++) { var bit = ((vbits >>> q7) & 1) === 1, va = size - 11 + q7 % 3, vb = Math.floor(q7 / 3); setf(va, vb, bit); setf(vb, va, bit); }
    }
    function drawFormat(mask) {
      var d = FMT[ecl] << 3 | mask, r = d;
      for (var t = 0; t < 10; t++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var bits = ((d << 10) | r) ^ 0x5412, g = function (q) { return ((bits >>> q) & 1) === 1; };
      for (var q = 0; q < 6; q++) setf(8, q, g(q));
      setf(8, 7, g(6)); setf(8, 8, g(7)); setf(7, 8, g(8));
      for (q = 9; q < 15; q++) setf(14 - q, 8, g(q));
      for (q = 0; q < 8; q++) setf(size - 1 - q, 8, g(q));
      for (q = 8; q < 15; q++) setf(8, size - 15 + q, g(q));
      setf(8, size - 8, true);
    }
    drawFormat(0);
    var idx = 0, total = cw.length * 8;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (var j = 0; j < 2; j++) {
        x = right - j; var up = ((right + 1) & 2) === 0; y = up ? size - 1 - vert : vert;
        if (!F[y][x] && idx < total) { M[y][x] = ((cw[idx >>> 3] >>> (7 - (idx & 7))) & 1) === 1; idx++; }
      }
    }
    var conds = [
      function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; }, function (x) { return x % 3 === 0; },
      function (x, y) { return (x + y) % 3 === 0; }, function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; },
      function (x, y) { return x * y % 2 + x * y % 3 === 0; }, function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; },
      function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }];
    function apply(m) { for (var yy = 0; yy < size; yy++) for (var xx = 0; xx < size; xx++) if (!F[yy][xx] && conds[m](xx, yy)) M[yy][xx] = !M[yy][xx]; }
    function penalty() {
      var pts = 0, line = function (get) {
        for (var a = 0; a < size; a++) { var run = 0, prev = null; for (var b = 0; b < size; b++) { var c = get(a, b); if (c === prev) run++; else { if (run >= 5) pts += run - 2; run = 1; prev = c; } } if (run >= 5) pts += run - 2; }
      };
      line(function (a, b) { return M[a][b]; }); line(function (a, b) { return M[b][a]; });
      for (var yy = 0; yy < size - 1; yy++) for (var xx = 0; xx < size - 1; xx++) if (M[yy][xx] === M[yy][xx + 1] && M[yy][xx] === M[yy + 1][xx] && M[yy][xx] === M[yy + 1][xx + 1]) pts += 3;
      var dark = 0; M.forEach(function (r) { r.forEach(function (c) { if (c) dark++; }); });
      pts += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
      return pts;
    }
    var best = 0, bestP = null;
    for (var m = 0; m < 8; m++) { apply(m); drawFormat(m); var pp = penalty(); if (bestP === null || pp < bestP) { best = m; bestP = pp; } apply(m); }
    apply(best); drawFormat(best);
    return M;
  }

  function svg(text) {
    var M = build(text, 'Q'), n = M.length, b = 4, d = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (M[y][x]) d += 'M' + (x + b) + ' ' + (y + b) + 'h1v1h-1z';
    var s = n + b * 2;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + s + ' ' + s + '" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="' + s + '" height="' + s + '" fill="#fff"/><path d="' + d + '" fill="#1E1A27"/></svg>';
  }

  window.QR = { build: build, svg: svg };
})();
